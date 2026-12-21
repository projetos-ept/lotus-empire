import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector2 } from '@rpgjs/common'
import { Game, maxWaves } from '../src/game.js'

const right = new Vector2(1, -1).normalize()
const dt = 1 / 30
const clearWave = g => {
  for (const m of [...g.enemies]) g.hit(m, m.hp)
}

test('caça contínua é opcional e para no botão, no clique ou na direção manual', () => {
  const g = new Game()
  assert.equal(g.hunting, false)
  g.toggleHunt()
  assert.ok(g.hunting && g.target)
  g.toggleHunt()
  assert.equal(g.hunting, false)
  assert.equal(g.target, null)
  g.toggleHunt()
  g.go(g.player.pos.add(right.mul(100)))
  assert.equal(g.hunting, false)
  assert.equal(g.target, null)
  assert.ok(g.dest)
  g.toggleHunt()
  g.step(dt, right)
  assert.equal(g.hunting, false)
  assert.equal(g.target, null)
  assert.equal(g.dest, null)
  clearWave(g)
  for (let i = 0; i < 60; i++) g.step(dt)
  assert.equal(g.data.wave, 1)
  assert.equal(g.goal, 'gate')
})

test('o intervalo antes da segunda onda permite ir direto ao chefe', () => {
  const g = new Game()
  g.toggleHunt()
  clearWave(g)
  assert.ok(g.delay > 0)
  g.go('gate')
  assert.equal(g.hunting, false)
  for (let i = 0; i < 150 && !g.data.zone; i++) g.step(dt)
  assert.equal(g.data.wave, 1)
  assert.equal(g.data.zone, 1)
  assert.equal(g.enemies.length, 1)
  g.toggleHunt()
  assert.equal(g.hunting, false)
  assert.equal(g.target, null)
})

test('cada elite concede o dobro de experiência e o triplo de ouro, com uma característica própria', () => {
  const regular = new Game().enemies
  for (const wave of [2, 3, 4]) {
    const g = new Game({wave})
    const elite = g.enemies.find(m => m.name.includes(' · '))
    const base = regular[elite.id]
    assert.equal(elite.xp, base.xp * 2)
    assert.equal(elite.coins, base.coins * 3)
    assert.equal(elite.speed, elite.name.startsWith('Veloz') ? base.speed * 1.5 : base.speed)
    assert.equal(elite.atk, elite.name.startsWith('Bravio') ? Math.ceil(base.atk * 1.25) : base.atk)
    assert.equal(elite.max, Math.ceil(base.max * (elite.name.startsWith('Ancião') ? 1.75 : 1.2)))
    const {gold} = g.data
    g.hit(elite, elite.hp)
    assert.equal(g.data.gold, gold + elite.coins)
    assert.equal(g.data.campaign.kills, 1)
  }
})

test('a segunda onda renova as feras e restaura só a fração prometida de vida e energia', () => {
  const g = new Game()
  g.toggleHunt()
  clearWave(g)
  g.hurt(g.max - 10)
  g.mana = 10
  for (let i = 0; i < 15; i++) g.step(dt)
  assert.equal(g.data.wave, 1)
  assert.equal(g.enemies.length, 0)
  const mana = g.mana
  for (let i = 0; i < 21; i++) g.step(dt)
  assert.equal(g.data.wave, 2)
  assert.equal(g.enemies.length, 5)
  assert.deepEqual(g.data.dead, [])
  assert.equal(g.life, 10 + Math.ceil(g.max * .18))
  assert.ok(Math.abs(g.mana - (mana + 20 + 21 * dt * 5)) < 1e-6)
  assert.equal(g.data.campaign.kills, 5)
  assert.ok(g.target)
  const defeated = g.target
  g.hit(defeated, defeated.hp)
  const resumed = new Game(JSON.parse(JSON.stringify(g.data)))
  assert.equal(resumed.hunting, false)
  assert.equal(resumed.data.wave, 2)
  assert.equal(resumed.enemies.length, 4)
  assert.equal(resumed.data.campaign.kills, 6)
  assert.ok(!resumed.enemies.some(m => m.id === defeated.id))
})

test('dez ondas com nove elites terminam no portal e o ciclo seguinte volta à primeira onda', t => {
  t.mock.method(Math, 'random', () => .99)
  const g = new Game({hero: 1})
  const waves = new Set()
  const traits = new Set()
  assert.equal(maxWaves, 10)
  g.toggleHunt()
  for (let i = 0; i < 600 / dt && g.hunting && !g.over; i++) {
    const s = g.data
    if (!waves.has(s.wave)) {
      waves.add(s.wave)
      const elite = g.enemies.filter(m => m.name.includes(' · '))
      assert.equal(elite.length, s.wave === 1 ? 0 : 1)
      if (elite.length) traits.add(elite[0].name.split(' · ')[0])
    }
    if (s.lvl >= 3 && !g.job) g.specialize(0)
    if (g.life < g.max * .55 && !g.cd[4]) g.use(4)
    if (!g.cd[1] && g.mana > 35) g.use(1)
    g.step(dt)
  }
  assert.equal(g.over, false)
  assert.equal(g.hunting, false)
  assert.equal(waves.size, maxWaves)
  assert.equal(traits.size, 3)
  assert.equal(g.data.campaign.kills, 50)
  assert.equal(g.data.campaign.bosses, 0)
  assert.deepEqual(g.data.campaign.loot, [20, 20, 10])
  assert.equal(g.goal, 'gate')
  g.toggleHunt()
  assert.equal(g.hunting, false)
  g.interact('gate')
  assert.equal(g.enemies.length, 1)
  assert.equal(g.goal.type, 6)
  clearWave(g)
  g.interact('chest')
  assert.equal(g.data.campaign.bosses, 1)
  g.next()
  assert.equal(g.data.round, 1)
  assert.equal(g.data.wave, 1)
  assert.equal(g.enemies.length, 5)
  assert.equal(g.hunting, false)
})
