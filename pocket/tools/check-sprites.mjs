// Conferência independente do recortador. Requer ImageMagick 7.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { avir } from '../src/avir.js'
import { directional } from '../src/directional.js'
import { frames } from '../src/frames.js'
import { extra } from '../src/extra.js'

const sheets = { avir, ...frames, ...extra, ...directional }
let total = 0
for (const [id, rows] of Object.entries(sheets)) {
  const file = fileURLToPath(new URL('../public/' + id + '.png', import.meta.url))
  const png = readFileSync(file)
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20)
  const alpha = execFileSync('magick', [file, '-alpha', 'extract', '-depth', '8', 'gray:-'], {
    windowsHide: true, maxBuffer: w * h + 65536
  })
  assert.equal(alpha.length, w * h, id)
  const [height, width] = /^av\d$/.test(id) ? [4, 5] : id === 'queda' ? [5, 6] : [8, 8]
  assert.equal(rows.length, height, id)
  assert.ok(rows.every(row => row.length === width), id)
  const seen = new Uint8Array(alpha.length)
  for (const [left, top, rw, rh] of rows.flat()) {
    const label = id + ' (' + left + ', ' + top + ')'
    assert.ok([left, top, rw, rh].every(Number.isInteger), label)
    assert.ok(left >= 0 && top >= 0 && left + rw <= w && top + rh <= h, label)
    let pixels = 0
    for (let y = top; y < top + rh; y++) {
      for (let x = left; x < left + rw; x++) {
        const i = y * w + x
        if (alpha[i] < 30) continue
        if (seen[i]) assert.fail(label + ' contém pixel repetido em ' + x + ', ' + y)
        seen[i] = 1
        pixels++
      }
    }
    assert.ok(pixels, label + ' vazio')
    total++
  }
  for (let i = 0; i < alpha.length; i++) {
    if (alpha[i] >= 30 && !seen[i]) assert.fail(id + ' perdeu o pixel ' + i % w + ', ' + Math.floor(i / w))
  }
}
console.log(total + ' recortes em ' + Object.keys(sheets).length + ' folhas. Todos os pixels com alfa ≥ 30 aparecem uma vez.')
