// AVISTA=/path/to/engine-checkout node tests/v22-baseline/run-lh-melody-d1.1.cjs
const assert = require('node:assert/strict')
const vm = require('node:vm')
const {play} = require('./run-lh-melody.cjs')
const {music, studio, S} = require('./source.cjs')
const corpus = require('./lh-melody-corpus-d1.1.json')

// Expose private functions only in the fixture VM. Observe candidates before backtracking.
const offered = []
const probe = studio.replace('return {ALL_KEYS,', 'return {upperAttacksFit,generateRightAccompaniment,ALL_KEYS,')
  .replace('if(!next.length)return null', 'offered.push(next.map(s=>s.finish.join()));if(!next.length)return null')
const api = vm.runInNewContext(music.split('function defaults')[0]+probe+'\nStudio',{offered})
const c = corpus.cases.find(c=>c.seed===220564)
const {ex} = play(c)
assert.equal(ex.resolvedTexture,'waltz')
assert.equal(ex.progression[2],'V')
const note = p=>S.degreeToPitch(ex.keyObj,p-1,0)
const event = (tick,dur16,p)=>({tick,dur16,notes:p==null?[]:[note(p)]})
const frozen = [event(0,2,28),event(2,2,29),event(4,4,28),event(8,2,26),event(10,2,25)]
const pair = [30,33], hit = (ps,dur16=4)=>({ps,dur16})
const waltz = [hit([]),hit(pair),hit(pair)]
const sounds = {30:note(30),33:note(33)}
const fits = (events,attacks=waltz)=>api.upperAttacksFit(attacks,events,sounds)
assert(fits(frozen))
assert(!fits([event(0,5,29),event(5,7,28)]))
assert(!fits([event(0,8,28),event(8,4,29)],[hit(pair,12)]))
assert(fits([event(0,4,29),event(4,8,28)]))
const altered = event(0,4,23)
altered.notes[0].acc++
altered.notes[0].midi++
assert(fits([altered,event(4,8,28)]))
assert(!fits([event(0,4),{...altered,tick:4},event(8,4,28)]))
const left = ex.lhBars.slice()
left[2] = {events:frozen}
assert(api.generateRightAccompaniment(ex,left,'waltz',false))
assert(offered[2].includes('30,33'))
assert.equal(S.bassJump([32,37],pair),4)
assert.equal(S.bassJump(pair,[33,35]),3)

const alberti = play(corpus.cases.find(t=>t.seed===220589)).ex
assert.equal(alberti.resolvedTexture,"alberti")
assert.equal(alberti.rhBars[0].events.map(e=>e.notes[0].step).join(),"28,32,30,32,28,32,30,32")

assert.equal(corpus.cases.length,480)
function rhythm(ex) {
  const {resolvedTexture:t,grade:g,meter,meterInfo:{barTicks:T,beatTicks},bars:B} = ex
  const last = ex.lhBars.at(-1).events
  assert.equal(last.length,1+Number(ex.restBeats>0))
  if (ex.restBeats) assert(last[1].isRest && last[1].dur16===beatTicks*ex.restBeats)
  for (const [b,{events,chord}] of ex.rhBars.entries()) {
    const held = b===B-1 || (g===3 || g===4) && b%4===3 && chord==='V'
    const grid = events.map(e=>e.notes.length+'x'+e.dur16).join()
    if (t==='long_root') assert.equal(grid,'1x'+T)
    else if (['compound','alberti','broken_eighths','broken_quarters','walking_bass'].includes(t)) {
      const d = ['broken_quarters','walking_bass'].includes(t)?4:2
      assert.equal(grid,held?'3x'+T:Array(T/d).fill('1x'+d).join())
    } else if (held) assert.equal(grid,'2x'+T)
    else if (t==='waltz') {
      assert.equal(grid,'0x4,2x4,2x4')
      assert(events[0].isRest && events[1].staccato && events[2].staccato)
    } else if (t==='half_root_fifth') {
      const d = T===8?4:8
      assert.equal(grid,'1x'+d+',1x'+(T-d))
    } else {
      assert(['open_fifth','harmonic_dyads'].includes(t))
      assert.equal(grid,['4/4','6/8'].includes(meter)?'2x'+T/2+',2x'+T/2:'2x'+T)
    }
  }
}
for (const test of corpus.cases) {
  const {sha256,expected,ex} = play(test)
  rhythm(ex)
  assert.equal(sha256,test.sha256,String(test.seed))
  assert.deepEqual(expected,test.expected,String(test.seed))
}
console.log('PASS D1.1',corpus.cases.length,process.version)
