const assert=require('node:assert/strict'),{audit,play}=require('./run.cjs')
let c=require('./base.json')[0]
for(const [code,mutate] of Object.entries({
 sum:e=>e.dur16++,ticks:e=>e.tick++,NaN:e=>e.fingering[0]=NaN,finger:e=>e.fingering[0]=6,pitch:e=>e.notes[0].midi++,invalidAccidental:e=>e.notes[0].acc=2,midiCollision:e=>e.notes[0].midi=40,range:e=>e.notes[0].step=50,five:e=>e.fingering[0]=5,leap:e=>e.notes[0].step=50,path:(e,s)=>{let b=s.rhBars[0].events[1];b.notes[0].midi=e.notes[0].midi+2;b.fingering[0]=e.fingering[0]}
})){
 const s=play(c);mutate(s.rhBars[0].events[0],s)
 assert(audit(s,c).issues.some(i=>i.code===code),code)
}
assert.equal(require('./references.json').length,12)
assert.equal(require('./fixtures.json').length,46)
assert.equal(require('./controls.json').gapInfo.ui,false)
assert.equal(require('./witness.json').filter(x=>x.witness).length,8)

const {S}=require('./source.cjs')
for(const [id,d,acc,valid] of [
 ['gis-moll',6,2,true],['dis-moll',6,2,true],['ais-moll',6,2,true],['ais-moll',5,2,true],
 ['gis-moll',5,2,false],['a-moll',6,2,false],['ais-moll',6,-2,false],['ais-moll',6,3,false]
]){
 const s=play(c),key=s.keyObj=S.KEY_BY_ID[id]
 const n=S.degreeToPitch(key,d,3)
 n.midi+=acc-n.acc
 n.acc=acc
 s.rhBars[0].events[0].notes=[n]
 const check=()=>{
   const {issues,flags}=audit(s,c)
   return [...issues,...flags].filter(i=>i.data===n).map(i=>i.code)
 }
 assert.deepEqual(check(),[valid?'doubleSharpTonal':'invalidAccidental'])
 n.midi++
 assert.deepEqual(check(),['pitch','invalidAccidental'])
}
