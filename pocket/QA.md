# Lotus Empire · Bateria de testes após a publicação

**A versão 0.3.1 passou nos 125 testes automatizados e nos 13 cenários de persistência em navegador.** A aba desatualizada passou a proteger a gravação mais recente. O jogo agora concede todos os níveis ganhos, preserva a proporção de vida nas trocas de peças e reconhece o toque nas extremidades do dragão. Veja o [registro de cada falha e correção](../pendencias.md).

## Abertura do GitHub Pages

Uma jornada nova na versão anterior aguardava 33 imagens, além da capa. O início dependia da decodificação de todas elas. Na versão web da 0.3.1, duas imagens bastam para habilitar o jogo. As animações e os retratos são solicitados conforme o uso e uma pose básica permanece disponível. O site usa WebP de qualidade 80 com transparência preservada. A compressão pode alterar um pouco as cores. O pacote offline continua usando os PNGs originais.

Medimos o [endereço público](https://projetos-ept.github.io/lotus-empire/) em perfis limpos do Chromium, tela emulada de 390 × 844, conexão de 10 Mbps e latência configurada em 80 ms. Os números são observações dessas execuções, sem garantia de tempo em outras redes ou aparelhos.

| Medida até o botão ficar disponível | 0.3.0 | 0.3.1 |
| --- | ---: | ---: |
| Tempo em segundos | 80,1 | 2,4 |
| Dados transferidos em MB | 98,96 | 1,57 |

A página também abriu em 1360 × 820. Campo, mapa e Vila de Nalin carregaram nos dois tamanhos. Em uma sessão separada no site, a gravação de Mira permaneceu ao recarregar uma aba antiga. Em um teste local bloqueamos todas as imagens opcionais e ainda conseguimos lutar. O bloqueio do mapa principal acionou **Tentar novamente**. O relato de falha no aparelho do jogador não pôde ser reproduzido diretamente.

## Relatório inicial da 0.3.0 · 21 de dezembro de 2026

Dois testes demonstraram **perda de progresso ao usar duas abas no mesmo perfil**. A cópia JSON continuou utilizável. A recomendação para quem estiver na 0.3.0 é manter uma aba do jogo por vez e baixar uma cópia com G antes de trocar de aparelho.

O ensaio usou o [código publicado](https://github.com/projetos-ept/lotus-empire/tree/v0.3.0), perfis descartáveis do Chromium, comandos de jogo simulados e estados de teste. Nenhuma sessão foi disputada por uma pessoa ou medida em um celular físico. Os [118 testes anteriores](TESTES.md) tinham passado antes desta bateria. As novas verificações ampliaram a cobertura.

| Frente | O que foi verificado | Resultado observado antes dos ajustes |
| --- | --- | --- |
| Dados locais | Nove cenários de navegador com uma partida criada no ZIP 0.2.0. Mira recebeu quatro pontos em Coração e derrotou uma fera antes da exportação. | Sete passaram, incluindo importação, recarga, reversão, rejeição de JSON inválido, falta de espaço e recuperação de slot danificado. Os dois cenários com abas simultâneas falharam. |
| Combate e progressão | Duas ondas, chefe, equipamento, dano e redistribuição de atributos nas quatro classes. | Em quatro de quatro classes houve um nível pendente com XP suficiente. A alternância de armadura e atributos permitiu cura gratuita. |
| Animação e colisões | Oitenta estados de teste para cada uma de três verificações de transição e alcance. | A queda do chefe ficou congelada ao rever o templo, a esquiva reteve a direção anterior e um projétil atingiu fora da marca desenhada. |
| Telas e toque | 27 dimensões no campo e na arena, total de 54 combinações com estado avançado. Revisão visual dos painéis em 320 × 568. | Todos os centros dos controles estavam acessíveis. Houve sobreposição de parte do cenário com a interface e o chefe ficou fora do enquadramento inicial em retrato. |
| Publicação | Navegação com toque em 390 × 844 no Pages. Comparação do pacote offline com a pasta compilada. | A página respondeu HTTP 200 e exibiu o marco de cinco minutos. O primeiro abate foi salvo. Os 48 arquivos do pacote coincidiram por SHA-256. |

Em **240 percursos de combate** com oito heróis, uma a dez ondas e três cadências, o motor processou 433.468 passos, 6.600 feras e 240 chefes. Os 24 percursos de duas ondas perderam um nível temporariamente. As 80 trocas de equipamento afetaram os oito heróis. Passaram 696 releituras, 192 esquivas, 16 aplicações de efeitos e 160 derrotas de teste.

No renderizador, 84 trocas de herói com carregamento fora de ordem preservaram a folha correta. Os 928 toques no centro das feras, 240 portais e 240 baús responderam. A seleção do dragão falhou em 1.294 de 33.936 amostras opacas (3,81%). O texto do ouro do chefe permaneceu no campo seguinte em 80 transições imediatas.

### Como reproduzir

- **SAVE-01 e SAVE-02.** Abra duas abas no mesmo perfil. Mantenha a segunda na capa, troque de herói na primeira e continue na segunda. Repita com ambas jogando e recarregue a aba antiga. Confira qual herói fica salvo. Use um perfil descartável.
- **XP-01.** Ative F, pare ao fim da segunda onda e derrote o chefe. A 0.3.0 termina no nível 5 com 245/210 XP. O resultado devido é nível 6, 35/235 XP e 30 pontos de atributo.
- **HP-01.** Depois de sofrer dano com a túnica, alterne couraça, investimento de 20 pontos em Coração, túnica e redistribuição para zero. Avir recuperou 41,04 pontos de vida em dez repetições sem consumo de recursos.
- **ART-01 a ART-03.** Abra o baú logo após derrotar o chefe e escolha Rever o templo. Em outro ciclo entre voltado para a esquerda e use 4 sem indicar direção. Na defesa contra projéteis, confira a borda do alvo. Um acerto a 88,45 unidades projetadas ultrapassava a elipse de raio 86.
- **TELA-01.** Confira a cabeça do javali ao norte na abertura em 320 × 568, a barra de vida do chefe em 568 × 320 e a posição dele em 390 × 844.
- **ART-04 e ART-05.** Na fase 5, toque na ponta da cabeça do dragão durante o golpe diagonal. Após a vitória, abra o baú e avance imediatamente para verificar se o texto do ouro segue na tela.

O [relatório de equilíbrio](RITMO.md) cobre dez campanhas simuladas. A repetição após as coletas e o uso raro de poções são pontos de projeto a avaliar com pessoas. Esses resultados não medem satisfação, latência de toque ou fluidez em aparelhos de entrada.

## Repetição após os ajustes

Os dois cenários originais de perda de progresso deixaram de ocorrer na primeira repetição. A revisão identificou mais dois caminhos que precisavam de proteção. Uma aba em pausa podia deixar o aviso passar despercebido. Uma confirmação de importação ou reinício aberta anteriormente também podia substituir uma partida que acabava de mudar. Os testes adicionais mantêm a confirmação aberta em uma aba enquanto a outra grava.

A rotina de experiência agora credita todos os níveis obtidos de uma vez, incluindo o saldo antigo. A troca de peças preserva a proporção de vida. Nas 240 rotas repetidas, o total de situações com XP pendente caiu de 24 para zero. Oito de oito heróis deixaram de obter cura extra nas 80 trocas de equipamento e atributos.

| Verificação adicional na versão 0.3.1 | Resultado |
| --- | --- |
| [Salvamentos](tools/verificar-persistencia.cjs) | 13 de 13 passaram. Uma aba em pausa avisa sobre o conflito. Uma ficha aberta espera o jogador terminar antes de mostrar o aviso. Uma confirmação desatualizada de importação ou reinício não substitui a gravação. A cópia temporária continuou disponível para download. Outra aba com dados danificados preservou uma recuperação recente. |
| [Combate](tools/verificar-combate.mjs) | Passaram 696 releituras de dados, 192 esquivas em oito direções, 16 aplicações de efeito e 160 derrotas provocadas. |
| [Poses e áreas de toque](tools/verificar-atores.cjs) | 56 poses do dragão, nenhum toque perdido entre 33.936 pontos opacos e nenhum bloqueio adicional nas 5.277 amostras de chão. A máscara usa blocos de 4 × 4 pixels. Foram conferidas 84 trocas de personagem com imagens carregadas fora de ordem. |
| Efeitos e transições | 80 ciclos sem queda congelada, texto de ouro indevido ou esquiva invertida. Os 80 projéteis dentro da marca acertaram e os 80 de fora passaram sem causar dano. |
| [Controles e telas](tools/verificar-telas.cjs) | 54 combinações de campo e chefe, 50 painéis, 132 toques, cinco gestos de rolagem, cinco entregas e cinco combates com pausa. Em 390 × 844, o corpo do chefe ficou visível na entrada. Parte do halo externo pode ficar fora do quadro. |
| Campanha completa | As dez simulações de 30 contratos terminaram sem derrotas. As oito com atributos somaram 33.662 ciclos, 467.380 feras e uma poção usada. As duas rotas de Mira sem pontos distribuídos terminaram em 30h00min08s e 30h00min54s. |

### Pendências de avaliação

Os resultados deixam duas questões em aberto. Uma pessoa considera o intervalo entre a coleta e o próximo contrato interessante? A disponibilidade de cura e a dificuldade dos chefes tornam as poções úteis? É preciso observar uma primeira sessão e uma campanha humana, além de medir leitura, toques, fluidez e persistência em aparelhos físicos. A comparação entre abas cobriu gravações em sequência no Chromium. Evite jogar a mesma jornada simultaneamente em várias abas.

## Executar a bateria

Na pasta `pocket`, use Node.js 22.12 ou superior. As verificações de navegador precisam do Playwright e do Chromium. Para apontar para uma instalação externa use `PLAYWRIGHT_PATH` e `CHROMIUM_PATH`. Com `PREVIOUS_DIST` apontando para o diretório do ZIP antigo já extraído, o teste de persistência gera uma jornada nele antes de importar na versão em análise. Sem essa variável o teste usa dois perfis da mesma versão.

```sh
npm ci
npm run build
node --test --test-reporter=spec
node tools/verificar-combate.mjs
node tools/verificar-persistencia.cjs
node tools/verificar-interface.cjs
node tools/verificar-atores.cjs --strict
node tools/verificar-telas.cjs
node tools/simular-ritmo.mjs --curto
node tools/simular-campanha.mjs 30
node tools/simular-campanha.mjs 30 --ondas
node tools/simular-progressao.mjs 30 --detalhes
```

Com o ImageMagick instalado, use `node tools/check-sprites.mjs` para os recortes e `node tools/collect-dragon.mjs --check` para as máscaras. O jogo offline já inclui as artes.

Depois da compilação, `node tools/empacotar-web.mjs` gera a versão leve em `estudo-temp/pages-web` na raiz do projeto. Rode `node tools/verificar-web.cjs` para testar falhas de rede simuladas. O comando `node tools/verificar-pages.cjs mobile` acessa o site público. Para repetir o limite de rede no PowerShell, defina `$env:MBPS='10'` antes de executar.
