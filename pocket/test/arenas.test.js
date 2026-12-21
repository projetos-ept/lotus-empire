import test, {after} from 'node:test'
import assert from 'node:assert/strict'
import {drawArena, drawMotes} from '../src/arenas.js'
import {encounter, placement} from '../src/encounters.js'
import {anchor, floor, inBounds, Game} from '../src/game.js'
import {createView, loadArt} from '../src/render.js'

// O espião mede operações enviadas ao Canvas, sem estimar FPS ou tempo de GPU.
const paintings = ['vale','jade','sol','gelo','templo']
const art = Object.fromEntries(paintings.map(id => [id, {id}]))
const paths = new Set()
let compositions = 0, pathCount = 0, depth = 0
const noop = () => {}
const gradient = () => ({addColorStop:noop})
const layer = {
  save(){ depth++ }, restore(){ depth-- }, beginPath:noop, closePath:noop, moveTo:noop, lineTo:noop,
  clip:noop, stroke:noop, fill:noop, fillRect:noop, setLineDash:noop, translate:noop,
  scale:noop, arc:noop, ellipse:noop, rect:noop,
  createLinearGradient:gradient, createRadialGradient:gradient,
  drawImage() { if (!depth) compositions++ }
}
const oldDocument = globalThis.document, oldPath = globalThis.Path2D
globalThis.document = {createElement: () => ({getContext: () => layer})}
globalThis.Path2D = class {
  constructor(outline) { paths.add(outline); pathCount++ }
}
after(() => {
  globalThis.document = oldDocument
  globalThis.Path2D = oldPath
})

function screen(width,height) {
  const drops = []
  return {
    canvas:{width,height}, save:noop, restore:noop, beginPath:noop, fill:noop,
    moveTo:noop, drawImage(){ drops.length = 0 },
    ellipse(...args){ drops.push(args) },
    arc(x,y,r){ drops.push([x,y,r,r,this.globalAlpha]) }, drops
  }
}

test('a composição depende de todas as pinturas e reaproveita os contornos', () => {
  const field = {encounter:encounter(5),data:{zone:0}}
  const view = screen(1536,1024)
  const start = compositions
  drawArena(view,art,field,1)
  assert.equal(compositions, start+1)
  drawArena(view,art,field,2)
  assert.equal(compositions, start+1)
  // O templo fornece o lótus decorativo, embora o fundo continue no pátio.
  drawArena(view,{...art,templo:{id:'templo'}},field,2)
  assert.equal(compositions, start+2)
  for (let round=1; round<=10; round++) {
    drawArena(view,art,{encounter:encounter(round),data:{zone:1}},3)
  }
  assert.equal(paths.size,6)
  assert.equal(pathCount,paths.size)
})

test('a câmera em retrato conserva todas as partículas visíveis nos oito climas', t => {
  const full = screen(1536,1024), mobile = screen(780,1688)
  const scale = 2*Math.max(844/1024,390/473)
  let left, all = 0, drawn = 0
  mobile.getTransform = () => ({a:scale,b:0,c:0,e:-left*scale})
  for (const zone of [0,1]) for (let variant=0; variant<8; variant++) {
    const g = {encounter:{...encounter(3),variant},data:{zone}}
    for (let frame=0; frame<60; frame++) {
      left = frame/59*(1536-mobile.canvas.width/scale)
      const time = frame*0.77
      drawArena(full,art,g,time)
      drawArena(mobile,art,g,time)
      const visible = ([x,,rx,ry]) => {
        const radius = Math.max(rx,ry)
        return x+radius>=left && x-radius<=left+mobile.canvas.width/scale
      }
      assert.deepEqual(mobile.drops.filter(visible),full.drops.filter(visible))
      all += full.drops.length
      drawn += mobile.drops.length
    }
  }
  assert.equal(all,40200)
  assert.ok(drawn < all/2)
  t.diagnostic(`Elipses climáticas em 960 quadros, visão integral ${all}, retrato 390 × 844 a 2× ${drawn}.`)
})

test('as luzes mantêm posição, raio e opacidade ao tocar as bordas da câmera', t => {
  const full=screen(1536,1024)
  for (const [width,height,zoom] of [[390,844,390/473],[844,390,844/1390],[1360,820,1360/1390]]) {
    const mobile=screen(width,height),w=width/zoom,h=height/zoom
    let motes=0
    for (let frame=0;frame<960;frame++) {
      const left=frame%60/59*(1536-w),top=(1-frame%60/59)*(1024-h),pad=2/zoom
      const bounds={left:left-pad,right:left+w+pad,top:top-pad,bottom:top+h+pad}
      const visible=([x,y,rx,ry])=>{
        const r=Math.max(rx,ry)
        return x+r>=left && x-r<=left+w && y+r>=top && y-r<=top+h
      }
      const time=frame*.77
      mobile.drops.length=full.drops.length=0
      drawMotes(full,time)
      drawMotes(mobile,time,bounds)
      assert.equal(full.drops.length,54)
      assert.deepEqual(mobile.drops.filter(visible),full.drops.filter(visible))
      motes+=mobile.drops.length
    }
    assert.ok(motes<54*960*(width<height?.4:1))
    t.diagnostic(`${width} × ${height}, 960 quadros a 1×. Luzes ${motes}/${54*960}`)
  }
})

test('o portal lunar reaparece ao mover ou girar a câmera, inclusive em modo econômico', async t => {
  let resize
  const globals={
    Image:class {
      set src(value){this.url=value;this.naturalWidth=1536;queueMicrotask(()=>this.onload?.())}
      get src(){return this.url}
      async decode(){}
    },
    window:{addEventListener(type,fn){if(type==='resize')resize=fn}},
    innerWidth:390,innerHeight:844,devicePixelRatio:2
  }
  Object.assign(globalThis,globals)
  document.baseURI='file:///lotus/index.html'
  document.documentElement={style:{setProperty:noop}}
  t.after(()=>{
    for(const key in globals) delete globalThis[key]
    delete document.documentElement
  })
  await loadArt()
  const labels=[]
  const context=new Proxy({createRadialGradient:gradient,fillText(text){labels.push(text)}},
    {get:(obj,key)=>obj[key]??noop})
  const g=new Game({round:4,dead:[0,1,2,3,4]})
  const view=createView({getContext:()=>context},g)
  view.draw(0)
  assert.ok(!labels.includes('Portal aberto'))
  g.player.pos=anchor.gate
  view.draw(1)
  assert.ok(labels.includes('Portal aberto'))
  assert.equal(view.pointer(195,240),'gate')
  labels.length=0
  view.setEconomy(true)
  assert.ok(labels.includes('Portal aberto'))
  assert.equal(view.pointer(195,240),'gate')
  labels.length=0
  g.player.pos=floor(774,543)
  view.draw(1)
  assert.ok(!labels.includes('Portal aberto'))
  globalThis.innerWidth=844;globalThis.innerHeight=390
  resize();view.draw(0)
  assert.ok(labels.includes('Portal aberto'))
})

test('as 46.080 composições iniciais são distintas e todos os pontos de entrada ficam no piso', () => {
  const unique = new Set()
  const inside = (point,zone) => assert.ok(point.distanceTo(inBounds(point,zone)) < 1e-6)
  for (let round=0; round<46080; round++) {
    const e = encounter(round)
    unique.add([e.biome,e.layout,e.formation,e.variant,e.boss].join(','))
    for (let i=0;i<5;i++) inside(floor(...placement(e,i)),0)
  }
  assert.equal(unique.size,46080)
  for (const p of [anchor.monk,anchor.gate,floor(774,543)]) inside(p,0)
  for (const p of [anchor.chest,floor(585,605),floor(934,469)]) inside(p,1)
})
