# Lotus Empire · Acompanhamento da versão e dos testes

Este arquivo acompanha a bateria de testes, os problemas encontrados e a verificação das correções. As entregas anteriores estão no histórico local em `pensencias.md`.

## 21 de dezembro de 2026 · Preparação da versão 0.3.0

- [x] Ajustar o início da campanha mantendo o mínimo de 30 horas de atividade. A primeira meta de tempo passou de 60 para cinco minutos.
- [x] Distribuir as armas Forbidden e o anel pelos contratos 6 e 12. Manter o que já foi obtido. Repor até 12 poções com o saque gratuito, sem limitar compras.
- [x] Conferir as direções de ataque, a visibilidade dos efeitos e o custo de renderização dos cenários. Foram inspecionados 152 quadros de ataque e comparados 180 quadros de cenário em Chromium.
- [x] Ativar o [GitHub Pages](https://projetos-ept.github.io/lotus-empire/). A primeira publicação serviu a versão estável 0.2.0. O teste abriu o mapa e registrou um abate no navegador.
- [x] Publicar a [versão 0.3.0](https://github.com/projetos-ept/lotus-empire/releases/tag/v0.3.0) e verificar [o site](https://projetos-ept.github.io/lotus-empire/). Os 118 testes passaram. No site o primeiro contrato exibiu cinco minutos, o primeiro abate foi salvo e os 37 recursos observados carregaram sem erros.
- [x] Executar uma bateria ampliada com quatro agentes, registrar os resultados antes das correções e testar os defeitos de novo depois dos ajustes.

As execuções de código e navegador são automatizadas. Permanecem em aberto uma partida acompanhada com uma pessoa e medições em celulares físicos.

## Bateria ampliada · Achados na versão publicada

Registro inicial antes das correções. Base de comparação no [commit 2c5f831](https://github.com/projetos-ept/lotus-empire/commit/2c5f83181aed4975bc6751803aca53fbbd2f52df).

| ID | Efeito observado | Como repetir |
| --- | --- | --- |
| XP-01 | O segundo nível fica pendente nas quatro classes. | Faça duas ondas e vença o chefe. A versão 0.3.0 mostra nível 5 com 245/210 XP. O saldo corresponde a nível 6 com 35/235 XP. |
| HP-01 | A troca de equipamento recupera vida sem custo. | Com dano sofrido, equipe a couraça, aumente Coração, vista a túnica e zere os pontos. Em Avir, dez repetições levaram a vida de 85 a 126,04 sem mudar o inventário. |
| ART-01 | A queda fica congelada após a vitória. | Abra o baú imediatamente após o golpe final e escolha Rever o templo. Em 80 ensaios a queda ainda marcava 0,66 s depois de três segundos. |
| ART-02 | O personagem esquiva para o lado anterior ao trocar de ciclo. | Termine voltado à esquerda, avance de ciclo e use 4 sem direção. |
| ART-03 | O alcance do projétil ultrapassa a marca. | Confira um acerto a 88,45 unidades horizontais projetadas contra uma elipse com raio 86. |
| ART-04 | Parte da cabeça do dragão não responde ao toque. | Na fase 5, mire a extremidade da cabeça durante o golpe. Foram rejeitados 1.294 dos 33.936 toques em pontos opacos. |
| ART-05 | O valor de ouro do chefe aparece no campo seguinte. | Abra o baú sem esperar o fim da animação e inicie outro ciclo. |
| TELA-01 | Controles cobrem parte da ação em telas pequenas. | Em 320 × 568 veja o javali sob a caça contínua. Em 568 × 320 confira a barra sobre o chefe. Em retrato ele pode começar fora da tela. |
| SAVE-01 | Uma capa aberta em outra aba substitui o progresso mais recente. | Abra a segunda aba, deixe na capa, troque de Mira para Ravi na primeira e continue na segunda. A versão 0.3.0 gravou Mira sobre Ravi. |
| SAVE-02 | Uma aba antiga em jogo grava uma jornada desatualizada ao sair. | Jogue em duas abas, selecione Iri em uma e recarregue a outra. O salvamento ao sair voltou a gravar Avir. |
| SAVE-03 | Uma pausa ou ficha aberta pode ocultar o alerta de suspensão da gravação. | Troque o herói na outra aba, volte à ficha e tente retornar ao campo. A decisão de continuar sem salvar deve ser explícita. |
| SAVE-04 | Uma confirmação de importação ou reinício pode perder a validade. | Deixe a confirmação aberta, avance em outra aba e depois confirme. O jogo deve recusar a substituição sem nova leitura. |

O [relatório](pocket/QA.md) distingue falhas confirmadas, cobertura e resultados da repetição. Prioridade para a proteção dos salvamentos e a progressão de nível.

## Versão 0.3.1 · Verificação das correções

- [x] **SAVE-01 a SAVE-04** · 13 cenários no Chromium passaram, incluindo migração do ZIP 0.2.0 e duas abas tentando recuperar a mesma jornada. Quando outra aba salva, confira o aviso na aba antiga. É possível baixar a cópia local ou recarregar. Uma confirmação de importação ou reinício anterior ao conflito não pode substituir o progresso novo.
- [x] **WEB-01** · A abertura no GitHub Pages aguardava 33 imagens. A nova versão precisa de duas para iniciar, usa WebP, mantém os caminhos dos dois scripts anteriores e oferece nova tentativa em caso de falha. Em 390 × 844 com 10 Mbps simulados o tempo até o botão passou de 80,1 s para 2,4 s. Verifique [o site](https://projetos-ept.github.io/lotus-empire/?v=031), entre na partida e abra mapa e cidade. A causa específica no aparelho do jogador permanece sem confirmação.
- [x] **XP-01** · A vitória após duas ondas agora resulta no nível 6 com 35/235 XP. O carregamento também acerta o saldo antigo. Nenhum dos 240 percursos repetidos deixou nível pendente.
- [x] **HP-01** · As 80 trocas preservaram a fração de vida sem conceder cura gratuita. A proteção contra retirar uma peça que sustenta os últimos pontos de vida foi mantida.
- [x] **ART-01, ART-02 e ART-05** · 80 transições repetidas sem congelamento, texto do encontro anterior nem esquiva para o lado incorreto.
- [x] **ART-03 e ART-04** · 160 impactos conferidos. Os 33.936 pontos opacos do dragão responderam e as 5.277 amostras de chão ficaram livres.
- [x] **TELA-01** · Reenquadramento em telas pequenas e ajuste de controles. A bateria no Chromium cobriu 54 telas de campo e chefe, 50 painéis, 132 toques e cinco entregas. Em 390 × 844 pode haver corte na borda do halo externo do chefe.
- [ ] **Partidas humanas** · Observar a primeira sessão e uma campanha longa. Nas oito simulações com pontos, a caça e a coleta ficaram prontas com 88,55% a 98,26% do tempo total ainda por cumprir, somando os 30 contratos. Houve uma poção consumida. Avaliar a repetição e a dificuldade com jogadores.
- [ ] **Aparelhos físicos** · Medir toque, legibilidade, uso de memória, tempo de carregamento e recuperação do progresso em celulares de entrada. A emulação de tela não cobre o comportamento do hardware.
- [ ] **Arte** · Rever a ilustração de golpes com arma lateral, os trajes limitados a uma orientação e o compartilhamento de modelos de chefes. As correções mudaram a leitura e o toque, preservando as imagens de origem.
