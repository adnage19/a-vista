// AVISTA=/path/to/engine-checkout node tests/v22-baseline/run-lh-melody.cjs
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const {original, S, seed} = require('./source.cjs')
const mod = d => (d % 7 + 7) % 7
const abs = Math.abs
const chord = {I:[0,2,4], ii:[1,3,5], IV:[3,5,0], V:[4,6,1], V7:[4,6,1,3], vi:[5,0,2]}
const figures = ['compound','alberti','broken_eighths','broken_quarters','walking_bass']

// Independent forward search on the actual rhythm grid. The two bits indicate
// paths without and with a continuous augmented second. Ignore soft weights.
function reachable(ex, low, high, root) {
  const {lhBars, bars, gradeSpec, meterInfo:{barTicks:T}} = ex
  const line = lhBars.flatMap(b => b.events.filter(e => !e.isRest))
  let paths = new Map([[0,1]])
  for (const [i,e] of line.entries()) {
    const next = new Map(), prev = line[i-1]
    const strong = !e.tick || T===16 && e.tick===8 || ex.meter==='6/8' && e.tick===6
    const contiguous = prev && (e.bar-prev.bar)*T+e.tick===prev.tick+prev.dur16
    for (let d=low-root; d<=high-root; d++) {
      if (!i && d!==0 || e.bar===bars-1 && mod(d)!==0) continue
      if (strong && !chord[e.chord].includes(mod(d))) continue
      if (i===line.length-2 && e.chord==='V7' && ![1,4,6].includes(mod(d))) continue
      for (const [p,bits] of paths) {
        if (abs(d-p)>gradeSpec.maxLeap) continue
        if (bars===16 && prev?.bar===6 && e.bar===7 && prev.chord==='V7' &&
            e.chord==='I' && mod(p)===3 && d!==p-1) continue
        const gap = contiguous && abs(d-p)===1 && mod(Math.min(p,d))===5
        next.set(d, (next.get(d)||0) | (gap ? 2 : bits))
      }
    }
    paths = next
  }
  assert(paths.size, 'no path to tonic')
  return [...paths.values()].some(bits => bits & 2)
}

function validate(ex, params) {
  const {grade:g, gradeSpec:spec, bars:B, keyObj:k, meterInfo:{barTicks:T}, rhBars:R, lhBars:L, resolvedTexture:tx} = ex
  const check = (v,code) => assert(v,code)
  const finite = v => typeof v==='number' ? Number.isFinite(v) :
    !v || typeof v!=='object' || Object.values(v).every(finite)
  check(finite(ex),'nonfinite')
  check(ex.handMode==='lh_melody' && ex.melodyHand==='lh','role')
  check(B===params.bars && g===params.grade && k.id===params.keyId && ex.meter===params.meter,'params')
  const expected = {long:'long_root',dyads:'harmonic_dyads',alberti:'alberti',waltz:'waltz',
    broken:ex.meter==='6/8'?'compound':g===3?'walking_bass':'broken_eighths'}
  check(tx && (params.texture==='auto' || tx===expected[params.texture]),'texture')
  const idx = 'CDEFGAB'.indexOf(k.tonic)
  const root = idx + (idx<(g===1?3:4)?21:14)
  const hi = Math.min(figures.includes(tx)?28:29,root+spec.rangeDegrees[1])
  const lo = Math.max(g<=4?17:16,root+Math.min(spec.rangeDegrees[0],g>=3 && hi-root<6?-2:0))
  const sig = S.getKeySigMap(k.acc)
  let gap = false, doubleSharpTonal = 0
  for (const [part,dir] of [[R,1],[L,-1]]) {
    let last,prev,heard = 0
    check(part.length===B,'bars')
    for (const [b,bar] of part.entries()) {
      check(bar.melodic===(dir<0) && bar.chord===ex.progression[b],'bar role')
      let tick = 0
      for (const e of bar.events) {
        check(e.tick===tick && Number.isInteger(e.dur16) && e.dur16>0,'ticks')
        tick += e.dur16
        const ns = e.notes, F = e.fingering
        if (e.isRest) {
          check(!ns.length,'rest')
          prev = null
          continue
        }
        check(ns.length && (dir>0 || ns.length===1),'emptyAttack')
        heard++
        check(F?.length===ns.length && F.every((f,i)=>Number.isInteger(f) && f>=1 && f<=5 &&
          (!i || (f-F[i-1])*dir>0 && ns[i].step>ns[i-1].step)),'finger')
        check(S.fingerShapes(e,dir<0,g,params.triad).some(shape=>shape.join()===F.join()),'shape')
        for (const n of ns) {
          const {step:p,acc,midi,degree:d} = n
          check([p,acc,midi].every(Number.isInteger),'NaN')
          check(mod(p-idx)===d && midi===12*(1+Math.floor(p/7))+[0,2,4,5,7,9,11][mod(p)]+acc,'pitch')
          const raise = acc-sig['CDEFGAB'[mod(p)]]
          check(raise===0 || raise===1 && k.mode==='minor' && ex.minorForm!=='natural' &&
            (d===6 || d===5 && ex.minorForm!=='harmonic' && dir<0),'invalidAccidental')
          if (abs(acc)>=2) {
            check(acc===2 && (d===6 && ['gis-moll','dis-moll','ais-moll'].includes(k.id) ||
              d===5 && k.id==='ais-moll'),'invalidAccidental')
            doubleSharpTonal++
          }
          check(dir<0?p>=lo && p<=hi:p>=27 && p<=41,'range')
          if (g===1) check(d<=4 && e.degree===d && p===(dir<0?root:28+idx)+d &&
            F[0]===(dir<0?5-d:1+d),'five')
          if (dir>0) check(chord[bar.chord].includes(d),'harmony')
        }
        if (ns.length>1) check(ns.length<=3 && ns.at(-1).step-ns[0].step<=5 &&
          ns.at(-1).midi-ns[0].midi<=9 && ns.every((n,i)=>!i || n.step-ns[i-1].step>=2),'span')
        if (last) for (const j of [0,-1]) check(abs(ns.at(j).step-last.notes.at(j).step)<=
          (dir<0?spec.maxLeap:[4,4,4,4,5,6][g-1]),'leap')
        if (prev) {
          const A = prev.fingering
          check(Number.isFinite(S.moveCost(prev,e,A,F,dir,g)),'path')
          if (ns.length===1 && prev.notes.length===1) {
            const delta = ns[0].midi-prev.notes[0].midi
            if (dir<0 && abs(delta)===3 && abs(ns[0].step-prev.notes[0].step)===1) gap = true
            if (prev.legato && !prev.phraseEnd && !prev.staccato && A[0]>1 && F[0]>1)
              check(delta*dir*(F[0]-A[0])>=0 && !(abs(delta)>4 && abs(F[0]-A[0])===1),'strain')
          }
        }
        last = prev = e
      }
      check(tick===T,'sum')
    }
    check(heard,'empty')
  }
  const spacing = require('./spacing.cjs')(R,L)
  check(!spacing.hard.length,'midiCollision')
  check(!spacing.soft.length,'belowThird')
  for (const [b,bar] of R.entries()) {
    for (const r of bar.events) for (const l of L[b].events) {
      if (r.tick>=l.tick+l.dur16 || l.tick>=r.tick+r.dur16) continue
      for (const n of r.notes) for (const m of l.notes)
        check(n.degree!==m.degree || n.acc===m.acc,'cross relation')
    }
    if (bar.chord==='V7' && R[b+1]?.chord==='I') {
      const last = L[b].events.filter(e=>!e.isRest).at(-1).notes[0]
      if (b===B-2) check([1,4,6].includes(last.degree),'final V7')
      if (last.degree===3) check(L[b+1].events[0].notes[0].step===last.step-1,'inner V7')
      for (const n of bar.events.flatMap(e=>e.notes)) if (n.degree===3)
        check(R[b+1].events.find(e=>!e.isRest).notes.some(m=>m.step===n.step-1),'upper V7')
    }
  }
  const final = L.at(-1).events.filter(e=>!e.isRest)
  check(L[0].events[0].notes[0].degree===0 && final.length===1 && final[0].notes[0].degree===0,'tonic')
  check(R.at(-1).events[0].dur16===T,'ending')
  for (const s of ex.slurs) {
    check(s.hand==='lh' && Math.floor(s.startBar/4)===Math.floor(s.endBar/4),'slur')
    const start = L[s.startBar].events[s.startIdx], end = L[s.endBar].events[s.endIdx]
    const all = L.flatMap(b=>b.events)
    check(start && end && all.indexOf(start)<all.indexOf(end) && end.phraseEnd,'slur')
    for (const e of all.slice(all.indexOf(start),all.indexOf(end)+1))
      check(!e.isRest && !e.staccato && (e===end || e.legato),'slur')
  }
  for (const hp of ex.hairpins) check(hp.endTick===Math.max(...[L,R].flatMap(part=>
    part[hp.endBar].events.filter(e=>!e.isRest).map(e=>e.tick))),'hairpin')
  let train = null
  if (k.mode==='minor' && g>=3 && ex.minorForm==='harmonic' && ex.gapMode==='train') {
    const possible = reachable(ex,lo,hi,root)
    check(gap===possible,'train')
    train = possible?'success':'unreachable'
  }
  return {resolvedTexture:tx, train, doubleSharpTonal, slurs:ex.slurs.length,
    minMidi:spacing.minMidi, minSteps:spacing.minSteps}
}

function play(c) {
  seed(c.seed)
  const ex = original.generateExercise(c.params)
  const sha256 = createHash('sha256').update(JSON.stringify(ex)).digest('hex')
  return {ex, sha256, expected:validate(ex,c.params)}
}

if (require.main===module) {
  const corpus = require('./lh-melody-corpus.json')
  assert.equal(corpus.cases.length,480)
  for (const c of corpus.cases) {
    const {sha256,expected} = play(c)
    assert.equal(sha256,c.sha256,String(c.seed))
    assert.deepEqual(expected,c.expected,String(c.seed))
  }
  console.log('PASS',corpus.cases.length,process.version)
}
module.exports = {play}
