import {tribes} from './jobs.js'
import {portrait} from './render.js'
const sum=values=>values.reduce((a,b)=>a+b,0)
const descriptions=[
 ['Músculo','+1 de ataque por ponto. Também fortalece a técnica de área.','◆'],
 ['Nervo','+0,8 ponto percentual de crítico e +0,4 de esquiva por ponto, até 40% e 25%.','➶'],
 ['Coração','+5 de vida por ponto e +1 de energia a cada 2 pontos.','♥'],
 ['Mente','+2 de energia e +1 de poder para a técnica de área por ponto.','✦']
]
export function attributes(g,ui){
 const {content,button,open,close,msg,para}=ui
 const d=g.points.slice(),before=g.preview(d),base=g.data.hero
 const head=document.createElement('div');head.className='sheet-head'
 head.innerHTML='<span><strong>'+tribes[g.avatar][1]+' · Nv. '+g.data.lvl+'</strong>'+g.hero.job.name+(g.job?' · '+g.job.name:'')+'</span><b></b>'
 head.prepend(portrait(g.avatar,g.data.lvl));content.append(head)
 const rows=[],report=document.createElement('div');report.className='forecast'
 function change(i,n){
  const available=g.budget-sum(d)
  d[i]=Math.min(d[i]+available,Math.max(0,n))
  render()
 }
 descriptions.forEach(([name,desc,mark],i)=>{
  if(i===1&&base===1)desc+=' +1 de ataque a cada 2 pontos.'
  if(i===3&&base===2)desc+=' +1 de ataque a cada 2 pontos.'
  const row=document.createElement('div');row.className='attribute'
  row.innerHTML='<div><strong><i>'+mark+'</i> '+name+'</strong><span>'+desc+'</span></div><div class="stepper"><button aria-label="Reduzir '+name+'">−</button><input aria-label="'+name+'" type="number" min="0" step="1" inputmode="numeric"><button aria-label="Aumentar '+name+'">+</button></div>'
  const [minus,plus]=row.querySelectorAll('button'),input=row.querySelector('input')
  minus.onclick=()=>change(i,d[i]-1);plus.onclick=()=>change(i,d[i]+1)
  input.oninput=()=>{if(input.value!=='')change(i,Math.floor(input.valueAsNumber||0))}
  input.onblur=()=>{if(input.value==='')change(i,0)}
  input.onfocus=()=>input.select()
  content.append(row);rows.push({minus,plus,input})
 })
 content.append(report)
 const submit=button('Confirmar atributos',()=>{
  if(g.applyStats(d)){close();msg('Atributos de '+tribes[g.avatar][1]+' atualizados')}
 })
 const actions=document.createElement('div');actions.className='stat-tools';content.append(actions)
 actions.append(button('Redistribuir',()=>{d.fill(0);render()},'row'),button('Voltar aos heróis',()=>open('heroes'),'row'))
 para('5 pontos por nível para cada herói. Digite o valor ou use + e −. O crítico aumenta o dano do ataque básico em 50%. Redistribuir é grátis e mantém a proporção de vida e energia.')
 function render(){
  const left=g.budget-sum(d)
  head.querySelector('b').innerHTML=left+' / '+g.budget+'<br>livres'
  rows.forEach(({minus,plus,input},i)=>{
   if(input.value!==String(d[i]))input.value=d[i]
   input.max=d[i]+left;minus.disabled=d[i]===0;plus.disabled=left===0
  })
  const next=g.preview(d)
  report.replaceChildren()
  for(const [k,label] of [['atk','Ataque'],['tech','Poder de área'],['max','Vida'],['maxMana','Energia'],['crit','Crítico'],['dodge','Esquiva']]){
   const fmt=x=>['crit','dodge'].includes(k)?(100*x).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':String(x)
   const cell=document.createElement('span')
   cell.innerHTML=label+'<b>'+fmt(before[k])+(before[k]!==next[k]?' → <em class="'+(next[k]>before[k]?'gain':'loss')+'">'+fmt(next[k])+'</em>':'')+'</b>'
   report.append(cell)
  }
  submit.disabled=d.every((n,i)=>g.points[i]===n)
 }
 render()
}
