// PLAYWRIGHT_PATH aponta para o módulo. CHROMIUM_PATH aceita um navegador externo.
// node verificar-pages.cjs [mobile|desktop]   Exemplo de rede limitada em Mbps: MBPS=10
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
const url='https://projetos-ept.github.io/lotus-empire/'+(process.env.PAGES_031?'?v=031':'')
const mbps=Number(process.env.MBPS||0)
const delay=Math.max(150000,Math.ceil(1300000/(mbps||100)))
const settings={mobile:{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true},
 desktop:{viewport:{width:1360,height:820}}}

async function measure(browser,kind){
 const page=await browser.newPage(settings[kind])
 page.setDefaultTimeout(10000)
 if(mbps){
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:mbps*125000,uploadThroughput:mbps*12500})
 }
 const errors=[],pending=new Set()
 const begin=Date.now()
 const log=(label,data)=>console.log(kind,Date.now()-begin+'ms',label,JSON.stringify(data))
 const fail=why=>{errors.push(why);log('erro',why)}
 page.on('request',r=>pending.add(r.url()))
 page.on('requestfinished',r=>pending.delete(r.url()))
 page.on('requestfailed',r=>{pending.delete(r.url());fail([r.url(),r.failure()])})
 page.on('pageerror',e=>fail(e.message.slice(0,300)))
 page.on('console',e=>{if(e.type()==='error')fail(e.text().slice(0,300))})
 page.on('crash',()=>fail('Aba encerrada'))
 page.on('response',r=>{
  if(!r.ok())fail([r.status(),r.url()])
  if(r.request().resourceType()!=='image')log('resposta',[r.status(),r.url(),r.headers()['content-type']])
 })
 const report=async label=>log(label,await page.evaluate(()=>{
  const entries=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
  const art=entries.filter(e=>/\.(png|webp|avif|jpe?g)$/i.test(new URL(e.name).pathname))
  const sum=(items,key)=>items.reduce((s,e)=>s+e[key],0)
  const el=s=>document.querySelector(s)
  return {title:document.title,text:el('#arrival')?.innerText,button:el('#play')?.innerText,disabled:el('#play')?.disabled,
   dom:Math.round(entries[0].domContentLoadedEventEnd),firstPaint:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),
   resources:entries.length,transfer:sum(entries,'transferSize'),images:art.length,imageBytes:sum(art,'encodedBodySize'),
   lastImages:art.sort((a,b)=>b.responseEnd-a.responseEnd).slice(0,4).map(e=>[e.name.split('/').pop(),e.encodedBodySize,Math.round(e.responseEnd)])}
 }))
 const activate=s=>kind==='mobile'?page.tap(s):page.click(s)
 let interval
 try{
  log('início',{url,mbps})
  const main=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000})
  assert(main.ok())
  assert.equal(page.url(),url)
  await report('documento')
  interval=setInterval(()=>report('andamento').catch(()=>{}),10000)
  await page.waitForSelector('#play:enabled,#arrival.error',{timeout:delay})
  clearInterval(interval)
  await report('abertura')
  assert(await page.isEnabled('#play'),'Falha ao abrir o jogo')
  await activate('#play')
  await page.waitForSelector('#boot',{state:'hidden'})
  await page.waitForSelector('#hero')
  const scene=await page.evaluate(()=>{
   const canvas=document.querySelector('#scene')
   const d=canvas.getContext('2d').getImageData(canvas.width/2-16,canvas.height/2-16,32,32).data
   return {hero:document.querySelector('#hero').innerText,zone:document.querySelector('#zone').innerText,
    width:canvas.width,height:canvas.height,colors:new Set(new Uint32Array(d.buffer)).size}
  })
  log('jogo',scene)
  assert(scene.hero&&scene.colors>1,'Tela do jogo vazia')
  for(const button of ['#map','#town']){
   await activate(button)
   await page.waitForSelector('#veil')
   await page.waitForLoadState('networkidle',{timeout:delay})
   const panel=await page.evaluate(async()=>{
    const imgs=[...document.querySelectorAll('#content img')]
    const background=document.querySelector('#content .panorama')
    if(background){
     const match=getComputedStyle(background).backgroundImage.match(/url\(["']?([^"')]+)["']?\)/)
     if(match){const img=new Image();img.src=match[1];imgs.push(img)}
    }
    await Promise.all(imgs.map(img=>img.decode()))
    return [document.querySelector('#title').innerText,imgs.map(img=>[img.src.split('/').pop(),img.naturalWidth,img.naturalHeight])]
   })
   log(button,panel)
   await activate('#close')
  }
  await report('final')
  assert.equal(errors.length,0,'Houve erros no teste')
  assert.equal(pending.size,0,'Há recursos pendentes')
 }finally{
  clearInterval(interval)
  if(pending.size)log('pendentes',[...pending].slice(0,10))
  await page.context().close()
 }
}
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined})
 console.log('Chromium',browser.version())
 try{
  for(const kind of Object.keys(settings))if(!process.argv[2]||process.argv[2]===kind){
   try{await measure(browser,kind)}catch(e){console.error(e.message.slice(0,600));process.exitCode=1}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
