import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { Game, maxWaves, potionReserve } from '../src/game.js'
import { report, contractSeconds } from '../src/campaign.js'
import { townQuest, takeQuest } from '../src/towns.js'
import { stones, weaponContract, ringContract } from '../src/forge.js'

// Separa um ciclo de suas ondas e ignora a numeração ao comparar as composições.
function variation() {
  const counts = new Map()
  let max = 0
  function add(key) {
    const n = (counts.get(key) ?? 0) + 1
    counts.set(key, n)
    max = Math.max(max, n)
  }
  return {add, report: () => ({unique: counts.size, max})}
}

// Usa os mesmos comandos de movimento, combate, equipamento e cidade da partida.
export function prepare(g) {
  const s = g.data
  for (let r = 0; r <= g.region; r++) {
    if (townQuest(s, r).ready) assert.equal(takeQuest(s, r), true)
  }
  if (!townQuest(s, g.region).active) takeQuest(s, g.region)
  if (s.round === 0) return
  const {rank, equipped} = s.bag
  const weapon = 'w' + s.hero
  const ids = [weapon + (rank[weapon + '4'] == null ? '3' : '4'), rank.ring == null ? 'sun' : 'ring', 'mail']
  for (const id of ids) {
    if (!Object.values(equipped).includes(id)) assert.equal(g.changeGear(id), true)
    if (s.bag.rank[id] < 12) {
      for (const i of stones.keys()) {
        while (g.changeGear(id, i)) { /* Consome apenas pedras compatíveis. */ }
      }
    }
  }
  while (g.buy(s.ward < s.boost ? 'ward' : 'boost')) { /* Alterna ataque e vida. */ }
}

export const step = 1 / 20

// Os dois ensaios usam a mesma ordem de decisões a cada passo de 50 ms.
export function combatTick(g) {
  const potions = g.data.potions
  if (!g.hunting && !g.target && !g.dest && !g.dash) g.go(g.goal)
  if (g.warning?.t < .32 && !g.cd[3]) g.use(3)
  if (g.life < g.max * .55 && !g.cd[4] && potions) g.use(4)
  const used = potions - g.data.potions
  if (g.life < g.max * .50 && !g.cd[2]) g.use(2)
  if (!g.cd[1] && g.mana > 35) g.use(1)
  g.step(step)
  return used
}

function play(contracts, hunt) {
  let g = new Game({hero: 1})
  const milestones = []
  const bossNames = new Set()
  const cycles = variation(), stages = variation(), fields = variation(), bosses = variation()
  const combinations = variation(), withoutPalette = variation(), waveFields = variation()
  while (milestones.length < contracts) {
    const s = g.data
    const before = s.campaign.index
    let currentWave = 0
    prepare(g)
    if (hunt) g.toggleHunt()
    for (let i = 0; i < 600 / step && !g.over && !s.won; i++) {
      if (!s.zone && currentWave !== s.wave) {
        const {stage, layout, biome, palette, formation, variant, boss} = g.encounter
        assert.equal(stage, s.round + s.skipped)
        currentWave = s.wave
        const pattern = [layout, biome, formation, variant]
        const field = [...pattern, palette].join('/')
        stages.add(stage)
        waveFields.add(field)
        if (s.wave === 1) {
          cycles.add(stage)
          fields.add(field)
          bosses.add(boss)
          combinations.add(field + '/' + boss)
          withoutPalette.add([...pattern, boss].join('/'))
        }
      }
      if (s.zone && g.enemies.length) bossNames.add(g.enemies[0].name)
      if (s.lvl >= 3 && !g.job) g.specialize(0)
      combatTick(g)
    }
    assert.ok(s.won && !g.over, 'Interrupção no ciclo ' + (s.round + 1))
    assert.ok(s.round < 20000, 'O relógio ou o contrato parou de avançar')
    if (s.campaign.done || s.campaign.index !== before) {
      assert.equal(before, milestones.length)
      assert.ok(s.campaign.seconds >= contractSeconds(before))
      assert.equal(s.bag.rank.w14 != null, before + 1 >= weaponContract)
      assert.equal(s.bag.rank.ring != null, before + 1 >= ringContract)
      milestones.push(s.round + 1)
      g = new Game(JSON.parse(JSON.stringify(s)))
      assert.deepEqual(g.data, s)
    }
    if (milestones.length < contracts) g.next()
  }
  const {campaign, towns, lvl, bag, jobs, boost, ward, potions} = g.data
  assert.equal(campaign.done, contracts === 30)
  const waves = hunt ? maxWaves : 1
  assert.equal(campaign.kills, 5 * waves * campaign.bosses)
  assert.equal(campaign.bosses, milestones.at(-1))
  const visitedRegions = Math.ceil(contracts / 6)
  if (contracts > 1) assert.equal(bossNames.size, visitedRegions + 7)
  assert.equal(g.data.skipped, 0)
  assert.equal(g.data.defeats, 0)
  assert.deepEqual(cycles.report(), {unique: campaign.bosses, max: 1})
  assert.deepEqual(stages.report(), {unique: campaign.bosses, max: waves})
  assert.equal(combinations.report().max, 1)
  assert.equal(withoutPalette.report().max, 1)
  assert.equal(jobs[1], 0)
  assert.ok(potions <= potionReserve)
  if (campaign.done) {
    assert.deepEqual([bag.rank.w14, bag.rank.ring, bag.rank.mail], [12, 12, 12])
    assert.ok(towns.slice(0, visitedRegions).every(q => q.count >= 3))
  }
  return {time: report(campaign).time, waves, lvl, boost, ward, potions,
    used: g.data.diary.total[1].potions, defeats: g.data.diary.total[1].defeats,
    diversity: {cyclesPerStage: cycles.report(), wavesPerStage: stages.report(),
      firstWaveFields: fields.report(), allWaveFields: waveFields.report(),
      bossPatterns: bosses.report(), bossNames: bossNames.size, combinations: combinations.report(),
      withoutPalette: withoutPalette.report()},
    bosses: campaign.bosses, kills: campaign.kills, deliveries: towns.map(q => q.count), milestones}
}

export function simulateCampaign(contracts = 30, hunt = false) {
  assert.ok(Number.isInteger(contracts) && contracts > 0 && contracts <= 30)
  // Exclui apenas prêmios aleatórios para permitir a reprodução da mesma rota.
  const previous = Math.random
  try {
    Math.random = () => .99
    return play(contracts, hunt)
  } finally {
    Math.random = previous
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const contracts = Number(process.argv.slice(2).find(arg => arg !== '--ondas') ?? 30)
  console.log(JSON.stringify(simulateCampaign(contracts, process.argv.includes('--ondas')), null, 2))
}
