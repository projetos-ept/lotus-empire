// Perfis descartáveis. Não acessa o navegador nem as jornadas do jogador.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const file=dir=>pathToFileURL(path.resolve(dir,'index.html')).href
const current=file(path.join(__dirname,'../dist'))
const key='ambara.pocket.v1'
const results=[]
const inspect=async(name,test)=>{
 try{await test();results.push({name,ok:true})}
 catch(e){results.push({name,ok:false,detail:e.message.slice(0,260)})}
}
const read=p=>p.evaluate(k=>localStorage.getItem(k),key)
const state=async p=>JSON.parse(JSON.parse(await read(p))[0].snapshot)
const press=(p,k)=>p.keyboard.press(k)
const action=(p,name)=>p.getByRole('button',{name,exact:true}).click()
const play=p=>p.click('#play:enabled')
const select=async(p,id)=>{await press(p,'c');await p.click('[data-avatar="'+id+'"]')}
const importFile=async(p,source)=>{
 await press(p,'g')
 await p.setInputFiles('input[type=file]',source)
 await action(p,'Restaurar esta cópia')
 await p.locator('#veil').waitFor({state:'hidden'})
}

async function run(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined})
 const errors=[]
 const launch=async(context,url=current)=>{
  const p=await context.newPage()
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>{if(r.failure().errorText!=='net::ERR_ABORTED')errors.push(r.url())})
  await p.goto(url)
  await p.waitForSelector('#play:enabled')
  return p
 }
 const fresh=async()=>{
  const context=await browser.newContext({viewport:{width:900,height:680}})
  await context.setOffline(true)
  return context
 }
 try{
  const old=await fresh()
  const p=await launch(old,process.env.PREVIOUS_DIST?file(process.env.PREVIOUS_DIST):current)
  await play(p)
  await select(p,1)
  await press(p,'p')
  await p.getByRole('spinbutton',{name:'Coração'}).fill('4')
  await action(p,'Confirmar atributos')
  await p.click('#quest')
  await p.waitForFunction(k=>JSON.parse(JSON.parse(localStorage.getItem(k))[0].snapshot).dead.length===1,key)
  await press(p,'g')
  const pending=p.waitForEvent('download')
  await action(p,'Baixar cópia da jornada')
  const copy=await (await pending).path()
  const sample=JSON.parse(require('node:fs').readFileSync(copy,'utf8')).data
  assert.equal(sample.attributes[1][2],4)
  assert.equal(sample.diary.total[1].kills,1)
  const context=await fresh()
  const a=await launch(context)
  await play(a)
  await inspect('Importação entre perfis com abate, herói e atributos',async()=>{
   await importFile(a,copy)
   assert.deepEqual(await state(a),sample)
  })
  await inspect('Recarga preserva a jornada e a cópia de reserva',async()=>{
   const saved=await state(a)
   await a.reload();await a.waitForSelector('#play:enabled')
   assert.match(await a.innerText('#arrival'),/Mira/)
   assert.equal((await state(a)).hero,saved.hero)
   assert.ok(await a.evaluate(k=>localStorage.getItem(k+'.previous')!==null,key))
   await play(a)
  })
  await inspect('Importação inválida mantém o slot e permite nova tentativa',async()=>{
   const raw=await read(a)
   for(const content of ['[]','{','{"game":"lotus-empire","version":99}', ' '.repeat(262145)]){
    await press(a,'g')
    await a.setInputFiles('input[type=file]',{name:'teste.json',mimeType:'application/json',buffer:Buffer.from(content)})
    await a.getByText('Arquivo inválido.',{exact:false}).waitFor()
    assert.equal(await read(a),raw)
    await press(a,'Escape')
   }
  })
  await inspect('Recuperação e reversão alternam duas jornadas',async()=>{
   for(const hero of [0,1]){
    await press(a,'g');await action(a,'Recuperar jornada anterior')
    await action(a,'Restaurar esta cópia')
    await a.locator('#veil').waitFor({state:'hidden'})
    assert.equal((await state(a)).hero,hero)
   }
  })
  const b=await launch(context)
  await inspect('Capa antiga em uma segunda aba não desfaz uma troca de herói',async()=>{
   await select(a,3)
   assert.equal((await state(a)).hero,3)
   await play(b)
   assert.equal((await state(a)).hero,3,'Uma capa desatualizada substituiu a gravação mais recente')
  })
  await b.close();await context.close()
  const concurrent=await fresh()
  const c=await launch(concurrent);await play(c)
  const d=await launch(concurrent);await play(d)
  await press(d,'Escape')
  await inspect('Recarregar outra aba em jogo mantém o último progresso',async()=>{
   await select(c,2)
   assert.equal((await state(c)).hero,2)
   await d.getByRole('heading',{name:'Jornada atualizada em outra aba'}).waitFor()
   await d.reload();await d.waitForSelector('#play:enabled')
   assert.equal((await state(d)).hero,2,'O salvamento ao sair de uma aba antiga apagou a troca')
  })
  await inspect('Conflito durante a ficha avisa ao fechar e o modo temporário permite exportar',async()=>{
   await play(d)
   await press(d,'p')
   await select(c,3)
   await press(d,'Escape')
   await action(d,'Continuar sem salvar')
   await select(d,1)
   assert.equal((await state(c)).hero,3)
   await press(d,'g')
   const download=d.waitForEvent('download')
   await action(d,'Baixar cópia da jornada')
   const packet=JSON.parse(require('node:fs').readFileSync(await (await download).path(),'utf8'))
   assert.equal(packet.data.hero,1)
   assert.equal((await state(c)).hero,3)
  })
  for(const operation of ['importar','reiniciar']){
   await inspect('Uma confirmação antiga não pode '+operation+' sobre a jornada mais recente',async()=>{
    await d.reload()
    await play(d)
    if(operation==='importar'){
     await press(d,'g')
     await d.setInputFiles('input[type=file]',copy)
     await d.getByRole('heading',{name:'Restaurar jornada?'}).waitFor()
    }else{
     await press(d,'Escape')
     await action(d,'Reiniciar jornada')
    }
    const chosen=operation==='importar'?2:3
    await select(c,chosen)
    await action(d,operation==='importar'?'Restaurar esta cópia':'Começar de novo')
    await d.getByRole('heading',{name:'Jornada atualizada em outra aba'}).waitFor()
    assert.equal((await state(c)).hero,chosen)
   })
  }
  await concurrent.close()
  const blocked=await fresh()
  await blocked.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('quota','QuotaExceededError')}})
  const e=await launch(blocked);await play(e)
  await inspect('Sem espaço, o jogo avisa e permite baixar o JSON',async()=>{
   await select(e,3);await press(e,'g')
   assert.match(await e.innerText('#content'),/temporária/)
   const download=e.waitForEvent('download')
   await action(e,'Baixar cópia da jornada')
   const packet=JSON.parse(require('node:fs').readFileSync(await (await download).path(),'utf8'))
   assert.equal(packet.data.hero,3)
   assert.equal(await read(e),null)
  })
  await blocked.close()
  const broken=await fresh()
  await broken.addInitScript(k=>{if(!localStorage.getItem(k))localStorage.setItem(k,'quebrado')},key)
  const f=await launch(broken);await play(f)
  const other=await launch(broken);await play(other)
  await press(other,'Escape')
  await action(other,'Reiniciar jornada')
  await inspect('Slot corrompido permanece intacto até restauração explícita',async()=>{
   assert.equal(await read(f),'quebrado')
   await importFile(f,copy)
   assert.deepEqual(await state(f),sample)
  })
  await inspect('Uma segunda aba de recuperação não apaga a jornada reparada',async()=>{
   await action(other,'Começar de novo')
   await other.getByRole('heading',{name:'Jornada atualizada em outra aba'}).waitFor()
   assert.deepEqual(await state(f),sample)
  })
  await broken.close()
  await inspect('Sem falhas de rede ou exceções do aplicativo',()=>assert.deepEqual(errors,[]))
 } finally {await browser.close()}
 for(const r of results)console.log(r.ok?'OK':'FALHA',r.name,r.detail||'')
 if(results.some(r=>!r.ok))process.exitCode=1
}
run().catch(e=>{console.error(e);process.exitCode=1})
