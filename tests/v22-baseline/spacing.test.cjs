const assert = require('node:assert/strict')
const spacing = require('./spacing.cjs')
const {audit} = require('./run.cjs')
const part = (notes,tick=0) => [{events:[{tick,dur16:4,notes:notes.map(([midi,step])=>({midi,step}))}]}]
const left = part([[59,27],[55,25]])
const counts = s => [s.pairs,s.hard.length,s.soft.length]
assert.deepEqual(counts(spacing(part([[62,29],[60,28]]),left)),[1,0,1])
assert.deepEqual(counts(spacing(part([[59,28]]),left)),[1,1,1])
assert.deepEqual(counts(spacing(part([[58,27]]),left)),[1,1,1])
assert.deepEqual(counts(spacing(part([[62,29]]),left)),[1,0,0])
assert.deepEqual(counts(spacing(part([[58,27]],4),left)),[0,0,0])
assert.deepEqual(counts(spacing(part([[58,27]],3),left)),[1,1,1])
const rest = part([])
rest[0].events[0].isRest = true
assert.deepEqual(counts(spacing(rest,left)),[0,0,0])
// Exercise the validator integration without generating a baseline piece.
for (const midi of [59,60]) {
  const rhBars=part([[midi,28]]),lhBars=part([[59,27]])
  for(const bars of [rhBars,lhBars]) bars[0].events[0].fingering=[1]
  const x = audit({rhBars,lhBars,grade:3,gradeSpec:{rangeDegrees:[-1,7]},
    meterInfo:{barTicks:4}, bars:1,keyObj:{tonic:'C'},slurs:[]},{})
  assert.equal(x.issues.some(i=>i.code==='midiCollision'),midi===59)
  assert(x.flags.some(i=>i.code==='belowThird'))
}
