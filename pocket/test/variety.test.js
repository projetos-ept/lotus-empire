import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, maxWaves } from '../src/game.js'
import { encounter } from '../src/encounters.js'
import { newCampaign, regions } from '../src/campaign.js'
import { townQuest, takeQuest } from '../src/towns.js'

// A numeração do ciclo e da fase nunca entra na chave de comparação.
const field = ({layout, biome, palette, variant, formation}) => [layout, biome, palette, variant, formation]
const composition = ({layout, biome, variant, formation, boss}) => JSON.stringify([layout, biome, variant, formation, boss])
const dimensions = {layout: 12, biome: 5, palette: 8, variant: 8, formation: 12, boss: 8}

test('os primeiros 20 mil ciclos são distintos mesmo desconsiderando o número e a paleta da fase', t => {
  const stages = new Set(), fields = new Set(), bosses = new Set(), complete = new Set()
  for (let round = 0; round < 20000; round++) {
    const area = encounter(round)
    assert.equal(area.stage, round)
    for (const [key, size] of Object.entries(dimensions)) {
      assert.ok(Number.isInteger(area[key]) && area[key] >= 0 && area[key] < size, key)
    }
    assert.deepEqual(area, encounter(round, 1))
    stages.add(area.stage)
    fields.add(JSON.stringify(field(area)))
    bosses.add(JSON.stringify(area.boss))
    const key = composition(area)
    assert.ok(!complete.has(key), 'Combinação repetida no ciclo ' + (round + 1))
    complete.add(key)
  }
  assert.equal(stages.size, 20000)
  assert.equal(complete.size, 20000)
  assert.ok(fields.size >= 5760)
  assert.equal(bosses.size, dimensions.boss)
  t.diagnostic(JSON.stringify({stages: stages.size, fields: fields.size, bosses: bosses.size, complete: complete.size}))
})

test('as ondas mudam a composição da caça e preservam a fase original', () => {
  for (const round of [0, 1, 9, 10, 999, 4999, 14999, 19999]) {
    const original = encounter(round)
    const frames = new Set()
    for (let wave = 1; wave <= maxWaves; wave++) {
      const area = encounter(round, wave)
      for (const key of ['stage', 'layout', 'biome', 'palette', 'boss']) {
        assert.equal(area[key], original[key], key)
      }
      frames.add(JSON.stringify(field(area)))
      assert.deepEqual(encounter(round, wave), area)
    }
    assert.equal(frames.size, maxWaves)
    assert.deepEqual(encounter(round), original)
  }
})

test('a fase sobrevive à derrota e ao salvamento e avança uma vez por ciclo vencido', () => {
  const g = new Game({round: 123})
  const initial = encounter(g.data.round)
  g.next()
  assert.equal(g.data.round, initial.stage)
  const enemy = g.closest()
  g.hit(enemy, enemy.hp)
  g.hurt(g.max)
  g.load()
  assert.deepEqual(g.encounter, initial)
  assert.ok(!g.enemies.some(m => m.id === enemy.id))
  for (const m of [...g.enemies]) g.hit(m, m.hp)
  g.interact('gate')
  assert.equal(g.data.round, initial.stage)
  assert.equal(g.data.zone, 1)
  const boss = g.goal
  const saved = new Game(JSON.parse(JSON.stringify(g.data)))
  assert.equal(saved.goal.name, boss.name)
  assert.deepEqual(saved.encounter, initial)
  saved.hit(saved.goal, saved.goal.hp)
  saved.next()
  assert.equal(saved.data.round, initial.stage)
  saved.interact('chest')
  saved.interact('chest')
  assert.equal(saved.data.won, true)
  saved.next()
  saved.next()
  assert.equal(saved.data.round, initial.stage + 1)
  assert.equal(saved.data.wave, 1)
  assert.deepEqual(saved.encounter, encounter(initial.stage + 1, 1))
  assert.notEqual(composition(saved.encounter), composition(initial))
})

test('a décima derrota muda a fase ao retomar e mantém a onda, os abates e o inventário', () => {
  let g = new Game({round: 30, wave: 5})
  takeQuest(g.data, 0)
  const mob = g.enemies[0]
  g.hit(mob, mob.hp)
  const before = structuredClone(g.data)
  for (let n = 1; n <= 10; n++) {
    for (const rows of [before.diary.cycle, before.diary.total]) {
      rows[g.avatar].damage += g.max
      rows[g.avatar].defeats++
    }
    g.hurt(g.max)
    g.hurt(g.max)
    assert.equal(g.data.defeats, n)
    assert.equal(g.encounter.stage, 30)
    if (n % 2) g.load()
    else g = new Game(JSON.parse(JSON.stringify(g.data)))
    const skipped = n === 10 ? 1 : 0
    assert.deepEqual(g.data, {...before, skipped, defeats: n % 10})
    assert.deepEqual(g.encounter, encounter(30 + skipped, before.wave))
    assert.ok(!g.enemies.some(m => m.id === mob.id))
  }
  for (const foe of [...g.enemies]) g.hit(foe, foe.hp)
  g.interact('gate')
  assert.equal(g.encounter.stage, 31)
  const boss = g.goal.name
  for (let n = 0; n < 10; n++) {
    g.hurt(g.max)
    g.load()
  }
  assert.equal(g.encounter.stage, 32)
  assert.notEqual(g.goal.name, boss)
  assert.equal(g.data.zone, 1)
  assert.equal(g.data.campaign.bosses, 0)
  g.hit(g.goal, g.goal.hp)
  g.interact('chest')
  g.next()
  assert.equal(g.data.skipped, 2)
  assert.equal(g.data.round, 31)
  assert.equal(g.encounter.stage, 33)
  assert.equal(g.data.wave, 1)
})

test('doze chefes usam oito padrões de impacto e exibem o nome do líder da arena', () => {
  const names = new Set(), patterns = new Set()
  for (const [region, r] of regions.entries()) {
    for (let round = 0; round < dimensions.boss; round++) {
      const campaign = {...newCampaign(), index: 6 * region}
      const g = new Game({campaign, round, zone: 1})
      const boss = g.goal
      assert.equal(g.bossName, boss.name)
      if (round === 0) assert.equal(boss.name, r.boss)
      else assert.notEqual(boss.name, r.boss)
      names.add(boss.name)
      boss.awake = true
      boss.special = 0
      g.step(1 / 60)
      const {centers, r: radius, total} = g.warning
      assert.ok(centers.length > 0 && radius > 0 && total > 0)
      assert.equal(centers[0].distanceTo(g.player.pos), 0)
      patterns.add(JSON.stringify({centers, radius, total}))
    }
  }
  assert.equal(names.size, 12)
  assert.equal(patterns.size, 8)
})

test('as espécies alternativas mantêm a família de coleta das missões principais e das cidades', () => {
  const names = new Set()
  for (let round = 0; round < 60; round++) {
    const g = new Game({round})
    takeQuest(g.data, 0)
    for (const m of [...g.enemies]) {
      names.add(m.name)
      g.hit(m, m.hp)
    }
    assert.deepEqual(g.data.campaign.loot, [2, 2, 1])
    assert.equal(townQuest(g.data, 0).ready, true)
  }
  assert.equal(names.size, 6)
})
