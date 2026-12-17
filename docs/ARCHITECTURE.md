# Arquitetura

Como o código se organiza e por quê. O comportamento está em `docs/SPEC.md`, o vocabulário em
`docs/GLOSSARY.md` e o porquê das escolhas em `docs/DECISIONS.md`.

## Stack

| Parte       | Escolha                                                     |
| ----------- | ----------------------------------------------------------- |
| Linguagem   | TypeScript estrito em tudo, Node 24 LTS                     |
| Repositório | Monorepo com pnpm workspaces, escopo `@dmi`                 |
| Regras      | TypeScript puro, sem dependência de runtime                 |
| Cliente     | React com Vite; PixiJS só na cena de batalha                |
| Servidor    | Node com Fastify                                            |
| Banco       | PostgreSQL com Drizzle (esquema e migrations em TypeScript) |
| Validação   | Zod em toda entrada do servidor e no esquema do conteúdo    |
| Assets      | Script Node com `sharp`, rodado à mão quando a arte muda    |
| Testes      | Vitest em todos os pacotes; PGlite nos testes do servidor   |
| Qualidade   | Biome (lint e formatação), `tsc --noEmit` em cada pacote    |

Tempo real (WebSocket) só entra no Alfa 2, com o chat. Até lá tudo é HTTP.

## Pacotes

```
apps/
  web/          o jogo no navegador
  server/       a API e o banco
packages/
  game/         as regras: atributos, batalha, farm, ovos, evolução, fusão
  content/      o mundo: espécies, linhas, mapas, Tamers, itens, receitas, textos e o manifesto de sprites
  protocol/     o contrato HTTP entre web e server
tools/
  assets/       o preparo dos sprites a partir de assets/
assets/         a arte original (fora do git) e os dados de referência
```

Dependências, sem ciclo: `game` não depende de nenhum pacote nem biblioteca; `content` usa `game` (os
tipos do mundo) e Zod; `protocol` usa `game`; `server` usa `game`, `content` e `protocol`; `web` usa os
três. `tools/assets` não é dependência de ninguém: ele escreve arquivos que `content` e `web` leem.

| Pacote     | Interface (o que outros pacotes usam)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | O que fica escondido                                                                                                                                                                                                                                                           |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `game`     | `naturalStats`, `maxHp`, `eln`, `mitigation`, `affinity`, `experienceToNext` e `MAX_DIGIMON_LEVEL` (a ficha do Digimon mostra esses números); `openMaps` e `openMilestones`; `simulateBattle` → `BattleLog`; `settleFarm` → `Settlement`; `settleHunt` → `HuntSettlement`, `prepareHunt`, `nextHuntBattle`, `openHunts` e `HUNT_LINK_MS`; `serverDay`; `bossBattleIndex` (o chefe na hora, do painel de admin); `sizeRange`, `hatchDurationMs`, `upgradeCost` e `recycleEnergy` (a tela de ovos mostra esses números); `convertDna`, `upgradeEgg`, `hatch`, `evolve`, `fuse`; `hasRepeatedForm` e `formConflicts`, que leem o limite de cada espécie na equipe; os tipos de domínio, inclusive o formato do mundo (`World`) | Todas as fórmulas do game design, as constantes de `balance.ts` com o seu estado (aprovada, candidata, provisória), a fila de eventos da batalha, a escolha de alvo, os efeitos e o empilhamento, os sorteios, a curva de experiência e o gerador com semente (`createRandom`) |
| `content`  | `world` (espécies com ficha, linhas, grafo de evolução, receitas, mapas com os seus chefes, as seis Hunts, Tamers com o parceiro, grupos iniciais, chips e as trilhas de marcos), `worldSchema` (Zod, com as referências conferidas), `texts` (pt-BR), `sprites` (o manifesto gerado)                                                                                                                                                                                                                                                                                                                                                                                                                                       | Os arquivos de dados. Um teste valida `world` contra o `worldSchema` e confere que todo grupo inicial vence os inimigos e o chefe do mapa 1                                                                                                                                    |
| `protocol` | Esquemas Zod de cada requisição e resposta, e os tipos derivados                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Nada: é contrato                                                                                                                                                                                                                                                               |
| `server`   | As rotas HTTP em `/api`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Drizzle e as migrations, a sessão, o Discord e a lista de convidados, o acerto dentro da transação, a origem das sementes                                                                                                                                                      |
| `web`      | O site                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Telas, estado do servidor, a encenação em PixiJS, o carregador de sprites                                                                                                                                                                                                      |

Os nomes das funções de `game` são o ponto de partida; a fase que as implementa usa a skill
`codebase-design` e corrige esta tabela.

### `game`: o módulo fundo

Quase toda a lógica do jogo mora atrás de funções puras. Elas recebem tudo o que usam (o conteúdo, o
instante, a semente) e devolvem resultados; nunca leem relógio, banco ou `Math.random`. É por esta
interface que os testes de TDD passam.

- `simulateBattle` roda a batalha por eventos no tempo, em milissegundos inteiros: cada lutador tem o
  próximo instante de básico, e a barra de energia (no modo chefe) dispara a sequência de skills. Os
  efeitos expiram em tempo real e o relógio dos básicos é normalizado, para a lentidão mudar só a taxa
  (fórmulas 3.10). Devolve o `BattleLog` com cada acontecimento e o desfecho. O único sorteio da
  batalha (alvo aleatório e barragem) sai da semente que ela recebe; o farm a deriva como
  `<semente do farm>:<índice>:battle`, um fluxo separado do que sorteia encontros e drops, que assim
  não mudam. O `Combatant` leva o id da espécie, porque o bônus com outro Dracomon (D71) e o Vínculo
  Dracônico (H27) olham a espécie dos aliados. Os efeitos da 0.48 à 0.51 viram campos do efeito de
  dano (golpes, crescimento, penetração, HP que falta, Fragmentação, Retaliação) ou tipos próprios
  (`taunt`, `mark`, `bleed`, `immunity`, `cleanse`, `energyDrain`, `barrage`), e o registro ganha os
  eventos `fragment`, `taunt`, `mark`, `bleed`, `immunity` e `cleanse`. No `hit`, `absorbed` conta
  os pontos de escudo gastos, que com o bônus contra escudo (H19) podem passar do dano. Todo chefe
  começa com as duas barras em `BOSS_START_ENERGY` (B6).
- `settleFarm` pega o farm (mapa, equipe com HP atual, Tamer, conta, poção automática, último acerto,
  até quando o farm está online, a cota offline gasta no dia, início da próxima batalha e o seu
  índice, os relógios do chefe por mapa, quando a equipe saiu de combate e a primeira eclosão da
  conta), o instante atual e o mundo, e simula as batalhas que terminam até lá. A batalha que começa
  depois de `onlineUntil` é offline: rende metade, não tem chefe, zera os relógios e gasta a cota do dia
  do servidor. Mais de 1 min sem requisição também zera os relógios (`bossClocksAfterAbsence`). O relógio do mapa em farm soma o tempo das batalhas comuns online; cheio, a batalha
  seguinte sorteia o chefe e o zera. Quem caiu numa batalha não perdida revive. Ele aplica as poções em
  rodadas entre as batalhas, para na derrota total num encontro comum (`defeated`) e devolve o farm
  atualizado, experiência, bits, DNA, os ovos e os tickets do chefe e o tempo offline. A derrota contra
  chefe não para o farm: a equipe volta curada no mesmo mapa, o ciclo zera e `bossDefeats` a conta
  para o selo de derrota do palco (B7). O acerto também soma o que rendeu ao rendimento do mapa
  (`farms.earnings`), que a troca de mapa zera. O servidor grava só os ovos que cabem no limite.
- `settleHunt` acerta a Hunt em curso como o farm: as batalhas que terminam até `now`, uma atrás da
  outra com 2 s de intervalo, cada uma pela semente `<id da Hunt>:<índice>`. Ela mesma conta a
  vitória, gasta o ticket e sorteia chips e proteção, e encerra a sequência na meta, no último ticket,
  na derrota, no impasse ou na desconexão: só conta a batalha que termina até `HUNT_LINK_MS` depois da
  última requisição. No fim, a equipe volta com o HP cheio. `prepareHunt` faz a entrada (reviver com
  1 HP e poções até 100%), e `nextHuntBattle` dá ao cliente a batalha em curso. A batalha de chefe e a
  de Hunt saem da mesma `advancedBattle` interna do `farm.ts`.
- `convertDna`, `upgradeEgg` e `hatch` recebem a semente do sorteio. O servidor tira essa semente de
  `crypto` na hora da ação; o teste passa uma fixa. A grade, o resultado do aprimoramento e o tamanho
  nunca são calculados no cliente.
- No farm, os inimigos de cada batalha (de 1 a 3, pelos pesos do mapa antes e depois da primeira
  eclosão), o sorteio do chefe e os drops vêm de sementes derivadas do id do farm e do índice da
  batalha. Qualquer batalha e o que ela rendeu podem ser refeitos.

O `game` define o formato do mundo em tipos TypeScript e só conhece ids; o esquema Zod que valida esse
formato mora no `content`, para o `game` seguir sem dependência. Nome, texto e imagem ficam no `content`.

### `content`: dados de referência e decisões

`assets/shared/*.json` é referência, não fonte de verdade: os números do game design e as decisões da
SPEC ganham deles. O `content` traz só o que o MVP usa (as linhas do elenco, três mapas, seis Hunts,
oito Tamers) em TypeScript, com o estado de cada número (aprovado, candidato ou provisório) ao lado. A
espécie declara o `teamLimit` (1 quando falta; o Dracomon tem 2) e o par do Vínculo Dracônico
(`bond`); o mapa declara o chefe, no `bossSetup` só a ordem das skills dele, e a chance de ticket
(`ticketChance`); a Hunt declara a dupla com nível e tamanho, a ordem das skills e o nível de conta que a abre.

## Assets

`assets/` tem 1,3 GB e fica fora do git; cada pessoa do time mantém a sua cópia. O `tools/assets`
(`pnpm assets`) lê de lá e escreve a saída que entra no repositório:

- por espécie e por direção da batalha (`nw` e `se`), quatro animações: parado (as primeiras linhas
  da folha de andar), golpe, skill e queda, cada uma uma faixa WebP em
  `apps/web/public/sprites/`, com um contorno escuro de um pixel da arte em volta do desenho;
- cada animação na resolução da arte, com a âncora no ponto de chão: o parado recortado pela área
  comum dos quadros, as ações quadro a quadro (`trim`); a espécie acima do teto de memória sai numa
  escala menor;
- a sombra do artista do parado (nas duas direções) e do andar, quadro a quadro, numa faixa própria
  (`…-idle-shadow.webp`, `…-walk-shadow.webp`) a 0,35 da resolução da arte, e o ponto de chão lido
  dela (`measureGround`): o centro da célula na horizontal e, na vertical, a linha onde o grosso da
  sombra do parado começa. As ações não têm sombra no pacote e ficam à mesma distância do pixel
  mais baixo que o parado;
- os efeitos do básico e da skill de cada espécie e a deleção, em `apps/web/public/fx/`, e o
  `attacks` do manifesto dizendo qual efeito, tamanho e duração cada um usa;
- o fundo de cada mapa, um recorte de 1280 × 800 de um bioma de `assets/mapas/` pelo `mapArt`, em
  `apps/web/public/maps/`;
- o caminho de cada mapa (`prepareWalk`, pelos trechos do `mapArt`): o chão que o palco pode ver ao
  longo de cada trecho em blocos de 256 px (`maps/<mapa>/g/`), com os objetos baixos já pintados
  neles, e cada objeto em pé recortado no próprio desenho (`maps/<mapa>/o/`). Objeto que cobriria um
  lutador numa parada (`fightSpots`) fica fora do trecho. O `walks` do manifesto lista blocos e
  objetos por trecho, o `mass`, o peso do desenho de cada espécie, e o `bodies`, onde o desenho fica
  dentro do quadro parado de frente, do topo ao pixel mais baixo (`pnpm assets -- --measure` refaz só
  essas duas medidas);
- um sprite de Tamer por Tamer, de frente;
- o Hub, com `pnpm assets -- --hub` para refazer só ele: o chão da cidade (`hub.map`) numa imagem,
  a arte de cada objeto uma vez, a grade de andar, uma faixa por direção de cada Tamer (parado e
  correndo) e uma de cada NPC, em `apps/web/public/hub/`, com o manifesto em
  `packages/content/src/hub.json` (gerado, fora do Biome), lido como `hubArt`. Os pontos, a chegada e
  a arte dos NPCs ficam em `packages/content/src/hub.ts`;
- os ícones pintados da interface, de `assets/icones/`, em WebP de 96 px em `apps/web/public/icons/`,
  pelo mapa `iconArt` de `packages/content/src/art.ts`;
- a moldura pintada de cada afinidade, de `assets/kit-ficha/assets/frames/<afinidade>.png` (o kit da
  ficha do game design), recortada no retângulo e em WebP de 464 px em `apps/web/public/frames/`,
  pelo mapa `cardFrameArt`; o cliente põe a janela, o encaixe do elemento e a placa do nome em
  porcentagens desse recorte;
- os emblemas de afinidade, elemento e subespécie, do mesmo kit, aparados e em WebP de 96 px em
  `apps/web/public/emblems/<tipo>-<id>.webp`, pelo mapa `emblemArt`; e os ícones de golpe, de
  `assets/icones/golpes/`, em WebP de 64 px em `apps/web/public/moves/<elemento>-<tipo>.webp`, pelo
  mapa `moveArt`. Os três saem com `pnpm assets -- --icons`;
- a logo, de `assets/marca/logo.png`, aparada e em WebP de 640 px em `apps/web/public/brand/logo.webp`;
  a key art em `apps/web/public/brand/` foi convertida à mão e fica como está;
- o manifesto em `packages/content/src/sprites.json` (quadros, tamanho, fps, âncora e memória), lido
  pelo `content` como `sprites`. Ele é gerado: fica fora do Biome e nunca é editado à mão.

O mapa entre o id do conteúdo e o da arte (ids trocados nos dados, sprites provisórios de Tamer)
fica em `packages/content/src/art.ts`. O formato das folhas está em `docs/DECISIONS.md`.

## Servidor

Organizado por funcionalidade em `apps/server/src/`:

| Pasta    | Responsabilidade                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `db/`    | Esquema Drizzle (`schema.ts`) e conexão. Migrations SQL em `apps/server/drizzle/`, aplicadas ao subir. Tabelas: `accounts`, `identities`, `allowlist`, `pending_signups`, `sessions`, `tamers`, `digimon` (com o HP do farm e os pais da Jogress), `eggs`, `incubations`, `inventory` (poções por tipo, proteção, chips, energia e tickets), `line_data` (o DNA, com o nome da época do Data), `farms` (com os relógios do chefe por mapa, a saída de combate e a cota offline do dia), `hunts` (a Hunt em curso ou o relatório da última), `boss_wins`, `milestone_claims` e `presets`. As migrations ficam fora do Biome, porque o `drizzle-kit` as gera |
| `auth/`  | OAuth com PKCE atrás da interface `OAuthProvider` (`oauth.ts`; Discord real em `discord.ts`, falso nos testes; o Google entra como mais um provedor), lista de convidados e o comando `allowlist`, sessão em cookie `httpOnly` com só o hash no banco, convidado, login de desenvolvimento e exclusão de conta                                                                                                                                                                                                                                                                                                                                             |
| `admin/` | O painel de admin, registrado só com `ADMIN_TOOLS`: comandos que reescrevem a conta logada entre dois acertos no mesmo instante, e a conta de teste descartável                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `game/`  | `state.ts`: o acerto da conta (com a eclosão do ovo pronto e a última visita), a criação da conta e a leitura do estado. `routes.ts`: equipe, Tamer ativo, farm, Hunt, poção automática e loja, conversão de DNA, ovos, incubadora, evolução, fusão, favoritos, marcos e equipes salvas                                                                                                                                                                                                                                                                                                                                                                    |

**O acerto é a peça central.** Toda requisição autenticada que lê ou muda o jogo começa acertando o farm
da conta, numa transação que trava a linha do farm (`SELECT ... FOR UPDATE`). Assim, duas abas abertas
não acertam o mesmo intervalo duas vezes. Com uma Hunt em curso, o farm fica parado e o mesmo acerto
acerta a Hunt em seguida, gastando o ticket e pagando a vitória na mesma transação. O acerto também
choca o ovo cujo tempo passou, sorteando o tamanho ali, e grava a visita: o farm conta como online até um tempo depois da última requisição. Só
depois disso a rota faz o que veio fazer. Não existe processo em segundo plano nem fila.

A API é REST com JSON. Cada rota valida a entrada com o esquema Zod do `protocol` e devolve o tipo de
resposta que ele declara; recusa é `{ error: <código> }` com 4xx. O cliente nunca envia resultado de
batalha, experiência, DNA, grade ou tamanho; só escolhas.

## Cliente

- React com Vite, sem biblioteca de estado: o `App` decide a tela pela resposta de `GET /api/me`
  (deslogado, fora da lista, criando conta ou jogo), e o `Game` guarda o `GameState`. Toda ação devolve
  o estado novo, que substitui o anterior.
- O Hub também é injetado (`Hub`): `PixiHub` no navegador e, nos testes, um substituto ou nada. Ele
  aparece no campo com o farm parado. O movimento é puro e testado (`hub/walk.ts`: grade, caminho e
  passo de quem anda), feito para servir a qualquer Tamer, o do jogador hoje e o dos outros quando
  houver multiplayer.
- O site fala com o servidor só pela interface `Api` (`src/api.ts`): `httpApi` em produção, uma `Api`
  falsa nos testes.
- PC e celular, sem scroll na página: no PC, barra de topo, menu e incubadora à esquerda, a batalha no
  centro com a equipe em leque embaixo, e o chat (reservado) à direita, que some abaixo de 1280 px.
  Abaixo de 1080 px, uma coluna: batalha, leque e o menu fixo embaixo. Cada tela do menu sobe sobre a
  metade de baixo do centro, com a batalha encolhida e rodando em cima; só o corpo dela rola.
- A batalha é um componente injetado no `App` (`Battle`): `PixiBattle` no navegador, um substituto nos
  testes, porque o jsdom não desenha. A cena vem de `battle/scene.ts`: `nextFarmBattle` refaz com a
  mesma semente a batalha que o servidor vai acertar, de farm ou de chefe. A cada quadro, o `PixiBattle` pede a `frameAt` (lógica pura e testada) a pose, o HP, a
  energia e os efeitos de cada lutador no instante do servidor. Todo tempo vem do registro, como o
  fim da janela de cada skill, e o cliente não recalcula nada pela ficha.
- Uma batalha de chefe ganha um show em volta, em HTML sobre o canvas (`battle/BossShow.tsx`): o
  corte VS, as placas de energia e o desfecho. `battle/show.ts` (puro e testado) decide a cena que
  fica no palco (`stageScene`: o chefe pode ser encenado até 2,25 s atrasado e segura o palco até
  acabar ali) e a fase de cada instante (`showAt`). `battle/field.ts` dá ao canvas e ao show o
  mesmo lugar de cada lutador.
- A batalha acontece sobre o caminho do mapa. `battle/walk.ts` (puro e testado) diz em que trecho e
  parada cada batalha cai e o que a câmera vê a cada instante, inclusive os dois trechos de uma
  travessia; `battle/mapStage.ts` carrega e solta os blocos de chão e os objetos conforme entram e
  saem da vista; `battle/life.ts` desenha poeira, sombra de nuvem e o que voa no ar, tudo função do
  instante do servidor. `field.ts` dá a escala comum ao mapa e aos Digimon (`fieldOf`) e o tamanho
  por estágio (`stageScale`). O recorte do caminho e o palco combinam pelo `walkFrame` e pelo
  `fightSpots` do conteúdo. A engrenagem (`game/stage-options.tsx`) guarda no `localStorage` os
  efeitos ligados e os passa ao `Battle`; o espólio (`game/stage-loot.tsx`) é HTML sobre o palco e
  voa quando o rendimento do mapa cresce.
- O Tamer em campo (`battle/tamer.ts`) é uma figura à parte dos lutadores: o `PixiBattle` a desenha
  depois deles, com o lugar de `tamerStand` (`field.ts`), o atraso de `trailAt` (`walk.ts`) e o
  chamado de `orderAt` (`staging.ts`), os três puros e testados. Ela usa a tira de costas do Hub, e
  o lugar dela (`tamerSpot`, no conteúdo) entra no recorte do caminho como o dos lutadores.
  `battle/figure.ts` tem o que lutador e Tamer dividem: pôr o quadro no ponto de chão, a sombra e o
  pulo. O Digimon usa a sombra do artista (`layShadow`): a do próprio quadro no parado e no andar, e a
  do parado sob as ações, deslizando no chão com o desenho, mais a mancha escura sob os pés. O Tamer,
  que não tem sombra no pacote, usa o próprio quadro achatado (`ground`).
- O retrato da conta vai no `GameState` (`account.portrait`, nulo quando segue o Tamer ativo) e
  muda por `PUT /api/portrait`; `PortraitArt` (`ui.tsx`) o desenha das tiras que o jogo já carrega.
- Leveza:
  - o carregador de sprites é um só para o Hub e a batalha (`src/textures.ts`): conta referências,
    carrega a textura quando um Digimon aparece e a destrói quando ninguém mais usa;
  - o ticker do PixiJS tem teto de quadros por segundo e para no `visibilitychange`;
  - a memória de texturas por Digimon é medida no navegador contra a meta da SPEC.
- Textos vêm de `texts` do `content`, nunca escritos direto no componente.

## Testes

| Onde      | Como                                                                                                                                                                                                                                                                                                                                     |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `game`    | Vitest pela interface pública, em TDD. Batalhas com registro esperado; sorteios com semente fixa; fórmulas contra os exemplos numéricos do game design (Agumon, Gabumon, Blue Blaster etc.)                                                                                                                                              |
| `content` | Um teste valida o mundo inteiro contra o esquema e confere referências (todo mapa aponta para espécies existentes, toda receita e evolução para espécies do MVP, todo sprite no manifesto)                                                                                                                                               |
| `server`  | Vitest com Fastify `inject` e um PGlite novo por teste, com as migrations reais. O Discord é trocado por um adaptador falso na seam do `auth`. Migration de dados se testa num PGlite migrado só até a anterior (o journal cortado numa pasta temporária), com as linhas antigas inseridas antes de rodar o resto (`migrations.test.ts`) |
| `web`     | Vitest com Testing Library pelas telas, com uma `Api` falsa; `frameAt` com registros reais; o PixiJS e a memória são conferidos no navegador                                                                                                                                                                                             |
| `tools`   | O preparo roda num punhado de sprites de exemplo e confere direções, tamanho e manifesto                                                                                                                                                                                                                                                 |

## Docker

| Peça       | Onde                     | O que faz                                                                                          |
| ---------- | ------------------------ | -------------------------------------------------------------------------------------------------- |
| `postgres` | `docker-compose.yml`     | PostgreSQL, só em `127.0.0.1`. No desenvolvimento é o único container                              |
| `api`      | `apps/server/Dockerfile` | Imagem Node enxuta, sem root, com healthcheck em `/api/health`                                     |
| `web`      | `apps/web/Dockerfile`    | Gera o site com Vite e serve com nginx sem root, que encaminha `/api` para o `api` (uma origem só) |

O contexto de build dos dois Dockerfiles é a raiz do repositório, porque ambos dependem dos pacotes do
workspace. Como a saída do preparo de assets está no repositório, nenhum build precisa de `assets/`.
Em produção, `deploy/compose.yml` junta os três a um `cloudflared` e não publica porta nenhuma; o
passo a passo está em `docs/DEPLOY.md`.

## Comandos

Um comando na raiz roda tudo: `pnpm check` (Biome, `tsc` em cada pacote e Vitest). O CI roda o mesmo
comando. `pnpm assets` refaz o preparo dos sprites.
