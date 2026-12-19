for(let name of ['base','stress']){
if(!require('fs').existsSync(name+'-results.json'))continue
let rows=require('./'+name+'-results.json')
for(let mode of ['accomp','mixed','dialogue']){
let a=rows.filter(x=>x.params.handMode===mode),t=a.filter(x=>x.train),miss=t.filter(x=>!x.gap.some(z=>z.mel))
console.log(name,mode,t.length,miss.length,t.filter(x=>!x.ui).length,miss.slice(0,5).map(x=>[x.seed,x.plan,x.gap.length]),a.reduce((s,x)=>s+x.ms,0))
for(let [k,v] of Object.entries(Object.groupBy(a.flatMap(x=>x.issues.map(i=>({...i,seed:x.seed}))),x=>x.code)))console.log(k,v.length,new Set(v.map(x=>x.seed)).size,JSON.stringify(v[0]).slice(0,190))
}}
