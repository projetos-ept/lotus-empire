import {LocalStorageSaveStorageStrategy} from '@rpgjs/server'
import {gear} from './forge.js'
import {Game,maxWaves} from './game.js'

// A chave e a posição do RPG-JS são as da primeira versão do jogo.
export const saveKey='ambara.pocket.v1'
export const previousKey=saveKey+'.previous'
export const maxFileSize=256*1024
const storage=new LocalStorageSaveStorageStrategy({key:saveKey})
const object=n=>n!==null&&typeof n==='object'&&!Array.isArray(n)
const count=n=>Number.isSafeInteger(n)&&n>=0
const list=(a,n,ok=count)=>Array.isArray(a)&&a.length===n&&a.every(ok)
const check=value=>{if(!value)throw new Error('Jornada inválida ou incompatível.')}

// Somente valores reconhecidos pelo motor entram na interface e no inventário.
function validate(s){
 check(object(s)&&[0,1,2,3].includes(s.hero)&&typeof s.alt==='boolean')
 check(['lvl','xp','gold','potions','ward','boost','round','wave','defeats','skipped'].every(k=>count(s[k])))
 check(s.lvl>=1&&s.wave>=1&&s.wave<=maxWaves&&s.defeats<=10)
 check([0,1].includes(s.zone)&&typeof s.won==='boolean')
 check(Array.isArray(s.dead)&&new Set(s.dead).size===s.dead.length&&s.dead.every(n=>count(n)&&n<(s.zone?1:5)))
 check(!s.won||(s.zone===1&&s.dead.includes(0)))
 if(Object.prototype.hasOwnProperty.call(s,'chestPotions'))check(s.won&&count(s.chestPotions)&&s.chestPotions<=2)
 check(list(s.jobs,8,j=>j===null||j===0||j===1))
 check(list(s.attributes,8,a=>list(a,4)&&a.reduce((sum,n)=>sum+n,0)<=5*s.lvl))
 const c=s.campaign
 check(object(c)&&count(c.index)&&c.index<30&&typeof c.done==='boolean'&&(!c.done||c.index===29))
 check(Number.isFinite(c.seconds)&&c.seconds>=0&&Number.isFinite(c.carry)&&Math.abs(c.carry)<1)
 check(['kills','bosses','startKills','startBosses'].every(k=>count(c[k]))&&list(c.loot,3))
 check(c.startKills<=c.kills&&c.startBosses<=c.bosses)
 check(list(s.towns,5,t=>object(t)&&count(t.count)&&typeof t.active==='boolean'&&list(t.kills,4)))
 const precise=['seconds','damage','healing']
 const counts=['kills','bosses','defeats','potions']
 const entry=row=>object(row)&&Number.isFinite(row.carry)&&Math.abs(row.carry)<1&&
  counts.every(k=>count(row[k]))&&precise.every(k=>Number.isFinite(row[k])&&row[k]>=0)
 check(object(s.diary)&&list(s.diary.total,8,entry)&&list(s.diary.cycle,8,entry))
 s.diary.cycle.forEach((row,i)=>{
  const total=s.diary.total[i]
  check(counts.every(k=>row[k]<=total[k])&&precise.every(k=>row[k]<=total[k]+1e-6))
 })
 const b=s.bag
 check(object(b)&&list(b.gems,5)&&object(b.rank)&&object(b.equipped))
 check(Object.entries(b.rank).every(([id,n])=>gear.some(a=>a.id===id)&&count(n)&&n<=12))
 const equipped=b.equipped
 for(const slot of ['armor','charm','weapon0','weapon1','weapon2','weapon3']){
  const id=equipped[slot]
  if(slot==='charm'&&id===null)continue
  const item=gear.find(a=>a.id===id)
  check(item&&Object.prototype.hasOwnProperty.call(b.rank,id))
  check(slot===(item.hero!=null?'weapon'+item.hero:item.charm?'charm':'armor'))
 }
}

// O leitor padrão do RPG-JS devolve uma lista vazia se o JSON externo estiver
// quebrado. Distinguir esse caso evita gravar uma partida nova sobre o arquivo.
export function readSlot(raw){
 if(raw===null)return null
 const slots=JSON.parse(raw)
 check(Array.isArray(slots))
 if(slots[0]==null)return null
 const data=JSON.parse(slots[0].snapshot)
 check(object(data)&&Number.isInteger(data.hero)&&Number.isInteger(data.lvl))
 // O construtor também faz as migrações de versões anteriores a esta.
 const migrated=new Game(data).data
 validate(migrated)
 return migrated
}

export function makeBackup(data){
 validate(data)
 return JSON.stringify({game:'lotus-empire',version:1,data})
}

export function readBackup(text){
 check(typeof text==='string'&&text.length<=maxFileSize)
 const packet=JSON.parse(text)
 check(packet?.game==='lotus-empire'&&packet.version===1)
 validate(packet.data)
 return new Game(packet.data).data
}

export function saveJourney(data){
 return storage.save(null,0,JSON.stringify(data),{date:Date.now()})
}

// Cada aba acompanha o último conteúdo que leu ou salvou. Uma alteração
// só na data do RPG-JS não significa que a jornada avançou em outra aba.
export function journeySession(){
 let known
 const current=()=>localStorage.getItem(saveKey)
 function follow(){known=current()}
 function changed(){
  const raw=current()
  if(raw===known)return false
  try{
   const before=JSON.parse(known)?.[0]?.snapshot
   return typeof before!=='string'||before!==JSON.parse(raw)?.[0]?.snapshot
  }catch{return true}
 }
 return {
  read(){follow();return readSlot(known)},
  follow,changed,
  save(data){
   // pagehide também pode vir antes do evento storage da outra aba.
   if(changed())return null
   const write=saveJourney(data)
   // O adaptador local grava com setItem dentro da própria chamada.
   // Um segundo evento no mesmo quadro já precisa reconhecer esta gravação.
   follow()
   return write
  }
 }
}

// Só a confirmação explícita de importação ou reinício atualiza a cópia de
// segurança. Uma falha de quota antes da nova escrita deixa a jornada intacta.
export async function replaceJourney(data){
 validate(data)
 const current=localStorage.getItem(saveKey)
 let valid
 try{valid=readSlot(current)}catch{valid=null}
 if(!valid)return saveJourney(data)
 const previous=localStorage.getItem(previousKey)
 localStorage.setItem(previousKey,current)
 try{await saveJourney(data)}
 catch(error){
  if(previous===null)localStorage.removeItem(previousKey)
  else localStorage.setItem(previousKey,previous)
  throw error
 }
}
