import { test } from 'node:test'
import assert from 'node:assert/strict'
import { direction, floor } from '../src/game.js'
import { attackOffset, drawFacing, drawTrail } from '../src/attack-view.js'

const origin = floor(768, 520)
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' ≠ ' + b)

test('Apoio dos pés no preparo e no golpe vertical dos oito heróis', () => {
  // Centros em pixels de campo, medidos na faixa inferior das folhas originais.
  const feet = {
    avir: [4, -5, 2, -15], mira: [1, 1, 1, 0],
    iri: [-3, -5, -1, -7], ravi: [-2, -7, -4, -12],
    tara: [5, -5, 2, -14], dev: [2, 3, 0, 0],
    surya: [2, -4, -3, -3], maya: [5, -1, 5, 0]
  }
  for (const [actor, centers] of Object.entries(feet)) {
    for (const dir of [0, 4]) for (const skill of [false, true]) {
      const t = skill ? .2 : .16
      const [px, py] = attackOffset(actor, dir, 4, t + .075, skill)
      const [x, y] = attackOffset(actor, dir, 5, t / 2, skill)
      near(px + centers[dir / 2], 0)
      near(x + centers[dir / 2 + 1], 0)
      assert.equal(Math.sign(py), dir === 0 ? -1 : 1)
      assert.equal(Math.sign(y), dir === 0 ? 1 : -1)
    }
  }
})

test('O dragão avança para a diagonal correta sem o deslocamento lateral da cauda', () => {
  for (const [dir, idle, prep, bite] of [[1,8,20,13], [3,-18,-18,-38], [5,37,17,40], [7,-4,-23,6]]) {
    const [px, py] = attackOffset('bicho4', dir, 4, .235, false)
    const [x, y] = attackOffset('bicho4', dir, 5, .08, false)
    const movement = floor(768 + x + bite - idle, 520 + y).sub(origin)
    const recoil = floor(768 + px + prep - idle, 520 + py).sub(origin)
    assert.equal(direction(movement), dir)
    assert.equal(direction(recoil), (dir + 4) % 8)
  }
})

test('As pontas seguem o piso isométrico e a trilha segue o alvo sem aplicar a perspectiva duas vezes', () => {
  const angles = [], scales = []
  const context = new Proxy({
    rotate(angle) { angles.push(angle) },
    scale(x, y) { scales.push([x, y]) }
  }, { get: (obj, key) => obj[key] ?? (() => {}) })
  for (let dir = 0; dir < 8; dir++) {
    for (const dragon of [false, true]) {
      drawFacing(context, 768, 520, dir, '#fff', dragon, true)
      const angle = angles.pop(), [sx, sy] = scales.pop()
      const projected = floor(768 + sx * Math.cos(angle), 520 + sy * Math.sin(angle))
      assert.equal(direction(projected.sub(origin)), dir)
    }
    for (const hero of [1, 2, 3]) {
      const x = Math.sin(dir * Math.PI / 4) * 100
      const y = Math.cos(dir * Math.PI / 4) * 55
      drawTrail(context, hero, 768, 520, x, y, '#fff')
      near(angles.pop(), Math.atan2(y, x))
    }
  }
  drawTrail(context, 0, 768, 520, 70, 15, '#fff')
  drawTrail(context, 1, 768, 520, 0, 0, '#fff')
  assert.deepEqual(angles, [])
  assert.deepEqual(scales, [])
})
