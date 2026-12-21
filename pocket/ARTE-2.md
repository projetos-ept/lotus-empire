# Lotus Empire · Dev, Surya e Maya

As três folhas usam as ilustrações originais do projeto. O ImageGen integrado gerou os PNGs com transparência. A primeira coluna de cada folha de evolução define o traje e a aparência do personagem. O [caderno de arte](ARTE.md) descreve o restante do elenco e os cinco estágios de equipamento.

| Herói | Modelo do traje | Referência para a grade | Folha direcional | Pixels com alfa ≥ 30 |
| --- | --- | --- | --- | ---: |
| Dev · Casa Bruma | [av5](public/av5.png) | [Mira](public/mira.png) | [dev.png](public/dev.png) | 612.496 |
| Surya · Casa Estrela | [av6](public/av6.png) | [Avir](public/avir.png) | [surya.png](public/surya.png) | 632.479 |
| Maya · Casa Orvalho | [av7](public/av7.png) | [Avir](public/avir.png) | [maya.png](public/maya.png) | 570.422 |

Cada folha mede 1.254 × 1.254 pixels. As oito linhas mostram sul, sudeste, leste, nordeste, norte, noroeste, oeste e sudoeste, nessa ordem. As oito colunas mostram repouso, três passos, preparação, ataque, reação e queda. A segunda passagem corrigiu a mira de Dev para o sul, o norte e o noroeste e a orientação de Surya nas vistas de costas. A primeira geração de Maya foi aproveitada diretamente.

## Como conferir

Na pasta `pocket`, os comandos abaixo usam Node.js e ImageMagick 7 para listar os recortes em memória. Cada linha deve conter oito retângulos.

```powershell
node tools/atlas.cjs public/dev.png 8 8
node tools/atlas.cjs public/surya.png 8 8
node tools/atlas.cjs public/maya.png 8 8
```

Na verificação automática, os 192 retângulos cobriram exatamente uma vez cada um dos 1.815.397 pixels com alfa de pelo menos 30 em 255. Para conferir as tabelas, consulte o [coletor](tools/collect-directional.cjs) e os [recortes usados pelo jogo](src/directional.js).

## Leitura no campo

Uma simulação local em Chromium a 1.360 × 820 usou o [renderizador](src/render.js) e o [motor do jogo](src/game.js) para inspecionar 120 quadros no centro dos cinco biomas. Foram oito direções por personagem em cada fundo, com corrida no pátio e no desfiladeiro, ataque no manguezal, preparação no passo e reação ao dano no templo. Em cada quadro, o desenho usou a folha direcional esperada.

- **Dev.** O arco se alinha ao rosto no disparo para o sul. No manguezal, o verde da capa tem menos contraste. A aljava e o contorno do cabelo ajudam a reconhecer o arqueiro.
- **Surya.** O cabelo claro destaca a silhueta e encobre parte do gesto de lançamento de costas. A pedra do cajado ajuda a diferenciar norte e noroeste.
- **Maya.** A faixa vermelha e os dois coques destacam a lutadora. O laranja do traje se aproxima do piso solar. Os socos para norte e sul ainda apresentam leve inclinação para a direita.

Para conferir durante uma partida, abra **C**, escolha um dos três heróis e alterne as setas isoladas e em pares. Use **1** perto de uma fera para ver a transição da caminhada para o golpe. O traje em repouso voltado para sudeste pode mudar com o nível. A inspeção dos quadros não avalia a fluidez em celulares físicos.

## Pedidos enviados ao ImageGen

Em cada primeira passagem, a imagem 1 é o modelo do traje e a imagem 2 é a referência de grade indicada na tabela. Nas segundas passagens, a única entrada foi a folha gerada anteriormente. Todas as chamadas usaram `transparent_background: true`.

<details>
<summary>Dev · duas passagens</summary>

```text
Use case: precise-object-edit. Edit image 2 into one square transparent production sprite sheet for our original isometric fantasy RPG Lotus Empire. Replace every single character in image 2 with the SAME hero from ONLY THE FIRST COLUMN OF IMAGE 1. Use image 1 strictly for this character’s identity, silhouette, costume and colors. Use image 2 as the exact 8 by 8 layout, pose sequence, body angles and spacing template. Do not copy any clothing or props from image 2.

Subject in all 64 cells is the male archer Dev. Use his stern dark brows, tousled dark brown high ponytail with gold hair tie, emerald headband with small gold ornament, tan skin and hoop earrings. Keep the simple dark forest-green sleeveless tunic and short flowing green scarf, black trousers and brown leather boots, bracers and belt. Always include the curved wooden recurve bow, white-fletched arrows and small leather back quiver. No flower, no loose long hair, no sword. Ignore the four upgraded outfits in image 1. Match our game's painterly chibi style, three-head-tall full figures, clean dark outlines, clear silhouettes, rich highlights, subtle overhead camera. Stable scale and foot baseline in each row.

Preserve exactly EIGHT horizontal rows with exactly EIGHT separate poses each, invisible regular grid like image 2. Face one direction per row. Turn head, torso, feet AND attack together by 45 degrees each successive row.
Row 1: south, direct FRONT view straight toward the viewer, both eyes visible, symmetrical.
Row 2: southeast, three-quarter front looking down and RIGHT.
Row 3: east, strict right profile.
Row 4: northeast, rear three-quarter looking up and RIGHT. Only the right cheek barely visible.
Row 5: north, straight BACK view. NO face visible in any pose.
Row 6: northwest, rear three-quarter looking up and LEFT. Only the left cheek barely visible. Fabric trails RIGHT.
Row 7: west, strict LEFT profile. Attack to the LEFT edge.
Row 8: southwest, front three-quarter looking down and LEFT. Attack to the LEFT edge.

Columns from left to right in every row:
1 standing at rest. 2 running left foot forward. 3 passing stride, one knee raised. 4 running opposite foot forward. 5 ready bow and nock an arrow. 6 release the bowstring, extended bow arm aiming an arrow in the exact direction of that row. 7 recoiling from a hit, leaning back. 8 defeated lying flat, head turned to the appropriate direction, no blood.

All 64 illustrations fully inside their own cells. Leave distinctly clear transparent gaps horizontally AND vertically, also at the outer edges. No touching or overlapping. No ground, shadows, effects, backdrop, letters, guides, numbers or grid lines. True transparent alpha background.
```

**Ajuste de direção**

```text
Precisely edit the transparent square sprite sheet of our green archer Dev. Keep the same character, dark brown high ponytail, headband, green scarf and outfit, brown bow and quiver. Keep exactly EIGHT rows and EIGHT columns, all 64 poses, stable feet and clear transparent gaps. Do not change the rest, movement, hurt or lying-down poses. ONLY adjust the aiming drawings in the fifth and sixth columns of rows 1, 5 and 6.
Row SIX (third row from bottom), columns FIVE and SIX only: show an archer from BEHIND aiming diagonally UP-LEFT in both poses. MOVE the BOW to the LEFT of his body, arm extended toward top LEFT. Bow and arrow need to be clearly on the LEFT side of each figure. Brown quiver is visible on his back on the RIGHT side. No attack toward the right in these cells.
Row FIVE, columns FIVE and SIX only: show the direct BACK view aiming UP, the bow is directly ahead of the figure, almost hidden. No face visible here.
Row ONE, columns FIVE and SIX only: a direct FRONT view aiming down toward the viewer, with the arrow foreshortened pointing directly at the viewer and the bow is vertical and centered in front of his chest.
The other rows, character design, proportions and layout stay as in the provided sprite sheet. No text, shadows, effects, backdrop or grid lines. True transparency.
```

</details>

<details>
<summary>Surya · duas passagens</summary>

```text
Use case: precise-object-edit. Edit image 2 into one square transparent production sprite sheet for our original isometric fantasy RPG Lotus Empire. Replace every single character in image 2 with the SAME hero from ONLY THE FIRST COLUMN OF IMAGE 1. Use image 1 strictly for this character’s identity, silhouette, costume and colors. Use image 2 as the exact 8 by 8 layout, pose sequence, body angles and spacing template. Do not copy any clothing or props from image 2.

Subject in all 64 cells is the silver-haired male mage Surya. Always retain his waist-length flowing wavy silvery white hair, purple and gold headband with purple gem, gold hoop earrings, warm brown eyes, simple lavender tunic with gold hem, short flowing violet cloak, brown belt with pouch, ivory trousers and brown leather boots. His weapon is a single carved brown wooden staff topped by a gleaming violet diamond quartz set within a circular frame, of roughly his height. No swords, quiver, bow or red clothing. Ignore the four upgraded outfits in image 1. Match our game's painterly chibi style, three-head-tall full figures, clean dark outlines, clear silhouettes, rich highlights, subtle overhead camera. Stable scale and foot baseline in each row.

Preserve exactly EIGHT horizontal rows with exactly EIGHT separate poses each, invisible regular grid like image 2. Face one direction per row. Turn head, torso, feet AND attack together by 45 degrees each successive row.
Row 1: south, direct FRONT view straight toward the viewer, both eyes visible, symmetrical.
Row 2: southeast, three-quarter front looking down and RIGHT.
Row 3: east, strict right profile.
Row 4: northeast, rear three-quarter looking up and RIGHT. Only the right cheek barely visible.
Row 5: north, straight BACK view. NO face visible in any pose.
Row 6: northwest, rear three-quarter looking up and LEFT. Only the left cheek barely visible. Fabric trails RIGHT.
Row 7: west, strict LEFT profile. Attack to the LEFT edge.
Row 8: southwest, front three-quarter looking down and LEFT. Attack to the LEFT edge.

Columns from left to right in every row:
1 standing at rest. 2 running left foot forward. 3 passing stride, one knee raised. 4 running opposite foot forward. 5 raise the crystal staff to charge a spell, free palm near the chest. 6 cast with free arm extended in the direction of that row, palm open and staff upright in the other hand. 7 recoiling from a hit, leaning back. 8 defeated lying flat, head turned to the appropriate direction, no blood.

All 64 illustrations fully inside their own cells. Leave distinctly clear transparent gaps horizontally AND vertically, also at the outer edges. No touching or overlapping. No ground, shadows, effects, backdrop, letters, guides, numbers or grid lines. True transparent alpha background.
```

**Ajuste de direção**

```text
Precisely edit this transparent 8 by 8 sprite sheet of the original silver-haired mage Surya in his lavender robe. Keep the same square with 64 full-body mage drawings and the same transparent spacing. Only correct the direction of the back views in rows FIVE and SIX, counting from top. Keep all eight poses in each row (idle, three running steps, prepare, cast, hurt, lying down). Preserve the character, colors and all other rows. No new elements or lettering.
ROW FIVE: instead of the currently angled view, center him exactly facing straight AWAY from the viewer, full back view with no face or cheeks. Silver hair falls SYMMETRICALLY in a central mass straight down his back. Both heels are visible.
ROW SIX (third row up from bottom): turn the mage to clearly face diagonally towards UPPER LEFT. The long silver hair must swing out to the RIGHT side of every sprite, exposing a little of his ear and cheek on the LEFT side. In this entire row put the purple crystal and staff on the LEFT SIDE of each mage. The extended arm in the sixth column points LEFT. His robe, boots and head all face UP-LEFT like a person walking away towards the left edge of the screen. Keep the view both from behind and toward the LEFT, never the right.
Keep all other rows unchanged. Preserve true transparent background and distinct gaps around each of the 64 sprites.
```

</details>

<details>
<summary>Maya · uma passagem</summary>

```text
Use case: precise-object-edit. Edit image 2 into one square transparent production sprite sheet for our original isometric fantasy RPG Lotus Empire. Replace every single character in image 2 with the SAME hero from ONLY THE FIRST COLUMN OF IMAGE 1. Use image 1 strictly for this character’s identity, silhouette, costume and colors. Use image 2 as the exact 8 by 8 layout, pose sequence, body angles and spacing template. Do not copy any clothing or props from image 2.

Subject in all 64 cells is the female martial artist Maya, an adult warrior. Keep her serious face, dark brown hair in two high symmetrical buns, streaming crimson hair ribbons edged in gold, red diamond mark on forehead, large golden hoop earrings, wooden bead necklace, bright saffron orange sleeveless tunic, loose ivory pants, brown boots, and large embossed bronze fist gauntlets on both hands. Fights with her metal fists alone. No sword, no other weapons, no scarf, no ponytail. Ignore the four upgraded outfits in image 1. Match our game's painterly chibi style, three-head-tall full figures, clean dark outlines, clear silhouettes, rich highlights, subtle overhead camera. Stable scale and foot baseline in each row.

Preserve exactly EIGHT horizontal rows with exactly EIGHT separate poses each, invisible regular grid like image 2. Face one direction per row. Turn head, torso, feet AND attack together by 45 degrees each successive row.
Row 1: south, direct FRONT view straight toward the viewer, both eyes visible, symmetrical.
Row 2: southeast, three-quarter front looking down and RIGHT.
Row 3: east, strict right profile.
Row 4: northeast, rear three-quarter looking up and RIGHT. Only the right cheek barely visible.
Row 5: north, straight BACK view. NO face visible in any pose.
Row 6: northwest, rear three-quarter looking up and LEFT. Only the left cheek barely visible. Fabric trails RIGHT.
Row 7: west, strict LEFT profile. Attack to the LEFT edge.
Row 8: southwest, front three-quarter looking down and LEFT. Attack to the LEFT edge.

Columns from left to right in every row:
1 standing at rest. 2 running left foot forward. 3 passing stride, one knee raised. 4 running opposite foot forward. 5 brace, pull one gauntleted fist back to wind up the punch, other fist guards her chest. 6 strong straight punch, one fist fully extended in the exact direction of that row, opposite arm bent beside her ribs. 7 recoiling from a hit, leaning back. 8 defeated lying flat, head turned to the appropriate direction, no blood.

All 64 illustrations fully inside their own cells. Leave distinctly clear transparent gaps horizontally AND vertically, also at the outer edges. No touching or overlapping. No ground, shadows, effects, backdrop, letters, guides, numbers or grid lines. True transparent alpha background.
```

</details>
