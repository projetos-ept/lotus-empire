import assert from 'node:assert/strict'
import {Game, heroes, maxWaves} from '../src/game.js'
import {weaponContract, ringContract} from '../src/forge.js'
import {contractSeconds, report} from '../src/campaign.js'
import {makeBackup, readBackup} from '../src/storage.js'
import {combatTick, prepare, step} from './simular-campanha.mjs'

// Um par por classe. Dentro de cada par, só muda Músculo ↔ Coração.
const profiles = {ofensivo: [3, 1, 0, 1], defensivo: [0, 1, 3, 1]}
const waves = [1, maxWaves, 1, maxWaves]
const round = n => Number(n.toFixed(2))
const seed = 20261221

// A mesma sequência reinicia em cada par. Combates mais longos podem usar
// mais sorteios, inclusive para críticos, esquivas e poções das feras.
function random() {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

function play(hero, profile, contracts) {
  Math.random = random()
  let g = new Game({hero})
  const stages = [], unlocks = {}
  const weapon = 'w' + hero + '4'
  let remaining = null
  let gained = 0, spent = 0, next = g.need, used = 0, deaths = 0
  let minLife = 1, minContract = 1, lowestStock = g.data.potions
  let previous = {bosses: 0, kills: 0, seconds: 0, used: 0, deaths: 0}
  const observe = event => {
    if (event === 'loot') {
      gained += g.fallen.at(-1).xp
      const c = g.data.campaign
      // Teste só de leitura. A cópia isola o requisito de tempo dos abates.
      if (remaining == null && c.index === stages.length) {
        const limit = contractSeconds(c.index)
        if (report({...c, seconds: limit}).objective.includes('Selo pronto')) {
          remaining = Math.max(0, limit - c.seconds)
        }
      }
    }
    if (event === 'level') { spent += next; next = g.need }
    if (event === 'lost') deaths++
    if (event === 'hurt') {
      const life = g.life / g.max
      if (life < minLife) {
        minLife = life
        minContract = g.data.campaign.index + 1
      }
    }
  }
  while (stages.length < contracts) {
    const s = g.data, c = s.campaign
    const index = c.index
    const stage = index + 1
    g.emit = observe
    assert.ok(g.applyStats(profiles[profile].map(n => n * s.lvl)))
    prepare(g)
    if (waves[hero] > 1) g.toggleHunt()
    for (let n = 0; n < 900 / step && !s.won; n++) {
      if (g.over) {
        g.load()
        if (!s.zone && waves[hero] > 1) g.toggleHunt()
      }
      if (s.lvl >= 3 && !g.job) assert.ok(g.specialize(0))
      used += combatTick(g)
      lowestStock = Math.min(lowestStock, s.potions)
    }
    assert.ok(s.won, g.hero.name + ' sem baú no ciclo ' + (s.round + 1))
    assert.ok(s.round < 40000, 'Contrato sem avanço')
    for (const [id, contract] of [[weapon, weaponContract], ['ring', ringContract]]) {
      const unlocked = s.bag.rank[id] != null
      assert.equal(unlocked, c.index >= contract)
      if (unlocked && !unlocks[id]) {
        assert.equal(stage, contract)
        unlocks[id] = {contrato: stage, ciclo: s.round + 1, segundos: round(c.seconds)}
      }
    }
    if (c.done || c.index !== index) {
      assert.equal(index, stages.length)
      assert.ok(c.seconds >= contractSeconds(index))
      const diary = s.diary.total[g.avatar]
      assert.equal(diary.bosses, c.bosses)
      assert.equal(diary.kills, c.kills)
      assert.equal(diary.potions, used)
      assert.equal(diary.defeats, deaths)
      assert.equal(gained, spent + s.xp)
      assert.equal(c.kills, c.bosses * 5 * waves[hero])
      assert.equal(s.round + 1, c.bosses)
      stages.push({
        contrato: stage, nivel: s.lvl, xp: gained,
        segundos: round(c.seconds - previous.seconds), faltava: round(remaining ?? 0), acumulado: round(c.seconds),
        ciclos: c.bosses - previous.bosses, feras: c.kills - previous.kills,
        mortes: deaths - previous.deaths, usadas: used - previous.used, estoque: s.potions
      })
      remaining = null
      previous = {bosses: c.bosses, kills: c.kills, seconds: c.seconds, used, deaths}
      g = new Game(readBackup(makeBackup(s)))
      assert.deepEqual(g.data, s)
    }
    if (stages.length < contracts) g.next()
  }
  const {campaign: c, lvl, xp, potions, bag, diary} = g.data
  assert.equal(c.done, contracts === 30)
  if (c.done) {
    assert.ok(c.seconds >= 30 * 3600)
    assert.deepEqual([bag.rank[weapon], bag.rank.ring, bag.rank.mail], [12, 12, 12])
  }
  const slow = stages.reduce((a, b) => b.segundos > a.segundos ? b : a)
  const summary = {
    heroi: g.hero.name, perfil: profile, ondas: waves[hero], contratos: stages.length,
    segundos: round(c.seconds), nivel: lvl, xpTotal: gained, xpSaldo: xp,
    ciclos: c.bosses, feras: c.kills, derrotas: deaths, usadas: used, estoque: potions,
    estoqueMinimo: lowestStock, dano: round(diary.total[hero].damage),
    vidaMinimaPct: round(100 * minLife), contratoMenorVida: minContract,
    contratoMaisLongo: slow.contrato, duracaoMaisLongo: slow.segundos,
    arma: bag.equipped['weapon' + hero], refino: bag.rank[bag.equipped['weapon' + hero]],
    restantePct: round(100 * stages.reduce((v, a) => v + a.faltava, 0) / c.seconds),
    desbloqueios: unlocks
  }
  if (process.argv.includes('--detalhes')) summary.etapas = stages
  return summary
}

const original = Math.random
try {
  const count = Number(process.argv.slice(2).find(arg => !arg.startsWith('--')) ?? 30)
  assert.ok(Number.isInteger(count) && count > 0 && count <= 30)
  const selected = process.argv.find(arg => arg.startsWith('--heroi='))?.split('=')[1]
  const rows = []
  for (const hero of heroes.keys()) {
    if (selected && heroes[hero].name !== selected) continue
    for (const profile of Object.keys(profiles)) rows.push(play(hero, profile, count))
  }
  assert.ok(rows.length, 'Escolha Avir, Mira, Iri ou Ravi')
  console.log(JSON.stringify({semente: seed, resultados: rows}))
} finally {
  Math.random = original
}
