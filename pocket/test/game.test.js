import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector2 } from '@rpgjs/common'
import { Game, heroes, project, floor, direction, inBounds, anchor } from '../src/game.js'
import { jobs, tribes, abilities } from '../src/jobs.js'
import { newCampaign, record, regions } from '../src/campaign.js'

const dt = 1 / 60

function session(save = {}) {
  const events = []
  const game = new Game(save, (type, ...args) => events.push({type, args}))
  return {game, count: type => events.filter(event => event.type === type).length}
}

function advance(game, seconds, direction) {
  for (let i = 0; i < Math.ceil(seconds / dt); i++) game.step(dt, direction)
}

test('a projeção isométrica preserva os pontos do piso nos dois sentidos', () => {
  for (const [x, y] of [[0, 0], [768, 520], [1499.7, 251.6], [500, 901]]) {
    const [u, v] = project(floor(x, y))
    assert.ok(Math.hypot(u - x, v - y) < 1e-7)
  }
  for (const pos of Object.values(anchor)) {
    assert.ok(floor(...project(pos)).distanceTo(pos) < 1e-7)
  }
  const limit = inBounds(floor(0, 540), 0)
  assert.ok(inBounds(limit, 0).distanceTo(limit) < .01)
})

test('as oito direções seguem a ordem das animações S, SE, E, NE, N, NO, O, SO', () => {
  const vectors = [[1,1], [1,0], [1,-1], [0,-1], [-1,-1], [-1,0], [-1,1], [0,1]]
  const game = new Game({dead: [0, 1, 2, 3, 4]})
  for (const [index, [x, y]] of vectors.entries()) {
    const v = new Vector2(x, y).normalize()
    assert.equal(direction(v), index)
    game.step(dt, v)
    assert.equal(game.player.dir, index)
  }
})

test('movimento para um ponto, interrupção do ataque e limites das duas arenas', () => {
  for (const zone of [0, 1]) {
    const game = new Game({zone})
    const goal = floor(710, 505)
    game.go(goal)
    advance(game, 1)
    assert.ok(game.player.pos.distanceTo(goal) <= 5)
    assert.equal(game.dest, null)
    game.use(0)
    assert.ok(game.target)
    const left = new Vector2(-1, 1).normalize()
    const before = project(game.player.pos)[0]
    advance(game, .1, left)
    assert.equal(game.target, null)
    assert.ok(project(game.player.pos)[0] < before)
    advance(game, 4, left)
    const here = game.player.pos
    assert.ok(inBounds(here, zone).distanceTo(here) < .01)
    assert.ok(project(here)[0] > 0)
  }
})

test('portal e baú exigem vitória na área correspondente', () => {
  const {game, count} = session()
  game.go('gate')
  advance(game, 4)
  assert.equal(game.data.zone, 0)
  assert.equal(count('enter'), 0)
  assert.equal(game.dest, null)
  game.next()
  assert.equal(game.data.round, 0)
  const temple = new Game({zone: 1})
  const original = structuredClone(temple.data)
  temple.interact('chest')
  assert.deepEqual(temple.data, original)
})

test('compras válidas aplicam bônus uma única vez e persistem ao recarregar', () => {
  const {game, count} = session({gold: 100})
  const {max, atk, life} = game
  const savesBefore = count('save')
  const price = game.price('boost')
  assert.equal(game.buy('boost'), true)
  assert.equal(game.data.gold, 100 - price)
  assert.ok(game.atk > atk)
  assert.ok(game.price('boost') > price)
  assert.equal(game.buy('ward'), true)
  assert.ok(game.max > max)
  assert.equal(game.life - life, game.max - max)
  const potions = game.data.potions
  assert.equal(game.buy('potions'), true)
  assert.equal(game.data.potions, potions + 1)
  const save = structuredClone(game.data)
  assert.equal(game.buy('boost'), false)
  assert.equal(game.buy('ouro'), false)
  assert.deepEqual(game.data, save)
  assert.equal(count('save') - savesBefore, 3)
  const resumed = new Game(JSON.parse(JSON.stringify(save)))
  assert.equal(resumed.atk, game.atk)
  assert.equal(resumed.max, game.max)
  assert.deepEqual(resumed.data, save)
})

test('poção respeita o estoque, a vida máxima e a recarga sem consumir energia', () => {
  const game = new Game({potions: 2})
  game.use(4)
  assert.equal(game.data.potions, 2)
  assert.equal(game.cd[4], 0)
  game.hurt(game.max - 1)
  game.use(4)
  assert.ok(game.life > 1 && game.life <= game.max)
  assert.equal(game.data.potions, 1)
  assert.equal(game.mana, 100)
  const life = game.life
  game.use(4)
  assert.equal(game.life, life)
  assert.equal(game.data.potions, 1)
  advance(game, game.cd[4] + .1)
  game.use(4)
  assert.equal(game.life, game.max)
  assert.equal(game.data.potions, 0)
  advance(game, game.cd[4] + .1)
  game.hurt(20)
  game.use(4)
  assert.equal(game.life, game.max - 20)
  assert.equal(game.cd[4], 0)
})

test('dano de área exige alcance e energia, aplica recarga e não duplica golpes', () => {
  const {game, count} = session()
  const ability = game.bar.slots[1]
  const start = game.player.pos
  game.player.pos = floor(1230, 350)
  game.use(1)
  assert.equal(count('hit'), 0)
  assert.equal(game.mana, 100)
  assert.equal(game.cd[1], 0)
  game.player.pos = start
  game.mana = ability.cost - 1
  game.use(1)
  assert.equal(count('hit'), 0)
  game.mana = 100
  game.use(1)
  const hits = count('hit')
  assert.ok(hits >= 2)
  assert.equal(game.mana, 100 - ability.cost)
  assert.equal(game.cd[1], ability.cd)
  game.use(1)
  assert.equal(count('hit'), hits)
  advance(game, ability.cd + .1)
  assert.equal(game.cd[1], 0)
  assert.ok(game.mana > 100 - ability.cost && game.mana <= 100)
})

test('evoluir com dano de área restaura a vida e a energia depois do custo', () => {
  const g = new Game({xp: 100})
  g.mana = 40
  g.hurt(60)
  g.closest().hp = 1
  g.use(1)
  assert.equal(g.data.lvl, 2)
  assert.equal(g.life, g.max)
  assert.equal(g.mana, 100)
})

test('a esquiva permite escapar da marca do chefe e a invulnerabilidade termina', () => {
  const {game, count} = session({zone: 1, hero: 1})
  const boss = game.enemies[0]
  boss.awake = true
  boss.special = 0
  game.step(dt)
  assert.equal(count('alarm'), 1)
  const {center, r} = game.warning
  game.use(3)
  game.hurt(15)
  assert.equal(game.life, game.max)
  advance(game, .5)
  assert.ok(game.player.pos.distanceTo(center) >= r)
  assert.equal(game.inv, 0)
  advance(game, 1)
  assert.equal(game.warning, null)
  assert.equal(count('smash'), 1)
  assert.equal(game.life, game.max)
  game.hurt(15)
  assert.equal(game.life, game.max - 15)
})

test('quatro classes iniciais têm 12 habilidades, fora o ataque básico e a poção', () => {
  const skills = heroes.flatMap(h => h.skills.slice(1, 4))
  assert.deepEqual(heroes.map(h => h.job.name), ['Guarda Solar', 'Olho de Jade', 'Voz da Lua', 'Punho de Lótus'])
  assert.equal(new Set(skills.map(skill => skill.id)).size, 12)
  assert.equal(new Set(skills.map(skill => skill.name)).size, 12)
  for (const [hero, spec] of heroes.entries()) {
    assert.equal(spec.skills.length, 5)
    assert.equal(spec.skills[0].basic, true)
    assert.ok(spec.skills.slice(1, 4).every(action => !action.basic && action.cost > 0))
    assert.equal(spec.skills[4].id, 'potion')
    assert.deepEqual(abilities[hero].map(a => a.name), spec.skills.slice(0, 4).map(a => a.name))
    for (const alt of [false, true]) {
      const game = new Game({hero, alt})
      assert.equal(game.avatar, hero + (alt ? 4 : 0))
      assert.deepEqual(game.bar.slots.filter(Boolean), spec.skills)
    }
  }
})

test('as oito tribos podem escolher a segunda profissão de forma independente no nível 3', () => {
  const rookie = new Game({lvl: 2})
  assert.equal(rookie.specialize(0), false)
  assert.equal(rookie.job, undefined)
  assert.deepEqual(tribes.map(([name]) => name), ['Brasa', 'Junco', 'Luar', 'Sino', 'Ocre', 'Bruma', 'Estrela', 'Orvalho'])
  assert.deepEqual(jobs.map(pair => pair.map(j => j.name)), [
    ['Lâmina da Aurora', 'Muralha de Âmbar'], ['Flecha do Zênite', 'Passo da Névoa'],
    ['Arauto do Eclipse', 'Oráculo da Maré'], ['Trovão do Vale', 'Alma da Nascente']
  ])
  const choices = new Set()
  for (const avatar of tribes.keys()) {
    const hero = avatar % 4, alt = avatar >= 4
    for (const branch of [0, 1]) {
      const {game, count} = session({hero, alt, lvl: 3})
      const ids = game.bar.slots.filter(Boolean).map(s => s.id)
      const before = count('save')
      assert.equal(game.specialize(2), false)
      assert.equal(game.specialize(branch), true)
      assert.equal(game.specialize(1 - branch), false)
      assert.equal(count('save'), before + 1)
      assert.equal(game.data.jobs[avatar], branch)
      assert.equal(game.job.name, jobs[hero][branch].name)
      choices.add(game.job.key)
      const resumed = new Game(JSON.parse(JSON.stringify(game.data)))
      assert.equal(resumed.avatar, avatar)
      assert.equal(resumed.job.key, game.job.key)
      assert.deepEqual(resumed.bar.slots.filter(Boolean).map(s => s.id), ids)
      const other = new Game({...structuredClone(game.data), alt: !alt})
      assert.equal(other.job, undefined)
      assert.equal(other.specialize(1 - branch), true)
      assert.equal(other.data.jobs[avatar], branch)
      assert.equal(other.data.jobs[other.avatar], 1 - branch)
    }
  }
  assert.equal(choices.size, 8)
})

test('defesa, barreira e cura são distintas e respeitam a recarga', () => {
  const tank = new Game({hero: 0})
  tank.use(2)
  tank.hurt(20)
  assert.ok(tank.life > tank.max - 20 && tank.life < tank.max)
  const archer = new Game({hero: 1})
  archer.use(2)
  const shield = archer.shield
  archer.hurt(20)
  assert.equal(archer.life, archer.max)
  assert.equal(archer.shield, shield - 20)
  archer.use(2)
  assert.equal(archer.shield, shield - 20)
  const caster = new Game({hero: 2})
  caster.hurt(100)
  caster.use(2)
  const restored = caster.life
  assert.ok(restored > caster.max - 100 && restored <= caster.max)
  caster.use(2)
  assert.equal(caster.life, restored)
  for (const game of [tank, archer, caster]) {
    assert.ok(game.cd[2] > 0)
    assert.equal(game.mana, 100 - game.hero.skills[2].cost)
  }
})

function duel(hero, key) {
  const hits = []
  const game = new Game({zone: 1, lvl: 3, hero}, (type, pos, amount) => {
    if (type === 'hit') hits.push(amount)
  })
  if (key) assert.equal(game.specialize(jobs[hero].findIndex(j => j.key === key)), true)
  const boss = game.enemies[0]
  game.player.pos = boss.pos.add(new Vector2(-100, 0))
  // O alvo de treino só revida depois da janela de medição.
  boss.cd = 5
  return {game, hits, boss}
}

test('Lâmina da Aurora reforça o ataque de Avir e Muralha de Âmbar reduz o dano recebido', () => {
  const base = duel(0)
  const solar = duel(0, 'sun')
  for (const {game} of [base, solar]) {
    game.use(0)
    advance(game, .35)
  }
  assert.equal(base.hits.length, 1)
  assert.equal(solar.hits[0], Math.ceil(base.hits[0] * 1.3))
  const {game} = duel(0, 'bastion')
  game.hurt(100)
  assert.equal(game.life, game.max - 73)
})

test('Flecha do Zênite dobra o terceiro disparo de Mira e Passo da Névoa troca alcance por velocidade e defesa', () => {
  const {game, hits, boss} = duel(1, 'aim')
  game.use(0)
  advance(game, 1.45)
  assert.equal(hits.length, 3)
  assert.equal(hits[1], hits[0])
  assert.equal(hits[2], 2 * hits[0])
  game.use(1)
  assert.equal(boss.slow, 2.8)
  const mist = duel(1, 'mist').game
  assert.ok(mist.range < game.range)
  mist.use(0)
  mist.step(dt)
  assert.equal(mist.cd[0], mist.hero.skills[0].cd / 1.6)
  mist.use(2)
  assert.equal(mist.shield, 68)
  mist.hurt(70)
  assert.equal(mist.shield, 0)
  assert.equal(mist.life, mist.max - 2)
})

test('Arauto do Eclipse amplia o dano de Iri e Oráculo da Maré cura e cria uma barreira', () => {
  const base = duel(2)
  const storm = duel(2, 'storm')
  base.game.use(1)
  storm.game.use(1)
  assert.equal(base.hits.length, 1)
  assert.equal(storm.hits[0], Math.round(base.hits[0] * 1.45))
  const {game} = duel(2, 'bloom')
  game.hurt(100)
  game.use(0)
  advance(game, .35)
  assert.equal(game.life, game.max - 96)
  game.use(2)
  assert.equal(game.shield, 38)
  assert.ok(game.life > game.max - 96)
})

test('Trovão do Vale reforça os golpes pares e Alma da Nascente melhora a cura de Ravi', () => {
  const {game, hits} = duel(3, 'fists')
  game.use(0)
  advance(game, 1.05)
  assert.equal(hits.length, 2)
  assert.equal(hits[1], Math.round(hits[0] * 1.7))
  const healer = duel(3, 'sage').game
  const normal = duel(3).game
  for (const g of [healer, normal]) {
    g.hurt(g.max - 1)
    g.use(2)
  }
  assert.equal(healer.life, 1 + Math.round(healer.max * .5))
  assert.equal(normal.life, 1 + Math.round(normal.max * .3))
  assert.equal(healer.shield, 28)
  assert.equal(normal.shield, 0)
})

test('as quatro esquivas recebem efeitos diferentes sem ultrapassar a energia máxima', () => {
  const games = heroes.map((_, hero) => new Game({hero}))
  for (const g of games) {
    g.mana = 50
    g.use(3)
    assert.ok(g.inv > 0 && g.dash > 0)
  }
  assert.equal(games[0].guard, 1.6)
  assert.equal(games[1].haste, 2)
  assert.equal(games[2].mana, 50 + 20 - games[2].hero.skills[3].cost)
  assert.equal(games[3].antidote, 3)
  const full = new Game({hero: 2})
  full.use(3)
  assert.equal(full.mana, 100)
})

test('a marca do chefe castiga quem permanece dentro da área', () => {
  const {game, count} = session({zone: 1})
  const boss = game.enemies[0]
  boss.awake = true
  boss.special = 0
  game.step(dt)
  advance(game, game.warning.t + .05)
  assert.equal(count('smash'), 1)
  assert.ok(game.life < game.max)
})

test('a derrota congela o combate e o retorno preserva o progresso da área', () => {
  const {game, count} = session()
  const first = game.enemies[0]
  game.hit(first, first.hp)
  const save = structuredClone(game.data)
  game.go(game.goal)
  const savesBefore = count('save')
  game.hurt(game.max + 100)
  save.defeats++
  for (const rows of [save.diary.cycle, save.diary.total]) {
    rows[game.avatar].damage += game.max
    rows[game.avatar].defeats++
  }
  assert.equal(count('save'), savesBefore + 1)
  assert.equal(game.life, 0)
  assert.equal(game.over, true)
  assert.equal(count('lost'), 1)
  assert.equal(game.target, null)
  const pos = game.player.pos.clone()
  game.use(4)
  game.hurt(10)
  advance(game, 2, new Vector2(1, 0))
  assert.equal(game.player.pos.distanceTo(pos), 0)
  assert.equal(count('lost'), 1)
  assert.deepEqual(game.data, save)
  game.load()
  assert.equal(game.over, false)
  assert.equal(game.life, game.max)
  assert.equal(game.mana, 100)
  assert.deepEqual(game.data, save)
  assert.ok(!game.enemies.some(e => e.id === first.id))
  assert.equal(game.enemies.length, 4)
})

test('o chefe concede ouro e poção garantida, sem repetir o saque', () => {
  const {game, count} = session({zone: 1})
  const boss = game.enemies[0]
  const {gold, potions} = game.data
  game.hit(boss, boss.hp)
  game.hit(boss, 999)
  assert.equal(game.data.gold, gold + boss.coins)
  assert.equal(game.data.potions, potions + 1)
  assert.equal(count('loot'), 1)
  assert.equal(count('extra'), 1)
  assert.equal(game.goal, 'chest')
  const save = structuredClone(game.data)
  const resumed = new Game(save)
  assert.equal(resumed.goal, 'chest')
  resumed.interact('chest')
  assert.equal(resumed.data.gold, gold + boss.coins + 85)
  assert.equal(resumed.data.potions, potions + 3)
  const afterChest = structuredClone(resumed.data)
  resumed.interact('chest')
  assert.deepEqual(resumed.data, afterChest)
})

test('rever o templo termina a queda sem alterar a jornada e o ciclo seguinte redefine a esquiva',()=>{
 const g=new Game({zone:1})
 g.player.facing=-1
 g.hit(g.goal,g.goal.hp)
 g.step(.02)
 g.interact('chest')
 const saved=structuredClone(g.data)
 assert.ok(g.fallen.length)
 for(let i=0;i<180;i++)g.step(1/60)
 assert.deepEqual(g.data,saved)
 assert.equal(g.fallen.length,0)
 g.next()
 assert.equal(g.player.facing,1)
 const x=g.player.pos.x-g.player.pos.y
 g.use(3)
 g.step(.05)
 assert.ok(g.player.pos.x-g.player.pos.y>x)
})

test('a reserva só limita saques gratuitos, inclusive depois da recarga',()=>{
  for(const stock of [8,10,11,12,40]){
    const g=new Game({zone:1,potions:stock})
    g.hit(g.goal,g.goal.hp)
    const afterBoss=stock<12?stock+1:stock
    assert.equal(g.data.potions,afterBoss)
    g.interact('chest')
    const expected=Math.max(0,Math.min(2,12-afterBoss))
    assert.equal(g.data.chestPotions,expected)
    const resumed=new Game(structuredClone(g.data))
    resumed.interact('chest')
    assert.equal(resumed.data.potions,afterBoss+expected)
    assert.ok(resumed.buy('potions'))
    assert.equal(resumed.data.potions,afterBoss+expected+1)
  }
})

test('o relógio da campanha pausa em repouso e os combates ativos salvam o tempo', () => {
  const {game, count} = session({dead: [0, 1, 2, 3, 4]})
  const c = game.data.campaign
  advance(game, 2)
  assert.equal(c.seconds, 0)
  const before = count('save')
  game.use(2)
  assert.ok(game.guard > 0)
  advance(game, 6)
  assert.ok(Math.abs(c.seconds - 6) < 1e-6)
  assert.ok(count('save') > before)
  advance(game, 5)
  const paused = c.seconds
  advance(game, 2)
  assert.equal(c.seconds, paused)
  const loaded = new Game(JSON.parse(JSON.stringify(game.data)))
  assert.equal(loaded.data.campaign.seconds, paused)
  const duel = new Game({zone: 1})
  duel.go(duel.goal)
  advance(duel, .5)
  assert.equal(duel.data.campaign.seconds, .5)
})

test('o baú e o ciclo seguinte conservam o contrato iniciado ao vencer o segundo chefe', () => {
  const {game, count} = session()
  const c = game.data.campaign
  record(c, 3600)
  for (let run = 1; run <= 2; run++) {
    for (const mob of [...game.enemies]) game.hit(mob, mob.hp)
    assert.equal(c.kills, 5 * run)
    assert.deepEqual(c.loot, [2 * run, 2 * run, run])
    game.interact('gate')
    game.hit(game.goal, game.goal.hp)
    assert.equal(c.bosses, run)
    assert.equal(c.index, run - 1)
    const after = structuredClone(c)
    game.interact('chest')
    game.next()
    assert.deepEqual(game.data.campaign, after)
  }
  assert.equal(count('advance'), 1)
  assert.deepEqual(c.loot, [0, 0, 0])
  assert.equal(c.startKills, 10)
  assert.equal(c.startBosses, 2)
  assert.deepEqual(new Game(structuredClone(game.data)).data.campaign, c)
})

test('o padrão de chefe regional seleciona o líder da região ao abrir o portal', () => {
  for (const [i, region] of regions.entries()) {
    const campaign = {...newCampaign(), index: i * 6}
    const g = new Game({campaign, dead: [0, 1, 2, 3, 4]})
    g.interact('gate')
    assert.equal(g.region, i)
    assert.equal(g.enemies.length, 1)
    assert.equal(g.goal.name, region.boss)
  }
})

// Simula somente comandos disponíveis ao jogador. Não modifica a vida ou posição de inimigos.
function playRun(game) {
  for (let i = 0; i < 60 * 90 && !game.over && !game.data.won; i++) {
    if (game.data.lvl >= 3 && !game.job) game.specialize(Number(game.data.alt))
    if (!game.target && !game.dest && !game.dash) game.go(game.goal)
    if (game.warning?.t < .32 && !game.cd[3]) game.use(3)
    if (game.life < game.max * .55 && !game.cd[4]) game.use(4)
    if (game.life < game.max * .5 && !game.cd[2]) game.use(2)
    if (!game.cd[1] && game.mana > 35) game.use(1)
    game.step(dt)
  }
}

for (const [avatar, [tribe, name]] of tribes.entries()) {
  const hero = avatar % 4, alt = avatar >= 4
  test(name + ' (' + tribe + ') vence as duas arenas e entra em um ciclo mais forte', () => {
    const {game, count} = session({hero, alt})
    const initial = game.enemies.map(m => m.max)
    playRun(game)
    assert.equal(game.over, false)
    assert.equal(game.data.won, true)
    assert.equal(count('enter'), 1)
    assert.equal(count('loot'), initial.length + 1)
    assert.equal(count('win'), 1)
    assert.ok(game.data.lvl >= 3)
    assert.equal(game.goal, 'again')
    assert.equal(game.buy('boost'), true)
    const {gold, potions, lvl, xp, boost} = game.data
    game.next()
    assert.equal(game.data.round, 1)
    assert.equal(game.avatar, avatar)
    assert.equal(game.job.name, jobs[hero][Number(alt)].name)
    assert.equal(game.data.zone, 0)
    assert.equal(game.data.won, false)
    assert.deepEqual(game.data.dead, [])
    assert.equal(game.enemies.length, initial.length)
    assert.ok(game.enemies.every((m, i) => m.max > initial[i] && m.hp === m.max))
    for (const [key, value] of Object.entries({gold, potions, lvl, xp, boost, hero})) {
      assert.equal(game.data[key], value, key)
    }
  })
}

test('as oito profissões ainda vencem no Templo da Lua após 5.000 ciclos de caça', t => {
  // Amostra de um salvamento avançado. O nível decorre do XP dos seis inimigos por ciclo.
  t.mock.method(Math, 'random', () => .99)
  const round = 5000
  const roster = [...new Game().enemies, ...new Game({zone: 1}).enemies]
  const progress = new Game({xp: roster.reduce((sum, m) => sum + m.xp, 0) * round})
  while (progress.data.xp >= progress.need) {
    progress.data.xp -= progress.need
    progress.data.lvl++
  }
  const {lvl, xp} = progress.data
  for (const avatar of tribes.keys()) {
    const hero = avatar % 4, alt = avatar >= 4
    const campaign = {...newCampaign(), index: 29, seconds: 29 * 3600}
    const g = new Game({hero, alt, round, lvl, xp, campaign, potions: 5})
    playRun(g)
    assert.equal(g.data.won, true, jobs[hero][Number(alt)].name)
    assert.equal(g.data.campaign.bosses, 1)
    assert.equal(g.data.campaign.kills, 5)
  }
})
