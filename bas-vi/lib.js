// lib.js: load(plik) -> {Studio, gen(parametry z seed)}; line(e, "lhBars"|"rhBars") -> takty jako midi/dlugosc w szesnastkach
const fs=require('fs'),vm=require('vm')
exports.load=f=>{const s=fs.readFileSync(f,'utf8'),a=s.indexOf('const mod=n=>'),b=s.indexOf('function defaults(k,b,l){',a),c=s.indexOf('const Studio = (()=>{'),d=s.indexOf('\n})()',c)+5
 const M=Object.create(Math),x={Math:M,console};M.random=Math.random
 for(const k of Object.getOwnPropertyNames(Math))if(k!=='random')M[k]=Math[k]
 const S=vm.runInNewContext(s.slice(a,b)+s.slice(c,d)+';Studio',x)
 return {Studio:S,gen({seed,...p}){let state=seed;M.random=()=>{let z=state=(state+0x6d2b79f5)>>>0;z=Math.imul(z^(z>>>15),z|1);z^=z+Math.imul(z^(z>>>7),z|61);return((z^(z>>>14))>>>0)/4294967296};return S.generateExercise(p)}}}
exports.line=(e,p)=>e[p].map(b=>b.events.map(z=>(z.isRest?'-':z.notes.map(n=>n.midi).join('+'))+'/'+z.dur16).join(' '))
