const {original,seed}=require('./source.cjs'),{save}=require('./run.cjs'),crypto=require('crypto')
let count=0
for(let name of ['base','stress'])for(let c of require('./'+name+'-results.json')){
 seed(c.seed)
 let hash=crypto.createHash('sha256').update(JSON.stringify(original.generateExercise(c.params))).digest('hex')
 if(hash!==c.hash)throw Error(String(c.seed))
 count++
}
save('replay',{count,node:process.version});console.log(count)
