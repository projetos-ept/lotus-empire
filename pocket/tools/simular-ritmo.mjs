import assert from 'node:assert/strict'
import {Game, heroes, maxWaves} from '../src/game.js'
import {gear, stones} from '../src/forge.js'
import {report} from '../src/campaign.js'
import {townQuest, takeQuest} from '../src/towns.js'
import {combatTick, step, simulateCampaign} from './simular-campanha.mjs'

const hour = 3600
const forbidden = gear.filter(item => item.family === 'Forbidden')
const seconds = n => Number(n.toFixed(2))

// Mesma ordem de compras de simular-campanha, usando a arma de cada classe.
// O contrato 1 inteiro ocorre em Nalin.
function prepare(g, weapon) {
  const s = g.data
  if (townQuest(s, 0).ready) assert.ok(takeQuest(s, 0))
  if (!townQuest(s, 0).active) assert.ok(takeQuest(s, 0))
  if (!s.round) return
  for (const id of [weapon, 'ring', 'mail']) {
    if (s.round === 1) assert.ok(g.changeGear(id))
    for (const i of stones.keys()) {
      while (g.changeGear(id, i)) { /* Usa pedras em ordem de limite. */ }
    }
  }
  while (g.buy(s.ward < s.boost ? 'ward' : 'boost')) { /* Alterna ataque e vida. */ }
}

function play(hero, waves) {
  const g = new Game({hero})
  const s = g.data, c = s.campaign
  const weapon = forbidden.find(item => item.hero === hero).id
  assert.ok(forbidden.every(item => s.bag.rank[item.id] == null))
  const times = {}
  // O evento mede a hora do abate no relógio do motor, antes do próximo passo.
  g.emit = event => {
    if (event === 'loot' && c.index === 0) {
      if (c.loot[0] >= 4) times.brasas ??= c.seconds
      if (c.kills >= 10) times.feras ??= c.seconds
      if (c.bosses >= 2 && times.objetivos == null) {
        assert.ok(c.loot[0] >= 4 && c.kills >= 10)
        assert.match(report({...c, seconds: hour}).objective, /Selo pronto/)
        times.objetivos = c.seconds
        times.restante = hour - c.seconds
      }
    }
    if (event === 'advance') times.contrato = c.seconds
    if (event === 'win' && times.forbidden == null) {
      assert.equal(s.round, 0)
      assert.ok(forbidden.every(item => s.bag.rank[item.id] === 0))
      times.forbidden = c.seconds
    }
  }
  while (!c.index) {
    prepare(g, weapon)
    if (waves > 1) g.toggleHunt()
    for (let n = 0; !s.won && n < 600 / step; n++) {
      if (g.over) {
        g.load()
        if (!s.zone && waves > 1) g.toggleHunt()
      }
      if (s.lvl >= 3 && !g.job) assert.ok(g.specialize(0))
      combatTick(g)
      if (s.round === 0 && !s.won) assert.equal(s.bag.rank[weapon], undefined)
    }
    assert.ok(s.won, 'Ciclo sem baú em 600 s')
    assert.ok(s.round < 2000, 'Contrato sem avanço')
    if (!c.index) g.next()
  }
  assert.ok(times.brasas <= times.feras && times.feras <= times.objetivos)
  assert.ok(times.forbidden < times.objetivos && times.objetivos < hour)
  assert.ok(times.contrato >= hour)
  assert.equal(s.round + 1, c.bosses)
  assert.equal(c.kills, 5 * waves * c.bosses)
  const diary = s.diary.total[g.avatar]
  for (const key of ['kills', 'bosses', 'seconds']) assert.equal(diary[key], c[key])
  times.bauFinal = c.seconds
  return {
    hero: g.hero.name, classe: g.hero.job.name, ondas: waves,
    segundos: Object.fromEntries(Object.entries(times).map(([k, n]) => [k, seconds(n)])),
    ciclos: c.bosses, feras: c.kills, derrotas: diary.defeats, pocoesUsadas: diary.potions
  }
}

const previous = Math.random
try {
  // Como no ensaio de 30 h, exclui poções aleatórias, sem pontos distribuídos.
  Math.random = () => .99
  const rows = []
  for (const hero of heroes.keys()) {
    for (const waves of [1, maxWaves]) {
      const row = play(hero, waves)
      if (hero === 1) {
        const reference = simulateCampaign(1, waves > 1)
        assert.equal(row.ciclos, reference.milestones[0])
        assert.equal(row.feras, reference.kills)
      }
      rows.push(row)
    }
  }
  console.log(JSON.stringify(rows, null, 2))
} finally {
  Math.random = previous
}
