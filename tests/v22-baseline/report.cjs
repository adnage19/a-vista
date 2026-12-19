const {save,play}=require('./run.cjs'),fs=require('fs')
let lines=[],print=(...s)=>lines.push(s.join(' ')),ledger=[],soft=[],summary={}
let modes=['accomp','mixed','dialogue']
function table(headers,rows){print('| '+headers.join(' | ')+' |');print('|'+headers.map(()=> '---').join('|')+'|');for(let r of rows)print('| '+r.join(' | ')+' |');print('')}
function stats(a){a=a.filter(Number.isFinite).sort((a,b)=>a-b);let n=a.length;return {n,q:[(a[(n-1)>>1]+a[n>>1])/2,a[Math.ceil(n*.90)-1],a[Math.ceil(n*.95)-1],a[n-1]].map(x=>+x.toFixed(2))}}
let labels={s:'Sekundy %',t:'Tercje %',j:'Kwarty i większe %',rt:'Zwrot po tercji %',rj:'Zwrot po ≥ kwarcie %',repeat:'Seria jednej nuty',abab:'ABAB w nutach',P5:'Kwinty',P8:'Oktawy',clash:'Starcia',risk:'Ryzyko legato',shift:'Zmiany pozycji',change:'Zmiana palca',ms:'Czas w ms'}
let fixes={midiCollision:['wysoki','Studio','Sprawdź kolejność MIDI obu rąk przed przyjęciem układu.'],invalidAccidental:['wysoki','spelling','Sprawdź alterację, stopień i MIDI.'],leap:['wysoki','smoothVoice / glideForward','Sprawdź obie krawędzie LH po połączeniu sekcji do końca finału. Ponów dobór pozycji, gdy limit jest przekroczony.'],train:['średni','generateHandDialogue','Sprawdź gotową melodię obu rąk po scaleniu. Ponów dobór motywu lub progresji, gdy brak interwału.'],gapInfo:['średni','studio-ui.js gapInfo','Przenieś last przed pętlę taktów LH i zeruj po pauzie lub przerwie w melodii.']}
function record(c,i){let [priority,where,fix]=fixes[i.code];ledger.push({seed:c.seed,params:c.params,...i,priority,where,fix})}
print('# A Vista · Studio · Etap A\n\nBaza v21.1 · d7d5547e4218ce66ea3d09e06b59e13054381add · Node '+process.version+'\n')
for(let name of ['base','stress']){
 let rows=require('./'+name+'-results.json'),sets=modes.map(m=>rows.filter(x=>x.params.handMode===m))
 let res=summary[name]={}
 print('## '+(name==='base'?'Korpus bazowy':'Obciążenie')+' · '+rows.length+'\n')
 for(let x of rows){
 // Archiwalne wyniki v21.1 zawierają jeszcze wspólną metrykę double.
 if(x.issues.some(i=>i.code==='double'))Object.assign(x,require('./run.cjs').audit(play(x),x))
 for(let i of x.issues)record(x,i)
 if(x.train&&!x.gap.some(z=>z.mel))record(x,{code:'train',bar:[1,x.params.bars],witness:require('./witness.json').find(w=>w.seed===x.seed).witness})
 for(let f of x.flags)soft.push({seed:x.seed,params:x.params,...f})
 }
 let header=['Miara',...modes]
 table(header,[...[1,2,3,4,5,6].map(g=>['Klasa '+g,...sets.map(a=>a.filter(x=>x.params.grade===g).length)]),...['exception','empty','emptyAttack','nonfinite','NaN','bars','sum','ticks','rest','pitch','invalidAccidental','doubleSharpTonal','range','lhWindow','five','leap','midiCollision','finger','path','slur'].map(k=>[k,...sets.map(a=>{let v=a.map(x=>(k==='doubleSharpTonal'?x.flags:x.issues).filter(i=>i.code===k).length);return v.filter(Boolean).length+' / '+v.reduce((a,b)=>a+b,0)})]),['train udane / żądane',...sets.map(a=>a.filter(x=>x.train&&x.gap.some(z=>z.mel)).length+' / '+a.filter(x=>x.train).length)],['train z interwałem przez kreskę',...sets.map(a=>a.filter(x=>x.train&&x.gap.some(z=>z.cross&&z.mel)).length)],['Bas ponad limit melodii w granicach limitu basu',...sets.map(a=>a.filter(x=>x.flags.some(f=>f.code==='aboveMelodyLimit'&&f.jump<=Math.max(4,[2,2,3,4,5,6][x.params.grade-1]))).length)]])
 print('Metryka doubleSharpTonal jest informacyjna. Naruszenia podano jako liczbę ćwiczeń / liczbę wystąpień. Dla rozkładów kolejno mediana / p90 / p95 / maksimum.\n')
 table(header,Object.entries(labels).map(([k,label])=>[label,...sets.map((a,i)=>{let r=stats(a.map(x=>k==='ms'?x.ms:x.m[k]));(res[modes[i]]??={})[k]=r;return r.q.join(' / ')})]))
 table(header,[['Otwarcie I / III / V / inne',...sets.map(a=>[0,2,4,-1].map(d=>a.filter(x=>d===-1?![0,2,4].includes(x.opening):x.opening===d).length).join(' / '))],...['P5','P8','clash','risk','shift','change'].map(k=>[labels[k]+' · ćwiczenia / zdarzenia',...sets.map(a=>a.filter(x=>x.m[k]).length+' / '+a.reduce((s,x)=>s+x.m[k],0))]),['Najwolniejszy seed',...sets.map(a=>a.toSorted((x,y)=>y.ms-x.ms)[0].seed)]])
}
let control=require('./controls.json').gapInfo
record(control,{code:'gapInfo',bar:12,h:'lh',tick:0,data:'MIDI 53 → 56'})
save('summary',summary);save('findings',ledger);save('signals',soft)
print('## Przekroczenie limitu basu i brak interwału\n')
table(['Seed','Typ','Takt lub zakres','Skok / limit albo seed udanej próby'],ledger.filter(x=>['train','leap'].includes(x.code)).map(x=>[x.seed,x.code,[x.bar].flat().join('–'),x.witness?.seed??x.data.slice(0,2).join(' / ')]))
print('## Przykłady do gry\n\nZapis międzynarodowy, B oznacza H. Po ukośniku palce od dołu, w nawiasie długość w szesnastkach. R oznacza pauzę.\n')
let refs=[]
for(let seed of [21001,21035,21183,21196,21383,21396,21542,21574,21741,21820,21912,21938]){
 let {params}=require('./base.json').find(x=>x.seed===seed),e=play({seed,params})
 let part=p=>p.map(b=>b.events.map(x=>(x.isRest?'R':x.notes.map(n=>'CDEFGAB'[n.step%7]+(['b','','#'][n.acc+1])+Math.floor(n.step/7)).join('+')+'/'+x.fingering.join('-'))+'('+x.dur16+')').join(' ')).join(' | ')
 let rh=part(e.rhBars),lh=part(e.lhBars)
 refs.push({seed,params,rh,lh})
 print('### '+params.grade+' · '+seed+'\n\n`'+JSON.stringify(params)+'`\n\n'+[rh,lh].map((p,i)=>(i?'LH ':'RH ')+p.split(' | ').slice(0,2).join(' | ')).join('<br>\n')+'\n')
}
save('references',refs)
fs.writeFileSync('RAPORT.md',lines.join('\n')+'\n'+fs.readFileSync('metoda.md','utf8'))
