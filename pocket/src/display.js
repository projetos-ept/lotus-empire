const setting='lotus-empire.resolucao'

// A opção é deste aparelho. Ela não acompanha o arquivo da jornada.
export function resolution(){
 try{return localStorage.getItem(setting)==='economica'}catch{return false}
}
export function pixelRatio(dpr,economy){
 const ratio=dpr||1
 return economy?Math.min(1,ratio*.8):Math.min(2,ratio)
}

// Guarda no máximo 600 intervalos de animação. A pausa começa outra sequência.
export function frameMeter(){
 const intervals=new Float64Array(600)
 let last=null,count=0,next=0
 return {
  reset(){last=null;count=next=0},
  pause(){last=null},
  frame(t){
   if(last!==null&&t>last){
    intervals[next]=t-last
    next=(next+1)%intervals.length
    count=Math.min(count+1,intervals.length)
   }
   last=t
  },
  report(){
   if(!count)return null
   const sample=intervals.slice(0,count).sort()
   const ms=sample.reduce((sum,n)=>sum+n,0)
   return {count,ms,fps:1000*count/ms,p95:sample[Math.ceil(.95*count)-1]}
  }
 }
}

export function display(ui,view,meter,canvas){
 const {button,para,title,open}=ui
 title('Desempenho')
 const info=meter.report()
 const status=document.createElement('div')
 status.className='journal'
 ui.content.append(status)
 function update(){
  const low=view.economy
  status.textContent=(low?'Econômico':'Padrão')+' · Campo em '+canvas.width+' × '+canvas.height+' px'
  toggle.textContent=low?'Usar resolução padrão':'Usar modo econômico'
 }
 const toggle=button('',()=>{
  view.setEconomy(!view.economy)
  meter.reset()
  update()
  details.textContent='Volte ao campo para medir o novo modo.'
  try{localStorage.setItem(setting,view.economy?'economica':'padrao')}
  catch{para('Esta preferência só valerá enquanto a aba estiver aberta.')}
 })
 update()
 para('O modo econômico reduz os pixels desenhados no campo. Os menus, a velocidade do jogo e as áreas de toque continuam iguais.')
 const details=document.createElement('p')
 details.setAttribute('role','status')
 ui.content.append(details)
 details.textContent=info&&info.ms>=1000?
  Math.round(info.fps)+' quadros/s em média nos últimos '+info.count+' intervalos. 95% dos intervalos duraram até '+Math.ceil(info.p95)+' ms.':
  'Jogue por alguns segundos e volte aqui para ver a fluidez.'
 para('A medição usa os quadros do navegador. Pausas e abas ocultas ficam fora da amostra. Os dados ficam só nesta aba.')
 button('Voltar à pausa',()=>open('menu'),'row')
 button('Voltar ao jogo',ui.close)
}
