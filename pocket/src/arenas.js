// A composição usa as mesmas coordenadas das pinturas e das áreas de caminhada.
const W=1536,H=1024,tau=2*Math.PI
const maps=['vale','jade','sol','gelo','templo']
const centers=[[772,515,173,99],[768,508,177,102],[768,510,181,102],[768,506,176,103],[769,483,181,105]]
const gates=[[1317,162],[1315,159],[1338,177],[1311,161]]
// Pontos dos medalhões em relação ao centro.
const plans=[
 ['raios',[[-418,0],[418,0]]],
 ['recinto',[[-329,-164],[310,-164],[311,166],[-329,166]]],
 ['alas',[[-321,-104],[-450,32],[-209,181],[313,-98],[450,25],[217,174]]],
 ['raios',[[0,-159],[-321,135],[321,135]]],
 ['arco',[[-421,-7],[-300,127],[0,206],[300,127],[421,-7]]],
 ['anel',[[-353,-90],[353,90]]],
 ['recinto',[[0,-166],[455,0],[0,213],[-455,0]]],
 ['raios',[[-324,-107],[324,-107],[324,107],[-324,107]]],
 ['arco',[[-463,19],[-267,-118],[0,-157],[259,-118],[463,19]]],
 ['anel',[[0,-185],[0,185],[-375,0],[375,0]]],
 ['alas',[[-448,-16],[-227,-166],[227,-166],[449,-16],[226,166],[-227,166]]],
 ['raios',[[-390,0],[-205,-140],[205,-140],[390,0],[205,140],[-205,140]]]
]
// Pedra, filete de metal, luz ambiente e sombra.
const colors=[
 ['#6c3023','#ffd087','#ffc378','#45251c'],
 ['#24364f','#addffd','#a8caff','#142850'],
 ['#66432b','#ffe29d','#ffa55c','#552042'],
 ['#223e40','#a9f1c2','#99f3cc','#092d40'],
 ['#59334e','#ffccbb','#ff90bd','#3c205e'],
 ['#37426a','#e0caff','#b292ff','#15153a'],
 ['#284556','#c4fff7','#8cffff','#103a5b'],
 ['#744e2d','#ffe18b','#fff9b0','#47221a']
]

function seal(c,art,index,x,y,r,aspect=.57){
 const [u,v,w,h]=centers[index]
 c.save()
 c.translate(x,y);c.scale(1,aspect)
 c.beginPath();c.arc(0,0,r,0,tau)
 c.strokeStyle='#270e0caa';c.lineWidth=10;c.stroke()
 c.strokeStyle='#b57539';c.lineWidth=7;c.stroke()
 c.strokeStyle='#ffe2a2';c.lineWidth=3;c.stroke()
 c.clip()
 c.drawImage(art[maps[index]]||art.vale,u-w,v-h,w*2,h*2,-r,-r,2*r,2*r)
 c.restore()
}

function pavement(c,art,e,base,zone){
 const [x,y]=centers[base]
 const [kind,points]=plans[(e.layout+zone*5)%plans.length]
 const [stone,metal]=colors[e.palette]
 const size=points.length<=3?71:points.length<=5?57:46
 c.save();c.translate(x,y);c.scale(1,.57)
 // O recorte conserva as pontas do emblema pintado no piso.
 c.beginPath();c.rect(-W,-H,W*2,H*2);c.moveTo(238,0);c.arc(0,0,238,0,tau);c.clip('evenodd')
 c.beginPath()
 if(kind==='anel'){
  c.ellipse(0,0,points.length===2?406:375,points.length===2?320:325,0,0,tau)
 }else{
  for(let i=0;i<points.length;i++){
   const [a,b]=points[i]
   if(kind==='raios')c.moveTo(0,0)
   else if(i===0||kind==='alas'&&i===3)c.moveTo(a,b/.57)
   c.lineTo(a,b/.57)
  }
  if(kind==='recinto')c.closePath()
 }
 c.lineJoin='round'
 const band=(width,color)=>{c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 const thickness=zone?61:45
 band(thickness+8,'#27171472');band(thickness+4,metal+'c0')
 band(thickness,stone+'ac');band(thickness-12,metal+'8a');band(thickness-16,stone+'c0')
 c.setLineDash([5,12]);band(4,metal+'ab')
 c.restore()
 c.save();c.translate(x,y);c.scale(1,.57)
 c.beginPath();c.arc(0,0,242,0,tau)
 band(14,stone+'cb');band(10,metal+'bc');band(7,stone+'de')
 c.setLineDash([7,13]);band(4,metal)
 c.restore()
 for(let i=0;i<points.length;i++){
  const [dx,dy]=points[i]
  const index=(base+1+e.variant+(zone?e.boss:0)+(i%2)*(e.formation%3))%5
  const limit=Math.hypot(dx,dy/.57)-244
  seal(c,art,index,x+dx,y+dy,Math.min(size,limit))
 }
}

// Recortes nas pinturas originais. A origem é o ponto de apoio de cada peça.
const props={
 fire:['sol',155,827,'M123 815L125 698L116 691L117 680L136 671Q105 650 114 624L132 615L139 598L149 606L155 578L164 609L175 594L174 619L191 611L187 623L197 630Q189 661 170 669L195 678L192 699L183 701L181 797L194 803L175 827L156 835Z'],
 idol:['jade',186,298,'M140 292L127 157L137 130L170 108L210 95L218 115L240 283L202 301L171 302Z'],
 ice:['gelo',1436,629,'M1383 571L1418 591L1415 548L1434 505L1454 548L1452 587L1468 555L1493 545L1485 590L1461 621L1437 638L1403 626Z'],
 tower:['gelo',1262,812,'M1209 794L1216 772L1215 735L1208 727L1209 717L1238 706Q1235 685 1255 674L1266 631L1278 672Q1300 685 1295 716L1319 729L1319 743L1309 746L1306 800L1274 818L1234 811Z'],
 lotus:['templo',533,938,'M491 926L503 918L507 902L523 909L532 893L544 909L559 906L559 918L574 923L555 938L525 943L500 935Z'],
 flag:['templo',564,33,'M529 33L600 33L600 186L592 178L564 207L537 180L529 183Z']
}

// Os mesmos seis contornos são usados em escalas e posições diferentes.
const outlines={}
function ornament(c,art,id,x,y,scale){
 const [source,u,v,outline]=props[id]
 c.save()
 c.translate(x,y);c.scale(scale,scale)
 if(id!=='flag'){
  c.beginPath();c.ellipse(0,2,49,14,0,0,tau)
  c.fillStyle='#1f0c1454';c.fill()
 }
 c.translate(-u,-v);c.clip(outlines[id]??=new Path2D(outline))
 c.drawImage(art[source]||art.vale,0,0,W,H)
 c.restore()
}

const edges=[
 [110,452],[265,376],[506,267],[618,231],[925,232],[1050,259],[1414,462],[1440,609],
 [1307,720],[1130,804],[941,907],[731,974],[501,913],[331,859],[154,754],[66,612]
]
const groups=[
 ['fire','lotus','idol'],['idol','lotus','idol'],['fire','idol','fire'],
 ['ice','tower','ice'],['fire','idol','lotus']
]
// Cada cenário tem zonas ocupadas por elementos altos, água ou precipícios.
// Desloque os adereços para os patamares de pedra junto à borda nesses pontos.
const ledges=[
 {3:[615,282],4:[943,287],7:[1388,561],8:[1210,706],10:[913,894],11:[744,917]},
 {3:[615,266],4:[945,268],8:[1275,693],10:[910,876],11:[753,914]},
 {0:[126,433],3:[615,271],4:[933,267],6:[1388,430],8:[1215,697],11:[736,924],14:[227,753]},
 {3:[612,257],4:[935,269],8:[1205,676],10:[891,866],11:[716,890]},
 {0:[195,421],2:[535,293],3:[684,295],4:[1076,294],5:[1211,301],6:[1374,440],7:[1344,578],
  8:[1220,673],9:[1073,730],10:[858,862],11:[689,913],12:[501,865],13:[303,787],14:[171,723],15:[84,606]}
]

function decorate(c,art,e,base,zone){
 const start=(e.formation+3*e.variant+zone*5)%edges.length
 const count=3+(e.layout%3)+zone
 const group=groups[base]
 for(let i=0;i<count;i++){
  const slot=(start+Math.floor(i*edges.length/count))%edges.length
  const [a,b]=ledges[base][slot]||edges[slot]
  const x=a+((i*29+e.variant*11+e.formation*7)%37)-18
  const id=group[(i+e.variant+(zone?e.boss:0))%3]
  const size=(b<310?.58:.82)+((e.formation+i*3)%5)*.045
  ornament(c,art,id,x,b,size)
  const detail=base===3?'ice':base===2?'idol':'lotus'
  ornament(c,art,detail,x+(i%2?45:-45),b+15,size*(base===2?.33:.56))
 }
 if(zone||e.variant%3===1){
  const gap=157+(e.formation%4)*57
  for(const side of [-1,1])ornament(c,art,'flag',768+side*gap,-1,.76+(e.variant%4)*.085)
 }
 if(zone&&base!==4){
  const [x,y]=gates[base]
  seal(c,art,(e.boss+base)%5,x,y,75,1.2)
 }
}

function tint(c,e,zone){
 const [,,light,shadow]=colors[e.palette]
 const x=e.variant%2?1350:186
 c.save()
 const shade=c.createLinearGradient(x,0,W-x,H)
 shade.addColorStop(0,light+'62')
 shade.addColorStop(.45,shadow+(zone?'32':'16'))
 shade.addColorStop(1,shadow+(zone?'a6':'79'))
 c.fillStyle=shade;c.fillRect(0,0,W,H)
 const edge=c.createRadialGradient(768,512,319,768,512,910)
 edge.addColorStop(0,'#06051a00');edge.addColorStop(1,zone?'#06051a8f':'#06051a56')
 c.fillStyle=edge;c.fillRect(0,0,W,H)
 if(e.variant%2===0){
  // Fachos diagonais, com mais luz sobre as construções no alto do mapa.
  const sun=c.createLinearGradient(0,0,0,550)
  sun.addColorStop(0,light+'39');sun.addColorStop(1,light+'00')
  c.fillStyle=sun;c.globalCompositeOperation='screen'
  for(let i=0;i<5;i++){
   const a=x+((i*117+e.formation*37)%420)-190,b=a+(W/2-x)*.77
   c.beginPath();c.moveTo(a,0);c.lineTo(a+13+i*5,0)
   c.lineTo(b+55+i*9,550);c.lineTo(b,550);c.fill()
  }
 }
 c.restore()
}

// Vento e velocidade vertical em pixels por segundo. A animação sempre fica
// sob os personagens, as marcações de combate e os efeitos das técnicas.
const skies=[
 ['#ffc0d8b3',31,47,5,2.6],['#c3ebff77',-95,320,13,.85],
 ['#ffe291ce',21,-75,3,1.5],['#a7d758b0',45,51,6,2.6],
 ['#f7ffffff',-15,42,2.4,2.4],['#ded0ffb9',-31,-38,3.5,1.7],
 ['#f6d49e83',126,10,8,1.4],['#ffdc72a5',-42,38,5,2.8]
]
function weather(c,e,time,zone){
 const [color,dx,dy,rx,ry]=skies[(e.variant+zone*3)%8]
 c.save();c.fillStyle=color;c.beginPath()
 const angle=Math.atan2(dy,dx)
 // Em retrato a câmera vê só uma faixa do mapa. Inclua o balanço do vento,
 // o raio após qualquer giro e dois pixels de suavização nas bordas.
 const sway=12
 let left=-Infinity,right=Infinity
 if(c.canvas.width<c.canvas.height&&c.getTransform){
  const {a,b,c:skew,e:offset}=c.getTransform()
  if(a>0&&!b&&!skew){
   const margin=sway+Math.max(rx,ry)+2/a
   left=-offset/a-margin
   right=(c.canvas.width-offset)/a+margin
  }
 }
 for(let i=0;i<(dy>100?76:37);i++){
  const t=time*(.76+(i%8)*.08)
  const baseX=((i*463+dx*t)%W+W)%W
  if(baseX<left||baseX>right)continue
  const x=baseX+Math.sin(.7*t+i)*sway
  const y=((i*173+dy*t)%H+H)%H
  c.moveTo(x,y)
  c.ellipse(x,y,rx,ry,angle+(dy>100?0:.83*Math.sin(i+t)),0,tau)
 }
 c.fill();c.restore()
}

const whole={left:-Infinity,right:Infinity,top:-Infinity,bottom:Infinity}

// As partículas douradas passam na frente dos personagens, inclusive no
// primeiro campo. Uma só cor com opacidade variável evita analisar 54 cores CSS.
export function drawMotes(c,time,view=whole){
 const sway=12
 c.save();c.fillStyle='#fff191'
 for(let j=0;j<54;j++){
  const x=(j*467+time*13)%W,r=1+j%3*.55
  if(x<view.left-sway-r||x>view.right+sway+r)continue
  const y=(j*131+H-(time*(9+j%17))%H)%H
  if(y<view.top-r||y>view.bottom+r)continue
  c.globalAlpha=.5+.44*Math.sin(time*2+j)
  c.beginPath();c.arc(x+Math.sin(j+time)*sway,y,r,0,tau);c.fill()
 }
 c.restore()
}

// A pintura e os adereços ocupam um único canvas, reaproveitado em cada troca.
let background,previous
function samePaintings(art){
 // Os medalhões e os adereços podem usar pinturas diferentes da principal.
 for(let i=0;i<maps.length;i++)if(previous.paintings[i]!==art[maps[i]])return false
 return true
}
export function drawArena(c,art,g,time){
 const e=g.encounter,zone=+g.data.zone
 if(!e||e.stage===0){
  const id=!e?(zone?4:g.region||0):zone?4:0
  c.drawImage(art[maps[id]]||art.vale,0,0,W,H)
  return
 }
 const base=(e.biome+zone*4)%5
 const source=art[maps[base]]||art.vale
 if(!previous||previous.biome!==e.biome||previous.zone!==zone||previous.stage!==e.stage||
  previous.variant!==e.variant||previous.layout!==e.layout||previous.palette!==e.palette||
  previous.formation!==e.formation||previous.boss!==e.boss||!samePaintings(art)){
  if(!background){
   background=document.createElement('canvas')
   background.width=W;background.height=H
  }
  const p=background.getContext('2d',{alpha:false})
  p.drawImage(source,0,0,W,H)
  pavement(p,art,e,base,zone)
  decorate(p,art,e,base,zone)
  tint(p,e,zone)
  previous={...e,zone,paintings:maps.map(id=>art[id])}
 }
 c.drawImage(background,0,0)
 weather(c,e,time,zone)
}
