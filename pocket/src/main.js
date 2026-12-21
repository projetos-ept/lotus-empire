import './style.css'
import './world.css'
import './cover.css'
import {jobs,tribes} from './jobs.js'
import {townQuest,towns} from './towns.js'
import {regions,report,contractSeconds,clock} from './campaign.js'
import {weaponContract,ringContract} from './forge.js'
import {arenaName} from './encounters.js'
import {town,world,readChronicle} from './world.js'
import {lastPage,epilogue,currentStory} from './lore.js'
import {diary} from './diary.js'
import {attributes} from './stats.js'
import {journeySession,replaceJourney,saveKey} from './storage.js'
import {backups} from './backups.js'
import {frameMeter,display} from './display.js'
import {Vector2} from '@rpgjs/common'
import {Game,heroes,maxWaves,potionReserve} from './game.js'
import {loadArt,createView,frame,portrait,icon} from './render.js'
import {inventory,jobsMenu,setArt} from './panel.js'

const $=s=>document.querySelector(s)
const keys=new Set()
const meter=frameMeter()
const session=journeySession()
let stale=false,temporaryAccepted=false
let g,view,modal='cover',muted=true,ctx,toastTimer,last=0,failed=false,protectedSave=false
const msg=str=>{
 $('#toast').textContent=str;$('#toast').style.opacity=1
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').style.opacity=0,1850)
}
const pause='<path d="M4 9v6h4l5 4V5L8 9H4Z"/>'
function soundIcon(){
 $('#sound').innerHTML='<svg viewBox="0 0 24 24">'+pause+(muted?'<path d="m17 10 5 5m0-5-5 5"/>':'<path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>')+'</svg>'
 $('#sound').setAttribute('aria-label',muted?'Ativar som':'Silenciar')
}
function chime(f,length=.15,type='sine'){
 if(muted||!ctx)return
 let s=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime
 s.type=type;s.frequency.value=f;s.frequency.exponentialRampToValueAtTime(f*.72,t+length)
 a.gain.setValueAtTime(.08,t);a.gain.exponentialRampToValueAtTime(.001,t+length)
 s.connect(a);a.connect(ctx.destination);s.start();s.stop(t+length)
}
function checkForChanges(){
 // Mesmo uma aba iniciada com dados ilegíveis precisa respeitar uma
 // restauração feita em outra aba depois da abertura do jogo.
 if(stale)return true
 try{if(!session.changed())return false}catch{return false}
 stale=true
 if(!$('#boot').hidden){
  $('#arrival').textContent='Jornada atualizada em outra aba.'
  $('#play').textContent='Recarregar jornada'
 }else if((!modal||modal==='menu')&&!g.over)open('conflict')
 else msg('Jornada alterada em outra aba • Salvamento suspenso')
 return true
}
function saveFailed(){
 if(!failed)msg('Salvamento indisponível • Baixe uma cópia no menu')
 failed=true
}
function emit(k,p,n){
 view?.effect(k,p,n)
 if(k==='save'){
  if(g){
   const ready=g.data.towns.findIndex((q,i)=>q.active&&townQuest(g.data,i)?.ready)
   $('#town').classList.toggle('ready',ready>=0)
   $('#town').onclick=()=>open('town',ready>=0?ready:g.region)
  }
  if(g&&!protectedSave&&!stale){
   try{
    const write=session.save(g.data)
    if(!write)checkForChanges()
    else write.then(()=>{failed=false}).catch(saveFailed)
   }catch{saveFailed()}
  }
 }else if(k==='info')msg(p)
 else if(k==='gear'){msg('Mochila • '+p+' disponível')}
 else if(k==='level'){
  bindTray();msg('Nível '+p+' • +'+(5*n)+' pontos de atributos (P)');chime(950,.5)
  if(p>=3&&p-n<3)open('jobs')
 }
 else if(k==='cast')chime(385,.13,'triangle')
 else if(k==='hit')chime(133,.12,'triangle')
 else if(k==='alarm')chime(116,.8,'triangle')
 else if(k==='hurt')chime(88,.25,'triangle')
 else if(k==='loot'||k==='heal'||k==='wave'||k==='dash')chime(k==='loot'?790:505,.32)
 else if(k==='enter'){chime(277,.55);msg('Santuário • Evite os círculos vermelhos')}
 else if(k==='lost')setTimeout(()=>{if(g.over)open('lost')},890)
 else if(k==='advance'){chime(965,.9);msg(g.data.campaign.done?'O lótus voltou a florescer':'Novo contrato • '+report(g.data.campaign).title)}
 else if(['shop','win'].includes(k))open(k)
}
function bindTray(){
 const hero=g.hero
 $('#portrait canvas')?.remove()
 $('#portrait').prepend(portrait(g.avatar,g.data.lvl))
 $('#hero').textContent=tribes[g.avatar][1];$('#job').textContent=hero.job.name
 $('#tray').replaceChildren()
 hero.skills.forEach((skill,i)=>{
  let el=document.createElement('button')
  el.className='skill';setArt(el,g.data.hero,i)
  el.title=(i+1)+' • '+skill.name+(skill.cost?' • '+skill.cost+' de energia':'')
  el.setAttribute('aria-label',skill.name)
  el.innerHTML='<span class="timer"></span><kbd>'+(i+1)+'</kbd>'+(i===4?'<i></i>':'')
  el.onclick=()=>g.use(i,dir());$('#tray').append(el)
 })
 $('#bag').style.setProperty('--xy',icon(7))
}
const set=(sel,s)=>{let n=$(sel);if(n&&n.textContent!==String(s))n.textContent=s}
function bar(sel,cur,max){
 $(sel+' div').style.width=Math.min(100,100*cur/max)+'%'
 set(sel+' span',Math.ceil(cur)+' / '+max)
}
let lastQuest=-1,lastSecond=-1
function hud(){
 const s=g.data
 set('#job',g.job?.name||(s.lvl>=3?'Evoluir ↑':g.hero.job.name))
 set('#coins span',s.gold);set('#level',s.lvl)
 bar('#profile .life',g.life,g.max);bar('.mana',g.mana,g.maxMana);bar('.xp',s.xp,g.need)
 $('#profile').classList.toggle('points',g.points.reduce((a,b)=>a+b,0)<g.budget)
 set('#area small','LOTUS EMPIRE  ·  FASE '+(g.encounter.stage+1))
 set('#zone',s.zone?'Santuário do selo':arenaName(g.encounter))
 const index=s.campaign.done?30:s.campaign.index,second=Math.floor(s.campaign.seconds)
 if(lastQuest!==index||lastSecond!==second){
  const quest=$('#quest')
  if(lastQuest!==index)set('#quest strong',s.campaign.done?'Lótus restaurado':report(s.campaign).title.split(' · ')[1])
  lastQuest=index;lastSecond=second
  const start=index?contractSeconds(index-1):0
  const end=contractSeconds(Math.min(29,index))
  const fill=s.campaign.done?1:Math.min(1,Math.max(0,(second-start)/(end-start)))
  quest.style.setProperty('--elapsed',fill)
  quest.classList.toggle('charged',fill===1)
  quest.title='Seguir objetivo'+(s.campaign.done?'':second>=end?' · Tempo cumprido · Confira as metas no mapa (M)':' · Faltam '+clock(end-second)+' de atividade')
 }
 set('#task',s.zone&&g.enemies.length?'Vença o chefe':g.objective);set('#progress',s.zone?'›':s.dead.length+'/5')
 $('#hunt').hidden=!!s.zone||(!g.enemies.length&&s.wave>=maxWaves)
 if($('#hunt').getAttribute('aria-pressed')!==String(g.hunting))$('#hunt').setAttribute('aria-pressed',String(g.hunting))
 set('#hunt',g.hunting?'■ Parar · Onda '+s.wave+'/'+maxWaves:'▷ Caça contínua')
 const facingBoss=!!(s.zone&&g.enemies.length)
 $('#boss').style.display=facingBoss?'block':'none'
 $('#area').hidden=facingBoss
 if(s.zone&&g.enemies.length){set('#boss strong',g.enemies[0].name);bar('#boss .life',g.enemies[0].hp,g.enemies[0].max)}
 g.cd.forEach((cd,i)=>set('.skill:nth-child('+(i+1)+') .timer',cd>.05?(cd<1?cd.toFixed(1):Math.ceil(cd)):''))
 set('.skill i',s.potions)
}
function close(){
 const cover=!$('#boot').hidden
 // Se a mudança chegou durante um painel, preserve a edição até o jogador
 // sair dele. Antes de retomar a luta, avise que esta aba parou de salvar.
 if(!cover&&stale&&!temporaryAccepted&&!g.over){open('conflict');return}
 modal=cover?'cover':''
 $('#veil').hidden=true;$('#boot').inert=false;$('#hud').inert=cover
 keys.clear();last=performance.now();hud()
 if(cover)$('#read').focus({preventScroll:true})
}
function showCover(resuming){
 const s=g.data
 if(resuming&&$('#boot').hidden)emit('save')
 keys.clear();modal='cover';$('#veil').hidden=true;$('#hud').inert=true
 $('#boot').hidden=false;$('#boot').inert=false
 $('#play').textContent=resuming?'Continuar':'Iniciar jornada'
 $('#arrival').classList.toggle('error',protectedSave)
 $('#arrival').textContent=protectedSave?'Não foi possível ler a jornada. Progresso protegido. Esta partida será temporária.':
   resuming?tribes[g.avatar][1]+' · Nível '+s.lvl+' · '+(s.campaign.done?'Lótus restaurado':'Ciclo '+(s.round+1)):'Há sete dias, o rio corre ao contrário.'
 $('#read').textContent=resuming?'Crônicas do Império':'Ler prólogo'
 $('#play').disabled=$('#read').disabled=false
 $('#read').onclick=()=>open('chronicle',resuming?lastPage(s.campaign):0)
 $('#play').onclick=()=>{
  if(checkForChanges()){location.reload();return}
  $('#boot').hidden=true;close();emit('save')
  if(s.won)open('win')
  else if(!resuming)msg('Nalin • Fale com Arun ou visite Leela na cidade (V)')
 }
 if(stale){$('#arrival').textContent='Jornada atualizada em outra aba.';$('#play').textContent='Recarregar jornada'}
}
async function restore(data){
 // Confirmações antigas não podem substituir uma jornada que o jogador
 // ainda não viu. A conferência também cobre o instante antes de storage.
 if(checkForChanges()){temporaryAccepted=false;open('conflict');return}
 await replaceJourney(data)
 session.follow()
 protectedSave=false;failed=false;stale=false;temporaryAccepted=false
 g.data=data;g.pending=0
 view.effect('enter')
 g.load();bindTray();close()
 if(data.won)open('win')
 else msg('Jornada restaurada • '+tribes[g.avatar][1])
}
const panels={map:'Mapa do mundo',town:'Cidade',market:'Mercado',quests:'Missões',jobs:'2ª profissão',help:'Como jogar',heroes:'Escolha seu herói',bag:'Mochila e refino',shop:'Mestre Arun',win:'Caçada concluída',lost:'O vale chama',menu:'Jogo pausado',reset:'Apagar esta jornada?'}
function open(id,r=g.region,npc=''){
 const s=g.data
 if(g.over)id='lost'
 $('#veil section').classList.toggle('wide',['map','heroes','town'].includes(id))
 keys.clear();modal=id;$('#veil').hidden=false;$('#close').hidden=g.over||(id==='conflict'&&!temporaryAccepted)
 $('#hud').inert=true;$('#boot').inert=true
 set('#overline',id==='chronicle'?'CRÔNICAS DO IMPÉRIO':'LOTUS EMPIRE   •   CICLO '+(s.round+1));set('#title',npc?(id==='bag'?'Forja de '+npc:npc+' · Boticária'):panels[id])
 const content=$('#content');content.replaceChildren()
 const para=t=>{let e=document.createElement('p');e.textContent=t;content.append(e)}
 function button(t,go,cls='primary'){
  const b=document.createElement('button');b.className=cls;b.innerHTML=t;b.onclick=go;content.append(b);return b
 }
 const ui={para,button,content,open,close,chime,msg,r,title:t=>set('#title',t)}
 if(id==='chronicle')readChronicle(g,ui,r,!$('#boot').hidden)
 else if(id==='display')display(ui,view,meter,$('#scene'))
 else if(id==='backups')backups(g,ui,restore,failed||protectedSave||stale)
 else if(id==='conflict'){
  ui.title('Jornada atualizada em outra aba')
  para('O salvamento desta aba foi suspenso para proteger a jornada mais recente. Guarde uma cópia em JSON antes de sair. Recarregue para importar ou reiniciar.')
  button('Guardar uma cópia desta aba',()=>open('backups'))
  button('Recarregar e descartar as mudanças desta aba',()=>location.reload(),'row')
  button('Continuar sem salvar',()=>{temporaryAccepted=true;close()},'row')
 }
 else if(id==='diary'){ui.title('Diário de combate');diary(g,ui)}
 else if(id==='stats'){
  ui.title('Atributos')
  attributes(g,ui)
 }else if(id==='map')world(g,ui,r)
 else if(['town','market','quests'].includes(id))town(g,ui,id,r)
 else if(id==='bag')inventory(g,ui)
 else if(id==='jobs')jobsMenu(g,ui)
 else if(id==='menu'){
  if(stale)button('Salvamento suspenso · Ver opções',()=>open('conflict'),'row')
  button('Continuar',close)
  button('Salvamento local',()=>open('backups'),'row')
  button('Mapa e contratos',()=>open('map'),'row')
  button('Crônicas do Império',()=>open('chronicle',lastPage(s.campaign)),'row')
  button('Diário de combate',()=>open('diary'),'row')
  button('Desempenho',()=>open('display'),'row')
  button('Visitar a cidade',()=>open('town'),'row')
  button('Heróis e atributos',()=>open('heroes'),'row')
  button('Distribuir pontos',()=>open('stats'),'row')
  button('Guia de jogo',()=>open('help'),'row')
  button('Mochila e melhorias',()=>open('bag'),'row')
  if(s.won)button('Próximo ciclo',()=>open('win'),'row')
  button('Voltar à capa',()=>showCover(true),'row')
  button('Reiniciar jornada',()=>open('reset'),'row')
  para(stale?'Outra aba atualizou a jornada. Esta aba está em modo temporário.':protectedSave?'O salvamento anterior está protegido. Para substituí-lo, importe uma cópia ou reinicie a jornada.':failed?'O navegador não permitiu salvar. Baixe uma cópia em Salvamento local.':'Progresso salvo neste navegador após vitórias, compras e trocas de área. A vida volta ao recarregar.')
 }else if(id==='reset'){
  para('O nível, o ouro e as melhorias serão zerados. O jogo guarda uma única jornada anterior neste navegador.')
  button('Manter progresso',close)
  button('Começar de novo',async()=>{
   try{await restore(new Game().data)}
   catch{para('Não foi possível salvar. A jornada atual foi mantida.')}
  },'row')
 }else if(id==='heroes'){
  para('Nível '+s.lvl+' • '+s.xp+' / '+g.need+' experiência • '+g.atk+' ataque')
  const actions=document.createElement('div');actions.className='stat-tools';content.append(actions)
  actions.append(button('Atributos · '+(g.budget-g.points.reduce((a,b)=>a+b,0))+' livres',()=>open('stats')),button('2ª profissão e habilidades',()=>open('jobs'),'row'))
  const roster=document.createElement('div');roster.className='roster';content.append(roster)
  for(const n of [0,4,1,5,2,6,3,7]){
   const i=n%4,h=heroes[i],[tribe,name]=tribes[n]
   const specialty=jobs[i][s.jobs[n]]?.name||jobs[i].map(j=>j.name).join(' / ')
   const role=['Vanguarda · defesa e corte','Precisão · alcance e agilidade','Magia · dano em área e cura','Suporte · golpes e purificação'][i]
   const b=button('<canvas width="160" height="172"></canvas><span><strong>'+name+' · '+h.job.name+'</strong><b>Casa '+tribe+'</b> · '+role+'<br>'+specialty+'</span>',()=>{
    if(g.avatar!==n){
     const fraction=g.life/g.max,mp=g.mana/g.maxMana;s.alt=n>=4;s.hero=i;g.life=g.max*fraction;g.mana=g.maxMana*mp
     g.hero.skills.forEach((a,i)=>g.bar.slots[i]=a)
     g.shots=[];g.guard=g.shield=g.haste=g.combo=g.dash=g.inv=g.antidote=g.player.cast=g.player.strike=0
     g.cancel();bindTray();emit('save')
    }
    if(s.lvl>=3&&!g.job)open('jobs');else close()
   },n===g.avatar?'row selected':'row')
   b.dataset.avatar=n;roster.append(b)
   frame(b.querySelector('canvas').getContext('2d'),n,80,169,152,s.lvl)
  }
  para('A jornada é compartilhada. Cada herói tem seus próprios atributos e escolhe a segunda profissão no nível 3.')
 }else if(id==='shop'){
  if(!npc)para(s.campaign.done?'“Amanhã é a vez de Leela tocar o sino. Quero ouvi-lo aqui da margem.”':[
   '“Quando puxei a corda, ouvi o rio passar debaixo dos meus pés. Leela conhece o bronze melhor do que eu. Procure minha filha em Nalin.”',
   '“Kavi reconhece cada barco pelo som do casco. Pergunte a ele qual voltou vazio.”',
   '“Eu vi a luz do palácio naquela noite. Rina pode mostrar o que ela dizia.”',
   '“O gelo guardou minha pergunta. Não sei se quero que Leela ouça a resposta.”',
   '“Leela levou a corda até Chandri. Quando ela der o sinal, estarei aqui.”'
  ][g.region])
  para('Ouro  '+s.gold+'   •   Ataque  '+g.atk+'   •   Vida máxima  '+g.max)
  for(const [k,title,d,ico] of [['boost','Pedra do sol','+4 de ataque',8],['ward','Talismã de lótus','+20 de vida máxima',4],['potions','Poção de vida','Recupera 55% da vida',6]]){
   let b=button('<i class="icon"></i><span><strong>'+title+' × '+s[k]+'</strong>'+d+'</span><em>'+g.price(k)+' ouro</em>',()=>{if(g.buy(k)){chime(672);open(id,r,npc)}},'row')
   b.querySelector('.icon').style.setProperty('--xy',icon(ico));b.disabled=s.gold<g.price(k)
  }
  para('Toque para comprar. As melhorias são equipadas na hora.')
  button('Mochila e refino',()=>open('bag'))
  button('Voltar à cidade',()=>open('town',r),'row')
  button('Voltar ao jogo',close,'row')
 }else if(id==='lost'){
  para(s.zone?'O chefe marca o chão antes de atacar. Saia dos círculos ou use a quarta habilidade para escapar.':'Aproxime-se de uma fera por vez. Use o terceiro atalho para se proteger e o quinto para beber uma poção.')
  para(s.defeats>=10?'Uma nova fase será aberta com os objetivos mantidos.':'Tentativas nesta fase • '+s.defeats+' de 10')
  button('Voltar à área',()=>{g.load();close()})
 }else if(id==='win'){
  if(s.campaign.done){
   ui.title('O lótus floresceu')
   epilogue.forEach(para)
   para('Fim da campanha • 30 contratos • '+report(s.campaign).time+' de atividade • '+s.campaign.bosses+' chefes')
  }else{
   para('Campanha • '+report(s.campaign).title+' • '+report(s.campaign).time+' de atividade')
   para(currentStory(s.campaign))
   para(report(s.campaign).objective.replace(regions[g.region].boss,'o próximo chefe'))
  }
  const potions=s.chestPotions??2
  para('Baú · 85 de ouro e 2 Prajati'+(potions?' · +'+potions+(potions===1?' poção':' poções'):' · Reserva de poções completa')+'.')
  if(s.bag.rank.w04==null)para('As armas Forbidden chegam no baú ao concluir o contrato '+weaponContract+'.')
  else if(s.bag.rank.ring==null)para('Armas Forbidden disponíveis na mochila. O Anel da noite chega no baú ao concluir o contrato '+ringContract+'.')
  else para('Armas Forbidden e Anel da noite disponíveis na mochila.')
  button(s.campaign.done?'Continuar explorando':'Iniciar ciclo '+(s.round+2),()=>{g.next();close()})
  const request=townQuest(s,g.region)
  button('<span><strong>'+towns[g.region].master+' · '+request.name+'</strong>'+(request.active?request.objective:'Pedido disponível em '+towns[g.region].name)+'</span><em>'+(request.ready?'Entregar':'Ver pedido')+'</em>',()=>open('quests',g.region),'row')
  button('Mapa e contratos',()=>open('map'),'row')
  button('Visitar a cidade',()=>open('town'),'row')
  button('Ver equipamentos',()=>open('bag'),'row')
  button('Rever o templo',close,'row')
 }else if(id==='help'){
  content.innerHTML='<div class="help"><p><b>Movimento</b> · Toque no chão ou use WASD e as setas. Selecione uma fera para se aproximar e atacar em sequência. Mover interrompe o combate automático.</p><p><b>Missão</b> · Toque no objetivo para seguir o próximo alvo. Vença as cinco feras, entre pelo portal, derrote o chefe e abra o baú.</p><p><b>Mundo</b> · M abre o mapa e os 30 contratos da campanha. V abre a cidade. Visite o mestre de missões antes de caçar, depois volte para receber a recompensa. O mercado vende pedras e poções.</p><p><b>Atalhos</b> · 1 ou espaço ataca, 2 atinge a área ao redor, 3 protege ou cura, 4 esquiva e 5 bebe uma poção. A esquiva usa a direção do movimento ou se afasta da marca do chefe.</p><p><b>Heróis</b> · Toque no retrato ou use C. Escolha a segunda profissão no nível 3. Abra a mochila com B para equipar ou refinar. Esc pausa e H abre este guia.</p></div>'
  para('F ativa a caça contínua. Você ataca até dez ondas, com uma fera de elite por grupo a partir da segunda. Cada onda extra recupera 18% de vida e 20 de energia. Use suas técnicas e poções. Mover-se manualmente encerra a sequência. O portal leva ao chefe.')
  para('A fase muda após cada vitória ou após dez derrotas. Os biomas se alternam dentro da região atual. A caça de escaravelhos vale como javalis, escorpiões como najas e corujas como tigres. A família indica qual material a missão recebe.')
  para('Pressione P ou abra o retrato e escolha Atributos. Distribua cinco pontos por nível. Confira a prévia antes de confirmar.')
  para('A linha dourada sob o objetivo marca o tempo de atividade do contrato. Quando ficar verde, confira os abates e a coleta no mapa. Feras, chefes e baús repõem até '+potionReserve+' poções. A botica vende unidades extras.')
  para('L abre as Crônicas do Império. J mostra o Diário de combate por herói. Use G ou Salvamento local na pausa para baixar ou importar uma cópia da jornada.')
  button('Entendi',close)
 }
 $('#veil section').scrollTop=0
 const focus=content.querySelector('.diary-heroes [aria-pressed=true]')||content.querySelector('button:not([disabled])')
 focus?.focus({preventScroll:true})
}
function dir(){
 const on=(a,b)=>Number(keys.has(a)||keys.has(b))
 const x=on('d','arrowright')-on('a','arrowleft'),y=on('s','arrowdown')-on('w','arrowup')
 if(x||y)return new Vector2(x+y,y-x).normalize()
}
function bind(){
 addEventListener('resize',()=>meter.reset())
 $('#hunt').onclick=()=>g.toggleHunt()
 $('#map').onclick=()=>open('map');$('#town').onclick=()=>open('town')
 $('#profile').onclick=()=>open('heroes');$('#menu').onclick=()=>open('menu');$('#quest').onclick=()=>g.go(g.goal)
 $('#bag').onclick=$('#coins').onclick=()=>open('bag');$('#book').onclick=()=>open('help')
 $('#close').onclick=close;$('#veil').onclick=e=>{if(!g.over&&e.target===$('#veil'))close()}
 soundIcon();$('#sound').onclick=()=>{ctx??=new AudioContext();ctx.resume();muted=!muted;soundIcon();chime(690)}
 $('#scene').onpointerdown=e=>{if(!modal&&e.button===0)g.go(view.pointer(e.clientX,e.clientY))}
 addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const k=e.key.toLowerCase()
  if(modal==='cover'){
   if(k==='enter'&&!e.repeat&&document.activeElement!==$('#read')){e.preventDefault();$('#play').click()}
   return
  }
  if(k==='escape'){if(!g.over)modal?close():open('menu');return}
  if(modal||g.over)return
  if(k==='f'&&!e.repeat){g.toggleHunt();return}
  if(k==='p'&&!e.repeat){open('stats');return}
  if(k==='l'&&!e.repeat){open('chronicle',lastPage(g.data.campaign));return}
  if(k==='j'&&!e.repeat){open('diary');return}
  if(k==='g'&&!e.repeat){open('backups');return}
  if([' ','arrowright','arrowup','arrowdown','arrowleft'].includes(k))e.preventDefault()
  keys.add(k)
  if(e.repeat)return
  if(k===' ')g.use(0);else if(/^[1-5]$/.test(k))g.use(Number(k)-1,dir())
  else if(k==='m')open('map');else if(k==='v')$('#town').click();else if(k==='h')open('help');else if(k==='c')open('heroes');else if(k==='b')open('bag')
 })
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 addEventListener('blur',()=>keys.clear())
 addEventListener('storage',e=>{if(e.key===saveKey||e.key===null)checkForChanges()})
 addEventListener('pagehide',()=>{if($('#boot').hidden)emit('save')})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('#boot').hidden){emit('save');if(!modal)open('menu')}})
}
function loop(t){
 const dt=Math.max(0,Math.min(.12,(t-last)/1000));last=t
 if(!modal&&!document.hidden){meter.frame(t);g.step(dt,dir());view.draw(dt);hud()}
 else meter.pause()
 requestAnimationFrame(loop)
}
async function start(){
 document.body.classList.remove('starting')
 const web=location.protocol==='https:'||location.protocol==='http:'
 $('#arrival').classList.add('loading')
 let save
 try{save=session.read()??undefined}
 catch{protectedSave=true}
 await loadArt(web,(done,total)=>{
  $('#arrival').textContent='Preparando o vale · '+done+' de '+total
  $('#play').textContent='Carregando '+Math.floor(done/total*100)+'%'
 })
 try{g=new Game(save,emit)}catch(error){
  if(!save)throw error
  protectedSave=true;save=undefined;g=new Game({},emit)
 }
 view=createView($('#scene'),g)
 $('#arrival').classList.remove('loading')
 bindTray();bind();hud();view.draw(0);showCover(!!save);last=performance.now();requestAnimationFrame(loop)
}
start().catch(e=>{
 console.error(e)
 $('#arrival').classList.add('error')
 $('#arrival').textContent=location.protocol==='file:'?'Verifique se o ZIP foi extraído por completo.':'Não foi possível abrir o vale. Verifique a conexão e tente novamente.'
 $('#play').textContent='Tentar novamente'
 $('#play').disabled=false
 $('#play').onclick=()=>location.reload()
})
