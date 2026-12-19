const {S,trace,gapUI,seed}=require('./source.cjs'),{play,save}=require('./run.cjs'),assert=require('node:assert/strict')
let results=[]
function check(name,actual,expected){actual=JSON.parse(JSON.stringify(actual));assert.deepEqual(actual,expected,name);results.push({name,actual})}
seed(211)
let key=S.KEY_BY_ID['a-moll']
function ev(d,tick=0,chord='I',oct=3){return {degree:d,tick,dur16:4,chord,notes:[S.degreeToPitch(key,d,oct)]}}
function pattern(ds,lh=true,ch='I'){return {melodic:lh,chord:ch,events:ds.map((d,i)=>ev(d,4*i,ch,lh?3:4))}}
function spell(bars,form,left,other){S.spelling(key,bars,form,'2/4',left,other);return bars.flatMap(b=>b.events.map(e=>e.notes[0].acc))}
for(let form of ['mixed','melodic']){
 for(let left of [true,false])check(form+' '+(left?'LH':'RH')+' V VI | VII I',spell([pattern([4,5],left),pattern([6,7],left)],form,left),[0,1,1,0])
 check(form+' LH VI VI | VII I',spell([pattern([5,5]),pattern([6,7])],form,true),[0,1,1,0])
 for(let clash of [false,true])check(form+' overlapAt '+clash,spell([pattern([4,5]),pattern([6,7])],form,true,[pattern(clash?[4,5]:[5,4],false),pattern([2,0],false)]),clash?[0,0,0,0]:[0,1,1,0])
}
for(let left of [true,false])for(let turn of [true,false]){
 let b=pattern([6,5],left,'V');b.events[0].turn=turn
 check('mixed VII VI V '+(left?'LH':'RH')+' turn='+turn,spell([b],'mixed',left),[left||!turn?1:0,0])
}
let bars=[pattern([4,5]),pattern([6,7])]
S.spelling(key,bars,'harmonic','2/4',true)
const ui=bs=>gapUI({handMode:'dialogue',rhBars:[],lhBars:bs})
check('gapInfo LH VI | VII',ui(bars),false)
check('gapInfo LH VI VII',ui([{melodic:true,events:[bars[0].events[1],bars[1].events[0]]}]),true)
check('gapInfo RH VI | VII',gapUI({rhBars:bars}),true)
for(let left of [false,true]){
 let dir=left?-1:1
 for(let tag of ['legato','phraseEnd','staccato']){
 let a=ev(0),b=ev(0);a.legato=true;a[tag]=true
 check('repeat '+dir+' '+tag,String(S.moveCost(a,b,[3],[2],dir,4)),!left&&tag!=='legato'?'3':'Infinity')
 check('shift '+dir+' '+tag,S.moveCost(a,ev(dir*4),[4],[2],dir,4),tag==='legato'?78:22)
 }
 let bar=pattern([0,2,4,2,0,2,4,2],left);bar.melodic=false;bar.events.forEach((e,i)=>{e.tick=2*i;e.dur16=2})
 S.fingers([bar],left,4);check('expected/repriseOf '+dir,trace.maps,left?[8,4]:[0,0])
 let a=ev(0),z=ev(4,8);S.fingers([{events:[a,{isRest:true,tick:4,dur16:4,notes:[]},z]}],left,4)
 check('restart after rest '+dir,[a.finger,z.finger].every(Boolean),true)
 let one=ev(2);delete one.degree;check('no degree '+dir,String(S.fingerShapes(one,left,1)[0][0]),left?'3':'NaN')
 for(let span of [5,6,7]){
 let x=ev(0);x.notes.push(ev(span).notes[0]);let v
 try{v=String(S.fingerShapes(x,left,4))}catch(e){v=e.name}
 check('span '+span+' '+dir,v,span===5?(left?'5,1':'1,5'):left?'TypeError':'undefined')
 }
}
for(let handMode of ['accomp','mixed','dialogue']){
 let ex=play({seed:211,params:{grade:5,meter:'4/4',handMode,bars:8}})
 let expr=S.assignExpression(ex.rhBars,ex.gradeSpec,ex.style,ex.lhBars,handMode)
 let lengths=[]
 for(let rest of ['one','one','two',false,'two','one',false]){
 S.setEnding(ex,rest);let es=ex.rhBars.at(-1).events;lengths.push(es[0].dur16)
 assert.equal(es.reduce((s,e)=>s+e.dur16,0),16)
 for(let s of [...expr.slurs,...ex.slurs])for(let p of ['start','end'])assert.ok(!(s.hand==='lh'?ex.lhBars:ex.rhBars)[s[p+'Bar']].events[s[p+'Idx']].isRest)
 }
 check('ending '+handMode,lengths,[12,12,8,16,8,12,16])
}

for(const left of [false,true]){
 let out=[]
 for(const mode of ['rest','phraseEnd','staccato']){
 const a=ev(0),b=ev(0,8)
 if(mode!=='rest'){a[mode]=true;b.tick=4}
 S.fingers([{events:mode==='rest'?[a,{isRest:true,tick:4,dur16:4,notes:[]},b]:[a,b]}],left,4)
 out.push([a.finger,b.finger])
 }
 check('rest vs phraseEnd vs staccato '+(left?'LH':'RH'),out.map(x=>!!x[1]),[true,false,false])
}
save('fixtures',results)
