const assert=require('node:assert/strict'),{audit,play}=require('./run.cjs')
let c=require('./base.json')[0]
for(const [code,mutate] of Object.entries({
 sum:e=>e.dur16++,ticks:e=>e.tick++,NaN:e=>e.fingering[0]=NaN,finger:e=>e.fingering[0]=6,pitch:e=>e.notes[0].midi++,double:e=>e.notes[0].acc=2,midiCollision:e=>e.notes[0].midi=40,range:e=>e.notes[0].step=50,five:e=>e.fingering[0]=5,leap:e=>e.notes[0].step=50,path:(e,s)=>{let b=s.rhBars[0].events[1];b.notes[0].midi=e.notes[0].midi+2;b.fingering[0]=e.fingering[0]}
})){
 const s=play(c);mutate(s.rhBars[0].events[0],s)
 assert(audit(s,c).issues.some(i=>i.code===code),code)
}
assert.equal(require('./references.json').length,12)
assert.equal(require('./fixtures.json').length,46)
assert.equal(require('./controls.json').gapInfo.ui,false)
assert.equal(require('./witness.json').filter(x=>x.witness).length,8)
