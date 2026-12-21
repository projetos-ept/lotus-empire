// Verificação do motor com comandos de jogo, sem editar o salvamento ou a vida.
import assert from 'node:assert/strict'
import {Vector2} from '@rpgjs/common'
import {Game, maxWaves, potionReserve} from '../src/game.js'
import {tribes} from '../src/jobs.js'
import {makeBackup, readBackup, readSlot} from '../src/storage.js'

const rates = [[1 / 60], [1 / 20], [.12, .015, .08, .032, .05, .019]]
const result = {runs: 0, ticks: 0, feras: 0, chefes: 0, saves: 0, esquivas: 0,
  efeitos: 0, derrotas: 0, trocas: 0, excessoXP: [], curaIndevida: []}
const newGame = i => new Game({hero: i % 4, alt: i >= 4})
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' ≠ ' + b)

function resume(g) {
  const raw = JSON.stringify([{snapshot: JSON.stringify(g.data)}])
  const save = readSlot(raw)
  assert.deepEqual(save, readBackup(makeBackup(g.data)))
  const next = new Game(save)
  if (g.data.defeats === 10) {
    assert.deepEqual(next.data, {...g.data, defeats: 0, skipped: g.data.skipped + 1})
  } else {
    assert.deepEqual(next.data, g.data)
    assert.deepEqual(next.enemies.map(m => m.id), g.enemies.map(m => m.id))
  }
  assert.equal(next.life, next.max)
  assert.equal(next.mana, next.maxMana)
  assert.ok(!next.over && !next.target && !next.hunting && !next.warning)
  assert.ok(!next.shots.length && !next.pool.length && !next.dash)
  result.saves++
  return next
}

function step(g, dt, dir) {
  g.step(dt, dir)
  assert.ok(g.life >= 0 && g.life <= g.max && g.mana >= 0 && g.mana <= g.maxMana)
  assert.ok(g.data.potions >= 0 && g.data.potions <= potionReserve)
  assert.equal(g.life === 0, g.over)
  assert.equal(new Set(g.data.dead).size, g.data.dead.length)
  assert.equal(g.enemies.length + g.data.dead.length, g.data.zone ? 1 : 5)
  result.ticks++
}

// Alterna a caça manual e a contínua, parando em cada um dos dez limites.
// A retomada em quadros irregulares interrompe a caça, que precisa de novo F.
function cycle(avatar, waves, rate = 1) {
  let g = newGame(avatar), xp = 0, gold = 30, potions = 0
  const frames = rates[rate]
  const observe = event => {
    if (event === 'loot') {
      const mob = g.fallen.at(-1)
      xp += mob.xp
      gold += mob.coins
    }
  }
  const checkpoints = new Set()
  if (waves > 1) g.toggleHunt()
  for (let n = 0; n < 60000 && !g.data.won; n++) {
    const s = g.data
    assert.ok(!g.over, 'Derrota na rota ' + [avatar, waves, rate])
    if (rate === 2) {
      const point = s.zone ? (g.enemies.length ? 'portal' : 'chefe') :
        s.dead.length && g.enemies.length ? 'abates' : !g.enemies.length && s.wave === waves ? 'campo' : null
      if (point && !checkpoints.has(point)) {
        checkpoints.add(point)
        g = resume(g)
        if (!s.zone && s.wave < waves) g.toggleHunt()
      }
    }
    g.emit = observe
    if (s.lvl >= 3 && !g.job) assert.ok(g.specialize(Number(s.alt)))
    if (!g.hunting && !g.target && !g.dest && !g.dash) g.go(g.goal)
    if (g.warning?.t < .32 && !g.cd[3]) g.use(3)
    if (g.life < .55 * g.max && !g.cd[4] && s.potions) {
      const count = s.potions
      g.use(4)
      potions += count - s.potions
    }
    if (g.life < .5 * g.max && !g.cd[2]) g.use(2)
    if (!g.cd[1] && g.mana > 35) g.use(1)
    step(g, frames[n % frames.length])
    if (g.hunting && !g.enemies.length && g.data.wave === waves) g.toggleHunt()
  }
  const {data: s} = g
  assert.equal(s.won, true)
  assert.equal(s.wave, waves)
  assert.equal(s.campaign.kills, 5 * waves)
  assert.equal(s.campaign.bosses, 1)
  assert.equal(s.gold, gold + 85)
  assert.equal(s.diary.total[avatar].kills, s.campaign.kills)
  assert.equal(s.diary.total[avatar].bosses, 1)
  assert.equal(s.diary.total[avatar].seconds, s.campaign.seconds)
  assert.equal(s.diary.total[avatar].potions, potions)
  if (rate === 2) assert.equal(checkpoints.size, 4)
  g = resume(g)
  g.go(g.goal)
  step(g, .1)
  assert.deepEqual(g.data, s)
  if (s.xp >= g.need) {
    result.excessoXP.push({avatar, waves, rate, level: s.lvl, xp: s.xp, need: g.need})
  }
  let spent = 0
  for (let level = 1; level < s.lvl; level++) spent += 85 + 25 * level
  assert.equal(spent + s.xp, xp)
  g.next()
  assert.equal(g.data.round, 1)
  assert.equal(g.data.wave, 1)
  assert.equal(g.data.diary.cycle[avatar].kills, 0)
  assert.deepEqual(g.data.diary.total, s.diary.total)
  result.runs++
  result.feras += s.campaign.kills
  result.chefes++
  return g
}

function waitFor(g, condition) {
  for (let i = 0; i < 3000 && !condition(); i++) step(g, .05)
  assert.ok(condition())
}

function drawAggro(g, mob) {
  g.go(mob)
  g.go(g.player.pos)
}

function equipment(g) {
  drawAggro(g, g.goal)
  waitFor(g, () => g.life <= .4 * g.max)
  assert.ok(!g.over)
  const before = JSON.stringify(g.data), hp = g.life, initial = g.points.slice()
  for (let i = 0; i < 10; i++) {
    assert.ok(g.changeGear('mail'))
    assert.ok(g.applyStats([0, 0, g.budget, 0]))
    assert.ok(g.changeGear('vest'))
    assert.ok(g.applyStats(initial))
    result.trocas++
  }
  assert.equal(JSON.stringify(g.data), before)
  if (g.life > hp + 1e-6) {
    result.curaIndevida.push({avatar: g.avatar, hp, after: Number(g.life.toFixed(3))})
  }
}

function death(avatar, boss) {
  let g = newGame(avatar)
  if (boss) {
    for (let n = 0; n < 10000 && !g.data.zone; n++) {
      if (!g.target && !g.dest) g.go(g.goal)
      if (!g.cd[1] && g.mana > 35) g.use(1)
      if (g.life < g.max / 2) g.use(4)
      step(g, .05)
    }
    assert.equal(g.data.zone, 1)
  }
  const start = g.data.campaign.kills
  for (let n = 1; n <= 10; n++) {
    drawAggro(g, g.goal)
    waitFor(g, () => g.over)
    const lost = JSON.stringify(g.data)
    g.use(4)
    g.toggleHunt()
    step(g, .1)
    assert.equal(JSON.stringify(g.data), lost)
    assert.equal(g.data.diary.total[avatar].defeats, n)
    if (n % 2 || boss) g = resume(g)
    else g.load()
    assert.equal(g.data.defeats, n % 10)
    assert.equal(g.encounter.stage, Number(n === 10))
    assert.equal(g.data.campaign.kills, start)
    assert.equal(g.data.campaign.bosses, 0)
    result.derrotas++
  }
}

function effects(avatar) {
  for (const [type, key] of [[4, 'poison'], [5, 'slow']]) {
    const g = newGame(avatar)
    drawAggro(g, g.enemies.find(m => m.type === type))
    waitFor(g, () => g.dots[key] > 0)
    if (g.data.hero === 3) {
      g.use(2)
      assert.equal(g.dots[key], 0)
    }
    const restored = resume(g)
    assert.equal(restored.dots[key], 0)
    result.efeitos++
  }
  for (const frames of rates) {
    for (let i = 0; i < 8; i++) {
      const g = newGame(avatar)
      const dir = new Vector2(Math.sin(i * Math.PI / 4), Math.cos(i * Math.PI / 4))
      const pos = g.player.pos.clone()
      g.toggleHunt()
      g.use(3, dir)
      assert.equal(g.mana, g.data.hero === 2 ? g.maxMana : g.maxMana - 8)
      for (let n = 0; n < 20 && g.dash; n++) step(g, frames[n % frames.length], dir)
      near(g.player.pos.distanceTo(pos), 1090 * .19)
      assert.ok(!g.target && !g.hunting && g.inv > 0)
      result.esquivas++
    }
  }
}

const original = Math.random
try {
  Math.random = () => .99
  for (const avatar of tribes.keys()) {
    for (const rate of rates.keys()) {
      for (let waves = 1; waves <= maxWaves; waves++) {
        const g = cycle(avatar, waves, rate)
        if (waves === 1 && rate === 1) equipment(g)
      }
    }
    effects(avatar)
    death(avatar, false)
    death(avatar, true)
  }
  console.log(JSON.stringify(result))
  assert.equal(result.excessoXP.length, 0, 'Há XP suficiente para um nível adicional')
  assert.equal(result.curaIndevida.length, 0, 'Trocas reversíveis aumentaram a vida')
} finally {
  Math.random = original
}
