import './diary.css'
import {clock} from './campaign.js'
import {jobs,tribes} from './jobs.js'
import {portrait} from './render.js'

const metrics=[
 ['seconds','Tempo ativo'],
 ['kills','Feras abatidas'],
 ['bosses','Chefes vencidos'],
 ['defeats','Derrotas'],
 ['damage','Dano sofrido'],
 ['potions','Poções usadas'],
 ['healing','Cura por poções']
]
const numbers=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1})

export function diary(g,{content,button,close}){
 const {cycle,total}=g.data.diary
 const roster=document.createElement('div')
 roster.className='diary-heroes'
 roster.setAttribute('role','group')
 roster.setAttribute('aria-label','Consultar registros por herói')
 const table=document.createElement('table')
 table.className='diary'
 table.innerHTML='<caption aria-live="polite"></caption><thead><tr><th scope="col">Registro</th><th scope="col">Neste ciclo</th><th scope="col">Total</th></tr></thead><tbody></tbody>'
 const rows=metrics.map(([key,label])=>{
  const row=table.tBodies[0].insertRow()
  row.innerHTML='<th scope="row">'+label+'</th>'
  return {key,current:row.insertCell(),all:row.insertCell()}
 })
 const portraits=[]
 function show(i){
  const [house,name]=tribes[i]
  const job=jobs[i%4][g.data.jobs[i]]
  portraits.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  table.caption.textContent=name+' · '+(job?.name||'Casa '+house)
  for(const {key,current,all} of rows){
   const format=key==='seconds'?clock:numbers.format
   current.textContent=format(cycle[i][key])
   all.textContent=format(total[i][key])
  }
 }
 for(const i of [0,4,1,5,2,6,3,7]){
  const name=tribes[i][1]
  const b=document.createElement('button')
  b.type='button'
  b.setAttribute('aria-label','Ver registros de '+name)
  b.append(portrait(i,g.data.lvl),name)
  b.onclick=()=>show(i)
  portraits[i]=b
  roster.append(b)
 }
 show(g.avatar)
 const note=document.createElement('p')
 note.textContent='Consulte os retratos sem trocar de herói. O total conta a partir da atualização que trouxe o diário.'
 content.append(roster,table,note)
 button('Voltar ao jogo',close)
}
