import assert from 'node:assert/strict'
import test from 'node:test'
import {Game} from '../src/game.js'
import {combatTick} from '../tools/simular-campanha.mjs'
import {journeySession,makeBackup,readBackup,saveKey,readSlot,saveJourney,previousKey,replaceJourney,maxFileSize} from '../src/storage.js'

function memory(t){
 const data=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)
 }})
 t.after(()=>delete globalThis.localStorage)
 return data
}

test('abas não sobrescrevem mudanças alheias mesmo antes do evento storage',async t=>{
 const entries=memory(t)
 const a=journeySession(),b=journeySession()
 assert.equal(a.read(),null)
 const hero=new Game({hero:1}).data
 await a.save(hero)
 assert.deepEqual(b.read(),hero)
 const raw=JSON.parse(entries.get(saveKey))
 raw[0].date+=10
 entries.set(saveKey,JSON.stringify(raw))
 assert.equal(a.changed(),false)
 hero.hero=3
 await a.save(hero)
 assert.equal(b.changed(),true)
 assert.equal(b.save(new Game().data),null)
 assert.equal(readSlot(entries.get(saveKey)).hero,3)
 b.follow()
 assert.equal(b.changed(),false)
 entries.set(saveKey,'danificado')
 assert.equal(b.save(hero),null)
 assert.equal(entries.get(saveKey),'danificado')
 entries.delete(saveKey)
 assert.equal(b.save(hero),null)
 assert.equal(entries.has(saveKey),false)
})

test('uma aba pode salvar no mesmo quadro e voltar a gravar quando há espaço',async t=>{
 const entries=memory(t)
 const a=journeySession(),g=new Game()
 a.read()
 const writes=[a.save(g.data)]
 g.data.gold+=17
 writes.push(a.save(g.data))
 await Promise.all(writes)
 assert.equal(readSlot(entries.get(saveKey)).gold,47)
 const put=localStorage.setItem
 localStorage.setItem=()=>{throw new Error('quota')}
 g.data.gold-=10
 await assert.rejects(a.save(g.data),/quota/)
 localStorage.setItem=put
 await a.save(g.data)
 assert.equal(readSlot(entries.get(saveKey)).gold,37)
})

test('a chave antiga lê as oito Casas e a cópia conserva as duas áreas, o baú e o diário',async t=>{
 const entries=memory(t)
 assert.equal(saveKey,'ambara.pocket.v1')
 for(let i=0;i<8;i++){
  const g=new Game({hero:i%4,alt:i>=4,lvl:5,boost:6})
  g.specialize(i%2)
  g.applyStats([2,5,7,8])
  const stages=new Set()
  for(let step=0;step<3600&&!g.data.won;step++){
   combatTick(g)
   const stage=g.data.won?'baú':g.data.zone?'chefe':'campo'
   if(!stages.has(stage)){
    stages.add(stage)
    await saveJourney(g.data)
    assert.deepEqual(readSlot(entries.get(saveKey)),g.data)
    assert.deepEqual(readBackup(makeBackup(g.data)),g.data)
   }
  }
  assert.equal(stages.size,3)
 }
})

test('lista externa danificada, partida incompleta ou texto inválido nunca viram um slot vazio',()=>{
 assert.equal(readSlot(null),null)
 assert.equal(readSlot('[]'),null)
 assert.equal(readSlot('[null]'),null)
 for(const raw of ['','{}','null','[true]','[{}]','[{"snapshot":"{}"}]','[{"snapshot":"{"}]'])assert.throws(()=>readSlot(raw))
 const old=new Game({hero:3,gold:173}).data
 delete old.diary
 delete old.attributes
 const result=readSlot(JSON.stringify([{snapshot:JSON.stringify(old)}]))
 assert.equal(result.gold,173)
 assert.ok(result.attributes.every(row=>row.every(v=>v===0)))
 assert.ok(result.diary.total.every(row=>row.seconds===0))
})

test('o arquivo portátil rejeita versões, formas e tipos impróprios antes de alterar a partida',()=>{
 const text=makeBackup(new Game().data)
 for(const bad of ['','[]','null','{',text+' '.repeat(maxFileSize)])assert.throws(()=>readBackup(bad))
 for(const change of [
  p=>p.version=2,p=>p.game='outro',p=>p.data.hero=4,p=>p.data.lvl=0,
  p=>p.data.alt='false',p=>p.data.zone=7,p=>p.data.wave=11,p=>p.data.dead=[0,0],
  p=>p.data.jobs[1]='x',p=>p.data.attributes[1][1]=6,p=>p.data.campaign.index=30,
  p=>p.data.campaign.seconds=-1,p=>p.data.campaign.loot=[1],p=>p.data.towns[0].kills[2]='x',
  p=>p.data.bag.rank.w00=13,p=>p.data.bag.equipped.weapon1='w00',p=>p.data.bag.gems[0]=-1,
  p=>delete p.data.diary,p=>p.data.diary.total[1].seconds=-1,p=>p.data.diary.cycle[3].potions=123,
  p=>p.data.campaign.startKills=1,p=>p.data.campaign.startBosses=10,p=>p.data.chestPotions=3
 ]){
  const packet=JSON.parse(text)
  change(packet)
  assert.throws(()=>readBackup(JSON.stringify(packet)))
 }
})

test('armas e anel da versão 0.2.0 permanecem equipados e refinados no primeiro contrato',()=>{
 const original=new Game({round:1,potions:72}).data
 Object.assign(original.bag.rank,{w04:11,ring:4})
 Object.assign(original.bag.equipped,{weapon0:'w04',charm:'ring'})
 const saved=readSlot(JSON.stringify([{snapshot:JSON.stringify(original)}]))
 const g=new Game(readBackup(makeBackup(saved)))
 for(const m of [...g.enemies])g.hit(m,m.hp)
 g.interact('gate')
 g.hit(g.goal,g.goal.hp)
 g.interact('chest')
 g.next()
 assert.equal(g.data.campaign.index,0)
 assert.deepEqual(g.data.bag.equipped,original.bag.equipped)
 assert.equal(g.data.bag.rank.w04,11)
 assert.equal(g.data.bag.rank.ring,4)
 assert.equal(g.data.potions,72)
 assert.ok(!Object.hasOwn(g.data,'chestPotions'))
})

test('a restauração guarda a jornada anterior e a próxima gravação automática a mantém',async t=>{
 const entries=memory(t)
 const first=new Game({hero:1,gold:123}).data,second=new Game({alt:true}).data
 await saveJourney(first)
 await replaceJourney(second)
 assert.deepEqual(readSlot(entries.get(previousKey)),first)
 assert.deepEqual(readSlot(entries.get(saveKey)),second)
 second.potions=9
 await saveJourney(second)
 assert.deepEqual(readSlot(entries.get(previousKey)),first)
 await replaceJourney(readSlot(entries.get(previousKey)))
 assert.deepEqual(readSlot(entries.get(saveKey)),first)
 assert.deepEqual(readSlot(entries.get(previousKey)),second)
})

test('se faltar espaço para a cópia, o slot original não muda',async t=>{
 const entries=memory(t)
 const first=new Game({hero:1,gold:123}).data
 await saveJourney(first)
 localStorage.setItem=()=>{throw new Error('quota')}
 await assert.rejects(replaceJourney(new Game().data),/quota/)
 assert.deepEqual(readSlot(entries.get(saveKey)),first)
})

test('falha ao gravar a nova partida preserva também o estado anterior da cópia de segurança',async t=>{
 const entries=memory(t)
 await saveJourney(new Game({hero:2}).data)
 localStorage.setItem=(k,v)=>{
  if(k===saveKey)throw new Error('quota')
  entries.set(k,v)
 }
 for(const exists of [false,true]){
  if(exists)entries.set(previousKey,JSON.stringify([{snapshot:JSON.stringify(new Game({hero:3}).data)}]))
  const before=new Map(entries)
  await assert.rejects(replaceJourney(new Game().data),/quota/)
  assert.deepEqual(entries,before)
 }
})
