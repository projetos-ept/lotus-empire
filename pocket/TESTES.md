# Lotus Empire — verificação da campanha

## Versão 0.3.1 · 21 de dezembro de 2026

**125 testes passaram.** A [bateria ampliada e o relatório das correções](QA.md) descrevem os testes de transferência entre perfis, conflitos de abas, combate, troca de equipamento, seleção do dragão, telas e câmeras. Foram repetidas dez campanhas simuladas. Ainda faltam medições com pessoas em aparelhos físicos.

## Versão 0.3.0 · 21 de dezembro de 2026

**118 testes automatizados passaram.** Os [resultados de dez campanhas e oito aberturas](RITMO.md) separam os dois modos de caça e as quatro classes. O primeiro contrato terminou entre 5min03s e 6min11s de atividade simulada. A repetição nas etapas longas e o baixo consumo de poções precisam de observação com pessoas. Os ensaios não incluem sessões em celulares físicos.

- Em 30 contratos com Mira, sem pontos distribuídos, a rota de uma onda terminou em 30h00min08s e a de dez em 30h00min54s. Nas outras oito campanhas, com atributos, os 240 registros de contrato coincidiram na segunda execução.
- As verificações de compatibilidade conservaram estoques acima de 12, armas e anel já refinados em jornadas antigas. A janela de recompensa contabiliza a quantidade de poções recebidas no baú.
- Em uma comparação automatizada de 180 quadros do cenário no Chromium, as otimizações de portal e luzes douradas preservaram a imagem em cinco dimensões e dois modos. Em 960 quadros de 390 × 844, as chamadas para desenhar as luzes passaram de 51.840 a 16.997. Esse número mede somente as partículas.
- O teste de sprites conferiu 1.278 recortes em 26 folhas. A conferência adicional de direção cobriu 128 quadros dos heróis e 24 do dragão. Alguns golpes ainda têm orientação lateral na arte de origem.
- O Chromium sem rede passou pela capa, prólogo, salvamento, recuperação, cidades, troca de herói, resolução e epílogo. O combate final partiu de uma jornada de teste adiantada.

## Como reproduzir

Com Node.js 22.12 ou superior e as dependências instaladas, execute os comandos na pasta `pocket`.

```powershell
node --test --test-reporter=spec
node tools/simular-campanha.mjs 30
node tools/simular-campanha.mjs 30 --ondas
```

O primeiro comando executa a suíte de testes, incluindo o primeiro contrato simulado. Os dois seguintes percorrem a campanha inteira, com uma onda ou dez ondas por ciclo. Para testar um trecho menor, substitua `30` por um número inteiro de contratos entre 1 e 29. O resultado inclui o ciclo em que terminou cada contrato. Para repetir a conferência da interface, rode `npm run build` e `node tools/verificar-interface.cjs` com Playwright instalado. As variáveis opcionais `PLAYWRIGHT_PATH` e `CHROMIUM_PATH` indicam o pacote e o executável.

## Histórico até a versão 0.2.0

Os ensaios abaixo descrevem a progressão anterior, com uma hora por contrato e todos os itens liberados no primeiro ciclo. A versão 0.2.0 passou em 110 testes. Os resultados atuais estão no início deste documento.

## Ensaio de longa duração

| Medida | Uma onda | Dez ondas |
|---|---:|---:|
| Tempo ativo no jogo | 30:00:09 | 30:00:14 |
| Ciclos com chefe e baú | 6.699 | 1.315 |
| Feras derrotadas | 33.495 | 65.750 |
| Entregas nas cidades | 3.150 | 1.015 |
| Nível final | 522 | 593 |
| Poções restantes | 20.100 | 3.948 |
| Ciclo na conclusão do primeiro contrato | 264 | 50 |

A caça de dez ondas reduziu em **80,4% as idas ao portal** e quase dobrou o total de feras enfrentadas por Mira. O ensaio inclui o chefe e a abertura do baú em cada ciclo. A quantidade de entregas varia porque o simulador visita a cidade entre ciclos.

A rota usa Mira e escolhe Flecha do Zênite no nível 3. O simulador avança o próprio combate em passos de 50 ms, escolhe o objetivo mais próximo, usa habilidades e esquiva da marca do chefe. A partir do segundo ciclo, equipa o arco da última família, o anel e a couraça. Refina as três peças até +12 e alterna compras de vida e ataque. Entrega pedidos prontos e aceita um novo pedido na região atual antes da caçada.

O simulador mantém os atributos sem distribuição e fixa o sorteio para excluir poções aleatórias. O nível, o ouro, os abates, as pedras e o tempo decorrem das ações de jogo. Ele serializa os dados em JSON a cada contrato e compara o estado recarregado. Os testes unitários de casos isolados também usam estados preparados para reproduzir situações raras.

## Oito especializações com pontos distribuídos

**Os 16 casos venceram os cinco ciclos, 80 vitórias ao todo.** O perfil ofensivo levou em média 18,88 s por ciclo, contra 27,90 s do defensivo. Os dois consumiram oito poções cada ao longo dos 40 ciclos por perfil.

Para reproduzir, execute `node tools/simular-perfis.mjs` na pasta `pocket`. A comparação parte de cópias do mesmo salvamento após o primeiro baú. Todos começam no nível 4 com a segunda profissão escolhida, equipamento inicial, sem compras ou refino. Cada partida percorre as fases 2 a 6, com uma onda por fase, e termina no nível 13.

Antes de cada ciclo o simulador aplica todos os pontos disponíveis com a mesma proporção por nível, na ordem Músculo, Nervo, Coração e Mente. O perfil **ofensivo** usa 3, 1, 0 e 1. O **defensivo** usa 0, 1, 3 e 1. A única diferença na distribuição está na troca de três pontos de Músculo por três de Coração a cada nível.

| Herói e especialização | Tempo ofensivo, 5 ciclos | Tempo defensivo, 5 ciclos | Poções, ofensivo / defensivo |
|---|---:|---:|---:|
| Avir · Lâmina da Aurora | 93,90 s | 143,30 s | 0 / 0 |
| Mira · Flecha do Zênite | 72,65 s | 107,35 s | 0 / 0 |
| Iri · Arauto do Eclipse | 92,50 s | 134,80 s | 4 / 4 |
| Ravi · Trovão do Vale | 88,70 s | 132,65 s | 0 / 0 |
| Tara · Muralha de Âmbar | 115,70 s | 170,30 s | 0 / 0 |
| Dev · Passo da Névoa | 78,70 s | 110,85 s | 0 / 0 |
| Surya · Oráculo da Maré | 110,80 s | 154,00 s | 2 / 0 |
| Maya · Alma da Nascente | 102,25 s | 162,85 s | 2 / 4 |

Mira obteve o menor tempo nos dois perfis. Com Surya, a escolha defensiva poupou duas poções. Com Maya, custou duas a mais. Uma barra de vida maior também pode prolongar a exposição aos ataques quando a troca reduz o dano causado.

O ensaio emprega a rotina de combate da campanha e reinicia a sequência de sorteios na mesma semente por fase. A duração da luta influencia quantos sorteios ocorrem. O tempo cobre deslocamento, combate e coleta do baú. A comparação abrange cinco fases iniciais, um herói por profissão e uma única sequência de sorteios por fase. Para avaliar o equilíbrio em níveis altos, ainda é preciso variar sementes, equipamentos, técnicas e número de ondas.

## Amostra no nível 300

O comando `node tools/simular-perfis.mjs --nivel300` repete o ensaio com um salvamento artificial de nível 300, 240 XP e 2.227 ciclos contabilizados. O teste começa no contrato 10, com nove horas já registradas. Só as fases 2.228 a 2.232 são jogadas nesta amostra. Mantivemos as oito especializações, o equipamento inicial, as duas distribuições e uma onda por ciclo.

**Os 16 casos venceram os 80 ciclos sem consumir poções.** A média por ciclo foi de 16,12 s no perfil ofensivo e 32,11 s no defensivo. A tabela mostra o tempo total dos cinco ciclos e a menor porcentagem de vida observada após cada passo de 50 ms.

| Herói | Tempo ofensivo | Tempo defensivo | Vida mínima, ofensivo / defensivo |
|---|---:|---:|---:|
| Avir | 83,80 s | 180,00 s | 74,0% / 78,4% |
| Mira | 53,35 s | 102,15 s | 94,3% / 87,9% |
| Iri | 91,20 s | 181,20 s | 77,9% / 79,9% |
| Ravi | 70,25 s | 136,15 s | 79,1% / 85,4% |
| Tara | 98,40 s | 215,55 s | 80,6% / 82,4% |
| Dev | 62,00 s | 103,80 s | 78,6% / 85,4% |
| Surya | 103,30 s | 200,90 s | 68,9% / 74,2% |
| Maya | 82,40 s | 164,55 s | 73,7% / 79,9% |

O perfil ofensivo venceu mais rápido com todos os heróis. O defensivo manteve uma porcentagem mínima de vida maior em sete dos oito casos. Neste trecho, os pontos em Coração prolongaram a luta sem evitar derrotas ou poupar poções, pois ambos os perfis já sobreviveram sem consumi-las. Vale repetir a comparação contra elites, com outras sementes e com equipamentos refinados, antes de mudar as fórmulas.

## Sobrevivência no nível 300

Execute `node tools/simular-sobrevivencia.mjs` na pasta `pocket`. O [simulador](tools/simular-sobrevivencia.mjs) compara as oito especializações nos mesmos dois perfis. Para cada combinação usa oito fases, de 2.228 a 2.235, e quatro sementes por fase. Cada tentativa começa de um salvamento sintético no contrato 10, com equipamento inicial, sem refino ou compras e com todos os 1.500 pontos distribuídos. O nível permanece em 300 durante os testes.

### Caça de dez ondas

**Os dois perfis venceram os 512 ciclos ao todo.** A rotina de combate da campanha percorreu dez ondas, nove elites, chefe e baú por ciclo. Ela usa uma poção abaixo de 55% de vida se houver estoque e o atalho estiver disponível. Cada linha reúne as 32 tentativas por perfil de um herói. Os tempos são médias e as poções são totais consumidos.

| Herói | Tempo ofensivo | Tempo defensivo | Poções no ofensivo | Poções no defensivo |
|---|---:|---:|---:|---:|
| Avir | 91,23 s | 180,40 s | 21 | 5 |
| Mira | 62,72 s | 107,19 s | 0 | 0 |
| Iri | 98,24 s | 178,80 s | 0 | 0 |
| Ravi | 83,26 s | 142,49 s | 1 | 0 |
| Tara | 106,63 s | 213,63 s | 1 | 0 |
| Dev | 77,63 s | 120,39 s | 4 | 0 |
| Surya | 109,07 s | 200,71 s | 5 | 8 |
| Maya | 93,76 s | 171,25 s | 2 | 0 |
| **Conjunto de 256 ciclos por perfil** | **90,32 s** | **164,36 s** | **34** | **13** |

O perfil defensivo poupou 21 poções e levou em média 74,04 s a mais por ciclo. Avir respondeu por 16 das 21 doses poupadas. Para Surya, o defensivo gastou três doses a mais. Os heróis beberam ao menos uma poção em 32 dos 256 ciclos ofensivos e 13 dos 256 defensivos. A média das menores porcentagens de vida observadas a cada 50 ms em cada ciclo foi de 71,99% e 75,79%, respectivamente.

### Resistência sob ataque contínuo

Para medir o benefício de uma dose em condições iguais, o segundo ensaio inicia direto na arena. O herói desperta o chefe, cancela a perseguição e fica parado até cair. A esquiva passiva e a redução de dano da profissão continuam valendo. Cada tentativa tem uma repetição com a mesma semente, em que o herói bebe uma única poção assim que chega a 45% de vida ou menos. Esse limite deixa espaço para a cura de 55%.

| Perfil | Pares de tentativas | Tempo até cair sem poção | Tempo até cair com uma poção | Ganho médio por dose |
|---|---:|---:|---:|---:|
| Ofensivo | 256 | 28,48 s | 44,24 s | 15,77 s |
| Defensivo | 256 | 62,56 s | 97,98 s | 35,42 s |

O cálculo do ganho usa os tempos antes do arredondamento. A dose prolongou a sobrevivência em todos os 512 pares. O resultado mede a resistência ao permanecer sob ataque. Não estima quantas derrotas uma dose evitaria em combate ativo. As simulações usam sequências reproduzíveis de sorteios. Na caça, o número de ataques e esquivas pode mudar entre perfis. Ainda é preciso medir as escolhas de jogadores, a disponibilidade de poções e o efeito de equipamentos refinados em sessões humanas.

## Diversidade das fases

Em cada ciclo, a primeira onda define o campo inicial. A combinação da fase considera a disposição da arena, o ambiente, a formação, as espécies e o padrão de ataque do chefe. A comparação ignora tanto o número da fase quanto as mudanças de paleta. Cada vitória seguida de um novo ciclo trouxe uma combinação diferente nas duas partidas.

| Medida | Uma onda | Dez ondas |
|---|---:|---:|
| Combinações distintas de fase | 6.699 | 1.315 |
| Máximo de ciclos com a mesma combinação | 1 | 1 |
| Máximo de ondas na mesma fase | 1 | 10 |
| Ondas disputadas | 6.699 | 13.150 |
| Campos distintos em todas as ondas, incluindo paleta e excluindo chefe | 5.760 | 10.770 |
| Máximo de ocorrências do mesmo campo | 2 | 2 |
| Nomes de chefe encontrados | 12 | 12 |
| Padrões de ataque de chefe | 8 | 8 |

O teste de diversidade compara os primeiros 20 mil ciclos. Uma verificação separada enumerou as primeiras 46.080 combinações sem paleta e 368.640 com paleta, sem duplicatas em cada sequência. Esses números medem as combinações geradas a partir de elementos reutilizados. As duas campanhas de 30 horas terminaram sem derrotas. Em testes separados, a décima derrota mudou a fase ao retomar e preservou a onda, os abates, o inventário e a campanha.

## Cobertura e verificações

- **Combate.** As oito tribos passam pelas duas arenas e escolhem profissões diferentes. Os testes separam as 12 técnicas dos quatro ataques básicos e da poção. Cobrem projéteis, veneno, lentidão, raízes, cura, atordoamento, derrota e retorno.
- **Atributos.** Cada herói recebe cinco pontos por nível. A prévia de Músculo, Nervo, Coração e Mente foi comparada à ficha aplicada das quatro classes. A suíte verifica a distribuição individual, o salvamento e a recusa de valores inválidos. Redistribuir pontos preservou a proporção de vida e energia durante 100 trocas seguidas. Em combate, a chance de crítico ficou limitada a 40% e a de esquiva a 25%. Fichas sem pontos distribuídos conservaram os valores anteriores.
- **Movimento e relógio.** Empurrar o limite da arena durante um minuto e tentar beber poção com vida cheia deixaram de contar como atividade. Um clique no chão acrescenta ao relógio apenas o tempo em movimento. A esquiva percorre a mesma distância a 60, 120 e 144 Hz, com quadros de 120 ms e com intervalos irregulares.
- **Caça contínua.** Um ciclo completo testado com dez ondas teve 50 feras e nove elites. O teste confirma o bônus de experiência e ouro, as três variantes de elite, a recuperação entre ondas e a saída antecipada para o portal. O botão, o clique no chão e a direção manual interrompem a caça. Recarregar conserva a onda e as baixas sem retomar ataques automaticamente.
- **Cidades e forja.** Os testes percorrem as 15 missões locais, as dez ofertas desbloqueáveis, as cinco pedras e as 24 peças. Conferem custos, limites de refino, recusa sem gasto, persistência do equipamento e entregas de cidades anteriores.
- **Escala.** As oito profissões venceram em amostras de salvamento com nível calculado pelo XP de 5.000 ciclos. A simulação completa de 30 horas usou apenas Mira.

## Interface

O teste local no Chromium usou 1.360 × 820, 320 × 568, 390 × 844, 568 × 320 e 844 × 390. Os painéis de cidades, mapa, heróis e mochila abriram sem rolagem horizontal e sem exceção de página. Em um salvamento de teste na segunda região, a tecla V, o botão Cidade e o retorno após a compra de uma poção passaram a apontar para a mesma cidade da missão pronta.

Ao simular um salvamento de nível 547, a medição inicial apontou uma sobreposição da barra do chefe no modo horizontal de 568 × 320 e pouco espaço para o nível de três algarismos. O layout recebeu ajustes para reservar a parte superior ao chefe e ampliar o distintivo de nível.

## Limites e recomendações

1. O primeiro contrato exige dez feras, incluindo quatro da família dos javalis, e dois chefes. Os abates ficam prontos em dois ciclos normais. A maior parte do tempo restante é dedicada à repetição. Vale alternar tarefas dentro de cada hora e medir a satisfação de jogadores em sessões curtas.
2. A rota de uma onda terminou com mais de 20 mil poções. Convém medir o consumo com jogadores antes de ajustar os prêmios garantidos ou permitir a troca do excedente por materiais.
3. A simulação mede tempo do jogo e progresso lógico. A duração de menus, leitura, falhas humanas e desempenho gráfico de uma sessão real de 30 horas ficam fora do ensaio. O teste de navegador usou janelas redimensionadas em um computador. Ainda cabe validar gestos em aparelhos físicos e persistência em diferentes navegadores.
4. A conferência atual abrange 1.278 recortes em 26 folhas. O teste geométrico não avalia fluidez nem garante que cada pose esteja voltada para a direção certa.

## Lotus Empire · Verificações da segunda entrega

Os [testes de narrativa](test/lore.test.js) percorrem os 30 contratos, conferem as oito origens e as cinco cidades e verificam que o epílogo só abre com a campanha concluída. Os [testes do diário](test/diary.test.js) cobrem migração, dano líquido, cura efetiva por poções, relógio por herói e persistência nas mudanças de ciclo. Uma conferência adicional de 32 ciclos simulados, quatro por herói, somou 1.096,7 segundos, 160 feras, 32 chefes e 69 poções. A contagem do diário coincidiu com os eventos observados.

Em [arenas.test.js](test/arenas.test.js), a câmera em retrato de 390 × 844 com escala 2× manteve todas as partículas visíveis. Nas 960 amostras dos oito climas, o Canvas simulado registrou 13.490 elipses de clima contra 40.200 com o campo inteiro. A queda de 66,4% diz respeito apenas a essas chamadas de desenho. A taxa de quadros em celular continua sem medição.

O [teste de sprites](test/sprites.test.js) verifica a escolha de quadros de Avir pelo renderizador, incluindo a queda. Para revisar a cobertura do alfa em todas as folhas, use `node tools/check-sprites.mjs` na pasta `pocket`, com ImageMagick 7 instalado. Os 894 recortes incluem 64 de Avir. Cada pixel de alfa igual ou superior a 30 pertenceu a um único recorte.

### Teste offline em Chromium

Depois de `npm run build`, execute `node tools/verificar-interface.cjs` na pasta `pocket`. O [teste de interface](tools/verificar-interface.cjs) usa o Playwright e seu Chromium em um perfil temporário. Esse teste opcional requer Playwright disponível para Node ou a variável `PLAYWRIGHT_PATH` apontando para o pacote. Acrescente `--capturas` para atualizar as prévias em JPG.

A automação abriu diretamente o HTML da distribuição e verificou as duas capas, o prólogo e o bloqueio das páginas futuras em 1360 × 820, 320 × 568, 568 × 320, 768 × 1024 e 390 × 844. Também derrotou uma fera, consultou outro herói no diário sem trocar o personagem em campo e voltou à capa.

Uma jornada sintética com a estrutura anterior ao diário preservou seus dados na retomada. O teste visitou as cinco cidades e concluiu o confronto final com o tempo e as coletas já adiantados. O epílogo apareceu no baú e nas crônicas. Uma segunda amostra, com JSON inválido dentro do campo de salvamento, permaneceu intacta depois de iniciar uma partida temporária e recarregar. A primeira execução tentou acionar o objetivo enquanto um painel estava aberto. A execução corrigida aguardou a derrota do chefe antes de abrir o baú e passou sem erro de página.

[Capa em computador](previas/capa.jpg) · [Capa em celular](previas/capa-celular.jpg) · [Prólogo](previas/prologo.jpg) · [Diário](previas/diario.jpg) · [Epílogo com progresso simulado](previas/epilogo.jpg)

## Versão 0.2.0 · Armazenamento, arte e desempenho

Na pasta `pocket`, use `node --test --test-reporter=spec`. A versão anterior tinha 102 testes. A suíte atual inclui mais seis [testes de armazenamento](test/storage.test.js) e dois [testes de resolução e amostragem](test/display.test.js). O teste de sprites passou a cobrir os oito heróis, as direções, os cinco estágios em repouso e trocas de personagem durante a decodificação da imagem.

- **Armazenamento local** · Em perfil temporário com a rede desligada, a automação baixou uma [cópia](previas/salvamento.jpg), recusou um arquivo inválido e permitiu cancelar a [restauração](previas/restaurar.jpg). Depois importou a jornada de Avir e recuperou a de Tara. JSON externo ilegível e dados internos inválidos foram preservados nos casos testados. Uma falha de quota simulada manteve intactas a jornada e a reserva anterior.
- **Compatibilidade** · Em uma checagem complementar, a automação abriu o ZIP 0.1.0 extraído, escolheu Mira, distribuiu um ponto em Nervo e outro em Coração e derrotou uma fera. O valor integral do armazenamento foi levado ao perfil de teste da 0.2.0. O conteúdo da jornada coincidiu antes de continuar, após a entrada no campo e depois da recarga. Trocar de pasta ou dispositivo não transfere automaticamente o progresso.
- **Imagens** · Com ImageMagick 7 instalado, `node tools/collect-directional.cjs --check` confirmou os 384 recortes novos e `node tools/check-sprites.mjs` conferiu os 1.278 recortes das 26 folhas. As seis folhas foram carregadas no navegador desconectado ao selecionar os respectivos heróis.
- **Modo econômico** · No Chromium com janela de 390 × 844 e densidade 2×, o campo passou de 780 × 1.688 para 390 × 844 pixels internos, mantendo as dimensões em CSS. A preferência persistiu após recarregar e a resolução voltou à original ao desativá-la. A redução de 75% dos pixels nesse cenário não é uma medida de ganho de quadros por segundo.
- **Ritmo** · [Oito simulações e roteiro para partidas humanas](RITMO.md). O requisito de 30 horas e a economia permanecem iguais. A execução automatizada em tela emulada não valida o desempenho de um aparelho físico.
