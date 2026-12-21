import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { createView, loadArt } from '../src/render.js'
import { avir } from '../src/avir.js'
import { frames } from '../src/frames.js'

// Registra só o recorte usado na chamada real de drawImage. A cobertura do alfa
// dos PNGs é verificada à parte, com node tools/check-sprites.mjs.
test('Avir usa as oito direções e sua própria queda, sem trocar as folhas dos outros heróis', async t => {
  const stubs = {
    Image: class { async decode() {} },
    document: { documentElement: { style: { setProperty() {} } } },
    window: { addEventListener() {} },
    innerWidth: 1360, innerHeight: 820, devicePixelRatio: 1
  }
  t.after(() => { for (const key of Object.keys(stubs)) delete globalThis[key] })
  Object.assign(globalThis, stubs)
  await loadArt()
  const game = new Game()
  game.enemies = []
  const draws = [], rotations = []
  const context = new Proxy({
    rotate(angle) { rotations.push(angle) },
    drawImage({ src }, ...args) {
      if (src !== './atores.png' && src !== './vale.png') draws.push([src, args.slice(0, 4)])
    },
    createRadialGradient() { return { addColorStop() {} } }
  }, { get: (target, key) => target[key] ?? (() => {}) })
  const view = createView({ getContext: () => context }, game)
  function verify(sheet, rect, dt = 0) {
    draws.length = 0
    view.draw(dt)
    assert.deepEqual(draws, [['./' + sheet + '.png', rect]])
  }
  for (let dir = 0; dir < 8; dir++) {
    const p = game.player
    p.dir = dir
    game.over = false
    p.flash = 0
    if (dir === 1) verify('av0', frames.av0[0][0])
    else verify('avir', avir[dir][0])
    p.walking = true
    const steps = new Set()
    for (let step = 0; step < 4; step++) {
      draws.length = 0
      view.draw(1 / 12)
      const [[sheet, rect]] = draws
      assert.equal(sheet, './avir.png')
      steps.add(avir[dir].findIndex(r => r.every((n, i) => n === rect[i])))
    }
    assert.deepEqual(steps, new Set([1, 2, 3]))
    p.walking = false
    p.strike = .28
    verify('avir', avir[dir][4])
    p.strike = .1
    verify('avir', avir[dir][5])
    p.strike = 0
    p.flash = .05
    verify('avir', avir[dir][6])
    game.over = true
    verify('avir', avir[dir][7], .4)
  }
  game.over = false
  game.player.dir = 1
  game.player.flash = 0
  for (let tier = 0; tier < 5; tier++) {
    game.data.lvl = tier + 1
    verify('av0', frames.av0[0][tier])
  }
  for (let dir = 0; dir < 8; dir++) {
    game.player.dir = dir
    view.effect('cast', game.player.pos)
    game.player.dir = (dir + 4) % 8
    rotations.length = 0
    view.draw(.11)
    assert.ok(Math.abs(rotations.at(-1) - .5 - (2 - dir) * Math.PI / 4) < 1e-8)
    view.draw(.2)
  }
  game.player.dir = 4
  game.data.hero = 1
  verify('mira', frames.mira[4][0])
  game.player.flash = .05
  verify('queda', frames.queda[0][0])
  game.data.alt = true
  game.data.hero = 0
  verify('av4', frames.av4[0][4])
})
