# Lotus Empire · Ritmo do primeiro contrato

**As metas de caça e coleta de O sino mudo ficaram prontas em 21 a 154 segundos de atividade simulada.** Ainda faltavam de 95,7% a 99,4% da primeira hora. A família Forbidden inteira entrou na mochila no primeiro baú, antes do segundo chefe. Essa concentração de recompensas no início merece atenção nas próximas partidas com pessoas.

## Resultados das oito simulações

Todos os tempos abaixo estão em **segundos de atividade acumulada**. A coluna “Falta para 1 h” começa a contar no abate do segundo chefe. Nesse momento os três objetivos já estavam completos. A coluna final traz o número do ciclo em que o jogo liberou o segundo contrato.

| Herói | Ondas por ciclo | 4 brasas | 10 feras | 1º baú com Forbidden | 2º chefe | Falta para 1 h | Contrato concluído | Ciclo |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Avir | 1 | 19,35 | 19,35 | 16,30 | 26,35 | 3.573,65 | 3.616,95 | 198 |
| Mira | 1 | 15,90 | 15,90 | 13,60 | 21,10 | 3.578,90 | 3.607,85 | 264 |
| Iri | 1 | 17,25 | 17,25 | 14,15 | 23,55 | 3.576,45 | 3.604,40 | 169 |
| Ravi | 1 | 22,05 | 22,05 | 18,15 | 28,30 | 3.571,70 | 3.607,90 | 229 |
| Avir | 10 | 10,90 | 14,90 | 75,25 | 153,55 | 3.446,45 | 3.647,35 | 38 |
| Mira | 10 | 11,15 | 12,65 | 55,00 | 108,45 | 3.491,55 | 3.640,00 | 50 |
| Iri | 10 | 9,80 | 12,50 | 71,20 | 149,35 | 3.450,65 | 3.636,85 | 33 |
| Ravi | 10 | 13,40 | 17,60 | 78,45 | 151,55 | 3.448,45 | 3.651,90 | 42 |

Cada onda reúne cinco feras, incluindo dois javalis ou escaravelhos que rendem brasas. Na caça contínua, a segunda onda chega antes da primeira ida ao santuário. A coleta termina cedo, mas há 50 feras por chefe em vez de cinco. A família Forbidden inclui as quatro armas e o Anel da noite. Abrir o baú libera as peças. Equipar e refinar são ações separadas.

**Mira reproduziu os ciclos 264 e 50** registrados no [ensaio de 30 horas](TESTES.md). Foram 1.320 e 2.500 feras até a conclusão do primeiro contrato. Os 6.699 e 1.315 ciclos daquele ensaio abrangem os 30 contratos. As demais classes usam alcances, técnicas e velocidades diferentes, o que altera quantos ciclos cabem em uma hora. Houve uma poção consumida por Iri com uma onda, nenhuma nas outras sete rotas e nenhuma derrota.

O contrato avança ao vencer um chefe com pelo menos 3.600 segundos de atividade. Por isso, Mira concluiu com dez ondas aos 3.640 s. O baú desse ciclo abriu aos 3.640,50 s. A diferença de 40 s vem do intervalo até o chefe, e o meio segundo seguinte vem do deslocamento até o baú. O tempo excedente continua valendo no próximo contrato.

## Como reproduzir

Na pasta `pocket`, com Node.js 22.12 ou superior e as dependências instaladas, execute `node tools/simular-ritmo.mjs`. O [simulador](tools/simular-ritmo.mjs) inicia jornadas vazias com Avir, Mira, Iri e Ravi. Ele reutiliza as decisões de combate da [campanha](tools/simular-campanha.mjs) em passos de 50 ms, segue a primeira especialização, guarda os pontos de atributo e exclui poções aleatórias. Depois do primeiro ciclo, equipa a arma Forbidden da classe, a couraça e o anel, refina as peças e alterna compras de ataque e vida. Também faz os pedidos de Nalin.

O JSON separa o instante de conclusão do contrato (`contrato`) da abertura do baú correspondente (`bauFinal`). A ferramenta confere o tempo e os abates do diário contra a campanha e repete as duas rotas de Mira com o simulador anterior. Cada combinação recebeu uma trajetória determinística. O ensaio não mede leitura, cansaço, desempenho gráfico nem o tempo de reação de uma pessoa.

## Próximo teste com pessoas e celular

**Roteiro proposto, ainda sem resultados humanos.** Reserve 15 minutos por modo e use uma jornada de teste nova em cada sessão, em perfis separados para preservar o progresso habitual. Use o mesmo herói e aparelho nas duas sessões. Inverta a ordem dos modos entre participantes.

1. Anote modelo do celular, navegador, orientação e herói. Ligue um cronômetro ao iniciar a jornada. Na primeira rota, siga o objetivo e entre no portal depois de cada onda. Na outra, toque em **Caça contínua** e espere a décima onda antes do portal.
2. Consulte **Mapa e contratos** quando completar as quatro brasas e as dez feras. Ao abrir o primeiro baú, peça que a pessoa encontre e equipe a arma Forbidden. Registre o tempo real e o tempo ativo do mapa. Anote atrasos de resposta e toques que selecionarem a ação errada.
3. Após o segundo chefe, peça que explique o que falta para avançar. No menu de pausa, abra **Diário de combate** (J no teclado). Anote a coluna **Total** do mesmo herói ao passar pelo segundo chefe e ao fim da sessão. Se a pessoa parar antes, registre onde parou e por quê.
4. Gire a tela, confira os botões do diário e recarregue no mesmo endereço. Verifique se os totais persistem. Pergunte “Em que momento você teve vontade de mudar de tarefa?” e “O que faria você usar uma poção agora?”.

| Modo e momento | Tempo real / ativo | Feras / chefes | Derrotas | Dano sofrido | Poções / cura | Dificuldade de toque ou comentário |
|---|---|---|---|---|---|---|
| 1 onda | | | | | | |
| 10 ondas | | | | | | |

A coluna **Neste ciclo** zera quando começa o ciclo seguinte. Os totais são individuais e contam desde a versão que introduziu o diário. Uma sessão curta permite observar a abertura. Para avaliar a repetição até o segundo contrato, acompanhe pelo menos uma hora de atividade e a vitória seguinte sobre o chefe.
