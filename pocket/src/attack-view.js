// Oito rumos do piso, já projetados na tela. A primeira linha olha para sul.
const diagonals = Math.SQRT1_2
const directions = [
  [0, 1], [diagonals, diagonals], [1, 0], [diagonals, -diagonals],
  [0, -1], [-diagonals, -diagonals], [-1, 0], [-diagonals, diagonals]
].map(([x, y]) => [x, y * .55])

// A arma também entra no retângulo do recorte. Ao estendê-la, o centro do
// retângulo se afasta dos pés. Correções horizontais na escala do campo,
// medidas na faixa inferior de 23% da silhueta. Pares preparo/golpe, sul e norte.
const footOffsets = {
  avir: [[-4,5],[-2,15]], tara: [[-5,5],[-2,14]],
  mira: [[-1,-1],[-1,0]], dev: [[-2,-3],[0,0]],
  iri: [[3,5],[1,7]], surya: [[-2,4],[3,3]],
  ravi: [[2,7],[4,12]], maya: [[-5,1],[-5,0]]
}
// Nas diagonais do dragão, a cauda e as asas também deslocam o recorte.
// Mantenha o apoio da pose de repouso enquanto a cabeça avança.
const dragonFeet = {1: [-12,-5], 3: [0,20], 5: [20,-3], 7: [19,-10]}

export function attackOffset(actor, dir, col, remaining, usingSkill) {
  const dragon = actor === 'bicho4'
  const correction = dragon ? dragonFeet[dir] : footOffsets[actor]?.[dir / 4]
  const release = usingSkill ? .2 : .16
  const preparing = col === 4
  const t = preparing ? (remaining - release) / .15 : remaining / release
  const reach = dragon ? 26 : 17
  const impulse = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * (preparing ? -5 : reach)
  const [dx, dy] = directions[dir]
  return [dx * impulse + (correction?.[col - 4] ?? 0), dy * impulse]
}

// A marca segue a elipse do piso. Fica por cima dos pés, inclusive quando o
// corpo esconde a metade norte do círculo de seleção.
export function drawFacing(c, x, y, dir, color, dragon, striking) {
  const radius = (dragon ? 114 : 62) + (striking ? 11 : 0)
  const width = dragon ? 23 : 14
  c.save()
  c.translate(x, y)
  c.scale(1, .55)
  c.rotate((2 - dir) * Math.PI / 4)
  c.translate(radius, 0)
  c.beginPath()
  c.moveTo(width * .72, 0)
  c.lineTo(-width * .55, width)
  c.lineTo(-width * .2, 0)
  c.lineTo(-width * .55, -width)
  c.closePath()
  c.lineJoin = 'round'
  c.lineWidth = 4
  c.strokeStyle = '#211327e0'
  c.stroke()
  c.fillStyle = color
  c.fill()
  c.strokeStyle = '#fff3d8'
  c.lineWidth = 1.5
  c.stroke()
  if (dragon) {
    // Um segundo filete mantém a ponta legível sobre as asas e a aura.
    c.beginPath()
    c.moveTo(-width, width * .72)
    c.lineTo(-width * .67, 0)
    c.lineTo(-width, -width * .72)
    c.stroke()
  }
  c.restore()
}

// A trilha aponta para o alvo real da flecha, da centelha ou do punho.
// A projeção já foi aplicada às duas pontas. Não escale o vetor outra vez.
export function drawTrail(c, hero, x, y, dx, dy, color) {
  if (hero === 0 || Math.hypot(dx, dy) < 1) return
  c.save()
  c.translate(x, y)
  c.rotate(Math.atan2(dy, dx))
  c.lineCap = 'round'
  if (hero === 1) {
    c.beginPath()
    c.moveTo(-19, 0)
    c.lineTo(5, 0)
    c.moveTo(-15, -4)
    c.lineTo(-10, 0)
    c.lineTo(-15, 4)
    c.strokeStyle = '#fff2ae'
    c.lineWidth = 2.6
    c.stroke()
    c.beginPath()
    c.moveTo(11, 0)
    c.lineTo(0, -5)
    c.lineTo(0, 5)
    c.closePath()
    c.fillStyle = color
    c.fill()
    c.lineWidth = 1.4
    c.strokeStyle = '#123e32'
    c.stroke()
  } else if (hero === 2) {
    c.beginPath()
    c.moveTo(-28, 0)
    c.quadraticCurveTo(7, -14, 7, 0)
    c.quadraticCurveTo(7, 14, -28, 0)
    c.fillStyle = color
    c.fill()
    c.beginPath()
    c.arc(1, 0, 4, 0, Math.PI * 2)
    c.fillStyle = '#fff8ff'
    c.fill()
  } else {
    c.beginPath()
    for (const offset of [-7, 0, 7]) {
      c.moveTo(offset ? -17 : -25, offset)
      c.lineTo(offset ? 0 : 7, offset * .6)
    }
    c.strokeStyle = '#ffe8a3'
    c.lineWidth = 3
    c.stroke()
  }
  c.restore()
}
