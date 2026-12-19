const assert = require('node:assert/strict')

// Intersect half-open note intervals. A chord contributes one pair of edges.
function spacing(rh, lh) {
  const result = { pairs: 0, minMidi: null, minSteps: null, hard: [], soft: [] }
  for (const [b, bar] of rh.entries()) {
    for (const r of bar.events) for (const l of lh[b].events) {
      const tick = Math.max(r.tick, l.tick)
      const end = Math.min(r.tick + r.dur16, l.tick + l.dur16)
      if (tick >= end || r.isRest || l.isRest || !r.notes.length || !l.notes.length) continue
      const gap = key => Math.min(...r.notes.map(n => n[key])) - Math.max(...l.notes.map(n => n[key]))
      const midi = gap('midi'), steps = gap('step')
      assert(Number.isFinite(midi) && Number.isFinite(steps))
      const event = {bar: b + 1, tick, end, midi, steps}
      result.pairs++
      result.minMidi = Math.min(result.minMidi ?? Infinity, midi)
      result.minSteps = Math.min(result.minSteps ?? Infinity, steps)
      if (midi <= 0) result.hard.push(event)
      if (steps < 2) result.soft.push(event)
    }
  }
  return result
}
module.exports = spacing

if (require.main === module) {
  const {seed, original} = require('./source.cjs')
  const {createHash} = require('node:crypto')
  const output = {}
  for (const name of ['base', 'stress']) {
    const rows = require('./' + name + '-results.json').map(c => {
      seed(c.seed)
      const ex = original.generateExercise(c.params)
      assert.equal(createHash('sha256').update(JSON.stringify(ex)).digest('hex'), c.hash, String(c.seed))
      const score = spacing(ex.rhBars, ex.lhBars)
      const legacy = c.issues.filter(i => i.code === 'cross').length
      assert.equal(score.soft.length, legacy)
      return {seed:c.seed, mode:c.params.handMode, legacy, ...score}
    })
    const summary = {}
    for (const [mode, group] of Object.entries(Object.groupBy(rows, r => r.mode))) {
      const sum = f => group.reduce((s, r) => s + f(r), 0)
      const min = k => Math.min(...group.map(r => r[k] ?? Infinity))
      summary[mode] = {n:group.length, pairs:sum(r=>r.pairs), minMidi:min('minMidi'),
        minSteps:min('minSteps'), hard:sum(r=>r.hard.length), soft:sum(r=>r.soft.length),
        legacy:sum(r=>r.legacy)}
    }
    output[name] = {summary, rows}
    console.log(name, summary)
  }
  require('node:fs').writeFileSync('spacing.json', JSON.stringify(output,null,1)+'\n')
}
