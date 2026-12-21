import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { newCampaign, regions } from '../src/campaign.js'
import { stones } from '../src/forge.js'
import { towns, newTowns, unlocked, stock, buyTown, townQuest, takeQuest, townKill } from '../src/towns.js'

function journey(index = 0) {
  return new Game({gold: 1000, campaign: {...newCampaign(), index}}).data
}

// Os dois javalis, as duas najas, o tigre e o chefe são os encontros do jogo.
// Três ciclos cobrem até o último pedido da Cidadela de Chandri.
function hunt(s, r) {
  let completed = 0
  for (let round = 0; round < 3; round++) {
    for (const type of [3, 4, 3, 5, 4, 6]) {
      if (townKill(s, r, type)) completed++
    }
  }
  return completed
}

test('cinco cidades têm 15 moradores e abrem com a respectiva região da campanha', () => {
  assert.equal(towns.length, regions.length)
  assert.equal(new Set(towns.map(t => t.name)).size, 5)
  const people = towns.flatMap(t => [t.merchant, t.smith, t.master])
  assert.ok(people.every(name => name.length > 0))
  assert.equal(new Set(people).size, 15)
  for (let index = 0; index < 30; index++) {
    const s = journey(index)
    for (const r of towns.keys()) {
      const accessible = r <= Math.floor(index / 6)
      assert.equal(unlocked(s, r), accessible)
      assert.equal(stock(s, r).length, accessible ? 4 : 0)
      assert.equal(!!townQuest(s, r), accessible)
    }
  }
})

test('a loja só aceita produtos válidos, disponíveis na cidade e dentro do orçamento', () => {
  const s = journey()
  const snapshot = structuredClone(s)
  for (const r of [1, 4, 5, -1, .5, '0', null]) {
    assert.equal(unlocked(s, r), false)
    assert.equal(buyTown(s, r, 'potion'), false)
    assert.equal(takeQuest(s, r), false)
    assert.equal(townKill(s, r, 3), false)
  }
  for (const id of ['satchel', 'coffer', 'gem1', 'outro', null]) {
    assert.equal(buyTown(s, 0, id), false)
  }
  assert.deepEqual(s, snapshot)
  const potion = stock(s, 0).find(item => item.id === 'potion')
  s.gold = potion.price - 1
  assert.equal(buyTown(s, 0, potion.id), false)
  assert.equal(s.gold, potion.price - 1)
  assert.equal(s.potions, snapshot.potions)
  s.gold++
  assert.equal(buyTown(s, 0, potion.id), true)
  assert.equal(s.gold, 0)
  assert.equal(s.potions, snapshot.potions + 1)
})

test('cada ferreiro pode usar a pedra adquirida no mercado local', () => {
  for (const [r, gem] of stones.entries()) {
    const g = new Game(journey(6 * r))
    const s = g.data
    s.bag.gems.fill(0)
    const item = stock(s, r).find(it => it.id === gem.id)
    assert.equal(item.name, gem.name)
    assert.ok(item.description.includes('+' + gem.limit))
    assert.equal(buyTown(s, r, gem.id), true)
    assert.equal(s.bag.gems[r], 1)
    assert.equal(g.changeGear('w00', r), true)
    assert.equal(s.gold, 1000 - item.price - gem.price)
    assert.equal(s.bag.rank.w00, 1)
    assert.deepEqual(s.bag.gems, [0, 0, 0, 0, 0])
  }
})

test('o pedido só conta a espécie pedida depois do aceite, sem prêmio antecipado ou duplicado', () => {
  const s = journey()
  const idle = structuredClone(s)
  assert.equal(hunt(s, 0), 0)
  assert.deepEqual(s, idle)
  assert.equal(takeQuest(s, 0), true)
  const before = structuredClone(s)
  assert.equal(takeQuest(s, 0), false)
  for (const type of [0, 2, 4, 5, 6, 7, '3', NaN]) assert.equal(townKill(s, 0, type), false)
  assert.deepEqual(s, before)
  assert.equal(townKill(s, 0, 3), false)
  assert.equal(townQuest(s, 0).objective, 'Javalis 1/2')
  assert.equal(townKill(s, 0, 3), true)
  assert.equal(townKill(s, 0, 3), false)
  assert.equal(townQuest(s, 0).objective, 'Javalis 2/2')
  assert.equal(townQuest(s, 0).ready, true)
  assert.equal(s.gold, before.gold)
  assert.equal(takeQuest(s, 0), true)
  const after = structuredClone(s)
  assert.equal(after.gold, before.gold + 18)
  assert.equal(townQuest(s, 0).active, false)
  assert.equal(takeQuest(s, 0), true)
  assert.equal(takeQuest(s, 0), false)
  assert.equal(s.gold, after.gold)
  assert.deepEqual(s.bag, after.bag)
  assert.deepEqual(s.campaign, idle.campaign)
})

test('as 15 missões se repetem, pagam ouro e pedras e liberam duas ofertas por cidade', () => {
  const names = new Set()
  const specials = new Set()
  for (const r of towns.keys()) {
    const s = journey(6 * r)
    const first = townQuest(s, r)
    for (let step = 0; step < 3; step++) {
      const quest = townQuest(s, r)
      names.add(quest.name)
      assert.equal(quest.count, step)
      assert.equal(takeQuest(s, r), true)
      assert.equal(hunt(s, r), 1)
      assert.equal(townQuest(s, r).ready, true)
      const {gold} = s
      const gems = [...s.bag.gems]
      gems[r] += step + 1
      assert.equal(takeQuest(s, r), true)
      assert.equal(s.gold - gold, 18 + r * 6 + step * 12)
      assert.deepEqual(s.bag.gems, gems)
      const offers = stock(s, r)
      assert.equal(offers.filter(it => it.available).length, step === 2 ? 4 : 3)
      if (step === 1) continue
      const item = offers.find(it => it.id === (step === 0 ? 'satchel' : 'coffer'))
      assert.ok(quest.reward.includes(item.name))
      specials.add(item.name)
      const saved = structuredClone(s)
      assert.equal(buyTown(s, r, item.id), true)
      assert.equal(s.gold, saved.gold - item.price)
      assert.equal(s.potions - saved.potions, step === 0 ? 2 : 1)
      assert.equal(s.bag.gems[r] - saved.bag.gems[r], step === 0 ? 1 : 3)
    }
    const repeated = townQuest(s, r)
    assert.equal(repeated.name, first.name)
    assert.equal(repeated.count, 3)
    assert.equal(repeated.ready, false)
    assert.ok(!repeated.reward.includes('Libera'))
    assert.equal(takeQuest(s, r), true)
    assert.equal(hunt(s, r), 1)
    assert.equal(takeQuest(s, r), true)
    assert.equal(townQuest(s, r).count, 4)
    assert.ok(stock(s, r).every(it => it.available))
  }
  assert.equal(names.size, 15)
  assert.equal(specials.size, 10)
})

test('uma caça na região nova também atende os pedidos abertos de cidades anteriores', () => {
  const s = journey(5)
  takeQuest(s, 0)
  townKill(s, 0, 3)
  s.campaign.index = 6
  takeQuest(s, 1)
  townKill(s, 1, 4)
  townKill(s, 1, 3)
  assert.equal(townQuest(s, 0).ready, true)
  assert.equal(townQuest(s, 1).objective, 'Najas 1/3')
  assert.equal(takeQuest(s, 0), true)
  assert.equal(stock(s, 0).find(a => a.id === 'satchel').available, true)
  assert.equal(stock(s, 1).find(a => a.id === 'satchel').available, false)
  assert.equal(townQuest(s, 1).objective, 'Najas 1/3')
  assert.deepEqual(journey().towns, newTowns())
})

test('o combate integra a missão ao salvamento, inclusive em jornadas anteriores às cidades', () => {
  const earlier = journey()
  delete earlier.towns
  const g = new Game(earlier)
  assert.deepEqual(g.data.towns, newTowns())
  assert.equal(takeQuest(g.data, 0), true)
  const boar = g.enemies.find(e => e.type === 3)
  g.hit(boar, boar.hp)
  g.hit(boar, 999)
  const resumed = new Game(JSON.parse(JSON.stringify(g.data)))
  assert.equal(townQuest(resumed.data, 0).objective, 'Javalis 1/2')
  for (const m of [...resumed.enemies]) resumed.hit(m, m.hp)
  resumed.interact('gate')
  resumed.hit(resumed.goal, resumed.goal.hp)
  resumed.interact('chest')
  resumed.next()
  assert.equal(townQuest(resumed.data, 0).ready, true)
  assert.equal(takeQuest(resumed.data, 0), true)
  const saved = new Game(JSON.parse(JSON.stringify(resumed.data)))
  assert.equal(townQuest(saved.data, 0).count, 1)
  assert.deepEqual(stock(saved.data, 0), stock(resumed.data, 0))
  assert.equal(stock(saved.data, 0).filter(a => a.available).length, 3)
})
