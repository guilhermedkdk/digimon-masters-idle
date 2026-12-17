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
As quatro afinidades, tiradas das molduras pintadas (`apps/web/public/frames/`) e escurecidas até o texto branco ler sobre elas. Pintam o selo de nível, o tom do fundo do retrato (misturado a 24% com branco), a moldura e o campo do ladrilho, o palco da ficha e da prévia, a faixa e o marcador do tamanho, o losango da ficha e o filtro de atributo ligado, e nada mais na interface.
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
- **Numeric** (Condensed 800, 24px, 1.05, tabular): apelido do jogador (19px na placa); 20px nos bits da placa, 17px no ganho da sessão, 22px na quantidade de item; no retângulo, o tamanho acompanha a largura dele (unidades de container).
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

**Janela flutuante:** abrir um menu abre uma janela sobre a área do centro (campo e leque), sempre do mesmo tamanho, que entra deslizando 14px da esquerda em 200ms. Na borda esquerda, um bico aponta para o botão do menu de onde ela veio (sem bico quando vem de outro lugar, como Créditos). O campo não encolhe e a batalha segue por baixo. Fecha no X, no mesmo botão do menu ou com Esc; não há janela dentro da janela (a equipe se edita no lugar, ver "Equipe e ficha").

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
- **Sombra no campo** (no canvas): a sombra do artista de cada Digimon, preta a 60%, caída para trás do corpo, e uma elipse preta difusa a 50% sob os pés. O Tamer, sem sombra na arte, projeta a própria silhueta deitada a 50%.
- **Marcas de traço sem sombra:** sublinhado da aba (`inset 0 -3px 0 gold`) e anel de linha nova (`inset 0 0 0 1px rgb(242 194 48 / 0.6)`).

### Named Rules
**The Resting Object Rule.** Só projeta sombra o que está pousado sobre a mesa ou erguido dela. Poço não tem sombra; nenhuma sombra é dura, deslocada sem desfoque ou colorida.

## Shapes

Cantos generosos e macios em toda parte, crescendo com o tamanho: 4px nas barras, 5 a 6px em selos e checkbox, 10px em botão pequeno, campo e link do topo, 12px em botão e linha de lista, 14px no espaço vago do leque e nos objetos da criação de conta, 16px em painel, campo e botão do menu, 22px nos cantos de cima do painel que sobe (18px no celular), e pílula para chips e recursos. Bordas são de 1px; os retângulos de Digimon da mão e da ficha não têm borda de CSS, a moldura é a imagem pintada da afinidade; os ladrilhos de Digimon levam moldura chanfrada de 3px na cor da afinidade (ver "Ladrilho do Digimon"). Espaço vago é desenhado com borda tracejada de 2px em `rim-strong`, no leque e na incubadora. Os retângulos do leque ficam retos; só o carimbo de resultado é inclinado, em −6°.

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

### Ladrilho do Digimon
O Digimon que o jogador tem, desenhado do mesmo jeito onde quer que seja listado: coleção, caixa de troca e trilho da equipe (`DigimonTile`). É o irmão pequeno do retângulo da mão. Uma **moldura** de 3px na cor da afinidade, em degradê de luz (clara em cima à esquerda, funda embaixo à direita), com dois cantos chanfrados de 12px e os outros dois de 3px, como as molduras pintadas; projeta sombra de objeto pousado (`drop-shadow(0 5px 6px)` a 32%). Dentro, o **campo**: a afinidade do claro ao fundo em 160°, dois reflexos de vidro em diagonal no alto, uma sombra no pé e o emblema do elemento grande e apagado (30%, na matiz do campo) saindo pelo canto de baixo. Sobre o campo, o Digimon **de perto** (`Closeup`): o desenho enche a largura ou sai pelo pé, até 1,25× a arte e 38% mais alto que o campo, com a cabeça sempre dentro; um contorno claro de 1px (`ink`) o recorta mesmo quando ele é da cor do campo. No canto de cima à esquerda, o selo de nível; à direita, em coluna, os emblemas de afinidade e elemento (22px) e o brasão da grade; a ★ do favorito sob o selo. No pé, a placa escura de 30px com o nome em Condensed 800: 15px, encolhendo pelo comprimento do nome e pela largura do ladrilho até caber inteiro (piso de 8,5px), nunca cortado com reticências. Com o ponteiro o ladrilho clareia 12% e o Digimon anima; **não levanta**. Escolhido: a moldura vira `gold`. Indisponível: cinza, com o motivo numa etiqueta escura sobre o retrato. Caído: retrato cinza a 60%. No celular o nome parte de 13px.

**Selo de nível** (`LevelSeal`): "Nv. 22" em Condensed 800 de 12px, numa etiqueta de cantos de 6px na cor da afinidade escurecida (78% sobre quase preto) com um fio branco interno a 28%, para ler no papel e no próprio campo da afinidade. É o mesmo na mão, na ficha, no ladrilho, na escolha da Jogress e na equipe da Hunt; na mão ele cresce com a largura do retângulo.

### Barras
Trilho de 8px com cantos de 4px (branco a 10%, ou trilho de papel sobre `stock`); o preenchimento cresce da esquerda em 240ms. O tom diz o que é: HP (`hp`, `hp-low` abaixo de 30%), XP (`xp`), energia e progresso (`energy`). No canvas, o HP flutua sobre cada Digimon numa placa própria (ver Placa do Digimon); a energia do chefe não é do canvas: fica nas placas do show (ver Batalha de chefe).

### Recursos e ganhos
Os bits são o único contador à vista: uma linha da placa do jogador, com a moeda pintada de 30px e o valor Numeric de 20px; cada aumento sobe como "+N" em `gold-hi` e some em 1,8s. Poções e proteções ficam só na Mochila (Itens). O ganho da sessão é uma pílula no cabeçalho do campo, ao lado de "Farmando": fundo escuro a 60%, ícone de 26px, total em `gold` Condensed 17px e o subtítulo na mesma linha; com ganho não visto, o aro fica dourado. Clicar abre o registro do farm.

### Placa do jogador
O retrato da conta (o Tamer ativo de pé, enquanto o jogador não escolhe outro Tamer ou um Digimon da coleção, que entra em busto) fica animado num medalhão redondo de 84px com o chão do mapa que a equipe farma por trás, escurecido nas bordas. O medalhão é um botão: abre a escolha do retrato na tela da conta, uma grade de medalhões de 72px em que o escolhido leva aro `gold`. Em volta do medalhão, um anel de 4px em `xp` enche com a experiência da conta, e embaixo dele um selo em pílula dourada (degradê `gold-hi` → `gold`, texto `ink-on-gold`) carimba o nível ("Nv 100"). Ao lado, o apelido (Condensed 21px), o Tamer com o nível dele e "N% para o nível X", os dois em Caption `ink-dim`; a passiva não se repete aqui, mora na tela de Tamers. Fecha com os bits num encaixe rebaixado (preto a 28%): moeda, valor e o rótulo "Bits" à direita; o valor sobe contando até o novo total, como os ganhos no topo do campo, sem número flutuando. A engrenagem é só o ícone pintado (30px, com sombra), sem fundo nem aro, no canto de cima; cresce no hover e gira 60° aberta; o menu dela abre sobre a placa, em `felt-deep` com sombra funda, e cada porta tem o ícone pintado (40px), o nome em Condensed 17px e uma linha em Caption do que faz. Sair fica por último, separado por um filete, em `danger`. No celular o medalhão cai para 46px, sem a frase do Tamer e do XP.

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
À esquerda da ficha, a equipe num **trilho** de 160px, centrado na altura da ficha, **na ordem das skills**: cada Digimon no seu ladrilho (ver "Ladrilho do Digimon") de 132 × 168px, sem as marcas e com a vez num **numeral vazado** de 78px (contorno `ink` de 2,5px, miolo escuro a 28%) sobre o canto de baixo do retrato. O trilho não mostra a vida: ela está na ficha e na mão. O escolhido leva a moldura `gold`. Em cima de cada ladrilho, a **alça**: uma aba de 54 × 14px com o risco de puxar de uma gaveta, que diz que ele se arrasta; com o ponteiro no ladrilho, o aro e o risco dela acendem em `gold` e o cursor vira a mão. Não há dica em tooltip. A equipe se edita ali mesmo, sem outra tela: **arrastar** um Digimon pelo trilho muda a vez dele (o arrastado ganha moldura `gold`, sombra funda e 2° de inclinação, os outros abrem espaço quando a borda dele passa do meio deles, os numerais já mostram a ordem nova, e ela é gravada uma vez, ao soltar); pelo teclado, a alça é o botão (Espaço pega, setas movem, Espaço solta, Esc desiste). A ordem de campo não aparece aqui: fica no leque. Ao lado de cada ladrilho, apontando para a ficha, a **aba de troca** (28 × 62px, com o ícone pintado de troca): abre a caixa para aquele Digimon e fica em `gold` enquanto ela está aberta. O trilho não tem botões próprios: trocar mora na aba e na caixa. Vaga vazia é botão tracejado do tamanho do ladrilho, que acende em `gold` com o ponteiro. Com menos de 754px de miolo na janela (`@container team`) o trilho afina para 136px, com ladrilho de 112px, para a ficha manter a coluna lateral. No celular o trilho deita: os três lado a lado, a alça em cima e a aba de troca embaixo de cada um, o arrastar na horizontal (deslizar na vertical continua rolando).

**A caixa ao lado.** A aba de troca e a vaga vazia abrem uma caixa que nasce da borda do trilho, medida na tela, e cobre o lado esquerdo da ficha (606px de largura e a altura dos Digimon que mostra, até a da janela; no material dos menus da mesa, opaca, sem escurecer o resto); não é modal: o trilho continua vivo, a aba de outro Digimon leva a caixa para ele e a mesma aba a fecha. Fecha também no X, com Esc (que não fecha a janela), clicando fora dela ou ao escolher. No topo, "Trocar Agumon" e, ao lado do nome, **Tirar da equipe** em contorno `danger` (nunca o último). Embaixo de um fio, **só os Digimon**: os ladrilhos por nível, os mesmos da coleção, sem abas, filtros, contagem nem dica. Quem repetiria forma fica cinza com "Forma repetida" sobre o retrato. **Um clique troca**: grava na hora, fecha a caixa e abre a ficha de quem entrou; quem entra herda a vaga e a vez de quem saiu, e numa vaga vazia entra por último. No celular a caixa sobe do pé da janela.

A ficha segue a ficha de referência do game design (Alpha 1.5) e é a exceção da casa: fala no tom Digital, com fio e rótulos em ciano (`#5fd0ff`), painéis chanfrados e grade fina de fundo. Fora dela nada disso aparece. **Ela não rola no PC**: de 1440 × 900 para cima (e em 1536 × 864), e com a janela do navegador estreitada até 1100px numa tela de 1080, cabe inteira na janela, na Equipe e aberta pela Coleção, para as 64 formas, com evolução pronta ou não; o que entrar nela tem de caber nessa conta. À esquerda (214px), o retângulo do Digimon, o mesmo da mão, sem medidores e com o retrato grande (até 1,5× a arte); embaixo, HP e XP, cada um com rótulo e número numa linha e a barra sob os dois, o bloco **Qualidade** e o **Perfil**: o losango dos atributos, quadrado (os quatro eixos do mesmo tamanho; achatado, parecia reduzido) e da largura da coluna (VIT em cima, ATK à direita, DEF embaixo, SKI à esquerda), cada eixo cheio na maior fatia daquele atributo no jogo, com anéis e eixos no ciano da ficha, a forma da espécie preenchida na cor da afinidade com pontos brancos nos vértices, e só os nomes nas pontas (os números estão nos Atributos naturais). Na coluna larga (ficha de 760px ou mais) numa janela baixa (até 917px de altura) ele fica em 144px, senão a ficha rola. Quando a ficha deita a coluna da esquerda no topo (de 400 a 579px), o losango sai, porque não cabe sem rolar; no celular volta, embaixo de tudo. À direita, o nome em 36px (sem etiqueta de estágio nem de equipe: o estágio está na linha evolutiva e a equipe, no trilho) com a estrela do favorito na ponta, um botão quadrado de 36px que acende em `gold`; depois quatro blocos. **Classificação**: afinidade, elemento e subespécie numa faixa só, cada um com o emblema de 42px, o rótulo ciano de 10px e o nome em 19px. **Atributos naturais**: HP, VIT, ATK, SKI e DEF em cinco colunas com divisória, rótulo de 11px e número de 24px, sem caixas nem barras. **Golpes**: três linhas de um painel, Básico, Skill e Passiva, cada uma com o ícone pintado do golpe num encaixe escuro de 52px, o tipo em 11px (cinza, `gold` e verde `hp`), o nome em 17px, a descrição e, à direita, o número principal numa etiqueta da cor do tipo ("100% ATK", "250% SKI", "+10%"); o tempo da skill vai numa linha menor e a regra de quando ela dispara fica no tooltip, sem marcas. **Linha evolutiva** (ver Evolução). Seção leva um rótulo ciano com um quadradinho e um fio que se apaga. A ficha não mostra a reserva de XP nem oferece Liberar.

**Qualidade** junta o que o ovo deixou (grade, aprimoramento e tamanho) e substitui, na ficha, a gema hexagonal: a letra da grade num brasão chanfrado de 46px na cor dela (S, SS e SSS em `gold` com letra escura), "Grade B" por extenso ao lado, o aprimoramento em dez marcas (as ganhas em `gold`) com "+3", e o Tamanho com 80% e 180% nas pontas da trilha, a faixa que a grade permitia na cor dela e um marcador branco. Sem régua das outras grades: só a dele. O mesmo brasão, em 22px, é a grade do Digimon no ladrilho e na prévia da coleção. A gema hexagonal fica só nos ovos e na incubadora.

**A largura da própria ficha decide o desenho**, não a tela (`@container`), igual na Equipe, na Coleção e no celular, porque ela não pode crescer em altura. Com 760px ou mais, a coluna da esquerda tem 214px. De 580 a 759px ela encolhe para 160px (o retrato junto) e a do meio fica com o resto. Abaixo de 580px a coluna some: o retrato (96px), HP e XP e a Qualidade deitam numa faixa em cima, e os blocos vêm embaixo na largura toda. Abaixo de 400px (o celular) a faixa dobra em duas, o retrato ao lado das barras e da Qualidade, e rola. Dentro da coluna do meio, a faixa da classificação dá a cada célula só o que o nome dela pede entre 400 e 639px e, abaixo de 400px, empilha emblema, rótulo e nome; no mesmo limite, o número do golpe desce para baixo do texto.

### Coleção
Abre na grade, não na ficha. No topo, os filtros em pílulas de 36px, cada uma com a contagem: estágio (um por vez, dourado quando escolhido) e afinidade (várias, com o emblema de Vaccine, Data, Virus e Free, tingidas pela cor quando ligadas), e o total à direita. Os ladrilhos (ver "Ladrilho do Digimon") ficam do mais alto nível para o mais baixo, em colunas de 126px ou mais e 162px de altura; não dizem quem está na equipe. O escolhido ganha moldura `gold` e anima. Ao lado (320px), a prévia: o retângulo do Digimon (178px), os três emblemas com os nomes (afinidade, elemento, subespécie), estágio, tamanho, o brasão da grade com o aprimoramento e "Na equipe" numa linha, cada evolução com os requisitos em medidores, o favorito e o único botão dourado, "Abrir a ficha". A grade e a prévia rolam dentro do próprio bloco; a ficha inteira abre no lugar da grade, com "← Voltar à coleção" no topo. No celular a prévia desce para baixo da grade e tocar num ladrilho rola até ela.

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
A luta acontece sobre o mapa pintado do bioma, na escala da arte: 1,00× num palco de PC, 0,75× no celular, o mapa e os Digimon sempre juntos. Os inimigos ficam em cima à esquerda, de frente; a equipe embaixo à direita, de costas. Numa parada nenhum objeto em pé cobre um lutador; andando, a equipe passa por trás de árvores e pedras. Uma evolução lê maior que o Rookie dela, sem exagero (no máximo 20% fora da arte). A luta fica no meio da área livre, entre a linha do cabeçalho e a borda de baixo, e nunca tão baixa que as placas de energia de um chefe cubram os pés da equipe; a posição é a mesma no farm, no chefe e na Hunt.

A troca de trecho não tem véu nem clarão: a equipe segue andando por 1,7 s e o trecho novo se dissolve por cima do antigo. O que dá vida é discreto e some com movimento reduzido: o que voa no ar de cada mapa (folhas, névoa, neve, poeira de luz), a sombra de nuvem no chão, a poeira dos passos, o tremor curto e a poeira de cada golpe, o "!" sobre cada inimigo quando a equipe chega, sempre à mesma distância do nome, e o espólio (moedas e DNA de 22px que saltam de onde os inimigos caíram e voam até os contadores do cabeçalho em 0,76 s; o contador só soma o que cada ícone leva quando ele pousa, com um pulso curto).

**Cabeçalho do campo:** uma linha só, no PC e no celular, sem pílula: o nome do mapa (o primeiro a encolher, com reticências, quando falta espaço) e figuras limpas separadas por fios brancos a 28%, em Condensed 800 de 19px (15px no celular) com sombra de texto. São os bits e o DNA que o farm rendeu no mapa, o relógio do chefe ("Chefe em 9 min 18 s"; no celular só "9:18" ao lado do ícone) e, quando há o que fazer, o aviso: um "!" em `gold-hi` de 26px, parado, com um brilho dourado que respira atrás dele (fraco, só opacidade e escala, em 2,4s). Cada figura abre uma espiada: com o mouse, só enquanto ele pousa (o cursor vira mãozinha, mas o clique não fixa nada); no toque, ao tocar, até o próximo toque fora. A espiada do aviso abre centrada sob o "!", com o bico apontando para ele. No aviso a espiada diz o que há ("Você tem DNA e bits para um ovo de Palmon") e o clique do mouse leva direto à tela; no toque ela traz o botão "Ir". Na Hunt o cabeçalho leva o progresso, os ganhos (só ícone e número), os tickets e "Desistir"; no celular o progresso vira "3/10".

**Engrenagem do palco:** fecha a linha do cabeçalho, no canto superior direito do campo, como a da placa do jogador: só o ícone pintado (30px; 24px no celular), com sombra, sem fundo nem aro; cresce no hover e gira 60° aberta. Abre para baixo um painel do mesmo material das espiadas do cabeçalho, com dois interruptores verdes, "Impacto" e "Ambiente", cada um com uma linha do que desliga. Some durante o show do chefe.

### Batalha de chefe
Três momentos sobre o campo, todos em HTML por cima do canvas e no relógio do servidor.

**Corte VS** (2,25 s, antes do primeiro golpe): duas faixas inclinadas em 9%, uma sobre a outra, divididas por um fio dourado. Em cima, a do chefe, vinho com fio `ember` (#f0883e); embaixo, a da equipe, azul-ardósia com fio `gold`, como ficam no campo. Cada faixa traz os Digimon de corpo inteiro, na proporção que têm no campo (o maior continua o maior), numa escala só por faixa: a maior que cabe na largura e na altura dela, sem passar de 1,5× a da outra faixa. Os desenhos ficam de pé na borda de baixo da faixa (pixels nítidos), o líder na ponta de fora, a 3,4% da largura da borda e a 1,2% um do outro, medidos pelo desenho e não pelo quadro. O texto vai do lado oposto, sem nível: "Chefe · mapa" com os nomes, ou o apelido com os nomes e o rosto e o nome do Tamer. O "VS" em Display inclinado cai com um clarão e um tranco. Nada atravessa o palco: o fio dourado é riscado da esquerda para a direita em 110 ms, as faixas abrem a partir dele (170 ms) com os Digimon em silhueta branca, e o "VS" cai, os Digimon ganham cor, o clarão e o tranco vêm no mesmo quadro, aos 250 ms. Daí até a saída só os Digimon respiram e os riscos correm; nada desliza. Na saída as faixas fecham de volta no fio (140 ms) e o fio se recolhe para a direita. O campo fica escuro (brilho a 36%) e sem lutadores até elas abrirem. Uma Hunt só tem o corte na primeira batalha.

**Placas de energia** (durante a luta, na borda de baixo do campo, no PC e no celular, na faixa que a luta deixa livre): uma por lado, correndo para o meio; a do chefe em `ember`, a da equipe em `gold`. Cada uma tem a barra de 10 gomos de 18px, o número em Condensed 800 e os Digimon na ordem das skills, em quadradinhos de 34px com aro da afinidade. Cada básico manda uma faísca de quem bateu até a ponta da barra, e o ganho acende branco antes de assentar. Cheia, a barra estoura em branco e esvazia; quem está usando a skill cresce e ganha aro, os outros apagam, e o nome da skill aparece numa etiqueta sobre o lutador. No celular a ordem sobe por cima da barra só durante a sequência, mostra só quem está usando e diz o nome da skill na própria placa.

**Desfecho** (só no chefe de farm, 1 s depois do último golpe, por 3 s): uma faixa só cruza o palco no terço de cima (de 13% a 45% da altura), com um fio claro de 3px ao longo das duas bordas inclinadas, e o Letreiro cai no centro dela, na inclinação da faixa, sob uma chapa pequena e enviesada que diz o que houve ("Chefe derrotado", "A equipe caiu"). Ela entra como o corte: um risco ao longo do meio, vindo do lado da equipe na vitória e do lado do chefe na derrota (90 ms), que abre na faixa inteira (240 ms no total); o Letreiro cai aos 280 ms, com o tranco, e os bits só aparecem quando ele cai. Sai fechando de volta no risco (170 ms), com o Letreiro e a chapa sumindo em 100 ms. A faixa não leva Digimon: quem venceu continua à vista no campo, logo abaixo dela. Na vitória a faixa é o azul da equipe (`#1f5bb8` → `#0a1d4a`, fio `#59d0ff`), raios azul-claros giram devagar, a palavra solta bits quadrados em ciano, branco e amarelo, a equipe e o Tamer pulam no campo e os ganhos do chefe contam numa chapa única no pé do palco, onde ficavam as placas de energia: enviesada como a do aviso, azul-noite com fio `#59d0ff` em cima, cada ganho com o ícone pintado de 34px, o número em Condensed 24px `gold-hi` e o nome em 11px caixa alta `ink-dim`, separados por filetes inclinados. No celular cada ganho empilha (ícone e número, nome embaixo) e a chapa quebra em duas linhas quando são muitos. Na derrota a faixa é vinho (`#7a1730` → `#2a0812`, fio `#ff8a5c`), o campo perde a cor sob a vinheta vinho, a frase da volta ao Hub vem na mesma chapa, em vinho, e o Campo parado entra em seguida sem repetir a entrada da palavra. Na Hunt o resultado de cada batalha é só o Letreiro.

Com movimento reduzido nada desliza nem pisca: as faixas e o Letreiro aparecem e somem, sem faíscas, pulos ou bits.

### Campo parado
Com o farm parado, o campo mostra o próprio mapa escurecido (brilho a 62%) sob uma vinheta, a equipe de pé e curada em retratos de 72px, a frase do estado e dois botões: "Voltar a farmar" (primário, volta ao mesmo mapa num clique) e "Escolher outro mapa". Depois de uma derrota vista nesta sessão, o mapa perde a cor (saturação a 30%), a vinheta puxa para o vinho e o Letreiro "Derrota" entra por cima. Com um painel aberto, só o Letreiro e os botões ficam. No celular o cabeçalho empilha sobre o campo: o conteúdo começa 118px abaixo e, depois de uma derrota, o Letreiro fica no lugar dos retratos.

### Aviso no campo
O que uma janela fechada acabou de fazer no campo vira uma placa no pé do campo, centrada: fundo quase preto a 92%, aro `gold-deep`, sombra funda, cantos de 12px, texto de 14px. Sobe, fica 3,5s e some; com movimento reduzido ela só aparece e sai.

### Evolução
**A linha.** Fica embaixo dos golpes, num painel do tamanho de um golpe, e o ocupa de ponta a ponta como um **palco do Mundo Digital**, sem cards: um estágio por coluna, e cada forma de corpo inteiro sobre uma plataforma de luz (elipse ciano de 104 × 20px), todas na mesma altura (o corpo cabe inteiro numa caixa de 116 × 92px, então um Rookie e um Ultimate aparecem quase do mesmo tamanho), com o nome em Condensed 800 de 15px e, embaixo, o que importa daquela forma. Um trilho de dados corre no nível das plataformas, de uma forma à outra, com um pulso de luz e a ponta de seta, e toma a largura que sobra; com a ficha larga (690px ou mais) o chão em grade em perspectiva fica sob a linha. As de antes ficam desbotadas, numa plataforma apagada, com o estágio ("Rookie"). A atual fica num **feixe ciano** que sobe da plataforma, com um anel tracejado girando em volta dela, e o nível em ciano. As de depois são silhuetas de luz: preta com um fio ciano, numa plataforma tracejada, **respirando** devagar (a opacidade vai a 72% e volta em 4 s). Nada pisca nem corre por cima: uma versão com varredura e falha de quadro parecia defeito. A forma dois passos à frente fica mais apagada e diz só onde abre ("Nv. 45"): os medidores dela mediriam o Digimon errado. **Jogress** nunca é escrita por extenso nem vira selo: a linha conta a soma. No trilho que leva à forma Jogress, antes da seta, um "+" ciano pequeno e o parceiro de corpo inteiro, miúdo (caixa de 42 × 40px), de pé no trilho; em cor quando o jogador tem um, silhueta com fio ciano quando não. Fica "ExVeemon ─ + Stingmon ─» Paildramon". A frase inteira fica só para o leitor de tela. Numa ficha de 530px ou menos o parceiro encolhe (72%) e a linha com ele estreita as formas (100px, meia altura 146px) para caber. Dois caminhos num estágio (Dracomon, Gotsumon; as duas opções de Salamon, Hawkmon, Gatomon e Aquilamon) ficam em **linhas de meia altura**, a figura de 62px ao lado do nome; cada caminho na sua linha, e o trilho sai de um tronco que se divide. Numa ficha mais estreita (530px ou menos) a figura encolhe para não cobrir o trilho, os medidores de uma linha de meia altura ficam um embaixo do outro, e só a linha com dois caminhos encolhe inteira para caber. Com movimento reduzido nada gira, respira ou corre. Sem rodapé: o Tamer associado e os pais de uma Jogress não aparecem na ficha.

**A forma à frente.** É o botão da evolução. Até cumprir tudo, ela é holograma e, sob o nome, os dois requisitos lado a lado, finos: "NV 27/45" e o chip com "20/90", cada um com um fio de 3px por baixo (em `xp`, verde quando cumprido). Pronta, é a única coisa dourada da ficha: o Digimon em cor e animado num **feixe dourado** que pulsa, plataforma e anel dourados, o nome em `gold-hi`, o trilho até ela vira um traço `gold` correndo, e os requisitos dão lugar a uma pílula dourada "Evoluir" com o preço em chips. Jogress é uma forma sem botão: só o nível em medidor; o parceiro está no trilho. O que cada atributo ganha aparece na sequência, não aqui.

**A sequência.** Evoluir toca uma cena de 6,4 s por cima da janela inteira (o campo e as colunas ao lado continuam à vista), no tom Digital e com a gramática da série: (1) a chamada "Agumon evolui para…" sob o Digimon parado numa plataforma, com o chão em grade correndo e fios de dados subindo; (2) aos 0,8 s uma coluna de luz desce, três anéis de código giram em volta dele (inteiros por trás, a metade de perto por cima) e o corpo vira silhueta branca; (3) aos 2,2 s a silhueta pisca entre a forma velha e a nova, cada vez mais rápido, como nos bichinhos virtuais; (4) aos 3,8 s o clarão e a onda de choque; (5) a forma nova aparece em cor, sozinha no meio, com o nome em 88px; (6) aos 6,4 s ela desliza para a esquerda (ou sobe, na janela com menos de 720px), encolhendo um pouco, e no lugar que ela deixou sobe, linha por linha, **O que mudou**: os atributos com o ganho em verde (e a queda, rara, em `danger`), na faixa da ficha, e os golpes nas linhas da ficha, a skill nova ("Skill nova"), o básico só quando um número dele mudou (antes, uma seta ciano, depois), e a passiva quando é outra ("Passiva nova"); uma passiva que a forma nova ainda não tem não aparece. O deslize e a subida reusam o movimento do chefe: 620ms na curva `ease-out` do letreiro e cada linha com a subida do prato de saque, 110ms depois da anterior. Sem título na cena: a janela já diz o que é. A cena é desenhada para 720 × 600 e escala com a janela; as palavras ficam fora da escala e têm tamanho próprio na janela estreita do celular (nome em 60px, "Continuar" de ponta a ponta). Um toque em qualquer lugar (ou Enter, Espaço, Esc) pula para o quadro final; ele espera o "Continuar" dourado. Com movimento reduzido só o quadro final aparece. O servidor já respondeu quando a cena começa: ela só encena, e o aviso de quem saiu da equipe espera ela fechar.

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
