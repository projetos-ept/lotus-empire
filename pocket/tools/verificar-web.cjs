// Origem simulada do pacote web. Todas as requisições usam arquivos locais.
const {chromium}=require(process.env.PLAYWRIGHT_PATH)
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
const root=path.resolve(__dirname,'../../estudo-temp/pages-web')
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH})
try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 const bad=[],files=[]
 let mode='standard'
 await p.route('**/*',async r=>{
  let file=new URL(r.request().url()).pathname.replace('/lotus-empire/','')||'index.html'
  if(!/^(assets\/)?[A-Za-z0-9_-]+\.(html|js|webp|txt)$/.test(file))return r.abort()
  if((mode==='minimal'&&file.endsWith('.webp')&&!['atores.webp','vale.webp'].includes(file))||(mode==='fail'&&file==='vale.webp'))return r.abort()
  if(!fs.existsSync(path.join(root,file))){bad.push(file);return r.abort()}
  files.push(file)
  return r.fulfill({path:path.join(root,file)})
 })
 p.on('pageerror',e=>{bad.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(10000)
 const url='https://test.invalid/lotus-empire/'
 for(mode of ['standard','minimal','fail']){
  files.length=0
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await p.waitForSelector('#play:enabled')
  console.log(mode,await p.innerText('#play'),files,await p.innerText('#arrival'))
  if(mode==='fail'){
   assert.match(await p.innerText('#play'),/Tentar novamente/)
   mode='standard';await p.click('#play')
   await p.waitForSelector('#play:enabled')
   assert.match(await p.innerText('#play'),/Continuar/)
   break
  }
  if(mode==='standard')assert.match(await p.innerText('#play'),/Iniciar jornada/)
  if(mode==='minimal')assert.match(await p.innerText('#play'),/Continuar/)
  await p.tap('#play')
  await p.tap('#map')
  await p.tap('#close')
  await p.tap('#quest')
  await p.waitForFunction(()=>JSON.parse(JSON.parse(localStorage.getItem('ambara.pocket.v1'))[0].snapshot).dead.length>0)
  await p.tap('#profile')
  await p.tap('[data-avatar="1"]')
  await p.waitForTimeout(150)
  assert.equal(await p.innerText('#hero'),'Mira')
 }
 assert.deepEqual(bad,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
