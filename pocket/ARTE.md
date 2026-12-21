# Caderno de arte de Lotus Empire

As [capas de Lotus Empire](CAPAS.md) mostram Avir, Mira e o Dragão do Eclipse sobre a capital imperial. O arquivo reúne as duas composições, as referências e os pedidos de geração.

Este inventário descreve os arquivos disponíveis para o protótipo. As matrizes indicam o que foi desenhado. A escolha dos quadros durante o jogo fica em [render.js](src/render.js), e pode usar só parte de cada matriz. Todas as medidas estão em pixels. Os índices começam em zero, com as linhas de cima para baixo e as colunas da esquerda para a direita.

## Referências e direção

A arte foi criada para este projeto com o ImageGen integrado. A leitura de tela parte de uma câmera elevada, silhuetas de cor forte, contornos escuros, luz dourada e um piso mais claro que os personagens. No [Pátio do Lótus](public/vale.png), o medalhão central orienta o deslocamento. No [Templo da Lua](public/templo.png), o piso azul-escuro dá contraste aos avisos luminosos do chefe.

O [mapa ilustrado](public/mapa.png) e os fundos das cinco regiões têm 1536 × 1024. Entre o pátio e o templo, a [campanha](src/campaign.js) passa pelo [Manguezal de Jade](public/jade.png), pelo [Desfiladeiro Solar](public/sol.png) e pelo [Passo de Cristal](public/gelo.png). Os limites de caminhada e a posição dos efeitos dependem das coordenadas de cada cenário.

A [galeria de joevarias](https://github.com/joevarias/tantra-online/blob/fcf4b414b18d672adbf3bc471b8c2d883e1acb94/gallery.php) e a [matéria da 4Gamer](https://www.4gamer.net/specials/tantra/tantra.shtml) servem para estudar enquadramento, ambientação e legibilidade do gênero. O desenho dos personagens e dos efeitos desta rodada usa referências produzidas no próprio projeto.

## Composição dos campos e das arenas

[arenas.js](src/arenas.js) preserva na etapa inicial o Pátio do Lótus e a arena do Templo da Lua. Nas etapas seguintes, as cinco pinturas servem tanto para campos quanto para arenas. O chefe ocupa o bioma anterior ao do campo na sequência circular pátio, manguezal, desfiladeiro, passo e templo. Nas quatro pinturas com uma passagem luminosa, um medalhão vertical cobre a saída durante a luta contra o chefe.

Há doze traçados de piso. Caminhos radiais, alas laterais, arcos, recintos e anéis conectam dois a seis medalhões menores. Os desenhos dos medalhões vêm dos centros das cinco pinturas. O traçado da arena avança cinco posições em relação ao do campo, com faixas mais largas.

De três a seis grupos de adereços ocupam posições entre dezesseis pontos da periferia. A formação e a variante do encontro mudam a posição dos grupos e a escala das peças. Os contornos manuais recortam o braseiro do desfiladeiro, a estela de jade, os cristais e a torre do passo, além do lótus e do estandarte do templo. Os adereços são decorativos e não criam obstáculos nem alteram o alcance das técnicas.

Oito paletas combinam o tom das pedras e dos filetes metálicos com a direção da luz e a sombra nas bordas. O vento move pétalas, chuva, fagulhas, folhas, neve, partículas violetas, areia ou folhas douradas. Para manter a leitura durante o combate, o clima fica sob as figuras e os avisos de perigo. O cenário estático usa um único canvas de 1536 × 1024, atualizado quando o encontro ou a área muda.

## Cidades e áreas de interação

O [primeiro conjunto de cidades](public/cidades1.png) contém três panoramas em 1254 × 1254. O [segundo conjunto](public/cidades2.png) contém dois em 1536 × 1024. Cada panorama tem proporção 3:1. As figuras dos comerciantes fazem parte da pintura. Os botões sobrepostos precisam seguir a mesma escala da imagem para que cada toque corresponda ao personagem.

O primeiro pedido ao ImageGen usou o Pátio do Lótus como referência de cor e arquitetura para criar uma cidade de arenito, um porto de madeira entre canais e uma feira de caravana no desfiladeiro. O segundo preservou os comerciantes do primeiro conjunto e incorporou as referências do [Passo de Cristal](public/gelo.png) e do [Templo da Lua](public/templo.png). A vista das cidades é mais frontal que a do campo de batalha para que o jogador veja melhor os rostos e as bancas.

| Região | Arquivo | Posição vertical do fundo | Centro vertical dos personagens | Pés |
| --- | --- | --- | --- | --- |
| Pátio do Lótus | `cidades1.png` | 0% | 60% | 80% |
| Manguezal de Jade | `cidades1.png` | 50% | 61% | 81% |
| Desfiladeiro Solar | `cidades1.png` | 100% | 63% | 83% |
| Passo de Cristal | `cidades2.png` | 0% | 65% | 85% |
| Templo da Lua | `cidades2.png` | 100% | 65% | 85% |

Da esquerda para a direita, a forja, o comércio de mercadorias, a banca de poções e o santuário identificam os quatro pontos de interação. Os centros horizontais ficam perto de 14%, 37%, 62% e 84,5% no primeiro conjunto, e de 12,4%, 36%, 61,5% e 84,5% no segundo. Os percentuais são relativos a **um panorama**, a partir do canto superior esquerdo.

Com um contêiner de proporção 3:1, o tamanho nominal de fundo é `100% 300%` para a primeira folha e `100% 200%` para a segunda. As transições de pintura variam em cerca de um pixel. Para ocultar essa borda, use alturas de 302% e 202% respectivamente. Em uma tela estreita, mantenha a proporção e deixe os rótulos fora dos rostos.

## Personagens e poses

A [folha de referência](public/atores.png) de 1254 × 1254 define o elenco inicial. A primeira linha contém Avir, Mira e Iri. A segunda reúne o javali, a naja e o tigre. A última contém o Vigia de Cobalto, o monge e o baú. A folha [gestos.png](public/gestos.png) de 1619 × 971 explora três passos, preparação e ataque para os três primeiros heróis. Os recortes manuais estão em [sprites.js](src/sprites.js).

As oito folhas de progressão medem 1402 × 1122. Cada uma contém quatro linhas de poses e cinco colunas de evolução visual. Na folha de Mira, por exemplo, as linhas mostram repouso, duas fases da corrida e disparo. As colunas passam do traje simples a peças de jade, ouro, gelo e violeta. As classes seguem [game.js](src/game.js). Os nomes, casas e opções de segunda profissão seguem [jobs.js](src/jobs.js).

| Classe | Primeiro personagem | Segundo personagem | Segunda profissão |
| --- | --- | --- | --- |
| Guarda Solar | [Avir · Casa Brasa](public/av0.png) | [Tara · Casa Ocre](public/av4.png) | Lâmina da Aurora ou Muralha de Âmbar |
| Olho de Jade | [Mira · Casa Junco](public/av1.png) | [Dev · Casa Bruma](public/av5.png) | Flecha do Zênite ou Passo da Névoa |
| Voz da Lua | [Iri · Casa Luar](public/av2.png) | [Surya · Casa Estrela](public/av6.png) | Arauto do Eclipse ou Oráculo da Maré |
| Punho de Lótus | [Ravi · Casa Sino](public/av3.png) | [Maya · Casa Orvalho](public/av7.png) | Trovão do Vale ou Alma da Nascente |

### Movimento em oito direções

As folhas de [Avir](public/avir.png), [Mira](public/mira.png), [javali](public/boar.png), [naja](public/cobra.png), [tigre](public/tiger.png) e [Vigia](public/boss.png) têm 1254 × 1254 e uma grade de oito linhas por oito colunas cada. Cada posição é um desenho. Os recortes de Avir estão em [avir.js](src/avir.js). Os metadados de orientação de Mira estão em [mira.js](src/mira.js), e os do tigre e do Vigia, em [chefes.js](src/chefes.js).

| Índice | Direção da linha, relativa à tela | Ação da coluna |
| --- | --- | --- |
| 0 | Sul, para o observador | Repouso |
| 1 | Sudeste, frente à direita | Passo A |
| 2 | Leste, perfil à direita | Passo B |
| 3 | Nordeste, costas à direita | Passo C |
| 4 | Norte, de costas | Preparação |
| 5 | Noroeste, costas à esquerda | Ataque |
| 6 | Oeste, perfil à esquerda | Reação ao dano |
| 7 | Sudoeste, frente à esquerda | Derrota |

A folha de Mira usa a arqueira da célula superior central de [atores.png](public/atores.png) como modelo. O pedido de geração especificou oito ângulos separados por 45°, câmera isométrica fixa, roupa verde e dourada, cabelo escuro, flor branca e espaço transparente entre desenhos. Uma segunda passagem corrigiu sobretudo a vista frontal. Para uma passada cíclica, a sequência 1 → 2 → 3 → 2 liga os extremos pelo quadro intermediário.

Para Avir, o ImageGen integrado usou o traje vermelho da primeira coluna de [av0.png](public/av0.png) e a grade de Mira. Uma segunda passagem corrigiu as vistas de costas e a orientação dos golpes para a esquerda. O arco luminoso da espada acompanha o ângulo do ataque e conserva a direção se o herói virar durante o efeito. Avir usa a própria reação ao dano e o próprio quadro de queda em cada direção. A sequência de seis quadros de [queda.png](public/queda.png) continua reservada a Mira e às quatro criaturas listadas adiante.

**Limites visuais.** Algumas estocadas de Avir para norte e sul e alguns disparos de Mira para sul e noroeste ainda apontam para a lateral. A pose caída é parecida em várias direções. Os oito heróis mantêm os cinco trajes no retrato, na seleção e em repouso voltados para sudeste. Em movimento, nos demais ângulos e durante os golpes, a folha direcional mostra um traje por herói. A aura indica o estágio.

<details>
<summary>Instruções enviadas ao ImageGen para criar a folha de Avir</summary>

Na primeira passagem, as referências foram av0.png e mira.png, nessa ordem.

```text
Use case: precise-object-edit. Edit image 2 (green archer sheet) into one production transparent game sprite sheet for Avir, the original male sword fighter from the FIRST column of image 1. Replace every archer with that same Avir, 64 times. Image 1 is ONLY the character and style reference (first column only): red scarf streaming behind, red tunic, brown belt and wrist guards, ivory baggy pants and dark boots, small golden hoop earrings, red forehead mark, dark wavy high ponytail tied with a gold ring and one short curved silver sword in his right hand. No bow, quiver, hats, magic, letters or other figures. Polished hand-painted chibi fantasy RPG with firm dark outlines and bright highlights, elevated fixed camera, full body.

Precisely preserve the square 8 rows x 8 columns invisible evenly spaced grid of image 2, the angle of the body in EACH ROW and the different action in each column. Same red outfit, same height, coherent proportions and stable feet in all cells. No figure touches others or crosses its cell boundary, leave clear transparent padding all around each figure. No ground, shadows, text, background or lines.

Exact row order top to bottom, always maintain orientation throughout every action in each row:
1 SOUTH, straight front towards viewer, both eyes symmetrical.
2 SOUTHEAST, front three quarters looking right.
3 EAST, perfect right side profile.
4 NORTHEAST, back three quarters facing right, mostly back visible.
5 NORTH, straight centered back, no face.
6 NORTHWEST, back three quarters facing left, mostly back visible.
7 WEST, perfect left side profile.
8 SOUTHWEST, front three quarters looking left.

Every row contains exactly 8 distinct action frames from left to right: 1 idle guard feet apart, 2 running right leg forward, 3 running legs crossing, 4 running left leg forward, 5 sword raised in preparation, 6 lunge striking with blade out in the row direction, 7 leaning back hurt, 8 defeated lying on ground. True alpha.
```

A segunda passagem recebeu a imagem gerada na primeira. O resultado com transparência está em [public/avir.png](public/avir.png).

```text
Edit this transparent sprite sheet of Avir. Keep 8 rows, 8 columns, a complete square with all 64 original poses in the same positions, proportions, dark outlines and transparent padding. Change ONLY facing angles in rows 5, 6, 7 and 8.
Rows 1-4 must stay unchanged.
Row 5: CENTERED straight BACK view in every pose, showing absolutely no cheek or face. BOTH ears symmetrical.
Row 6: the back three-quarter figures need to look UP-LEFT, opposite to row 4, showing a sliver of their left cheek and left ear on the LEFT side of their heads. In this entire row RED SCARF MUST STREAM TO THE RIGHT. The sword slash must aim up-left.
Rows 7 and 8: the left-facing figures must also strike TO THE LEFT, pointing their swords towards the left edge of the sheet.
The single curved sword must always be present during preparation and attack, in the character's right hand. Preserve the red tunic, high ponytail and all action frames per row, from idle through running, preparing, striking, getting hurt, and defeated. No background, labels or shadows. Keep visible transparent spaces separating every image.
```

</details>

### As seis novas folhas de heróis

Cada folha tem oito linhas e oito colunas na ordem da tabela de movimento. Os [384 recortes](src/directional.js) incluem três passos, preparação, golpe, reação e queda próprios para cada herói, além do repouso. As novas folhas são carregadas conforme a escolha do jogador. Enquanto a imagem é decodificada ou se ela falhar, o jogo usa as poses da folha de evolução. Ao trocar de personagem, o renderizador libera a referência à folha anterior.

| Herói | Modelo original | Detalhes a conferir |
| --- | --- | --- |
| [Iri](public/iri.png) | [av2.png](public/av2.png) e a grade de Mira | O cristal violeta distingue o cajado. Visto de frente, o disparo desvia um pouco para a direita. No preparo para noroeste, um segundo brilho violeta aparece entre os cabelos. |
| [Ravi](public/ravi.png) | [av3.png](public/av3.png) e a grade de Avir | O colar de contas acompanha a rotação. Alguns socos para norte e sul ainda saem pela lateral. Os passos têm pouca variação no perfil esquerdo. |
| [Tara](public/tara.png) | [av4.png](public/av4.png) e a grade de Avir | O cabelo castanho-avermelhado e os brincos distinguem a guerreira. A pose e a silhueta lembram as de Avir. A ponta da espada chega à borda do recorte no golpe para leste. O arco luminoso acompanha a direção do ataque. |
| [Dev](public/dev.png), [Surya](public/surya.png) e [Maya](public/maya.png) | [av5.png](public/av5.png), [av6.png](public/av6.png) e [av7.png](public/av7.png) | Veja as [referências, instruções e limitações das três folhas](ARTE-2.md). |

<details>
<summary>Instruções enviadas ao ImageGen integrado para Iri, Ravi e Tara</summary>

As três gerações usaram transparência. O texto comum abaixo recebeu as substituições indicadas para cada personagem. Os nomes entre parênteses identificam as imagens de entrada na ordem em que foram enviadas.

```text
Edit image 2, preserving its exact transparent 8-by-8 animation grid, but replace the character across all 64 cells with the one from the FIRST column only of image 1. Image 1 supplies the character design exclusively. Image 2 supplies the body orientations and animation layout. This is {personagem}

Exactly 8 rows of 8 separate full body game sprites. Every cell is an independent drawing at the same scale and fixed slightly elevated isometric camera as image 2. Clean rich hand-painted fantasy RPG chibi style, strong dark contour, golden highlights, crisp face and clothing details. Center the figures inside their invisible square cells and leave a generous transparent gutter on all four sides of every figure. No touching or cutoffs. No text, gridlines, labels, floor, shadows or scenery. True transparent background.

Each entire ROW maintains its own facing direction like image 2. Top to bottom:
1. Straight front toward the viewer, both eyes symmetrical.
2. Front three-quarter looking down-right.
3. Perfect right profile, one eye.
4. Rear three-quarter facing up-right, mostly back with right ear.
5. Centered straight back, both ears symmetrical, no face.
6. Rear three-quarter facing up-left, mostly back with left ear. Attacks point LEFT.
7. Perfect left profile, one eye. Attacks point LEFT.
8. Front three-quarter looking down-left. Attacks point LEFT.

Each row has these eight action frames in order, left to right:
1 idle ready stance, 2 running right foot forward, 3 running legs crossing, 4 running left foot forward, 5 {preparo}, 6 {golpe}, 7 recoiling in pain, 8 lying defeated on ground.

IRI (av2.png, mira.png)
{personagem} = Iri, a female lunar mage with voluminous silver hair flowing behind her, an ornate golden tiara below a high bun, a purple forehead jewel, a light lavender robe, brown belt, boots and a short golden staff crowned with a bright violet crystal. No quiver, bow, flowers, green clothing or sword.
{preparo} = raises her violet staff
{golpe} = casts a spell, thrusting her staff in the row direction with her other hand open

RAVI (av3.png, avir.png)
{personagem} = Ravi, a powerful muscular bald male fighting monk with warm brown skin, a black beard, blue flame mark on his forehead, wooden prayer beads, gold earrings, an orange sash, ivory trousers, leather boots and two brass-trimmed gauntlets. No other weapons, hair, scarf, sword or magical effects.
{preparo} = pulls back his fist, preparing to punch
{golpe} = lunges and punches with one powerful gauntlet extended in the row direction

TARA (av4.png, avir.png)
{personagem} = Tara, a female solar warrior with long flowing wavy dark auburn ponytail, golden hair band, curl in front of ear, large gold hoops, red diamond on forehead, red scarf, dark red tunic, gold belt buckle, brown bracers, ivory pants, boots and one silver curved sword with jeweled gold hilt. Give her a distinctly feminine face and auburn hair to differentiate her from the black-haired warrior in image 2.
{preparo} = raises her sword to strike
{golpe} = lunges and strikes with one silver sword in the row direction
```

</details>

### Feras e chefes adicionais

As cinco folhas abaixo já estão integradas ao [renderizador](src/render.js). Cada uma mede 1254 × 1254 e reúne 64 recortes na mesma ordem de direções e poses da tabela anterior. [extra.js](src/extra.js) define os retângulos. [encounters.js](src/encounters.js) seleciona a espécie no campo e a forma do chefe na arena. Essas folhas têm reações e quedas próprias.

| Folha | Fera do campo | Chefe |
| --- | --- | --- |
| [bicho0.png](public/bicho0.png) | Escaravelho de jade | O Rei dos Cascos |
| [bicho1.png](public/bicho1.png) | Escorpião solar | A Imperatriz de Âmbar |
| [bicho2.png](public/bicho2.png) | Coruja de cristal | A Coruja da Geada |
| [bicho3.png](public/bicho3.png) | — | O Colosso de Basalto |
| [bicho4.png](public/bicho4.png) | — | O Dragão do Eclipse |

A Serpente do Vendaval e o Tigre Rubro usam as folhas da naja e do tigre. Na forma Vigília, os cinco chefes regionais compartilham a silhueta, os oito ângulos do [Vigia](public/boss.png) e a última linha de [queda.png](public/queda.png).

### Auras e portal lunar

O [renderizador](src/render.js) preserva a orientação dos desenhos e compõe uma aura atrás de cada chefe. A região, o bioma e o traçado do encontro determinam em conjunto qual dos cinco estilos aparece. A tabela mostra a inspiração de cada estilo. Um mesmo chefe pode aparecer com auras diferentes.

| Inspiração | Cor dominante | Contorno da aura |
| --- | --- | --- |
| O Vigia de Cobalto | Azul | Pétalas de lótus |
| A Rainha das Raízes | Verde | Folhas curvas |
| O Leão do Zênite | Âmbar | Raios de sol |
| A Sentinela de Gelo | Azul-claro | Cristais e partículas em queda |
| O Devorador da Lua | Violeta | Eclipse com lua crescente |

O jogo guarda cada recorte já colorido enquanto o chefe está em cena, inclusive durante a queda. Navegadores sem filtros de Canvas usam uma camada colorida mais forte sobre o desenho. A aura é decorativa. O círculo vermelho no chão continua indicando a área de perigo.

No campo do Templo da Lua, o portal lunar aparece sobre o ponto de chegada do herói. O crescente violeta e a inscrição “Portal selado” marcam o portal fechado. Quando a última fera cai, os anéis turquesa e a inscrição “Portal aberto” sinalizam a passagem para a arena. Quando a pintura do templo serve de arena, o portal lunar fica oculto.

## Impacto e queda

[queda.png](public/queda.png) é uma folha RGBA de 1374 × 1145 com 30 desenhos. As duas referências do pedido de geração foram [atores.png](public/atores.png) para as silhuetas e [mira.png](public/mira.png) para as proporções e reações. O pedido especificou cinco sequências de seis poses, com perda gradual de sustentação, peso corporal, tecido em movimento e dissolução dourada sem sangue.

| Linha | Personagem | Ângulo predominante |
| --- | --- | --- |
| 0 | Mira | Sudeste |
| 1 | Javali de brasa | Sudoeste |
| 2 | Naja de jade | Sudoeste |
| 3 | Tigre da névoa | Sudoeste |
| 4 | Vigia de Cobalto | Mais frontal no impacto, com variação durante a queda |

As colunas 0 e 1 mostram o clarão do golpe e o recuo. As colunas 2 a 5 mostram a perda de apoio, o tombamento, o corpo no chão e a dissipação. O último desenho ainda contém uma silhueta dourada. A transição até transparência total fica a cargo da renderização.

Há apenas um ângulo por ator nessa sequência complementar. Uma mudança de direção ao entrar na queda é possível. Para evitar que o corpo cresça ao tombar, mantenha uma escala constante para a linha toda e ancore os desenhos na base. O recorte mais baixo deve ocupar menos altura na tela que a figura em pé.

## Técnicas

As duas folhas RGBA de 1254 × 1254 têm seis colunas de animação para cada efeito. Cada técnica percorre uma linha da esquerda para a direita. O ataque básico e a poção têm apresentação separada.

| Linha | [vfx0.png](public/vfx0.png) | [vfx1.png](public/vfx1.png) |
| --- | --- | --- |
| 0 | Ruptura solar · anel de fogo | Chuva de jade · flechas verdes |
| 1 | Guarda de âmbar · cúpula dourada | Véu de jade · escudo turquesa |
| 2 | Investida · rastro incandescente | Voo rasante · pena azul |
| 3 | Roda de fogo · espiral de chamas | Tempestade astral · raio violeta |
| 4 | Purificação · luzes verdes | Lótus vital · flor de cura |
| 5 | Salto do vento · redemoinho azul | Fenda lunar · vórtice de estrelas |

Para a segunda folha, o pedido de geração descreveu efeitos isolados em perspectiva isométrica que passam por semente, crescimento, ativação, pico, dispersão e resíduos. A dimensão do efeito muda com o tempo. Use a área da célula para desenhar a sequência e preserve as margens. Ajustar a escala de cada partícula para preencher o mesmo retângulo elimina a sensação de expansão. Um brilho tênue da pena azul alcança a divisa entre as colunas 3 e 4.

Os desenhos de interface estão separados em [ícones](public/icones.png), [técnicas](public/tecnicas.png), [pedras e acessórios](public/pedras.png), [equipamentos](public/armas.png) e [manoplas](public/luvas.png).

## Como conferir os recortes

Os comandos abaixo partem da pasta `pocket` e exigem Node.js e ImageMagick 7. A ferramenta [atlas.cjs](tools/atlas.cjs) lê o alfa do PNG, desconsidera ruído isolado e procura faixas de baixa ocupação entre os desenhos. Ela imprime JSON sem alterar a imagem. Cada elemento da matriz contém `[x, y, largura, altura]`.

```powershell
node tools/atlas.cjs public/av1.png
node tools/atlas.cjs public/gestos.png 3 5
node tools/atlas.cjs public/avir.png 8 8
node tools/atlas.cjs public/mira.png 8 8
node tools/atlas.cjs public/queda.png 5 6
node tools/atlas.cjs public/vfx1.png 6 6
```

### Regenerar os 320 recortes das criaturas adicionais

O [coletor principal](tools/collect.cjs) gera `src/frames.js`. O [coletor das criaturas](tools/collect-extra.cjs) lê `public/bicho0.png` até `public/bicho4.png` e valida as cinco grades de 8 × 8 antes de gravar. Para comparar a tabela gerada com a atual sem alterar arquivos, execute o comando abaixo na pasta `pocket`.

```powershell
node tools/collect-extra.cjs --check
```

Se houver diferenças, confira se a tabela atual contém ajustes manuais. Para substituir **apenas** `src/extra.js` pelos recortes automáticos, use o comando a seguir.

```powershell
node tools/collect-extra.cjs
```

O coletor mantém os PNGs, `src/frames.js` e a distribuição intactos. As novas coordenadas passam a integrar a distribuição na próxima compilação.

### Verificar as seis folhas de heróis adicionais

Execute `node tools/collect-directional.cjs --check` na pasta `pocket` para comparar os 384 retângulos gerados pelo [coletor de heróis](tools/collect-directional.cjs) com [directional.js](src/directional.js). Depois de conferir as diferenças, rode o comando sem `--check` se quiser atualizar essa tabela. O coletor mantém a folha de evolução de cada personagem separada da grade direcional.

### Cobertura do alfa

Na pasta `pocket`, execute [`node tools/check-sprites.mjs`](tools/check-sprites.mjs) para conferir os 1.278 recortes de 26 folhas de evolução, direção e queda. Cada pixel com alfa de pelo menos 30 em 255 deve ficar dentro de exatamente um retângulo. O teste também verifica os limites dos recortes e procura células vazias.

O [teste do renderizador](test/sprites.test.js) simula o Canvas e confere os recortes escolhidos para os oito heróis ao caminhar, golpear, receber dano e cair. Também verifica o traje de cada estágio em repouso, o arco das duas espadas e trocas rápidas de personagem durante o carregamento. Essas verificações automatizadas não medem a continuidade visual do movimento nem substituem a observação durante uma partida.
