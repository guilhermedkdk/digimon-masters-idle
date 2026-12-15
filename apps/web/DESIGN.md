---
name: Digimon Masters Idle
description: Uma mesa vista de cima, com a batalha sobre um feltro, a equipe na mão do jogador e as ferramentas espalhadas em volta.
colors:
  felt: "#23303f"
  felt-deep: "#18222e"
  felt-hi: "#2c3d50"
  well: "rgb(0 0 0 / 0.16)"
  raised: "#2b3a4c"
  raised-hi: "#34485f"
  raised-lo: "#1d2938"
  screen: "#1f2b39"
  rim: "rgb(255 255 255 / 0.14)"
  rim-strong: "rgb(255 255 255 / 0.32)"
  ink: "#f4f1e8"
  ink-dim: "#b5bdc8"
  stock: "#f7f4ec"
  stock-ink: "#1d2430"
  stock-dim: "#5d6474"
  stock-rule: "#d9d2c0"
  gold: "#f2c230"
  gold-hi: "#f7d35e"
  gold-deep: "#c99a12"
  ink-on-gold: "#1d2430"
  hp: "#4fd98a"
  hp-low: "#ff5f6d"
  xp: "#3d8bfd"
  energy: "#f2c230"
  danger: "#ff6b6b"
  grade-d: "#7d8899"
  grade-c: "#3fae5c"
  grade-b: "#3d8bfd"
  grade-a: "#9358ee"
  grade-s: "#f2c230"
  vaccine: "#1a7f24"
  data: "#0a6fd6"
  virus: "#9a14b2"
  free: "#627390"
  canvas-track: "#141c26"
  float-damage: "#d7262e"
  float-heal: "#2e9e4f"
  float-shield: "#1e6fd9"
  floor-forest: "#3fbf6a"
  floor-wind: "#4aa8e8"
  floor-earth: "#d99a4a"
  floor-cave: "#9a7ae0"
  floor-default: "#6fa0c8"
typography:
  display:
    fontFamily: "Saira Condensed, Saira, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.06em"
  headline:
    fontFamily: "Saira Condensed, Saira, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.02em"
  title:
    fontFamily: "Saira Condensed, Saira, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.02em"
  numeric:
    fontFamily: "Saira Condensed, Saira, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.05
    fontFeature: "tnum"
  button:
    fontFamily: "Saira Condensed, Saira, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.05em"
  label:
    fontFamily: "Saira Condensed, Saira, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.16em"
  body:
    fontFamily: "Saira, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
  caption:
    fontFamily: "Saira, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  bar: "4px"
  badge: "6px"
  control-sm: "10px"
  control: "12px"
  object: "14px"
  surface: "16px"
  rise: "22px"
  pill: "999px"
spacing:
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-5: "24px"
  gutter: "20px"
  page-inline: "32px"
components:
  button:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "40px"
  button-hover:
    backgroundColor: "{colors.raised-hi}"
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink-on-gold}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.gold-hi}"
  button-small:
    rounded: "{rounded.control-sm}"
    padding: "4px 12px"
    height: "32px"
  input:
    backgroundColor: "rgb(0 0 0 / 0.25)"
    textColor: "{colors.ink}"
    rounded: "{rounded.control-sm}"
    padding: "8px 12px"
    height: "40px"
  chip:
    textColor: "{colors.ink-dim}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  chip-on:
    textColor: "{colors.gold-hi}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  panel:
    backgroundColor: "{colors.well}"
    textColor: "{colors.ink}"
    rounded: "{rounded.surface}"
    padding: "14px"
  panel-title:
    textColor: "{colors.ink-dim}"
    typography: "{typography.label}"
  menu-button:
    backgroundColor: "{colors.raised-hi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.surface}"
    padding: "4px"
  member:
    backgroundColor: "{colors.stock}"
    textColor: "{colors.stock-ink}"
    rounded: "{rounded.object}"
    padding: "7px"
    width: "190px"
    height: "262px"
  digimon-tile:
    backgroundColor: "{colors.stock}"
    textColor: "{colors.stock-ink}"
    rounded: "{rounded.control}"
    padding: "8px 6px"
  resource:
    backgroundColor: "rgb(0 0 0 / 0.25)"
    textColor: "{colors.ink}"
    typography: "{typography.numeric}"
    rounded: "{rounded.pill}"
    padding: "4px 16px 4px 4px"
  screen:
    backgroundColor: "{colors.screen}"
    textColor: "{colors.ink}"
    rounded: "{rounded.rise}"
  grade:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink-on-gold}"
    rounded: "{rounded.badge}"
    padding: "3px 7px"
  bar:
    backgroundColor: "rgb(255 255 255 / 0.1)"
    rounded: "{rounded.bar}"
    height: "8px"
---

# Design System: Digimon Masters Idle

## Overview

**Creative North Star: "A Mesa"**

O jogo é uma mesa vista de cima. A batalha corre num feltro de ardósia no centro; a equipe em jogo fica na frente do jogador como três retângulos de retrato em leque, sobrepostos como uma mão; e toda ferramenta (placa do jogador, menu, incubadora, chat) está espalhada em volta do campo, que começa na borda de cima. A tela nunca rola: o que o jogador abre flutua numa janela sobre o centro, presa ao botão de onde veio, e a batalha continua rodando por baixo.

A densidade é de mesa de jogo, não de formulário. O chão é escuro e quieto (feltro com um grão quase invisível); os painéis são poços escuros com um único aro fino; os objetos que representam Digimon são de papel claro, emoldurados pela cor da afinidade, e projetam sombra como coisas pousadas sobre o feltro. Os ícones de menu e de recurso são pintados e brilhantes, sobre botões elevados e arredondados. Um único dourado marca o que se pode fazer, o que acabou de ser ganho e o que foi escolhido. Uma família tipográfica, Saira, carrega tudo.

O mundo substituiu o Digivice neon (ciano, magenta, moldura SVG chanfrada, fonte pixel) e só guarda um eco dele na ficha do Digimon, que fala no tom Digital (fio ciano, chanfro, grade fina). Também recusa o vocabulário de jogo de cartas: os retângulos mostram Digimon, e o jogo não é um jogo de cartas.

**Key Characteristics:**
- Feltro de ardósia com degradê radial e grão, sem grade e sem brilho neon.
- Painéis como poços escuros e quietos com aro de 1px; objetos claros que projetam sombra suave.
- Retângulos de Digimon na moldura pintada da sua afinidade, em leque.
- Dourado só para ação principal, ganho novo, selo e marca de escolha.
- Saira Condensed para nomes, números, rótulos e botões; Saira para texto corrido.
- Tela sem rolagem; menus abrem numa janela flutuante ao lado do menu enquanto a batalha segue viva por baixo.
- Sem aura nem faixa: nenhum brilho radial atrás de sprite e nenhuma faixa de cor no topo de ladrilho ou cartão. A cor que identifica algo mora no próprio selo (o nível na cor da afinidade, o ponto do filtro), não na moldura.
- Resultados carimbados na mesa, inclinados, que ficam até o jogador seguir.

## Colors

Ardósia escura em degraus tonais, papel claro para os Digimon, um dourado de ação e quatro cores de afinidade que só emolduram.

### Primary
- **Dourado de Mesa** (`gold`): botão principal (em degradê de `gold-hi` para `gold`, borda `gold-deep`), ganho da sessão no cabeçalho do campo, selos (grade do ovo, número do slot de skill, "Em breve" do chat), ponto de aviso do menu, anel de foco, seleção de texto, `accent-color` e o miolo do checkbox marcado. Também marca o escolhido por linha ou sublinhado, nunca por preenchimento de superfície: chip ativo, aba de equipe selecionada, Tamer ativo, Digimon escolhido na coleção.
- **Dourado Claro** (`gold-hi`): topo do degradê e hover do botão principal; texto do chip ativo e do ganho novo no registro.
- **Dourado Fundo** (`gold-deep`): borda do botão principal e do chip ativo sobre papel.
- **Tinta no Dourado** (`ink-on-gold`): todo texto sobre dourado.

### Secondary
As quatro afinidades, tiradas das molduras pintadas (`apps/web/public/frames/`) e escurecidas até o texto branco ler sobre elas. Pintam o selo de nível, o tom do fundo do retrato (misturado a 24% com branco), o palco da ficha e da prévia, a faixa e o marcador do tamanho, o losango da ficha e o filtro de atributo ligado, e nada mais na interface.
- **Verde Vacina** (`vaccine`): afinidade Vaccine, moldura verde com escudo e cruz.
- **Azul Data** (`data`): afinidade Data, moldura azul com cubo.
- **Roxo Vírus** (`virus`): afinidade Virus, moldura roxa com esfera de espinhos.
- **Prata Livre** (`free`): afinidade Free, moldura prateada com círculo neutro, e o padrão de qualquer retângulo sem afinidade.

### Tertiary
Cores de estado, sempre num papel fixo.
- **Verde Vida** (`hp`) e **Vermelho Vida Baixa** (`hp-low`): barra de HP, que fica vermelha abaixo de 30%; no canvas, o HP dos aliados (o do inimigo é `gold`). `hp-low` também tinge o carimbo de derrota do relatório da Hunt.
- **Azul Experiência** (`xp`): barra de XP do Tamer e dos Digimon.
- **Energia** (`energy`): energia da equipe e barras de progresso (Data e incubação); mesmo valor do dourado.
- **Perigo** (`danger`): texto e borda de erro.
- **Grades** (`grade-d` cinza, `grade-c` verde, `grade-b` azul, `grade-a` roxo, `grade-s` dourado): a gema hexagonal da grade de ovo e a faixa de tamanho da régua. Só a grade S divide o dourado com as recompensas.

### Neutral
- **Feltro** (`felt`), **Feltro Fundo** (`felt-deep`) e **Feltro Claro** (`felt-hi`): o chão. Degradê radial a partir de 45% × 40% (`felt-hi` ao centro, `felt` a 55%, `felt-deep` na borda) sob um grão de anéis brancos a 1,8%; fixo na rolagem. `felt-deep` também é o fundo da raiz e a base das sobreposições da batalha.
- **Poço** (`well`): fundo de painel e do campo de batalha, preto a 16% sobre o feltro.
- **Elevado** (`raised`, `raised-hi`, `raised-lo`): superfície de botão (`raised`, hover `raised-hi`) e o degradê de 160° dos botões do menu (`raised-hi` para `raised-lo`).
- **Painel que Sobe** (`screen`): fundo sólido do painel de menu aberto.
- **Aro** (`rim`) e **Aro Forte** (`rim-strong`): o traço de 1px de todo painel, botão, chip e linha; o forte para hover, campo de texto, checkbox e bordas tracejadas de espaço vago.
- **Tinta** (`ink`) e **Tinta Apagada** (`ink-dim`): texto principal; rótulos, títulos de painel, texto secundário.
- **Papel** (`stock`), **Tinta no Papel** (`stock-ink`), **Papel Apagado** (`stock-dim`) e **Régua do Papel** (`stock-rule`): o corpo claro dos retângulos de Digimon e das escolhas da criação de conta; texto, rótulo e borda sobre ele. Os trilhos e réguas internos do papel usam tons vizinhos de `stock-rule` (trilho de barra `#e2ddd0`, linha tracejada `#d4cebd`).

### Canvas da batalha
- **Trilho do Canvas** (`canvas-track`): o poço sob toda barra desenhada no PixiJS.
- **Número de Dano** (`float-damage`): contorno de 5px dos números de dano. Todo número flutuante é branco, em Saira Condensed 800 de 24px; só o contorno muda (dano, cura em `float-heal`, escudo em `float-shield`).
- **Pisos** (`floor-forest`, `floor-wind`, `floor-earth`, `floor-cave`, `floor-default`): o tom do campo impresso no feltro, uma elipse a 10% e outra interna a 22%, dentro de um anel branco a 16%.

### Named Rules
**The Gold Marks Rule.** O dourado só marca ação principal, ganho novo, selo e a escolha feita. No máximo um botão dourado por painel ou por linha de lista: o que faz o jogo avançar. Botão secundário nunca é dourado, e o escolhido ganha dourado no traço (aro, sublinhado, contorno), nunca na superfície inteira.

**The Affinity Frame Rule.** Retângulo de Digimon é emoldurado pela cor da sua afinidade, sempre. As quatro cores de afinidade não aparecem em botão, painel ou texto da interface.

**The Lit Until Seen Rule.** Ganho novo fica aceso em dourado (fundo e aro dourados no bloco de ganhos, anel interno de 1px a 60% e valor em `gold-hi` na linha do registro) até o jogador abrir o registro.

## Typography

**Display Font:** Saira Condensed 700 e 800 (com Saira e system-ui)
**Body Font:** Saira 400 e 600 (com system-ui)

**Character:** Uma família só, auto-hospedada por `@fontsource`. A versão condensada, pesada e em caixa alta, é a voz do jogo: nomes, números, botões e rótulos, densa o bastante para caber num leque de 190px. A Saira normal fica para as frases que o jogador lê.

### Hierarchy
- **Display** (Condensed 800, 56px, 1.1, 0.06em, maiúsculas): o carimbo do relatório da Hunt; 28px no carimbo de desfecho do ovo.
- **Letreiro** (Saira 900 itálica, maiúsculas): só o resultado de uma batalha sobre o campo (ver Letreiro). 52px parado no Hub e na Hunt (44px no celular); 10,4% da largura do campo na vitória do chefe e 9,4% na derrota.
- **Headline** (Condensed 800, 28px, 1, maiúsculas): título da janela flutuante e nome do mapa sobre o campo (este com sombra de texto de 6px a 40%); 22px no chat, nos mapas e no celular.
- **Title** (Condensed 800, 18px, 1, 0.02em, maiúsculas): nome de Digimon, de grupo e de Tamer em lista; 19px no retângulo da mão, 16px em abas e na coleção.
- **Numeric** (Condensed 800, 24px, 1.05, tabular): apelido do jogador (19px na placa); 20px nos bits da placa, 17px no ganho da sessão, 22px na quantidade de item; 19px nos valores das pontas do losango da ficha (que perdeu o título próprio: o nome está no retângulo); no retângulo, o tamanho acompanha a largura dele (unidades de container).
- **Button** (Condensed 700, 17px, 0.05em, maiúsculas): texto de botão; 15px no pequeno, 20px nas ações Editar e Trocar; 21px na entrada com Discord; 16px nos botões do menu.
- **Label** (Condensed 700, 13px, 0.16em, maiúsculas): título de painel e subtítulo de seção, em `ink-dim`; 11px com 0.08 a 0.12em nos rótulos de medidor, afinidade, recurso e selo.
- **Body** (Saira 400, 15px, 1.4): texto corrido; 62ch nos créditos, 24ch no aviso do chat.
- **Caption** (Saira 600, 13px): chips, subtítulo do ganho, nome do Tamer, avisos curtos; 12px em `.small`.

### Named Rules
**The One Family Rule.** Saira Condensed para nome, número, rótulo e botão; Saira para frase. Nenhuma outra família entra, nem no canvas. O peso 900 itálico da Saira é do Letreiro e de mais nada.

**The Tabular Rule.** Todo número que muda (recursos, HP, XP, totais, atributos) usa algarismos tabulares.

## Layout

**Sem rolagem de página.** A mesa ocupa `100dvh` com `overflow: hidden`; só o miolo da janela flutuante rola (`overscroll-behavior: contain`).

**Monitor (acima de 1280px):** grade de três colunas, 260px | flexível | 304px, com 20px de intervalo entre colunas, 16px entre linhas e 20px × 32px de margem. Não há barra de topo: o campo começa na borda de cima. A coluna da esquerda empilha o logo (58px de altura, centralizado), a placa do jogador, o menu em duas colunas (Equipe, Ovos, Mapas, Coleção, Itens, Tamers; botões de 76 a 104px de altura conforme a altura da tela) e a incubadora, que ocupa o resto. O centro tem o campo de batalha em cima e, embaixo, uma faixa de 290px com o leque da equipe e uma coluna de 220px com Editar e Trocar. A coluna da direita, de altura total, é o chat, reservado com o selo "Em breve".

**Janela flutuante:** abrir um menu abre uma janela sobre a área do centro (campo e leque), sempre do mesmo tamanho, que entra deslizando 14px da esquerda em 200ms. Na borda esquerda, um bico aponta para o botão do menu de onde ela veio (sem bico quando vem de outro lugar, como Créditos). O campo não encolhe e a batalha segue por baixo. Fecha no X, no mesmo botão do menu, com Esc ou com um clique fora dela.

**Até 1399px:** some o subtítulo do ganho da sessão. **Até 1279px:** a coluna do chat some e a esquerda cai para 240px.

**Celular (até 1080px):** uma coluna, na ordem placa, centro, esquerda. O logo some; a placa vira uma linha só, com o nível da conta, o apelido, os bits e a engrenagem. O centro é o campo, o leque (212px de altura) e Editar e Trocar lado a lado. Embaixo, uma faixa fixa com fundo `felt-deep` a 96%, aro superior e área segura: a incubadora em linha (slot de 44px e estado) e o menu de seis botões de 58px. Com um menu aberto, a janela cobre o campo e o leque, sem bico; a placa e o menu de baixo continuam à vista.

**Ritmo:** a escala `space-1` a `space-5` (4, 8, 12, 16, 24px) dentro dos painéis; 16px entre blocos de coluna e entre linhas do centro; 8 a 10px entre linhas de lista e entre botões do menu; 8px de intervalo geral no celular.

## Elevation & Depth

Híbrido, pela regra da mesa: o que é parte do tampo é plano, o que está pousado sobre ele projeta sombra. Painéis, campo e linhas de lista são poços sem sombra, separados do feltro só pelo tom e pelo aro de 1px. Retângulos de Digimon, botões do menu, o painel que sobe, ícones pintados e o logo projetam sombras pretas difusas, sempre com desfoque e deslocadas para baixo, como luz vinda de cima.

### Shadow Vocabulary
- **Objeto na mão** (`box-shadow: 0 14px 26px rgb(0 0 0 / 0.45)`): retângulos de Digimon no leque.
- **Escolha erguida** (`box-shadow: 0 10px 22px rgb(0 0 0 / 0.35)`, com `translate: 0 -4px`): grupo ou Tamer escolhido na criação de conta.
- **Botão de menu** (`box-shadow: 0 6px 12px rgb(0 0 0 / 0.3)`): botões do menu em repouso; somem no celular.
- **Botão afundado** (`box-shadow: inset 0 2px 8px rgb(0 0 0 / 0.35)`): o botão do menu cujo painel está aberto.
- **Janela flutuante** (`box-shadow: 0 24px 60px rgb(0 0 0 / 0.55)`): sombra funda, de coisa erguida sobre a mesa.
- **Ícone pintado** (`filter: drop-shadow(0 3px 2px rgb(0 0 0 / 0.3))`) e **logo** (`filter: drop-shadow(0 6px 10px rgb(0 0 0 / 0.35))`).
- **Sombra no campo** (elipse preta a 35% sob cada Digimon no canvas).
- **Marcas de traço sem sombra:** sublinhado da aba (`inset 0 -3px 0 gold`) e anel de linha nova (`inset 0 0 0 1px rgb(242 194 48 / 0.6)`).

### Named Rules
**The Resting Object Rule.** Só projeta sombra o que está pousado sobre a mesa ou erguido dela. Poço não tem sombra; nenhuma sombra é dura, deslocada sem desfoque ou colorida.

## Shapes

Cantos generosos e macios em toda parte, crescendo com o tamanho: 4px nas barras, 5 a 6px em selos e checkbox, 10px em botão pequeno, campo e link do topo, 12px em botão e linha de lista, 14px no espaço vago do leque e nos objetos da criação de conta, 16px em painel, campo e botão do menu, 22px nos cantos de cima do painel que sobe (18px no celular), e pílula para chips e recursos. Bordas são de 1px; os retângulos de Digimon da mão e da ficha não têm borda de CSS, a moldura é a imagem pintada da afinidade; os ladrilhos da coleção levam moldura de 4px na cor da afinidade. Espaço vago é desenhado com borda tracejada de 2px em `rim-strong`, no leque e na incubadora. Os retângulos do leque ficam retos; só o carimbo de resultado é inclinado, em −6°.

## Components

### Buttons
Peças elevadas e macias, em caixa alta condensada.
- **Shape:** cantos de 12px, borda `rim` de 1px, altura mínima de 40px, ícone e rótulo com 8px de intervalo.
- **Padrão:** fundo `raised`, texto `ink`; hover clareia para `raised-hi` com borda `rim-strong`; ao apertar desce 1px. Transições de 120ms ease-out.
- **Primário:** degradê de `gold-hi` para `gold`, borda `gold-deep`, texto `ink-on-gold`; hover sólido em `gold-hi`.
- **Pequeno:** 32px, cantos de 10px, 15px, sem quebra. **Quieto:** fundo transparente. **Desabilitado:** 40% de opacidade.
- **Ações da mão (Editar, Trocar):** 60px de altura (44px no celular), 20px, ícone pintado à esquerda.
- **Foco:** anel global de 2px em `gold` com 2px de afastamento.

### Chips
- **Style:** pílula transparente com aro `rim`, texto Caption em `ink-dim`; só para filtro e escolha (filtros da coleção, escolha da Jogress). Nível, recompensa, chefe e identidade do Digimon não viram pílula.
- **State:** ativo (`chip-on` ou `aria-pressed`) acende aro `gold` e texto `gold-hi`. Sobre papel, o ativo vira pílula cheia em `gold` com borda `gold-deep`.

### Cards / Containers
- **Painel (poço):** fundo `well`, aro `rim`, cantos de 16px, 14px de preenchimento, título opcional em Label `ink-dim`.
- **Linha de lista:** placa com aro `rim`, cantos de 12px e branco a 4%; aro dourado para o Tamer ativo e aro dourado a 60% para a troca de Data pronta.
- **Ficha:** cabe inteira na janela flutuante de uma mesa de 1440 × 900, sem rolar; no celular rola. É o único lugar no tom Digital (ver "Equipe e ficha"): painéis de dois cantos chanfrados (10px) com fio ciano de 1px a 40% sobre `#1a2738`, e uma grade ciano a 5% que se apaga nas bordas. Um painel agrupa; nada dentro dele ganha caixa de novo, só divisórias ciano a 14%.
- **Objetos de papel:** Digimon na moldura pintada da afinidade; objetos da criação de conta em `stock` com moldura `stock-rule`; texto `stock-ink`.

### Inputs / Fields
- **Campo de texto:** preto a 25%, aro `rim-strong`, cantos de 10px, 40px de altura.
- **Checkbox:** 20px, mesmo poço e aro, cantos de 6px; marcado mostra um quadrado `gold` de 10px com cantos de 3px.
- **Range:** largura total, tingido pelo `accent-color` dourado.
- **Contador:** o número em Condensed 17px num poço preto a 25% de aro `rim-strong`, entre dois botões `raised` de 32px com os ícones de linha menos e mais; digitar também vale.
- **Erro:** texto `danger`; o aviso sobre o campo é uma placa de borda `danger` e fundo vinho escuro, centrada no topo.

### Navigation
- **Menu:** botões elevados em degradê de 160° com ícone pintado (40 a 56px) sobre o rótulo de 16px; hover ergue 2px e acende o aro; o aberto afunda (`raised-hi` com sombra interna). Um ponto `gold` de 12px no canto marca novidade.
- **Opções:** a engrenagem da placa (ver Placa do jogador) abre o menu com Conta, Créditos, Admin (só em desenvolvimento) e Sair; fecha ao escolher, ao clicar fora ou com Esc.
- **Abas do painel:** ícone pintado de 30px e o nome em Condensed; a aberta ganha texto `ink` e sublinhado `gold` de 3px. A faixa gruda no topo da janela ao rolar, e as setas do teclado andam entre as abas.
- **Abas da equipe:** nome e retrato, cantos só em cima; a selecionada ganha branco a 6%, texto `ink` e sublinhado `gold` de 3px.
- **Celular:** o menu vira a fileira de seis botões de 58px no rodapé, rótulos de 11px, ícones de 32px, sem sombra.

### A mão (leque da equipe)
A assinatura do mundo. Três retângulos retos lado a lado, sem se sobrepor, cada um com até 176px de largura (um terço da faixa menos os vãos de 10px) na proporção da moldura, 975 × 1448; com o ponteiro ou o foco, o retângulo sobe 12px (180ms, `ease-out` da casa). Cada retângulo é a moldura pintada da afinidade (`/frames/<afinidade>.webp`, do kit da ficha do game design, com o selo da afinidade no canto de cima à direita e sombra própria) sobre a janela: o fundo radial do branco para a afinidade, o selo de nível na cor da afinidade no canto de cima à esquerda, o retrato de 104px e, numa faixa de papel, os medidores de HP e XP (barras de 6px) com ATK, SKI e DEF embaixo. No pé da moldura, o emblema do elemento no encaixe quadrado e o nome em maiúsculas brancas na placa escura, em até duas linhas. As fontes de dentro crescem com a largura do retângulo. Digimon caído fica cinza a 60%. Espaço vazio é um retângulo tracejado com "Vago" na mesma proporção. No celular: até 128px de largura, 6px de vão, retrato reduzido a 66% a partir dos pés.

### Barras
Trilho de 8px com cantos de 4px (branco a 10%, ou trilho de papel sobre `stock`); o preenchimento cresce da esquerda em 240ms. O tom diz o que é: HP (`hp`, `hp-low` abaixo de 30%), XP (`xp`), energia e progresso (`energy`). No canvas, o HP flutua sobre cada Digimon numa placa própria (ver Placa do Digimon); a energia do chefe não é do canvas: fica nas placas do show (ver Batalha de chefe).

### Recursos e ganhos
Os bits são o único contador à vista: uma linha da placa do jogador, com a moeda pintada de 30px e o valor Numeric de 20px; cada aumento sobe como "+N" em `gold-hi` e some em 1,8s. Poções e proteções ficam só na Mochila (Itens). O ganho da sessão é uma pílula no cabeçalho do campo, ao lado de "Farmando": fundo escuro a 60%, ícone de 26px, total em `gold` Condensed 17px e o subtítulo na mesma linha; com ganho não visto, o aro fica dourado. Clicar abre o registro do farm.

### Placa do jogador
O Tamer ativo fica de pé, animado, num medalhão redondo de 84px com o chão do mapa que a equipe farma por trás, escurecido nas bordas. Em volta do medalhão, um anel de 4px em `xp` enche com a experiência da conta, e embaixo dele um selo em pílula dourada (degradê `gold-hi` → `gold`, texto `ink-on-gold`) carimba o nível ("Nv 100"). Ao lado, o apelido (Condensed 21px), o Tamer com o nível dele e "N% para o nível X", os dois em Caption `ink-dim`; a passiva não se repete aqui, mora na tela de Tamers. Fecha com os bits num encaixe rebaixado (preto a 28%): moeda, valor e o rótulo "Bits" à direita; o valor sobe contando até o novo total, como os ganhos no topo do campo, sem número flutuando. A engrenagem é só o ícone pintado (30px, com sombra), sem fundo nem aro, no canto de cima; cresce no hover e gira 60° aberta; o menu dela abre sobre a placa, em `felt-deep` com sombra funda, e cada porta tem o ícone pintado (40px), o nome em Condensed 17px e uma linha em Caption do que faz. Sair fica por último, separado por um filete, em `danger`. No celular o medalhão cai para 46px, sem a frase do Tamer e do XP.

### Incubadora
Uma cúpula de vidro turquesa com o ovo pintado da linha, que balança de tempos em tempos (2,6s), a gema da grade no alto à direita, o nome e o tempo que falta em Condensed e a barra de progresso dourada. Vazia, a cúpula fica tracejada com um ovo cinza, e o clique abre os Ovos.

### Cartões de mapa
Cada mapa é um cartão com o próprio chão da batalha em `cover`, escurecido em cima e embaixo: nome Display de 28px e, logo abaixo, a faixa de nível como placa de trilha (um traço `gold` e "Nv. 1–5" em Condensed espaçado, sem pílula). No canto de cima, o que o mapa rende, mostrado como o próprio saque: os frascos de DNA das linhas dos inimigos, ou o chip e a proteção na Caverna. Os inimigos ficam animados de pé sobre sombras e os chefes à direita, cada um com a própria aura roxa contornando o sprite e respirando devagar; não há pílula "Chefe" nem mancha no chão. No PC os cartões dividem a altura da janela. O cartão inteiro é o botão de viagem; o rodapé diz "Clique para levar a equipe" e "Ir para cá →" em `gold-hi`. Onde a equipe está ganha aro `gold` e ponto verde pulsando; bloqueado fica cinza, os Digimon viram silhuetas e o rodapé traz o cadeado e quantos níveis faltam. Dois por linha no PC, um no celular.

### Ovos
Duas metades em blocos rebaixados (`screen-block`: `well`, aro, 14px de raio), cada uma com a linha de título (`screen-block-head`, Condensed de 22px) e os controles à direita.

**Ovos e incubadoras** (em cima): à esquerda, o título com a energia (e "Reciclar" quando há ovos marcados), a fileira de incubadoras, que cresce de lado quando houver mais (cartão de 340px; livre, aro tracejado com a incubadora de "+" pintada), e a bandeja. À direita, o cartão do ovo escolhido: a régua de tamanho (a faixa da grade sobre a escala de todas as grades), o risco de quebra com "Usar proteção" na mesma linha, "Aprimorar" e "Chocar", o único dourado do cartão. Na bandeja cada ovo é o ovo pintado da linha, com a gema da grade, dez marcas de aprimoramento e estrela de favorito; o escolhido ganha aro `gold`.

**DNA** (embaixo): título e "Quantidade | Nome" para ordenar (quantidade por padrão). Cada linha é uma ficha compacta de 150px: frasco, nome inteiro em cima, barra até 100 e a contagem em Condensed ao lado (azul; dourada quando dá um ovo, com o selo `gold` "×N" ovos no canto). A ficha escolhida abre ao lado (no celular, embaixo, rolando até ele) o painel de conversão, de 340px: o frasco, o nome e a contagem grande, e duas opções empilhadas. "Ovo de X" mostra o custo com ícones (100 DNA + 1.000 bits) e o botão dourado "Fazer ovo"; DNA curto só desliga o botão (a barra da ficha já mostra), e só bits curtos ou bandeja cheia ganham frase, em `gold-hi`. "Virar energia" tem um controle deslizante e o número, e o botão comum diz a conta ("Virar 21 em energia").

**Sem rolagem no PC:** a tela ocupa a altura da janela; a bandeja e as fichas de DNA rolam dentro do próprio bloco quando crescem. Nada de texto explicativo: contagem de ovos, de linhas e notas de regra ficam de fora. No celular a tela rola inteira.

### Itens
O mesmo molde dos Ovos: duas metades em blocos rebaixados, sem rolagem no PC.

**Poções** (em cima): à esquerda, o cartão da poção automática (o ícone pintado de "auto" num nicho de 60px, o interruptor verde e, embaixo, "Beber até chegar a N% de HP" com o limite desenhado como a barra de HP que ele vigia; desligada, o limite esmaece) e a prateleira das cinco poções numa fileira: a poção pintada com o estoque num selo, a cura e o preço. A escolhida ganha aro `gold`. À direita, o painel de compra de 300px: a poção, o nome e o estoque grande ("no estoque"); a cura em verde e o preço por unidade; a quantidade (−, campo, +, +10) e o único botão dourado, "Comprar · total". A compra confirma em verde, logo abaixo.

**Mochila** (embaixo): título e "Quantidade | Nome" para ordenar. Chips, energia, proteções e o DNA de cada linha, em fichas compactas de 170px (arte de 36px, nome, contagem em Condensed; dourada no DNA que já dá um ovo). Só aparece o que a conta tem. A grade rola dentro do bloco quando cresce; no celular são duas colunas.

### Trilha de marcos
Cada marco é uma medalha pintada (bronze, prata, ouro e lendária, subindo pela trilha) sobre o nível e a recompensa, sem aro nem disco atrás. Resgatado leva o ✓ verde no canto; disponível brilha em `gold` pulsando e leva o botão dourado "Resgatar" alinhado ao pé; bloqueado fica cinza. A trilha da conta é um bloco com o título e o nível da conta num chip; a barra azul de XP passa por trás das medalhas e enche até o nível atual, e a trilha rola na horizontal quando falta largura (mínimo de 64px por marco), com folga em cima e embaixo para o brilho não ser cortado. A do Tamer é uma fileira de ladrilhos.

### Tamers
A tela é uma seleção de personagem, em três faixas que cabem na janela do PC sem rolar: a trilha da conta, o palco e a fileira dos oito Tamers. O palco mostra o chão do mapa onde a equipe farma (o primeiro mapa quando está no Hub), escurecido para o pé, com um foco de luz no chão; o Tamer escolhido fica ali em tamanho grande, ao lado do Digimon parceiro. A cada escolha o Tamer dá uma volta inteira pelas oito direções da folha e para na pose parada, um anel dourado se abre aos pés e o parceiro entra de lado. À direita do palco, a ficha: nome grande, nível com a barra e os números de XP, a passiva numa pílula, o nome do parceiro, os marcos do Tamer e, no pé, o botão dourado "Tornar … ativo" ou a faixa "Na equipe agora". As cabines ficam lisas na ordem do mundo (a dupla de cada grupo lado a lado), oito numa linha; o ativo leva o selo "Ativo" e o escolhido tem aro `gold` e anima. No celular a ficha desce para baixo do palco, as cabines ficam quatro por linha, e tocar numa cabine rola até o palco.

### Equipe e ficha
No topo, a equipe em três abas (retrato de 46px sobre a cor da afinidade, nome, barra de HP e nível); a escolhida leva aro e sublinhado `gold`. Vaga vazia é aba tracejada que abre a troca. Editar e Trocar ficam ao lado, com o ícone sobre o rótulo. Embaixo, a ficha.

A ficha segue a ficha de referência do game design (Alpha 1.5) e é a exceção da casa: fala no tom Digital, com fio e rótulos em ciano (`#5fd0ff`), painéis chanfrados e grade fina de fundo. Fora dela nada disso aparece. À esquerda (214px), o retângulo do Digimon, o mesmo da mão, sem medidores e com o retrato grande (até 1,5× a arte); embaixo, HP, XP e Tamanho, cada um com rótulo e número numa linha e a barra sob os dois (o tamanho mostra a faixa que a grade do ovo permitia), e Favorito e Liberar. À direita, o nome em 36px com o estágio numa etiqueta ciano, "● Na equipe" em `gold` e a gema da grade na ponta; depois três painéis. **Classificação**: afinidade, elemento e subespécie numa faixa só, cada um com o emblema de 42px, o rótulo ciano de 10px e o nome em 19px. **Atributos naturais**: HP, VIT, ATK, SKI e DEF em cinco colunas com divisória, rótulo de 11px e número de 24px, sem caixas nem barras. **Golpes**: três linhas de um painel, Básico, Skill e Passiva, cada uma com o ícone pintado do golpe num encaixe escuro de 52px, o tipo em 11px (cinza, `gold` e verde `hp`), o nome em 17px, a descrição e, à direita, o número principal numa etiqueta da cor do tipo ("100% ATK", "250% SKI", "+10%"); o tempo da skill vai numa linha menor e a regra de quando ela dispara fica no tooltip, sem marcas. Seção leva um rótulo ciano com um quadradinho e um fio que se apaga.

Embaixo das duas colunas, a **Linha evolutiva** num painel: as espécies de antes, a atual numa placa ciano, e cada caminho à frente, com chevrons entre elas. A evolução que o jogador pode fazer é o degrau de "Evolução" (o botão); Jogress e as espécies de depois aparecem em silhueta com estágio, parceiro e nível. No pé, o Tamer associado com a passiva dele e, numa espécie de Jogress, os dois pais. No celular tudo vira uma coluna: retângulo ao lado das barras, os painéis e a linha de cima para baixo.

**Trocar e Editar** abrem na janela com "← Voltar à equipe" no topo, e Cancelar e Salvar ao lado da mão; salvo, a janela volta para a equipe. Trocar mostra a mão com três cartinhas (tocar numa tira ela, com um X vermelho no canto) e, embaixo, a coleção em ladrilhos: o escolhido leva aro `gold` e o número da vaga, e o que não cabe (mão cheia ou forma repetida) fica apagado. Embaixo, as equipes salvas, com os rostos dos Digimon em vez dos nomes. Editar mostra as cartinhas na ordem em que as skills saem, um número grande em `gold` sobre cada uma, o nome da skill embaixo e uma seta redonda entre duas para adiantar a de trás. No PC a tela cabe sem rolar; no celular tudo vira uma coluna.

### Coleção
Abre na grade, não na ficha. No topo, os filtros em pílulas de 36px, cada uma com a contagem: estágio (um por vez, dourado quando escolhido) e afinidade (várias, com o emblema de Vaccine, Data, Virus e Free, tingidas pela cor quando ligadas), e o total à direita. Os ladrilhos ficam do mais alto nível para o mais baixo, cada um com o nível num selo da cor da afinidade, os emblemas de afinidade e elemento e a gema da grade no canto, o nome, "● Na equipe" em `gold` e a ★ do favorito. O escolhido ganha aro `gold` e anima. Ao lado (320px), a prévia: o retângulo do Digimon (178px), os três emblemas com os nomes (afinidade, elemento, subespécie), estágio, tamanho, grade e "Na equipe" numa linha, cada evolução com os requisitos em medidores, o favorito e o único botão dourado, "Abrir a ficha". A grade e a prévia rolam dentro do próprio bloco; a ficha inteira abre no lugar da grade, com "← Voltar à coleção" no topo. No celular a prévia desce para baixo da grade e tocar num ladrilho rola até ela.

**Jogress** (embaixo, só com dois Champions ou mais): a fórmula em três quadros de 76px, escolha + escolha → resultado, com "?" enquanto falta escolha ou o par não é receita; ao lado, os Champions em botões (retrato, nome, nível) e o botão dourado "Fundir em …".

### Entrada
A arte com o logo pintado ocupa a tela inteira em `cover`, recortada a 30% da altura: a larga 16:9 (`login-pc.webp`) em telas deitadas, a alta 9:16 (`login-mobile.webp`) da proporção 1:1 para baixo. O logo mora na metade de cima das duas; o título h1 fica só para leitores de tela. Um degradê sobe do `felt-deep` no pé até sumir num terço da altura (quase metade, em pé). A porta, de até 380px, fica no pé e no centro: no PC, no vão entre os dois Tamers; em pé, sobre o rio. Ela leva o cartão (azul-ardósia a 90% com desfoque, filete `gold` em cima, cantos de 18px) com "Entrar com Discord" no azul do próprio Discord (`#5865f2`, 56px), o divisor "ou", "Jogar como convidado" na largura toda e a nota embaixo; o formulário de desenvolvimento (campo e "Entrar no teste" numa linha) só aparece com o login de desenvolvimento ligado. Embaixo do cartão, centrados, o alfa fechado, o projeto de fã, Privacidade e Créditos, que abre um balão sobre o link. O aviso de volta do Discord (placa opaca vinho, aro `danger`, "!" num círculo) flutua no topo da tela, para não empurrar a porta sobre o logo. Celular deitado (até 520px de altura) divide a tela: a arte à esquerda, com o logo inteiro, e a porta numa coluna `felt-deep` de até 360px à direita, com o aviso dentro dela.

### Criação de conta
Uma tela só, em três colunas sob o logo e "Seu começo". À esquerda, os quatro grupos iniciais como cabines com a dupla, o nome e o nível de início, em cabines lisas. No meio, a cena: o primeiro mapa de fundo, o nome do grupo, a dupla e o Tamer escolhido animados, e embaixo os nomes com a pílula da afinidade e o Tamer no centro. À direita, as cabines dos dois Tamers do grupo com a passiva, a nota de que no alfa os oito ficam abertos, a placa de quem entra e o apelido com o único botão dourado, "Começar" ("Começar como convidado" para o convidado). Pelo Discord, a placa é um chip com o nome da conta e "Sair"; o apelido vem sugerido do nome do Discord. Como convidado, é um aviso de aro `gold` com o cadeado pintado, que explica que a conta mora só naquele navegador. Os passos são numerados nos rótulos (1 · Grupo inicial, 2 · Tamer, 3 · Apelido). No celular tudo empilha: grupos em duas colunas, a cena, o Tamer e o apelido.

### Conta
Janela flutuante aberta pelas Opções. Abre com uma faixa de 200px: o Tamer ativo de pé, a 145% da arte, sobre o chão do mapa que a equipe farma, escurecido para a direita, e ao lado o apelido (Condensed 40px), o Tamer com o nível, "Conta nível N · N% para o nível X" em Caption e a barra de XP. Embaixo, quatro placas de poço com ícone pintado e número Numeric (Digimon, ovos guardados, Tamers, mapas abertos) e dois cartões de ícone pintado de 48px: Sessão (Sair) e Privacidade (link para a página). Por último, separada por um aro tracejado `danger` sobre vinho a 5%, a zona de perigo: ícone da lixeira, título em `danger`, a frase do que se perde e o botão de contorno `danger`. No celular as placas e os cartões ficam dois a dois. Ele abre a confirmação no lugar, num bloco de aro `danger` que diz quantos Digimon e ovos saem, e só libera "Excluir para sempre" (cheio em `danger`) quando o apelido digitado confere.

### Créditos
Janela flutuante aberta pelas Opções, centrada: o logo (até 300px), uma frase em `ink-dim`, três cartões de poço com ícone pintado de 52px, título Condensed 20px e o texto (projeto de fã, direitos, quem fez) e, embaixo, os Tamers iniciais com os parceiros, animados, de pé no chão da Floresta. No celular os cartões empilham.

### Admin
Janela flutuante, só em desenvolvimento. Cinco abas, cada uma mostrando primeiro o que a conta tem: **Farm e chefes** (um cartão por mapa com o chão dele, os chefes de pé, "Sua equipe está aqui" em selo `gold` e "Chamar agora" como a ação dourada; embaixo, o relógio do chefe em chips (10 s a 3 min) adianta a barra do mapa para o chefe chegar pelo caminho normal; ausência simulada em chips e a cota offline numa barra `energy`), **Digimon** (a coleção em ladrilhos com a afinidade no aro de cima e a gema da grade; o escolhido abre ao lado, ou embaixo no celular, com nível e tamanho em range e chips de atalho; "Adicionar" troca a grade pela busca de espécies), **Ovos** (incubadora e guardados no topo, as linhas como ovos pintados, grade e quantidade em caixas), **Itens e DNA** e **Conta** (ladrilhos com ícone pintado e contador). Nas duas últimas a mudança não vale na hora: o ladrilho mudado ganha aro `gold` e uma barra presa ao pé ("1 mudança: Poção suprema 0 → 3", Desfazer e Salvar dourado) manda tudo de uma vez. Ação que acontece no campo (chamar chefe, voltar da ausência, chocar agora) fecha a janela e avisa no campo; o resto avisa numa linha dentro da janela.

### Privacidade
Página própria em `/privacidade`, aberta sem sessão: o logo e "Voltar ao jogo" no topo, título Display, a frase de abertura e, em até 760px, a tabela do que guardamos (dado, para quê, até quando) num painel de aro `rim`, seguida de cookies, compartilhamento e direitos.

### Janela flutuante
Fundo `screen`, aro branco a 18% em volta, cantos de 18px, sombra funda e o bico de 18px na borda esquerda. Cabeçalho com ícone pintado, título Headline e botão de fechar de 40px; o miolo rola.

### Carimbo
O resultado de um relatório é carimbado na mesa: Display em caixa alta dentro de uma borda de 4px da cor do texto, cantos de 10px, inclinado em −6°, entrando de 160% de escala em 220ms. Vitória em `gold`, derrota em `hp-low`, impasse em `ink-dim`. Fica até o jogador seguir. Vale para o relatório da Hunt e o desfecho do ovo; o resultado de uma batalha sobre o campo é o Letreiro.

### Letreiro
O resultado de uma batalha, escrito como o logo do jogo (escolhido no mock de 2026-12-15, no lugar do carimbo amarelo): a palavra em Saira 900 itálica, caixa alta, com a face em degradê de cima para baixo, um contorno escuro que desce 6 unidades sob as letras, um fio claro em volta de tudo e um brilho fino no topo. É um desenho SVG (`OutcomeWord`) que cresce inteiro com o tamanho da palavra; o texto de verdade fica ao lado, só para leitor de tela. Entra como o carimbo, de 160% em 220ms, inclinado em −5°.

- **Vitória** ("Vitória!"): face `#fff7a8` → `#ffc81e` → `#ff7a12`, contorno `#061a4d`, fio `#59d0ff`.
- **Derrota:** face de aço, branco → `#c9d3e0` → `#6f819b`, contorno `#2a0812`, fio `hp-low`.
- **Impasse:** face `ink` → `ink-dim` → `grade-d`, contorno `felt-deep`, fio `free`.

O amarelo do letreiro é o da vitória e só dela; não é o `gold` de ação e não vai para botão nem selo.

### Placa do Digimon
Sobre cada lutador, no canvas (`plates.ts`), em pixels de rótulo que encolhem com o campo estreito: o nome em Condensed 700 de 14px, branco com contorno `#0b1118`; no inimigo, o nível antes dele em 11px `gold-hi`. Embaixo, a barra de 72 × 9px: poço `canvas-track` com aro branco a 22%, a vida em `hp` (aliado), `gold` (inimigo) ou `hp-low` (abaixo de 30%), o que acabou de sair ainda em creme por um instante, brilho fino no topo e três marcas escuras nos quartos. O escudo deita listrado em azul claro (`#6db8ff` e `#bfe3ff`) depois da vida que ele guarda, e o aro da barra fica azul enquanto ele dura.

**Efeitos:** embaixo da barra, um ícone de 18px por efeito em curso, até cinco, com 2px entre eles. A moldura de 1,5px diz o lado: **azul** `#4aa3ff` ajuda quem carrega (aumento de atributo, escudo, cura contínua, Berserk), **vermelho** `hp-low` atrapalha (redução, atordoado, dano contínuo, sangramento, provocado) e **branco** `ink` é imunidade. Dentro, o desenho de 13px diz o quê (`statusArt` em `packages/content`, numa fileira só em `/icons/status.webp`); uma seta no canto de cima diz se o atributo sobe ou desce; o pé de 2px, da cor da moldura, encolhe com o tempo que falta. O mesmo efeito aplicado de novo aparece uma vez, no tempo do que acaba por último. Quem recebe algum efeito na batalha tem a placa 21px mais alta do começo ao fim, para o nome não pular quando o ícone entra.

**Vizinhos:** quando o cabeçalho de um chefe ou de uma Hunt empurra as placas de uma fileira para a mesma altura e um nome passaria por cima do vizinho, a placa de baixo desce até ficar livre (`plateDrops`), e fica lá a batalha inteira, mesmo depois que o vizinho cai.

### Batalha de farm
A luta acontece sobre o mapa pintado do bioma, na escala da arte: 1,00× num palco de PC, 0,75× no celular, o mapa e os Digimon sempre juntos. Os inimigos ficam em cima à esquerda, de frente; a equipe embaixo à direita, de costas. Numa parada nenhum objeto em pé cobre um lutador; andando, a equipe passa por trás de árvores e pedras. Uma evolução lê maior que o Rookie dela, sem exagero (no máximo 20% fora da arte).

A troca de trecho não tem véu nem clarão: a equipe segue andando por 1,7 s e o trecho novo se dissolve por cima do antigo. O que dá vida é discreto e some com movimento reduzido: o que voa no ar de cada mapa (folhas, névoa, neve, poeira de luz), a sombra de nuvem no chão, a poeira dos passos, o tremor curto e a poeira de cada golpe, o "!" sobre o inimigo da frente quando a equipe chega, e o espólio (moedas e DNA de 22px que saltam de onde os inimigos caíram e voam até os contadores do cabeçalho em 0,76 s; o contador só soma o que cada ícone leva quando ele pousa, com um pulso curto).

**Engrenagem do palco:** botão redondo de 40px no canto inferior esquerdo do campo, o único canto sem lutador, com fundo escuro a 42% e a engrenagem pintada de 26px; gira 60° aberto. Abre para cima um painel do mesmo material das espiadas do cabeçalho, com dois interruptores verdes, "Impacto" e "Ambiente", cada um com uma linha do que desliga. Some durante o show do chefe.

### Batalha de chefe
Três momentos sobre o campo, todos em HTML por cima do canvas e no relógio do servidor.

**Corte VS** (2,25 s, antes do primeiro golpe): duas faixas inclinadas em 9% entram pelos lados e batem no meio. Em cima, a do chefe, vinho com fio `ember` (#f0883e), vinda da esquerda; embaixo, a da equipe, azul-ardósia com fio `gold`, vinda da direita, como ficam no campo. Cada faixa traz os Digimon de corpo inteiro, tão grandes quanto ela deixa (pixels nítidos, a borda leva os pés), e o texto do lado oposto: "Chefe · mapa" com nomes e nível, ou o apelido com os nomes e o Tamer. O "VS" em Display inclinado cai com um clarão e um tranco; as faixas saem para cima e para baixo. O campo fica escuro (brilho a 36%) e sem lutadores até elas abrirem. Uma Hunt só tem o corte na primeira batalha.

**Placas de energia** (durante a luta, logo abaixo do cabeçalho do campo): uma por lado, correndo para o meio; a do chefe em `ember`, a da equipe em `gold`. Cada uma tem a barra de 10 gomos de 18px, o número em Condensed 800 e os Digimon na ordem das skills, em quadradinhos de 34px com aro da afinidade. Cada básico manda uma faísca de quem bateu até a ponta da barra, e o ganho acende branco antes de assentar. Cheia, a barra estoura em branco e esvazia; quem está usando a skill cresce e ganha aro, os outros apagam, e o nome da skill aparece numa etiqueta sobre o lutador. No celular a ordem desce para baixo da barra só durante a sequência, mostra só quem está usando e diz o nome da skill na própria placa.

**Desfecho** (só no chefe de farm, 1 s depois do último golpe, por 3 s): volta sozinha a faixa de quem venceu, com um fio claro de 3px ao longo das duas bordas inclinadas, e o Letreiro cai nela, na inclinação da faixa, sob uma chapa pequena e enviesada que diz o que houve ("Chefe derrotado", "A equipe caiu"). Na vitória a faixa é o azul da equipe (`#1f5bb8` → `#0a1d4a`, fio `#59d0ff`), raios azul-claros giram devagar, a palavra solta bits quadrados em ciano, branco e amarelo, a equipe pula no campo e os ganhos do chefe contam em pílulas com aro `gold-deep`. Na derrota a faixa é vinho (`#7a1730` → `#2a0812`, fio `#ff8a5c`), o campo perde a cor sob a vinheta vinho, o chefe cresce de leve na faixa e o Campo parado entra em seguida sem repetir a entrada da palavra. Na Hunt o resultado de cada batalha é só o Letreiro.

Com movimento reduzido nada desliza nem pisca: as faixas e o Letreiro aparecem e somem, sem faíscas, pulos ou bits.

### Campo parado
Com o farm parado, o campo mostra o próprio mapa escurecido (brilho a 62%) sob uma vinheta, a equipe de pé e curada em retratos de 72px, a frase do estado e dois botões: "Voltar a farmar" (primário, volta ao mesmo mapa num clique) e "Escolher outro mapa". Depois de uma derrota vista nesta sessão, o mapa perde a cor (saturação a 30%), a vinheta puxa para o vinho e o Letreiro "Derrota" entra por cima. Com um painel aberto, só o Letreiro e os botões ficam. No celular o cabeçalho empilha sobre o campo: o conteúdo começa 118px abaixo e, depois de uma derrota, o Letreiro fica no lugar dos retratos.

### Aviso no campo
O que uma janela fechada acabou de fazer no campo vira uma placa no pé do campo, centrada: fundo quase preto a 92%, aro `gold-deep`, sombra funda, cantos de 12px, texto de 14px. Sobe, fica 3,5s e some; com movimento reduzido ela só aparece e sai.

### Evolução
Cada evolução é um degrau: o destino num quadro escuro de 72px, com o chão aceso na cor da afinidade dele, "Evoluir para …" em Title de 17px e um medidor por requisito (o nível e o ícone do chip, cada um com a trilha enchendo em `xp` e "tem/precisa" em Condensed; verde quando cumprido). Até cumprir tudo, o destino espera em silhueta com um fio de luz da afinidade; pronto, ele aparece em cor e anima, e o degrau ganha aro `gold`. Na linha evolutiva da ficha o degrau inteiro é o botão; na prévia da coleção ele é só leitura, com o nome numa linha.

### Ícones
Duas famílias, por papel. **Ícones pintados** (`/icons/*.webp`, de `assets/icones` pelo `pnpm assets`, 96px de origem, `iconArt` em `packages/content`) para menu, recursos, ganhos, ações da mão, incubadora e cabeçalho de painel, sempre decorativos e com sombra suave. Os **ícones de efeito** das placas da batalha saem da mesma arte, numa fileira só (`/icons/status.webp`, células de 26px, `statusArt`). **Ícones de linha** do pixelarticons (voltar, fechar, entrar, sair, menos, mais), em máscara na cor do texto e 20px, só para utilidades. **Emblemas** (`/emblems/<tipo>-<id>.webp`, 96px, `emblemArt`): afinidade, elemento e subespécie, do kit da ficha do game design. **Ícones de golpe** (`/moves/<elemento>-<tipo>.webp`, 64px, `moveArt`): o básico e a skill na arte do elemento da espécie (um alvo, todos os inimigos ou especial); a passiva usa o glifo `trait`.

## Do's and Don'ts

### Do:
- **Do** manter a mesa em `100dvh` sem rolagem; só o miolo da janela flutuante rola.
- **Do** abrir todo menu na janela flutuante sobre o centro, do mesmo tamanho para toda tela, com o bico no botão de origem.
- **Do** emoldurar todo Digimon mostrado como objeto (mão, coleção, ficha) na cor da afinidade: vaccine, data, virus, free.
- **Do** reservar o dourado para ação principal, ganho novo, selo e a marca do escolhido; um botão dourado por painel ou por linha.
- **Do** usar Saira Condensed com algarismos tabulares para todo número, e Saira só para frases.
- **Do** dar sombra difusa só ao que está pousado sobre a mesa ou erguido dela; painéis ficam planos.
- **Do** marcar espaço vago com borda tracejada de 2px em `rim-strong`.
- **Do** mostrar a coisa em vez de rotulá-la: o saque como o próprio frasco, o requisito como medidor, a identidade como linha tipográfica. Pílula fica para filtro e escolha.
- **Do** usar ícone pintado para menu, recurso e ação, e ícone de linha do pixelarticons só para voltar, fechar, entrar e sair.
- **Do** zerar transições e animações sob `prefers-reduced-motion`.

### Don't:
- **Don't** escrever "carta", "card" ou "stats" em texto de interface: os retângulos mostram Digimon, e os números são "Atributos".
- **Don't** trazer de volta nada do Digivice fora da ficha do Digimon: ciano, magenta, brilho neon, moldura chanfrada, grade de fundo, fonte pixel. Na ficha valem só o fio ciano, o chanfro e a grade fina; magenta, neon e fonte pixel não entram nem lá.
- **Don't** abrir menu como página nova ou modal que esconde o campo.
- **Don't** pintar botão secundário de dourado nem encher de dourado a superfície de algo escolhido.
- **Don't** usar as cores de afinidade fora dos retângulos de Digimon, das abas da equipe, do tamanho e do filtro de afinidade.
- **Don't** projetar sombra dura, sem desfoque ou colorida, nem sombra sob painel ou linha de lista.
- **Don't** usar emoji ou caractere Unicode como ícone.
