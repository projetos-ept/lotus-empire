// Verificação opcional com Playwright em um perfil descartável, sem usar o navegador do jogador.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const url=pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href
const key='ambara.pocket.v1'
async function run(){
 const browser=await chromium.launch({headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1360,height:820},hasTouch:true})
  p.setDefaultTimeout(18000)
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  p.on('requestfailed',r=>{console.error(r.url(),r.failure());errors.push(r.url())})
  const shot=async name=>{
   if(process.argv.includes('--capturas'))await p.screenshot({path:path.resolve(__dirname,'../previas/'+name+'.jpg'),quality:92})
  }
  const wait=()=>p.waitForSelector('#play:enabled')
  const press=k=>p.keyboard.press(k)
  const read=()=>p.evaluate(k=>localStorage.getItem(k),key)
  const save=async()=>JSON.parse(JSON.parse(await read())[0].snapshot)
  const inject=async snapshot=>{
   await p.evaluate(({key,snapshot})=>{
    const slots=JSON.parse(localStorage.getItem(key))
    slots[0].snapshot=snapshot
    localStorage.setItem(key,JSON.stringify(slots))
   },{key,snapshot})
   await p.reload()
   await wait()
  }
  const fit=async()=>{
   const panel=p.locator('#veil section')
   assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Rolagem horizontal no painel')
  }
  await p.goto(url)
  await wait()
  assert.equal(await p.title(),'Lotus Empire')
  assert.equal(await p.innerText('#play'),'Iniciar jornada')
  await press('f');await press('Escape');await press('l')
  assert.equal(await read(),null)
  for(const [width,height,name] of [[1360,820,'capa'],[320,568],[568,320,'capa-paisagem'],[768,1024],[390,844,'capa-celular']]){
   await p.setViewportSize({width,height})
   const info=await p.evaluate(async()=>{
    const art=getComputedStyle(document.querySelector('.cover-art')).backgroundImage
    const i=new Image()
    i.src=art.split('"')[1]
    await i.decode()
    return [i.naturalWidth,i.naturalHeight]
   })
   assert.equal(info[0]>info[1],width>height)
   for(const selector of ['#play','#read']){
    const rect=await p.locator(selector).boundingBox()
    assert.ok(rect&&rect.x>=0&&rect.y>=0&&rect.x+rect.width<=width&&rect.y+rect.height<=height)
   }
   if(name){await p.tap('.cover-art',{position:{x:30,y:30}});await shot(name)}
   await p.tap('#read')
   await fit()
   assert.equal(await p.innerText('#title'),'O rio às avessas')
   if(width===390)await shot('prologo')
   await p.click('.pages button:last-child')
   assert.equal(await p.innerText('#title'),'O sino mudo')
   assert.equal(await p.isDisabled('.pages button:last-child'),true)
   await press('Escape')
   await wait()
  }
  console.log('Capa, prólogo, bloqueio e dimensões em cinco telas OK')
  await p.tap('#play')
  await p.locator('#boot').waitFor({state:'hidden'})
  await press('j');await fit()
  assert.equal(await p.locator('.diary-heroes button').count(),8)
  await p.tap('[aria-label="Ver registros de Mira"]')
  assert.match(await p.innerText('.diary caption'),/Mira/)
  await press('Escape')
  assert.equal(await p.innerText('#hero'),'Avir')
  await press('l');assert.equal(await p.innerText('#title'),'O sino mudo')
  await press('Escape')
  await p.tap('#quest')
  await p.waitForFunction(k=>JSON.parse(JSON.parse(localStorage.getItem(k))[0].snapshot).dead.length>0,key)
  await press('j');await fit()
  assert.equal(await p.innerText('.diary tbody tr:nth-child(2) td:last-child'),'1')
  await shot('diario')
  await press('Escape');await press('Escape')
  await p.getByText('Voltar à capa',{exact:true}).click()
  await wait()
  assert.equal(await p.innerText('#play'),'Continuar')
  const legacy=await save()
  delete legacy.diary
  Object.assign(legacy,{hero:1,lvl:16,round:68,zone:1,dead:[],gold:2400,boost:85,ward:20})
  legacy.attributes[1]=[2,23,30,25]
  legacy.jobs[1]=0
  Object.assign(legacy.campaign,{index:29,seconds:108000,kills:2200,bosses:440,loot:[20,20,10]})
  await p.setViewportSize({width:1360,height:820})
  await inject(JSON.stringify(legacy))
  assert.deepEqual(await save(),legacy,'A capa não deve gravar sobre a jornada anterior')
  await press('Enter')
  await p.locator('#boot').waitFor({state:'hidden'})
  const {diary,...rest}=await save()
  assert.deepEqual(rest,legacy)
  assert.equal(diary.total[1].kills,0)
  await press('l')
  assert.equal(await p.innerText('#title'),'O último luar')
  await shot('cronica')
  await press('Escape')
  await press('m')
  for(let i=1;i<=5;i++){
   await p.click('.pin:nth-of-type('+i+')')
   await p.click('#content .primary')
   assert.equal(await p.locator('.services .service').count(),4)
   await p.getByText('Mapa do mundo',{exact:true}).click()
  }
  await press('Escape')
  console.log('Diário, retomada sintética da versão anterior, 5 cidades e contrato 30 OK')
  await p.click('#quest')
  await press('3')
  await press('2')
  await p.waitForFunction(k=>JSON.parse(JSON.parse(localStorage.getItem(k))[0].snapshot).campaign.done,key)
  await p.click('#quest')
  await p.getByRole('heading',{name:'O lótus floresceu'}).waitFor()
  assert.equal((await save()).won,true)
  assert.equal((await save()).campaign.done,true)
  assert.equal(await p.innerText('#title'),'O lótus floresceu')
  await shot('epilogo')
  await press('Escape')
  await press('l')
  assert.equal(await p.innerText('#title'),'A volta das águas')
  await press('Escape');await press('Escape')
  await p.getByText('Voltar à capa',{exact:true}).click()
  await inject('snapshot inválido')
  const broken=await read()
  assert.match(await p.innerText('#arrival'),/protegido/)
  await p.click('#play');await p.reload();await wait()
  assert.equal(await read(),broken)
  assert.deepEqual(errors,[])
  console.log('Confronto final adiantado, epílogo e proteção de snapshot ilegível OK')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
