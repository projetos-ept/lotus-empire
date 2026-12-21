import {tribes} from './jobs.js'
import {clock} from './campaign.js'
import {makeBackup,maxFileSize,previousKey,readBackup,readSlot} from './storage.js'

function description(s){
 const name=tribes[s.hero+(s.alt?4:0)][1]
 return name+' · Nível '+s.lvl+' · Ciclo '+(s.round+1)+' · '+clock(s.campaign.seconds)
}

function download(s){
 const file=new Blob([makeBackup(s)],{type:'application/json'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(file)
 a.download='Lotus-Empire-'+tribes[s.hero+(s.alt?4:0)][1]+'-nivel-'+s.lvl+'.json'
 document.body.append(a)
 a.click()
 a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}

export function backups(game,ui,restore,temporary){
 const {button,para,content,open,title}=ui
 title('Salvamento local')
 para(description(game.data))
 para(temporary?'Partida temporária. Baixe uma cópia antes de sair.':'O navegador guarda sua jornada neste dispositivo. Baixe uma cópia antes de mudar de pasta ou de navegador.')
 const file=document.createElement('input')
 file.type='file';file.accept='.json,application/json';file.hidden=true
 const notice=document.createElement('p')
 notice.className='status'
 notice.setAttribute('role','status')
 button('Baixar cópia da jornada',()=>{
  try{download(game.data);notice.textContent='Confira o arquivo JSON na pasta de downloads.'}
  catch{notice.textContent='Não foi possível criar a cópia.'}
 })
 button('Importar arquivo JSON',()=>file.click(),'row')
 content.append(file,notice)
 file.onchange=async()=>{
  const candidate=file.files[0]
  file.value=''
  if(!candidate)return
  try{
   if(candidate.size>maxFileSize)throw new Error()
   const data=readBackup(await candidate.text())
   if(file.isConnected)confirm(data)
  }catch{notice.textContent='Arquivo inválido. Escolha uma cópia JSON de Lotus Empire. Sua jornada foi mantida.'}
 }
 let previous
 try{previous=readSlot(localStorage.getItem(previousKey))}catch{previous=null}
 if(previous)button('Recuperar jornada anterior',()=>confirm(previous),'row')
 button('Voltar à pausa',()=>open('menu'),'row')
 function confirm(data){
  content.replaceChildren()
  title('Restaurar jornada?')
  para('Nesta partida')
  para(description(game.data))
  para('Na cópia selecionada')
  para(description(data))
  para('A cópia substituirá a partida atual. A vida e a posição voltam ao início da área. O jogo guarda uma única jornada anterior neste navegador.')
  const cancel=button('Manter partida atual',()=>open('backups'))
  const apply=button('Restaurar esta cópia',async()=>{
   apply.disabled=true
   try{await restore(data)}
   catch{
    apply.disabled=false
    notice.textContent='Não foi possível gravar neste navegador. Sua partida foi mantida.'
    content.append(notice)
   }
  },'row')
  cancel.focus({preventScroll:true})
  content.closest('section').scrollTop=0
 }
}
