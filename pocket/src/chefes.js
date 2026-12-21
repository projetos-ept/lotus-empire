// Índices de origem nas duas folhas transparentes, contados a partir de zero.
// Linhas de cima para baixo: S, SE, E, NE, N, NO, O, SO.
// Colunas: repouso, passo A, passo B, passo C, preparo, ataque, dano, derrota.
// Cada direção tem desenhos próprios. Não é preciso espelhar as poses.
export const chefes = {
  tiger: {rows: [0, 1, 2, 3, 4, 5, 6, 7], cols: [0, 1, 2, 3, 4, 5, 6, 7]},
  boss:  {rows: [0, 1, 2, 3, 4, 5, 6, 7], cols: [0, 1, 2, 3, 4, 5, 6, 7]}
}
