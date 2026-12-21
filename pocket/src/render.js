import {project,floor,anchor,afflictions,projectileRadius} from './game.js'
import {clamp} from '@rpgjs/common'
import {rects} from './sprites.js'
import {frames} from './frames.js'
import {avir} from './avir.js'
import {directional} from './directional.js'
import {attackOffset,drawFacing,drawTrail} from './attack-view.js'
import {mira} from './mira.js'
import {chefes} from './chefes.js'
import {floorTiles} from './tiles.js'
import {extra} from './extra.js'
import {dragonMask,dragonBlock} from './dragon-mask.js'
import {drawArena,drawMotes} from './arenas.js'
import {pixelRatio,resolution} from './display.js'

const tau=Math.PI*2
// Projete o raio de dano na diagonal horizontal do piso.
const reach=projectileRadius*Math.SQRT1_2
const projectileWidth=project({x:reach,y:-reach})[0]-project({x:0,y:0})[0]
const art={}
const loading=new Map(),failedAt=new Map()
const file=id=>'./'+id+'.png'
function readImage(id,attempt=0){
 return new Promise((resolve,reject)=>{
  const image=new Image()
  const timer=setTimeout(()=>finish(false),15000)
  function finish(ok){
   clearTimeout(timer)
   image.onload=image.onerror=null
   if(ok)resolve(image)
   else{
    image.removeAttribute('src')
    reject(new Error('Falha ao abrir '+id))
   }
  }
  image.onload=()=>finish(image.naturalWidth>0)
  image.onerror=()=>finish(false)
  image.src=file(id)+(attempt?'?retry='+Date.now():'')
 })
}
function fetchArt(id){
 if(art[id])return Promise.resolve(art[id])
 if(!loading.has(id)){
  const load=readImage(id).catch(()=>readImage(id,1)).then(image=>{
   art[id]=image
   failedAt.delete(id)
   return image
  }).finally(()=>loading.delete(id))
  loading.set(id,load)
 }
 return loading.get(id)
}
// Na web, uma animação que chegou atrasada não impede entrar na partida.
// Enquanto ela carrega, usamos a pose da folha básica do campo.
function optional(id){
 if(!art[id]&&!loading.has(id)&&Date.now()-(failedAt.get(id)||0)>30000)
  fetchArt(id).catch(()=>failedAt.set(id,Date.now()))
 return art[id]
}
// Essas folhas trazem a própria reação e queda, sem sequência em queda.png.
const independent={avir,...extra,...directional}
const heroSheets=['avir','mira','iri','ravi','tara','dev','surya','maya']

// Das seis folhas novas, mantenha só a do herói ativo. Durante a troca ou
// em caso de erro, a folha de evolução já carregada mantém o herói visível.
let selectedId,selectedImage
function heroActor(avatar){
 const id=heroSheets[avatar]
 if(id!==selectedId){
  if(selectedImage){
   delete art[selectedId]
   selectedImage.removeAttribute('src')
   selectedImage=null
  }
  selectedId=id
  if(directional[id]){
   const image=new Image()
   selectedImage=image
   image.src='./'+id+'.png'
   const ready=image.decode?image.decode():new Promise((ok,fail)=>{image.onload=ok;image.onerror=fail})
   ready.then(()=>{
    if(selectedImage===image)art[id]=image
   },()=>{
    if(selectedImage===image)console.warn('Não foi possível carregar a folha direcional de '+id+'.')
   })
  }else optional(id)
 }
 return art[id]?id:null
}
// O halo fica atrás do corpo. Os tons de alerta no chão ficam reservados ao combate.
const regalia=[
 {light:'#60bfff',tone:'#367eff',filter:'saturate(1.25)',tips:9},
 {light:'#a5ff92',tone:'#30c470',filter:'hue-rotate(-69deg)',tips:8},
 {light:'#ffe78c',tone:'#ff9526',filter:'sepia(.87) saturate(2.3)',tips:19},
 {light:'#d5faff',tone:'#71eaff',filter:'saturate(.55) brightness(1.22)',tips:7},
 {light:'#ecd5ff',tone:'#b06cff',filter:'hue-rotate(68deg) saturate(.75)',tips:0}
]
export async function loadArt(web=false,progress=()=>{}){
 const ids=web?['vale','atores']:['vale','templo','atores','icones','tecnicas','pedras','armas','luvas','vfx0','vfx1','jade','sol','gelo','avir',...Object.keys(frames),...Object.keys(extra)]
 let count=0
 progress(0,ids.length)
 await Promise.all(ids.map(async id=>{await fetchArt(id);progress(++count,ids.length)}))
 for(const [key,id] of Object.entries({pic:'icones',tech:'tecnicas',pack:'pedras',weapons:'armas',glove:'luvas'})){
  document.documentElement.style.setProperty('--'+key,'url("'+new URL(file(id),document.baseURI).href+'")')
 }
}
function sprite(ctx,id,r,x,y,size,base=r[3],skin,mask){
 const ratio=size/base,w=r[2]*ratio,h=r[3]*ratio
 if(mask)skin.touch={mask,left:x-w/2,top:y-h,w,h,step:ratio*dragonBlock}
 if(!skin){
  ctx.drawImage(art[id],...r,x-w/2,y-h,w,h)
  return
 }
 // Só os quadros usados pelo chefe atual são coloridos, uma vez por recorte.
 let pose=skin.poses.get(r)
 if(!pose){
  pose=document.createElement('canvas');pose.width=r[2];pose.height=r[3]
  const p=pose.getContext('2d'),filters='filter' in p
  p.filter=skin.style.filter
  p.drawImage(art[id],...r,0,0,r[2],r[3])
  p.filter='none';p.globalCompositeOperation='source-atop'
  p.fillStyle=skin.style.tone+(filters?'2b':'55');p.fillRect(0,0,r[2],r[3])
  skin.poses.set(r,pose)
 }
 ctx.drawImage(pose,x-w/2,y-h,w,h)
}
function touchedDragon(box,x,y){
 const u=x-box.left,v=y-box.top
 if(u<0||v<0||u>=box.w||v>=box.h)return false
 // As linhas da máscara têm até 40 bits, além do limite dos operadores bit a bit.
 const row=box.mask[Math.floor(v/box.step)]
 return Math.floor(row/2**Math.floor(u/box.step))%2===1
}
export function frame(ctx,i,x,y,size,lvl=1,pose=0){
 const id='av'+i,tier=Math.min(4,lvl-1)
 if(!art[id]){
  const r=rects[i%4===3?0:i%4]
  sprite(ctx,'atores',r,x,y,size)
  // Os retratos do menu são pintados uma única vez.
  if(optional(id)||loading.has(id)){
   const canvas=ctx.canvas
   if(canvas.id!=='scene'&&loading.has(id))loading.get(id).then(()=>{
    ctx.clearRect(0,0,canvas.width,canvas.height)
    frame(ctx,i,x,y,size,lvl,pose)
   }).catch(()=>{})
  }
  return
 }
 sprite(ctx,id,frames[id][pose][tier],x,y,size,frames[id][0][tier][3])
}
export function portrait(i,lvl){
 const c=document.createElement('canvas');c.width=c.height=180
 const id='av'+i
 function paint(){
  const [x,y,w,h]=art[id]?frames[id][0][Math.min(4,lvl-1)]:rects[i%4===3?0:i%4],crop=h*.61
  const ctx=c.getContext('2d')
  ctx.clearRect(0,0,180,180)
  ctx.drawImage(art[id]||art.atores,x+w*.53-crop/2,y+2,crop,crop,0,0,180,180)
 }
 if(!optional(id)&&loading.has(id))loading.get(id).then(paint).catch(()=>{})
 paint()
 return c
}
const names=['boar','cobra','tiger','boss']
const order={mira,...chefes}
const spirit=['#ffdda0','#6dffb7','#ffb30e','#61dcff','#df72ff']
const spellXY=[
 [[0,215,416,613,828,1041,1254],[0,199,452,609,813,1021,1254]],
 [[0,209,413,616,835,1049,1254],[0,209,418,624,836,1045,1254]]
]
export function icon(i){return [(i%3)*50,[0,47,99][Math.floor(i/3)]].join('% ')+'%'}
export function createView(canvas,g){
 const c=canvas.getContext('2d',{alpha:false})
 let economy=resolution()
 let w,h,dpi,camX=0,camY=0,zoom=1,time=0,old=-1,bossSkin
 const fx=[]
 let encounter=g.encounter,avatar=g.avatar
 const view={}
 const [gateX,gateY]=project(anchor.gate)
 function resize(){
  w=innerWidth;h=innerHeight;dpi=pixelRatio(devicePixelRatio,economy)
  canvas.width=w*dpi;canvas.height=h*dpi;old=-1
 }
 window.addEventListener('resize',resize);resize()
 function camera(dt){
  zoom=Math.max(w/1536,h/1024,Math.min(w/1390,h/865))
  if(w/h<1.15)zoom=Math.max(h/1024,Math.min(.89,w/(g.data.zone?560:473)))
  const [x,y]=project(g.player.pos)
  const width=w/zoom,height=h/zoom
  let center=x,above=height*.54
  if(g.data.zone&&g.enemies.length){
   const [bx,by]=project(g.enemies[0].pos)
   // Em retrato, abra espaço para o chefe sem levar o herói para fora da
   // câmera. Quando os dois se aproximam, o foco volta ao personagem.
   const room=Math.max(0,width/2-55)
   const shift=Math.max(0,Math.abs(bx-x)+110-width/2)
   center+=Math.sign(bx-x)*Math.min(shift,room)
   // Reserve espaço para a barra sobre o chefe, sem descer até os atalhos.
   above=clamp(y-by+185+70/zoom,above,height*.65)
  }else if(!g.data.zone&&w<400&&w<h){
   // Deixe a primeira fera e seu rótulo abaixo do objetivo e do botão de caça.
   above=Math.min(height*.65,Math.max(above,263+193/zoom))
  }
  const u=clamp(center-width/2,0,1536-width),v=clamp(y-above,0,1024-height)
  const a=g.data.zone!==old?1:1-Math.exp(-8*dt)
  camX+=(u-camX)*a;camY+=(v-camY)*a;old=g.data.zone
  // Limites em coordenadas da pintura, com dois pixels físicos de folga
  // para a suavização. Compartilhados pelo portal e pelas luzes.
  const pad=2/(dpi*zoom)
  view.left=camX-pad;view.right=camX+w/zoom+pad
  view.top=camY-pad;view.bottom=camY+h/zoom+pad
 }
 function text(str,x,y,color='#fff3d0',size=15){
  c.font='bold '+size+'px "Segoe UI",sans-serif';c.lineWidth=3.5;c.lineJoin='round';c.textAlign='center'
  c.strokeStyle='#160e0ed9';c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)
 }
 function ellipse(x,y,r,fill,stroke,width=2){
  c.beginPath();c.ellipse(x,y,r,r*.55,0,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 function light(x,y,r,color){
  let a=c.createRadialGradient(x,y,0,x,y,r)
  a.addColorStop(0,color);a.addColorStop(1,'transparent')
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function crescent(r,color){
  c.beginPath();c.arc(0,0,r,-tau/8,tau/8,true)
  c.bezierCurveTo(-.82*r,.89*r,-.82*r,-.89*r,.707*r,-.707*r)
  c.fillStyle=color;c.fill()
 }
 function halo(x,y,{region,style}){
  const {tone,light:rim,tips}=style,breath=Math.sin(time*2)
  c.save();c.translate(x,y-108)
  light(0,0,140+breath*5,tone+'b8')
  c.lineWidth=2;c.strokeStyle=rim+'cd';c.fillStyle=tone+'68'
  if(region===4){
   c.save();c.rotate(1.1+breath*.12)
   c.beginPath();c.arc(0,0,93,0,tau);c.fillStyle='#180d3ca3';c.fill();c.stroke()
   const glow=c.createLinearGradient(-98,0,55,0)
   glow.addColorStop(0,rim);glow.addColorStop(.32,tone+'af');glow.addColorStop(1,tone+'30')
   crescent(98,glow);c.restore()
  }else{
   c.save();c.rotate(-1.8+breath*.04)
   c.beginPath()
   for(let j=0;j<tips;j++){
    const tip=111+breath*4-(j%2)*13
    c.moveTo(0,-56)
    if(region===0){
     c.quadraticCurveTo(-33,-78,0,-tip);c.quadraticCurveTo(33,-78,0,-56)
    }else if(region===1){
     c.bezierCurveTo(-32,-82,8,-82,10,-tip);c.quadraticCurveTo(28,-68,0,-56)
     c.quadraticCurveTo(-4,-80,6,-91)
    }else if(region===2){
     c.lineTo(-9,-78);c.lineTo(0,-tip);c.lineTo(9,-78)
    }else{
     c.lineTo(-15,-88);c.lineTo(0,-tip);c.lineTo(15,-88);c.lineTo(0,-56);c.lineTo(0,-tip)
    }
    c.closePath();c.rotate(3.6/(tips-1))
   }
   c.fill();c.stroke();c.restore()
  }
  // Um pequeno conjunto de partículas acompanha a respiração do halo.
  for(let j=0;j<10;j++){
   const t=(time*.36+j*.37)%1,a=j*2.4+time*.4
   const px=Math.cos(a)*111,py=(region===3?t:1-t)*164-92
   c.fillStyle=j%2?rim:tone
   c.beginPath();c.arc(px,py,3.4*Math.sin(t*Math.PI),0,tau);c.fill()
  }
  c.restore()
 }
 function moonGate(open){
  const rim=open?'#fff4bd':'#cbb2ff',tone=open?'#6dfcff':'#a65dff'
  c.save();c.translate(gateX,gateY-98)
  ellipse(0,95,65,tone+'50',rim,2)
  light(0,0,122+Math.sin(time*3)*6,tone+(open?'c4':'77'))
  c.beginPath();c.ellipse(0,0,60,89,0,0,tau)
  c.fillStyle=open?'#142b68db':'#180c30e8';c.fill()
  c.strokeStyle=rim;c.lineWidth=3;c.stroke()
  c.strokeStyle=tone;c.lineWidth=2
  for(let j=0;j<6;j++){
   const a=tau*j/6+time*(open?.65:.16)
   c.beginPath();c.ellipse(0,0,68,97,0,a,a+.87);c.stroke()
   c.fillStyle=rim;c.beginPath();c.arc(68*Math.cos(a),97*Math.sin(a),4,0,tau);c.fill()
  }
  if(open){
   light(0,0,80,tone)
   for(let j=0;j<3;j++){
    const t=(time*.6+j/3)%1
    c.beginPath();c.ellipse(0,0,54*t,82*t,0,0,tau);c.stroke()
   }
  }
  c.save();c.rotate(open?-time*.7:-.4);crescent(open?26:38,rim);c.restore()
  text(open?'Portal aberto':'Portal selado',0,-112,rim,Math.max(20,15/zoom))
  c.restore()
 }
 function syncEffects(){
  // A troca de área, ciclo ou onda cria outro encontro. A troca de herói
  // interrompe só os efeitos pessoais, preservando o saque e os impactos.
  if(encounter!==g.encounter){
   fx.length=0;encounter=g.encounter
  }else if(avatar!==g.avatar){
   for(let i=fx.length-1;i>=0;i--){
    if(['cast','tech','heal','dash','wave'].includes(fx[i].k))fx.splice(i,1)
   }
  }
  avatar=g.avatar
 }
 function effect(k,p,n){
  syncEffects()
  if(k==='enter'){fx.length=0;return}
  if(!p||typeof p!=='object')return
  let [x,y]=project(p)
  // Guarde a direção do golpe de Avir ou Tara, mesmo se o herói virar depois.
  if(k==='cast')n=g.data.hero===0?g.player.dir:null
  const life=({dash:.31,hit:.64,hurt:.68,cast:.22,loot:1.35,extra:1.3,wave:.5,heal:.72,smash:.38,tech:.66,burst:.38})[k]
  if(life)fx.push({x,y,k,n,life,start:time})
 }
 const tiles=[floorTiles(0),floorTiles(1)]
 function pulse(x,y,r,color){
  c.save()
  c.beginPath()
  for(const t of tiles[g.data.zone]){
   if(Math.abs(Math.hypot(x-t.x,(y-t.y)/.55)-r)>28)continue
   let dx=t.w*.47,dy=t.h*.47
   c.moveTo(t.x-dx,t.y);c.lineTo(t.x,t.y-dy);c.lineTo(t.x+dx,t.y);c.lineTo(t.x,t.y+dy);c.closePath()
  }
  c.fillStyle=color+'54';c.fill();c.lineWidth=1.6;c.strokeStyle=color;c.stroke()
  c.restore()
 }
 function drawShots(behind){
  for(const s of g.shots){
   const [ox,oy]=project(s.origin),[tx,ty]=project(s.goal.pos)
   const dx=tx-ox,dy=ty-oy
   if((dy<-.01)!==behind)continue
   const t=1-s.life/s.total,x=ox+dx*t,y=oy+dy*t-49
   light(x,y,28,g.hero.color);light(x,y,11,'#ffffff')
   drawTrail(c,g.data.hero,x,y,dx,dy,g.hero.color)
  }
 }
 function drawFx(behind=false){
  for(let i=fx.length-1;i>=0;i--){
   let {x,y,k,n,life,start}=fx[i],f=(time-start)/life
   if((k==='cast'&&n>=3&&n<=5)!==behind)continue
   if(f>1){fx.splice(i,1);continue}
   c.save();c.globalAlpha=Math.min(1,(1-f)*2.5)
   if(k==='tech'){
    const [hero,power]=n, sheet=[0,1,1,0][hero], row=(hero>1?3:0)+power-1
    const [xs,ys]=spellXY[sheet],a=Math.min(5,Math.floor(f*6))
    const size=power===1?365:power===2?166:196
    if(power!==1)[x,y]=project(g.player.pos)
    const effectSheet=optional('vfx'+sheet)
    if(effectSheet)c.drawImage(effectSheet,xs[a]+1,ys[row]+1,xs[a+1]-xs[a]-2,ys[row+1]-ys[row]-2,x-size/2,y-size*(power===1?.59:.8),size,size)
    else light(x,y-45,90,g.hero.color)
   }else if(k==='burst'){
    ellipse(x,y,f*projectileWidth,afflictions[n][1]+'22',afflictions[n][1],3)
   }else if(k==='hit'||k==='hurt'){
    light(x,y-42,48*(1-f),k==='hit'?'#ffdc77':'#ff2755')
    text((k==='hurt'?'−':'')+n,x+15,y-100-61*f,k==='hit'?'#fff6bc':'#ff7768',24)
   }else if(k==='loot'||k==='extra')text(k==='extra'?n:'+'+n+' ouro',x-12,y-(k==='extra'?70:45)-42*f,'#ffe275',17)
   else if(k==='cast'&&n!=null){
    c.translate(x,y-(behind?74:42))
    // O arco local é centrado em −0,5 rad. No meio do gesto, aponte para o alvo.
    c.scale(1,.55);c.rotate((2-n)*tau/8-.5+f*2)
    c.beginPath();c.arc(0,0,88,-1.7,.7);c.arc(0,0,72,.7,-1.7,true)
    c.fillStyle='#fff2adce';c.shadowBlur=14;c.shadowColor='#ff6217';c.fill()
   }else if(k!=='cast'){
    let color=({heal:'#6cf9aa',wave:g.hero.color,dash:'#62e8ff',smash:'#ff5327'})[k]
    let r=(n||84)*1.13*(.15+Math.sqrt(f)*.85)
    if(k==='wave'||k==='smash')pulse(x,y,r,color)
    ellipse(x,y,r,color+'32',color,4)
    for(let j=0;j<19;j++){
     const th=j*tau/19+f
     light(x+r*Math.cos(th),y+r*.55*Math.sin(th)-f*30,19,color)
    }
   }
   c.restore()
  }
 }
 function entity(m){
  let isPlayer=m===g.player,[x,y]=project(m.pos)
  const i=isPlayer?g.data.hero:m.type,foe=!isPlayer&&i>=3&&i<=6,boss=i===6
  let sz=isPlayer?[116,110,110,117][i]:[0,0,0,76,82,90,185,95,77][i]
  const rank=Math.min(g.data.lvl,5)
  if(m.death)c.globalAlpha=Math.min(1,m.death*4)
  const walk=m.walking,phase=time*13
  ellipse(x,y,sz*.38,'#170f2155');ellipse(x,y,sz*.23,'#20101a64')
  if(m===g.target||isPlayer){
   c.save()
   const hue=isPlayer?spirit[rank-1]:'#ff533c'
   c.shadowColor=hue;c.shadowBlur=7
   ellipse(x,y,sz*.47+Math.sin(time*4)*2,null,hue,2.5)
   ellipse(x,y,sz*.43,null,hue,1)
   c.restore()
  }
  let lift=walk?Math.abs(Math.sin(phase))*4:0
  const actor=foe?(m.actor||names[i-3]):isPlayer?heroActor(g.avatar):null
  const fallen=m.death||(isPlayer&&g.over?Math.max(.01,.78-(time-g.diedAt)):0)
  const phaseCol=fallen?7:m.flash>0?6:m.cast>.2?4:m.cast>0?5:m.strike>.16?4:m.strike>0?5:walk?[1,2,3,2][Math.floor(time*12)%4]:0
  const feetX=x,feetY=y,theta=(m.dir||0)*Math.PI/4
  const dragon=boss&&actor==='bicho4',attacking=phaseCol===4||phaseCol===5
  if((isPlayer||dragon)&&attacking){
   const [dx,dy]=attackOffset(actor,m.dir,phaseCol,m.cast||m.strike,m.cast>0)
   x+=dx;y+=dy
  }else if(foe&&!dragon&&m.strike>0){
   const push=Math.sin(m.strike*9)*12
   x+=Math.sin(theta)*push;y+=Math.cos(theta)*push*.55
  }
  if(boss){
   // A campanha pode avançar durante a queda. Conserve a mesma cor até o fim.
   if(bossSkin?.owner!==m)bossSkin={owner:m,region:m.aspect,style:regalia[m.aspect],poses:new Map()}
   // Deixe as asas à frente da aura do dragão na direção em que ele olha.
   if(!fallen&&dragon)halo(feetX-Math.sin(theta)*22,feetY-lift-Math.cos(theta)*12,bossSkin)
   else if(!fallen)halo(x,y-lift,bossSkin)
  }
  // Golpes para o fundo da arena passam atrás da cabeça do herói.
  if(isPlayer){drawShots(true);drawFx(true)}
  c.save()
  if(m.flash>.08)c.filter='brightness(1.65)'
  if(m.stun>0)text('✦ ✦',x,y-sz-32,'#ffd070',18)
  if(isPlayer&&rank>=2){c.shadowColor=spirit[rank-1];c.shadowBlur=rank*2}
  if(!isPlayer&&(!foe||!optional(actor)))sprite(c,'atores',rects[i],x,y+5,sz)
  else if(actor&&!independent[actor]&&(!boss||actor==='boss')&&((fallen&&fallen<.55)||(phaseCol===6&&m.flash<.08))&&optional('queda')){
   const col=fallen?Math.min(5,2+Math.floor((.55-fallen)*7.25)):m.flash>.04?0:1
   const row=foe?i-2:0
   const r=frames.queda[row][col]
   sprite(c,'queda',r,x,y+4,sz,frames.queda[row][0][3],boss&&bossSkin)
  }else if(actor&&!(isPlayer&&phaseCol===0&&m.dir===1)){
   const dir=order[actor]?.rows[m.dir]??m.dir,col=order[actor]?.cols[phaseCol]??phaseCol
   const line=(independent[actor]||frames[actor])[dir]
   const base=Math.max(...line.slice(0,5).map(a=>a[3]))
   sprite(c,actor,line[col],x,y+5-lift,sz,base,boss&&bossSkin,dragon&&dragonMask[dir][col])
  }else{
   const pose=phaseCol===5?3:phaseCol===4?2:walk?1+Math.floor(time*9)%2:0
   frame(c,g.avatar,x,y+5-lift,sz,rank,pose)
  }
  c.restore();c.globalAlpha=1
  if(fallen)return
  if(isPlayer&&g.job?.key==='bloom')light(x-49,y-85+Math.sin(3*time)*8,21,'#61ffd6')
  if(foe&&!boss){
   const ey=y-sz-4
   text(m.name,x,ey-9,'#fff3db',Math.max(14,12/zoom))
   c.fillStyle='#2d1113';c.fillRect(x-31,ey-4,62,7);c.fillStyle='#f56145';c.fillRect(x-30,ey-3,60*m.hp/m.max,4)
  }
  if(i===7){text('Mestre Arun',x,y-sz-10,'#fff3bc',17);text('!',x,y-sz-33,'#ffd244',30)}
  if(isPlayer&&(g.shield||g.guard)){
   const col=g.shield?'#54ffdb':'#ffca50'
   c.beginPath();c.arc(x,y-50,63,0,tau);c.fillStyle=col+'32';c.fill()
   c.strokeStyle=col;c.lineWidth=2.5;c.stroke()
  }
  if(dragon||(isPlayer&&attacking)){
   drawFacing(c,feetX,feetY,m.dir,dragon?bossSkin.style.light:g.hero.color,dragon,phaseCol===5)
  }
  if(i===8)text('Abrir baú',x,y-sz-12,'#ffe992',21)
 }
 function things(){
  const actors=[g.player,...g.enemies,...g.fallen]
  if(!g.data.zone)actors.push({type:7,pos:anchor.monk})
  else if(!g.enemies.length&&!g.data.won)actors.push({type:8,pos:anchor.chest})
  return actors.sort((a,b)=>project(a.pos)[1]-project(b.pos)[1])
 }
 function pointer(x,y){
  const u=x/zoom+camX,v=y/zoom+camY
  for(const m of things().reverse()){
   if(m===g.player||m.death)continue
   const [a,b]=project(m.pos),k=m.type===6?1.75:1
   if(Math.abs(a-u)<Math.max(49*k,24/zoom)&&v>b-109*k&&v<b+22)return m.type===7?'monk':m.type===8?'chest':m
   if(m.actor==='bicho4'&&bossSkin?.owner===m&&bossSkin.touch&&touchedDragon(bossSkin.touch,u,v))return m
  }
  if(!g.data.zone&&u>1130&&v<378)return 'gate'
  return floor(u,v)
 }
 function draw(dt){
  syncEffects()
  time+=dt;camera(dt)
  c.setTransform(dpi*zoom,0,0,dpi*zoom,-camX*dpi*zoom,-camY*dpi*zoom)
  if(g.encounter.stage>0)for(const id of ['templo','jade','sol','gelo'])optional(id)
  else if(g.data.zone)optional('templo')
  drawArena(c,art,g,time)
  if(!g.over)g.diedAt=time
  if(!g.data.zone)bossSkin=null
  // Inclua o texto do portal, que cresce no espaço do mapa com zoom baixo.
  if(!g.data.zone&&view.right>=gateX-Math.max(150,125/zoom)&&view.top<=gateY+58){
   if(g.encounter.biome===4)moonGate(!g.enemies.length)
   else{
    light(1317,168,96+10*Math.sin(time*3),'#00ffd166')
    if(!g.enemies.length&&!g.hunting){text('Portal aberto',1254,291,'#baffff',20);ellipse(1240,335,53,null,'#9affea',4)}
   }
  }
  if(g.dest)ellipse(...project(g.dest),16+4*Math.sin(time*11),'#fff0b555','#fffcdf',3)
  if(g.warning){
   for(const point of g.warning.centers){
    const [x,y]=project(point),r=g.warning.r*1.13
    ellipse(x,y,r,'#f0222455','#ff664a',4);ellipse(x,y,r*(1-g.warning.t/g.warning.total),'#ff572275',null)
   }
  }
  for(let a of things())entity(a)
  if(g.warning){
   const [x,y]=project(g.warning.center)
   text(g.warning.centers.length===1?'Saia do círculo!':'Evite as marcas!',x,y-g.warning.r*1.13*.55-15,'#ffcd89',19)
  }
  for(const b of g.pool){
   const f=1-b.life/b.total,color=afflictions[b.type][1]
   ellipse(...project(b.to),projectileWidth,color+'22',color,2)
   for(let k=7;k>=0;k--){
    const t=Math.max(0,f-k*.024),[x,y]=project(b.from.lerp(b.to,t))
    const z=y-60*(1-t)-36*Math.sin(t*Math.PI)
    light(x,z,22-k*2,color)
    c.fillStyle=k?color:'#ffffff';c.beginPath();c.arc(x,z,(9-k)*.72,0,tau);c.fill()
   }
  }
  let j=0
  for(const [a,t] of Object.entries(g.dots)){
   if(t<=0)continue
   const [x,y]=project(g.player.pos),[label,color]=afflictions[a]
   ellipse(x,y,55+j*4,color+'30',color,2)
   text(label+' '+Math.ceil(t)+'s',x,y-126-j++*20,color,16)
  }
  drawShots(false)
  drawFx()
  drawMotes(c,time,view)
 }
 return {draw,pointer,effect,get economy(){return economy},setEconomy(value){economy=value;resize();draw(0)}}
}
