import test, {after} from 'node:test'
import assert from 'node:assert/strict'
import {drawArena} from '../src/arenas.js'
import {encounter, placement} from '../src/encounters.js'
import {anchor, floor, inBounds} from '../src/game.js'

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
    ellipse(...args){ drops.push(args) }, drops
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
