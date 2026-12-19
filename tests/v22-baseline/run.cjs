const {S,seed,trace,gapUI}=require('./source.cjs'),fs=require('fs'),crypto=require('crypto')
const abs=Math.abs,mod=x=>(x%7+7)%7
const save=(n,x)=>fs.writeFileSync(n+'.json',JSON.stringify(x,null,1))
function audit(ex,c){
 const {rhBars:R,lhBars:L,grade:g,gradeSpec:spec,meterInfo:{barTicks:T},bars:B,keyObj:k}=ex
 let issues=[],flags=[],m={risk:0,shift:0,change:0,P5:0,P8:0,clash:0,repeat:0,abab:0},gap=[],counter={n:0,s:0,t:0,j:0,nt:0,nj:0,rt:0,rj:0},opening
 const bad=(code,b=-1,h='',tick=0,data)=>issues.push({code,bar:b+1,h,tick,data})
 const idx='CDEFGAB'.indexOf(k.tonic),first=28+idx,shift=g>=3&&idx>=4?Math.min(g-1,idx-3):0
 const lo=Math.max(27,first+spec.rangeDegrees[0]-shift),hi=Math.min(42,first+spec.rangeDegrees[1]-shift)
 function finite(x){return typeof x==='number'?Number.isFinite(x):!x||typeof x!=='object'||Object.values(x).every(finite)}
 if(!finite(ex))bad('nonfinite')
 for(let [part,h,dir] of [[R,'rh',1],[L,'lh',-1]]){
 let a=null,last=null,seq=[],heard=0
 if(part.length!==B)bad('bars',part.length,h)
 for(let [b,bar] of part.entries()){
 let tick=0,mel=dir===1||!!bar.melodic
 for(let e of bar.events){
 const fail=(code,data)=>bad(code,b,h,e.tick,data)
 if(!finite(e))fail('NaN')
 if(e.tick!==tick||!Number.isInteger(e.dur16)||e.dur16<=0)fail('ticks')
 tick+=e.dur16
 if(e.isRest){a=null;seq=[];if(e.notes.length)fail('rest');continue}
 const ns=e.notes,F=e.fingering||[],n=ns[0],f=F[0]
 if(!n){fail('emptyAttack');continue}
 heard++
 if(F.length!==ns.length||F.some((x,i)=>!Number.isInteger(x)||x<1||x>5||i&&(x-F[i-1])*dir<=0||i&&ns[i].step<=ns[i-1].step))fail('finger',F)
 for(let q of ns){
 const p=q.step
 const matchesMidi=[p,q.acc,q.midi].every(Number.isInteger)&&q.midi===12*(1+Math.floor(p/7))+[0,2,4,5,7,9,11][mod(p)]+q.acc
 if(!matchesMidi||mod(p-idx)!==q.degree)fail('pitch',q)
 if(!matchesMidi||abs(q.acc)>2)fail('invalidAccidental',q)
 else if(abs(q.acc)===2){
 const tonal=q.acc===2&&q.degree===mod(p-idx)&&
   (q.degree===6&&['gis-moll','dis-moll','ais-moll'].includes(k.id)||q.degree===5&&k.id==='ais-moll')
 if(tonal)flags.push({code:'doubleSharpTonal',bar:b+1,h,tick:e.tick,data:q})
 else fail('invalidAccidental',q)
 }
 if(dir===1?(p<lo||p>hi):p<14||p>27)fail('range',p)
 if(dir<0&&mel&&g>1){
 const r=p-idx-((g===2?idx<=3:idx<=2)?21:14)
 if(p<(g<=4?17:16)||r+first<lo||r+first>hi)fail('lhWindow',[p,r])
 }
 if(g===1){
 const d=p-(dir===1?first:(idx<3?21:14)+idx)
 if(d<0||d>4||f!==(dir===1?1+d:5-d))fail('five',[p,d,f])
 }
 }
 if(last){
 const jump=S.bassJump(last.e.notes.map(q=>q.step),ns.map(q=>q.step))
 const limit=dir===1||mel&&last.mel?spec.maxLeap:Math.max(4,spec.maxLeap)
 if(jump>limit)fail('leap',[jump,limit,last.b+1,last.mel,mel,!!a])
 if(jump>spec.maxLeap&&limit>spec.maxLeap)flags.push({code:'aboveMelodyLimit',bar:b+1,h,tick:e.tick,jump})
 }
 if(a){
 const A=a.fingering
 if(!Number.isFinite(S.moveCost(a,e,A,F,dir,g)))fail('path')
 if(ns.length!==a.notes.length||ns.some((q,i)=>q.step-a.notes[i].step!==dir*(F[i]-A[i])))m.shift++
 if(a.notes.length===1&&ns.length===1){
 const delta=n.midi-a.notes[0].midi,u=A[0]
 if(!delta&&f!==u)m.change++
 if(a.legato&&!a.phraseEnd&&!a.staccato&&u>1&&f>1&&(delta*dir*(f-u)<0||abs(f-u)===1&&abs(delta)>4))m.risk++
 if(abs(delta)===3&&abs(n.step-a.notes[0].step)===1)gap.push({bar:b+1,h,tick:e.tick,cross:b!==last.b,mel:mel&&last.mel})
 }
 }
 if(mel){
 if(!opening||b*T+e.tick<opening.time)opening={time:b*T+e.tick,d:n.degree}
 seq.push(n)
 const z=seq.length,d=z>1?n.step-seq[z-2].step:0,prior=z>2?seq[z-2].step-seq[z-3].step:0
 if(z>1){counter.n++;if(abs(d)===1)counter.s++;if(abs(d)===2)counter.t++;if(abs(d)>=3)counter.j++}
 if(abs(prior)>=2){let i=abs(prior)===2?'t':'j';counter['n'+i]++;if(prior*d<0)counter['r'+i]++}
 let r=1;while(r<z&&seq[z-1-r].midi===n.midi)r++
 m.repeat=Math.max(m.repeat,r)
 if(z>=4&&seq[z-2].midi!==n.midi){r=2;while(r<z&&seq[z-r-1].midi===seq[z-r+1].midi)r++;if(r>=4)m.abab=Math.max(m.abab,r)}
 }else seq=[]
 a=e;last={e,b,mel}
 }
 if(tick!==T)bad('sum',b,h,tick)
 }
 if(!heard)bad('empty',-1,h)
 }
 for(const s of ex.slurs)for(let end of ['start','end']){
 let b=s[end+'Bar'],e=(s.hand==='lh'?L:R)[b]?.events[s[end+'Idx']]
 if(!e||e.isRest)bad('slur',b,s.hand)
 }
 const distance=require('./spacing.cjs')(R,L)
 for(const hit of distance.hard)bad('midiCollision',hit.bar-1,'both',hit.tick,hit)
 for(const hit of distance.soft)flags.push({code:'belowThird',...hit})
 let old
 for(let b=0;b<B;b++){
 for(let t of T===16?[0,8]:ex.meter==='6/8'?[0,6]:[0]){
 let [r,l]=[R,L].map(p=>p[b].events.find(e=>e.tick<=t&&e.tick+e.dur16>t))
 if(!r||!l||r.isRest||l.isRest){old=null;continue}
 let x=r.notes.at(-1).midi,y=l.notes[0].midi,i=(x-y)%12
 function flag(code){m[code]++;flags.push({code,bar:b+1,tick:t,x,ys:l.notes.map(q=>q.midi),old})}
 if(old&&(x-old.x)*(y-old.y)>0&&old.i===i&&[0,7].includes(i))flag(i?'P5':'P8')
 if(Math.min(r.tick+r.dur16,l.tick+l.dur16)-t>=4&&l.notes.some(q=>[1,2,6,10,11].includes((x-q.midi)%12)))flag('clash')
 old={x,y,i}
 }
 }
 for(let i of ['s','t','j'])m[i]=counter.n?100*counter[i]/counter.n:null
 for(let i of ['t','j'])m['r'+i]=counter['n'+i]?100*counter['r'+i]/counter['n'+i]:null
 let train=k.mode==='minor'&&ex.minorForm==='harmonic'&&g>=3&&ex.gapMode==='train'
 return {issues,flags,m,gap,train,ui:train?gapUI(ex):null,plan:trace.train,opening:opening?.d,texture:ex.texture,kind:ex.dialogueKind,sections:ex.handSections,counter}
}
function play(c){seed(c.seed);return S.generateExercise(c.params)}
function run(c){
 seed(c.seed);let start=performance.now(),ex
 try{ex=S.generateExercise(c.params)}catch(e){return {...c,issues:[{code:'exception',bar:null,data:e.stack}],m:{},flags:[],gap:[]}}
 let ms=performance.now()-start
 return {...c,...audit(ex,c),ms,hash:crypto.createHash('sha256').update(JSON.stringify(ex)).digest('hex')}
}
if(require.main===module){
 for(let name of ['base','stress']){
 let list=require('./'+name+'.json');list.slice(0,12).forEach(run)
 let rows=list.map(run);save(name+'-results',rows)
 }
}
module.exports={audit,play,save,run}
