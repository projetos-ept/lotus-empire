// Os intervalos de cada faixa são medidos na arte original de 1536 × 1024.
// [altura no desenho, margem esquerda do piso, margem direita do piso]
const areas = [
  { // Pátio. Recorta o lago, os dois altares, as árvores e as escadarias.
    center: [768, 520],
    bands: [
      [265, 615, 887], [317, 511, 1060], [346, 409, 1160],
      [389, 336, 1240], [447, 210, 1335], [486, 157, 1378],
      [552, 237, 1340], [610, 253, 1300], [692, 318, 1188],
      [739, 361, 1060], [777, 436, 1003], [809, 623, 964],
      [862, 716, 863], [888, 786, 826]
    ]
  },
  { // Templo. Evita o precipício, os braseiros e as copas em primeiro plano.
    center: [768, 484],
    bands: [
      [306, 439, 1215], [356, 352, 1294], [422, 213, 1360],
      [477, 123, 1382], [544, 139, 1349], [596, 151, 1266],
      [653, 155, 1180], [694, 204, 1060], [732, 307, 960],
      [769, 370, 907], [798, 451, 792], [836, 542, 722],
      [854, 586, 621]
    ]
  }
]

const w = 64, h = w * 0.55

// Interpola ambas as margens entre duas alturas vizinhas.
function limits(bands, y) {
  const next = bands.findIndex(row => row[0] >= y)
  if (next < 0 || y < bands[0][0]) return [Infinity, -Infinity]
  if (next === 0) return bands[0].slice(1)
  const a = bands[next - 1], b = bands[next]
  const t = (y - a[0]) / (b[0] - a[0])
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

function makeLayer({center: [cx, cy], bands}) {
  const tiles = []
  for (let j = -Math.floor(cy * 2 / h); cy + j * h / 2 <= 1024; j++) {
    const y = cy + j * h / 2
    // Cada vértice e cada mudança de direção nas margens precisam caber.
    const cuts = [y - h / 2, y, y + h / 2]
    for (const [at] of bands) if (Math.abs(at - y) < h / 2) cuts.push(at)
    let low = 0, high = 1536
    for (const at of cuts) {
      const [left, right] = limits(bands, at)
      const radius = Math.max(0, w / 2 - Math.abs(at - y) / .55)
      low = Math.max(low, left + radius)
      high = Math.min(high, right - radius)
    }
    const phase = cx + (j % 2) * w / 2
    for (let x = phase + Math.ceil((low - phase) / w) * w; x <= high; x += w) {
      tiles.push({x, y, w, h})
    }
  }
  return tiles
}

const layers = areas.map(makeLayer)

// Centros e dimensões em pixels da cena. Tratar as camadas como somente leitura.
export function floorTiles(zone) {
  return layers[zone] ?? []
}
