import {Vector2, rollLoot, clamp, createHotbarState} from '@rpgjs/common'
import {DAMAGE_PHYSIC,DAMAGE_SKILL,PDEF} from '@rpgjs/server'
import {Skill,Item,Class} from '@rpgjs/database'
import {jobs,abilities,tribes} from './jobs.js'
import {award,newBag,equip,refine,total} from './forge.js'
import {newTowns,townKill} from './towns.js'
import {encounter,placement,morph,leader,danger} from './encounters.js'
import {newCampaign,record,regions} from './campaign.js'

// O mundo usa coordenadas no piso. Só a projeção e as entradas conhecem a câmera.
export const project = p => [768+(p.x-p.y)*.8, 520+(p.x+p.y)*.44]
export const floor = (x,y)=>new Vector2((x-768)/1.6+(y-520)/.88,(y-520)/.88-(x-768)/1.6)
export const direction=v=>(Math.round(Math.atan2(v.x-v.y,v.x+v.y)*4/Math.PI)+8)%8
export const maxWaves=10
export const projectileRadius=79
// Somente o saque gratuito completa a reserva. A botica e o mercado
// permitem estocar mais, e uma jornada antiga conserva o excedente.
export const potionReserve=12
const potionLoot=(s,amount)=>Math.min(amount,Math.max(0,potionReserve-s.potions))
export const afflictions={poison:['Veneno','#a4fb4d',4],slow:['Lentidão','#74dbff',2.8],root:['Raízes','#ffbf40',1.45]}
const db=(factory,options)=>{ class Record{}; factory(options)(Record); return new Record() }
export const heroes=[
 ['Avir','Guarda Solar',190,23,132,.69,'Corte solar','Ruptura solar',28,280,'#ffad44'],
 ['Mira','Olho de Jade',148,16,355,.49,'Flecha de jade','Chuva de jade',21,345,'#65ffb7'],
 ['Iri','Voz da Lua',135,26,326,.86,'Centelha','Tempestade astral',38,325,'#d697ff'],
 ['Ravi','Punho de Lótus',167,15,128,.44,'Punho de âmbar','Roda de fogo',24,267,'#f8d077']
].map(([name,role,hp,atk,range,speed,hit,burst,power,radius,color],i)=>({
 job:db(Class,{id:'job'+i,name:role}),name,hp,atk,range,color,
 skills:[
  {id:'hit'+i,name:hit,icon:i,cd:speed,cost:0,basic:true},
  db(Skill,{id:'burst'+i,name:burst,icon:3,cd:4.2,cost:24,power,radius,coefficient:{atk:1.2,str:1,pdef:1}}),
  db(Skill,{id:'support'+i,name:abilities[i][2].name,icon:4,cd:[7,8,8,7][i],cost:25}),
  db(Skill,{id:'jump'+i,name:abilities[i][3].name,icon:5,cd:[3,2.6,3,3][i],cost:8}),
  db(Item,{id:'potion',name:'Poção de vida',icon:6,cd:3,cost:0,price:12})
 ]}))
export const bestiary=[
 ['Javali de brasa',60,9,105,97,45,8],['Naja de jade',73,12,128,150,55,10],
 ['Tigre da névoa',99,15,175,109,65,14],['O Vigia de Cobalto',530,18,126,145,250,65]
]
const families=[3,4,3,5,4]
export const anchor={monk:floor(431,493),gate:floor(1241,338),chest:floor(824,485)}
// Convex walkable perimeter on each painted map
const bounds=[[[135,482],[590,270],[915,258],[1298,346],[1410,510],[1290,659],[815,905],[339,777],[165,613]],
 [[100,467],[425,303],[1230,302],[1414,423],[1368,570],[873,799],[591,866],[145,682]]]
export function inBounds(p,zone){
 const [x,y]=project(p),b=bounds[zone]
 let best=Infinity,inside=true,point=p
 for(let i=0;i<b.length;i++){
  let [a,c]=b[i],[d,e]=b[(i+1)%b.length],dx=d-a,dy=e-c
  const side=(x-a)*dy-(y-c)*dx
  if(side>1e-6)inside=false
  const t=clamp(((x-a)*dx+(y-c)*dy)/(dx*dx+dy*dy),0,1)
  const px=a+t*dx,py=c+t*dy,dist2=(px-x)**2+(py-y)**2
  if(dist2<best){best=dist2;point=floor(px,py)}
 }
 return inside?p:point
}
function mob([type,x,y],s,n,region){
 let [name,hp,atk,speed,range,xp,coins]=bestiary[type-3]
 const lvl=s.round?s.lvl-1:0,scale=Math.sqrt(s.round)
 hp=Math.round(hp*(1+.16*lvl+.3*scale+.08*region))
 if(type===6)name=regions[region].boss
 return {type,name,hp,max:hp,atk:atk+Math.round(.5*lvl+.75*scale),speed,range,xp,coins,pos:floor(x,y),id:n,cd:.68,awake:false,special:2.1,flash:0,strike:0,walking:false}
}
const legal=(a,n)=>Array.isArray(a)&&a.length===4&&[0,1,2,3].every(i=>Number.isSafeInteger(a[i])&&a[i]>=0)&&a.reduce((v,x)=>v+x,0)<=n
const accuracy=n=>Math.min(.4,n*.008)
const evasion=n=>Math.min(.25,n*.004)
const strength=(hero,[muscle,nerve,,mind])=>muscle+Math.floor((hero===1?nerve:hero===2?mind:0)/2)
const xpNeed=level=>85+25*level

// Os custos formam uma progressão aritmética. A busca binária evita percorrer
// milhões de níveis ao recuperar uma jornada antiga com muito XP acumulado.
function settleXP(s){
 if(!Number.isSafeInteger(s.lvl)||s.lvl<1||!Number.isSafeInteger(s.xp)||s.xp<xpNeed(s.lvl))return 0
 const first=xpNeed(s.lvl)
 const cost=n=>n*(first+xpNeed(s.lvl+n-1))/2
 let low=1,high=Math.floor(s.xp/first)+1
 while(high-low>1){
  const mid=Math.floor((low+high)/2)
  if(cost(mid)<=s.xp)low=mid
  else high=mid
 }
 s.xp-=cost(low)
 s.lvl+=low
 return low
}

// Os totais antigos da campanha são compartilhados entre os heróis. O diário
// só atribui a cada um os eventos observados a partir desta versão.
function diaryRows(saved){
 return tribes.map((_,i)=>{
  const row={seconds:0,carry:0,kills:0,bosses:0,defeats:0,damage:0,potions:0,healing:0}
  for(const key of Object.keys(row)){
   const n=saved?.[i]?.[key]
   if(Number.isFinite(n)&&(key==='carry'?Math.abs(n)<1:n>=0))row[key]=n
  }
  return row
 })
}
// Soma compensada, como no relógio da campanha, inclusive após o desfecho.
function diaryTime(row,dt){
 const delta=dt-row.carry,next=row.seconds+delta
 row.carry=(next-row.seconds)-delta
 row.seconds=next
}
export class Game{
 constructor(save={},emit=()=>{}){
  this.emit=emit
  this.data={hero:0,lvl:1,xp:0,round:0,gold:30,potions:3,boost:0,ward:0,zone:0,won:false,dead:[],jobs:[null,null,null],...save}
  settleXP(this.data)
  this.data.alt??=false
  this.data.wave??=1
  this.data.skipped??=0
  this.data.defeats??=0
  this.data.campaign??=newCampaign()
  this.data.towns??=newTowns()
  this.data.diary={cycle:diaryRows(save.diary?.cycle),total:diaryRows(save.diary?.total)}
  this.active=0;this.pending=0
  this.data.jobs=Array.from({length:8},(_,i)=>this.data.jobs?.[i]??null)
  this.data.attributes=Array.from({length:8},(_,i)=>{
   const a=this.data.attributes?.[i]
   return legal(a,this.budget)?a.slice():[0,0,0,0]
  })
  this.data.bag??=newBag()
  if(!this.data.bag.equipped.weapon3){
   this.data.bag.equipped.weapon3='w30'
   for(let i=0;i<5;i++)if(this.data.bag.rank['w0'+i]!=null)this.data.bag.rank['w3'+i]=0
  }
  this.player={pos:floor(774,543),facing:1,walking:false,flash:0,strike:0}
  this.load()
 }
 get hero(){return heroes[this.data.hero]}
 get avatar(){return this.data.hero+(this.data.alt?4:0)}
 note(key,value=1){
  const {cycle,total}=this.data.diary,i=this.avatar
  cycle[i][key]+=value
  total[i][key]+=value
 }
 get region(){return Math.floor(this.data.campaign.index/6)}
 get bossName(){return leader(this.encounter,regions[this.region])[0]}
 activity(){this.active=9}
 get job(){return jobs[this.data.hero][this.data.jobs[this.avatar]]}
 get range(){return this.job?.key==='mist'?136:this.hero.range}
 specialize(branch){
  const s=this.data
  if(s.lvl<3||![0,1].includes(branch)||s.jobs[this.avatar]!=null)return false
  s.jobs[this.avatar]=branch;this.emit('save');return true
 }
 get budget(){return 5*this.data.lvl}
 get points(){return this.data.attributes[this.avatar]}
 get max(){return this.hero.hp+this.data.ward*20+12*(this.data.lvl-1)+total(this.data,'hp')+5*this.points[2]}
 get atk(){return this.hero.atk+this.data.boost*4+this.data.lvl*2+total(this.data,'atk')+strength(this.data.hero,this.points)}
 get crit(){return accuracy(this.points[1])}
 get dodge(){return evasion(this.points[1])}
 get maxMana(){return 100+2*this.points[3]+Math.floor(this.points[2]/2)}
 get spellPower(){return this.points[3]}
 preview(points){
  const [muscle,nerve,heart,mind]=points
  const atk=this.atk-strength(this.data.hero,this.points)+strength(this.data.hero,points)
  return {atk,tech:atk+mind,max:this.max+5*(heart-this.points[2]),maxMana:100+2*mind+Math.floor(heart/2),crit:accuracy(nerve),dodge:evasion(nerve)}
 }
 applyStats(points){
  if(this.over||!legal(points,this.budget))return false
  const hp=this.life/this.max,mp=this.mana/this.maxMana
  this.data.attributes[this.avatar]=points.slice()
  this.life=Math.min(this.max,this.max*hp);this.mana=Math.min(this.maxMana,this.maxMana*mp)
  this.emit('save');return true
 }
 changeGear(id,stone){
  const old=this.max
  const previous={...this.data.bag.equipped}
  if(!(stone==null?equip(this.data,id):refine(this.data,id,stone)))return false
  const max=this.max
  // Impede retirar uma peça que sustenta os últimos pontos de vida.
  if(stone==null&&this.life<=old-max){
   this.data.bag.equipped=previous
   return false
  }
  // Mesmo critério de applyStats. Alternar roupa e Coração não gera cura.
  if(old!==max)this.life=Math.min(max,max*(this.life/old))
  this.emit('save');return true
 }
 get need(){return xpNeed(this.data.lvl)}
 get objective(){return this.data.won?'Desafio concluído':this.data.zone?this.enemies.length?'Derrote '+this.enemies[0].name.replace(/^[OA] /,m=>m.toLowerCase()):'Abra o baú dourado':this.enemies.length?'Derrote as feras':this.hunting?'Próxima onda…':'Atravesse o portal'}
 get goal(){return this.data.won?'again':this.enemies.length?this.closest():this.data.zone?'chest':'gate'}
 load(){
  const s=this.data
  if(s.defeats>=10){
   s.skipped++;s.defeats=0
   this.emit('info','Uma nova rota se abriu • Objetivos mantidos')
  }
  this.bar=createHotbarState()
  this.hero.skills.forEach((a,i)=>this.bar.slots[i]=a)
  this.cd=[0,0,0,0,0];this.mana=this.maxMana;this.life=this.max;this.inv=0;this.dash=0
  this.cancel();this.warning=null;this.over=false;this.shots=[];this.shield=0;this.guard=0;this.haste=0;this.combo=0
  this.dots={poison:0,slow:0,root:0};this.antidote=0;this.pool=[];this.fallen=[];Object.assign(this.player,{dir:1,facing:1,cast:0,strike:0,flash:0});this.active=0
  this.player.pos=s.zone?floor(585,605):floor(774,543)
  this.hunting=false;this.delay=0
  this.spawn()
  this.emit('save')
 }
 spawn(){
  const s=this.data,seed=s.round+s.wave-1
  const route=this.encounter=encounter(s.round+s.skipped,s.wave)
  this.enemies=(s.zone?[6]:families).map((t,i)=>{
   const [x,y]=s.zone?[934,469]:placement(route,i)
   const m=mob([t,x,y],s,i,this.region)
   if(s.zone){
    const [name,actor]=leader(route,regions[this.region])
    m.name=name;m.actor=actor;m.aspect=(this.region+route.biome+route.layout)%5
    m.range=[145,126,240,152,226,134,190,116][route.boss]
    m.speed=[126,108,152,137,142,110,149,170][route.boss]
   }else morph(m,route,i)
   if(!s.zone&&s.wave>1&&i===(seed+this.region)%5){
    const trait=(seed+this.region)%3
    m.name=['Bravio · ','Veloz · ','Ancião · '][trait]+m.name
    m.hp=m.max=Math.ceil(m.hp*(trait===2?1.75:1.2))
    if(trait===1)m.speed*=1.5
    if(trait===0)m.atk=Math.ceil(m.atk*1.25)
    m.coins*=3;m.xp*=2
   }
   return m
  }).filter(m=>!s.dead.includes(m.id))
  for(const m of this.enemies){
   m.dir=direction(this.player.pos.sub(m.pos))
   m.projectile=m.type===4?1.2:m.type===6?3.4:m.actor==='bicho0'?1.65:2.5
   m.casts=0
  }
 }
 toggleHunt(){
  const s=this.data
  if(s.zone||s.won||this.over||(!this.enemies.length&&s.wave>=maxWaves))return
  this.hunting=!this.hunting
  this.cancel();this.delay=0
  if(this.hunting&&this.enemies.length)this.go(this.closest())
  this.emit('info',this.hunting?'Caça contínua • Até 10 ondas. Mova-se para parar.':'Caça contínua encerrada')
 }
 cancel(){this.target=null;this.dest=null;this.action=null;this.player.walking=false}
 closest(){return this.enemies.reduce((a,b)=>!a||a.pos.distanceTo(this.player.pos)>b.pos.distanceTo(this.player.pos)?b:a,null)}
 go(a){
  this.cancel()
  if(!a)return
  if(a==='again'){this.emit('win');return}
  if(typeof a==='string'){
   if(a==='gate'&&this.enemies.length){this.emit('info','O portal ainda está selado');return}
   this.hunting=false
   this.dest=anchor[a];this.action=a
  }else if(a.hp>0){this.target=a;a.awake=true;this.activity()}
  else {this.hunting=false;this.dest=inBounds(a,this.data.zone)}
 }
 use(i,dir){
  const ab=this.bar.slots[i],p=this.player
  if(this.over||this.data.won||this.cd[i]>.001)return
  if(i===0){if(!this.target)this.go(this.closest()||this.goal);return}
  if(this.mana<ab.cost){this.emit('info','Energia insuficiente');return}
  if(i===1){
   const targets=this.enemies.filter(e=>e.pos.distanceTo(p.pos)<ab.radius)
   if(!targets.length){this.emit('info','Aproxime-se de um alvo');return}
   this.mana-=ab.cost
   this.emit('wave',p.pos,ab.radius)
   p.strike=.28
   for(let m of targets){
    if(this.data.hero===1)m.slow=2.8
    if(this.data.hero===3)m.stun=1.2
    const power=this.job?.key==='storm'?1.45:1
    this.hit(m,Math.round(power*DAMAGE_SKILL({atk:this.atk+this.spellPower,str:2},{[PDEF]:m.type},ab)))
   }
  }else if(i===2&&this.data.hero===3){
   this.dots={poison:0,slow:0,root:0}
   this.life=Math.min(this.max,this.life+Math.round(this.max*(this.job?.key==='sage'?.5:.3)))
   if(this.job?.key==='sage')this.shield=28
   this.emit('heal',p.pos)
  }else if(i===2&&this.data.hero!==2){
   if(this.data.hero===0)this.guard=3.5
   else this.shield=this.job?.key==='mist'?68:42
   this.emit('heal',p.pos)
  }else if(i===2||i===4){
   if(i===4&&this.data.potions===0){this.emit('info','Sem poções • Visite o monge');return}
   if(this.life>=this.max){this.emit('info','Vida cheia');return}
   const before=this.life
   this.life=Math.min(this.max,this.life+Math.round(this.max*(i===4?.55:.42)))
   if(i===2&&this.job?.key==='bloom')this.shield=38
   if(i===4){
    this.data.potions--
    this.note('potions')
    this.note('healing',this.life-before)
   }
   this.emit('heal',p.pos);this.emit('save')
  }else if(i===3){
   const aim=dir||this.dest?.sub(p.pos)||(this.warning?p.pos.sub(this.warning.center):new Vector2(p.facing,-p.facing))
   this.dashDir=aim.length()>.01?aim.normalize():new Vector2(1,-1).normalize()
   this.cancel();this.dash=.19;this.inv=.43;this.emit('dash',p.pos)
   if(this.data.hero===0)this.guard=Math.max(this.guard,1.6)
   if(this.data.hero===1)this.haste=2
   if(this.data.hero===2)this.mana=Math.min(this.maxMana+ab.cost,this.mana+20)
   if(this.data.hero===3)this.antidote=3
   this.dots.root=0
  }
  this.activity()
  if(i!==1)this.mana-=ab.cost
  this.cd[i]=ab.cd
  if(i>=1&&i<=3){p.cast=.34;this.emit('tech',p.pos,[this.data.hero,i])}
 }
 hit(m,amt){
  if(m.hp<=0)return
  const s=this.data
  m.hp=Math.max(0,m.hp-amt);m.flash=.14;m.awake=true
  this.emit('hit',m.pos,amt)
  if(m.hp)return
  this.fallen.push({...m,death:.68})
  this.enemies=this.enemies.filter(x=>x!==m)
  if(m===this.target)this.cancel()
  if(m.type===6)this.warning=null
  if(!this.enemies.length){this.pool=[];this.dots={poison:0,slow:0,root:0}}
  s.dead.push(m.id);s.xp+=m.xp
  this.note(m.type===6?'bosses':'kills')
  if(townKill(s,this.region,m.type))this.emit('info','Missão pronta • Volte à cidade')
  if(record(s.campaign,0,m.type))this.emit('advance')
  const gift=award(s)
  if(gift)this.emit('gear',gift)
  for(let it of rollLoot({gold:m.coins,items:[{itemId:'potion',chance:m.type===6?100:28}]})){
   if(it.kind==='gold')s.gold+=it.amount
   else if(s.potions<potionReserve){s.potions+=potionLoot(s,it.amount);this.emit('extra',m.pos,'+1 poção')}
  }
  const levels=settleXP(s)
  if(levels){this.life=this.max;this.mana=this.maxMana;this.emit('level',s.lvl,levels)}
  this.emit('loot',m.pos,m.coins)
  if(!this.enemies.length){
   if(s.wave>=maxWaves)this.hunting=false
   if(this.hunting)this.delay=1.15
   else this.emit('info',s.zone?'Chefe derrotado • Abra o baú':'Selo quebrado • Portal aberto')
  }
  this.emit('save')
 }
 hurt(n,canDodge=true){
  if(this.inv>0||this.over)return
  if(canDodge&&this.dodge&&Math.random()<this.dodge){this.emit('extra',this.player.pos,'Esquiva');return false}
  if(this.guard>0)n=Math.ceil(n*.38)
  if(this.job?.key==='bastion')n=Math.ceil(n*.73)
  const absorb=Math.min(n,this.shield)
  this.shield-=absorb;n-=absorb
  if(!n){this.emit('info','Barreira absorveu o golpe');return}
  const before=this.life
  this.life=Math.max(0,this.life-n)
  this.note('damage',before-this.life)
  this.player.flash=.19;this.emit('hurt',this.player.pos,n)
  if(!this.life){
   this.cancel();this.over=true;this.data.defeats++
   this.note('defeats')
   this.emit('save');this.emit('lost')
  }
 }
 status(type){
  if(this.over||this.antidote>0||this.inv>0||!Object.prototype.hasOwnProperty.call(afflictions,type))return
  this.dots[type]=afflictions[type][2]
  this.emit('info',afflictions[type][0]+(type==='root'?' • Use a esquiva para escapar':''))
 }
 projectile(m,type){
  const dest=this.player.pos.clone(),distance=m.pos.distanceTo(dest)
  const total=Math.max(.58,distance/365)
  this.pool.push({from:m.pos.clone(),to:dest,total,life:total,type,damage:m.type===6?10:5})
  m.strike=.37
 }
 tickEffects(dt){
  this.antidote=Math.max(this.antidote-dt,0)
  const poison=this.dots.poison
  for(const key of Object.keys(this.dots))this.dots[key]=Math.max(0,this.dots[key]-dt)
  if(Math.ceil(this.dots.poison)<Math.ceil(poison))this.hurt(3,false)
  this.pool=this.pool.filter(b=>{
   b.life-=dt
   if(b.life>0)return true
   if(b.to.distanceTo(this.player.pos)<projectileRadius&&this.inv<=0){
    if(this.hurt(b.damage)!==false)this.status(b.type)
   }
   this.emit('burst',b.to,b.type)
   return false
  })
 }
 interact(a){
  const s=this.data
  if(a==='gate'&&!this.enemies.length&&!s.zone){s.dead=[];s.zone=1;this.load();this.emit('enter')}
  if(a==='monk'&&!s.zone)this.emit('shop')
  if(a==='chest'&&!this.enemies.length&&s.zone&&!s.won){
   s.won=true;s.gold+=85
   s.chestPotions=potionLoot(s,2)
   s.potions+=s.chestPotions
   award(s);this.emit('save');this.emit('win')
  }
 }
 next(){
  if(!this.data.won)return
  delete this.data.chestPotions
  this.data.diary.cycle=diaryRows()
  Object.assign(this.data,{zone:0,won:false,dead:[],wave:1,defeats:0,round:this.data.round+1});this.load()
 }
 buy(k){
  const cost=this.price(k)
  if(cost>this.data.gold||!['ward','boost','potions'].includes(k))return false
  this.data.gold-=cost;this.data[k]++;if(k==='ward')this.life+=20;this.emit('save');return true
 }
 price(k){return k==='potions'?this.hero.skills[4].price:35+this.data[k]*20}
 step(dt,dir){
  if(this.over)return
  // Ao rever o templo, a queda ainda termina, sem retomar o combate
  // nem avançar o relógio da campanha depois da abertura do baú.
  if(this.fallen.length)this.fallen=this.fallen.filter(m=>(m.death-=dt)>0)
  if(this.data.won)return
  this.tickEffects(dt)
  if(this.over)return
  const p=this.player,s=this.data
  const cool=n=>Math.max(0,n-dt)
  if(dir)this.hunting=false
  if(this.hunting&&!s.zone&&!this.target&&!this.dest&&!this.dash){
   this.delay=cool(this.delay)
   if(!this.enemies.length&&!this.delay&&s.wave<maxWaves){
    s.wave++;s.dead=[]
    this.life=Math.min(this.max,this.life+Math.ceil(this.max*.18))
    this.mana=Math.min(this.maxMana,this.mana+20)
    this.spawn();this.emit('save')
    this.emit('info','Onda '+s.wave+' • Fera de elite à vista')
   }
   if(this.enemies.length)this.go(this.closest())
  }
  for(let i=0;i<5;i++)this.cd[i]=cool(this.cd[i])
  this.inv=cool(this.inv);this.mana=Math.min(this.maxMana,this.mana+dt*5)
  this.guard=cool(this.guard);this.haste=cool(this.haste)
  p.cast=cool(p.cast||0);p.strike=cool(p.strike);p.flash=cool(p.flash);p.walking=false
  const advance=(v,speed,elapsed=dt)=>{
   if(this.dots.root>0&&this.dash<=0)return
   if(this.dots.slow>0&&this.dash<=0)speed*=.48
   p.dir=direction(v)
   if(Math.abs(v.x-v.y)>.025)p.facing=Math.sign(v.x-v.y)
   const next=inBounds(p.pos.add(v.mul(speed*elapsed)),s.zone)
   p.walking=p.pos.distanceTo(next)>.001
   p.pos=next
  }
  if(this.dash>0){advance(this.dashDir,1090,Math.min(this.dash,dt));this.dash=cool(this.dash)}
  else if(dir){this.cancel();advance(dir,278)}
  else if(this.dest||this.target){
   const to=(this.target?.pos||this.dest).sub(p.pos),distance=to.length()
   if(distance>(this.target?this.range:this.action?66:5)){advance(to.normalize(),Math.min(278,distance/dt))}
   else if(this.target){
    const m=this.target;p.facing=to.x>=to.y?1:-1;p.dir=direction(to)
    if(!this.cd[0]){
     this.cd[0]=this.hero.skills[0].cd*(this.haste>0?.65:1)/(this.job?.key==='mist'?1.6:1);p.strike=.31
     let damage=DAMAGE_PHYSIC({atk:this.atk,str:2},{[PDEF]:m.type})
     if(this.job?.key==='sun')damage=Math.ceil(damage*1.3)
     if(this.job?.key==='aim'&&++this.combo%3===0)damage*=2
     if(this.job?.key==='fists'&&++this.combo%2===0)damage=Math.round(damage*1.7)
     if(this.crit&&Math.random()<this.crit){damage=Math.round(damage*1.5);this.emit('extra',m.pos,'Crítico!')}
     if(this.job?.key==='bloom')this.life=Math.min(this.max,this.life+4)
     this.shots.push({origin:p.pos,goal:m,life:s.hero===0?.14:.28,total:s.hero===0?.14:.28,damage})
     this.emit('cast',p.pos)
    }
   }else{const a=this.action;this.cancel();this.interact(a);return}
  }
  this.shots=this.shots.filter(x=>{x.life-=dt;if(x.life>0)return true;this.hit(x.goal,x.damage);return false})
  if(this.warning){
   this.warning.t-=dt
   if(this.warning.t<=0){
    const {center,r,centers=[center]}=this.warning
    if(centers.some(point=>p.pos.distanceTo(point)<r))this.hurt(45+Math.round(1.3*(s.lvl-1)))
    for(const point of centers)this.emit('smash',point,r)
    this.warning=null
   }
  }
  for(const m of this.enemies){
   m.cd=cool(m.cd);m.flash=cool(m.flash);m.strike=cool(m.strike);m.walking=false
   const delta=p.pos.sub(m.pos),d=delta.length()
   if(d<118||this.target===m)m.awake=true
   if(!m.awake||this.over)continue
   m.stun=cool(m.stun||0)
   if(m.stun)continue
   m.dir=direction(delta)
   m.projectile=cool(m.projectile)
   if(!m.projectile&&d<480&&!this.warning&&(m.type!==3||m.actor==='bicho0')){
    const spell=m.type===6?['root','slow','poison'][(m.casts++ + this.region+this.encounter.boss)%3]:
     m.type===3?'root':m.type===4?(m.actor?'slow':'poison'):(m.actor?'poison':'slow')
    this.projectile(m,spell)
    m.projectile=m.type===6?4.3-this.region*.36:5
    m.cd=Math.max(m.cd,.58)
   }
   if(m.type===6){
    m.special=cool(m.special)
    if(this.warning)continue
    if(m.special<=0){
     this.warning=danger(this.encounter,p.pos,Vector2)
     m.special=[5,5.5,4.9,4.6,4.7,5.6,4.5,4.4][this.encounter.boss]
     this.emit('alarm');continue
    }
   }
   m.slow=cool(m.slow||0)
   if(d>m.range){m.pos=inBounds(m.pos.add(delta.normalize().mul(dt*m.speed*(m.slow?.4:1))),s.zone);m.walking=true}
   else if(m.cd<=0){m.strike=.27;m.cd=m.type===6?1.36:1.62;this.hurt(m.atk)}
  }
  this.active=cool(this.active)
  if(!this.over&&(p.walking||this.active>0||this.target||this.enemies.some(e=>e.awake))){
   record(s.campaign,dt)
   if(Number.isFinite(dt)&&dt>0){
    diaryTime(s.diary.cycle[this.avatar],dt)
    diaryTime(s.diary.total[this.avatar],dt)
   }
   if((this.pending+=dt)>5){this.pending=0;this.emit('save')}
  }
 }
}
