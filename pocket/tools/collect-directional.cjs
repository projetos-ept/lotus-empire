// Gera as tabelas das seis folhas carregadas sob demanda, sem tocar nas demais.
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const {readFileSync, writeFileSync} = require('node:fs')
const {resolve} = require('node:path')

const check = process.argv[2] === '--check'
if (process.argv.length !== (check ? 3 : 2)) {
  throw new Error('Uso: node tools/collect-directional.cjs [--check]')
}
const root = resolve(__dirname, '..')
const target = resolve(root, 'src/directional.js')
const heroes = ['iri', 'ravi', 'tara', 'dev', 'surya', 'maya']
function collect(id) {
  const file = resolve(root, 'public', id + '.png')
  const rows = JSON.parse(execFileSync(process.execPath, [
    resolve(__dirname, 'atlas.cjs'), file, '8', '8'
  ], {encoding:'utf8'}))
  const png = readFileSync(file)
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20)
  // A ponta da lâmina de Tara no golpe para leste termina na coluna 957.
  // Mova essa coluna da reação ao dano para o golpe na folha atual.
  if (id === 'tara' && w === 1254 && h === 1254) {
    const [, , , , , strike, hurt] = rows[2]
    if (strike[0] + strike[2] === 957 && hurt[0] === 957) {
      strike[2]++
      hurt[0]++
      hurt[2]--
    }
  }
  assert.equal(rows.length, 8, id)
  for (const row of rows) {
    assert.equal(row.length, 8, id)
    for (const rect of row) {
      const [x, y, width, height] = rect
      assert.ok(rect.length === 4 && rect.every(Number.isInteger), id)
      assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0 && x + width <= w && y + height <= h, id)
    }
  }
  return '  ' + id + ': [\n    ' + rows.map(row => JSON.stringify(row)).join(',\n    ') + '\n  ]'
}

const source = '// Gerado por tools/collect-directional.cjs. Linhas S, SE, E, NE, N, NO, O, SO.\n' +
  'export const directional = {\n' + heroes.map(collect).join(',\n') + '\n}\n'
if (check) {
  if (readFileSync(target, 'utf8').replace(/\r\n/g, '\n') !== source) {
    throw new Error('src/directional.js diverge dos recortes automáticos. Confira as folhas antes de regenerar a tabela.')
  }
  console.log('Os 384 recortes conferem com src/directional.js.')
} else {
  writeFileSync(target, source)
  console.log('src/directional.js atualizado com 384 recortes.')
}
