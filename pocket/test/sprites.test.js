import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { createView, loadArt } from '../src/render.js'
import { avir } from '../src/avir.js'
import { directional } from '../src/directional.js'
import { frames } from '../src/frames.js'

// Registra os recortes das chamadas reais de drawImage. A cobertura do alfa
// dos PNGs é verificada à parte, com node tools/check-sprites.mjs.
test('Oito heróis, oito direções, trajes por nível e troca de folhas durante a decodificação', async t => {
  const requests = []
  const stubs = {
    Image: class {
      set src(value) { this.url=value; this.naturalWidth=1536; queueMicrotask(()=>this.onload?.()) }
      get src() { return this.url }
      decode() {
        const id = this.src.slice(2, -4)
        if (!directional[id]) return Promise.resolve()
        const task = Promise.withResolvers()
        requests.push({ id, image: this, ...task })
        return task.promise
      }
      removeAttribute(name) { if(name==='src')delete this.url }
    },
    document: { baseURI:'file:///lotus/index.html', documentElement: { style: { setProperty() {} } } },
    window: { addEventListener() {} },
    innerWidth: 1360, innerHeight: 820, devicePixelRatio: 1
  }
  t.after(() => { for (const key of Object.keys(stubs)) delete globalThis[key] })
  Object.assign(globalThis, stubs)
  await loadArt()
  assert.equal(requests.length, 0)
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
  let time = 0
  function draw(dt = 0) {
    draws.length = 0
    time += dt
    view.draw(dt)
  }
  function verify(sheet, rect, dt) {
    draw(dt)
    assert.deepEqual(draws, [['./' + sheet + '.png', rect]])
  }
  const ids = ['avir', 'mira', 'iri', 'ravi', 'tara', 'dev', 'surya', 'maya']
  const p = game.player
  function select(i) {
    game.data.hero = i % 4
    game.data.alt = i >= 4
    game.data.lvl = 1
    p.dir = 4
    if (i < 2) return
    const before = requests.length
    verify('av' + i, frames['av' + i][0][0])
    assert.equal(requests.length, before + 1)
    assert.equal(requests.at(-1).id, ids[i])
    assert.equal(requests.filter(r => r.image.src).length, 1)
    return requests.at(-1)
  }
  for (const [i, id] of ids.entries()) {
    const request = select(i)
    if (request) {
      request.resolve()
      await request.promise
    }
    const rows = [avir, frames.mira][i] ?? directional[id]
    for (let dir = 0; dir < 8; dir++) {
      p.dir = dir
      if (dir === 1) verify('av' + i, frames['av' + i][0][0])
      else verify(id, rows[dir][0])
      p.walking = true
      // Leia o centro de cada intervalo, longe da fronteira de arredondamento.
      const start = Math.ceil(time * 3) / 3 + 1 / 24
      for (const [step, col] of [1, 2, 3, 2].entries()) {
        verify(id, rows[dir][col], start + step / 12 - time)
      }
      p.walking = false
      p.strike = .28
      verify(id, rows[dir][4])
      p.strike = .1
      verify(id, rows[dir][5])
      p.strike = 0
      p.flash = .12
      verify(id, rows[dir][6])
      p.flash = .05
      if (i === 1) verify('queda', frames.queda[0][0])
      else verify(id, rows[dir][6])
      game.over = true
      verify(id, rows[dir][7], .1)
      if (i === 1) verify('queda', frames.queda[0][3], .3)
      else verify(id, rows[dir][7], .3)
      game.over = false
      p.flash = 0
      if (game.data.hero === 0) {
        view.effect('cast', p.pos)
        p.dir = (dir + 4) % 8
        rotations.length = 0
        draw(.11)
        assert.ok(Math.abs(rotations.at(-1) - .5 - (2 - dir) * Math.PI / 4) < 1e-8)
        draw(.2)
      }
    }
    p.dir = 1
    for (let tier = 0; tier < 5; tier++) {
      game.data.lvl = tier + 1
      verify('av' + i, frames['av' + i][0][tier])
    }
  }
  assert.equal(requests.length, 6)
  // Iri → Ravi → Iri. Uma decodificação antiga não pode substituir a nova.
  const older = select(2), other = select(3), current = select(2)
  older.resolve()
  other.resolve()
  await Promise.all([older.promise, other.promise])
  verify('av2', frames.av2[0][0])
  current.resolve()
  await current.promise
  verify('iri', directional.iri[4][0])
  // Uma folha indisponível não interrompe o jogo nem repete o pedido a cada quadro.
  const warning = t.mock.method(console, 'warn', () => {})
  const failed = select(3)
  failed.reject(new Error('Falha de imagem simulada'))
  await assert.rejects(failed.promise, /Falha de imagem simulada/)
  assert.equal(warning.mock.callCount(), 1)
  verify('av3', frames.av3[0][0])
  p.strike = .1
  verify('av3', frames.av3[3][0])
  p.strike = 0
  assert.equal(requests.at(-1), failed)
  select(0)
  verify('avir', avir[4][0])
  assert.equal(requests.filter(r => r.image.src).length, 0)
})
