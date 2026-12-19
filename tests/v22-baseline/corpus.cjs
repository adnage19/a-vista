const {S,rng}=require('./source.cjs'),fs=require('fs')
const random=rng(211),pick=a=>a[Math.floor(random()*a.length)],modes=['accomp','mixed','dialogue']
function build(stress){
 let out=[]
 for(let i=0;i<(stress?100:360);i++){
  let grade=stress?(i<15?1:i<30?3:i<40?4:6):1+Math.floor(i/60)
  let meters=S.grade[grade-1].meters,meter=stress&&grade>=4?['6/8','4/4','3/4'][i%3]:meters[i%meters.length]
  let keyId=stress?pick(['a','as','es','gis','dis','ais','c','e'])+'-moll':S.ALL_KEYS[(i%30*7+Math.floor(i/30))%30].id
  let minorForm=stress?'harmonic':keyId.endsWith('dur')?'auto':pick(['auto','natural','mixed','melodic','harmonic','harmonic','harmonic'])
  let gapMode=stress?'train':pick(minorForm==='harmonic'?['train','train','allow','limit']:['limit','allow','train'])
  let rhythm=pick(Object.keys(S.rhythmModes).filter(x=>S.rhythmAllowed(x,grade,meter)))
  let texture=stress?(grade===1?'long':grade>=4&&meter!=='6/8'?'alberti':'dyads'):pick(Object.keys(S.textures).filter(x=>S.textureAllowed(x,grade,meter)))
  let params={grade,meter,keyId,minorForm,gapMode,bars:stress?16:pick([4,8,12,16]),style:pick([0,1,2]),rhythm,texture,dialogueKind:pick(['auto','alternate','imitation']),endRest:pick([false,'one','two','vary']),triad:pick(['auto','521','531'])}
  for(let handMode of modes)out.push({seed:(stress?90001:21001)+out.length,params:{...params,handMode}})
 }
 return out
}
for(let name of ['base','stress'])fs.writeFileSync(name+'.json',JSON.stringify(build(name==='stress'),null,1))
