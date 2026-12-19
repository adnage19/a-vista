// Configuration only. No generator calls or outcome selection.
const {S, rng} = require('./source.cjs')
const assert = require('node:assert/strict')
const random = rng(220022)
const pick = xs => xs[Math.floor(random()*xs.length)]
const modes = ['accomp', 'mixed', 'dialogue']
const rows = []
const used = [...require('./base.json'), ...require('./stress.json'),
  ...Object.values(require('./controls.json')), ...require('./witness.json').map(w=>w.witness)]
const seeds = new Set(used.map(c=>c.seed))
const configs = new Set(used.map(c=>JSON.stringify(c.params)))
for (const {grade, meters} of S.grade) {
  for (let i=0; i<15; i++) {
    const meter = meters[(i+grade)%meters.length]
    const keyId = S.ALL_KEYS[2*((i*7+grade)%15)+(i%3===0 ? 0 : 1)].id
    const minorForm = i%3===0 ? 'auto' : ['harmonic','mixed','melodic','natural','auto'][i%5]
    const gapMode = minorForm==='harmonic' ? 'train' : ['limit','allow','train'][(i+grade)%3]
    const rhythm = pick(Object.keys(S.rhythmModes).filter(x=>S.rhythmAllowed(x,grade,meter)))
    const texture = grade>=3 && meter==="3/4" && i<4 ? "waltz" : pick(Object.keys(S.textures).filter(x=>S.textureAllowed(x,grade,meter)))
    const params = {grade,meter,keyId,minorForm,gapMode,bars:[4,8,12,16][(Math.floor(i/4)+grade+i)%4],
      style:(Math.floor(i/3)+grade)%3,rhythm,texture,dialogueKind:pick(['auto','alternate','imitation']),
      endRest:pick([false,'one','two','vary']),triad:pick(['auto','521','531'])}
    for (const handMode of modes) {
      const seed = 220000001 + rows.length
      const config = {...params,handMode}
      assert(!seeds.has(seed) && !configs.has(JSON.stringify(config)))
      seeds.add(seed)
      configs.add(JSON.stringify(config))
      rows.push({seed,params:config})
    }
  }
}
assert.equal(rows.length,270)
for (const k of ['keyId','grade','meter','handMode','minorForm','gapMode','bars','style','rhythm','texture']) {
  console.log(k, new Set(rows.map(c=>c.params[k])).size)
}
require('node:fs').writeFileSync('holdout.json',JSON.stringify(rows,null,1)+'\n')
