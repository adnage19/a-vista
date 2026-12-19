const {run,play,save}=require('./run.cjs')
const params=require('./stress.json').find(x=>x.seed===90084).params
const neg={seed:211,params:{...params,bars:4}},a=run(neg)
if(a.gap.length)throw Error('control')
for(let seed=500000;seed<500500;seed++){
 const c={seed,params:{...params,keyId:'a-moll',grade:4}},r=run(c)
 if(!r.ui&&r.gap.some(z=>z.mel&&z.h==='lh'&&z.cross)){
 save('controls',{impossible:{...neg,progression:play(neg).progression},gapInfo:{...c,gap:r.gap,ui:r.ui,progression:play(c).progression}});break
 }
}
