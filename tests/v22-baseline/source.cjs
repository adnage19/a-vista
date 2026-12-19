const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const root=process.env.AVISTA||path.resolve(__dirname,'../..')
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
function section(name){
 const marker='<!-- '+name+'.js -->',start=html.indexOf(marker)
 const script=html.slice(start+marker.length).match(/^\s*<script\b[^>]*>([\s\S]*?)<\/script>/)
 if(start<0||!script)throw Error('Missing script after '+marker)
 return script[1]
}
const glyph=section('glyph'),music=section('music'),studio=section('studio')
const engrave=section('engrave'),ui=section('studio-ui')
function rng(seed){return ()=>{let t=seed=(seed+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
let random,trace={}
const context=vm.createContext({rand:()=>random(),trace})
const S=vm.runInContext('Math.random=rand;\n'+music.split('function defaults')[0]+studio.replace('return {ALL_KEYS,','return {degreeToPitch,bassJump,assignExpression,spelling,moveCost,fingerShapes,ALL_KEYS,').replace('let phrase=[]\n    function plan()', 'trace.maps=[expected.size,repriseOf.size];let phrase=[]\n    function plan()').replace('train=planTraining(true)||planTraining(false)','train=trace.train=planTraining(true)||planTraining(false)')+'\nStudio',context)
const gapUI=vm.runInContext('(ex)=>{'+ui.slice(ui.indexOf('let prev=null,found=false'),ui.indexOf("if(!found)$('gapInfo')"))+'return found}',context)
function seed(n){random=rng(n);delete trace.train}
module.exports={S,seed,rng,trace,gapUI,glyph,music,studio,engrave,ui}
module.exports.original=vm.runInContext('Math.random=rand;\n'+music.split('function defaults')[0]+studio+'\nStudio',vm.createContext({rand:()=>random()}))
