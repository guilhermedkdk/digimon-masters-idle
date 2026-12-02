---
name: Digimon Masters Idle
description: Um Digivice no navegador, em que cada painel é uma tela do aparelho e o farm é o display principal ao vivo.
colors:
  night: "#070d22"
  panel: "#0e1a3d"
  panel-raised: "#15275a"
  panel-raised-hover: "#1b3270"
  card: "#0a1533"
  card-selected: "#12285c"
  well: "#060c1f"
  track: "#050a1a"
  rim-quiet: "#22407a"
  chip-rim: "#2a4d8f"
  chip-fill: "#0a1430"
  grid-line: "rgb(71 212 255 / 0.07)"
  cyan: "#47d4ff"
  cyan-dim: "#2b80b6"
  frame-rim: "#3fc6f2"
  magenta: "#d846c9"
  gold: "#ffb627"
  gold-hover: "#ffc552"
  gold-deep: "#b86d00"
  ink: "#e8f3ff"
  ink-dim: "#a8bfe0"
  ink-on-gold: "#2a1600"
  hp: "#4fe08a"
  hp-low: "#ff5f73"
  energy: "#ffd23f"
  enemy-energy: "#ff8a3d"
  float-damage: "#ff7a88"
  float-heal: "#6dffa8"
  floor-forest: "#39d98a"
  floor-wind: "#5ad1ff"
  floor-earth: "#ffb65a"
  floor-cave: "#b98aff"
typography:
  display:
    fontFamily: "Pixelify Sans, Chakra Petch, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 600
    lineHeight: 1.4
  headline:
    fontFamily: "Pixelify Sans, Chakra Petch, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.4
  title:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.02em"
  body:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
  numeric:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.4
    fontFeature: "tnum"
  earnings:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.4
    fontFeature: "tnum"
  label:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.08em"
  small:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  bar: "2px"
  chip: "3px"
  control: "4px"
  card: "6px"
spacing:
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-5: "24px"
  panel-stack: "30px"
components:
  button:
    backgroundColor: "{colors.panel-raised}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.control}"
    padding: "6px 14px"
    height: "36px"
  button-hover:
    backgroundColor: "{colors.panel-raised-hover}"
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink-on-gold}"
    typography: "{typography.title}"
    rounded: "{rounded.control}"
    padding: "6px 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.gold-hover}"
  button-small:
    padding: "3px 10px"
    height: "28px"
  input:
    backgroundColor: "{colors.well}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "6px 10px"
    height: "36px"
  chip:
    backgroundColor: "{colors.chip-fill}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.chip}"
    padding: "1px 8px"
  chip-on:
    backgroundColor: "{colors.chip-fill}"
    textColor: "{colors.cyan}"
    typography: "{typography.small}"
    rounded: "{rounded.chip}"
    padding: "1px 8px"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    padding: "12px 8px 8px"
  panel-title:
    backgroundColor: "{colors.magenta}"
    textColor: "#ffffff"
    typography: "{typography.label}"
    padding: "2px 14px 2px 10px"
  nav-tile:
    backgroundColor: "{colors.panel-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "6px 8px 5px"
    width: "76px"
  nav-tile-active:
    textColor: "{colors.cyan}"
  card-select:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "12px 8px"
  card-select-active:
    backgroundColor: "{colors.card-selected}"
  bar:
    backgroundColor: "{colors.track}"
    rounded: "{rounded.bar}"
    height: "10px"
  grade-badge:
    textColor: "{colors.gold}"
    typography: "{typography.earnings}"
    rounded: "{rounded.chip}"
    padding: "0 6px"
---

# Design System: Digimon Masters Idle

## Overview

**Creative North Star: "O Digivice na mesa"**

O jogo é um Digivice: cada painel é uma tela do aparelho, e a batalha do farm é o display principal, sempre ao vivo. O chão é azul-noite; as telas são navy profundo com uma grade ciano quase invisível, molduradas por um aro de neon com cantos chanfrados, desenhado num SVG próprio (`/ui/frame.svg`). Cada tela se identifica por uma aba magenta. O dourado aparece onde há algo para fazer ou algo novo para ver.

A densidade é de painel de jogo, não de formulário: três colunas no monitor (perfil e equipe, batalha, automação), números grandes e tabulares, rótulos curtos. O jogo foi pensado para ficar aberto num canto da tela e ser lido de relance, então o contraste vem da luz (neon, dourado aceso) e não de sombra. No celular, a batalha ocupa o topo, os painéis vêm em seguida pela frequência de uso e a navegação vira uma barra fixa embaixo.

O sistema recusa o painel administrativo de formulários e o clone do DigiIdle: as referências do time (key art, painel estilo DigiIdle, menu do Digimon DS) dão o espírito, não a forma.

**Key Characteristics:**
- Telas do aparelho com moldura SVG chanfrada e aro ciano; cards internos com cantos levemente arredondados.
- Aba magenta com corte diagonal como título de toda tela e do mapa.
- Dourado reservado para ação principal, ganho novo e grade de ovo.
- Barras segmentadas para HP, energia, XP e progresso, na interface e no canvas.
- Fonte pixel só em 20px ou mais; uma fonte técnica quadrada para todo o resto.
- Sem sombra projetada: profundidade por degraus tonais e brilho.

## Colors

Uma noite azul saturada em degraus tonais, com três luzes: ciano para estrutura e seleção, magenta para identificação e dourado para o que pede atenção.

### Primary
- **Ciano Neon** (`cyan`): aro de seleção (card escolhido, aba de navegação ativa, Tamer ativo, chip ativo), hover de botão e de navegação, barra de XP, `accent-color` dos controles nativos, quantidade de Data pronta para virar ovo e subtítulos de seção.
- **Ciano Apagado** (`cyan-dim`): borda de repouso de botão, campo de texto e checkbox; barra de rolagem; borda superior da navegação no celular.
- **Aro da Moldura** (`frame-rim`): o traço de 2px do `frame.svg`, com um realce interno de `#9be7ff` a 45% de opacidade no canto superior esquerdo. Mora só no SVG.

### Secondary
- **Magenta Aba** (`magenta`): fundo da aba de título dos painéis e da aba do mapa sobre a batalha, sempre com texto branco; fundo da seleção de texto. Não aparece em botão nem em borda.

### Tertiary
- **Dourado Ação** (`gold`): botão principal, título de entrada, contorno do foco (`:focus-visible`, 2px com afastamento de 2px), totais e linhas novas do registro do farm até o jogador olhar, grade de ovo, resultado de vitória (com brilho) e HP do inimigo no canvas.
- **Dourado Claro** (`gold-hover`): hover do botão principal.
- **Dourado Fundo** (`gold-deep`): borda e chanfro inferior do botão principal.

### Neutral
- **Noite** (`night`): chão da página, sob um degradê radial de `#10245a` no topo; base das sobreposições da batalha e do fundo da tela de título.
- **Painel** (`panel`): miolo das telas, pintado pelo próprio SVG da moldura.
- **Painel Elevado** (`panel-raised`) e **Hover Elevado** (`panel-raised-hover`): superfície de botão e de aba de navegação (esta em degradê de `#142a63` a `#0b1738`).
- **Card** (`card`) e **Card Selecionado** (`card-selected`): cards de grupo, Tamer e Digimon, ficha, item de mapa.
- **Poço** (`well`): fundo de campo de texto e checkbox.
- **Trilho** (`track`): fundo das barras e dos separadores de segmento, também no canvas.
- **Aro Discreto** (`rim-quiet`): borda de 1 a 2px de cards, linhas de lista, estatísticas e trilho das barras.
- **Chip** (`chip-fill`, `chip-rim`): fundo e borda dos chips.
- **Grade** (`grid-line`): a grade de 16px dentro das telas.
- **Tinta** (`ink`), **Tinta Apagada** (`ink-dim`) e **Tinta no Dourado** (`ink-on-gold`): texto principal, rótulo e texto secundário, e texto sobre o botão dourado.

### Estado e batalha
- **HP** (`hp`) e **HP Baixo** (`hp-low`): a barra fica `hp-low` abaixo de 30%. `hp-low` também é o erro (`--danger`).
- **Energia** (`energy`): energia da equipe e barras de progresso. **Energia Inimiga** (`enemy-energy`) só no canvas.
- **Números Flutuantes** (`float-damage`, `float-heal`): dano e cura no canvas, com contorno `track` de 4px.
- **Pisos** (`floor-forest`, `floor-wind`, `floor-earth`, `floor-cave`): o tom do piso isométrico de cada mapa; o mapa sem tom definido usa `cyan`.

### Named Rules
**The Gold Is Earned Rule.** O dourado marca só o que pede ação ou o que acabou de ser ganho: botão principal, foco, ganho não visto, grade e vitória. Um botão secundário nunca é dourado, e cada painel, ou cada linha de lista, tem no máximo um botão dourado: o que faz o jogo avançar.

**The One Tab Rule.** O magenta só existe como aba de título com corte diagonal (e na seleção de texto). Uma tela, uma aba.

**The Lit Until Seen Rule.** Um valor novo fica aceso em dourado (texto ou anel interno de 1px a 75%) até o jogador olhar, e depois volta a `ink` em 600ms.

## Typography

**Display Font:** Pixelify Sans (com Chakra Petch e system-ui)
**Body Font:** Chakra Petch (com system-ui)

**Character:** A fonte pixel é o sotaque de console, rara e grande; a Chakra Petch, quadrada e técnica, carrega todo número, aba, botão e texto, porque é o que o jogador mais lê.

### Hierarchy
- **Display** (Pixelify 600, 40px): resultado da batalha sobre o display.
- **Headline** (Pixelify 600, 20px): apelido do Tamer.
- **Title** (Chakra 600, 15px, 0.02em): títulos `h1` a `h3`, nomes de Digimon e de grupo, texto de botão.
- **Body** (Chakra 400, 15px, 1.4): texto corrido; textos longos limitados a 34ch na entrada e 62ch nos créditos.
- **Numeric** (Chakra 600, 17px, tabular): valores de recurso; o mesmo peso e números tabulares em todo `.numeric`.
- **Earnings** (Chakra 600, 18px, tabular): total da sessão no registro do farm, estatísticas da ficha, grade.
- **Label** (Chakra 600, 13px, 0.08em, maiúsculas): aba de título e subtítulo de seção (este em `cyan`).
- **Small** (Chakra 400, 12px): chips, HP da equipe, rótulos de estatística.

### Named Rules
**The Pixel Threshold Rule.** A Pixelify Sans só entra em 20px ou mais. Abaixo disso ela confunde 5 com S, C com O e G com 8; número, aba, botão e texto vão sempre em Chakra Petch.

**The Tabular Rule.** Todo número que muda (recursos, HP, totais, estatísticas) usa algarismos tabulares, para não pular enquanto conta.

## Layout

No monitor, a tela de jogo é uma grade de três colunas: esquerda de 290px (Tamer, recursos, equipe), centro flexível (aba do mapa, display de batalha em 16:9 com até 58dvh, registro do farm) e direita de 300px (próxima ação, incubadora, poções). O cabeçalho atravessa as três colunas, com o logo de 170px e as abas de navegação em ícone sobre rótulo. Os painéis empilham com 30px de intervalo entre si, espaço que abriga a aba magenta pendurada 20px acima da moldura; entre as linhas da grade o intervalo é de 26px, e entre colunas, 16px.

O ritmo interno segue a escala `space-1` a `space-5` (4, 8, 12, 16, 24px), com 12px como intervalo padrão entre blocos dentro de um painel e 8px entre linhas. Listas de cards usam colunas automáticas (170px nos grupos e Tamers da criação de conta, 118px na coleção).

Abaixo de 1080px a grade vira uma coluna na ordem batalha, direita, esquerda; o logo some, uma faixa compacta mostra equipe e recursos sob a batalha, e a navegação vira uma barra fixa de sete colunas no rodapé, com fundo `night` a 96% e respeito à área segura. As telas abertas entram com um deslize lateral de 28px em 180ms.

## Elevation & Depth

O sistema é plano, sem sombra projetada. A profundidade vem de degraus tonais (noite, painel, painel elevado, card) e da luz: o aro neon da moldura, o anel dourado das linhas novas, o brilho dourado do texto aceso e um pulso de brilho na próxima ação. O botão principal tem um chanfro interno embaixo, que lhe dá peso de botão físico sem descolar da tela.

### Shadow Vocabulary
- **Chanfro do botão principal** (`box-shadow: inset 0 -3px 0 #b86d00`): só no botão dourado.
- **Anel de linha nova** (`box-shadow: inset 0 0 0 1px rgb(255 182 39 / 0.75)`): linha do registro ainda não vista.
- **Brilho aceso** (`text-shadow: 0 1px 6px rgb(255 182 39 / 0.45)`): resultado de vitória e desfecho de ovo.
- **Pulso da próxima ação** (`filter: drop-shadow(0 0 10px rgb(255 182 39 / 0.55))`, duas vezes em 2,4s): quando surge uma ação nova.

### Named Rules
**The Light Not Shadow Rule.** Nada flutua sobre a tela. Para destacar, acenda (anel, brilho, aro ciano); nunca projete sombra.

## Shapes

Dois vocabulários de forma, por nível. As telas do aparelho (painel, display de batalha, logo) usam a moldura SVG de 48px fatiada em 12px, com cantos chanfrados de 9,5px e aro de 2px; o logo usa a mesma moldura em 6px e um recorte octogonal. As abas (título do painel e mapa) cortam o canto direito numa diagonal de 8px. Dentro das telas, tudo é retangular com cantos discretos: 2px nas barras, 3px em chips, checkbox, grade e linhas do registro, 4px em botões, campos, abas de navegação e linhas de lista, 6px em cards, ficha e itens de mapa. As barras são segmentadas em células de 7px com 1px de separação, e o checkbox marcado mostra um quadrado cheio de 8px, não um visto.

## Components

### Buttons
Botões de console: sólidos, quadrados, de borda grossa.
- **Shape:** cantos discretos (4px), borda de 2px, altura mínima de 36px.
- **Padrão:** `panel-raised` com borda `cyan-dim` e texto `ink` em Chakra 600; ícone e rótulo com 8px de intervalo.
- **Primário:** `gold` com borda e chanfro `gold-deep` e texto `ink-on-gold`; no máximo um por painel ou por linha de lista (trocar Data por ovo, chocar, farmar aqui), sempre a ação que avança.
- **Hover / Focus:** o padrão acende a borda em `cyan` e escurece o fundo para `panel-raised-hover`; o primário clareia para `gold-hover`. Transição de 120ms ease-out. Foco é o anel dourado global.
- **Pequeno:** 28px de altura, 13px, sem quebra de linha. Desabilitado: 45% de opacidade.

### Chips
- **Style:** `chip-fill` com borda de 1px `chip-rim`, 3px de canto, texto Small; levam faixa de nível e estado do farm ao lado da aba do mapa.
- **State:** o chip ativo (`chip-on`) acende borda e texto em `cyan`, sem mudar o fundo; marca os espaços da equipe na tela de equipe e o Tamer ativo na tela de Tamers.

### Cards / Containers
- **Painel (tela do aparelho):** moldura SVG, grade de 16px em `grid-line`, preenchimento de 12px no topo e 8px nas laterais e embaixo, aba magenta opcional.
- **Card selecionável:** `card` com borda de 2px `rim-quiet` e 6px de canto; hover acende a borda em `cyan-dim`, seleção em `cyan` com fundo `card-selected`.
- **Linhas de lista e estatísticas:** borda de 1px `rim-quiet`, 4px de canto, 8px de preenchimento, sem fundo próprio.

### Inputs / Fields
- **Style:** `well` com borda de 2px `cyan-dim`, 4px de canto, 36px de altura.
- **Checkbox:** 18px, mesmo poço e borda, 3px de canto; marcado mostra o quadrado ciano.
- **Range e controles nativos:** tingidos pelo `accent-color` ciano.
- **Erro:** texto `hp-low`; a caixa de erro usa borda de 1px e fundo do mesmo tom a 8%.

### Navigation
- **Style:** abas com ícone de 20px sobre rótulo de 13px, borda de 2px `rim-quiet`, degradê de painel elevado, 76px de largura mínima.
- **Estados:** hover acende a borda em `cyan`; a tela aberta fica com borda e texto `cyan`.
- **Celular:** barra fixa no rodapé com sete colunas iguais.

### Barra segmentada
A barra de 10px com trilho `track`, borda de 1px `rim-quiet` e preenchimento que cresce da esquerda em 240ms (`cubic-bezier(0.16, 1, 0.3, 1)`), cortado em segmentos de 7px. O tom diz o que é: HP (`hp`, `hp-low` abaixo de 30%), energia e progresso (`energy`), XP (`cyan`). O canvas repete a mesma linguagem nas barras sobre cada Digimon e nas barras de energia das equipes.

### Display de batalha
O display usa a moldura SVG com um fundo radial próprio (`#12306e` a `#091230`); o canvas PixiJS desenha um piso isométrico em losangos e um anel elíptico no tom do mapa, sombras elípticas a 35% sob cada Digimon e números flutuantes em Chakra Petch de 18px que somem em 900ms. Sobre ele, a aba magenta do mapa e os chips de nível e estado.

### Ícones
Pixel icons do pacote pixelarticons, aplicados como máscara SVG na cor do texto, em 20px por padrão.

## Do's and Don'ts

### Do:
- **Do** emoldurar toda tela do aparelho com `/ui/frame.svg` (12px) e dar a ela uma aba magenta de título.
- **Do** usar Chakra Petch com algarismos tabulares para todo número, e Pixelify Sans só de 20px para cima.
- **Do** manter o dourado para a ação principal, o foco e o que é novo; deixar o ganho aceso até o jogador olhar.
- **Do** desenhar HP, energia, XP e progresso como barra segmentada, com o tom do papel.
- **Do** marcar seleção acendendo a borda em `cyan`, não trocando a forma.
- **Do** zerar transições e animações sob `prefers-reduced-motion`.

### Don't:
- **Don't** usar a fonte pixel abaixo de 20px, nem em número, aba ou botão.
- **Don't** pintar botão secundário de dourado, nem pôr dois botões dourados na mesma linha ou no mesmo painel.
- **Don't** usar magenta fora da aba de título.
- **Don't** arredondar as telas do aparelho: o chanfro vem da moldura SVG; os cantos arredondados (2 a 6px) ficam para o que vive dentro delas.
- **Don't** projetar sombra sob painel, card ou botão; destaque com luz.
- **Don't** montar a tela como painel administrativo de formulários.
