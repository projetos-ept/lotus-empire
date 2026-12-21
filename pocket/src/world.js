import {regions,report,clock,contractSeconds} from './campaign.js'
import {arenaName,forms} from './encounters.js'
import {towns,stock,buyTown,townQuest,takeQuest,unlocked} from './towns.js'
import {chronicle, currentStory, lastPage, restored} from './lore.js'

const pins=[[26,70],[39,54],[51,40],[66,32],[83,17]]
function panorama(r){
 const art=document.createElement('div')
 art.className='panorama'
 art.style.backgroundImage='url("./cidades'+(r<3?1:2)+'.png")'
 art.style.backgroundSize=r<3?'100% 302%':'100% 202%'
 art.style.backgroundPosition='center '+[0,50,100,0,100][r]+'%'
 return art
}
export function readChronicle(g,ui,page,onCover){
 const {content,open,close,button,title}=ui
 const c=g.data.campaign,last=lastPage(c),entry=chronicle(c,page)
 title(entry.title)
 const book=document.createElement('article')
 book.className='chronicle'
 const tag=document.createElement('strong')
 tag.textContent=entry.tag
 book.append(panorama(entry.region),tag)
 for(const line of entry.lines){
  const p=document.createElement('p')
  p.textContent=line
  book.append(p)
 }
 const nav=document.createElement('div')
 nav.className='pages'
 const jump=(label,dest)=>{
  const b=document.createElement('button')
  b.textContent=label
  b.disabled=dest===page||dest<0||dest>last
  b.onclick=()=>open('chronicle',dest)
  nav.append(b)
 }
 jump('‹ Anterior',page-1)
 if(last>1)jump(page===last?'Prólogo':'Atual',page===last?0:last)
 jump('Próxima ›',page+1)
 content.append(book,nav)
 button(onCover?'Voltar à capa':'Voltar ao jogo',close)
}
export function world(g,ui,r){
 const {button,open,close,content,para,title}=ui,s=g.data,log=report(s.campaign)
 const area=regions[r],place=towns[r],free=unlocked(s,r)
 title('Mapa do mundo')
 const chart=document.createElement('div')
 chart.className='chart'
 chart.innerHTML='<img src="./mapa.png" alt="Vale de Âmbara, Império do Lótus">'
 content.append(chart)
 for(const [i,[x,y]] of pins.entries()){
  const pin=document.createElement('button')
  pin.textContent=i+1
  pin.title=regions[i].name+' · '+towns[i].name
  pin.setAttribute('aria-label',pin.title)
  pin.setAttribute('aria-pressed',i===r)
  pin.className='pin'+(g.region===i?' here':'')+(!unlocked(s,i)?' sealed':'')
  pin.style.left=x+'%';pin.style.top=y+'%'
  pin.onclick=()=>open('map',i);chart.append(pin)
 }
 const detail=document.createElement('div')
 detail.className='route'
 const e=g.encounter
 const completed=r<g.region||s.campaign.done
 detail.innerHTML='<strong>'+area.name+'</strong> · '+(completed?'Restaurada':free?'Região atual':'Selada')+'<br>'+(completed?restored[r]:area.story)+'<br><b>Contratos '+(6*r+1)+' a '+(6*r+6)+'</b>'
 if(r===g.region)detail.innerHTML+='<br>Fase '+(e.stage+1)+' · '+arenaName(e)+' · '+g.bossName+' · '+forms[e.boss]
 content.append(detail)
 button(free?'Visitar '+place.name:'Complete o contrato '+(6*r)+' para visitar '+place.name,()=>open('town',r)).disabled=!free
 const journal=document.createElement('div')
 journal.className='journal'
 const index=s.campaign.index,limit=contractSeconds(index),start=index?contractSeconds(index-1):0
 journal.innerHTML='<strong>'+(s.campaign.done?'O lótus floresceu':log.title)+'</strong><b>'+log.time+' / '+clock(limit)+'</b><progress aria-label="Tempo de atividade do contrato" value="'+Math.max(0,Math.min(limit,s.campaign.seconds)-start)+'" max="'+(limit-start)+'"></progress>'+log.objective.replace(regions[g.region].boss,g.bossName)
 content.append(journal)
 const clue=document.createElement('p')
 clue.textContent=currentStory(s.campaign)
 journal.append(clue)
 button('Crônicas do Império',()=>open('chronicle',lastPage(s.campaign)),'row')
 button(s.won?'Ver recompensa':'Seguir objetivo em '+regions[g.region].name,()=>{close();g.go(g.goal)},'row')
 para('Os primeiros contratos pedem 5, 20 e 45 minutos acumulados. O último exige 30 horas. Cumpra as metas e vença um chefe para avançar. Combate e exploração contam. Menus e abas em segundo plano pausam a jornada.')
}
export function town(g,ui,id,r){
 const {button,open,close,content,para,title,chime,msg}=ui,s=g.data
 if(!unlocked(s,r))return open('map',r)
 const place=towns[r],q=townQuest(s,r)
 const back=()=>button('Voltar a '+place.name,()=>open('town',r),'row')
 if(id==='town'){
  title(place.name)
  const art=panorama(r)
  content.append(art)
  const services=[
   [place.smith,'Forja','bag'],[place.merchant,'Mercado','market'],
   [['Ila','Veda','Indu','Soma','Kanti'][r],'Boticária','shop'],[place.master,q.ready?'Entregar':'Missões','quests']
  ]
  const grid=document.createElement('div');grid.className='services';content.append(grid)
  services.forEach(([person,role,menu],i)=>{
   const action=()=>open(menu,r,person)
   const b=button('<strong>'+person+'</strong>'+role,action,'service')
   grid.append(b)
   const mark=document.createElement('button')
   mark.className='dot'+(i===3?' questdot':'')
   mark.textContent=['⚒','◆','✚',q.active&&!q.ready?'…':'!'][i]
   mark.title=person+' · '+role
   mark.setAttribute('aria-label',mark.title)
   mark.onclick=action;mark.style.left=(r<3?[14,37,62,84.5]:[12.4,36,61.5,84.5])[i]+'%';art.append(mark)
  })
  para(r<g.region||s.campaign.done?restored[r]:place.story)
  button('<span><strong>'+q.name+'</strong>'+(q.active?q.objective:'Missão disponível · Fale com '+place.master)+'</span><em>'+(q.ready?'Entregar':'Ver missão')+'</em>',()=>open('quests',r),'row')
  button('Mapa do mundo',()=>open('map',r),'row')
  button(s.won?'Ver espólios':'Voltar à caçada',s.won?()=>open('win'):close)
 }else if(id==='market'){
  title(place.merchant+' · Mercado')
  para(place.name+' · '+s.gold+' ouro · '+s.potions+' poções')
  for(const item of stock(s,r)){
   const el=button('<span><strong>'+item.name+'</strong>'+item.description+'</span><em>'+item.price+' ouro</em>',()=>{
    const max=g.max
    if(!buyTown(s,r,item.id))return
    g.life=Math.min(g.max,g.life+g.max-max)
    g.emit('save');chime(714);open(id,r)
    const note=document.createElement('p');note.className='status';note.textContent=item.name+' · Compra realizada';content.prepend(note)
   },'row')
   el.dataset.offer=item.id;el.disabled=!item.available||item.price>s.gold
  }
  para('Conclua missões locais para liberar novas mercadorias. Entregas nesta cidade • '+q.count)
  back()
 }else if(id==='quests'){
  title(q.name)
  para(place.master+' · '+place.name)
  const note=document.createElement('div')
  note.className='journal dialogue'
  note.innerHTML='<strong>'+q.text+'</strong><p>'+q.objective+'</p><b>Recompensa</b> '+q.reward
  content.append(note)
  para('Missões entregues nesta cidade • '+q.count)
  para('Escaravelhos contam como javalis, escorpiões como najas e corujas como tigres.')
  if(!q.active||q.ready){
   button(q.ready?'Entregar missão':'Aceitar missão',()=>{
    if(!takeQuest(s,r))return
    g.emit('save');chime(930,.35)
    if(q.ready){
     content.replaceChildren();title('Missão concluída')
     para(q.name+' · '+place.master)
     para('Você recebeu '+q.reward+'.')
     button('Próxima missão',()=>open(id,r));back()
    }else{open(id,r);msg('Missão aceita • '+q.name)}
   })
  }else button(s.won?'Iniciar próxima caçada':'Seguir alvo',()=>{if(s.won)g.next();close();g.go(g.goal)})
  back()
 }
}
