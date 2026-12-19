const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const root=process.env.AVISTA||path.resolve(__dirname,'../..')
const git=(...args)=>require('child_process').execFileSync('git',args,{cwd:root}).toString().trim()
// Byte ranges are valid only for the original v21.1 index.html.
if(git('rev-parse','HEAD:index.html')!=='48d60fd59bfa6ee6c956ada12c76d365896e0010' ||
   git('status','--porcelain','--','index.html'))throw Error('Use a clean d7d5547 index.html (AVISTA)')
const fd=fs.openSync(path.join(root,'index.html'),'r')
function part(a,b){let buf=Buffer.alloc(b-a);fs.readSync(fd,buf,0,buf.length,a);return buf.toString().split('</script>')[0]}
const music=part(109081,122739),studio=part(122767,220559),ui=part(265018,290243)
fs.closeSync(fd)
module.exports={music,studio,ui}
function rng(seed){return ()=>{let t=seed=(seed+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
let random,trace={}
const context=vm.createContext({rand:()=>random(),trace})
const S=vm.runInContext('Math.random=rand;\n'+music.split('function defaults')[0]+studio.replace('return {ALL_KEYS,','return {degreeToPitch,bassJump,assignExpression,spelling,moveCost,fingerShapes,ALL_KEYS,').replace('let phrase=[]\n    function plan()', 'trace.maps=[expected.size,repriseOf.size];let phrase=[]\n    function plan()').replace('train=planTraining(true)||planTraining(false)','train=trace.train=planTraining(true)||planTraining(false)')+'\nStudio',context)
const gapUI=vm.runInContext('(ex)=>{'+ui.slice(ui.indexOf('let prev=null,found=false'),ui.indexOf("if(!found)$('gapInfo')"))+'return found}',context)
function seed(n){random=rng(n);delete trace.train}
module.exports={S,seed,rng,trace,gapUI}
module.exports.original=vm.runInContext('Math.random=rand;\n'+music.split('function defaults')[0]+studio+'\nStudio',vm.createContext({rand:()=>random()}))
