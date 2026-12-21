// node tools/atlas.cjs public/av.png [linhas] [colunas]
// A saída é uma matriz [linha][coluna] de retângulos [x, y, largura, altura].
const { execFileSync } = require('node:child_process')
const { resolve } = require('node:path')

const threshold = 24

function readAlpha(file) {
  const options = { windowsHide: true }
  const size = execFileSync('magick', [
    'identify', '-ping', '-format', '%m %w %h %[channels]', file
  ], options).toString().trim().split(/\s+/)
  const [format, width, height, channels] = size
  const w = Number(width)
  const h = Number(height)
  if (format !== 'PNG' || !/a$/i.test(channels)) {
    throw new Error('A folha precisa ser um PNG com canal alfa.')
  }
  const alpha = execFileSync('magick', [
    file, '-alpha', 'extract', '-depth', '8', 'gray:-'
  ], { ...options, maxBuffer: w * h + 65536 })
  if (alpha.length !== w * h) throw new Error('Dimensões incompatíveis com o plano alfa.')
  if (alpha.every(v => v >= threshold)) throw new Error('Não há fundo transparente para separar as poses.')
  return { w, h, alpha }
}

// Guarda ilhas de pixels conectados em oito direções, inclusive detalhes
// separados da figura. Resíduos isolados e halos quase invisíveis não contam.
function occupancy({ alpha, w, h }, cellArea) {
  const mask = new Uint8Array(alpha.length)
  const queue = new Uint32Array(alpha.length)
  const minSize = Math.max(3, Math.round(cellArea * 0.00007))
  for (let i = 0; i < alpha.length; i++) {
    if (mask[i] || alpha[i] < threshold) continue
    let size = 1
    queue[0] = i
    mask[i] = 1
    for (let head = 0; head < size; head++) {
      const at = queue[head]
      const x = at % w
      const y = Math.floor(at / w)
      for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++) {
        for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) {
          const next = yy * w + xx
          if (mask[next] || alpha[next] < threshold) continue
          mask[next] = 1
          queue[size++] = next
        }
      }
    }
    if (size >= minSize) {
      for (let j = 0; j < size; j++) mask[queue[j]] = 2
    }
  }
  return mask
}

// A divisória passa entre dois pixels. Procuramos uma faixa de baixa
// ocupação, com preferência pelo centro previsto quando há mais de um vão.
function dividers(profile, count) {
  const pitch = profile.length / count
  const cuts = [0]
  const radius = Math.max(1, Math.round(pitch * 0.018))
  for (let i = 1; i < count; i++) {
    const center = pitch * i
    let best = Infinity
    let split = Math.round(center)
    for (let t = Math.ceil(center - pitch * 0.32); t <= center + pitch * 0.32; t++) {
      let cost = Math.abs(t - center) / pitch
      for (let k = 0; k < radius; k++) {
        cost += (profile[t - k - 1] + profile[t + k]) * (radius - k)
      }
      if (cost < best) {
        best = cost
        split = t
      }
    }
    cuts.push(split)
  }
  return cuts.concat(profile.length)
}

function rectangles(file, rows, columns) {
  const source = readAlpha(file)
  const { w, h } = source
  if (w < columns * 8 || h < rows * 8) throw new Error('Folha pequena demais para a grade indicada.')
  const mask = occupancy(source, w * h / (columns * rows))
  const padding = Math.max(2, Math.round(Math.min(w / columns, h / rows) * 0.026))
  const yProfile = new Uint32Array(h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) if (mask[y * w + x] === 2) yProfile[y]++
  }
  const yCuts = dividers(yProfile, rows)
  return Array.from({ length: rows }, (_, row) => {
    const top = yCuts[row], bottom = yCuts[row + 1]
    const xProfile = new Uint32Array(w)
    for (let y = top; y < bottom; y++) {
      for (let x = 0; x < w; x++) if (mask[y * w + x] === 2) xProfile[x]++
    }
    // Cada fileira pode ter um alinhamento horizontal diferente.
    const xCuts = dividers(xProfile, columns)
    return Array.from({ length: columns }, (_, col) => {
      const left = xCuts[col], right = xCuts[col + 1]
      let x0 = right, y0 = bottom, x1 = left, y1 = top
      for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
          if (mask[y * w + x] !== 2) continue
          x0 = Math.min(x0, x)
          y0 = Math.min(y0, y)
          x1 = Math.max(x1, x + 1)
          y1 = Math.max(y1, y + 1)
        }
      }
      if (x1 <= x0 || y1 <= y0) throw new Error('Célula vazia na linha ' + (row + 1) + ', coluna ' + (col + 1))
      x0 = Math.max(left, x0 - padding)
      y0 = Math.max(top, y0 - padding)
      x1 = Math.min(right, x1 + padding)
      y1 = Math.min(bottom, y1 + padding)
      return [x0, y0, x1 - x0, y1 - y0]
    })
  })
}

try {
  const rows = Number(process.argv[3] ?? 4)
  const columns = Number(process.argv[4] ?? 5)
  if (!process.argv[2] || ![rows, columns].every(n => Number.isInteger(n) && n > 0) || process.argv.length > 5) {
    throw new Error('Uso: node tools/atlas.cjs arquivo.png [linhas] [colunas]')
  }
  console.log(JSON.stringify(rectangles(resolve(process.argv[2]), rows, columns)))
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
}
