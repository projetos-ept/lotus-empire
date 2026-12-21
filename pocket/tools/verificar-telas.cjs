// node tools/verificar-telas.cjs — Chromium isolado sobre o HTML offline.
// Não grava capturas nem troca o salvamento do navegador do jogador.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const assert = require('node:assert/strict')
const url = pathToFileURL(path.resolve(process.env.LOTUS_DIST || path.join(__dirname,'../dist'),'index.html')).href
const key = 'ambara.pocket.v1'
const sizes = [
  [320,568],[360,640],[375,667],[390,844],[412,915],[480,800],
  [568,320],[640,360],[667,375],[720,360],[740,360],[780,360],[812,375],
  [844,390],[896,414],[960,480],[1024,768],[768,1024],[1366,768],[1920,1080],
  [800,600],[940,500],[941,591],[941,640],[681,511],[640,480],[480,320]
]
const flows = [[320,568],[568,320],[360,640],[844,390],[1360,820]]
const cities = ['Vila de Nalin','Porto de Saruni','Mirante de Ravara','Fortaleza de Himari','Cidadela de Chandri']

async function run(){
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH || undefined})
  try {
    const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true})
    await page.context().setOffline(true)
    page.setDefaultTimeout(12000)
    const failures=[],edges=[]
    let panels=0,scrolls=0,swipes=0,huds=0,taps=0,framing=0
    // Observe os retângulos usados pelo próprio Canvas. O chefe colorido
    // vem de um canvas auxiliar e o javali vem da folha de imagens.
    await page.addInitScript(()=>{
      const draw=CanvasRenderingContext2D.prototype.drawImage
      window.figures={}
      CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
        if(this.canvas.id==='scene'){
          const boar=image.src?.endsWith('/boar.png')
          const boss=image instanceof HTMLCanvasElement&&args.length===4
          if(image.src?.endsWith('/vale.png')&&args.length===4)window.figures.boar=null
          if(boar||boss){
            const [x,y,w,h]=args.slice(-4)
            const t=this.getTransform()
            const rect={
              x:(x*t.a+t.e)*innerWidth/this.canvas.width,
              y:(y*t.d+t.f)*innerHeight/this.canvas.height,
              w:w*t.a*innerWidth/this.canvas.width,h:h*t.d*innerHeight/this.canvas.height
            }
            if(boss)window.figures.boss=rect
            else if(!window.figures.boar||rect.y<window.figures.boar.y)window.figures.boar=rect
          }
        }
        return draw.call(this,image,...args)
      }
    })
    async function checkFraming(id){
      const error=await page.evaluate(id=>{
        const r=window.figures[id]
        if(!r)return 'ausente'
        const x=r.x+r.w/2,y=r.y+r.h/2
        if(x<0||x>innerWidth||y<0||y>innerHeight)return 'fora da tela'
        for(const el of document.querySelectorAll('#hud button,#boss')){
          const b=el.getBoundingClientRect()
          if(b.width&&b.height&&b.right>r.x&&b.left<r.x+r.w&&b.bottom>r.y&&b.top<r.y+r.h)
            return 'sob '+el.id
        }
        return null
      },id)
      if(error)failures.push(id+' em '+Object.values(page.viewportSize()).join(' × ')+' · '+error)
      framing++
    }
    page.on('pageerror',err=>failures.push(err.message))
    page.on('requestfailed',r=>failures.push(r.url()))
    const tap=async target=>{
      const locator=typeof target==='string'?page.locator(target):target
      await locator.tap()
      taps++
    }
    const named=name=>tap(page.getByRole('button',{name,exact:true}))
    const size=async([width,height])=>{
      await page.setViewportSize({width,height})
      await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height])
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    }
    const save=()=>page.evaluate(k=>JSON.parse(JSON.parse(localStorage.getItem(k))[0].snapshot),key)
    const cover=async()=>{
      await tap('#menu')
      await named('Voltar à capa')
      await page.waitForSelector('#play:enabled')
      await page.evaluate(async()=>{
        const image=new Image()
        image.src=getComputedStyle(document.querySelector('.cover-art')).backgroundImage.split('"')[1]
        await image.decode()
      })
    }
    const start=async s=>{
      if(s){
        await page.evaluate(({key,s})=>{
          const list=JSON.parse(localStorage.getItem(key))
          list[0].snapshot=JSON.stringify(s)
          localStorage.setItem(key,JSON.stringify(list))
        },{key,s})
        await page.reload()
      }
      await tap('#play:enabled')
      await page.waitForSelector('#boot',{state:'hidden'})
    }
    async function checkHud(zone){
      const issues=await page.evaluate(()=>{
        const visible=Array.from(document.querySelectorAll('#hud button,#area,#boss')).filter(el=>el.offsetWidth&&el.offsetHeight)
        const name=el=>el.id||el.getAttribute('aria-label')
        const errors=[],edges=[]
        for(const [i,button] of visible.entries()){
          const b=button.getBoundingClientRect()
          if(b.left<0||b.top<0||b.right>innerWidth+1||b.bottom>innerHeight+1)errors.push(name(button)+' fora da tela')
          const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)
          if(button.tagName==='BUTTON'&&!button.contains(hit))errors.push(name(button)+' com o centro coberto')
          for(const other of visible.slice(i+1)){
            const o=other.getBoundingClientRect()
            const w=Math.min(b.right,o.right)-Math.max(b.left,o.left)
            const h=Math.min(b.bottom,o.bottom)-Math.max(b.top,o.top)
            if(w>2&&h>2)edges.push(name(button)+' / '+name(other)+' · '+Math.round(w)+' × '+Math.round(h))
          }
        }
        return {errors,edges}
      })
      const where=zone+' '+Object.values(page.viewportSize()).join(' × ')
      failures.push(...issues.errors.map(e=>where+' · '+e))
      edges.push(...issues.edges.map(e=>where+' · '+e))
      huds++
    }
    const section=page.locator('#veil section')
    async function panel(title){
      await section.waitFor()
      await page.waitForFunction(t=>document.querySelector('#title').textContent===t,title)
      const info=await section.evaluate(el=>({
        title:document.querySelector('#title').textContent,
        width:el.clientWidth,content:el.scrollWidth,scroll:el.scrollHeight-el.clientHeight
      }))
      assert.equal(info.title,title)
      if(info.content>info.width+1)failures.push(title+' · rolagem horizontal de '+(info.content-info.width)+' px')
      if(info.scroll>1)scrolls++
      panels++
    }
    // Deslize físico simulado. Os demais toques do Playwright podem rolar o
    // elemento automaticamente, o que por si só não comprova o gesto.
    const session=await page.context().newCDPSession(page)
    async function swipe(){
      const box=await section.boundingBox()
      const x=box.x+box.width/2
      for(let i=0;i<=8;i++){
        await session.send('Input.dispatchTouchEvent',{
          type:i===0?'touchStart':'touchMove',
          touchPoints:[{x,y:box.y+box.height*(.78-i*.06)}]
        })
        await page.waitForTimeout(20)
      }
      // Pare o dedo antes de soltar para que a inércia não consuma o próximo toque.
      await page.waitForTimeout(200)
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await page.waitForFunction(()=>document.querySelector('#veil section').scrollTop>10)
      swipes++
    }
    await page.goto(url)
    await start()
    for(const pair of [[320,568],[360,640],[390,844]]){
      await size(pair)
      await checkFraming('boar')
    }
    const sample=await save()
    await cover()
    Object.assign(sample,{lvl:547,gold:1234567,round:6679,potions:20317})
    sample.jobs[0]=1
    Object.assign(sample.campaign,{index:29,seconds:106920,kills:2200,bosses:440,loot:[20,20,10]})
    for(const town of sample.towns)Object.assign(town,{active:true,kills:[4,4,4,4]})
    await start(sample)
    assert.equal(await page.innerText('#level'),'547')
    for(const pair of sizes){await size(pair);await checkHud('Campo')}
    for(const [i,pair] of flows.entries()){
      await size(pair)
      await tap('#menu');await panel('Jogo pausado')
      if(await section.evaluate(el=>el.scrollHeight>el.clientHeight+10))await swipe()
      await named('Salvamento local');await panel('Salvamento local')
      const before=await save()
      const download=page.waitForEvent('download')
      await named('Baixar cópia da jornada')
      const backup=await download
      const choose=page.waitForEvent('filechooser')
      await named('Importar arquivo JSON')
      await (await choose).setFiles(await backup.path())
      await page.getByText('Manter partida atual').waitFor()
      await panel('Restaurar jornada?')
      await named('Manter partida atual')
      await named('Voltar à pausa')
      assert.deepEqual(await save(),before)
      await named('Continuar')
      await tap('#bag');await panel('Mochila e refino')
      await tap('.grid:not(.gems) .slot:nth-child(5)')
      assert.match(await page.innerText('#content'),/Forbidden/)
      await named('Voltar ao jogo')
      await tap('#profile');await panel('Escolha seu herói')
      await tap('.stat-tools button:first-child');await panel('Atributos')
      await tap('[aria-label="Aumentar Músculo"]')
      await named('Confirmar atributos')
      assert.equal((await save()).attributes[0][0],i+1)
      await tap('#map');await panel('Mapa do mundo')
      await tap(page.locator('.pin').nth(i))
      await named('Visitar '+cities[i])
      await panel(cities[i])
      assert.equal(await page.locator('.service').count(),4)
      await tap('.services .service:last-child')
      await named('Entregar missão');await panel('Missão concluída')
      const town=(await save()).towns[i]
      assert.equal(town.count,1)
      assert.equal(town.active,false)
      await named('Próxima missão')
      await named('Aceitar missão')
      assert.equal((await save()).towns[i].active,true)
      await tap('#close')
      console.log(pair.join(' × ')+' · Toque, pausa, cópia, mochila, atributos, mapa e entrega em '+cities[i]+' OK')
    }
    const boss=await save()
    await cover()
    Object.assign(boss,{zone:1,dead:[]})
    await start(boss)
    assert.equal(await page.innerText('#level'),'547')
    await page.waitForSelector('#boss strong')
    for(const pair of sizes){
      await size(pair);await checkHud('Chefe')
      if([320,360,390,568,844,1366].includes(pair[0]))await checkFraming('boss')
    }
    for(const pair of flows){
      await size(pair)
      const hp=()=>page.locator('#boss .life div').evaluate(el=>parseFloat(el.style.width))
      const before=await hp()
      await tap('#quest')
      await page.waitForFunction(start=>parseFloat(document.querySelector('#boss .life div').style.width)<start,before)
      await tap('#menu');await panel('Jogo pausado')
      const paused=await hp()
      await page.waitForTimeout(150)
      assert.equal(await hp(),paused)
      await named('Continuar')
    }
    console.log({huds,framing,panels,scrolls,swipes,taps,deliveries:flows.length,combat:flows.length})
    if(edges.length)console.log('Interseções das caixas do HUD para inspeção visual',edges)
    assert.deepEqual(failures,[])
  } finally {
    await browser.close()
  }
}
run().catch(err=>{console.error(err);process.exitCode=1})
