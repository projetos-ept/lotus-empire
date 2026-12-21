// Regiões de leitura dos PNGs originais, em pixels [x, y, largura, altura].
// Cada retângulo inclui uma margem para a transparência nas bordas do desenho.
export const rects = [
  [10, 4, 385, 402], [431, 7, 373, 402], [855, 8, 389, 402],
  [8, 454, 385, 324], [442, 423, 349, 360], [838, 430, 412, 373],
  [2, 801, 432, 445], [507, 838, 231, 391], [862, 866, 355, 318]
]

// Quatro poses de movimento/preparo e uma de impacto por herói.
// Altura fixa de 294 px. A linha do chão fica 8–10 px acima da base.
// As larguras acompanham a pose para acomodar a extensão dos braços.
export const animRects = [
  [[31, 0, 270, 294], [354, 9, 236, 294], [660, 2, 246, 294], [980, 0, 295, 294], [1293, 1, 326, 294]],
  [[29, 315, 253, 294], [348, 314, 244, 294], [655, 314, 274, 294], [972, 305, 280, 294], [1287, 314, 306, 294]],
  [[29, 645, 284, 294], [350, 650, 266, 294], [650, 637, 291, 294], [958, 640, 295, 294], [1265, 641, 354, 294]]
]
