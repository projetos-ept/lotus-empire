// Máscara compacta das poses do Dragão do Eclipse. Lê o PNG na preparação
// da versão e dispensa getImageData em páginas abertas por file://.
import {execFileSync} from 'node:child_process'
import {readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {extra} from '../src/extra.js'

const file = fileURLToPath(new URL('../public/bicho4.png', import.meta.url))
const target = new URL('../src/dragon-mask.js', import.meta.url)
const png = readFileSync(file)
const w = png.readUInt32BE(16), h = png.readUInt32BE(20)
const alpha = execFileSync('magick', [file,'-alpha','extract','-depth','8','gray:-'], {
  windowsHide:true, maxBuffer:w*h+65536
})
if (alpha.length !== w*h) throw new Error('Plano alfa incompleto')
const step = 4
function mask([left, top, width, height]) {
  const cols = Math.ceil(width/step)
  if (cols > 53) throw new Error('A máscara precisa de mais de 53 bits por linha')
  const rows = []
  for (let y=0; y<height; y+=step) {
    let row = 0
    for (let x=0; x<width; x+=step) {
      let occupied = false
      for (let j=y; j<Math.min(height,y+step) && !occupied; j++) {
        for (let i=x; i<Math.min(width,x+step); i++) {
          if (alpha[(top+j)*w+left+i] >= 96) { occupied=true; break }
        }
      }
      if (occupied) row += 2**(x/step)
    }
    rows.push(row)
  }
  return rows
}

// A derrota não recebe toques. As demais sete colunas são clicáveis.
const data = extra.bicho4.map(poses=>poses.slice(0,7).map(mask))
const source = '// Gerado por tools/collect-dragon.mjs. Um bit por bloco de 4 × 4 pixels.\n' +
  'export const dragonBlock = ' + step + '\nexport const dragonMask = [\n' +
  data.map(row=>'  [\n    '+row.map(pose=>JSON.stringify(pose)).join(',\n    ')+'\n  ]').join(',\n') +
  '\n]\n'
if (process.argv[2] === '--check') {
  if (readFileSync(target,'utf8').replace(/\r\n/g,'\n') !== source)
    throw new Error('Máscara desatualizada. Confira a folha antes de regenerar.')
  console.log('56 máscaras conferem com a folha do dragão.')
} else if (process.argv.length===2) {
  writeFileSync(target,source)
} else throw new Error('Uso: node tools/collect-dragon.mjs [--check]')
