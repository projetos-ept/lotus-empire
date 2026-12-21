import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector2 } from '@rpgjs/common'
import { Game, heroes } from '../src/game.js'

const right = new Vector2(1, -1).normalize()
const effects = ['poison', 'slow', 'root']

// Sem inimigos ativos é possível medir o efeito isolado, mesmo sem chegar ao chefe.
function training(hero = 0) {
  return new Game({hero, dead: [0, 1, 2, 3, 4]})
}

function simulate(game, seconds, direction) {
  const start = game.player.pos.clone()
  for (let i = 0; i < Math.ceil(seconds * 60); i++) game.step(1 / 60, direction)
  return game.player.pos.distanceTo(start)
}

test('veneno causa dano ao longo do tempo e cessa ao expirar', () => {
  const g = training()
  g.status('poison')
  const duration = g.dots.poison
  assert.ok(duration > 0)
  const life = g.life
  simulate(g, duration + .05)
  assert.equal(g.dots.poison, 0)
  assert.equal(g.life, life - 12)
  const after = g.life
  simulate(g, 2)
  assert.equal(g.life, after)
})

test('lentidão reduz a distância por segundo e a velocidade volta ao normal', () => {
  const g = training()
  const normal = simulate(training(), .2, right)
  g.status('slow')
  const elapsed = simulate(g, .2, right)
  assert.ok(g.dots.slow > 0)
  assert.ok(elapsed > 0 && elapsed < normal)
  simulate(g, g.dots.slow + .05)
  assert.equal(g.dots.slow, 0)
  assert.ok(Math.abs(simulate(g, .2, right) - normal) < 1e-6)
})

test('imobilização bloqueia tanto o destino no piso quanto o comando direcional até expirar', () => {
  const g = training()
  g.status('root')
  assert.ok(g.dots.root > 0)
  g.go(g.player.pos.add(right.mul(120)))
  assert.equal(simulate(g, .1), 0)
  assert.equal(simulate(g, .1, right), 0)
  g.cancel()
  simulate(g, g.dots.root + .05)
  assert.equal(g.dots.root, 0)
  assert.ok(simulate(g, .1, right) > 0)
})

test('a esquiva de cada classe rompe a imobilização e move o herói', () => {
  for (const hero of heroes.keys()) {
    const g = training(hero)
    g.status('root')
    assert.ok(g.dots.root > 0)
    g.use(3, right)
    assert.equal(g.dots.root, 0)
    assert.ok(simulate(g, .1) > 0)
  }
})

test('sem energia ou em recarga, a tentativa de esquiva não desfaz a imobilização', () => {
  const g = training()
  g.status('root')
  g.mana = g.bar.slots[3].cost - 1
  g.use(3, right)
  assert.ok(g.dots.root > 0)
  assert.equal(g.dash, 0)
  assert.equal(g.cd[3], 0)
  g.mana = 100
  g.use(3, right)
  simulate(g, .5)
  assert.equal(g.inv, 0)
  assert.ok(g.cd[3] > 0)
  g.status('root')
  g.use(3, right)
  assert.ok(g.dots.root > 0)
  assert.equal(g.dash, 0)
})

test('a distância de esquiva permanece constante mesmo com quadros lentos ou irregulares', () => {
  const rates = [[1 / 60], [1 / 120], [1 / 144], [.12], [.075, .043, .012]]
  for (const times of rates) {
    const g = training()
    const origin = g.player.pos.clone()
    g.use(3, right)
    const duration = g.dash
    let elapsed = 0
    for (let i = 0; i < 100 && g.dash > 0; i++) {
      const dt = times[i % times.length]
      g.step(dt)
      elapsed += dt
      assert.ok(Math.abs(g.dash - Math.max(0, duration - elapsed)) < 1e-6)
    }
    assert.equal(g.dash, 0)
    const distance = g.player.pos.distanceTo(origin)
    assert.ok(Math.abs(distance - 1090 * duration) < 1e-6, 'Distância da esquiva ' + distance)
  }
})

test('empurrar a borda sem sair do lugar não acumula tempo de campanha', () => {
  const g = training()
  simulate(g, 12, right)
  const before = g.data.campaign.seconds
  assert.ok(before > 0)
  assert.ok(simulate(g, 60, right) < 1e-6)
  assert.equal(g.data.campaign.seconds, before)
})

test('um clique no chão conta apenas o percurso até o destino', () => {
  const g = training()
  g.go(g.player.pos.clone())
  simulate(g, 1)
  assert.equal(g.data.campaign.seconds, 0)
  g.go(g.player.pos.add(right.mul(120)))
  const distance = simulate(g, 1)
  const elapsed = g.data.campaign.seconds
  assert.ok(distance >= 115 && distance <= 121)
  assert.ok(Math.abs(elapsed * 278 - distance) <= 5)
  assert.equal(g.dest, null)
  simulate(g, 3)
  assert.equal(g.data.campaign.seconds, elapsed)
})

test('tentativas sem alvo, sem energia ou com vida cheia não alimentam o relógio da campanha', () => {
  const g = training()
  for (let i = 0; i < 10; i++) {
    g.use(1)
    g.use(4)
    g.mana = 0
    g.use(3)
    simulate(g, 6)
  }
  assert.equal(g.data.potions, 3)
  assert.equal(g.data.campaign.seconds, 0)
})

test('Purificação remove os três efeitos e Salto do vento protege por três segundos', () => {
  const g = training(3)
  for (const key of effects) g.status(key)
  assert.ok(effects.every(key => g.dots[key] > 0))
  g.use(2)
  assert.ok(effects.every(key => g.dots[key] === 0))
  g.use(3, right)
  simulate(g, 1)
  assert.equal(g.inv, 0)
  for (const key of effects) g.status(key)
  assert.ok(effects.every(key => g.dots[key] === 0))
  simulate(g, 2.05)
  assert.equal(g.antidote, 0)
  g.status('poison')
  assert.ok(g.dots.poison > 0)
})

test('Roda de fogo impede um inimigo próximo de atacar até o fim do atordoamento', () => {
  const g = new Game({hero: 3})
  const target = g.closest()
  g.player.pos = target.pos.add(right.mul(60))
  target.cd = 0
  g.use(1)
  assert.equal(target.stun, 1.2)
  simulate(g, 1)
  assert.ok(target.stun > 0)
  assert.equal(g.life, g.max)
  simulate(g, .3)
  assert.equal(target.stun, 0)
  assert.ok(g.life < g.max)
})

test('a área seguinte não herda efeitos nem as poses de derrota das feras', () => {
  const g = new Game()
  for (const enemy of [...g.enemies]) g.hit(enemy, enemy.hp)
  assert.equal(g.fallen.length, 5)
  for (const key of effects) g.status(key)
  g.interact('gate')
  assert.equal(g.data.zone, 1)
  assert.equal(g.fallen.length, 0)
  assert.equal(g.pool.length, 0)
  assert.ok(effects.every(key => g.dots[key] === 0))
})

// Atrasar o ataque corpo a corpo permite medir apenas o impacto do projétil.
function ambush(zone, id, casts = 0) {
  const g = new Game({zone, dead: zone ? [] : [0, 1, 2, 3, 4].filter(n => n !== id)})
  const enemy = g.enemies[0]
  Object.assign(enemy, {cd: 5, projectile: 0, awake: true, casts})
  g.step(1 / 60)
  assert.equal(g.pool.length, 1)
  const shot = g.pool[0]
  assert.ok(shot.life > 0)
  assert.equal(shot.to.distanceTo(g.player.pos), 0)
  assert.equal(g.life, g.max)
  return {g, enemy, shot}
}

test('a naja envenena, o tigre desacelera e o Vigia alterna os três efeitos', () => {
  for (const [zone, id, casts, effect] of [
    [0, 1, 0, 'poison'], [0, 3, 0, 'slow'],
    [1, 0, 0, 'root'], [1, 0, 1, 'slow'], [1, 0, 2, 'poison'], [1, 0, 3, 'root']
  ]) {
    const {g, shot} = ambush(zone, id, casts)
    assert.equal(shot.type, effect)
    simulate(g, shot.life + .05)
    assert.equal(g.pool.length, 0)
    assert.equal(g.life, g.max - shot.damage)
    assert.deepEqual(effects.filter(key => g.dots[key] > 0), [effect])
  }
})

test('sair da área visada evita o dano e o efeito do disparo', () => {
  const {g, shot} = ambush(0, 1)
  const aim = shot.to.clone()
  assert.ok(simulate(g, shot.life + .05, right) > 79)
  assert.equal(shot.to.distanceTo(aim), 0)
  assert.equal(g.pool.length, 0)
  assert.equal(g.life, g.max)
  assert.equal(g.dots.poison, 0)
})

test('derrubar o último inimigo cancela projéteis e efeitos em curso', () => {
  const {g, enemy, shot} = ambush(1, 0)
  for (const key of effects) g.status(key)
  g.hit(enemy, enemy.hp)
  assert.equal(g.pool.length, 0)
  assert.equal(g.fallen.length, 1)
  assert.ok(effects.every(key => g.dots[key] === 0))
  simulate(g, shot.life + 1)
  assert.equal(g.fallen.length, 0)
  assert.equal(g.life, g.max)
})

test('o veneno pode encerrar o combate e a retomada descarta efeitos e projéteis pendentes', () => {
  const g = training()
  g.hurt(g.life - 2)
  g.status('poison')
  simulate(g, 1.1)
  assert.equal(g.over, true)
  assert.equal(g.life, 0)
  g.load()
  assert.equal(g.over, false)
  assert.equal(g.dots.poison, 0)
  assert.equal(g.life, g.max)
  const {g: temple} = ambush(1, 0)
  temple.hurt(temple.max)
  temple.load()
  assert.equal(temple.pool.length, 0)
  assert.equal(temple.data.zone, 1)
  assert.equal(temple.over, false)
})
