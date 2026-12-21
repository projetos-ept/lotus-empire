import {Weapon,Armor,Item} from '@rpgjs/database'

function record(kind,opts){class Equipment{};kind(opts)(Equipment);return new Equipment()}
export const stones=['Dipa Illa','Illa','Azis','Surapa','Prajati'].map((name,i)=>record(Item,{id:'gem'+i,name,limit:[3,5,8,10,12][i],price:[4,6,8,12,16][i]}))
export const families=['Comum','Única','Datu','Crystal','Forbidden']
// O chefe já registrou o contrato antes de o jogador abrir o baú.
export const weaponContract=6, ringContract=12
const chestSource=n=>'Abra o baú após concluir o contrato '+n
export const gear=['Sabre','Arco','Cajado','Manoplas'].flatMap((name,h)=>families.map((family,i)=>record(Weapon,{
 id:'w'+h+i,name:name+[' do rio',' de jade',' do meio-dia',' das geadas',' do eclipse'][i],hero:h,family,tier:i,
 bonus:[0,4,8,12,17][i],stat:'atk',source:['Desde o início','Primeira fera','Cinco feras','Chefe do templo',chestSource(weaponContract)][i]
})))
gear.push(record(Armor,{id:'vest',name:'Túnica do vale',family:'Comum',stat:'hp',bonus:0,ico:7,source:'Desde o início'}),
 record(Armor,{id:'mail',name:'Couraça de âmbar',family:'Única',stat:'hp',bonus:28,ico:5,source:'Tigre da névoa'}),
 record(Armor,{id:'sun',name:'Medalha do sol',family:'Datu',stat:'hp',bonus:18,ico:6,source:'Chefe do templo',charm:true}),
 record(Armor,{id:'ring',name:'Anel da noite',family:'Forbidden',stat:'atk',bonus:6,ico:8,source:chestSource(ringContract),charm:true}))
export const findGear=id=>gear.find(a=>a.id===id)
const slot=a=>a.hero!=null?'weapon'+a.hero:a.charm?'charm':'armor'
export function newBag(){
 return {gems:[3,2,2,1,1],rank:{w00:0,w10:0,w20:0,w30:0,vest:0},equipped:{weapon0:'w00',weapon1:'w10',weapon2:'w20',weapon3:'w30',armor:'vest',charm:null}}
}
export function award(s){
 const bag=s.bag
 const gifts=[]
 const unlock=a=>{if(bag.rank[a.id]==null){bag.rank[a.id]=0;gifts.push(a.family)}}
 const tier=t=>gear.filter(a=>a.tier===t).forEach(unlock)
 if(s.won){
  if(s.campaign.index>=weaponContract)tier(4)
  if(s.campaign.index>=ringContract)unlock(findGear('ring'))
  bag.gems[4]+=2
 }
 else if(s.zone){tier(3);unlock(findGear('sun'));bag.gems[3]+=2;bag.gems[4]++}
 else{
  if(s.dead.length===1)tier(1)
  if(s.dead.length===5)tier(2)
  if(s.dead.includes(3))unlock(findGear('mail'))
  const ids=[0,1,0,2,2]
  bag.gems[ids[s.dead[s.dead.length-1]]]++
 }
 return [...new Set(gifts)].join(' + ')
}
export function equipped(s,a){return s.bag.equipped[slot(a)]===a.id}
export function equip(s,id){
 const a=findGear(id)
 if(!a||s.bag.rank[id]==null||(a.hero!=null&&a.hero!==s.hero))return false
 s.bag.equipped[slot(a)]=id
 return true
}
export function bonus(s,a){return a.bonus+(s.bag.rank[a.id]||0)*(a.stat==='atk'?2:8)}
export function total(s,stat){
 return gear.reduce((sum,a)=>sum+((a.hero==null||a.hero===s.hero)&&a.stat===stat&&equipped(s,a)?bonus(s,a):0),0)
}
export function refine(s,id,index){
 const a=findGear(id),gem=stones[index],rank=s.bag.rank[id]
 if(!a||!gem||!Number.isInteger(rank)||rank>=gem.limit||!(s.bag.gems[index]>0)||s.gold<gem.price)return false
 s.gold-=gem.price;s.bag.gems[index]--;s.bag.rank[id]++
 return true
}
