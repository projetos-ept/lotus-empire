// Cada região tem seis contratos. Os encontros comuns usam os tipos de
// game.js em ordem de coleta [javali, naja, tigre]. O tipo 6 encerra a etapa.
export const regions = [
  {
    name: 'Pátio do Lótus',
    story: 'Em Nalin, o rio sobe a serra e o sino de Arun emudeceu. Leela precisa de brasas para examinar o bronze.',
    boss: 'O Vigia de Cobalto'
  },
  {
    name: 'Manguezal de Jade',
    story: 'Em Saruni, barcos vazios voltam contra a maré. Kavi reconheceu a lanterna de uma balsa que desapareceu no eclipse.',
    boss: 'A Rainha das Raízes'
  },
  {
    name: 'Desfiladeiro Solar',
    story: 'Em Ravara, os faróis registram em vidro cada ordem da capital. Rina procura a lente da noite do incêndio.',
    boss: 'O Leão do Zênite'
  },
  {
    name: 'Passo de Cristal',
    story: 'Em Himari, a geleira conserva o som dos antigos sinos. Ojas abriu uma trilha até a primeira torre do Império.',
    boss: 'A Sentinela de Gelo'
  },
  {
    name: 'Templo da Lua',
    story: 'Em Chandri, a água já cobre os degraus do trono. Nila espera no altar da Lua, onde nascem os cinco rios.',
    boss: 'O Devorador da Lua'
  }
]

// Nome, ícone narrativo da coleta, quantidades por tipo de fera e número
// de conjuntos. Uma coleta composta consome mentalmente uma de cada espécie
// indicada, em qualquer ordem. A contagem é isolada do inventário da forja.
const contracts = [
  ['O sino mudo', 'Brasas', [1,0,0], 4],
  ['Água de âmbar', 'Escamas', [0,1,0], 5],
  ['O guardião do pomar', 'Garras', [0,0,1], 3],
  ['A ponte de Arun', 'Aros', [1,1,0], 5],
  ['Fios de açafrão', 'Cordões', [1,0,1], 3],
  ['A primeira pétala', 'Selos', [1,1,1], 3],

  ['O cais submerso', 'Pérolas', [0,1,0], 6],
  ['A sombra da figueira', 'Bigodes', [0,0,1], 4],
  ['Raízes à deriva', 'Presas', [1,0,0], 7],
  ['Luzes do mangue', 'Lampiões', [0,1,1], 4],
  ['A barca de jade', 'Remendos', [2,1,0], 4],
  ['O coração do lago', 'Amuletos', [1,2,1], 4],

  ['Pegadas na areia', 'Marcas', [0,0,1], 5],
  ['A trilha de ocre', 'Pedras', [1,0,0], 8],
  ['Espelhos do meio-dia', 'Lentes', [0,1,0], 9],
  ['A torre partida', 'Travas', [2,0,1], 5],
  ['A última caravana', 'Insígnias', [0,2,1], 5],
  ['O farol do sol', 'Faíscas', [2,1,1], 5],

  ['A subida branca', 'Fagulhas', [1,0,0], 10],
  ['O leito do degelo', 'Cristais', [0,1,0], 11],
  ['A fera invisível', 'Vestígios', [0,0,1], 6],
  ['O abrigo azul', 'Lacres', [1,2,0], 6],
  ['A escada celeste', 'Degraus', [2,0,1], 6],
  ['O eco da montanha', 'Sinos', [1,2,1], 6],

  ['O véu do crepúsculo', 'Fios', [0,1,0], 12],
  ['O jardim suspenso', 'Pétalas', [0,0,1], 7],
  ['O braseiro da noite', 'Carvões', [1,0,0], 13],
  ['O relógio de prata', 'Engrenagens', [0,2,1], 7],
  ['A coroa do eclipse', 'Joias', [2,1,0], 7],
  ['O último luar', 'Selos lunares', [2,2,1], 8]
]

const hour = 3600
// Marcos acumulados. A primeira pétala abre Saruni em 3 h. As demais
// regiões levam 6 h 30, 6 h 30, 7 h e 7 h. Nenhum marco ficou mais tarde
// que na versão de 1 h por contrato, inclusive nas jornadas em andamento.
const firstRegionMinutes = [5, 20, 45, 80, 125, 180]
export function contractSeconds(index) {
  if (index < 6) return firstRegionMinutes[index] * 60
  const later = index - 5
  return (180 + Math.min(12, later) * 65 + Math.max(0, later - 12) * 70) * 60
}
const regionOf = index => Math.floor(index / 6)
const lastIndex = contracts.length - 1
export const contractName = index => contracts[index][0]
const species = ['javali','naja','tigre']

export function newCampaign() {
  return {
    index: 0, seconds: 0, kills: 0, bosses: 0, done: false,
    // Totais no início do contrato atual. Permitem exibir o histórico da jornada.
    startKills: 0, startBosses: 0, loot: [0,0,0], carry: 0
  }
}

function status(c) {
  const region = regionOf(c.index)
  const [name, material, recipe, target] = contracts[c.index]
  const neededBosses = region + 2 + (c.index % 6 === 5 ? 1 : 0)
  const neededKills = 5 * neededBosses
  const kills = c.kills - c.startKills
  const bosses = c.bosses - c.startBosses
  const sets = Math.min(...recipe.map((number,i) => number ? Math.floor(c.loot[i] / number) : Infinity))
  const remaining = Math.max(0, contractSeconds(c.index) - c.seconds)
  const ready = remaining === 0 && sets >= target && kills >= neededKills && bosses >= neededBosses
  return {region, name, material, recipe, target, sets, remaining, kills, bosses, neededKills, neededBosses, ready}
}

// O jogo fornece apenas tempo efetivamente jogado. O relógio acumulado mantém
// todo o excedente enquanto os objetivos locais recomeçam a cada contrato.
export function record(c, dt = 0, monster = 0) {
  if (c.done) return false
  if (Number.isFinite(dt) && dt > 0) {
    // Soma compensada para que, por exemplo, 216.000 quadros a 60 Hz somem 1 h.
    const delta = dt - c.carry
    const next = c.seconds + delta
    c.carry = (next - c.seconds) - delta
    c.seconds = next
  }
  if (monster === 3 || monster === 4 || monster === 5) {
    c.kills++
    c.loot[monster - 3]++
  }
  if (monster !== 6) return false
  c.bosses++
  if (!status(c).ready) return false
  if (c.index === lastIndex) {
    c.done = true
  } else {
    c.index++
    c.startKills = c.kills
    c.startBosses = c.bosses
    c.loot = [0,0,0]
  }
  return true
}

export function clock(seconds) {
  const n = Math.floor(seconds)
  const two = value => String(value).padStart(2, '0')
  return [Math.floor(n / hour), two(Math.floor(n / 60) % 60), two(n % 60)].join(':')
}

export function report(c) {
  const q = status(c)
  const title = (c.index + 1) + '/30 · ' + q.name
  const time = clock(c.seconds)
  const region = q.region
  let objective
  if (c.done) {
    objective = 'Campanha concluída · ' + c.kills + ' feras · ' + c.bosses + ' chefes'
  } else if (q.ready) {
    objective = 'Selo pronto · Derrote ' + regions[region].boss
  } else {
    const progress = (n, max) => Math.min(n, max) + '/' + max
    const parts = [
      'Feras ' + progress(q.kills, q.neededKills),
      'Chefes ' + progress(q.bosses, q.neededBosses)
    ]
    const missing = q.recipe.flatMap((count, i) => {
      const left = count * q.target - c.loot[i]
      return left > 0 ? [left + '× ' + species[i]] : []
    })
    parts.push(q.material + ' ' + progress(q.sets, q.target) + (missing.length ? ' (' + missing.join(', ') + ')' : ''))
    if (q.remaining > 0) parts.push('Tempo restante ' + clock(Math.ceil(q.remaining)))
    parts.push('Conclua no chefe')
    objective = parts.join(' · ')
  }
  return {title, objective, time, region}
}
