import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector2 } from '@rpgjs/common'
import { Game, heroes } from '../src/game.js'
import { tribes } from '../src/jobs.js'

const zero = [0, 0, 0, 0]
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' ≠ ' + b)

function sheet(g) {
  return {atk: g.atk, tech: g.atk + g.spellPower, max: g.max, maxMana: g.maxMana, crit: g.crit, dodge: g.dodge}
}

test('jornadas antigas sem distribuição conservam ataque, vida e energia das oito tribos', () => {
  for (const avatar of tribes.keys()) {
    const hero = avatar % 4, base = heroes[hero]
    const g = new Game({hero, alt: avatar >= 4, lvl: 4, ward: 2, boost: 3})
    assert.equal(g.budget, 20)
    assert.deepEqual(g.points, zero)
    assert.equal(g.atk, base.atk + 8 + 12)
    assert.equal(g.max, base.hp + 36 + 40)
    assert.equal(g.mana, 100)
    assert.equal(g.maxMana, 100)
    assert.equal(g.spellPower + g.crit + g.dodge, 0)
    const original = structuredClone(g.data)
    assert.equal(g.applyStats(zero), true)
    assert.deepEqual(g.data, original)
  }
})

test('a aplicação copia os pontos, mantém as oito distribuições independentes e permite retomada', () => {
  let state = {lvl: 4}
  for (const avatar of tribes.keys()) {
    const g = new Game({...state, hero: avatar % 4, alt: avatar >= 4})
    assert.deepEqual(g.points, zero)
    const points = [avatar, 2, 4, 1]
    assert.equal(g.applyStats(points), true)
    points[0] = 999
    assert.equal(g.points[0], avatar)
    state = JSON.parse(JSON.stringify(g.data))
  }
  for (const avatar of tribes.keys()) {
    const g = new Game({...state, hero: avatar % 4, alt: avatar >= 4})
    assert.deepEqual(g.points, [avatar, 2, 4, 1])
    assert.deepEqual(g.data.attributes, state.attributes)
  }
})

test('a prévia preserva a ficha e antecipa os bônus por classe e por atributo', () => {
  for (const hero of heroes.keys()) {
    const g = new Game({hero, lvl: 5, boost: 1, ward: 2})
    g.changeGear('w' + hero + '0', 0)
    const before = structuredClone(g.data)
    const base = sheet(g)
    const points = [3, 6, 7, 9]
    const preview = g.preview(points)
    assert.deepEqual(g.data, before)
    assert.deepEqual(sheet(g), base)
    const atk = base.atk + 3 + [0, 3, 4, 0][hero]
    assert.deepEqual(preview, {atk, tech: atk + 9, max: base.max + 35,
      maxMana: 121, crit: 6 * .008, dodge: 6 * .004})
    assert.equal(g.applyStats(points), true)
    assert.deepEqual(sheet(g), preview)
    assert.equal(g.life, g.max)
    assert.equal(g.mana, g.maxMana)
  }
})

test('valores ilegais ou acima de cinco pontos por nível são recusados sem efeito nem salvamento', () => {
  let saves = 0
  const g = new Game({lvl: 2}, e => { if (e === 'save') saves++ })
  const initial = saves
  assert.equal(g.applyStats([2, 1, 3, 4]), true)
  const snapshot = structuredClone(g.data)
  const {life, mana} = g
  for (const values of [null, undefined, {}, '1234', [], [5, 0, 0], [0, 0, 0, 0, 0],
    [0, -1, 0, 0], [1.5, 0, 0, 0], ['1', 0, 0, 0], [1, true, 0, 0], new Array(4),
    [NaN, 0, 0, 0], [0, Infinity, 0, 0], [4, 3, 2, 2], [Number.MAX_SAFE_INTEGER + 1, 0, 0, 0]]) {
    assert.equal(g.applyStats(values), false)
    assert.deepEqual(g.data, snapshot)
    assert.equal(g.life, life)
    assert.equal(g.mana, mana)
  }
  assert.equal(saves, initial + 1)
  g.hurt(g.max, false)
  assert.equal(g.applyStats(zero), false)
  assert.equal(g.life, 0)
  assert.equal(g.over, true)
})

test('uma ficha salva inválida é zerada sem afetar as fichas válidas', () => {
  const g = new Game({lvl: 1, attributes: [[0, 1, 2, 2], [2, 2, 2, 2], null, [3, 1, 0, 1]]})
  assert.deepEqual(g.data.attributes, [[0, 1, 2, 2], zero, zero, [3, 1, 0, 1], zero, zero, zero, zero])
})

test('redistribuir Coração e Mente preserva as frações de vida e energia sem permitir cura repetida', () => {
  const g = new Game({hero: 3, lvl: 8})
  g.hurt(g.max - 13)
  g.mana = 19
  const hp = g.life / g.max, mp = g.mana / g.maxMana
  for (let i = 0; i < 25; i++) {
    for (const distribution of [[0, 0, 40, 0], [0, 0, 0, 40], [0, 0, 7, 33], zero]) {
      assert.equal(g.applyStats(distribution), true)
      close(g.life / g.max, hp)
      close(g.mana / g.maxMana, mp)
    }
  }
  close(g.life, 13)
  close(g.mana, 19)
})

test('ganhar nível aumenta o orçamento em cinco e restaura a energia além de cem', () => {
  const g = new Game({hero: 2, xp: 100})
  assert.equal(g.budget, 5)
  assert.equal(g.applyStats([0, 0, 0, 5]), true)
  assert.equal(g.applyStats([0, 0, 0, 6]), false)
  g.mana = 1
  g.hit(g.closest(), g.closest().hp)
  assert.equal(g.budget, 10)
  assert.equal(g.mana, 110)
  assert.equal(g.applyStats([0, 0, 0, 10]), true)
  g.use(3)
  assert.equal(g.mana, 120)
  g.mana = 119
  for (let i = 0; i < 30; i++) g.step(1 / 60)
  assert.equal(g.mana, 120)
})

function duel(points, action) {
  const g = new Game({zone: 1, lvl: 20})
  assert.equal(g.applyStats(points), true)
  const boss = g.goal
  g.player.pos = boss.pos.add(new Vector2(-80, 0))
  g.use(action)
  for (let i = 0; i < 20; i++) g.step(1 / 60)
  return boss.max - boss.hp
}

test('Músculo aumenta o golpe básico e Mente reforça o dano de técnica de Avir', () => {
  assert.ok(duel([10, 0, 0, 0], 0) > duel(zero, 0))
  assert.equal(duel([0, 0, 0, 10], 0), duel(zero, 0))
  assert.ok(duel([0, 0, 0, 10], 1) > duel(zero, 1))
})

test('Nervo limita crítico a 40% e esquiva a 25%, sem bônus gratuito com a ficha zerada', t => {
  let roll = 0
  t.mock.method(Math, 'random', () => roll)
  const g = new Game({lvl: 20})
  g.hurt(10)
  assert.equal(g.life, g.max - 10)
  const normal = duel(zero, 0)
  const points = [0, 100, 0, 0]
  assert.equal(g.applyStats(points), true)
  assert.equal(g.crit, .4)
  assert.equal(g.dodge, .25)
  roll = .249
  g.hurt(10)
  assert.equal(g.life, g.max - 10)
  roll = .25
  g.hurt(10)
  assert.equal(g.life, g.max - 20)
  roll = .399
  assert.equal(duel(points, 0), Math.round(normal * 1.5))
  roll = .40
  assert.equal(duel(points, 0), normal)
})
