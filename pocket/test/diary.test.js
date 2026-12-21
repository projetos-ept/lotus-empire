import test from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
import {clock, newCampaign} from '../src/campaign.js'

const empty = {seconds:0, carry:0, kills:0, bosses:0, defeats:0, damage:0, potions:0, healing:0}
const save = g => JSON.parse(JSON.stringify(g.data))
const both = (g,values) => {
  for (const rows of [g.data.diary.cycle,g.data.diary.total]) {
    assert.deepEqual(rows[g.avatar],{...empty,...values})
  }
}

test('salvamentos anteriores ao diário começam sem atribuir o histórico ao herói atual', () => {
  const campaign = {...newCampaign(),index:8,kills:89,bosses:12,seconds:28900}
  const g = new Game({round:12,hero:3,alt:true,campaign,defeats:2})
  assert.deepEqual(g.data.campaign,campaign)
  assert.equal(g.data.defeats,2)
  for (const rows of [g.data.diary.cycle,g.data.diary.total]) {
    assert.equal(rows.length,8)
    for (const row of rows) assert.deepEqual(row,empty)
  }
})

test('o dano desconta guarda, absorção, esquiva, invulnerabilidade e excesso de um golpe fatal', t => {
  const g = new Game({lvl:20})
  g.applyStats([0,80,0,0])
  t.mock.method(Math,'random',()=>0)
  g.hurt(100)
  g.inv = 1
  g.hurt(99,false)
  g.inv = 0
  g.use(2)
  g.shield = 41
  g.hurt(100,false)
  both(g,{})
  g.hurt(100,false)
  assert.equal(g.life,g.max-35)
  both(g,{damage:35})
  g.hurt(1e6,false)
  g.hurt(1e6,false)
  both(g,{damage:g.max,defeats:1})
  g.load()
  both(g,{damage:g.max,defeats:1})
})

test('apenas poções consumidas contam e a cura real é registrada antes de salvar', () => {
  let g,snapshot
  g = new Game({hero:2,potions:1},event=>{
    if (g && event==='save') snapshot=save(g)
  })
  g.use(4)
  both(g,{})
  g.hurt(20)
  g.use(2)
  both(g,{damage:20})
  g.hurt(7)
  g.use(4)
  both(new Game(snapshot),{damage:27,potions:1,healing:7})
  g.hurt(5)
  g.use(4)
  g.load()
  g.hurt(1)
  g.use(4)
  both(g,{damage:33,potions:1,healing:7})
})

test('o tempo ativo segue o relógio da campanha e separa os oito heróis ao recarregar', () => {
  let state={dead:[0,1,2,3,4]}
  for (let avatar=0;avatar<8;avatar++) {
    const g=new Game({...state,hero:avatar%4,alt:avatar>=4})
    for (let j=0;j<60;j++) g.step(1/60)
    both(g,{})
    g.hurt(avatar+1)
    g.activity()
    for (let j=0;j<60*(avatar+1);j++) g.step(1/60)
    state=save(g)
  }
  const {cycle,total}=state.diary
  assert.deepEqual(cycle,total)
  assert.equal(state.campaign.seconds,36)
  for (const [i,row] of total.entries()) {
    assert.equal(row.damage,i+1)
    assert.equal(row.seconds,i+1)
    assert.equal(clock(row.seconds),'0:00:0'+(i+1))
  }
})

test('o baú mantém o ciclo disponível para consulta e só o próximo ciclo zera as parciais', () => {
  const g=new Game()
  for (const m of [...g.enemies]) {
    g.hit(m,m.hp)
    g.hit(m,1)
  }
  g.next()
  g.interact('gate')
  both(g,{kills:5})
  g.hit(g.goal,g.goal.hp)
  g.interact('chest')
  const next=new Game(save(g))
  both(next,{kills:5,bosses:1})
  next.next()
  assert.deepEqual(next.data.diary.cycle[0],empty)
  assert.deepEqual(next.data.diary.total[0],{...empty,kills:5,bosses:1})
  next.hit(next.goal,next.goal.hp)
  assert.equal(next.data.diary.total[0].kills,6)
  assert.equal(next.data.diary.cycle[0].kills,1)
})

test('explorar depois do desfecho atualiza o diário e preserva o placar da campanha', () => {
  const campaign={...newCampaign(),index:29,done:true,seconds:108010,kills:1500,bosses:300}
  const g=new Game({round:300,campaign:structuredClone(campaign)})
  g.activity()
  g.step(.1)
  g.hit(g.goal,g.goal.hp)
  both(g,{seconds:.1,kills:1})
  assert.deepEqual(g.data.campaign,campaign)
})
