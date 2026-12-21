import assert from 'node:assert/strict'
import {Game, heroes, maxWaves} from '../src/game.js'
import {gear, weaponContract, ringContract} from '../src/forge.js'
import {contractSeconds, report} from '../src/campaign.js'
import {combatTick, prepare, step, simulateCampaign} from './simular-campanha.mjs'

const limit = contractSeconds(0)
const weapons = gear.filter(item => item.family === 'Forbidden' && item.hero != null)
const seconds = n => Number(n.toFixed(2))

function play(hero, waves, short) {
  const g = new Game({hero})
  const s = g.data, c = s.campaign
  const times = {}
  // O evento mede a hora do abate no relógio do motor, antes do próximo passo.
  g.emit = event => {
    if (event === 'loot' && c.index === 0) {
      if (c.loot[0] >= 4) times.brasas ??= c.seconds
      if (c.kills >= 10) times.feras ??= c.seconds
      if (c.bosses >= 2 && times.objetivos == null) {
        assert.ok(c.loot[0] >= 4 && c.kills >= 10)
        assert.match(report({...c, seconds: limit}).objective, /Selo pronto/)
        times.objetivos = c.seconds
        times.restante = limit - c.seconds
      }
    }
    if (event === 'advance') {
      times.contrato ??= c.seconds
      if (c.index === weaponContract) assert.ok(weapons.every(item => s.bag.rank[item.id] == null))
      if (c.index === ringContract) assert.equal(s.bag.rank.ring, undefined)
    }
    if (event === 'win') {
      times.primeiroBau ??= c.seconds
      for (const item of weapons) assert.equal(s.bag.rank[item.id] != null, c.index >= weaponContract)
      assert.equal(s.bag.rank.ring != null, c.index >= ringContract)
      if (c.index >= weaponContract) times.forbidden ??= c.seconds
      if (c.index >= ringContract) times.anel ??= c.seconds
    }
  }
  let first
  const target = short ? 1 : ringContract
  while (c.index < target) {
    prepare(g)
    if (waves > 1) g.toggleHunt()
    for (let n = 0; !s.won && n < 600 / step; n++) {
      if (g.over) {
        g.load()
        if (!s.zone && waves > 1) g.toggleHunt()
      }
      if (s.lvl >= 3 && !g.job) assert.ok(g.specialize(0))
      combatTick(g)
    }
    assert.ok(s.won, 'Ciclo sem baú em 600 s')
    assert.ok(s.round < 20000, 'Contrato sem avanço')
    if (c.index === 1 && !first) {
      const diary = s.diary.total[g.avatar]
      for (const key of ['kills', 'bosses', 'seconds']) assert.equal(diary[key], c[key])
      first = {ciclos: c.bosses, feras: c.kills, derrotas: diary.defeats, pocoesUsadas: diary.potions}
      times.bauDoContrato = c.seconds
    }
    if (c.index < target) g.next()
  }
  assert.ok(times.brasas <= times.feras && times.feras <= times.objetivos)
  assert.ok(times.primeiroBau < times.objetivos && times.objetivos < limit)
  assert.ok(times.contrato >= limit)
  assert.equal(s.round + 1, c.bosses)
  assert.equal(c.kills, 5 * waves * c.bosses)
  if (!short) {
    assert.ok(times.forbidden >= contractSeconds(weaponContract - 1))
    assert.ok(times.anel >= contractSeconds(ringContract - 1))
  }
  return {
    hero: g.hero.name, classe: g.hero.job.name, ondas: waves,
    segundos: Object.fromEntries(Object.entries(times).map(([k, n]) => [k, seconds(n)])),
    primeiroContrato: first
  }
}

const previous = Math.random
try {
  // Como no ensaio de 30 h, exclui poções aleatórias, sem pontos distribuídos.
  Math.random = () => .99
  const rows = []
  for (const hero of heroes.keys()) {
    for (const waves of [1, maxWaves]) {
      const row = play(hero, waves, process.argv.includes('--curto'))
      if (hero === 1) {
        const reference = simulateCampaign(1, waves > 1)
        assert.equal(row.primeiroContrato.ciclos, reference.milestones[0])
        assert.equal(row.primeiroContrato.feras, reference.kills)
      }
      rows.push(row)
    }
  }
  console.log(JSON.stringify(rows, null, 2))
} finally {
  Math.random = previous
}
