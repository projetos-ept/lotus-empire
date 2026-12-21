# Lotus Empire

Há sete dias, o rio de Nalin corre ao contrário. Siga a pista deixada pelo sineiro Arun e descubra o que aconteceu na noite do eclipse.

[**Baixar o jogo offline**](https://github.com/projetos-ept/lotus-empire/releases/latest/download/Lotus-Empire.zip) · [Versões](https://github.com/projetos-ept/lotus-empire/releases) · [Relatório de testes](pocket/TESTES.md)

![Avir, Mira e o Dragão do Eclipse](pocket/public/lotus-empire.png)

## Jogar sem internet

1. Baixe o ZIP do jogo e extraia **a pasta inteira**. Quem clonou o repositório já tem a versão pronta em `pocket/dist`.
2. Abra o `index.html` dessa pasta no Chrome ou Edge. Os arquivos de arte e o código estão incluídos.
3. Escolha **Ler prólogo** ou **Iniciar jornada**. Visite Leela com **V**, aceite o pedido e volte após derrotar dois javalis.

## Guardar ou transferir uma jornada

O progresso fica no `localStorage` do navegador, sob a chave `ambara.pocket.v1`, preservada desde a versão Âmbara Pocket. Use o mesmo perfil, navegador e endereço para continuar. Não há sincronização com o GitHub.

1. Na partida, use **G** ou **Pausa → Salvamento local → Baixar cópia da jornada**. Guarde o arquivo JSON antes de trocar de pasta, perfil ou aparelho.
2. Na outra instalação, entre no campo e abra **Salvamento local → Importar arquivo JSON**. Confira o herói, nível, ciclo e tempo antes de confirmar. A posição e a vida voltam ao início da área.
3. **Recuperar jornada anterior** permite desfazer a última substituição de uma jornada válida. Esta reserva também é local e pode desaparecer ao limpar os dados do navegador.

Quem vem da versão 0.1.0 deve primeiro abrir a versão nova no mesmo endereço da antiga, preservando a pasta e o perfil. Assim o navegador pode localizar a jornada antes de exportá-la.

## Como jogar

RPG isométrico de ação para uma pessoa, com oito heróis de quatro classes, oito especializações, cinco cidades e 30 contratos. Cada contrato exige mais uma hora acumulada de atividade e termina ao derrotar um chefe após cumprir os objetivos. As campanhas de 30 horas foram simuladas. A duração e a dificuldade ainda precisam de avaliação com jogadores.

Na versão **0.2.0**, os oito heróis têm animações em oito direções. As novas folhas de Iri, Ravi, Tara, Dev, Surya e Maya são carregadas uma de cada vez, de acordo com o herói ativo. O [caderno de arte](pocket/ARTE.md) reúne as folhas e suas limitações visuais.

| Entrada | Ação |
| --- | --- |
| Clique, toque, WASD ou setas | Andar. Selecione uma fera para persegui-la e atacar. |
| 1 ou espaço, 2, 3, 4, 5 | Ataque, técnica de área, proteção ou cura, esquiva, poção |
| C, P, B | Heróis e profissões, atributos, mochila e refino |
| M, V, F | Mapa e contratos, cidades, caça contínua de até dez ondas |
| L, J | Crônicas do Império e diário de combate por herói |
| G | Baixar cópia, importar ou recuperar uma partida |
| H, Esc | Guia, pausa ou fechar painel |

Em telas de alta densidade, **Pausa → Desempenho → Usar modo econômico** reduz a resolução interna do campo. A preferência fica no dispositivo. O painel mostra a média dos quadros do navegador e o tempo de 95% dos intervalos da amostra recente. Veja o [roteiro de teste de ritmo e toque](pocket/RITMO.md).

## Desenvolvimento

O código usa Canvas, RPG-JS e Vite. Para desenvolver com Node.js 22.12 ou superior, execute na raiz do repositório os comandos abaixo.

```sh
cd pocket
npm ci
npm test
npm run build
npm run dev
```

O comando de compilação prepara `dist` para abrir por duplo clique. Consulte os [créditos do software](pocket/public/CREDITOS.txt) e o [procedimento de validação no Chromium](pocket/TESTES.md).
