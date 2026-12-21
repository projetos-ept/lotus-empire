// Os cinco primeiros dígitos têm 5 × 12 × 12 × 8 × 8 valores.
// Cada deslocamento só depende de dígitos anteriores. A permutação é
// reversível, sem sorteio ou repetição de sequência ao reabrir um save.
export function encounter(round,wave=1){
 const stage=round,biome=stage%5
 const layout=(Math.floor(stage/5)+biome*5)%12
 const formation=(Math.floor(stage/60)+5*layout+2*biome+5*(wave-1))%12
 const variant=(Math.floor(stage/720)+3*layout+5*formation+biome+3*(wave-1))%8
 const boss=(Math.floor(stage/5760)+stage)%8
 const palette=(Math.floor(stage/46080)+stage+2*layout+biome)%8
 return {stage,layout,biome,palette,variant,formation,boss}
}
const sites=['Pátio','Jardim','Cais','Vale','Altar','Pico','Recanto','Santuário','Forte','Porto','Terraço','Caminho']
const themes=['do Lótus','de Jade','do Sol','de Cristal','da Lua']
export const arenaName=e=>sites[e.layout]+' '+themes[e.biome]
export const forms=['Vigília','Sementes de lava','Trilha gélida','A maré verde','Asas do eclipse','A muralha','Vento cortante','Caçada selvagem']
const points=[
 [612,612],[919,429],[644,365],[1150,607],[870,719],
 [387,624],[565,738],[1031,707],[1176,459],[944,333],[485,388],[775,313],
 [794,808],[1063,539],[569,483],[740,673]
]
const formations=[
 [0,1,2,3,4],[11,9,10,2,8],[6,15,12,7,4],[5,0,10,2,14],
 [9,13,7,8,3],[7,1,5,10,12],[11,12,5,3,14],[6,8,10,3,11],
 [14,9,4,10,13],[12,1,6,8,2],[10,7,3,6,2],[5,13,11,15,9]
]
const extras=['Escaravelho de jade','Escorpião solar','Coruja de cristal']
const leaders=[
 null,['O Colosso de Basalto','bicho3'],['A Coruja da Geada','bicho2'],
 ['A Imperatriz de Âmbar','bicho1'],['O Dragão do Eclipse','bicho4'],
 ['O Rei dos Cascos','bicho0'],['A Serpente do Vendaval','cobra'],['O Tigre Rubro','tiger']
]
export function leader(e,region){return leaders[e.boss]??[region.boss,'boss']}
export function placement(e,i){
 const point=points[formations[e.formation][i]]
 if(!e.stage&&!e.formation)return point
 const theta=(e.layout*19+e.palette*13+i*7)*.7
 return [point[0]+Math.cos(theta)*13,point[1]+Math.sin(theta)*10]
}
export function morph(m,e,i){
 // A missão conta a família de recompensa, mesmo se o caçador enfrentar
 // outra espécie com o mesmo tipo de saque.
 const family=m.type-3
 if((e.variant>>family)&1){
  m.name=extras[family];m.actor='bicho'+family
  if(family===0){m.speed*=.85;m.range=132;m.hp=m.max=Math.ceil(m.hp*1.1)}
  if(family===1){m.speed*=1.12;m.range=109}
  if(family===2){m.range=240;m.speed*=1.24}
 }
 if(i===e.variant%5&&e.stage)m.speed*=1.15
}
// O alerta e o dano usam a mesma lista de zonas de impacto.
export function danger(e,p,Vector){
 const pattern=e.boss
 const offsets=[
  [[0,0]],[[0,0],[201,0],[-201,0]],[[0,0],[0,200],[0,-200]],
  [[0,0],[155,155],[-155,-155]],[[0,0],[184,-184],[-184,184]],
  [[0,0],[216,0],[0,-216],[-216,0],[0,216]],[[0,0],[147,-147]],
  [[0,0],[-147,147]]
 ][pattern]
 const r=[171,110,115,120,118,101,145,146][pattern]
 const t=[1.45,1.65,1.57,1.51,1.5,1.83,1.32,1.38][pattern]
 return {center:p,t,r,total:t,centers:offsets.map(([a,b])=>p.add(new Vector(a,b)))}
}
