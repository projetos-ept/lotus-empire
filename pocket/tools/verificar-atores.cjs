// QA do Canvas em memória com um perfil descartável. Mesmas variáveis de
// Playwright e Chromium de verificar-interface.cjs. Não grava capturas nem saves.
const {chromium} = require(process.env.PLAYWRIGHT_PATH || 'playwright')
const {buildSync} = require('esbuild')
const path = require('node:path')
const assert = require('node:assert/strict')

const root = path.resolve(__dirname, '..')
const code = buildSync({
  bundle: true, write: false, format: 'iife', platform: 'browser',
  define: {'process.env.NODE_ENV': '"production"'},
  stdin: { resolveDir: root, contents: `
    import {Game, project, floor, anchor} from './src/game.js'
    import {createView, loadArt} from './src/render.js'
    import {extra} from './src/extra.js'
    globalThis.gameAPI = {Game, project, floor, anchor, createView, loadArt, extra}
  ` }
}).outputFiles[0].text

async function run() {
  const browser = await chromium.launch({headless: true, executablePath: process.env.CHROMIUM_PATH || undefined})
  try {
    const page = await browser.newPage({viewport: {width: 1360, height: 820}, hasTouch: true})
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    // A página é inteiramente local. O endereço só define uma origem comum
    // para permitir a leitura do alfa do Canvas, inclusive no Chromium.
    await page.route('**/*', route => {
      const {pathname} = new URL(route.request().url())
      if (pathname === '/') return route.fulfill({contentType:'text/html', body:'<style>body{margin:0}</style><canvas></canvas>'})
      if (!/^\/[a-z0-9]+\.png$/.test(pathname)) return route.abort()
      return route.fulfill({path:path.resolve(root, 'public', pathname.slice(1)), contentType:'image/png'})
    })
    await page.goto('http://127.0.0.1:41411/')
    await page.addScriptTag({content: code})
    const result = await page.evaluate(async () => {
      const {Game, project, floor, anchor, createView, loadArt, extra} = gameAPI
      const canvas = document.querySelector('canvas')
      const out = {switches:0, settled:0, wrongSprite:0, retainedSrc:0, frames:0, wrongCrop:0,
        wrongAxis:0, contacts:0, missed:0, missedByDir:Array(8).fill(0),
        cameras:0, targets:0, wrongTarget:0, ground:0, maxDrift:0, gate:0, chest:0,
        floorSamples:0, blockedFloor:0, frozen:0, staleLoot:0, staleFacing:0,
        outside:0, insideMiss:0, staleSpell:0, lostLoot:0}
      const draws = [], texts = [], marks = [], requests = [], cache = new WeakMap()
      const proto = CanvasRenderingContext2D.prototype
      const {drawImage, fillText, moveTo, ellipse} = proto
      let projectileRadius = 0
      proto.ellipse = function(x,y,r,...args) {
        if (this.canvas === canvas && Math.abs(x-585)<.01 && Math.abs(y-605)<.01 && r>70) projectileRadius = r
        return ellipse.call(this,x,y,r,...args)
      }
      proto.drawImage = function(image, ...args) {
        const id = image.src?.split('/').at(-1).replace('.png','')
        if (this.canvas !== canvas && id === 'bicho4') cache.set(this.canvas, args.slice(0,4))
        if (this.canvas === canvas) draws.push({image, id, args, crop:cache.get(image)})
        return drawImage.call(this, image, ...args)
      }
      proto.fillText = function(text, ...args) {
        if (this.canvas === canvas) texts.push(text)
        return fillText.call(this, text, ...args)
      }
      proto.moveTo = function(x,y) {
        if (this.canvas === canvas && x === 23*.72 && y === 0)
          marks.push(new DOMPoint(x, y).matrixTransform(this.getTransform()))
        return moveTo.call(this,x,y)
      }
      await loadArt()
      let view
      const game = new Game({}, (...args) => view?.effect(...args))
      view = createView(canvas, game)
      const ctx = canvas.getContext('2d')
      function draw(dt=0) {
        draws.length = texts.length = marks.length = 0
        view.draw(dt)
      }
      function toCSS(x,y) {
        const p = new DOMPoint(x,y).matrixTransform(ctx.getTransform())
        return [p.x * innerWidth / canvas.width, p.y * innerHeight / canvas.height]
      }
      function tap(x,y) { return view.pointer(...toCSS(x,y)) }
      function visible(x,y) {
        const [u,v] = toCSS(x,y)
        return u>=0 && u<innerWidth && v>=0 && v<innerHeight
      }
      const ids = ['avir','mira','iri','ravi','tara','dev','surya','maya']
      game.enemies = []
      game.player.dir = 4
      // Cada decodificação é real. A entrega das promessas é adiada e depois
      // invertida para reproduzir Iri → outros heróis → Iri sem cronômetros.
      const decode = HTMLImageElement.prototype.decode
      HTMLImageElement.prototype.decode = function() {
        const decoded = decode.call(this)
        const task = Promise.withResolvers()
        requests.push({decoded, image:this, ...task})
        return decoded.then(() => task.promise)
      }
      for (let batch=0; batch<12; batch++) {
        const change = n => {
          game.data.hero = n%4
          game.data.alt = n>=4
          draw()
        }
        for (const d of [0,1,2,3,4,5,0]) {
          const n = 2 + (batch+d)%6
          change(n)
          if (!draws.some(draw=>draw.id==='av'+n)) out.wrongSprite++
          await requests.at(-1).decoded
          out.switches++
        }
        const last = requests.at(-1)
        last.resolve()
        await new Promise(resolve => setTimeout(resolve,0))
        for (const request of requests.slice(0,-1).reverse()) request.resolve()
        await new Promise(resolve => setTimeout(resolve,0))
        draw()
        if (!draws.some(draw=>draw.id===ids[game.avatar] && draw.image===last.image)) out.wrongSprite++
        out.settled++
        change(batch%2)
        out.retainedSrc += requests.filter(q=>q.image.hasAttribute('src')).length
        requests.length=0
      }
      HTMLImageElement.prototype.decode = decode
      // Trocar de herói interrompe a técnica sem apagar o texto de saque.
      for (let i=0; i<8; i++) {
        const hero = game.data.hero = i%4
        game.data.alt = i>=4
        view.effect('enter')
        view.effect('tech',game.player.pos,[hero,2])
        view.effect('loot',game.player.pos,17)
        game.data.hero = (hero+1)%4
        // O relógio das passadas abaixo começa no zero.
        draw(0)
        if (draws.some(d=>d.id?.startsWith('vfx'))) out.staleSpell++
        if (!texts.includes('+17 ouro'))out.lostLoot++
      }
      Object.assign(game.data,{hero:0,alt:false,zone:1,round:4})
      game.load()
      const dragon = game.enemies[0]
      const [ox,oy] = project(dragon.pos)
      for (let dir=0; dir<8; dir++) for (let col=0; col<7; col++) {
        const delta = col>=1 && col<=3 ? [0,1/24,1/8,5/24][col] : 0
        Object.assign(dragon,{dir,walking:col>=1&&col<=3,
          strike:col===4?.235:col===5?.08:0,flash:col===6?.08:0})
        draw(delta)
        const pose = draws.find(d=>d.crop)
        const expected = extra.bicho4[dir][col]
        if (!pose || !expected.every((n,j)=>n===pose.crop[j])) out.wrongCrop++
        const origin = new DOMPoint(ox,oy).matrixTransform(ctx.getTransform())
        const vx = marks[0]?.x-origin.x, vy=marks[0]?.y-origin.y
        const dx = Math.sin(dir*Math.PI/4),dy=.55*Math.cos(dir*Math.PI/4)
        if (marks.length!==1 || vx*dx+vy*dy<=0 || Math.abs(vx*dy-vy*dx)>.01) out.wrongAxis++
        out.frames++
        if (!pose) continue
        const image = pose.image, w=image.width, h=image.height
        const alpha = image.getContext('2d').getImageData(0,0,w,h).data
        const [left,top,width,height] = pose.args
        // Uma amostra a cada quatro pixels da figura, longe das bordas difusas.
        for (let row=2; row<h; row+=4) for (let colX=2; colX<w; colX+=4) {
          const x=left+(colX+.5)*width/w,y=top+(row+.5)*height/h
          if (!visible(x,y)) continue
          if (alpha[(row*w+colX)*4+3]<230) {
            // Fora do alvo central e longe da silhueta, o chão continua livre.
            if (Math.abs(x-ox)<=86) continue
            let clear=true
            for(let j=Math.max(0,row-5);j<Math.min(row+6,h)&&clear;j++)
              for(let k=Math.max(0,colX-5);k<Math.min(colX+6,w);k++)
                if (alpha[(j*w+k)*4+3]>=96) {clear=false;break}
            if (clear) {
              out.floorSamples++
              if(tap(x,y)===dragon)out.blockedFloor++
            }
            continue
          }
          out.contacts++
          if (tap(x,y)!==dragon) {
            out.missed++
            out.missedByDir[dir]++
            if (!out.example || Math.abs(x-ox)>Math.abs(out.example.x-ox))
              out.example = {dir,col,x,y,css:toCSS(x,y),offset:x-ox}
          }
        }
        // Avance para o início do próximo período da passada.
        if (delta) draw(1/3-delta)
      }

      // Posições CSS do que foi realmente desenhado, incluindo arredondamento
      // do buffer com DPR fracionário e câmera durante deslocamento.
      const sizes = [[320,568,2],[568,320,2],[390,844,3],[768,1024,1.25],
        [1360,820,1],[1281,721,1.75],[375,667,1.5],[1920,1080,1]]
      for (const [width,height,dpr] of sizes) for (const low of [false,true]) {
        for (const [key,value] of Object.entries({innerWidth:width,innerHeight:height,devicePixelRatio:dpr}))
          Object.defineProperty(window,key,{configurable:true,value})
        canvas.style.width=width+'px'
        canvas.style.height=height+'px'
        view.setEconomy(low)
        for (let round=0; round<15; round++) {
          Object.assign(game.data,{zone:0,round,dead:[],won:false})
          game.load()
          game.player.pos=floor(250+(round*139)%980,385+(round*79)%310)
          draw(.04)
          out.cameras++
          for (const mob of game.enemies) {
            const [x,y]=project(mob.pos)
            if (!visible(x,y-43))continue
            out.targets++
            if (tap(x,y-43)!==mob)out.wrongTarget++
          }
          for (let p=0;p<7;p++) {
            const x=285+(113*p+round*53)%800,y=344+(61*p+round*29)%400
            if(!visible(x,y))continue
            const result=tap(x,y)
            if(typeof result.x!=='number')continue
            const [a,b]=project(result)
            out.maxDrift=Math.max(out.maxDrift,Math.hypot(a-x,b-y))
            out.ground++
          }
          game.enemies=[]
          game.player.pos=anchor.gate
          draw(1)
          if (tap(1241,310)==='gate')out.gate++
          game.interact('gate')
          draw(0)
          game.enemies=[]
          game.player.pos=anchor.chest
          draw(1)
          if (tap(824,450)==='chest')out.chest++
        }
      }
      for(let i=0;i<80;i++) {
        Object.assign(game.data,{zone:1,round:i,dead:[],won:false})
        game.load()
        view.effect('enter')
        game.player.pos=floor(837,485)
        game.step(.016,floor(767,520).normalize())
        const boss=game.enemies[0]
        game.hit(boss,boss.hp)
        game.go('chest')
        game.step(.02)
        draw(.02)
        for(let j=0;j<180;j++)game.step(1/60)
        if(game.data.won && game.fallen[0]?.death>0)out.frozen++
        game.next()
        draw(.016)
        if(texts.some(s=>/^\+\d+ ouro$/.test(s)))out.staleLoot++
        game.use(3)
        game.step(.05)
        if (project(game.player.pos)[0]<774)out.staleFacing++
        Object.assign(game.data,{zone:1,round:i,dead:[],won:false})
        game.load()
        view.effect('enter')
        game.projectile(game.enemies[0],'slow')
        projectileRadius=0
        draw()
        if(!projectileRadius)throw new Error('Círculo do projétil ausente')
        out.projectileRadius=projectileRadius
        const angle=i*Math.PI/40
        const around=r=>floor(585+Math.cos(angle)*r,605+Math.sin(angle)*r*.55)
        const center=game.player.pos
        game.player.pos=around(projectileRadius+2.45)
        const hp=game.life
        game.tickEffects(3)
        if(game.life<hp)out.outside++
        game.player.pos=center
        game.projectile(game.enemies[0],'slow')
        game.player.pos=around(projectileRadius-.5)
        const hp2=game.life
        game.tickEffects(3)
        if(game.life>=hp2)out.insideMiss++
      }
      return out
    })
    assert.deepEqual(errors,[])
    console.log(JSON.stringify(result,null,2))
    assert.equal(result.wrongSprite+result.retainedSrc+result.wrongCrop+result.wrongAxis,0)
    assert.equal(result.wrongTarget,0)
    assert.equal(result.gate,result.cameras)
    assert.equal(result.chest,result.cameras)
    if (process.argv.includes('--strict')) {
      for (const key of ['frozen','staleLoot','staleFacing','outside','insideMiss','missed',
        'blockedFloor','staleSpell','lostLoot']) assert.equal(result[key],0,key)
    }
  } finally {await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
