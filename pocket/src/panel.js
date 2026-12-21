import {jobs,abilities,tribes} from './jobs.js'
import {equipped,bonus,gear,stones} from './forge.js'
import {icon,frame} from './render.js'
import {origins} from './lore.js'

export function setArt(el,h,i){
 if(h===3&&i<4){el.style.backgroundImage='var(--glove)';el.style.setProperty('--xy',icon(5+i));return}
 if(i===0||i===4){el.style.setProperty('--xy',icon(i===4?6:h));return}
 el.style.backgroundImage='var(--tech)'
 el.style.setProperty('--xy',icon(h*3+i-1))
}
export function jobsMenu(g,ui){
 const {para,button,open,close,msg}=ui
 const s=g.data
 para(origins[g.avatar])
 if(g.job)para(g.job.name+' • '+g.job.text)
 else {
  para(s.lvl<3?'As duas especializações serão liberadas no nível 3.':'Escolha uma profissão para '+tribes[g.avatar][1]+'. A decisão vale por toda esta jornada.')
  jobs[s.hero].forEach((a,i)=>{
   const b=button('<span><strong>'+a.name+'</strong>'+a.text+'</span><em>'+(s.lvl<3?'Nível 3':'Escolher')+'</em>',()=>{
    if(g.specialize(i)){close();msg('2ª profissão • '+a.name)}
   },'row branch')
   b.disabled=s.lvl<3
  })
 }
 const line=document.createElement('div');line.className='ranks'
 for(let l=1;l<=5;l++){
  const c=document.createElement('canvas');c.width=148;c.height=160
  const cell=document.createElement('span');cell.textContent='Nv. '+l
  if(Math.min(5,s.lvl)===l)cell.className='current'
  cell.prepend(c);line.append(cell);frame(c.getContext('2d'),g.avatar,74,152,132,l)
 }
 ui.content.append(line)
 for(const [i,skill] of abilities[s.hero].entries()){
  const a=g.hero.skills[i]
  const el=button('<i class="icon"></i><span><strong>'+skill.name+'</strong>'+skill.text+'<br><small>'+a.cost+' energia · '+a.cd.toLocaleString('pt-BR')+' s</small></span>',()=>{},'row info')
  el.tabIndex=-1;setArt(el.querySelector('i'),s.hero,i)
 }
 button('Voltar aos heróis',()=>open('heroes'))
}
function graphic(a){
 if(a.hero===3)return '<i class="icon" style="background-image:var(--glove);--xy:'+icon(a.tier)+'"></i>'
 return a.hero!=null?'<i class="icon arm" style="--xy:'+a.tier*25+'% '+a.hero*50+'%"></i>':'<i class="icon gem" style="--xy:'+icon(a.ico)+'"></i>'
}
export function inventory(g,ui){
 const {para,button,content,open,close,chime}=ui,s=g.data,bag=s.bag
 let active=bag.equipped['weapon'+s.hero],note=''
 function redraw(){
  content.replaceChildren()
  const item=gear.find(a=>a.id===active),rank=bag.rank[active],bonusName=item.stat==='atk'?'ATQ':'Vida'
  const div=(tag,cls,html)=>{const el=document.createElement(tag);el.className=cls;el.innerHTML=html;content.append(el);return el}
  div('div','stats','<b>'+s.gold+' ouro</b> <span>'+g.atk+' ATQ</span> <span>'+g.max+' Vida</span> <span>'+s.potions+' poções</span>')
  const grid=div('div','grid','')
  for(const a of gear.filter(a=>a.hero==null||a.hero===s.hero)){
   const el=document.createElement('button')
   el.className='slot'+(a.id===active?' focus':'')+(bag.rank[a.id]==null?' lock':'')
   el.setAttribute('aria-label',a.family+' • '+a.name);el.title=a.name+' • '+a.source
   el.innerHTML=graphic(a)+'<span>'+(a.hero!=null?a.family:['Túnica','Couraça','Medalha','Anel'][a.ico===7?0:a.ico===5?1:a.ico===6?2:3])+'</span>'+(equipped(s,a)?'<b>✓</b>':'')
   el.onclick=()=>{active=a.id;note='';redraw()};grid.append(el)
  }
  const shop=document.createElement('button');shop.className='slot';shop.innerHTML='<i class="icon" style="--xy:'+icon(6)+'"></i><span>Loja</span>';shop.onclick=()=>open('shop');grid.append(shop)
  const equip=button(graphic(item)+'<span><strong>'+item.name+(rank==null?'':' +'+rank)+'</strong>'+item.family+' · +'+bonus(s,item)+' '+bonusName+'</span><em>'+(rank==null?'Bloqueado':equipped(s,item)?'Equipado':'Equipar')+'</em>',()=>{
   if(g.changeGear(active)){chime(724);note='Equipado • '+item.name}
   else note='Recupere vida antes de retirar a peça atual.'
   redraw()
  },'row equipped')
  equip.disabled=rank==null||equipped(s,item)
  if(rank==null)para('Como obter • '+item.source+'.')
  else if(rank>=12)para((note?note+' · ':'')+'Refino máximo atingido • +12')
  else{
   const next=rank+1
   div('p','status',note||'Refinar para +'+next+' · +'+(item.stat==='atk'?2:8)+' '+bonusName+' · Sucesso garantido')
   const gems=div('div','grid gems','')
   for(const [i,a] of stones.entries()){
    const el=document.createElement('button');el.className='slot'
    el.disabled=next>a.limit||!bag.gems[i]||s.gold<a.price
    el.setAttribute('aria-label','Refinar com '+a.name)
    el.innerHTML='<i class="icon gem" style="--xy:'+icon(i)+'"></i><span>'+a.name+'</span><b>'+bag.gems[i]+'</b><span>até +'+a.limit+'</span><span>'+a.price+' ouro</span>'
    el.onclick=()=>{if(g.changeGear(active,i)){note=a.name+' • Refino +'+next+' concluído';chime(900,.35);redraw()}}
    gems.append(el)
   }
   div('p','tiny','Toque em uma pedra para consumir uma unidade e o ouro indicado.')
  }
  button('Visitar a cidade',()=>open('town',ui.r),'row')
  button('Voltar ao jogo',close)
 }
 redraw()
}
