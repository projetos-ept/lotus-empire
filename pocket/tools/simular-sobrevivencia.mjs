import assert from 'node:assert/strict'
import { Game, maxWaves } from '../src/game.js'
import { newCampaign } from '../src/campaign.js'
import { tribes } from '../src/jobs.js'
import { combatTick, step } from './simular-campanha.mjs'

// Mantém a ficha e o ponto de partida da amostra de nível 300.
// Cada caso começa do zero. As fases cobrem os oito padrões de chefe.
const profiles = {ofensivo: [3, 1, 0, 1], defensivo: [0, 1, 3, 1]}
const first = 2227, patterns = 8, seeds = 4
const count = patterns * seeds

function start(avatar, profile, offset, seed, zone) {
  const round = first + offset
  let state = (20261221 + Math.imul(seed * patterns + offset, 2654435761)) >>> 0
  Math.random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  const campaign = {...newCampaign(), index: 9, seconds: 9 * 3600, bosses: round,
    kills: round * 5, startBosses: round, startKills: round * 5}
  const g = new Game({hero: avatar % 4, alt: avatar >= 4, lvl: 300,
    xp: 240 + offset * 515, round, zone, campaign})
  assert.ok(g.specialize(Number(g.data.alt)))
  assert.ok(g.applyStats(profiles[profile].map(n => 300 * n)))
  assert.equal(g.points.reduce((a, b) => a + b), g.budget)
  return g
}

function hunt(g) {
  let frames = 0, potions = 0, minimum = 1
  g.toggleHunt()
  while (!g.over && !g.data.won && frames < 600 / step) {
    potions += combatTick(g)
    minimum = Math.min(minimum, g.life / g.max)
    frames++
  }
  assert.ok(g.over || g.data.won, 'Caça excedeu dez minutos')
  assert.equal(g.data.lvl, 300)
  if (g.data.won) {
    const c = g.data.campaign
    assert.equal(c.kills - c.startKills, 5 * maxWaves)
    assert.equal(c.bosses - c.startBosses, 1)
  }
  return {win: Number(g.data.won), potions, used: Number(potions > 0), minimum, frames}
}

// Isola o efeito da vida máxima e de uma única poção. O herói desperta
// o chefe, cancela a perseguição e recebe ataques até a derrota.
function hold(g, allowPotion) {
  const stock = g.data.potions
  g.go(g.goal)
  g.cancel()
  let frames = 0
  while (!g.over && frames < 180 / step) {
    if (allowPotion && g.data.potions === stock && g.life <= .45 * g.max) g.use(4)
    g.step(step)
    frames++
  }
  assert.ok(g.over, 'Resistência ultrapassou três minutos')
  assert.equal(stock - g.data.potions, Number(allowPotion))
  assert.equal(g.goal.hp, g.goal.max)
  return frames
}

function compare(avatar, profile) {
  const bosses = new Set()
  const samples = []
  for (let offset = 0; offset < patterns; offset++) {
    for (let seed = 0; seed < seeds; seed++) {
      const run = zone => start(avatar, profile, offset, seed, zone)
      const g = run(0)
      bosses.add(g.encounter.boss)
      const active = hunt(g)
      const without = hold(run(1), false)
      const withOne = hold(run(1), true)
      assert.ok(withOne > without)
      samples.push({...active, without, withOne})
    }
  }
  assert.equal(bosses.size, patterns)
  return {hero: tribes[avatar][1], profile, samples}
}

function summarize(samples) {
  const sum = key => samples.reduce((n, sample) => n + sample[key], 0)
  const mean = (value, factor) => Number((value * factor / samples.length).toFixed(2))
  return {attempts: samples.length, wins: sum('win'), potions: sum('potions'),
    used: sum('used'), meanMinLifePct: mean(sum('minimum'), 100),
    meanSeconds: mean(sum('frames'), step), withoutSeconds: mean(sum('without'), step),
    onePotionSeconds: mean(sum('withOne'), step),
    extraSeconds: mean(sum('withOne') - sum('without'), step)}
}

const previous = Math.random
try {
  const cases = []
  for (const avatar of tribes.keys()) {
    for (const profile of Object.keys(profiles)) cases.push(compare(avatar, profile))
  }
  const rows = cases.map(({hero, profile, samples}) => ({hero, profile, ...summarize(samples)}))
  const totals = Object.keys(profiles).map(profile => {
    const samples = cases.filter(c => c.profile === profile).flatMap(c => c.samples)
    assert.equal(samples.length, count * tribes.length)
    return {profile, ...summarize(samples)}
  })
  console.log(JSON.stringify({firstStage: first + 1, patterns, seeds, profiles, totals, rows}))
} finally {
  Math.random = previous
}
