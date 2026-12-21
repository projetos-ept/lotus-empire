// Gera apenas a tabela das criaturas adicionais. O coletor principal cuida de frames.js.
const {execFileSync} = require('node:child_process')
const {readFileSync, writeFileSync} = require('node:fs')
const {resolve} = require('node:path')

const root = resolve(__dirname, '..')
const target = resolve(root, 'src/extra.js')
const check = process.argv[2] === '--check'
if (process.argv.length > (check ? 3 : 2)) {
  throw new Error('Uso: node tools/collect-extra.cjs [--check]')
}

function collect(id) {
  const file = resolve(root, 'public', id + '.png')
  const rows = JSON.parse(execFileSync(process.execPath, [
    resolve(__dirname, 'atlas.cjs'), file, '8', '8'
  ], {encoding: 'utf8'}))
  const png = readFileSync(file)
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20)
  function valid(rect) {
    if (!Array.isArray(rect) || rect.length !== 4 || !rect.every(Number.isInteger)) return false
    const [x, y, width, height] = rect
    return x >= 0 && y >= 0 && width > 0 && height > 0 && x + width <= w && y + height <= h
  }
  if (rows.length !== 8 || !rows.every(row => row.length === 8 && row.every(valid))) {
    throw new Error(id + ' precisa de 8 linhas e 8 colunas com recortes válidos')
  }
  const lines = rows.map(row => '    ' + JSON.stringify(row)).join(',\n')
  return '  ' + id + ': [\n' + lines + '\n  ]'
}

// Monte e valide as cinco folhas antes de substituir a tabela.
const entries = Array.from({length: 5}, (_, i) => collect('bicho' + i))
const source = '// Linhas S, SE, E, NE, N, NW, W, SW. Colunas: repouso, passos A/B/C, preparo, ataque, dano, queda.\n' +
  'export const extra={\n' + entries.join(',\n') + '\n}\n'
if (check) {
  if (readFileSync(target, 'utf8').replace(/\r\n/g, '\n') !== source) {
    throw new Error('A tabela gerada difere de src/extra.js. Confira os recortes antes de substituir a tabela.')
  }
  console.log('Os 320 recortes conferem com src/extra.js.')
} else {
  writeFileSync(target, source)
  console.log('src/extra.js atualizado com 320 recortes.')
}
