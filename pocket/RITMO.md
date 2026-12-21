# Lotus Empire · Ritmo e equilíbrio da versão 0.3.0

**O primeiro contrato durou entre 5 min 03 s e 6 min 11 s nas oito simulações sem distribuição de pontos.** As quatro armas Forbidden chegaram ao abrir o baú do contrato 6. O Anel da noite veio no baú do contrato 12. As dez campanhas automatizadas completas ultrapassaram 30 horas de atividade no jogo e terminaram sem derrotas.

O principal ponto a observar com jogadores é o tempo entre cumprir os objetivos de combate e avançar a história. Nas oito campanhas com atributos distribuídos, **88,55% a 98,26% do tempo** transcorreram depois de cumprir as metas de caça e coleta de cada contrato e antes de atingir o tempo mínimo correspondente. As simulações continuaram caçando durante esses intervalos. Ainda faltam medições de satisfação, dificuldade e cansaço em partidas humanas.

## Primeiros cinco minutos e equipamentos

A tabela mostra segundos de atividade desde o início de uma jornada nova. Cada onda contém cinco feras e rende duas brasas. Com dez ondas a coleta termina antes da visita ao primeiro chefe. Nos dois modos o segundo chefe completou a última meta de combate. A coluna “Faltava” mostra quanto tempo restava para o mínimo de 300 segundos nesse instante.

| Herói | Ondas | 4 brasas | 10 feras | 1º baú | 2º chefe | Faltava | Conclusão | Ciclo |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Avir | 1 | 20,55 | 20,55 | 16,30 | 28,55 | 271,45 | 304,85 | 18 |
| Mira | 1 | 16,35 | 16,35 | 13,60 | 22,55 | 277,45 | 305,15 | 24 |
| Iri | 1 | 17,25 | 17,25 | 14,15 | 25,85 | 274,15 | 312,25 | 17 |
| Ravi | 1 | 22,50 | 22,50 | 18,15 | 30,10 | 269,90 | 303,15 | 20 |
| Avir | 10 | 10,90 | 14,90 | 75,25 | 169,15 | 130,85 | 347,95 | 4 |
| Mira | 10 | 11,15 | 12,65 | 55,00 | 125,95 | 174,05 | 343,40 | 5 |
| Iri | 10 | 9,80 | 12,50 | 71,20 | 156,25 | 143,75 | 370,80 | 4 |
| Ravi | 10 | 13,40 | 17,60 | 78,45 | 162,10 | 137,90 | 336,55 | 4 |

O próximo chefe após os cinco minutos encerra o contrato. Com dez ondas, Mira venceu aos 343,40 s e alcançou o baú aos 343,90 s. O tempo excedente conta para os contratos seguintes. Iri usou uma poção na rota de uma onda. Não houve outros usos nem derrotas no primeiro contrato.

Os seis marcos iniciais são de 5, 20, 45, 80, 125 e 180 minutos acumulados. Cada contrato seguinte acrescenta 65 minutos até o 18º e 70 minutos do 19º ao 30º. A tabela mostra quando o [simulador de ritmo](tools/simular-ritmo.mjs) encontrou os itens Forbidden no inventário. O formato é horas, minutos e segundos, com centésimos.

| Herói | Armas · 1 onda | Armas · 10 ondas | Anel · 1 onda | Anel · 10 ondas |
|---|---:|---:|---:|---:|
| Avir | 3:00:09,40 | 3:00:51,45 | 9:30:17,50 | 9:30:30,50 |
| Mira | 3:00:07,45 | 3:00:53,00 | 9:30:09,70 | 9:30:47,60 |
| Iri | 3:00:16,95 | 3:02:15,55 | 9:30:15,25 | 9:30:43,55 |
| Ravi | 3:00:08,85 | 3:00:21,60 | 9:30:03,45 | 9:31:34,70 |

### Comparação com a versão 0.2.0

Na versão anterior, a família Forbidden inteira aparecia no primeiro baú, entre 13,60 e 78,45 s. O contrato 1 exigia uma hora ativa. Ainda faltavam 95,7% a 99,4% dessa hora quando a caça e a coleta terminavam. Na versão 0.3.0, restavam 43,6% a 92,5% dos cinco minutos. Mira passou de 264 para 24 ciclos no primeiro contrato com uma onda e de 50 para 5 com dez ondas.

Uma verificação separada usou uma jornada sintética com 402 poções, arma Forbidden +12 e anel +11. Dois ciclos com as novas regras preservaram o estoque e os refinamentos. Dezesseis testes de baú com estoques iniciais de zero a quinze confirmaram a reposição de até duas doses, respeitando a reserva de doze. A reserva limita o saque gratuito. Compras e estoques anteriores podem passar de doze.

## Campanha de referência com Mira

A [simulação de campanha](tools/simular-campanha.mjs) mantém os pontos sem distribuição e exclui poções aleatórias. O primeiro baú permite usar o arco Crystal, a Medalha do sol e a couraça no ciclo seguinte. Depois ela troca a arma e o acessório pelos itens Forbidden conforme ficam disponíveis, refina as peças até +12 e alterna compras de vida e ataque.

| Resultado em 30 contratos | 1 onda | 10 ondas |
|---|---:|---:|
| Atividade até o desfecho | 30:00:08 | 30:00:54 |
| Ciclo da primeira arma Forbidden | 711 | 134 |
| Ciclo do Anel da noite | 2.114 | 416 |
| Ciclos com chefe e baú | 6.536 | 1.305 |
| Ondas | 6.536 | 13.050 |
| Feras abatidas | 32.680 | 65.250 |
| Entregas nas cidades | 2.945 | 968 |
| Nível final | 516 | 590 |
| Poções usadas / restantes | 0 / 12 | 0 / 12 |
| Derrotas | 0 | 0 |
| Combinações iniciais distintas sem paleta | 6.536 | 1.305 |
| Campos distintos em todas as ondas, com paleta | 5.760 | 10.710 |

Os dois modos encontraram os doze chefes e os oito padrões de ataque. A comparação das combinações iniciais ignora o número da fase e a cor. Os campos reutilizam pinturas e personagens. Na [medição anterior](TESTES.md), a mesma estratégia rendeu 6.699 e 1.315 ciclos e sobraram 20.100 e 3.948 poções. O acesso mais tardio a equipamentos e as transições regionais em novos horários mudam o percurso. O limite do saque explica a redução do estoque.

## Oito campanhas com atributos distribuídos

A [simulação de progressão](tools/simular-progressao.mjs) comparou dois perfis por classe. A cada início de ciclo, o perfil ofensivo distribui 3, 1, 0 e 1 ponto por nível em Músculo, Nervo, Coração e Mente. O defensivo distribui 0, 1, 3 e 1. Cada par usa a primeira especialização da classe, o mesmo número de ondas e a mesma semente inicial de sorteio, 20261221. Há uma trajetória por combinação. A duração da luta pode mudar quantos sorteios ocorrem.

| Herói | Perfil | Ondas | Ciclos | XP total | Nível | Menor vida | Poções usadas | Tempo após as metas |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Avir | ofensivo | 1 | 8.378 | 4.314.670 | 584 | 69,63% | 0 | 98,26% |
| Avir | defensivo | 1 | 5.554 | 2.860.310 | 475 | 71,62% | 0 | 97,39% |
| Mira | ofensivo | 10 | 2.275 | 7.682.685 | 781 | 81,40% | 0 | 93,72% |
| Mira | defensivo | 10 | 1.598 | 5.396.450 | 654 | 81,28% | 0 | 91,51% |
| Iri | ofensivo | 1 | 7.972 | 4.105.580 | 570 | 59,75% | 0 | 98,19% |
| Iri | defensivo | 1 | 5.112 | 2.632.680 | 456 | 52,87% | 1 | 97,14% |
| Ravi | ofensivo | 10 | 1.557 | 5.257.985 | 645 | 75,42% | 0 | 90,94% |
| Ravi | defensivo | 10 | 1.216 | 4.106.450 | 570 | 77,32% | 0 | 88,55% |

A última coluna divide a soma dos segundos que faltavam para o marco de cada contrato, assim que as metas de combate ficaram prontas, pela duração total da campanha. A menor vida considera os pontos de vida logo após cada dano. O valor mínimo de todos os perfis ocorreu no primeiro contrato.

- **Experiência.** As oito campanhas somaram 33.662 ciclos, 467.380 feras e 36.356.810 XP. Em todos os pares, o perfil ofensivo concluiu mais ciclos e terminou com nível superior. O número de ondas varia entre os pares. Para comparar classes ou modos isoladamente, é preciso repetir com todos os heróis nas mesmas condições.
- **Dificuldade.** Uma poção usada em oito campanhas, por Iri defensiva no contrato 1. Todos os perfis terminaram cada contrato com doze poções. A rotina usa uma dose disponível abaixo de 55% de vida e esquiva perto do impacto do chefe. Resta observar se pessoas identificam o sinal e reagem a tempo.
- **Progresso.** Ao fim de cada um dos 240 contratos, o simulador conferiu os abates, as derrotas e o gasto de poções do diário. Somou o XP das criaturas e comparou com o XP usado para subir de nível mais o saldo. Em seguida exportou e releu uma cópia JSON em memória, verificando a igualdade dos dados. As oito jornadas chegaram ao fim com arma, anel e couraça em +12.

## Como reproduzir

Na pasta `pocket`, com Node.js 22.12 ou superior e as dependências instaladas, execute os comandos abaixo. Os números indicam **quantos contratos** simular. O relógio do motor avança em passos de 50 ms. Nenhum comando usa dados do navegador.

```powershell
node tools/simular-ritmo.mjs --curto
node tools/simular-ritmo.mjs
node tools/simular-campanha.mjs 30
node tools/simular-campanha.mjs 30 --ondas
node tools/simular-progressao.mjs 30 --detalhes
```

O modo curto mede a abertura. Sem `--curto`, o teste de ritmo continua até abrir o baú do contrato 12. Para examinar apenas o primeiro par, use `node tools/simular-progressao.mjs 1 --heroi=Avir --detalhes`. O JSON inclui tempo e ciclos por contrato, estoque, dano, experiência e desbloqueios.

## Próximo teste com pessoas e celular

**Roteiro proposto, ainda sem resultados humanos.** Reserve 15 minutos por modo. Use o mesmo aparelho e herói, com jornadas novas em perfis de teste separados. Inverta a ordem dos modos entre participantes.

1. Anote modelo do celular, navegador e orientação. Ligue um cronômetro ao iniciar. Em uma rota, entre no portal após cada onda. Na outra, toque em **Caça contínua** e espere a décima onda antes de entrar.
2. Confira no mapa quando as quatro brasas e as dez feras estiverem completas. Ao abrir o primeiro baú, peça que a pessoa encontre a arma Crystal e verifique quando receberá a Forbidden. Registre os tempos real e ativo, atrasos e seleções acidentais.
3. Após o segundo chefe, pergunte o que falta para avançar. No menu de pausa, abra **Diário de combate** (J no teclado). Anote a coluna **Total** do mesmo herói ao passar pelo segundo chefe e no final. Se a pessoa parar antes, registre onde e por quê.
4. Gire a tela, confira os botões do diário e recarregue no mesmo endereço. Verifique se os totais persistem. Pergunte “Quando você teve vontade de mudar de tarefa?” e “O que faria você usar uma poção agora?”.

| Modo e momento | Tempo real / ativo | Feras / chefes | Derrotas | Dano sofrido | Poções / cura | Dificuldade de toque ou comentário |
|---|---|---|---|---|---|---|
| 1 onda | | | | | | |
| 10 ondas | | | | | | |

A coluna **Neste ciclo** zera ao começar o ciclo seguinte. O total individual conta desde a versão que introduziu o diário. Para avaliar a experiência de longo prazo, acompanhe também o baú do sexto contrato, o do décimo segundo e o desfecho após pelo menos 30 horas ativas.
