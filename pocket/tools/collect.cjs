const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const rect={}
for (const id of [...Array.from({length:8},(_,i)=>'av'+i),'mira','boar','cobra','tiger','boss']){
 const img='public/'+id+'.png'
 rect[id]=JSON.parse(execFileSync(process.execPath,['tools/atlas.cjs',img,...(id.startsWith('av')?[]:['8','8'])]))
 const sizes=rect[id].flat().map(r=>r[3])
 console.log(id,Math.min(...sizes),Math.max(...sizes))
}
rect.queda=JSON.parse(execFileSync(process.execPath,['tools/atlas.cjs','public/queda.png','5','6']))
fs.writeFileSync('src/frames.js','export const frames = '+JSON.stringify(rect)+'\n')
