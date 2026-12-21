import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { tribes } from '../src/jobs.js'
import { combatTick, step } from './simular-campanha.mjs'

// Ordem da ficha: Músculo, Nervo, Coração e Mente.
const profiles = {ofensivo: [3, 1, 0, 1], defensivo: [0, 1, 3, 1]}
const cycles = 5

// Reiniciar a sequência em cada fase mantém a mesma semente nos 16 ensaios.
// As diferenças de duração e de ataques podem mudar o número de sorteios.
function randomForStage(stage) {
  let state = 20261220 + stage
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

function finish(g) {
  Math.random = randomForStage(g.encounter.stage)
  let frames = 0, potions = 0, minLife = 1
  while (!g.data.won && frames < 600 / step) {
    potions += combatTick(g)
    frames++
    minLife = Math.min(minLife, g.life / g.max)
    assert.equal(g.over, false, 'Derrota na fase ' + (g.encounter.stage + 1))
  }
  assert.equal(g.data.won, true)
  return {frames, potions, minLife}
}

function compare(save, avatar, perLevel) {
  const g = new Game({...structuredClone(save), hero: avatar % 4, alt: avatar >= 4})
  assert.equal(g.specialize(Number(g.data.alt)), true)
  const start = {bosses: g.data.campaign.bosses, kills: g.data.campaign.kills}
  let frames = 0, potions = 0, minLife = 1
  for (let i = 0; i < cycles; i++) {
    assert.equal(g.encounter.stage, save.round + i)
    const points = perLevel.map(n => n * g.data.lvl)
    assert.equal(g.applyStats(points), true)
    assert.equal(g.points.reduce((a, b) => a + b), g.budget)
    const result = finish(g)
    frames += result.frames
    potions += result.potions
    minLife = Math.min(minLife, result.minLife)
    if (i < cycles - 1) g.next()
  }
  assert.equal(g.data.campaign.kills - start.kills, cycles * 5)
  assert.equal(g.data.campaign.bosses - start.bosses, cycles)
  return {hero: tribes[avatar][1], job: g.job.name, level: g.data.lvl, cycles,
    seconds: Number((frames * step).toFixed(2)), potions, minLifePct: Number((minLife * 100).toFixed(1))}
}

function startingSave() {
  if (process.argv.includes('--nivel300')) {
    // Com uma onda por ciclo, cinco feras e o chefe rendem 515 XP.
    // O primeiro ciclo completo que chega ao nível 300 deixa 240 XP de saldo.
    const round = 2227
    const {data} = new Game({round, lvl: 300, xp: 240})
    Object.assign(data.campaign, {
      index: 9, seconds: 9 * 3600, kills: 5 * round, bosses: round,
      startKills: 5 * round, startBosses: round
    })
    return data
  }
  // O primeiro baú libera o nível de especialização para todos os perfis.
  const tutorial = new Game()
  finish(tutorial)
  tutorial.next()
  return tutorial.data
}

const originalRandom = Math.random
try {
  const save = startingSave()
  assert.ok(save.lvl >= 3)
  const rows = []
  for (const avatar of tribes.keys()) {
    for (const [profile, allocation] of Object.entries(profiles)) {
      rows.push({profile, ...compare(save, avatar, allocation)})
    }
  }
  assert.equal(new Set(rows.map(r => r.job)).size, 8)
  console.log(JSON.stringify({startLevel: save.lvl, firstStage: save.round + 1, profiles, rows}))
} finally {
  Math.random = originalRandom
}
