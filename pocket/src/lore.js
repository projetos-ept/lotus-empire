import {contractName, regions} from './campaign.js'

export const prologue = [
  'No vale de Âmbara, cinco rios nasciam das pétalas de um único lótus. Cada cidade do Império do Lótus guardava um sino. Ao amanhecer, os cinco tocavam juntos e a água corria até o mar.',
  'Na noite do eclipse, a capital pegou fogo. Só o sino de Nalin tocou. O rio deu meia-volta, subiu a serra e apagou as chamas de Chandri.',
  'Faz sete dias que a água sobe. Os poços de Nalin secaram. Você leva até Leela a corda que mestre Arun cortou naquela noite. Ele só pediu uma coisa. “Diga a ela que fui eu.”'
]

// Uma pista por contrato. A leitura acompanha o índice já salvo da campanha.
const clues = [
  'Leela reconhece o nó do pai na corda. “Ele corta a corda quando o bronze está rachado. Vamos aquecê-lo. Se houver uma fenda, as brasas vão mostrar.”',
  'Sob o calor, o bronze revela um sulco em forma de pétala. Leela passa uma escama molhada pelo risco. Do outro lado do pátio, uma raiz começa a pulsar.',
  'As feras cavam na direção da raiz. Nas garras de um tigre, o jardineiro encontra lascas de um metal azul, o mesmo do portão do santuário.',
  'Debaixo da ponte, Arun escondeu cinco aros de bronze. Um ainda vibra. Quando você o aproxima da água, o reflexo de um dragão atravessa o rio seco.',
  'Com fios da flor de açafrão, Leela prende o aro ao sino. Uma voz de barqueiro pede socorro lá dentro. Ela reconhece Kavi, do porto de Saruni.',
  'O portão se abre. Atrás do guardião, uma pétala de cobre espera o toque do sino. Leela segura a corda. “Desta vez, vamos esperar pelos outros quatro.”',

  'Kavi vira uma cesta de pérolas no convés. Todas rolam rio acima. “É assim que acho o canal à noite. Hoje elas estão me levando a um barco que eu perdi.”',
  'Na margem, as garras das feras deixaram marcas no casco de uma oficina. O carpinteiro segue os riscos até uma comporta soterrada pelas raízes.',
  'Entre as raízes, Kavi encontra a ponta entalhada do remo da filha. Foi ela quem levou a última balsa de refugiados para fora de Chandri.',
  'A luz dos lampiões faz aparecer uma fila de pegadas no lodo. Todas seguem para terra firme. Kavi ri pela primeira vez em sete dias.',
  'A balsa retorna vazia. Preso ao leme por uma escama de jade, há um bilhete. “Pai, levamos todos a Ravara. Pergunte a Rina quem acendeu o farol.”',
  'Kavi abre a comporta a golpes de remo. No fundo do lago bate a segunda pétala. O sino do cais responde a Nalin e uma faixa de água volta a correr para o mar.',

  'Rina acolheu os passageiros no alto da torre. A filha de Kavi aponta para a fuligem no vidro. O farol recebeu um sinal do palácio antes do incêndio.',
  'Na trilha de ocre, Rina encontra a ordem que a caravana trouxe naquela noite. O selo está partido, mas ainda se lê uma linha inteira. “Que todas as águas venham à capital.”',
  'As lentes de Ravara retêm a última luz que as atravessa. Rina vira uma das nove lentes ao contrário. Na parede aparece a mão de alguém usando o anel imperial.',
  'Há um segundo sinal, quase apagado. Rina pede que você reacenda as torres na ordem em que os viajantes viram a luz.',
  'Três torres acesas projetam um mapa nas nuvens. Um risco de ouro liga o trono ao sino de Nalin. A mão do imperador escolheu qual cidade ficaria sem água.',
  'Rina solta a terceira pétala do eixo do farol. O vento atravessa o bronze e sopra do norte. Na neve de Himari ainda se ouve a resposta de Arun.',

  'Ojas encosta um cristal no ouvido. “O gelo guarda tudo que a gente grita aqui em cima. Seu mestre gritou um nome.”',
  'As balizas levavam a uma torre muito antes de haver estrada. Sob o gelo aparecem oito marcas de mãos, uma de cada Casa que ergueu o Império.',
  'Uma voz escapa da neve. “Leela ainda está na capital?” Ojas reconhece o sineiro de Nalin. O silêncio que se segue dura uma noite inteira no cristal.',
  'O lacre do mensageiro se desfaz junto à forja. A resposta do palácio foi curta. “Toque agora e sua filha viverá.”',
  'Na escada da torre, as oito marcas cercam uma inscrição. “Se uma só voz chamar a água, o dragão repetirá a ordem até que as cinco a desfaçam.”',
  'Ojas tira do gelo a quarta pétala. No eco do sino, Leela ouve a voz do pai. “Eu teria tocado por qualquer criança.” Ela enrola a corda no pulso e parte para Chandri.',

  'Nila recebe você de barco na praça do palácio. Vistos de cima, os telhados de prata desenham a quinta pétala. O altar está debaixo do trono.',
  'Nos espelhos do jardim, o Dragão do Eclipse abre a boca. Em vez de fogo, sai o som do sino de Nalin. Cada batida traz outra onda.',
  'Nila acende o braseiro da lua. Na fumaça, as feras dos santuários tomam a forma de antigos guardiões. Há sete dias tentam proteger a flor da correnteza.',
  'Atrás do altar, uma engrenagem mantém o quinto sino preso à coroa. Nila entrega o martelo a Leela. “Foi a minha família que soldou isso. Quero ajudar a soltar.”',
  'As joias saltam uma a uma. A coroa se abre em duas metades e a última pétala volta à flor. Na margem seca de Nalin, Arun espera a primeira onda.',
  'As oito Casas erguem o quinto sino. Leela espera o sinal das outras quatro cidades. Quando você romper o último selo do santuário, os cinco sinos vão soar juntos.'
]

export const epilogue = [
  'Os cinco sinos tocam juntos. O dragão solta o ar que guardou por sete dias e a água recua dos telhados de Chandri. Pela primeira vez, as cinco pétalas se abrem sem que a coroa as prenda.',
  'Em Nalin, Arun entra no rio até os joelhos. Uma balsa encosta na margem. Leela lhe atira a corda e espera que ele a puxe para casa.'
]

export const origins = [
  'Avir guardava a ponte de Nalin. Foi o primeiro a ver um peixe subir a cachoeira pelo lado de fora.',
  'Mira levou a última mensagem de Kavi a Ravara. Ainda guarda a pena branca que encontrou na balsa.',
  'Iri aprendeu com Nila a ler a lua nos canais do palácio. No céu do eclipse, viu cinco reflexos.',
  'Ravi fundiu o badalo do sino de Nalin. Reconheceria a sua voz até no fundo de um poço.',
  'Tara conhece cada curva da estrada de Ravara. Guiou três caravanas pelo desfiladeiro às escuras.',
  'Dev cresceu entre as raízes de Saruni. Sabe onde a correnteza deixa os barcos que o porto dá por perdidos.',
  'Surya marcou com Ojas as trilhas de Himari. Carrega num cristal a voz de sua primeira mestra.',
  'Maya cuida do viveiro de Leela. Na manhã do eclipse, encontrou sal nas folhas do lótus.'
]

export const restored = [
  'Leela remendou a corda. Na torre de Nalin, a pétala de cobre aguarda os outros sinos.',
  'Kavi reabriu a comporta. Os barcos voltaram a sair com a maré.',
  'As torres de Ravara voltaram a guiar as caravanas. A lente da ordem imperial ficou com Rina.',
  'Ojas abriu a passagem. As oito marcas das Casas estão à vista na torre de Himari.',
  'Nila abriu o palácio aos barqueiros. Agora qualquer criança pode subir à torre para tocar o sino.'
]

export const lastPage = campaign => campaign.done ? clues.length + 1 : campaign.index + 1
export const currentStory = campaign => campaign.done ? epilogue[0] : clues[campaign.index]

export function chronicle(campaign, page = lastPage(campaign)) {
  if (!Number.isInteger(page) || page < 0 || page > lastPage(campaign)) return null
  if (page === 0) return {title:'O rio às avessas', tag:'Prólogo', lines:prologue, region:0}
  if (page === clues.length + 1) return {title:'A volta das águas', tag:'Epílogo', lines:epilogue, region:4}
  const i = page - 1, region = Math.floor(i / 6)
  return {title:contractName(i), tag:regions[region].name+' · '+page+'/30', lines:[clues[i]], region}
}
