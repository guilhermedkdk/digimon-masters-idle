# Decisões e aprendizados

### 2026-12-17 — Conformidade com o GDD 1.9: DoT em duas formas, reações depois do lote

**Armadilha:** o DoT da ALN (intensidade linear, duração fixa) e o herdado (fração fixa, duração pela
ELN) têm o mesmo `kind: 'dot'`. O `z.discriminatedUnion` do Zod 4 recusa dois membros com o mesmo
discriminador ("Duplicate discriminator value") e não aceita uma `z.union` como membro no tipo; por
isso o `effect` do schema virou `z.union` simples.
**Escolha, minha:** a carga do Grudge e o contra-ataque da Retribution só armam ou saem depois de
todos os básicos do instante, para não fortalecer um básico simultâneo (a convenção de teste do
GDD); a ordem entre eles está no DEV-57. O contra-ataque tem causa própria (`counter`) no registro e
a encenação o mostra como um básico.
**Armadilha de processo:** trocar a base de um PR com `gh pr edit --base` não dispara o CI (o evento
`edited` não está no workflow). Fechar e reabrir o PR dispara.

### 2026-12-17 — A Jogress se lê no trilho, e o losango volta quadrado

**Escolha do responsável:** o "+" com o rosto do parceiro num círculo ficou "uma bola grande, feio";
ele queria algo sutil, "talvez não um ícone". E o losango do Perfil, achatado (eixo vertical menor
que o horizontal), "parece que está reduzido"; o antigo, quadrado, era mais bonito.
**Provisório, meu:** o parceiro vai de pé no trilho que leva à forma Jogress, miúdo, com um "+"
ciano na altura da cintura dele, em cor se o jogador tem um e silhueta se não. O losango ficou
quadrado, da largura da coluna, só com os nomes nas pontas.
**Armadilha:** o parceiro precisa de largura de verdade no trilho. Deixar o vão encolher (min-width
0) fazia ele cobrir a forma seguinte na ficha estreita; por isso, de 530px para baixo, a linha com
parceiro estreita as formas e encolhe um pouco mais quando tem dois caminhos. O seletor
`.line-link span` pegava os spans do parceiro: o trilho agora é `.line-rail`. O losango quadrado na
coluna de 214px fazia a Coleção rolar 54px em 1536 × 864; numa janela de até 917px de altura, com a
ficha de 760px ou mais, ele fica em 144px.

### 2026-12-16 — A linha evolutiva como palco holográfico, ocupando o painel

**Escolha do responsável:** a linha deixava o painel vazio (formas de 32 a 62px num painel de 800),
a prévia da próxima forma era "pequenininha" e os requisitos "muito gordos"; ele pediu tudo
padronizado e ocupando o espaço. Uma primeira versão pôs cada forma no ladrilho da coleção, e ele
recusou: repetia os cards da equipe, e queria "algo mais original, na mesma pegada", sem os Digimon
precisarem estar dentro de um card. Ficou um palco: cada forma de corpo inteiro numa plataforma de
luz, na mesma altura, ligadas por um trilho de dados no nível das plataformas.
**Provisório, meu:** o feixe ciano e o anel girando na atual, o holograma com varredura e falha
nas de depois, o feixe dourado na pronta, o estágio nas de antes, a forma dois passos à frente sem
medidores, e as linhas de meia altura para os dois caminhos.
**Armadilha:** `Closeup` ganhou `whole` (o corpo inteiro na caixa, de pé no chão dela), porque o
`Standing` mede pelo quadro do sprite e deixava um Digimon de quadro grande pequeno. A figura é
calculada em px no React: na ficha estreita ela encolhe por `zoom` só na figura, senão cobre o
trilho; encolher a linha toda deixava o texto em 8px, então só a linha com dois caminhos encolhe
inteira (`data-compact-stages`). As alturas casam de propósito: o chão de uma forma (94px) fica no
meio entre o chão das duas linhas de meia altura (56px e 135px), para o tronco que se divide sair
do pé da forma anterior.
**Depois, a pedido dele:** o holograma com varredura correndo e falha de quadro "parecia bug" e
ficou só uma silhueta que respira devagar; a Jogress deixou de ser a frase "Jogress com Stingmon"
e virou um requisito (um "+" e o rosto do parceiro, verde quando ele tem um), como nível e chip; o
losango dos atributos, que a ficha antiga tinha, voltou como Perfil embaixo da Qualidade; e o
trilho da equipe fica no meio da altura da ficha. **Meu:** o losango some na faixa de 400 a 579px,
onde a coluna da esquerda deita no topo e ele faria a ficha rolar.

### 2026-12-16 — A caixa de troca mostra só os Digimon; as equipes salvas saíram do cliente

**Escolha do responsável:** "só vai aparecer os Digimons mesmo, nada mais, nada menos". Saíram da
caixa as abas, as equipes salvas, a contagem, o filtro de estágio e a dica do pé. As equipes salvas
não têm mais entrada no jogo: o componente, os textos e os métodos do cliente foram apagados, mas o
servidor, as rotas e a tabela `presets` seguem (INV9, INV14 continuam no GDD). Para voltar, é só
outra entrada no cliente sobre a mesma API.

### 2026-12-16 — Um ladrilho só para o Digimon, e o trilho com alça e aba de troca

**Escolha:** entre três cards e dois seletores postos num canvas, o responsável ficou com o card C
(numeral da vez, alça em cima, aba de troca ao lado) e o seletor A (um clique troca), e pediu:
sem a barra de vida no trilho, sem "quem sai / quem entra" no topo do seletor, "Tirar da equipe" à
vista, nada de ladrilho que levanta com o ponteiro, e **o mesmo visual do Digimon na coleção e no
seletor**, mais de perto ("está mostrando muito de longe"), sem "Na equipe" no ladrilho. O trilho
perdeu os botões Trocar e Equipes salvas: a troca é a aba de cada Digimon e as equipes salvas são a
segunda aba da caixa.
**Provisório, meu (o responsável não viu ainda):** o desenho do ladrilho (moldura chanfrada na cor
da afinidade, campo com reflexos e o emblema do elemento apagado, contorno claro no Digimon, 1,25×
a arte no máximo); o numeral da vez na frente do Digimon, no canto de baixo, e o trilho sem as
marcas de afinidade, elemento e grade; clicar no ladrilho do trilho continua abrindo a ficha (a
troca é só na aba); o filtro de estágio dentro da caixa; "Usar" dourado nas equipes salvas; o selo
de nível igual também na Jogress e na equipe da Hunt. Li "o do atributo tem que mudar" como a
grade: no ladrilho e na prévia ela virou o brasão da ficha, e a gema hexagonal ficou só nos ovos.
**Armadilha:** o retrato de perto enche o campo, então um numeral "atrás do Digimon" some; a vez
tem de ficar na frente. E o campo é da cor da afinidade: um Digimon azul sobre Data some sem o
contorno claro, e um selo de nível na cor pura da afinidade some sobre o campo (por isso o selo é
a cor escurecida com um fio claro, igual em todo lugar). O trilho mais largo (160px contra 104px)
derrubava a ficha para a faixa sem coluna lateral em 1440 e 1100: ele afina para 136px por
`@container team` abaixo de 754px de miolo. `--c` continua vindo só de `[data-affinity]`: o
ladrilho não pode redeclarar `--c`, ou a regra mais tardia vence a afinidade. O nome na placa não
tem tamanho por faixa de letras: degraus fixos (15/13/11px) ainda cortavam "WereGarurumon Black" e,
no celular, até "Cyberdramon". O ladrilho é um container (`container-type: inline-size`) e a fonte
sai de `100cqw` dividido pelo número de letras (`--len`), então o nome sempre cabe. E o bloco do
celular fica antes das regras do ladrilho no `layout.css`: um ajuste ali com um seletor só perde
para a regra de baixo sem aviso; o de celular leva duas classes. A caixa parte da borda do trilho
medida (`--rail-edge`), não de um número, porque o trilho tem duas larguras.

### 2026-12-16 — Letreiros do chefe abrem de um corte, sem atravessar o palco

**Escolha:** o responsável achou que o corte VS e o desfecho "se arrastavam" e escolheu, entre três
movimentos postos lado a lado num canvas (Corte, Batida, Digital), o Corte: nenhuma faixa viaja; o
fio é riscado, as faixas abrem dele por `clip-path` e o "VS" cai quando terminam, aos 250 ms. O
desfecho faz o mesmo com um risco ao longo do meio da faixa.
**Armadilha:** o arrasto era medido, não impressão. Uma faixa que cruza o palco inteiro com curva
expo cobre 90% do caminho em 130 ms e rasteja os últimos 50–90 px por mais 210 ms; os Digimon do
corte deslizavam mais 280 ms depois da faixa parar e derivavam 7 px em 1,1 s (pixel art andando
1 px a cada ~170 ms) até pular de volta na saída. Em letreiro de pixel art, o que fica na tela fica
parado. E uma animação com atraso e `fill-mode: both` mostra o primeiro quadro durante o atraso: os
bits ficavam empilhados sobre a palavra até voar; com `forwards` eles só aparecem quando saem.
**Provisório, meu:** os tempos (110/170/130 ms, risco em 38% de 240 ms) e o silêncio de ~250 ms
entre a faixa fechar e o palco seguir, porque `OUTRO_OUT_MS` e `VS_GONE_MS` ficaram como estavam
para não mexer no relógio do farm.

### 2026-12-16 — Equipe editada no lugar, ficha pela própria largura e o que mudou na evolução

**Escolha:** o responsável não quis "um modal dentro do modal": trocar e ordenar a equipe acontece
na própria tela Sua equipe. Arrastar um Digimon no trilho muda a ordem das skills e reinicia a
batalha; Trocar abre uma caixa ao lado do trilho, não outra tela. Na evolução, sem o título
"Evolução": a forma revelada fica no meio, depois desliza para a esquerda e à direita aparece o que
mudou, com movimento que já existia no projeto.
**Provisório, meu (o responsável não opinou):** o trilho é a ordem das skills, não a de campo
(C16 manda manter as duas separadas; a de campo segue visível no leque). A ordem de campo só muda
tirando e pondo de volta: quem entra numa troca herda o lugar e a vez de quem saiu, e numa vaga
vazia entra por último. A ordem grava uma vez, ao soltar. No teclado o disco do número é a alça
(Espaço pega, setas, Espaço solta, Esc desiste). As equipes salvas foram para a mesma caixa, pelo
botão "Equipes salvas" do trilho; "Barra cheia" e "Só contra chefe", que só existiam na tela de
ordem, ficaram sob o trilho. Salvar não fecha mais a janela (a regra anterior era das telas que
saíram). No leque, Editar abre a equipe e Trocar abre a equipe com a caixa aberta. A caixa é opaca,
sem escurecer o resto, e fecha clicando fora dela, menos no trilho, que troca o alvo. No fim da
evolução, "Skill nova" e "Passiva nova", o básico só com o número que mudou (Intervalo, Dano,
Energia) e, no celular, sem a etiqueta do número, que repete a linha.
**Armadilha:** empilhar a ficha (retrato numa faixa em cima) em larguras médias a deixou mais alta
que a janela em 1536 × 864 e 1440 × 900, que antes cabiam. O que coube: a coluna da esquerda
encolhe primeiro (214 → 160px de 580 a 759px de ficha) e só abaixo de 580px ela vira faixa, com o
retrato de 96px. A varredura das 64 formas em 1100, 1180, 1280, 1366, 1440, 1536, 1680 e 1920,
nível 22 e 60, na Equipe e na Coleção, fechou sem rolagem e sem nome cortado.
**Armadilha:** um elemento não consulta a própria largura em `@container`; a ficha ganhou um
invólucro `.sheet-room` com o contêiner `sheet`, e as regras de celular da ficha viraram regras de
largura dela (o celular é "ficha com menos de 400px"). As faixas da linha subiram para 530 e 690px,
o que a linha mede de fato com nomes e com a escala 1,3.
**Armadilha:** a sequência entra por portal fora da `.sheet`, onde moram as variáveis do tom
Digital; o `.evo` as declara de novo, e o painel do que mudou é um contêiner `sheet-main`, para as
linhas de golpe da ficha valerem lá sem cópia.
**Armadilha:** um teste do App põe `Element.prototype.scrollIntoView = vi.fn()` e isso vaza para os
seguintes; rodando com `-t` sem ele, o teste da Hunt cai no `Confirm`. Não é defeito do código.
**Armadilha:** script Python no Windows grava CRLF; num arquivo LF o Biome acusa formatação no
arquivo inteiro. Abra e grave com `newline=''`.
**Armadilha (achada na revisão adversarial):** no toque o navegador captura o ponteiro no card
tocado; quando o `li` pede a captura, o `lostpointercapture` do card sobe até ele e, sem conferir
`event.target === event.currentTarget`, cancelava todo arrasto no celular. Com o arrasto preso
entre o primeiro e o último lugar, comparar o meio do card arrastado com o meio dos outros nunca
alcançava o último lugar; a queda agora mede pelas bordas (`dropIndex`) e o deslocamento pelo
tamanho real de cada card (`travel`), porque um nome em duas linhas deixa os cards desiguais.
**Armadilha:** `@container` não soma especificidade. O bloco do celular da ficha, posto antes das
regras base de golpe e atributo, perdia para elas sem aviso; e `.team-rail-item { --c: … }` vinha
depois de `[data-affinity]`, então o trilho saía sempre na cor Free. Regra que sobrescreve vai
depois da que ela sobrescreve, ou com seletor composto.
**Corrigido de passagem:** os rostos de toda equipe salva válida saíam cinza (os seletores de
`.preset-faces` estavam trocados) e o erro do limite dizia 5 equipes, não 10. O ganho de atributo
na evolução passou a ser a diferença dos números arredondados, os que a ficha mostra.

### 2026-12-16 — Equipe em trilho, bloco Qualidade e a sequência de evolução

**Escolha:** o responsável escolheu, num canvas de exemplos, a equipe como trilho ao lado da ficha
(opção B), a grade como bloco "Qualidade" (opção B) e a sequência de evolução como estava. A ficha
perdeu as etiquetas de estágio e "Na equipe" e a gema hexagonal; a gema segue nos ovos, na
incubadora e nos ladrilhos da coleção.
**Armadilha:** a janela flutuante tem 720px úteis em 1440 × 900, não os ~900 que o mock supunha, e
o trilho leva 120 deles. Com a ficha em 600px a linha evolutiva não cabe ao lado dos golpes nem com
o degrau largo do mock. O que coube sem rolar: a linha na largura toda, embaixo; Favorito e Liberar
no pé da coluna dos golpes (sobrava altura ali); o Tamer associado na linha do rótulo; a Qualidade
compacta (pontas do tamanho na própria trilha); e o degrau pronto com o botão dentro do corpo.
Mock de tela de jogo se mede contra a janela real antes de aprovar proporção.
**Armadilha:** escalar a cena inteira da sequência para a janela do celular (0,51×) deixava os
rótulos do ganho com 6px. A cena (plataforma, anéis, luz, Digimon) escala; a chamada, o nome e os
ganhos ficam fora dela, com tamanho próprio na janela estreita (`data-narrow`), e a cena passa a
ser medida contra 440px de largura, que é o que a plataforma pede.
**Escolha:** a sequência só começa depois da resposta do servidor (ele decide; ela encena), entra
por portal em `.screen` (que por isso ganhou `position: relative`) e cobre o trilho e o
cabeçalho junto. O aviso de quem saiu da equipe (INV13) espera ela fechar e rola até aparecer,
porque a ficha agora ocupa a janela inteira.
**Escolha:** `Standing` (em `ui.tsx`) é o `Portrait` numa caixa que termina no ponto de chão
da arte; plataforma desenhada atrás dele fica sob os pés. O anel "em volta" do Digimon são duas
cópias do mesmo SVG achatado: uma inteira atrás e a metade de perto recortada por cima.
**Provisório, meu (o responsável não opinou):** os dois botões do trilho abrem as telas de Trocar e
de ordem que já existiam (a troca no lugar, do mock, não foi feita); a sequência toca inteira toda
vez, sem versão curta; SS e SSS usam o `gold` do S na Qualidade, porque não há cor definida para
elas; os botões sob a mão seguem "Editar" e "Trocar".
**Revisão no mesmo dia, a pedido do responsável ("não quero scroll bar nessa página"):** saíram a
régua D–SSS da Qualidade, a linha "Reserva de XP" (a regra XP5 segue valendo, só não aparece) e o
botão Liberar, que só dizia que não existia; o favorito virou uma estrela ao lado do nome. A linha
evolutiva foi para baixo dos golpes, compacta: cada caminho é uma vaga com o destino, o nome e
plaquinhas de requisito, e o ganho de atributos ficou só na sequência.
**Regra que ficou:** a ficha não rola em 1440 × 900, e isso se confere medindo, não olhando uma
espécie. A página de apoio abaixo, com `?first=<espécie>&open=team|collection`, abre a ficha
sozinha e devolve `scrollHeight − clientHeight` por `postMessage`; uma varredura das 64 formas em
iframes, com chips sobrando e faltando, levou meio minuto por configuração e achou o que o olho
não achou (cinco formas de corpo comprido estouravam a largura, não a altura). Em 1536 × 864 e
1920 × 930 também cabe; em 1366 × 768 não cabe, e não cabia antes.
**Armadilha:** a caixa de um sprite parado tem a largura do quadro, e um corpo comprido na altura
de um corpo alto fica com o dobro da largura. `Standing` aceita `width` por isso.
**Armadilha:** a mesma ficha tem 366px de coluna na Equipe, 486px na Coleção e 836px num monitor
de 1920: quem decide o desenho da linha é a largura da coluna (`container` em `.sheet-main`),
não a da tela.
**Como olhar uma tela sem servidor nem login:** uma página temporária `apps/web/harness.html` +
`src/harness.tsx` que monta `<App api={…} Battle={…} />` com um `Proxy` de API falsa sobre o
`sampleState()` dos testes; o Vite que já estiver rodando na pasta serve ela em `/harness.html`
(um segundo Vite é recusado pela trava do próprio Vite). Para congelar a sequência num instante,
pausar as animações de 6,4s e ajustar `currentTime`. Apagar os dois arquivos ao terminar: o Biome
da raiz reprova a página.

### 2026-12-16 — Digimon no chão: a sombra do artista e o ponto de chão lido dela

**Escolha:** uma regra só para as 64 formas, sem ajuste por espécie. (1) O parado e o andar
desenham a sombra que o pacote de arte traz por quadro e direção (`especies.json` → `sombra`),
encaixada pelo `ret`. (2) O ponto de chão sai dela: na horizontal o centro da célula, que é o eixo
do modelo; na vertical a linha onde o grosso da sombra do parado começa, isto é, a linha mais baixa
que ainda tem um terço da linha mais cheia (`GROUND_SHARE`). O andar usa a linha do parado. (3) As
ações não têm sombra no pacote: ficam à mesma distância do pixel mais baixo que o parado e levam a
sombra do primeiro quadro parado, que desliza pela diagonal da batalha junto com o desenho; o que o
desenho sobe além disso é salto, e a sombra fica no chão, mais clara. (4) Sob os pés continua a
mancha escura difusa, agora no ponto de chão e com a largura do parado.
**Armadilha:** o pixel opaco mais baixo não é o pé. Cauda, garra, fita e asa descem mais que os pés
(Growlmon de costas: pés na linha 186, ponta da cauda na 245), e a sombra antiga, o próprio quadro
achatado a partir desse pixel, descolava do corpo.
**Armadilha:** o `pe` das folhas de ação não é uma linha de pé à parte: nas 64 formas ele é o pixel
mais baixo do primeiro quadro. O pacote não traz âncora em lugar nenhum; a sombra é o único dado de
chão que existe.
**Armadilha:** a sombra do artista é a silhueta projetada para cima e à direita, quase toda atrás do
corpo, e uma ponta fina dela (cauda, fita) desce abaixo dos pés; por isso a linha é a do grosso, não
a mais baixa. Sozinha ela se lê pouco na grama do mapa, mesmo a 60%: quem assenta um Digimon de
costas é a mancha sob os pés, e por isso ela ficou.
**Armadilha:** parte do "flutuar" é da arte e continua: o andar da Angewomon é voo, o básico do
Guilmon e do Agumon é salto, MegaSeadramon e Aquilamon pairam. A regra os deixa na altura que o
artista deu, com a sombra no chão embaixo.
**Custo:** as tiras de sombra entram no teto de memória de cada espécie. A 0,35 da resolução da arte
(a 0,5 não se vê diferença, e custa o dobro) são 0,04 MB em média no parado de cada direção e
0,06 MB no andar. A média do farm foi de 1,49 para 1,52 MB e a do andar de 0,56 para 0,58 MB; as
espécies já no teto cederam um ou dois centésimos de escala (MegaSeadramon de 0,61 para 0,59), as
reduzidas foram de 17 para 18 (Garudamon, 0,98) e o andar de algumas pesadas perdeu mais (Devimon de
0,66 para 0,59, Wingdramon de 0,56 para 0,47).
**Fica como estava:** o Tamer não tem sombra no pacote e segue com o próprio quadro achatado
(`ground`). Os close-ups do corte VS apoiam o pixel mais baixo do desenho (`bodies.bottom`), porque
a âncora deixou de ser ele.
**Como conferir:** uma folha de contato montada só com o que o `pnpm assets` gravou (corpo e sombra
postos pela âncora de cada um) mostra as 64 formas nas duas direções; no navegador, parar o
`ticker` do palco num quadro e renderizar com e sem as sombras dá a diferença exata, que a olho nu
some na textura da grama.
**Onde:** `tools/assets/src/sheet.ts` (`measureGround`, `prepareShadow`), `tools/assets/src/main.ts`,
`packages/content/src/sprites.ts` (`ShadowStrip`), `apps/web/src/battle/figure.ts` (`layShadow`,
`driftOf`), `battle/PixiBattle.tsx`, `battle/field.ts` (`closeups`).

### 2026-12-16 — Corte VS na escala do campo, sem nível

**Escolha:** o responsável escolheu a opção A do mock (Escala de campo) e tirou os níveis do corte.
Antes cada close-up crescia até encher a própria fatia da faixa, então um Agumon ficava do tamanho
de um Digimon maior. Agora os Digimon de uma faixa guardam a proporção do campo (`size` ×
`speciesLook`) numa escala só, a maior que cabe na faixa, limitada a 1,5× a da outra faixa para um
lado não parecer de outro jogo. A linha do chefe leva só os nomes; a da equipe, os nomes e o rosto e
o nome do Tamer.
**Armadilha:** o quadro do sprite não serve para alinhar. O vazio em volta do desenho muda com a
espécie (o Garurumon tem 35 px livres à esquerda, o Agumon tem 1), e medir margem e distância pelo
quadro deixava buracos desiguais. O manifesto ganhou `bodies` (esquerda, direita e topo do desenho
no primeiro quadro parado de frente), medido no `pnpm assets`; `--measure` refaz só `mass` e
`bodies`, sem regravar os sprites.
**Armadilha:** a faixa é inclinada, então a altura livre depende de onde o Digimon fica, e onde ele
fica depende da escala. O `closeups` acerta a escala em quatro voltas em vez de usar a altura do
pior ponto, que encolhia todo mundo.
**Onde:** `apps/web/src/battle/field.ts` (`closeups`), `battle/BossShow.tsx`,
`tools/assets/src/main.ts` (`measureDrawings`), `packages/content/src/sprites.ts` (`SpriteBody`).
O mock das opções (`apps/web/.impeccable/mocks/vs-cut/build.mts`) ainda chama o `closeups` antigo.

### 2026-12-16 — Batalha reiniciada pelo jogador é outra cena, e textura liberada não se reusa

**Armadilha (equipe que não trocava):** trocar a equipe, a ordem das skills ou o Tamer descarta a
batalha em curso e começa outra na hora, mas **com a mesma contagem** (o servidor só põe
`nextBattleAt` no instante do pedido). A chave da cena era `farm-id-mapa-contagem`, e o
`stageScene` mantém no palco a cena de mesma chave: a batalha velha seguia até o fim, com a equipe
velha. A chave agora leva o início da batalha (`…-contagem@início`); o `runOf` continua cortando
no último hífen, então o início tem de ficar depois dele.
**Armadilha (Tamer invisível):** a batalha solta a tira do Tamer e o Hub pede a mesma URL no mesmo
commit. O `Assets.unload` do PixiJS é assíncrono, e um `Assets.load` que começa antes de ele
terminar recebe a textura que está para ser destruída (e ela fica no cache, destruída): só o nome
aparecia no campo. O cache de sprites agora guarda a promessa de cada liberação, e quem pede a
mesma URL espera por ela antes de carregar. No mesmo teste apareceu outro defeito: sair do Hub antes
de ele terminar de iniciar chamava `app.destroy` duas vezes, o que quebra o renderizador que a
batalha usa; o segundo só roda se o primeiro não rodou.
**Escolha:** "Ir ao Hub" fecha a janela de mapas, como escolher um mapa; salvar a equipe (Trocar e
Editar) fecha a janela em vez de voltar para a tela da equipe, por pedido do responsável.
**Onde:** `apps/web/src/battle/scene.ts` (`farmScene`), `battle/show.ts` (`runOf`),
`battle/sprites.ts` (`createSpriteCache`), `src/textures.ts`, `hub/PixiHub.tsx`,
`game/screens.tsx` (`TeamEditActions`, `MapsScreen`).

### 2026-12-16 — Desfecho do chefe sem Digimon na faixa, e balão do cabeçalho que espera o mouse

**Escolha:** o responsável rejeitou os Digimon na faixa do desfecho (o tamanho e o espaço entre
eles mudavam com a espécie e com o número de lutadores) e as pílulas dos ganhos. A faixa subiu para
o terço de cima e leva só o Letreiro; quem venceu fica à vista no campo, no tamanho de verdade, e
os ganhos contam numa chapa única no pé do palco, no lugar das placas de energia. Os close-ups
continuam só no corte VS. O Tamer passou a chamar só quem começa uma skill, sem o anel dourado
sob o chamado (também decisão do responsável): no farm comum ele não chama ninguém.
**Armadilha:** a chapa dos ganhos centra com `margin: auto` e `width: fit-content`, não com
`translate: -50%`: o `boss-rise-in` anima `translate` e a faria entrar de lado. O fundo
enviesado é um `::before`, porque `clip-path` no próprio elemento corta a sombra. O balão do
cabeçalho (`usePeek`) fechava no instante em que o mouse cruzava os 12 px entre o número e o
painel; agora fecha 240 ms depois de o mouse sair, e entrar no painel cancela. Uma ponte em CSS
não serve, porque no celular o painel rola (`overflow-y: auto`) e cortaria a ponte.
**Onde:** `apps/web/src/battle/BossShow.tsx`, `layout.css` (`.boss-band-win`, `.boss-spoils`,
`.boss-hint`), `apps/web/src/game/stage-head.tsx` (`usePeek`), `battle/staging.ts` (`orderAt`),
`battle/tamer.ts`.

### 2026-12-16 — Tamer em campo é só encenação, e o Hub e a batalha dividem um cache de texturas

**Escolha:** o Tamer ativo fica atrás da equipe em toda batalha (farm, chefe e Hunt, por decisão do
responsável), mas não entra no motor nem no registro: é uma figura que o `PixiBattle` desenha depois
dos lutadores, a partir do instante do servidor. Pôr um quarto "lutador" no `frameAt` faria toda
regra de alvo, placa e HP ter de ignorá-lo. Ele usa a tira de costas do Hub (direção 5), sem arte
nova. O retrato da conta é `{ kind, id }` validado no servidor contra o que a conta tem, nulo quando
segue o Tamer ativo; não há envio de imagem. O nome na interface é "Retrato", porque o glossário
reserva "perfil" (escolha do desenvolvimento, a confirmar).
**Armadilha:** a tira do Tamer é a mesma URL no Hub e na batalha. Com um cache de sprites em cada
um, sobre o mesmo `Assets` do PixiJS, o Hub ao sair destruía a textura que a batalha tinha acabado
de pegar, e o Tamer aparecia só com o nome. Por isso o cache é um só (`src/textures.ts`). O lugar do
Tamer (`tamerSpot`) entra no recorte do caminho (`pnpm assets --maps`) junto com o dos lutadores;
mexer nele sem refazer o recorte deixa objeto do mapa em cima do Tamer. No farm a equipe sai andando
uns 0,9 s depois da vitória: os dois pulos (760 ms) precisam começar logo, e um pulo que a caminhada
interrompe desce em vez de estalar no chão (`HOP_FALL`).
**Onde:** `apps/web/src/battle/tamer.ts`, `figure.ts`, `field.ts` (`tamerStand`), `walk.ts`
(`trailAt`), `staging.ts` (`orderAt`), `apps/web/src/textures.ts`, `packages/content/src/art.ts`
(`tamerSpot`), `tools/assets/src/main.ts`, `apps/server/src/game/routes.ts` (`PUT /api/portrait`),
`apps/web/src/ui.tsx` (`PortraitArt`), `apps/web/src/game/account.tsx`.

### 2026-12-15 — Ficha do Digimon no tom Digital, classificação só no conteúdo

**Escolha:** a ficha segue a ficha de referência do game design (Alpha 1.5) e é a única tela no tom
Digital (fio ciano, chanfro, grade fina), por decisão do responsável sobre o mock; o resto da casa
continua na Mesa (`apps/web/DESIGN.md`). Elemento e subespécie ficam num mapa de
`packages/content` (`classification`), não na `SpeciesDef`: nenhuma regra os lê (GDD 4.2), e pôr no
motor obrigaria todo teste que monta uma espécie a inventar os dois. O cadastro é provisório
(DEV-51). As marcas "Só contra chefe" e "Barra cheia" saíram da ficha a pedido do responsável e
ficaram só na tela de ordem das skills.
**Armadilha:** a moldura do kit tem outra geometria (975 × 1448, placa de nome escura, encaixe do
elemento); janela, encaixe e placa são porcentagens do recorte de `card-frames.ts`, e mudar o
recorte desalinha os três. O retrato tem altura em pixels: dentro de uma grade com linha `auto`,
um retrato mais alto que a janela vaza por baixo e perde os pés, por isso `.member-art` tem uma
linha `minmax(0, 1fr)`. O nome na UI é "Linha evolutiva" (glossário: Linha), não "linhagem".
**Onde:** `apps/web/src/game/sheet.tsx`, `lineage.ts`, `skill.ts` (`skillKind`, `skillMark`),
`panels.tsx` (`DigimonFace`), `layout.css` (`.sheet`, `.member`),
`packages/content/src/classification.ts` e `art.ts` (`emblemArt`, `moveArt`),
`tools/assets/src/card-frames.ts` e `icons.ts`.

### 2026-12-15 — A luta fica na área livre do palco: cabeçalho de uma linha em cima, energia embaixo

**Regra:** `fieldOf` centra a luta entre a linha do cabeçalho e a borda de baixo do palco, e nunca
tão baixo que as placas de energia, que agora descansam embaixo, cubram os pés da equipe. A posição
é uma só para farm, chefe e Hunt, e depende só do tamanho do palco. O cabeçalho é uma linha em
qualquer tela; quem mexer na altura dele ou na das placas ajusta `HEAD_TALL` e `BARS_TALL` em
`field.ts`, que são o contrato com o CSS (`.stage-head`, `.boss-hud`).
**Armadilha:** com a energia em cima, o `BossShow` media a própria altura a cada quadro e escrevia
um piso (`floor`) que o canvas lia para empurrar nomes e números; três lugares calculam o campo
(`PixiBattle`, `BossShow`, `stage-loot`) e precisam do mesmo. Medir o DOM para posicionar a luta
levaria esse acoplamento aos três; constantes por largura mantêm o `fieldOf` puro. Uma posição
por modo (mais baixa no farm, mais alta com as placas) faria o mapa pular na entrada e na saída
de cada chefe. No celular a placa cresce uma linha durante a sequência de skills, então a faixa
reservada lá fica entre a altura em repouso e a altura cheia.
**Onde:** `apps/web/src/battle/field.ts`, `BossShow.tsx`, `apps/web/src/game/stage-head.tsx`
(`NextNotice`), `layout.css`.

### 2026-12-15 — A deleção sobrevive à troca de cena, e o mapa entra na chave da batalha

**Regra:** toda queda dura `FALL_MS` (600 ms), seja qual for a tira; com a deleção, toda derrota
leva `DEFEAT_MS`. Quem ainda está sendo apagado quando o palco passa à próxima batalha do mesmo
mapa continua desenhado onde caiu até acabar (`deletingAt`, `Leaving` em `PixiBattle.tsx`). Cada
inimigo ganha o seu "!" na chegada, um logo depois do outro, preso à placa: sempre à mesma
distância acima do nome (`alertOver`).
**Armadilha:** a cena troca quando chega o estado novo (cerca de 800 ms depois da última morte, ou
na hora com o palco atrasado), e as quedas iam de 600 a 1800 ms: o último inimigo sumia antes da
deleção conforme a espécie e a rede. Segurar a cena até o fim da deleção atrasaria a caminhada e
acumularia atraso a cada batalha; por isso o apagado continua por cima da cena nova. O `battleIndex`
do farm segue de um mapa para outro, então a chave `farm-<id>-<índice>` repetia na troca de mapa e
o palco continuava a batalha do mapa antigo. A chave leva o mapa, e a troca de mapa passa até por
cima do resultado de um chefe. O "!" calculava a própria altura pelo corpo; a placa sobe 21 px
quando o lutador vai receber efeito na batalha, desce por um vizinho e é limitada pelo header, e o
"!" ficava para trás, em cima do nome.
**Onde:** `apps/web/src/battle/staging.ts`, `show.ts` (`stageScene`), `scene.ts` (`farmScene`),
`PixiBattle.tsx`.

### 2026-12-15 — A ficha sabe a linha, e o game design só lê o feedback da main

**Regra:** a PAS21 compara auras pela linha, então a `Sheet` tem `line` opcional; uma ficha sem
linha (as dos testes) conta como linha própria. Entre linhas diferentes, auras do mesmo tipo se
multiplicam, provisório (DEV-48). A guarda do Wormmon e a da Stingmon são o mesmo tipo,
`debuffedAttackerGuard`, para a PAS21 poder compará-las.
**Armadilha:** a revisão 1.5 diz que não responde nenhum DEV porque os DEV-43 a DEV-50 estavam só
em branches locais (fase 12 e reforma visual). O game design lê o `GAME-DESIGN-FEEDBACK.md` da
`main`; item que não chega lá não é visto.
**Onde:** `packages/game/src/types.ts`, `packages/game/src/battle.ts`, `docs/GAME-DESIGN-FEEDBACK.md`.

### 2026-12-15 — Hub andável: só o Tamer, movimento puro, arte à parte

**Escolha:** com o farm parado, o campo mostra a cidade `mainCity` inteira, e só o Tamer anda
(decisão do responsável no protótipo: cada jogador terá só os Tamers na cidade). Quatro pontos
abrem telas que já existem, sem regra nova. O movimento (`hub/walk.ts`) não sabe de quem é: grade,
caminho por A* com os cantos cortados por linha de visão e passo de quem anda, para o Tamer de
outro jogador seguir a mesma regra quando o servidor repassar para onde ele foi. A arte do Hub tem
manifesto próprio (`hub.json`) e passo próprio no `pnpm assets` (`--hub`).
**Armadilha:** o chão é pintado a 2:1, então a distância no chão conta o passo vertical em dobro
(`groundDistance`); sem isso o Tamer parece correr mais rápido para cima. As teclas só são do Hub
quando nada tem o foco, senão setas e letras roubam o controle das telas abertas. No StrictMode a
textura era descarregada antes de terminar de carregar: o Hub solta só depois que o load acaba, pelo
cache com contagem de referência. Script em Python no Windows grava CRLF se não abrir com
`newline=''`, e o Biome reprova o arquivo inteiro.
**Onde:** `apps/web/src/hub/`, `packages/content/src/hub.ts`, `tools/assets/src/hub.ts`,
`Game.tsx` (`StageHub`).

### 2026-12-15 — Letreiro no resultado da batalha e placa do Digimon com efeitos

**Escolha:** o responsável escolheu, num mock com três opções de cada, o Letreiro A para vitória e
derrota, a placa "Barra viva" e a imunidade em branco. O resultado de batalha deixou de ser o
Carimbo: é uma palavra em SVG (`OutcomeWord`), Saira 900 itálico com face em degradê e dois
contornos, na faixa do chefe, no resultado de cada batalha de Hunt e na derrota do Hub. O Carimbo
ficou só no relatório da Hunt e no desfecho do ovo. Nome, barra de HP e efeitos de cada lutador
viraram uma placa do canvas (`plates.ts`): moldura azul ajuda, vermelha atrapalha, branca é
imunidade; o desenho dentro diz o quê.

**Armadilhas:**

- `font-size` no `<svg>` muda o `em` dele: com `--word: 1em` resolvido ali, a palavra saía do
  tamanho da fonte do SVG e não da faixa. As propriedades de fonte ficam no `text`.
- A palavra é desenhada cinco vezes no SVG, todas fora da árvore de acessibilidade; o texto de
  verdade vai num `visually-hidden`, que é também o que os testes leem.
- Batalha de farm também tem efeito (um Betamon reduz DEF). O lugar dos ícones é reservado por
  lutador, com `markedIn(log)`, e não pelo modo da cena.
- O nível antes do nome alargou a placa do inimigo. Na Hunt o cabeçalho empurra as placas de uma
  fileira para a mesma altura, e um nome cobria o outro; nomes longos já colidiam antes. A placa
  de baixo desce (`plateDrops`), contando também o vizinho caído, para nada pular quando ele some.
- Os ícones de efeito saem de `pnpm --filter @dmi/assets sprites --icons`, numa fileira só
  (`/icons/status.webp`, célula de 26px); `statusArt` em `packages/content` diz qual é qual.
- No celular, depois de uma derrota, o aviso "A equipe está parada no Hub" do cabeçalho cobria o
  resultado. Abaixo de 560px o Hub começa mais embaixo e os retratos da equipe saem.
- Para conferir no navegador: o ticker do PixiJS segura o `drawFrame` antigo depois de um HMR, então
  recarregue a página. Congelar `Date.now` segura o palco para uma captura, mas cada resposta do
  servidor reacerta o relógio e o palco anda; numa Hunt, que consulta mais, copie o nó em vez de
  congelar.

**Onde:** `apps/web/src/battle/OutcomeWord.tsx`, `plates.ts`, `field.ts` (`plateLift`,
`plateDrops`), `staging.ts` (`effectsOn`, `markedIn`), `BossShow.tsx`, `index.css`
(`.outcome-word`), `layout.css` (`.boss-title`), `tools/assets/src/icons.ts`
(`writeStatusSheet`), `packages/content/src/art.ts` (`statusArt`).

### 2026-12-15 — Relógio do chefe liso, palco que espera o desfecho e espólio que chega antes de contar

**Escolha:** três acertos de encenação pedidos pelo responsável, todos só no cliente.

- **Relógio do chefe.** O servidor soma a batalha e o descanso dela ao relógio só no acerto, e o
  `nextBattleAt` do estado é o instante até onde o valor acertado já conta. O relógio na tela é
  `bossClocks[mapa] + agora − nextBattleAt` enquanto há batalha de farm em curso, redesenhado na
  virada de cada segundo (`useBossClock`), e não num `setInterval` solto.
- **Farm depois do chefe.** O palco segura o desfecho inteiro e a batalha comum seguinte é
  encenada do começo, atrasada (`lagMs` na cena), em vez de pega em andamento. Isso derruba o
  padrão da entrada de 2026-12-14. O atraso é devolvido nos descansos: cada um encolhe até o
  mínimo de uma pausa de 0,3 s mais a caminhada, e em poucas batalhas o palco volta ao horário.
- **Espólio.** Os números do cabeçalho mostram o total menos o que ainda está voando; cada ícone
  soma a parte dele ao pousar (`useStageLoot`).

**Armadilhas:**

- O relógio travava 2 s e pulava 2 s a cada batalha porque o cliente zerava a parte corrida
  durante o descanso, que o servidor já tinha contado.
- A diferença entre o relógio do cliente e o do servidor era tirada só do instante da resposta, e
  cada resposta lenta empurrava o relógio. Agora ela fica presa à janela do pedido (entre o envio
  e a chegada).
- Numa derrota de farm o relógio do chefe recua o tempo da batalha perdida: o servidor não conta
  essa batalha. É regra, não defeito do relógio.
- Enquanto o palco está atrasado o servidor pode acertar uma batalha inteira que o palco nunca
  mostrou. A cena seguinte leva `from`, e a equipe caminha as paradas puladas de uma vez.
- O rendimento mostrado no cabeçalho também espera o desfecho (`paidRef`), senão os bits do chefe
  subiriam atrás da faixa de vitória.

**Onde:** `apps/web/src/battle/show.ts` (`stageScene`, `walkWindow`), `walk.ts` (`from`),
`game/Game.tsx` (`bossClockOf`, `apply`), `game/stage-head.tsx` (`useBossClock`),
`game/stage-loot.tsx` (`useStageLoot`).

### 2026-12-15 — Batalha de farm no mapa real, em trechos

**Escolha:** o caminho do mapa deixou de ser um chão liso sem fim com enfeites nas bordas e passou
a ser o próprio mapa pintado do bioma, andado em trechos (`mapArt.stretches`); isso substitui as
fileiras de enfeites da entrada de 2026-12-14. A Montanha saiu do bioma de caverna para o
`windBiome`. O responsável decidiu no mock: mapa e Digimon na mesma escala, 1,00× no PC e 0,75× no
celular, e a troca de trecho sem véu claro ("flashbang"): a caminhada da última parada dura 1,7 s
e o trecho seguinte se dissolve por cima. Um palco maior que o recorte (1024 × 640) amplia, porque
mostrar além dele pediria recortar mais chão para todo mundo.
**Armadilhas:**

- Árvore do mapa tem a sombra pintada no chão. Tirar só o objeto que cobre um lutador deixa a
  sombra órfã; o certo é começar o trecho uma parada adiante. O preparo avisa quantos objetos
  cada trecho deixou de fora ("left out"), e o número bom é zero.
- A caixa de um objeto é metade vazia. Recortar cada desenho no que ele pinta cortou a memória dos
  objetos pela metade (Montanha: de 16 para 8 MB no total) sem mudar nada na tela.
- O trecho seguinte só carrega nos últimos 2,5 s da batalha (`AHEAD_MS`), e não na batalha
  inteira: segurar dois trechos por uma luta toda levava o pico da Montanha a 34 MB.
- A grade de 64 px que aparece no chão da Geleira com o contraste forçado é da arte original, não
  emenda dos blocos de 256 px.
- O cliente não sabe do DNA de uma vitória antes do acerto. O espólio voa quando o rendimento do
  mapa cresce, uns 0,8 s depois do fim da luta, já no começo da caminhada.
- No celular o cabeçalho empilha em linhas sobre os inimigos; o centro da luta desce para 70% da
  altura do palco, até onde o recorte do caminho ainda cobre a vista (`fieldOf`).
- O tamanho por estágio (`stageScale`) é provisório e meu, não do game design (DEV-50). A altura
  nativa do `especies.json` e a escala do `visual-configs.json` não servem de medida: o que bate
  com o olho é o peso do desenho (raiz dos pixels opacos do quadro parado).
- Para olhar uma luta longa sem mexer numa conta de verdade: conta de teste pelo admin, Digimon no
  nível 60 e, na Hunt, uns 30 tickets (com poucos ela acaba em 10 s).
  **Onde:** `packages/content/src/art.ts` (`mapArt`, `walkFrame`, `fightSpots`),
  `tools/assets/src/maps.ts` (`prepareWalk`), `apps/web/src/battle/walk.ts`, `mapStage.ts`,
  `life.ts`, `field.ts`, `game/stage-options.tsx`, `game/stage-loot.tsx`.

### 2026-12-14 — Batalha de chefe encenada com atraso, só no cliente

**Escolha:** o chefe abre com um corte VS de 2,25 s, e o cliente só fica sabendo dele ~1,1 s antes
do começo (o estado chega 0,8 s depois do fim da batalha anterior, e o descanso é de 2 s). Em vez
de mexer no descanso, que é regra aprovada, o palco encena a luta atrasada: `stageScene` soma o
atraso ao `startsAt` da cena e o servidor segue decidindo tudo no relógio dele. Depois da luta o
chefe de farm segura o palco pelo desfecho (4,4 s) mesmo com o estado já adiante; as batalhas
comuns que o farm lutou nesse meio são pegas em andamento. Uma Hunt leva o mesmo atraso por
todas as batalhas dela (só a primeira tem corte) e o relatório espera a última sair do palco.
**Armadilha:** estado que muda antes do fim real da luta é ação do jogador (parar, trocar de
mapa, desistir) e toma o palco na hora; segurar a cena aí mostraria uma luta fantasma. O laço
que pede a próxima batalha compara com a cena do estado, não com a do palco, senão para de pedir
enquanto o palco segura o chefe. Os ganhos do desfecho saem do `sinceLastVisit` da resposta que
acerta o chefe. A ordem das skills nas placas é lida das sequências do próprio registro
(`castOrder`), porque os slots do registro contam só quem está vivo e não batem com os da equipe.
O `ResizeObserver` não existe no jsdom: o show mora dentro do `PixiBattle`, atrás da mesma
costura `Battle` que os testes trocam.
**Onde:** `apps/web/src/battle/show.ts` (`stageScene`, `showAt`), `BossShow.tsx`, `field.ts`,
`staging.ts` (`energyAt`, `sequenceAt`, `energySparks`), `game/Game.tsx`.

### 2026-12-14 — Enfeites do caminho em fileiras, peças soltas de verdade

**Escolha:** cada lado do caminho tem duas fileiras, e nenhum objeto cobre outro: na mesma
fileira cada um começa onde o anterior termina, e entre fileiras quem tocaria a caixa de outro já
posto cede a vez (checado também contra o bloco anterior inteiro, para o resultado não depender de
até onde se olha). O leiaute recomeça a cada bloco de 1760 px de chão. Objeto de outro bioma pode
ser recolorido no tom do mapa (`walk.tint`). Detalhes de chão (`walk.details`) são só coisas
planas (grama, capim), sob os Digimon e nunca sob um objeto.
**Armadilha:** detalhe que não é plano (pedrinha, moita) desenhado por baixo faz a árvore parecer
plantada em cima da pedra. A visão de cima em escala menor esconde isso: confira no jogo.
Peça de bioma em `assets/mapas/objetos` pode ser pedaço de um muro que se encaixa
nos vizinhos (`aco_mi_04`, `07`, `10`): sozinha vira caixa de borda reta. Antes de usar uma peça,
olhe ela sozinha numa folha de contato. Nomes com hangul não servem em URL; o arquivo sai
numerado (`<mapa>-decor-<n>.webp`).
**Onde:** `apps/web/src/battle/staging.ts` (`walkDecor`), `PixiBattle.tsx` (`LANES_PX`),
`packages/content/src/art.ts`, `tools/assets/src/maps.ts` (`prepareDecor`).

### 2026-12-14 — Ação do admin que acontece no campo fecha a janela

**Escolha:** chamar o chefe, voltar da ausência e chocar agora fecham o painel e avisam numa placa
no pé do campo (`notify` em `Game.tsx`), porque o que importa acontece atrás da janela e o
primeiro golpe se perdia enquanto ela era fechada à mão. Os números de Itens e DNA e de Conta não
valem na hora: viram rascunho e uma barra manda os comandos um a um ao salvar.
**Armadilha:** `position: sticky` dentro de um rolador com padding gruda abaixo do padding, e o
conteúdo aparece por cima das abas; elas sobem o mesmo tanto (`top` e margem negativos). Com
movimento reduzido a animação zerada deixa o aviso no último quadro, invisível, então lá ela sai.
**Onde:** `apps/web/src/game/admin.tsx`, `Game.tsx`, `layout.css` (`.admin-tabs`, `.stage-toast`).

### 2026-12-14 — Os enfeites do caminho respeitam a área da luta

**Armadilha:** os Digimon ficam puxados para baixo à esquerda da linha da caminhada (o inimigo do
slot 3 a uns 230 px dela), e um objeto alto ali sobe para dentro da luta; numa camada abaixo dos
Digimon ele ainda parecia passar por baixo deles. Agora os objetos ficam na camada dos Digimon,
ordenados pelo pé, e cada lado tem a sua faixa em pixels de tela (`LANES_PX`); embaixo à esquerda,
quanto mais alto o objeto, mais longe (`walkDecor`). A sombra pintada no chão da floresta vinha das
árvores do mapa: o chão é uma peça de grama sem sombra e cada objeto lança a própria.
**Regra:** emendar o chão em si mesmo eixo por eixo (`seamless` em `maps.ts`); a máscara quadrada
de antes deixava a costura do meio à mostra perto das bordas.
**Onde:** `apps/web/src/battle/staging.ts`, `PixiBattle.tsx`, `tools/assets/src/maps.ts`.

### 2026-12-14 — A Saira Condensed não tem algarismos tabulares

**Armadilha:** `font-variant-numeric: tabular-nums` não faz nada na fonte de títulos ("1111" mede
24 px e "8888" 37 px em 19 px). Um número que conta ou um relógio que anda muda de largura e empurra
o que vem depois; no topo do palco isso tremia a cada caminhada. Lá cada algarismo tem caixa própria
de 0,5 em (`Steady` em `stage-head.tsx`).

### 2026-12-14 — O rendimento é do mapa, guardado no servidor; o registro do farm saiu

**Regra:** sobre a batalha só ficam o nome do mapa, o rendimento do mapa e o chefe a caminho, sem
selos; cada um abre um balão curto (`Peek`), não uma janela. O rendimento mora em `farms.earnings`:
o acerto soma, a troca de mapa zera e o Hub não, para sobreviver a recarregar e contar o que rendeu
com o jogo fechado. A fila de ovos de chefe foi para a tela de Ovos. Decisões do responsável.
**Armadilha:** o selo de "Derrota" vinha da lista de visitas do registro; agora é `defeatAfter`, e a
última resposta com novidade decide.
**Onde:** `apps/web/src/game/stage-head.tsx`, `apps/server/src/game/state.ts`, migration 0024.

### 2026-12-14 — Entre batalhas o chão anda, não os inimigos

**Regra:** a batalha `index` acontece na parada `index` de um chão sem fim que corre na diagonal da
equipe (`walks` no manifesto); no último segundo do descanso o chão anda até a parada seguinte e os
inimigos ficam presos a ela. Inimigos deslizando com o mapa parado pareciam
falsos (pedido do responsável). A batalha vencida já sabe quando começa a próxima (`REST_MS` depois
do fim), então a caminhada começa antes de o estado novo chegar e continua sem salto.
**Armadilha:** o primeiro desenho cortava uma faixa do mapa real e fundia o fim no começo; o
responsável não quis fusão, e o mapa real punha parede e buraco preto sob os Digimon. Como os biomas
não se repetem (cada peça de 512 px é única), o chão é um quadrado liso do bioma tornado sem emenda
(`prepareGround`: ele sobre si mesmo deslocado meio lado) e rola para sempre numa `TilingSprite`.
Objetos do bioma (`walk.decor` em `mapArt`) ladeiam o caminho, a mais de `WALK_LANE` da linha da
equipe, sempre os mesmos por trecho (`walkDecor`). Na montanha só uma peça de 512 px é lisa o bastante.
**Onde:** `apps/web/src/battle/staging.ts`, `PixiBattle.tsx`, `tools/assets/src/main.ts` (`--maps`
refaz só os mapas).

### 2026-12-14 — A caminhada entre batalhas tem teto de memória próprio

**Regra:** os aliados caminham entre as batalhas (o chão anda com eles: ver a entrada do caminho).
**Armadilha:** contar a tira de caminhada no teto de 2,4 MB do farm encolhia 24 espécies na batalha
(o Devimon caía de 1 para 0,83). A caminhada só existe no lado aliado (`nw`) e tem teto próprio de
0,8 MB, reduzindo só a si mesma; as tiras de batalha ficam idênticas.
**Onde:** `tools/assets/src/main.ts`, `apps/web/src/battle/PixiBattle.tsx`.

### 2026-12-14 — Batalha curta não pode cair no buraco da nova tentativa

**Armadilha:** o fim de cada batalha do farm pede o estado 800 ms depois e arma uma nova tentativa
em 4 s. O fim da batalha seguinte era ignorado enquanto essa tentativa esperava; uma batalha de menos
de uns 2,8 s terminava sem ninguém pedir a próxima, e o palco ficava parado até a checagem de 30 s.
Por isso o intervalo parecia variar. O fim de uma batalha nova cancela a tentativa pendente da
anterior. O servidor não erra aqui: 150 pedidos simulados trouxeram a batalha seguinte todas as vezes.
**Regra:** o servidor só soma a batalha e o descanso ao relógio do chefe quando a batalha fecha
(HUNT5), então o cliente conta a parte da batalha em curso para o relógio andar de segundo em segundo.
**Onde:** `onEnd` e `bossClockAt` em `apps/web/src/game/Game.tsx`.

### 2026-12-14 — A janela flutuante só fecha quando o jogador a fecha

**Regra:** clicar fora não fecha mais a janela (pedido do responsável): só o X, a mesma porta do menu
ou Esc. Viajar para outro mapa ou entrar numa Hunt fecha a janela, porque a ação termina no campo.
A seta que apontava para o botão saiu: ela ficava sempre na borda direita do menu e, com duas colunas,
apontava para a porta errada. A porta aberta acende em dourado.
**Armadilha:** a animação de fechar precisa do último quadro da janela, que o React já desmontou. O
fechamento passa por `document.startViewTransition` com `flushSync`, e o CSS anima
`::view-transition-old(float)`; sem a API (jsdom, navegador antigo) ou com movimento reduzido, a
janela some na hora.
**Onde:** `Game` em `apps/web/src/game/Game.tsx`, `.float` em `apps/web/src/layout.css`.

### 2026-12-14 — O Alfa 1 segue o Alpha do GDD, e a Hunt é zona de combate

**Regra:** desde a 1.3, o game design numera 0.x como o seu MVP (congelado na 0.54) e 1.x como
Alpha/Beta. O Alfa 1 deste projeto segue a série 1.x (decisão do responsável); o texto que a 1.x
"preserva na baseline" vale só para as formas ainda sem ficha Alpha (DEV-44).
**Armadilha:** entrar numa Hunt parava o farm com `leftAt` na entrada, e uma Hunt de mais de 10 min
zerava os relógios de chefe pela HUNT6. A Hunt é combate: `leftAt` fica nulo durante ela e recebe o
fim da sequência.
**Onde:** `docs/SPEC.md` (Precedência), `apps/server/src/game/routes.ts`, `apps/server/src/game/state.ts`.

### 2026-12-14 — A Hunt pergunta mesmo com a aba escondida, e o relatório abre na passagem

**Regra:** enquanto `hunt.status` é `hunting`, o `Game` chama `/api/me` a cada `HUNT_LINK_MS / 2`
sem olhar o `visibilityState`; a batida normal de 30 s continua só com a aba visível. A Hunt fica fora
do farm, então o `nextAction` não pede para voltar a farmar e o palco não mostra a equipe parada.
**Armadilha:** o servidor guarda a última Hunt como `ended` até a próxima entrada. Abrir o relatório
sempre que o estado diz `ended` o mostraria a cada visita; ele só abre sozinho quando o cliente vê a
passagem de `hunting` para `ended`, e fica a um clique na tela das Hunts.
**Armadilha:** o Chrome agrupa os temporizadores de abas escondidas há mais de 5 min em um por
minuto, mais que os 20 s do `HUNT_LINK_MS`; uma Hunt longa com a aba escondida termina como
desconexão.
**Onde:** `apps/web/src/game/Game.tsx`, `apps/web/src/game/hunts.tsx`, `apps/web/src/battle/scene.ts`.

### 2026-12-14 — A Hunt acerta como o farm, e a desconexão é falta de requisição

**Regra:** a Hunt mora na tabela `hunts`, uma linha por conta, que guarda a sequência em curso e,
depois, o relatório. Não há processo em segundo plano: o mesmo acerto que trava a linha do farm acerta
a Hunt depois dele, refazendo cada batalha pela semente da Hunt e o índice. O ticket gasto e os chips
de uma vitória entram na mesma transação que avança o índice, então nenhum acerto paga a mesma
vitória duas vezes.
**Armadilha:** o servidor não vê a aba fechar, só a falta de requisições. Contar todas as batalhas
até `now` daria à Hunt o progresso offline que a HUNT10 proíbe. Só conta a batalha que termina até
`HUNT_LINK_MS` (20 s) depois da última requisição, e o cliente pergunta a cada 10 s (DEV-46).
**Onde:** `packages/game/src/hunt.ts`, `packages/game/src/farm.ts`, `apps/server/src/game/state.ts`.

### 2026-12-14 — Reserva de XP à parte, e o teste de migration com a tabela antiga

**Regra:** o Digimon guarda `level`, `xp` (o parcial do nível) e `reserve`. A `gainDigimonExperience`
corta a progressão em C(100) e põe o resto na reserva; a `gainExperience`, sem teto, segue para conta
e Tamer. Na Jogress, a média passa pela mesma função, com a soma das reservas dos dois (DEV-47).
**Armadilha:** o `insert` do Drizzle lista toda coluna da tabela, com `default` nas que faltam. Num
banco parado antes de uma coluna nova, inserir pela tabela do `schema.ts` falha com coluna
inexistente.
**Regra:** o teste de migration insere por uma `pgTable` local com o formato de antes
(`digimonBefore22`), com os nomes das colunas escritos à mão.
**Onde:** `packages/game/src/progression.ts`, `apps/server/test/migrations.test.ts`.

### 2026-12-14 — A passiva da forma é `trait`, e o Piercing Instinct sorteia no fluxo da batalha

**Regra:** no código, a passiva de uma espécie é `Sheet.trait`, um dado parametrizado por `kind` em
`packages/content`, com o comportamento em `battle.ts`. `Passive` continua sendo a do Tamer; usar o
mesmo nome misturaria as duas no motor.
**Armadilha:** cada básico de Gabumon que acerta consome um `random.next()` da semente da batalha.
Batalha com Gabumon e alvo aleatório (H22, H29) passa a sortear outros alvos que antes; teste que
fixa um sorteio precisa contar esses saques.
**Onde:** `packages/game/src/types.ts` (`Trait`), `packages/game/src/battle.ts` (`react`,
`traitDamage`, `aura`).

### 2026-12-11 — Produção atrás do Cloudflare Tunnel, e o IP do jogador vem de um lugar só

**Regra:** o servidor não publica porta: o `cloudflared` abre o túnel de dentro, e o nginx de produção
lê o IP do visitante do `CF-Connecting-IP` (`deploy/nginx-realip.conf`). O nginx _sobrescreve_ o
`X-Forwarded-For` com esse IP, e a API confia só em proxies de rede privada
(`trustProxy: 'loopback, uniquelocal'`).
**Armadilha:** `trustProxy: true` confia na cadeia inteira, e o Fastify devolve o primeiro IP dela,
que o cliente escreve: bastava trocar o cabeçalho para fugir de todo limite. E no Fastify 5 um número
(contagem de saltos) não confia em nada, então todo jogador vira o IP do nginx e divide o mesmo limite.
**Regra:** as rotas do jogo têm limite por sessão (300 por minuto, no grupo `game`), não por IP,
porque operadoras de celular põem muita gente num IP só.
**Armadilha:** a varredura de cada login apaga a conta de convidado sem sessão. No cadastro, a sessão
nova entra antes da varredura; na ordem inversa, o convidado recém-criado era apagado na mesma
transação.
**Onde:** `apps/server/src/main.ts`, `apps/server/src/auth/sessions.ts`, `apps/web/nginx.conf`,
`deploy/`.

### 2026-12-10 — O giro do Tamer acaba por temporizador, não por animationend

**Armadilha:** uma animação CSS numa aba escondida não roda, e o `animationend` não chega. Se a troca
do giro para a pose parada esperasse o evento, o Tamer ficava preso na tira do giro e sumia do palco.
O giro dura `frames / fps` e um `setTimeout` faz a troca; com menos animação pedida, não há giro.
Um sprite `span` só ganha largura dentro de um pai flex (`.sprite` usa `flex: none`).
**Onde:** `TamerFigure` em `apps/web/src/ui.tsx`.

### 2026-12-10 — O logo pintado na arte da entrada manda no enquadramento

**Regra:** o logo vem dentro da arte da entrada, então a porta não pode crescer para cima dele. As
artes são 16:9 e 9:16 com o logo na metade de cima; a porta tem no máximo 380px, para caber no vão
entre os dois Tamers da arte larga, e o aviso de erro flutua no topo da tela em vez de empurrar a
porta. O recorte fica a 30% da altura, que corta o céu vazio antes do logo. Celular deitado (até
520px de altura) não tem espaço sob o logo: a arte fica à esquerda e a porta ganha coluna própria.
**Onde:** `.entry-art`, `.entry-door` e `.entry-alert` em `apps/web/src/layout.css`.

### 2026-12-10 — Autenticação pronta para hospedar

**Regra:** o banco guarda só o SHA-256 dos tokens de sessão e de cadastro (`digest`); a migration 0020
fez o hash dos existentes no próprio SQL, sem deslogar ninguém. A sessão vence pelo banco (30 dias sem
requisição, renovada no máximo uma vez por dia) e o cookie dura 400 dias, o teto dos navegadores,
porque `requireAccount` não tem a `reply` para renovar o cookie.
**Regra:** toda mudança (método fora de GET/HEAD/OPTIONS) com `Origin` de outro host recebe 403
`cross-origin`; pedido sem `Origin` passa. O cookie Lax já barra o resto do CSRF.
**Armadilha:** a forma curta do proxy do Vite (`'/api': 'http://...'`) liga `changeOrigin` e troca o
`Host`, e a checagem de `Origin` recusa tudo no `pnpm dev`. O proxy usa `changeOrigin: false`, como o
nginx, que repassa o `Host`.
**Armadilha:** a CSP do nginx proíbe eval, e o Pixi 8 gera funções com `new Function`. O
`import 'pixi.js/unsafe-eval'` troca isso por funções estáticas (o nome engana: ele _dispensa_ o eval).
No nginx, um `add_header` dentro de um `location` anula os do `server`, por isso os cabeçalhos moram
em `security-headers.conf`, incluído em cada `location`.
**Armadilha:** o login de desenvolvimento entra na conta de qualquer nome digitado; nunca vai para a
internet. O convidado hospedado é outra porta (`GUEST_LOGIN`): id aleatório, sem volta por nome.
**Onde:** `apps/server/src/auth/`, `apps/web/security-headers.conf`, `apps/web/vite.config.ts`.

### 2026-12-10 — A janela flutuante fecha no pointerdown, menos no menu (substituída em 2026-12-14)

**Armadilha:** a janela fecha com um `pointerdown` fora dela, que chega antes do `click`. Se o menu
contasse como "fora", clicar no botão da tela aberta fecharia no `pointerdown` e o `click` reabriria
a mesma tela. O menu e as opções da placa ficam de fora do fechamento; o menu já alterna sozinho.
**Onde:** `Game` em `apps/web/src/game/Game.tsx`.

### 2026-12-09 — A cor da afinidade vem só do atributo

**Armadilha:** `[data-affinity]` define `--c` com a mesma especificidade de uma classe. Uma classe
que declara `--c: var(--free)` como padrão e vem depois no `layout.css` vence o atributo, e todo
ladrilho sai cinza. Um componente novo que pinta pela afinidade não declara `--c`; quem não tem
afinidade recebe `data-affinity="free"`.
**Onde:** `.collection-tile` em `apps/web/src/layout.css`.

### 2026-12-09 — O cartão de mapa é um botão esticado

**Regra:** o cartão inteiro leva a equipe, mas o nome do mapa segue como `h3` e um `button` não pode
conter título. Por isso o botão (`.map-hit`) é irmão do conteúdo, cobre o cartão por posição absoluta
e leva o nome no `aria-label`; o hover e o foco chegam ao resto do cartão por `:has()`.
**Armadilha:** o painel que sobe já é uma região com o título da tela. Uma seção interna com o mesmo
nome ("Itens") duplica a região; a mochila se chama "Mochila".
**Onde:** `MapsScreen` e `ItemsScreen` em `apps/web/src/game/screens.tsx`.

### 2026-12-09 — O dano lê os modificadores de antes do instante

**Armadilha:** com a H10 o modificador mais forte tira o mais fraco na hora. Se a remoção apagasse a
linha, o dano do mesmo instante não veria nem o antigo (removido) nem o novo (que a C14 ignora), e um
golpe sairia como se o alvo não tivesse debuff nenhum.
**Regra:** cada modificador guarda `appliedAt`, e a troca pela H10 ou o Cleanse só marca
`supersededAt`. Enquanto o dano resolve (`strike`), valem os aplicados antes do instante e ainda no
prazo, os substituídos agora incluídos; fora do dano, só os ativos. As curas e escudos de todas as
skills que aplicam no instante vêm antes de qualquer outro efeito, e a barra cheia só dispara depois
de todos os básicos do instante (D13).
**Onde:** `simulateBattle` em `packages/game/src/battle.ts`.

### 2026-12-09 — XP com duas casas e a fila de resgate

**Regra:** a XP de Digimon, Tamer e conta é `numeric(14,2)` lida como número (migration 0016), e
`gainExperience` conta em centésimos para não acumular erro de ponto flutuante. A média da Jogress e
o tamanho usam `ceilHundredths`, que arredonda o milésimo antes do teto: sem isso, 100,015 vira
100,01 ou 100,02 conforme o ruído do float.
**Regra:** todo ovo de chefe entra em `boss_eggs` (migration 0018), mesmo com vaga; o resgate leva os
mais antigos por `seq` até o limite de 100 ovos fora da incubadora e responde `egg-limit` quando já
está cheio.
**Onde:** `packages/game/src/progression.ts` e `evolution.ts`; `apps/server/src/game/state.ts` e
`routes.ts`.

### 2026-12-09 — Python no Windows grava CRLF e o Biome reprova

**Armadilha:** `open(p, 'w')` em modo texto no Windows troca `
` por `
`; o `pnpm check` falha no
formatador em todo arquivo tocado. Também: `toMatchObject` casa objetos aninhados só em parte, e um
teste de "relógio zerado" passou sem a implementação.
**Regra:** script que edita arquivo do repo abre com `newline=''`, ou roda `pnpm format` antes do
check. Para afirmar que um mapa de relógios ficou vazio ou exato, use `toEqual` nele.
**Onde:** qualquer edição por script; `apps/server/test/boss.test.ts`.

### 2026-12-08 — A ficha e o palco depois das fichas da 0.51

**Armadilha:** as skills da 0.51 (Silphymon, Meteormon, Lillymon) e as evoluções da Dracomon passavam
o orçamento da ficha em 1440 × 900 por 16 a 61 px. Mexer só na proporção entre básico e skill troca
uma ficha que estoura por outra: cada largura faz um texto diferente quebrar linha.
**Regra:** a dica geral das skills aparece uma vez, na linha de Editar e Trocar; os traços da espécie
(limite na equipe, Vínculo Dracônico) ficam no quadro da skill, que é largo; a coluna dos atributos
tem 230 px, a skill 2 partes contra 1 do básico, e o título longo de evolução cai para 13 px. Na
coluna da carta, de 160 px, um texto de traço vira cinco linhas e estoura por baixo.
**Regra:** a arte parada mais larga que 220 px (MegaSeadramon, Groundramon) é desenhada nesse teto, e
todo corpo desliza para dentro do palco perto da borda (`MAX_ART_WIDE` em `PixiBattle.tsx`). Os
fundos da Montanha e da Geleira são janelas de `steelBiome` e `iceBiome` em `mapArt`; o palco amplia
o fundo, então só o centro da janela aparece.
**Onde:** `apps/web/src/game/screens.tsx`, `layout.css` e `battle/PixiBattle.tsx`;
`packages/content/src/art.ts`.

### 2026-12-08 — A batalha sorteia num fluxo próprio da semente do farm

**Armadilha:** dar à batalha o gerador do farm, ou derivar a semente dela no mesmo fluxo dos
encontros e drops. Cada alvo sorteado (H22, H29) mudaria todos os sorteios seguintes do farm, e as
batalhas e recompensas já testadas e encenadas mudariam de valor.
**Regra:** `simulateBattle` recebe uma semente; o farm a deriva como `<semente>:<índice>:battle`,
separada do que sorteia encontros, chefe e drops. Mesma semente, mesmo registro, no servidor e na
encenação.
**Onde:** `settleFarm` e `nextFarmBattle` em `packages/game/src/farm.ts`; `simulateBattle` em
`packages/game/src/battle.ts`.

### 2026-12-08 — A Fragmentação é uma cláusula do dano, não um efeito

**Armadilha:** modelar a Fragmentação (H23, H28) como um efeito à parte. A skill de Rookie tem um
efeito só (H14), e o esquema recusa outro; um efeito à parte também teria de achar de novo o alvo
que sobreviveu ao dano.
**Regra:** `fragmentation` fica dentro do efeito `damage` e cai em cada alvo que sobreviveu aos
golpes. Mesmo caminho para a Retaliação e os outros modificadores de um dano.
**Onde:** `Effect` em `packages/game/src/types.ts`; `packages/content/src/schema.ts`.

### 2026-12-08 — Trocar id salvo que é chave ou mora dentro de jsonb

**Armadilha:** um `UPDATE` direto do mapa em `boss_wins` fere a chave `(account_id, map)` quando a
conta já tem vitória no id novo; e o `jsonb_agg` que reescreve os pais da Jogress devolve NULL para
uma lista sem elementos, então rodar em toda linha estraga o que não precisava mudar.
**Regra:** a vitória vai para o id novo com `ON CONFLICT` guardando a data mais recente, e a antiga
sai depois. A troca dentro do jsonb só roda nas linhas que citam uma espécie que saiu
(`provenance @> ANY (...)`).
**Onde:** `apps/server/drizzle/0015_maps_species_051_data.sql`.

### 2026-12-08 — Migration de dados se testa num banco parado na anterior

**Armadilha:** confiar no PGlite dos testes, que roda todas as migrations num banco vazio. Uma
migration de dados passa sem tocar em linha nenhuma.
**Regra:** copiar as migrations até a anterior para uma pasta temporária, com o journal cortado,
migrar até ali, inserir as linhas no formato antigo e só então rodar a pasta real.
**Onde:** `apps/server/test/migrations.test.ts`.

### 2026-12-08 — Sem mapa extra para as linhas iniciais

**Armadilha:** manter Vento e Terra como mapas provisórios fora da cadeia, para as linhas iniciais
terem DNA no farm. Os Mapas 2 e 3 da 0.51 não trazem essas linhas (DEV-23).
**Decisão:** o responsável quer o alfa só nos mapas aprovados. As linhas iniciais vêm do grupo
inicial e do ovo do parceiro na trilha do Tamer, e o farm, a vitória e o relógio de chefe salvos em
`wind` e `earth` foram para `mountain` e `glacier`, na mesma posição da cadeia.
**Onde:** `maps` em `packages/content/src/world.ts`; `0015` em `apps/server/drizzle/`.

### 2026-12-08 — Sem fantasma na saída do golpe; o campo baixo junta os lutadores

**Regra:** o golpe toca inteiro e troca seco para o parado, que recomeça do primeiro quadro
(`poseStartedAt` do parado). O cruzamento de 180 ms da entrada de 2026-12-05 foi retirado: a arte
termina o golpe numa pose diferente do parado, e o último quadro esmaecendo por cima virava uma
imagem dupla visível. Não reponha um cruzamento sem uma arte de transição.
**Regra:** os lutadores ficam numa faixa central de no máximo 1,9 × a altura do campo
(`FIELD_ASPECT`); com um painel aberto o campo fica baixo e largo, e as posições em fração da largura
inteira os espalhavam. Abaixo de 320 px de altura eles crescem até 20%.
**Armadilha:** o cliente só sabe que o farm parou por derrota pelo `sinceLastVisit.defeated` da
resposta que trouxe a derrota; o campo usa a última entrada da sessão, então depois de recarregar a
página a mesma parada aparece como Hub.

### 2026-12-08 — A moldura do retângulo é a arte pintada; a ficha cabe sem rolar no PC

**Regra:** o retângulo de Digimon é a moldura de `assets/molduras/` por cima de duas camadas (janela e
painel), posicionadas em porcentagens do recorte que `tools/assets/src/card-frames.ts` faz. As quatro
molduras têm o mesmo desenho; trocar a arte por outra de geometria diferente exige medir de novo o
recorte e as porcentagens de `.member-window` e `.member-panel`.
**Armadilha:** as cores das molduras invertem as antigas (Vaccine é verde, Data é azul), e os tokens
de afinidade seguiram a arte. O canvas usava esses tokens para cura e escudo; os números ganharam
cores próprias (`float-heal`, `float-shield`) e não mudaram.
**Regra:** a ficha da equipe cabe no painel de 1440 × 900 sem rolagem (palco a `20dvh` com painel
aberto, atributos só nas pontas do losango). Conteúdo novo na ficha precisa caber nesse orçamento ou
ir para outra tela; no celular a ficha rola.

### 2026-12-05 — O golpe toca inteiro; a sombra é o próprio quadro; o contorno some com o serrilhado

**Armadilha:** a janela de 600 ms do básico cortava animações de 0,8 a 1,6 s no meio do salto, e o
Digimon "teleportava" de volta ao parado. A sombra pronta de `digimon-sombra` só existe para o parado,
então ficava parada no chão enquanto o Digimon pulava.
**Regra:** o básico toca a animação inteira numa janela de 900 ms (o mais rápido repete a cada 1,2 s),
com o golpe a uns 40% dela, e a saída de uma ação cruza com a pose seguinte por 180 ms (`StagedFighter.from`); a entrada não,
porque a ação abre na postura do parado e o cruzamento só dobraria o desenho.
A sombra é o quadro atual pintado de preto, achatado e deitado para a direita como a das árvores do
fundo, com a base presa no chão pelo `trim`: pula, golpeia e cai junto. Inclinada pouco, ela ficava
escondida atrás do corpo. Cada quadro sai com um contorno escuro de um pixel da arte, que
esconde a escada do desenho ampliado. Sem avanço no golpe nem ícone de afinidade sobre o nome.
**Onde:** `apps/web/src/battle/staging.ts` e `PixiBattle.tsx`; `tools/assets/src/sheet.ts`.

### 2026-12-05 — A folha de andar abre com o parado; a arte vai na resolução original

**Armadilha:** tirar o parado espalhando 8 quadros pelas 16 linhas da folha de andar. As linhas
`0..quadrosParado-1` são o Digimon parado e o resto é o passo, então o idle misturava os dois e o
Digimon "andava" entre os golpes. A escala 0,7 também saía cara: a batalha desenha um rookie maior que
os ~80 px da arte, e a redução voltava ampliada como borrão e contorno serrilhado.
**Regra:** o parado usa só as primeiras `quadrosParado` linhas. Cada faixa guarda a própria `scale`
e sai em 1, com alfa sem perda; golpe, skill e queda recortam cada quadro pelo próprio desenho
(`trim`, que o PixiJS lê como textura aparada), e a espécie que passa de 2,4 MB no farm sai de novo na
escala que cabe. A redução é em laço, e o preparo falha se nada couber: o recorte e o contorno
afastam a memória do quadrado da escala, e um corte só deixava o Growlmon com 2,52 MB. Os tiles de `assets/mapas/<bioma>/t` se chamam
`coluna_linha`, não `linha_coluna`.
**Onde:** `tools/assets/src/sheet.ts`, `main.ts` e `maps.ts`; `apps/web/src/battle/PixiBattle.tsx`.

### 2026-12-05 — O painel de admin acerta antes e depois do comando

**Armadilha:** mudar o banco direto e esperar o próximo pedido. Chocar agora e simular ausência só
viram resultado num acerto, e o cliente encena a batalha seguinte pela semente e pelo índice.
**Regra:** cada comando roda na transação do acerto: acerta, muda a conta, acerta de novo no mesmo
instante e devolve a soma dos dois relatórios. Chocar agora põe `readyAt` no agora; a ausência recua
os instantes do farm, da conta e da incubadora; o chefe agora enche o relógio do mapa e avança o
índice até o primeiro sorteio que acerta (`bossBattleIndex`), sem estado novo no farm. As rotas só
existem com `ADMIN_TOOLS`, recusado em produção como o `DEV_LOGIN`.
**Onde:** `apps/server/src/admin/routes.ts`; `packages/game/src/farm.ts`.

### 2026-12-05 — Um relógio de chefe por mapa, zerado pela ausência no acerto

**Armadilha:** zerar o relógio nas rotas (Hub, troca de mapa), como na fase 9. A HUNT6 pausa ao sair e
só zera pela ausência, e a ausência só se vê no acerto seguinte.
**Regra:** o farm guarda `boss_clocks` (mapa → tempo) e `left_at`. Só o relógio do mapa em farm anda;
um relógio zerado sai do objeto. O `bossClocksAfterAbsence` zera todos quando o pedido chega mais de
1 min depois do anterior ou com a equipe parada há mais de 10 min; o `settleFarm` e o acerto sem equipe
o chamam, e as rotas só marcam `left_at`. A
migração copiou o relógio único para o mapa em farm, em duas migrations pelo mesmo motivo da `0007`.
**Onde:** `packages/game/src/farm.ts`; `0013` e `0014` em `apps/server/drizzle/`.

### 2026-12-05 — O custo de tokens vem do contexto acumulado, não das revisões

**Armadilha:** atribuir o consumo às revisões repetidas. De 1º a 5/12, uma conversa só fez 1.948
chamadas com ~357 mil tokens de contexto em média (pico de 965 mil); os subagentes somaram 3,5% do
total. Cada leitura volta a custar em toda chamada seguinte, e ler o GDD e as fórmulas inteiros
(~130 mil tokens, 85% registro) numa conversa já cheia multiplica isso.
**Regra:** uma tarefa por conversa; a conferência de game design lê o diff do PR, e o inventário roda
num subagente que devolve só a tabela. A separação entre regra vigente e histórico está no DEV-29.
**Onde:** skill local `game-design-intake` (`.claude/skills/` fica fora do git); DEV-29 em
`docs/GAME-DESIGN-FEEDBACK.md`.

### 2026-12-04 — A primeira eclosão é um instante, não um flag

**Armadilha:** guardar "já chocou" como booleano. O acerto simula batalhas de antes e de depois da
eclosão no mesmo pedido, e o cliente encena a batalha seguinte sozinho.
**Regra:** a conta guarda `first_hatch_at`, o `readyAt` do primeiro ovo. Cada batalha usa os pesos de
depois da eclosão quando começa nesse instante ou depois (PVE14); o estado leva o instante ao cliente.
Enquanto o instante é nulo, o cliente usa o `readyAt` do ovo na incubadora: o servidor só choca no
pedido seguinte, mas data a eclosão nesse `readyAt`, e a encenação precisa chegar à mesma batalha. A
migration marca o instante da migração para quem tem Digimon criado depois da conta (os iniciais
nascem na mesma transação dela).
**Onde:** `commonEnemies` em `packages/game/src/farm.ts`; `hatchReady` em `apps/server/src/game/state.ts`;
`farmScene` em `apps/web/src/battle/scene.ts`.

### 2026-12-04 — O boss de Farm é uma rolagem da batalha, não um instante guardado

**Armadilha:** guardar um flag "boss pendente" depois da rolagem do HUNT5. O cliente encena a batalha
seguinte sem passar pelo acerto, e os dois divergiriam.
**Regra:** o farm guarda só `boss_clock_ms`, o tempo de farm online do ciclo. Com o ciclo completo, a
batalha online seguinte rola 66% pela semente do farm e pelo índice da batalha; acertando ou não, o
relógio zera. O cliente e o acerto chegam à mesma batalha pelo mesmo estado. O `next_boss_at` da fase
7 saiu; o `drizzle-kit` trata coluna nova com coluna removida como possível renomeação e pede
confirmação interativa, por isso foram duas migrations.
**Onde:** `settleFarm` e `nextFarmBattle` em `packages/game/src/farm.ts`; `0007` e `0008` em
`apps/server/drizzle/`.

### 2026-12-04 — O HP salvo dobra com a VIT1

**Armadilha:** zerar o HP das contas ou deixar o valor antigo, que passaria a ser meia barra.
**Regra:** a migration dobra o HP guardado, o que mantém a fração; o servidor limita o HP ao máximo ao
carregar o farm e ao ler o estado, porque `round(2 × VIT)` pode ficar 1 abaixo de `2 × round(VIT)` e
um Digimon fora da equipe guarda o HP antigo.
**Onde:** `apps/server/drizzle/0009_vit_hp.sql`; `settleAccount` e `readState` em
`apps/server/src/game/state.ts`.

### 2026-12-04 — Offline é o tempo sem requisição, e o acerto decide batalha a batalha

**Armadilha:** tratar todo o tempo entre dois acertos como offline, ou como online. O servidor só
existe nas requisições; não sabe se a aba está aberta.
**Regra:** a conta guarda `last_seen_at`, a última requisição. A batalha que começa até 2 min depois
dela é online; a que começa depois é offline, rende metade, não tem chefe e gasta a cota do dia
(provisório, DEV-17). O cliente aberto pergunta pelo estado a cada batalha e a cada 30 s, e para quando
a aba some. O cliente encena sempre como online.
**Onde:** `settleFarm` em `packages/game/src/farm.ts`; `settleAccount` em `apps/server/src/game/state.ts`.

### 2026-12-04 — As poções saem em rodadas, e o descanso estica

**Armadilha:** deixar um Digimon beber tudo antes do próximo, ou uma poção por intervalo. A primeira
esvazia o estoque num só; a segunda deixa o ferido cair (DEV-20).
**Regra:** a cada 0,5 s, cada Digimon vivo abaixo do limiar bebe uma, na ordem dos slots, até passar do
limiar ou acabar o estoque; o descanso dura 3 s ou as rodadas que precisar.
**Onde:** `settleFarm` em `packages/game/src/farm.ts`.

### 2026-12-04 — A 0.45 mudou o que as contas já tinham

**Armadilha:** mudar o inventário só no código. Contas antigas guardavam `potion`, `upgrade:<linha>` e
chips de elemento, e só o Tamer escolhido.
**Regra:** a migration de dados converte: a poção vira pequena, cada item de aprimoramento vira 100 de
energia (o que custava em Data), os chips de elemento viram o evolutivo, e toda conta recebe os oito
Tamers. A tabela do DNA guarda o nome `line_data`: renomear pelo `drizzle-kit` pede confirmação
interativa, e o nome no código já é `dna`.
**Onde:** `apps/server/drizzle/0006_economy_045_data.sql`, `apps/server/src/db/schema.ts`.

### 2026-12-03 — O estilo do texto do Pixi só muda quando o valor muda

**Armadilha:** atribuir `text.style.stroke` a cada quadro, mesmo com um objeto fixo. O setter do Pixi 8
guarda um proxy no lugar do objeto recebido, então a comparação de identidade nunca acerta e a textura
do texto é medida e desenhada de novo a cada quadro.
**Regra:** troque estilo de texto só quando o valor muda; o número flutuante guarda o tipo no `label`
e só troca o contorno quando o tipo muda. A fonte do canvas carrega antes de os textos existirem
(`document.fonts.load`), porque o texto é desenhado uma vez só.
**Onde:** `apps/web/src/battle/PixiBattle.tsx`.

### 2026-12-02 — A tela do jogo é uma mesa, sem scroll e sem vocabulário de carta

**Decisão:** o visual Digivice (neon, `frame.svg`, Pixelify e Chakra Petch) saiu. A tela é uma mesa
vista de cima: feltro ardósia, poços escuros com aro fino, a equipe em retângulos claros com moldura
na cor da afinidade, dourado só no que pede ação, Saira e Saira Condensed. A regra da Pixelify de
2026-12-01 não vale mais.
**Armadilha:** o leque da equipe lembra carta, mas o jogo não é de carta. A interface não usa "carta",
"card" nem "stats".
**Regra:** a página tem `100dvh` e `overflow: hidden`; só o `.screen-scroll` rola. Coisa nova cabe na
mesa ou entra numa tela do menu. O `DESIGN.md` do `apps/web` descreve a mesa.
**Onde:** `apps/web/src/index.css`, `apps/web/src/layout.css`, `apps/web/src/game/`.

### 2026-12-02 — O PowerShell estraga UTF-8 ao reescrever arquivo

**Armadilha:** `Get-Content` e `Set-Content` do PowerShell 5.1 leem e gravam na página de código do
sistema; um arquivo com acento volta com "Ã§" no lugar de "ç".
**Regra:** para reescrever arquivo, use a ferramenta de edição, Python ou `[IO.File]::ReadAllText` e
`WriteAllText` com UTF-8.
**Onde:** qualquer script de edição em lote.

### 2026-12-02 — Id de conteúdo que sai do jogo leva migration de dados

**Armadilha:** tirar do conteúdo um id que o banco guarda. A conta do grupo Impmon com a Ai ativa
ficava sem passiva, sem nome e sem retrato, e nunca liberava o segundo Tamer.
**Regra:** id de espécie, grupo inicial ou Tamer que sai ou muda de nome ganha uma migration de dados
no mesmo PR. O grupo Impmon foi para o Tamers, a Ai virou Takato e o Mako virou Henry, com os níveis
mantidos.
**Onde:** `apps/server/drizzle/0002_rename_magnaangemon.sql`, `0004_retire_impmon_group.sql`.

### 2026-12-02 — A encenação lê a janela da skill do registro

**Armadilha:** tirar a duração da pose de skill da ficha. O Ken encurta a janela em 20%, a pose
passava do fim real, e dois aliados apareciam em skill ao mesmo tempo.
**Regra:** o `skillStart` traz `endsAtMs`, já com o ritmo do Tamer, e o `frameAt` usa esse valor. Um
atordoamento depois de a skill aplicar também corta a pose: o GDD interrompe o executor em animação
(C15), e só o efeito já aplicado fica.
**Onde:** `startNextSkill` em `packages/game/src/battle.ts`; `apps/web/src/battle/staging.ts`.

### 2026-12-02 — O resultado do boss fica guardado à parte da cena

**Armadilha:** mostrar o resultado enquanto a cena do boss está na tela. O `me()` que roda 800 ms
depois do fim já encena a batalha seguinte, e o resultado sumia antes de ser lido.
**Regra:** o `onEnd` de uma cena de boss guarda o resultado por `BOSS_RESULT_MS`, independente da cena.
**Onde:** `apps/web/src/game/Game.tsx`.

### 2026-12-02 — O boss intermitente é sorteado no farm, e o nulo também é um sorteio

**Armadilha:** sortear o próximo boss na rota que manda a equipe ao mapa. O cliente refaz a batalha
corrente com `nextFarmBattle` antes de o servidor guardar qualquer coisa, e uma conta parada no Hub não
pode ter boss marcado.
**Regra:** `farms.next_boss_at` nulo quer dizer "sorteie a partir da próxima batalha", com a semente
`<farm>:boss:<índice>`; o motor resolve o nulo igual no servidor e no cliente, e o acerto grava o valor.
Trocar de mapa e ir ao Hub zeram o campo; trocar equipe ou Tamer não. O boss ocupa um índice de
batalha como qualquer outra.
**Onde:** `bossTime` em `packages/game/src/farm.ts`; `apps/server/src/game/routes.ts`.

### 2026-12-02 — Boss no menor nível do mapa, e a barra que nunca enche

**Armadilha:** o Greymon nível 10 da fase 3 aparecendo sozinho no farm. Metade das duplas iniciais só
vence perto do nível 10 da equipe, e cada derrota manda a equipe ao Hub e para o farm, inclusive
offline. Mesmo no menor nível, a luta de boss dura menos que os ~10 s que a barra leva para encher, e
nenhuma skill sai (DEV-03).
**Regra:** o boss fica no menor nível do mapa até o game design definir as fichas; o teste do conteúdo
garante que toda dupla inicial, com qualquer Tamer, vence o primeiro boss com HP cheio. Para ver uma
skill na tela, desacelere o relógio da página com um `initScript` que reescreve `Date.now` e baixe o
`ENERGY_CAPACITY` só na cópia local, sem commit.
**Onde:** `packages/content/src/world.ts`, `packages/content/test/world.test.ts`.

### 2026-12-02 — O AGENTS.md é a fonte; o CLAUDE.md só importa

**Armadilha:** apontar o `CLAUDE.md` para o `AGENTS.md` com um link em markdown. O Claude Code não
segue link: as regras do projeto somem da sessão. E ele só lê o `AGENTS.md` sozinho quando não existe
`CLAUDE.md`.
**Regra:** as regras dos dois agentes (Claude Code no desenvolvimento, Codex no game design) ficam no
`AGENTS.md`. O `CLAUDE.md` abre com `@AGENTS.md`, que carrega o arquivo inteiro, e guarda só o que é do
Claude. As skills de fluxo ficam em `.agents/skills/`, que o Codex descobre sozinho; o Claude Code não
varre essa pasta e chega a elas pelos caminhos escritos no `AGENTS.md`.
**Onde:** `AGENTS.md`, `CLAUDE.md`, `.agents/skills/`.

### 2026-12-02 — O histórico do game design é o git

**Armadilha:** guardar uma cópia inteira de cada revisão do GDD. São mais de mil linhas por revisão,
com regras já substituídas, e uma busca no repositório devolve a regra velha junto com a vigente. O
`DMI.rar` repetia, em binário, as mesmas revisões de `archive/`.
**Regra:** `archive/` guarda as revisões 0.1 a 0.39, de antes do repositório, e não cresce mais; o
`.ignore` tira a pasta da busca padrão do ripgrep, que os dois agentes usam. Da 0.40 em diante, cada
revisão é um PR que reescreve os dois documentos vigentes, e o git e a seção 14 do GDD são o
histórico. O `.rar` saiu.
**Onde:** `.ignore`, `docs/game-design/`.

### 2026-12-01 — O Biome formata markdown e achata frontmatter

**Armadilha:** o `pnpm format` (Biome 2.6.9) também formata `.md`. Num frontmatter YAML com chaves
aninhadas, ele tira a indentação e as chaves caem para o nível de cima, o que estragou o `DESIGN.md`.
**Regra:** os arquivos do Impeccable (`apps/web/DESIGN.md` e `apps/web/.impeccable/`) ficam fora do
Biome; o resto dos docs segue formatado por ele.
**Onde:** `files.includes` em `biome.json`.

### 2026-12-01 — A fonte pixel só a partir de 20px

**Armadilha:** usar a Pixelify Sans em números, abas e botões. Abaixo de 20px ela funde 5 com S, C com
O e G com 8: "15 bits" vira "1S bits" e "Coleção", "Ooleção".
**Regra:** a Pixelify fica no apelido, no resultado da batalha e em títulos grandes; números, abas,
botões, títulos de painel e os números flutuantes do PixiJS usam a Chakra Petch.
**Onde:** `apps/web/src/index.css`, `apps/web/src/layout.css`, `apps/web/src/battle/PixiBattle.tsx`.

### 2026-12-01 — O canvas do PixiJS não acompanha o palco sozinho

**Armadilha:** confiar no `resizeTo`. Ele só escuta o resize da janela; quando uma tela abre e o palco
encolhe, o canvas fica no tamanho antigo e vaza da moldura.
**Regra:** um `ResizeObserver` no elemento chama `app.queueResize()`, e o palco corta o que sobrar.
**Onde:** `apps/web/src/battle/PixiBattle.tsx`, `.stage-view` em `layout.css`.

### 2026-12-01 — A recompensa do chefe espera o fim da encenação

**Armadilha:** aplicar o estado que `POST /api/boss` devolve. O servidor já decidiu a luta, e os bits e
o Data aparecem nos recursos enquanto a batalha ainda está sendo encenada.
**Regra:** o cliente só acerta o relógio com a resposta; o estado novo chega pelo `me()` que roda
quando a encenação termina.
**Onde:** `fightBoss` e `onEnd` em `apps/web/src/game/Game.tsx`.
**Substituída em 2026-12-02:** o boss passou a vir no farm, encenado como as outras batalhas, e a
rota `POST /api/boss` saiu.

### 2026-12-01 — Supressão do Biome não pega atributo JSX

**Armadilha:** pôr `// biome-ignore` antes de um atributo ou do `return` para manter `role="meter"`
num `div`; o Biome acusa a supressão como sem uso.
**Regra:** a barra segmentada é um `div` decorativo com um `<meter>` nativo escondido dentro, que é o
que o leitor de tela lê.
**Onde:** `Bar` em `apps/web/src/ui.tsx`.

### 2026-12-01 — O formato real das folhas de sprite

**Armadilha:** a entrada de 2026-11-30 diz que `img/parado/<nome>/0..7.png` traz uma imagem por
direção; são 8 quadros de animação, todos de frente, que a batalha diagonal não usa. As folhas
`img/digimon` têm 8 direções em colunas (a 5 é de frente para baixo-direita, a 7 de costas para
cima-esquerda); as de `digimon-skill` e `digimon-queda` têm só essas duas, na ordem costas e frente,
com a linha dos pés em `pe`. Em skills de um alvo, golpe e skill usam a mesma folha.
**Regra:** `pnpm assets` usa a folha de andar como parado, a de golpe e skill pelas `acoes` dos dados e
a de queda, recorta cada animação pela área comum dos quadros, escala 0,7, 8 quadros por animação e
grava a folha comum uma vez só. Com isso, a média fica em 1,13 MB por Digimon numa batalha de farm.
O sharp roda sem cache, senão o Windows trava os arquivos gerados.
**Onde:** `tools/assets/src/main.ts`, `tools/assets/src/sheet.ts`.

### 2026-12-01 — Ids de `especies.json` nem sempre batem com os nomes

**Armadilha:** confiar no id dos dados. Em `assets/shared/especies.json`, o id `dinohumon` tem o nome
Stingmon (Champion) e o id `stingmon` tem o nome JewelBeemon (Ultimate); `galgomon` é o Gargomon. A
entrada "Stingmon é Champion" abaixo partiu do id e achou que os dados contrariavam o anime; pelos
nomes, eles já trazem Wormmon → Stingmon → JewelBeemon.
**Regra:** o conteúdo usa ids pelo nome da espécie. O sprite de cada uma é achado pelo id dos dados
na fase de assets, com o mapeamento explícito onde os dois diferem.
**Onde:** `packages/content/src/world.ts`, `tools/assets`.

### 2026-12-01 — O Impmon começa no nível 15

**Armadilha:** dar a todo grupo inicial o nível 1. Sozinho e no nível 1, o Impmon perde para o Agumon
(Vaccine vence Virus) e para o V-mon do mapa 1, e o farm para na primeira derrota. O GDD prevê
compensação para quem começa com menos Digimon (T4), sem número.
**Regra:** cada grupo inicial tem o seu nível; o do Impmon é 15, o menor em que ele vence as três linhas
do mapa 1 no nível mínimo, e o teste do conteúdo confere isso. É provisório até o game design decidir
o T4.
**Onde:** `packages/content/src/world.ts`, `packages/content/test/world.test.ts`.

### 2026-12-01 — O relógio do básico é progresso, não horário marcado

**Armadilha:** guardar o "próximo básico" como um horário fixo. A lentidão muda só a taxa e o controle
pausa sem perder progresso (fórmulas 3.10), então o horário muda no meio. Com taxa fracionária, a conta
em ponto flutuante deixa o progresso em `intervalo − 1e-13`, e o básico sai 1 ms atrasado. E um controle
que chega no mesmo milissegundo em que um básico vence precisa barrar esse básico.
**Regra:** cada lutador guarda o progresso do intervalo; toda expiração de efeito é um evento, para a
taxa ser constante entre eventos; a comparação usa a tolerância `EPSILON`; `fireBasics` pula quem está
controlado. Os testes de linha do tempo usam fichas `quiet()` e alvos sem energia, para isolar o que
está sendo medido.
**Onde:** `packages/game/src/battle.ts`, `packages/game/test/fixtures.ts`.

### 2026-12-01 — Docker: workspace no bundle, pnpm do `package.json` e `assets/` fora do contexto

**Armadilha:** os pacotes do workspace exportam TypeScript cru (`./src/index.ts`), que o Node não roda
em produção; em `dependencies`, o tsdown os deixa fora do bundle. Rodar `pnpm fetch` antes de copiar o
`package.json` faz o corepack baixar outro pnpm, que recusa o lockfile. O contexto de build é a raiz,
onde mora `assets/` (1,3 GB). Aprendido no Idle Piece, menos o último ponto.
**Regra:** no servidor, os pacotes `@dmi/*` ficam em `devDependencies` e o tsdown os embute
(`deps.alwaysBundle`). Todo Dockerfile copia `package.json`, `pnpm-lock.yaml` e `pnpm-workspace.yaml`
antes do `pnpm fetch`. `assets` fica no `.dockerignore`. O volume do PostgreSQL 18 monta em
`/var/lib/postgresql`, não em `.../data`.
**Onde:** `apps/server/package.json`, `apps/server/tsdown.config.ts`, `apps/*/Dockerfile`,
`.dockerignore`, `docker-compose.yml`.

### 2026-12-01 — O game design vence a entrevista

**Armadilha:** a entrevista de planejamento deu respostas que o game design depois contradisse, e é
fácil seguir a resposta mais lembrada.
**Regra:** vale a revisão mais recente de `docs/game-design/`; a SPEC é corrigida. A decisão do
responsável vale onde o game design é omisso, e o resto é provisório. Regra dada pelo responsável.
**Onde:** `docs/SPEC.md` (Precedência), `docs/game-design/`.

### 2026-12-01 — O farm usa a equipe inteira

**Armadilha:** na rodada 4 o responsável descreveu o farm com um Digimon só. O game design modela o farm
com a equipe: DPS somado dos vivos, composição livre "inclusive farm" e compensação para grupos
iniciais menores (GDD 10 e 12.19).
**Regra:** os Digimon da equipe (até três) farmam juntos e só eles ganham experiência. Os de fora da
equipe não ganham nada. Confirmado pelo responsável no mesmo dia.
**Onde:** `packages/game` (`settleFarm`), `docs/SPEC.md` (Equipe, Farm).

### 2026-12-01 — O elenco do MVP é o dos grupos iniciais

**Armadilha:** a entrevista montou os mapas com Palmon, Hawkmon e Tentomon e a receita Aquilamon +
Gatomon → Silphymon. O game design trabalha as fichas só dos nove Rookies dos grupos iniciais.
**Regra:** as nove linhas do MVP são as dos grupos iniciais. Palmon, Hawkmon e Tentomon só aparecem no
mapa 4, sem ovo. Silphymon fica fora porque Hawkmon não está no elenco.
**Onde:** `packages/content`, `docs/SPEC.md` (Mapas, Conteúdo do MVP).

### 2026-12-01 — Stingmon é Champion e Paildramon só sai por fusão

**Armadilha:** em `assets/shared/especies.json`, Wormmon evolui para Dinohumon, Stingmon é Ultimate e
ExVeemon evolui direto para Paildramon. Copiar os dados apaga a única receita de fusão do MVP.
**Regra:** Wormmon → Stingmon (Champion); ExVeemon + Stingmon → Paildramon só por fusão. Os dados são
referência e perdem para o game design e para as decisões.
**Onde:** `packages/content`.

### 2026-12-01 — Ovos vêm da Troca de Data, e todo sorteio é do servidor

**Armadilha:** no DMO o ovo cai do inimigo, e sortear no cliente deixaria o jogador escolher o
resultado.
**Regra:** ovo só sai da Troca de Data. A grade é sorteada na troca, o aprimoramento na tentativa e o
tamanho no fim da chocagem, sempre no servidor, com semente de `crypto` passada a uma função pura do
`game`. A batalha não tem sorteio.
**Onde:** `packages/game`, `apps/server/src/game/`.

### 2026-12-01 — O leve vem dos assets, não do framework

**Armadilha:** trocar React por Preact ou PixiJS por Canvas próprio para "pesar menos". A diferença é de
dezenas de KB. O Agumon tem 1 MB no disco e uns 20 MB decodificado; a folha de andar sozinha, com
984×1920 px, ocupa 7 MB.
**Regra:** React e PixiJS ficam. O peso cai no preparo: 2 das 8 direções, tamanho de tela, WebP, carga
sob demanda e descarte quando o Digimon sai. Meta de perto de 2 MB por Digimon na tela.
**Onde:** `tools/assets`, `apps/web` (carregador de sprites).

### 2026-12-01 — `assets/` fica fora do git

**Armadilha:** versionar a arte original (1,3 GB) ou gerar os sprites no CI, que não tem a arte.
**Regra:** `assets/` está no `.gitignore`. A saída de `pnpm assets` (WebP e manifesto) é versionada, e
nenhum build depende de `assets/`.
**Onde:** `tools/assets`, `apps/web/public/sprites/`, `packages/content`.

### 2026-12-01 — Derrota total para o farm

**Armadilha:** "melhorar" o idle fazendo a equipe voltar a farmar sozinha depois de cair. A escolha foi
explicada ao responsável, com a perda de progresso offline, e a resposta foi parar.
**Regra:** se a equipe inteira cai, ela vai ao Hub, é curada e o farm para até o jogador mandar de novo.
**Onde:** `packages/game` (`settleFarm`).

### 2026-12-01 — Sem troca direta, e o Data não circula

**Armadilha:** adicionar troca entre dois jogadores ou pôr o Data no mercado.
**Regra:** tudo entre jogadores passa pelo mercado (Alfa 2), em bits, com imposto destruído para conter
a inflação. O Data fica preso à conta; senão quem farma um mapa compra o resto.
**Onde:** o mercado do Alfa 2; `docs/SPEC.md` (Roteiro).

### 2026-12-01 — "Atributo" nos dados é a afinidade

**Armadilha:** o campo `atributo` de `especies.json` (Vaccine, Data, Virus, Free) tem o nome do que no
código é HP, ATK, SKI e DEF. Os dados também trazem seis valores (`hp`, `atk`, `def`, `spAtk`, `spDef`,
`spd`) para quatro atributos.
**Regra:** `atributo` dos dados vira `affinity`. Ficha sem número no game design usa `spAtk` como SKI e a
média de `def` e `spDef` como DEF, normalizada; `spd` é ignorado (não existe SPD).
**Onde:** `packages/content`.

### 2026-12-01 — Projeto de fã, nome e vendas

**Armadilha:** tratar a permissão de uso como ilimitada. O game design registra a permissão da Bandai sem
verificar o escopo, e "Digimon Masters" é o nome de um jogo oficial (o DMO).
**Regra:** créditos aos detentores dos direitos e "projeto de fã" na tela. Nada é vendido antes do
lançamento, e vender ou fixar o nome Digimon Masters Idle depende de confirmar o alcance da permissão.
**Onde:** `docs/SPEC.md` (Objetivo, Roteiro), tela de créditos.

## 2026-11-30 — Estrutura dos assets

- `assets/arte-manifesto.json` lista todos os arquivos de arte: `arquivos: [caminho, bytes, crc32]`. O terceiro
  campo é o **CRC32** do arquivo (hex, 8 dígitos) e serve para conferir a integridade de cada um.
- Os Digimons não são 3D: são sprites pré-renderizados. Em `img/digimon/<nome>.png`, as 8 colunas são as 8
  direções e as linhas são os quadros da animação de andar. `img/parado/<nome>/0..7.png` traz uma imagem parada por direção.
- As imagens de `api/v1/game-visual-assets/` são spritesheets de efeitos de golpe (projétil, impacto etc.),
  ligadas a cada Digimon pelo `assetId` em `shared/visual-configs.json`.
- Alguns objetos em `mapas/objetos/` têm nome em coreano: ferramentas que montam caminho ou URL precisam aceitar
  caracteres fora do ASCII.
