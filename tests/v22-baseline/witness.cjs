const {play,audit,save}=require('./run.cjs')
let out=[]
for(let c of [...require('./base-results.json'),...require('./stress-results.json')].filter(x=>x.train&&!x.ui)){
 let row={seed:c.seed,params:c.params,progression:play(c).progression}
 for(let i=1;i<=128;i++){
 let seed=1000000+c.seed*150+i,x={seed,params:c.params},e=play(x),a=audit(e,x)
 if(a.gap.some(z=>z.mel)&&!a.issues.some(z=>z.code!=='double')){row.witness={seed,kind:e.dialogueKind,gap:a.gap.find(z=>z.mel)};break}
 }
 out.push(row);console.log(c.seed,row.witness);save('witness',out)
}
