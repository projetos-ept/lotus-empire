# Lotus Empire

Há sete dias, o rio de Nalin corre ao contrário. Siga a pista deixada pelo sineiro Arun e descubra o que aconteceu na noite do eclipse.

[**Baixar o jogo offline**](https://github.com/projetos-ept/lotus-empire/releases/latest/download/Lotus-Empire.zip) · [Versões](https://github.com/projetos-ept/lotus-empire/releases) · [Relatório de testes](pocket/TESTES.md)

![Avir, Mira e o Dragão do Eclipse](pocket/public/lotus-empire.png)

## Jogar sem internet

1. Baixe o ZIP do jogo e extraia **a pasta inteira**. Quem clonou o repositório já tem a versão pronta em `pocket/dist`.
2. Abra o `index.html` dessa pasta no Chrome ou Edge. Os arquivos de arte e o código estão incluídos.
3. Escolha **Ler prólogo** ou **Iniciar jornada**. Visite Leela com **V**, aceite o pedido e volte após derrotar dois javalis.

O progresso fica no `localStorage` do navegador, sob a chave `ambara.pocket.v1`, preservada desde a versão Âmbara Pocket. Use o mesmo perfil, navegador e endereço para continuar. Abrir em outra pasta, mudar de domínio, usar uma janela privada ou apagar os dados do navegador pode tornar a jornada indisponível. Os dados da partida ficam no dispositivo. Não há sincronização com o GitHub.

## Como jogar

RPG isométrico de ação para uma pessoa, com oito heróis de quatro classes, oito especializações, cinco cidades e 30 contratos. Cada contrato exige mais uma hora acumulada de atividade e termina ao derrotar um chefe após cumprir os objetivos. As campanhas de 30 horas foram simuladas. A duração e a dificuldade ainda precisam de avaliação com jogadores.

| Entrada | Ação |
| --- | --- |
| Clique, toque, WASD ou setas | Andar. Selecione uma fera para persegui-la e atacar. |
| 1 ou espaço, 2, 3, 4, 5 | Ataque, técnica de área, proteção ou cura, esquiva, poção |
| C, P, B | Heróis e profissões, atributos, mochila e refino |
| M, V, F | Mapa e contratos, cidades, caça contínua de até dez ondas |
| L, J | Crônicas do Império e diário de combate por herói |
| H, Esc | Guia, pausa ou fechar painel |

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
