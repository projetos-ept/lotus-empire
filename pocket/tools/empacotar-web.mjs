// Publicação web opcional. A versão de dist continua em PNG para o ZIP offline.
import {createHash} from 'node:crypto'
import {execFile} from 'node:child_process'
import {copyFile, mkdir, readdir, readFile, stat, writeFile} from 'node:fs/promises'
import {dirname, extname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'
import {availableParallelism} from 'node:os'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root,'dist')
const temp = resolve(root,'../estudo-temp')
const output = join(temp,'pages-web')
const cache = join(temp,'cache-webp-q80')
const aliases = ['index-CJsV3Qae.js','index-BOwfodqs.js']
const run = promisify(execFile)
const magick = async args => (await run('magick',args,{
  windowsHide:true, encoding:'buffer', maxBuffer:16*1024*1024,
  env:{...process.env,MAGICK_THREAD_LIMIT:'1'}
})).stdout
const options = ['-quality','80','-define','webp:alpha-quality=100','-define','webp:method=4']
const alpha = file => magick([file,'-alpha','extract','-depth','8','gray:-'])
const hash = buffer => createHash('sha256').update(buffer).digest('hex')
const active = Math.max(1, Math.min(4,availableParallelism()-1))
let converted=0, reused=0, before=0, after=0, pictures=0
await mkdir(cache,{recursive:true})
await mkdir(output,{recursive:true})
const all = (await readdir(source,{recursive:true,withFileTypes:true}))
  .filter(entry=>entry.isFile())
async function pack(entry) {
  const path = join(entry.parentPath,entry.name)
  const rel = path.slice(source.length+1)
  const dest = join(output,rel.replace(/\.png$/i,'.webp'))
  const ext = extname(path).toLowerCase()
  await mkdir(dirname(dest),{recursive:true})
  const data = await readFile(path)
  before+=data.length
  if (ext === '.png') {
    pictures++
    const key = hash(data)
    const webp = join(cache,key+'.webp')
    const verify = join(cache,key+'.ok')
    let found = await readFile(verify,'utf8').catch(()=>null)
    if (found && found===await readFile(webp).then(hash,()=>null)) reused++
    else {
      await magick([path,...options,webp])
      const size = data.readUInt32BE(16)+'x'+data.readUInt32BE(20)
      const convertedSize = await magick(['identify','-ping','-format','%wx%h',webp])
      if (size!==convertedSize.toString()) throw Error('Dimensão divergente em '+rel)
      if ([4,6].includes(data[25]) || data.includes(Buffer.from('tRNS'))) {
        if (!(await alpha(path)).equals(await alpha(webp))) throw Error('Alfa divergente em '+rel)
      }
      found=hash(await readFile(webp))
      await writeFile(verify,found)
      converted++
    }
    // Um novo build do Vite muda a data dos PNGs, mas não seu conteúdo.
    // Não regrave as imagens já verificadas se o conteúdo da saída for igual.
    if (!found || found!==await readFile(dest).then(hash,()=>null)) await copyFile(webp,dest)
  } else if (['.js','.html','.css'].includes(ext)) {
    await writeFile(dest,data.toString('utf8').replace(/\.png\b/gi,'.webp'))
  } else await copyFile(path,dest)
  const size = (await stat(dest)).size
  after+=size
}
const queue = all.slice()
await Promise.all(Array.from({length:active},async()=>{
  while(queue.length) await pack(queue.pop())
}))
// HTMLs anteriores ainda podem estar no cache do visitante. Sirva o mesmo
// código atualizado pelos dois endereços antigos, sem repetir o download.
const html = await readFile(join(output,'index.html'),'utf8')
const script = html.match(/<script\b[^>]*\bsrc=["'](?:\.\/)?assets\/(index-[\w-]+\.js)["']/i)?.[1]
if (!script) throw Error('Não encontrei o script principal do Vite em index.html')
const webJS = await readFile(join(output,'assets',script))
const copies = aliases.filter(name=>name!==script)
for (const alias of copies) await writeFile(join(output,'assets',alias),webJS)
const deployed = after + copies.length * webJS.length
console.log(JSON.stringify({output,script,aliases:copies,files:all.length+copies.length,pictures,converted,reused,before,after,deployed,saving:(100-100*after/before).toFixed(1)+'%'}))
