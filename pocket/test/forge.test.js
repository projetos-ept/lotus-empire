import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, heroes } from '../src/game.js'
import { newCampaign, contractSeconds } from '../src/campaign.js'
import { bonus, equipped, families, findGear, gear, newBag, stones, total } from '../src/forge.js'

function defeat(game, id) {
  const enemy = game.enemies.find(m => m.id === id)
  assert.ok(enemy, 'Criatura ausente na etapa ' + id)
  game.hit(enemy, enemy.hp)
}

function finishRun(game) {
  for (const id of [0, 1, 2, 3, 4]) defeat(game, id)
  game.interact('gate')
  defeat(game, 0)
  game.interact('chest')
}

function unlockedRegion(hero=0) {
  return new Game({hero, campaign:{...newCampaign(), index:12, seconds:contractSeconds(11)}})
}

function unlocked(game) {
  return new Set(Object.keys(game.data.bag.rank).map(id => findGear(id).family))
}

test('trocar a armadura com um único ponto restante não permite ganhar vida', () => {
  const g = new Game()
  finishRun(g)
  assert.equal(g.changeGear('mail'), true)
  g.hurt(g.max - 1)
  expectRejection(g, 'vest')
  assert.equal(g.life, 1)
  assert.equal(g.data.bag.equipped.armor, 'mail')
})

function expectRejection(game, ...args) {
  const state = structuredClone(game.data)
  const life = game.life
  assert.equal(game.changeGear(...args), false)
  assert.deepEqual(game.data, state)
  assert.equal(game.life, life)
}

test('a mochila inicial é independente por jornada e compatível com progresso sem forja', () => {
  const earlier = new Game({hero: 2, gold: 123, lvl: 2, dead: [0]})
  const fresh = new Game()
  assert.equal(earlier.data.hero, 2)
  assert.equal(earlier.data.gold, 123)
  assert.equal(earlier.data.lvl, 2)
  assert.deepEqual(earlier.data.bag, newBag())
  assert.ok(equipped(earlier.data, findGear('w20')))
  assert.ok(equipped(earlier.data, findGear('vest')))
  assert.equal(earlier.changeGear('w20', 0), true)
  assert.deepEqual(fresh.data.bag, newBag())
  assert.equal(new Set(gear.map(item => item.id)).size, gear.length)
})

test('migração de três para quatro classes mantém os refinamentos e libera as manoplas correspondentes', () => {
  const oldBag = newBag()
  delete oldBag.equipped.weapon3
  delete oldBag.rank.w30
  oldBag.rank.w01 = 8
  oldBag.rank.w02 = 4
  const g = new Game({bag: oldBag, jobs: [0, 1, 0]})
  const {equipped, rank} = g.data.bag
  assert.equal(equipped.weapon3, 'w30')
  assert.deepEqual([rank.w30, rank.w31, rank.w32], [0, 0, 0])
  assert.equal(rank.w33, undefined)
  assert.equal(rank.w34, undefined)
  assert.equal(rank.w01, 8)
  assert.equal(rank.w02, 4)
  assert.deepEqual(g.data.jobs, [0, 1, 0, null, null, null, null, null])
})

test('a campanha libera as 24 peças em cinco famílias para as quatro classes', () => {
  const g = new Game()
  const {rank, gems} = g.data.bag
  assert.equal(gear.length, 24)
  assert.equal(gear.filter(a => a.charm).length, 2)
  assert.equal(gear.filter(a => a.hero == null && !a.charm).length, 2)
  assert.deepEqual(families, ['Comum', 'Única', 'Datu', 'Crystal', 'Forbidden'])
  assert.deepEqual(unlocked(g), new Set(['Comum']))
  const checkWeapons = maxTier => {
    for (const hero of heroes.keys()) {
      const list = gear.filter(item => item.hero === hero)
      assert.equal(list.length, 5)
      for (const a of list) {
        assert.equal(a.family, families[a.tier])
        assert.ok(a.name.startsWith(['Sabre', 'Arco', 'Cajado', 'Manoplas'][hero]))
        assert.equal(Object.hasOwn(rank, a.id), a.tier <= maxTier)
      }
    }
  }
  checkWeapons(0)
  defeat(g, 2)
  checkWeapons(1)
  assert.equal(rank.mail, undefined)
  defeat(g, 3)
  assert.equal(rank.mail, 0)
  defeat(g, 4)
  defeat(g, 0)
  checkWeapons(1)
  defeat(g, 1)
  checkWeapons(2)
  assert.equal(rank.sun, undefined)
  g.interact('gate')
  defeat(g, 0)
  checkWeapons(3)
  assert.equal(rank.sun, 0)
  assert.equal(rank.ring, undefined)
  g.interact('chest')
  checkWeapons(3)
  assert.equal(rank.ring, undefined)
  assert.deepEqual(gems, [5, 3, 4, 3, 4])
  // Começa no final de cada região e conclui o último contrato no chefe.
  for (const index of [5,11]) {
    g.next()
    Object.assign(g.data.campaign,{index,seconds:contractSeconds(index),kills:25,bosses:5,loot:[10,10,5],startKills:0,startBosses:0})
    for (const m of [...g.enemies]) defeat(g,m.id)
    g.interact('gate')
    defeat(g,0)
    assert.equal(g.data.campaign.index,index+1)
    checkWeapons(index===5?3:4)
    assert.equal(rank.ring,undefined)
    g.interact('chest')
    checkWeapons(4)
    if(index===5) assert.equal(rank.ring,undefined)
  }
  checkWeapons(4)
  assert.equal(rank.ring, 0)
  assert.equal(Object.keys(rank).length, 24)
  assert.deepEqual(unlocked(g), new Set(families))
  const after = structuredClone(g.data.bag)
  g.interact('chest')
  assert.deepEqual(g.data.bag, after)
})

test('Ravi e Maya compartilham manoplas refinadas, sem usar as armas das outras classes', () => {
  const g = unlockedRegion(3)
  finishRun(g)
  assert.equal(g.changeGear('w34'), true)
  assert.equal(g.changeGear('w34', 0), true)
  assert.equal(total(g.data, 'atk'), 19)
  const twin = new Game({...structuredClone(g.data), alt: true})
  assert.equal(twin.avatar, 7)
  assert.equal(twin.atk, g.atk)
  assert.equal(twin.data.bag.equipped.weapon3, 'w34')
  assert.equal(twin.data.bag.rank.w34, 1)
  for (const id of ['w04', 'w14', 'w24']) expectRejection(twin, id)
})

test('trocar o amuleto exige mais vida que o bônus retirado e mantém a porcentagem', () => {
  const g = unlockedRegion()
  finishRun(g)
  assert.equal(g.changeGear('sun'), true)
  g.hurt(g.max - 18)
  expectRejection(g, 'ring')
  assert.equal(g.data.bag.equipped.charm, 'sun')
  g.life++
  const fraction = g.life / g.max
  assert.equal(g.changeGear('ring'), true)
  assert.ok(Math.abs(g.life / g.max - fraction) < 1e-10)
  assert.equal(g.data.bag.equipped.charm, 'ring')
})

test('as armas são individuais e os bônus de armadura e amuleto não se acumulam no mesmo espaço', () => {
  const g = unlockedRegion()
  finishRun(g)
  const {atk, max} = g
  g.hurt(40)
  const fraction = g.life / max
  assert.equal(g.changeGear('w04'), true)
  assert.equal(g.atk, atk + 17)
  expectRejection(g, 'w14')
  assert.equal(g.changeGear('mail'), true)
  assert.equal(g.max, max + 28)
  assert.ok(Math.abs(g.life / g.max - fraction) < 1e-10)
  assert.equal(g.changeGear('sun'), true)
  assert.equal(g.max, max + 28 + 18)
  assert.equal(total(g.data, 'hp'), 46)
  assert.equal(g.changeGear('ring'), true)
  assert.equal(g.max, max + 28)
  assert.ok(Math.abs(g.life / g.max - fraction) < 1e-10)
  assert.equal(g.atk, atk + 17 + 6)
  assert.equal(equipped(g.data, findGear('sun')), false)
  assert.equal(equipped(g.data, findGear('ring')), true)
  const other = new Game({...structuredClone(g.data), hero: 1})
  assert.equal(total(other.data, 'atk'), 6)
  assert.equal(total(other.data, 'hp'), 28)
  assert.equal(other.changeGear('w13'), true)
  assert.equal(total(other.data, 'atk'), 12 + 6)
  assert.equal(other.data.bag.equipped.weapon0, 'w04')
})

test('do +0 ao +12, cada refino consome uma pedra e o custo exato em ouro', () => {
  const g = unlockedRegion()
  finishRun(g)
  assert.equal(g.changeGear('w04'), true)
  const {gold} = g.data
  const {atk} = g
  const {rank, gems} = g.data.bag
  const path = [
    ['Dipa Illa', 3, 4],
    ['Illa', 5, 6],
    ['Azis', 8, 8],
    ['Surapa', 10, 12],
    ['Prajati', 12, 16]
  ]
  for (const [index, [name, limit, price]] of path.entries()) {
    assert.equal(stones[index].name, name)
    assert.equal(stones[index].limit, limit)
    assert.equal(stones[index].price, price)
    for (let level = rank.w04 + 1; level <= limit; level++) {
      const oldGold = g.data.gold
      const oldGems = [...gems]
      oldGems[index]--
      assert.equal(g.changeGear('w04', index), true)
      assert.equal(rank.w04, level)
      assert.equal(g.data.gold, oldGold - price)
      assert.deepEqual(gems, oldGems)
      assert.equal(g.atk, atk + 2 * level)
    }
    assert.ok(gems[index] > 0, 'O limite deve bloquear a tentativa mesmo com pedra disponível')
    expectRejection(g, 'w04', index)
  }
  assert.equal(g.data.gold, gold - 104)
  for (const i of stones.keys()) expectRejection(g, 'w04', i)
  const snapshot = JSON.stringify(g.data)
  const resumed = new Game(JSON.parse(snapshot))
  assert.deepEqual(resumed.data.bag, g.data.bag)
  assert.equal(resumed.data.gold, g.data.gold)
  assert.equal(resumed.atk, atk + 24)
  resumed.next()
  assert.equal(resumed.data.round, 1)
  assert.deepEqual(resumed.data.bag, g.data.bag)
  finishRun(resumed)
  assert.equal(resumed.data.bag.rank.w04, 12)
  assert.equal(resumed.data.bag.equipped.weapon0, 'w04')
})

test('o refino em item guardado só afeta o personagem após equipá-lo', () => {
  const g = new Game()
  defeat(g, 3)
  const {max, atk} = g
  assert.equal(g.changeGear('mail', 0), true)
  assert.equal(g.changeGear('w01', 0), true)
  assert.equal(g.max, max)
  assert.equal(g.atk, atk)
  assert.equal(bonus(g.data, findGear('mail')), 36)
  assert.equal(g.changeGear('mail'), true)
  assert.equal(g.max, max + 36)
  assert.equal(g.life, g.max)
  assert.equal(g.changeGear('w01'), true)
  assert.equal(g.atk, atk + 6)
  assert.equal(g.changeGear('vest'), true)
  assert.equal(g.max, max)
  assert.equal(g.life, max)
})

test('tentativas inválidas não gastam recursos nem disparam o salvamento', () => {
  let saves = 0
  const g = new Game({gold: 4}, event => { if (event === 'save') saves++ })
  const initial = saves
  expectRejection(g, 'errado')
  expectRejection(g, 'errado', 0)
  expectRejection(g, 'w04')
  expectRejection(g, 'w04', 0)
  expectRejection(g, 'w10')
  expectRejection(g, 'w00', -1)
  expectRejection(g, 'w00', stones.length)
  expectRejection(g, 'w00', 1)
  assert.equal(saves, initial)
  assert.equal(g.changeGear('w00', 0), true)
  assert.equal(g.data.gold, 0)
  assert.equal(saves, initial + 1)
  expectRejection(g, 'w00', 0)
  g.data.gold = 50
  g.data.bag.gems[0] = 0
  expectRejection(g, 'w00', 0)
  assert.equal(saves, initial + 1)
})
