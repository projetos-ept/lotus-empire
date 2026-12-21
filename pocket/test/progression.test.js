import test from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
import {makeBackup, readBackup, readSlot} from '../src/storage.js'

test('parar a primeira caça após duas ondas concede dois níveis no chefe e conserva o saldo', () => {
  const g = new Game()
  g.toggleHunt()
  for (const m of [...g.enemies]) g.hit(m, m.hp)
  for (let i = 0; i < 30 && g.data.wave === 1; i++) g.step(.05)
  assert.equal(g.data.wave, 2)
  for (const m of [...g.enemies]) g.hit(m, m.hp)
  g.toggleHunt()
  g.interact('gate')
  assert.deepEqual([g.data.lvl, g.data.xp, g.need], [4, 180, 185])
  g.hurt(30)
  g.use(3)
  const levels = []
  let saved
  g.emit = (event, level, count) => {
    if (event === 'level') levels.push([level, count])
    if (event === 'save') saved = structuredClone(g.data)
  }
  g.hit(g.goal, g.goal.hp)
  assert.deepEqual(levels, [[6, 2]])
  assert.deepEqual([g.data.lvl, g.data.xp, g.need, g.budget], [6, 35, 235, 30])
  assert.equal(g.life, g.max)
  assert.equal(g.mana, g.maxMana)
  assert.equal(g.data.diary.total[0].bosses, 1)
  assert.deepEqual(saved, g.data)
  assert.deepEqual(readBackup(makeBackup(saved)), saved)
})

test('saldo excedente da 0.3.0 é corrigido uma vez no slot antigo e na cópia JSON', () => {
  const data = new Game({hero: 3, alt: true, lvl: 5, round: 1}).data
  data.xp = 245
  data.attributes[7] = [10, 5, 5, 5]
  data.jobs[7] = 1
  const expected = {...structuredClone(data), lvl: 6, xp: 35}
  const fromSlot = readSlot(JSON.stringify([{snapshot: JSON.stringify(data)}]))
  assert.deepEqual(fromSlot, expected)
  assert.deepEqual(readBackup(makeBackup(data)), expected)
  assert.deepEqual(new Game(fromSlot).data, expected)
  assert.equal(data.xp, 245)
})

test('o custo acumulado preserva cada ponto de XP nas bordas de nível e no maior saldo seguro', () => {
  for (const xp of [0, 109, 110, 111, 244, 245, 246, 834, 835, 836, Number.MAX_SAFE_INTEGER]) {
    const g = new Game({xp})
    const n = BigInt(g.data.lvl - 1)
    const cost = 85n * n + 25n * n * (n + 1n) / 2n
    assert.equal(cost + BigInt(g.data.xp), BigInt(xp))
    assert.ok(g.data.xp >= 0 && g.data.xp < g.need)
  }
})

test('alternar armadura, refino e Coração mantém a fração de vida sem cura gratuita', () => {
  const g = new Game({lvl: 4})
  const tiger = g.enemies.find(m => m.type === 5)
  g.hit(tiger, tiger.hp)
  g.hurt(g.max - 85)
  const fraction = g.life / g.max
  const unchanged = () => assert.ok(Math.abs(g.life / g.max - fraction) < 1e-10)
  for (let i = 0; i < 20; i++) {
    assert.ok(g.changeGear('mail'))
    unchanged()
    if (i === 10) {
      assert.ok(g.changeGear('mail', 0))
      unchanged()
    }
    assert.ok(g.applyStats([0, 0, g.budget, 0]))
    unchanged()
    assert.ok(g.changeGear('vest'))
    unchanged()
    assert.ok(g.applyStats([0, 0, 0, 0]))
    unchanged()
  }
  assert.ok(Math.abs(g.life - 85) < 1e-8)
  assert.equal(g.data.diary.total[0].healing, 0)
})
