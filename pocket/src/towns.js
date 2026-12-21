import { stones } from './forge.js'

// A cidade e a pedra vendida usam o mesmo índice da região na campanha.
export const towns = [
  {
    name: 'Vila de Nalin', merchant: 'Meena', smith: 'Taran', master: 'Leela',
    story: 'Desde que o sino calou, Leela bate uma colher de pau na panela de Meena para abrir a feira. Os vizinhos ainda olham para a torre.',
    specials: ['Bolsa de pétalas', 'Cofre do sineiro']
  },
  {
    name: 'Porto de Saruni', merchant: 'Basu', smith: 'Jaya', master: 'Kavi',
    story: 'Kavi amarrou as oficinas às raízes do mangue. À noite, uma lanterna solitária sobe o canal contra a maré.',
    specials: ['Cesto de junco', 'Arca dos barqueiros']
  },
  {
    name: 'Mirante de Ravara', merchant: 'Uma', smith: 'Dharan', master: 'Rina',
    story: 'À sombra dos faróis apagados, Rina divide o último pão da caravana com os passageiros da balsa.',
    specials: ['Alforje de ocre', 'Tesouro do farol']
  },
  {
    name: 'Fortaleza de Himari', merchant: 'Kiran', smith: 'Vani', master: 'Ojas',
    story: 'Na forja sob o glaciar, Ojas aquece um cristal entre as mãos. Alguém lá dentro chama por Leela.',
    specials: ['Estojo de cristal', 'Cofre da montanha']
  },
  {
    name: 'Cidadela de Chandri', merchant: 'Anila', smith: 'Samar', master: 'Nila',
    story: 'Na praça alagada, Nila acende velas nas janelas do palácio para guiar os barcos até o altar.',
    specials: ['Bolsa do luar', 'Relicário do eclipse']
  }
]

// Cada entrega avança para a próxima missão da cidade. As colunas de caça
// correspondem aos tipos 3 a 6 de game.js, em ordem.
const requests = [
  [
    ['Raízes do lótus', 'O poço secou. Só me restam as mudas que plantei à sombra do sino. Afaste os javalis antes que arranquem as últimas raízes.', [2,0,0,0]],
    ['O chá de Meena', 'Recolha escamas de naja para filtrar a água do poço.', [0,4,0,0]],
    ['O carro do sino', 'Abra caminho para a carroça de bronze até a porta do templo.', [3,0,2,1]]
  ],
  [
    ['Veneno na maré', 'Traga presas de naja para preparar o antídoto dos remadores.', [0,3,0,0]],
    ['Redes rasgadas', 'Proteja as redes de pesca estendidas nas margens.', [3,0,2,0]],
    ['A balsa noturna', 'Escolte as balsas que levam lanternas ao santuário.', [0,4,1,2]]
  ],
  [
    ['Fogo na estrada', 'Recolha brasas dos javalis para os faróis da ponte.', [4,0,0,0]],
    ['Peles de sol', 'Consiga garras de tigre e escamas de naja para os arreios.', [0,3,2,0]],
    ['Faróis de vigia', 'Proteja os acendedores na subida às torres de ocre.', [5,0,2,2]]
  ],
  [
    ['Garras de gelo', 'Traga garras de tigre para reforçar as botas dos guias.', [0,0,2,0]],
    ['A trilha soterrada', 'Procure as balizas de cristal perdidas na nevasca.', [4,4,0,0]],
    ['A chama da forja', 'Garanta a passagem dos carregadores de carvão pelo desfiladeiro.', [4,0,3,2]]
  ],
  [
    ['Vigília das fontes', 'Expulse as feras dos canais que irrigam o jardim lunar.', [3,3,0,0]],
    ['O tear da noite', 'Traga escamas e garras para decorar o manto de prata.', [0,5,3,0]],
    ['Procissão do eclipse', 'Defenda o cortejo até que a lua volte a iluminar o altar.', [5,5,3,3]]
  ]
]
const species = ['Javalis', 'Najas', 'Tigres', 'Chefes']
const fresh = () => ({count: 0, active: false, kills: [0,0,0,0]})
export const newTowns = () => towns.map(fresh)

export function unlocked(s, r) {
  return Number.isInteger(r) && r >= 0 && r < towns.length && r * 6 <= (s.campaign?.index ?? 0)
}

// Cada oferta indica o total recebido. O preço de refino continua separado.
function offers(r) {
  const gem = stones[r], price = [8,12,16,24,32][r]
  return [
    {id: 'potion', name: 'Poção de vida', price: 12, potions: 1, gems: 0, requires: 0,
      description: 'Recupera 55% da vida máxima.'},
    {id: gem.id, name: gem.name, price, potions: 0, gems: 1, requires: 0,
      description: 'Pedra de refino até +' + gem.limit + '.'},
    {id: 'satchel', name: towns[r].specials[0], price: price + 18, potions: 2, gems: 1, requires: 1,
      description: '2 poções e 1 ' + gem.name + '.'},
    {id: 'coffer', name: towns[r].specials[1], price: price * 2 + 12, potions: 1, gems: 3, requires: 3,
      description: '1 poção e 3 ' + gem.name + '.'}
  ]
}

export function stock(s, r) {
  if (!unlocked(s, r)) return []
  const count = s.towns?.[r]?.count ?? 0
  return offers(r).map(({id, name, price, description, requires}) => {
    const available = count >= requires
    if (!available) description += ' Libere na ' + requires + 'ª entrega.'
    return {id, name, description, price, available}
  })
}

export function buyTown(s, r, id) {
  if (!unlocked(s, r)) return false
  const item = offers(r).find(a => a.id === id)
  if (!item || (s.towns?.[r]?.count ?? 0) < item.requires || !(s.gold >= item.price)) return false
  s.gold -= item.price
  s.potions += item.potions
  s.bag.gems[r] += item.gems
  return true
}

function assignment(r, q) {
  const step = q.count % requests[r].length
  const [name, text, targets] = requests[r][step]
  const ready = q.active && targets.every((amount, i) => q.kills[i] >= amount)
  return {name, text, targets, ready, gold: 18 + r * 6 + step * 12, gems: step + 1}
}

export function townQuest(s, r) {
  if (!unlocked(s, r)) return null
  const q = s.towns?.[r] ?? fresh()
  const {name, text, targets, ready, gold, gems} = assignment(r, q)
  const objective = targets.flatMap((amount, i) => amount ? [species[i] + ' ' + q.kills[i] + '/' + amount] : []).join(' · ')
  let reward = gold + ' ouro · ' + gems + '× ' + stones[r].name
  const special = offers(r).find(a => a.requires === q.count + 1)
  if (special) reward += ' · Libera ' + special.name
  return {name, text, objective, reward, active: q.active, ready, count: q.count}
}

// Uma caça em região posterior também vale para pedidos antigos ainda abertos.
// Só conta abates necessários e sinaliza quando uma entrega acaba de ficar pronta.
export function townKill(s, region, type) {
  if (!unlocked(s, region) || !Number.isInteger(type) || type < 3 || type > 6) return false
  let completed = false
  for (let r = 0; r <= region; r++) {
    const q = s.towns?.[r]
    if (!q?.active) continue
    const {targets} = assignment(r, q)
    const i = type - 3
    if (q.kills[i] >= targets[i]) continue
    q.kills[i]++
    if (targets.every((amount, index) => q.kills[index] >= amount)) completed = true
  }
  return completed
}

export function takeQuest(s, r) {
  if (!unlocked(s, r)) return false
  s.towns ??= newTowns()
  const q = s.towns[r]
  if (!q.active) {
    q.active = true
    return true
  }
  const {ready, gold, gems} = assignment(r, q)
  if (!ready) return false
  s.gold += gold
  s.bag.gems[r] += gems
  s.towns[r] = {...fresh(), count: q.count + 1}
  return true
}
