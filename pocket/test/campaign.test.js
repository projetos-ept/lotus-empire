import test from 'node:test'
import assert from 'node:assert/strict'
import { newCampaign, record, regions, report } from '../src/campaign.js'

function patio(c) {
  for (const type of [3,4,3,5,4]) assert.equal(record(c,0,type),false)
}

test('jornadas independentes, cinco regiões e relógio em segundos ativos', () => {
  const c = newCampaign()
  assert.equal(regions.length,5)
  assert.equal(new Set(regions.map(r=>r.boss)).size,5)
  assert.equal(regions[0].name,'Pátio do Lótus')
  assert.equal(regions[4].name,'Templo da Lua')
  assert.equal(report(c).time,'0:00:00')
  for (const dt of [0,-1,Infinity,NaN,'3600']) assert.equal(record(c,dt),false)
  assert.equal(c.seconds,0)
  for (let f=0;f<216000;f++) record(c,1/60)
  assert.equal(c.seconds,3600)
  assert.equal(report(c).time,'1:00:00')
  assert.equal(record(c,0,6),false)
  record(c,0,3)
  assert.equal(c.kills,1)
  assert.equal(c.bosses,1)
  assert.deepEqual(newCampaign().loot,[0,0,0])
  assert.deepEqual(Object.keys(report(c)).sort(),['objective','region','time','title'])
})

test('tempo, espécie de coleta, mínimo de feras e chefe final são requisitos independentes', () => {
  const c = newCampaign()
  record(c,3600)
  for (let i=0;i<10;i++) record(c,0,4)
  assert.equal(record(c,0,6),false)
  assert.equal(record(c,0,6),false)
  assert.match(report(c).objective,/4× javali/)
  for (let i=0;i<4;i++) record(c,0,3)
  assert.equal(c.index,0)
  assert.match(report(c).objective,/Vigia de Cobalto/)
  assert.equal(record(c,0,6),true)
  assert.equal(c.index,1)
  assert.equal(c.kills,14)
  assert.equal(c.bosses,3)
  assert.deepEqual(c.loot,[0,0,0])
  assert.match(report(c).objective,/5× naja/)
  for(let j=0;j<5;j++)record(c,0,4)
  assert.equal(record(c,3600,6),false)
  assert.equal(record(c,0,6),false)
  assert.match(report(c).objective,/Feras 5\/10/)
  for(let j=0;j<5;j++)record(c,0,3)
  assert.equal(record(c,0,6),true)
})

test('o relógio preserva o excedente e cada chefe conclui no máximo um contrato', () => {
  const c = newCampaign()
  patio(c);patio(c)
  assert.equal(record(c,7261.25,6),false)
  assert.equal(record(c,0,6),true)
  assert.equal(report(c).time,'2:01:01')
  assert.equal(c.index,1)
  assert.equal(c.seconds,7261.25)
  for (let i=0;i<3;i++)patio(c)
  assert.equal(record(c,0,6),false)
  assert.equal(record(c,0,6),true)
  assert.equal(c.index,2)
  assert.equal(c.seconds,7261.25)
  assert.match(report(c).objective,/0:58:59/)
})

test('simulação de 30 horas, 30 contratos e cinco chefes regionais com salvamento', () => {
  let c = newCampaign()
  const titles = new Set()
  for (let i=0;i<30;i++) {
    assert.equal(c.index,i)
    const r=report(c)
    assert.equal(r.region,Math.floor(i/6))
    titles.add(r.title)
    // Respeita a composição real do pátio. Um ciclo rende duas najas,
    // dois javalis e um tigre, seguidos por um encontro com o chefe.
    for(let cycle=0;cycle<8;cycle++){
      patio(c)
      assert.equal(record(c,0,6),false)
    }
    assert.equal(record(c,3599.75,6),false)
    assert.equal(c.done,false)
    assert.equal(c.index,i)
    c=JSON.parse(JSON.stringify(c))
    assert.equal(record(c,.25),false)
    assert.match(report(c).objective,new RegExp(regions[r.region].boss))
    assert.equal(record(c,0,6),true)
    assert.equal(c.done,i===29)
  }
  assert.equal(titles.size,30)
  assert.equal(c.index,29)
  assert.equal(c.seconds,108000)
  assert.equal(report(c).time,'30:00:00')
  assert.equal(report(c).region,4)
  assert.match(report(c).objective,/concluída/)
  const frozen=structuredClone(c)
  assert.equal(record(c,120,6),false)
  assert.deepEqual(c,frozen)
})
