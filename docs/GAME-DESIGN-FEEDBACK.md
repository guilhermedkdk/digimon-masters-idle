# Retorno ao game design

O que a frente de desenvolvimento precisa da frente de game design: furo achado ao implementar ou
jogar, regra ambígua, GDD e fórmulas em desacordo, valor de que o jogo precisa e o game design não
define. O desenvolvimento escreve aqui; o game design responde com uma revisão publicada.

## Como funciona

- Cada item tem um id `DEV-NN`, que nunca se repete, e nasce no PR do desenvolvimento que o achou.
- Enquanto o item está aberto, o jogo usa um valor provisório, marcado no código e listado nas
  Lacunas do `docs/SPEC.md`.
- A revisão que responde cita o id na seção 14 do GDD e no PR. A resposta pode ser uma regra
  aprovada, um adiamento com motivo ou "fica o provisório".
- O item fecha no PR do desenvolvimento que aplica a resposta: sai de Abertos e vira uma linha em
  Encerrados, com a revisão e o PR. Um adiamento fica anotado no item, que continua aberto.

Cada item segue este formato:

```md
### DEV-NN · título curto

- **Origem:** PR ou fase, data.
- **O que acontece:** o problema e a evidência (teste, simulação, partida).
- **O que o GDD diz:** seção e id, ou "nada".
- **O que o jogo faz hoje:** o valor provisório.
- **Pergunta:** o que o game design precisa decidir.
- **Sugestão do desenvolvimento:** opcional; não é decisão.
```

## Abertos

### DEV-01 · Uma conta nova não sustenta o farm do mapa 1

- **Origem:** fase 6 (PR #10), 2026-12-02.
- **Atualização (fase 8):** com a 0.45 a conta começa com 1.000 bits e 20 Small HP Potions, e os
  iniciais no nível 5. Não basta: a medição e a pergunta estão no DEV-22.
- **O que acontece:** Agumon e Gabumon de nível 1 vencem cada luta do mapa 1, mas cada vitória tira
  de 30 a 40 do HP de 65 do Agumon, que está no slot 1 e apanha sempre. O HP persiste, a conta começa
  sem poções e uma vitória paga 5 bits, contra 20 de uma poção que cura 30%. Mesmo comprando todas as
  poções que dá, a equipe cai em umas quatro lutas e volta ao Hub, e o farm offline para. Medido no
  navegador e no motor com as fichas da revisão 0.22; refazer a medição depois da conformidade com a
  0.40.
- **O que o GDD diz:** 0.40, seções 4 e 4.1: poções automáticas no intervalo entre lutas e cura
  completa na área inicial; consumo, limiares e duração do intervalo em aberto. A seção 13, item 4,
  deixa poções, retorno e recuperação para o desenho do loop PvE. A economia experimental (12.31 e
  12.33, não aprovada) supõe umas 500 poções por hora.
- **O que o jogo faz hoje:** poção cura 30% do HP máximo, custa 20 bits e é usada abaixo de 50% do HP
  no intervalo de 3 s; bits por vitória `round(5 × G(N))`; a conta começa com 0 poção; inimigos do
  mapa 1 entre os níveis 1 e 5.
- **Pergunta:** como uma conta nova sustenta o farm? De onde vêm as poções (preço, drop, kit
  inicial), quanto curam e se há recuperação no intervalo entre lutas.
- **Sugestão do desenvolvimento:** recuperação parcial de HP no intervalo entre lutas, que segura o
  farm offline sem depender de bits; ou poção como drop do farm, como a economia experimental supõe.

### DEV-02 · Os números de progressão em uso no alfa são provisórios

- **Origem:** fases 1 a 4, 2026-12-01.
- **O que acontece:** o jogo precisa de números que o GDD ainda não define: curva de experiência,
  experiência, bits e Data por vitória, troca de Data, chocagem, níveis dos inimigos e dos mapas,
  abertura de mapas, Tamers do MVP, evolução, fusão e limite offline.
- **O que o GDD diz:** 0.40, seção 13, item 3: progressão e acesso ao conteúdo como próxima frente
  recomendada.
- **O que o jogo faz hoje:** a tabela Lacunas do `docs/SPEC.md`, com cada valor provisório em uso.
- **Pergunta:** quando a frente de progressão começar, partir da tabela: aprovar, trocar ou manter
  provisória cada linha.

### DEV-03 · Bosses intermitentes: o que falta para implementar

- **Origem:** conferência da 0.40 (PR #11), 2026-12-02.
- **O que acontece:** B1 a B5 aprovam bosses que aparecem ao acaso pelo tempo de farm, lutam com
  skills e dão drops extras; a vitória volta ao farm, e a derrota, só por desistência ou equipe toda
  caída, volta à área inicial. Sem os números e a transição, o jogo não consegue implementá-los.
  Na fase 7, com o Champion do mapa como boss, a luta dura de 2 a 7 s e a barra de energia, que leva
  uns 10 s de básicos para encher, nunca enche: nenhuma skill sai, em nenhuma dupla inicial com
  nenhum Tamer, nem contra um Ultimate como boss. As fixtures da 0.27 usavam boss com HP 400, umas 6
  vezes o HP de um inimigo comum. E uma dupla que chega ferida do farm (Patamon com 13 de 50) perde
  para o Greymon nível 1 e volta ao Hub.
- **O que o GDD diz:** 12.30 (B1 a B3) e 12.32 (B4 e B5). A 12.30 lista como pendentes a frequência,
  o relógio (tempo ativo e pausas), a transição, HP e efeitos na entrada, poções, offline, drops e as
  fichas dos bosses.
- **O que o jogo faz hoje (fase 7, provisório):** o chefe de mapa iniciado pelo jogador saiu. O
  Champion de cada mapa aparece sozinho no farm, inclusive offline, depois de uma espera exponencial de
  média 10 min de tempo de farm, sorteada pela semente do farm e checada entre batalhas (como no
  protótipo econômico da 0.27, que usou 90 s). Ele fica no menor nível do mapa (1, 6 e 16): no nível 10
  antigo, metade das duplas iniciais só vencia o Greymon perto do nível 10 da equipe, e cada derrota
  manda a equipe ao Hub e para o farm. A equipe entra com o HP do farm, quem caiu fica fora, e buffs,
  escudos, energia e temporizadores começam do zero. O impasse não rende nada e o farm segue. A
  vitória rende 50 de Data da linha, 10 vezes a experiência e os bits de um inimigo do mesmo nível, 25%
  de chance de um chip, e a primeira abre o mapa seguinte. Poções valem no intervalo seguinte, como no
  farm.
- **Respondido em parte:** a 0.46 e a 0.47 definem o boss do Mapa 1 (PVE), o relógio (HUNT5, HUNT6) e
  as recompensas do boss de Farm (HUNT2 a HUNT4), aplicados na fase 9. Na fase 9, o boss de Farm rende
  5 DNA da linha, 5% de ovo, 5× bits e 3× experiência; a Hunt de desafio segue com o provisório acima.
- **Pergunta:** o que ainda falta: os drops e a frequência do boss de Hunt (HUNT4, HUNT5), os bosses
  dos Mapas 2 e 3, e se a vitória sobre o boss de Farm continua abrindo o mapa seguinte.
- **Sugestão do desenvolvimento:** manter o encontro offline e sorteado pela semente, para o resultado
  não depender de o jogo estar aberto; definir o nível do boss pelo mapa, não pela equipe.
- **Na 0.51 (fase 10):** a B5 põe os bosses de Hunt a 100%, a B6 dá energia 60 a todo boss, a B7 deixa
  a equipe no mapa depois da derrota, e a PVE18 e a PVE22 trazem os bosses dos Mapas 2 e 3. Seguem em
  aberto os drops e a frequência do boss de Hunt, o nível e o tamanho do boss do Mapa 2 (DEV-30), a
  B7.1 (DEV-31) e se a vitória continua abrindo o mapa seguinte.
- **Na 0.53 (PR #28, decisão publicada para revisão):** PVE18 define os dois Dracomon nv. 15,
  tamanho 100% e E60 no Mapa 2. PVE22 mantém Icemon e Garurumon no Mapa 3, nv. 25 e tamanho 120%.
  HUNT2–HUNT6 atualizam recompensas e relógios de Farm. B7.1 define retorno ao Hub, cura integral
  e retomada manual após derrota ou desistência de boss de Farm. A aplicação da 0.53 fica pendente.
  As perguntas restantes passam a DEV-37 (Hunt por ticket) e DEV-38 (desbloqueio de mapas).

### DEV-05 · Batalha sem fim no acerto do farm

- **Origem:** conferência da 0.40 (PR #11), 2026-12-02.
- **O que acontece:** o acerto offline precisa terminar toda batalha num tempo finito. B3 proíbe a
  derrota automática por tempo, e dois lados que não se matam (cura contra dano baixo) lutariam para
  sempre.
- **O que o GDD diz:** 12.30: um limite computacional de simulação registra censura ou impasse, nunca
  derrota automática no jogo. Não diz o que o jogo faz com o impasse.
- **O que o jogo faz hoje (fase 7):** a sugestão abaixo, como provisório. Em 120 s sem vencedor a
  batalha termina em impasse, não rende nada e o farm segue para a seguinte; vale também para o boss
  (Lacunas, Duração máxima da batalha).
- **Pergunta:** o que acontece num impasse: a batalha termina sem vencedor e sem recompensa e a
  seguinte começa, a equipe volta à área inicial, ou outra coisa? E depois de quanto tempo?
- **Sugestão do desenvolvimento:** impasse em 120 s, sem vencedor e sem recompensa, e o farm segue para
  a batalha seguinte.

### DEV-06 · Casos de borda da sequência de skills

- **Origem:** conferência da 0.40 (PR #11), 2026-12-02.
- **O que acontece:** C15 e as híbridas deixam casos que o motor precisa decidir sempre do mesmo jeito.
- **O que o GDD diz:** 12.32 (C15): ao interromper a skill, cancela o efeito pendente e a janela do
  slot fica reservada até o término original. 12.43: resolver dano antes do suporte e aplicar o suporte
  mesmo depois que o último inimigo cai é convenção experimental, não aprovada.
- **O que o jogo faz hoje (fase 7):** se o executor cai, o efeito pendente é cancelado e a janela
  fica reservada, como numa interrupção; quem ainda está controlado na sua vez tem a skill pulada; as
  híbridas seguem a convenção da 12.43 (Lacunas, Executor que cai, Controle e Skill com vários
  efeitos).
- **Pergunta:** a janela reservada de C15 vale também quando o executor é derrotado, e não só
  interrompido? Um aliado ainda atordoado na vez dele é pulado ou a sequência espera? A convenção das
  híbridas (dano antes do suporte, suporte mesmo sem inimigo vivo) vira regra?
- **Na 0.53 (PR #28):** a C15 responde ao controle: quem está atordoado ao começar o seu slot tem a
  skill cancelada e a janela inteira passa; a fase 11 aplica. Falta dizer se a janela de um executor
  que cai fica reservada, como numa interrupção (Lacunas, Executor que cai durante a skill).

### DEV-07 · Eventos simultâneos e energia

- **Origem:** conferência da 0.40 (PR #11), 2026-12-02.
- **O que acontece:** o motor resolve tudo no mesmo milissegundo e precisa de uma ordem única para ser
  determinístico.
- **O que o GDD diz:** 12.32 (C14): básicos simultâneos de lados opostos valem mesmo que o executor
  morra no mesmo impacto; dentro da equipe, ordenar por frequência efetiva e depois por slot é
  critério candidato. A prioridade entre tipos de evento (skill, expiração, básico) e a energia de um
  básico sem alvo válido seguem pendentes; o excedente da barra está em aberto na 4.1.
- **O que o jogo faz hoje (fase 7):** cada lado resolve a sequência e o DoT, aliados primeiro; depois
  todos os básicos prontos, aliados primeiro e, na mesma equipe, maior frequência efetiva e depois menor
  slot, como no critério candidato. Se a barra enche, os básicos restantes do lado naquele instante
  ficam suspensos, e o excedente é descartado (Lacunas, Empate no mesmo milissegundo e Energia).
- **Pergunta:** a ordem entre tipos de evento no mesmo instante; se o critério candidato dentro da
  equipe vira regra; se o básico sem alvo gera energia; o que fazer com o excedente da barra.
- **Na 0.53 (PR #28):** a D13 fecha a energia (todas as ações do instante antes do gatilho, excedente
  consumido, os dois lados podem disparar juntos) e a C14 põe cura e escudo antes do dano, com buff e
  debuff do instante valendo só depois; a fase 11 aplica. Segue aberta a ordem dos básicos da mesma
  equipe, que a C14 mantém como candidata (frequência efetiva e depois slot).

### DEV-08 · Interações dos efeitos novos

- **Origem:** conferência da 0.40 (PR #11), 2026-12-02.
- **O que acontece:** as fichas aprovadas trazem efeitos que se cruzam de jeitos que o GDD não fecha.
- **O que o GDD diz:** 12.44: o empate de EHP na cadeia do Paildramon e o desempate entre vários casts
  elegíveis do Rapidmon estão pendentes; os modificadores dependentes de estado também.
- **O que o jogo faz hoje (fase 7):** empate de EHP ou de % de HP fica com o menor slot, também na
  cadeia do Paildramon; o Rapidmon mira o inimigo com skill ainda não aplicada, e como cada lado
  executa uma skill por vez nunca há dois candidatos (sem nenhum, mira o primeiro inimigo vivo); a
  conversão do Digital Hazard entra antes dos +8% do Tai, e o debuff de DEF multiplica a DEF já
  convertida (Lacunas, Alvos e Combinação de buff e debuff).
- **Pergunta:** como desempatar o EHP na cadeia do Paildramon e os casts do Rapidmon; como o Digital
  Hazard (50% da DEF natural vira ATK) se combina com debuff de DEF e com os +8% de ATK do Tai.
- **Na 0.53 (PR #28):** a H4 dá o desempate depois de qualquer seletor, o EHP do Paildramon incluído;
  a fase 11 aplica. A combinação do Digital Hazard com debuff de DEF e com o Tai segue "a homologar"
  (H10, H32).

### DEV-10 · Bônus de Matt no DoT

- **Origem:** fase 7, 2026-12-02.
- **O que acontece:** Matt dá +20% de dano contra alvos com debuff (12.35). O DoT é dano periódico
  que pode cair num alvo debuffado, e o GDD não diz se o bônus vale para ele.
- **O que o GDD diz:** 12.35 aprova a passiva sem separar básico, skill e DoT.
- **O que o jogo faz hoje (provisório):** o bônus vale para todo dano da equipe contra alvo com
  debuff, inclusive DoT (Lacunas, Matt e o DoT).
- **Pergunta:** o bônus de Matt vale para o DoT?
- **Na 0.51 (PR #25):** o Bleed (H33) e a Fragmentação (H23, H28) são efeitos nocivos no alvo, e o
  jogo os conta como debuff para o bônus de Matt; o Provocar fica no provocador e não conta. Vale a
  mesma pergunta para eles.
- **Na 0.53 (PR #28):** a T24 diz que só debuff de propriedade conta, e que atordoamento, Poison,
  Burn e Bleed não contam por si. A fase 11 tira do bônus o Bleed e a Fragmentação, que não reduz
  propriedade, e mantém a anticura e a supressão, que reduzem. Segue a pergunta: o bônus vale para o
  dano do DoT?

### DEV-12 · Famílias de energia

- **Origem:** conferência da 0.43 (PR #14) e fase 8, 2026-12-03.
- **O que acontece:** o DNA vira energia "da família do ovo" (AQ-O2), e cada tentativa de
  aprimoramento gasta energia da família do ovo (AQ-O4), mas não existe catálogo de famílias nem
  mapeamento de espécie para família.
- **O que o GDD diz:** 12.46, AQ-O2: "Catálogo de famílias e mapeamento por espécie a definir".
- **O que o jogo faz hoje (fase 8, provisório):** uma energia só, comum a todos os ovos. O DNA de
  qualquer espécie vira essa energia 1:1, e ela serve a qualquer ovo.
- **Pergunta:** quais são as famílias e a qual família cada espécie pertence?

### DEV-13 · DNA de inimigo que não é Rookie

- **Origem:** conferência da 0.43 (PR #14), 2026-12-03.
- **O que acontece:** os selvagens dão DNA "da própria espécie" e 100 DNA viram um ovo "dessa espécie"
  (AQ-O1), mas ovo sempre choca um Rookie (AQ-O6). O boss intermitente é um Champion (Greymon,
  Angemon, Growlmon), e a Hunt de desafio tem dois Champion.
- **O que o GDD diz:** nada sobre DNA de Champion ou Ultimate.
- **O que o jogo faz hoje (provisório):** inimigo e boss dão DNA da linha, isto é, do Rookie de onde
  vem a espécie (o Greymon dá DNA de Agumon). Na fase 9, o boss de Farm dá 5 por integrante (HUNT2),
  e os de Champion dos Mapas 2 e 3 continuam dando DNA da linha.
- **Pergunta:** Champion e Ultimate dão DNA de quê? Existe ovo de Champion?
- **Na 0.51 (fase 10):** a PVE23 responde para o boss de Farm: o integrante evoluído dá DNA e ovo do
  Rookie de origem, sem ovo de Champion, como o jogo já fazia. Seguem em aberto o aumento da taxa
  (DEV-33) e o DNA de boss de Hunt.
- **Na 0.53 (PR #28):** a HUNT4 diz que os chefes de Hunt não seguem as recompensas dos de Farm, e a
  fase 11 tira o chefe da caverna (decisão do responsável, DEV-37). O DNA de chefe de Hunt fica com o
  DEV-37.

### DEV-14 · Pontos de partida da progressão

- **Origem:** conferência da 0.43 (PR #14) e fase 8, 2026-12-03.
- **O que acontece:** a 0.42 deixa em aberto a XP inicial dos iniciais no nível 5, o nível e a XP
  iniciais da conta e dos Tamers, a XP de quem caiu numa batalha vencida (XP7) e o excedente de nível
  (XP5).
- **O que o GDD diz:** 12.46, "níveis iniciais, XP inicial dos starters, [...] elegibilidade de
  derrotados (XP7), [...] excedentes e precisão ainda exigem regras".
- **O que o jogo faz hoje (fase 9, provisório):** iniciais no nível 5 com 0 de XP no nível; conta e
  Tamers no nível 1; o excedente passa para o nível seguinte. A XP de quem caiu veio na BAL2 e a
  eclosão no nível 1 na BAL1, aplicadas.
- **Pergunta:** confirmar ou trocar a XP inicial dos iniciais, o nível inicial da conta e dos Tamers
  e o excedente.
- **Respondido na 0.53 (PR #28), aplicação pendente:** XP4/XP5 e BAL1/BAL2 definem conta e Tamers
  no nível 1 com XP acumulada zero, iniciais no nível 5 com 5.340 de XP acumulada e eclodidos
  no nível 1 com XP zero. O excedente é preservado e um crédito pode conceder vários níveis.
  Quem começou vivo recebe XP da vitória mesmo que tenha caído. O ponto de arredondamento de
  XP-B segue a homologar na seção 12 da 0.53.

### DEV-16 · Recompensa por inimigo

- **Origem:** fase 8, 2026-12-03.
- **O que acontece:** as metas por hora (XP8, ECO13, ECO18, ECO20 e ECO23) precisam virar valores por
  inimigo, e esses valores dependem de quantas vitórias por hora uma equipe faz, que depende das
  fichas e do PvE.
- **O que o GDD diz:** XP10 e ECO19: valores por inimigo e probabilidades "a calibrar com PvE".
- **O que o jogo faz hoje (fase 9, provisório):** DNA, chip e proteção seguem a 0.47 (ECO34 a ECO36).
  Experiência e bits continuam calibrados pela simulação do motor (Lacunas da SPEC).
- **Pergunta:** a ECO33 (bits por nível) fica ratificada, e qual é a experiência base por inimigo
  (HUNT3: "XP base por inimigo ainda não calibrada")?

### DEV-17 · Farm offline: os detalhes que faltam

- **Origem:** conferência da 0.45 (PR #16) e fase 8, 2026-12-03.
- **O que acontece:** a PROG18 deixa o horário da renovação diária em aberto, e a contabilização da
  metade (frações, proteção por sorteio de 50%) é proposta, não regra. O servidor também precisa de
  uma regra para saber quando o jogador está offline, já que o farm é acertado a cada requisição.
- **O que o GDD diz:** 12.50, PROG13, PROG14 e PROG18; "precisão, arredondamento, persistência de
  resíduos e mecanismo aleatório" a definir.
- **O que o jogo faz hoje (fase 8, provisório):**
  - offline é o tempo depois de 2 min sem nenhuma requisição da conta, e o cliente aberto pergunta pelo
    estado a cada batalha;
  - a cota renova à meia-noite de Brasília;
  - a metade é arredondada para baixo a cada acerto, e cada chip e proteção sai com 50% de chance;
  - a batalha começada antes do fim da cota termina e conta inteira;
  - um acerto olha no máximo 3 dias para trás, para a volta depois de muito tempo não travar a
    requisição. Com a cota de 6 h por dia, uma ausência longa rende no máximo 18 h de farm offline.
- **Pergunta:** horário da renovação, arredondamento, a regra de "offline" e quantos dias de cota uma
  volta pode juntar.

### DEV-18 · Registro do inicial

- **Origem:** conferência da 0.45 (PR #16), 2026-12-03.
- **O que acontece:** o "registro técnico do starter" (grade C sem aprimoramento) está pendente
  (AQ-O7). O nível de eclosão foi respondido pela BAL1 (nível 1), que o jogo já seguia.
- **O que o GDD diz:** AQ-O7, 12.46: grade C, registro técnico pendente.
- **O que o jogo faz hoje (fase 8, provisório):** o inicial nasce com grade C +0 como origem.
- **Pergunta:** o inicial guarda C +0 como origem?
- **Na 0.53 (PR #28):** AQ-O7 confirma grade C, tamanho 100% e nível 5, sem sorteio.
  O aprimoramento técnico de origem permanece em aberto. BAL1 mantém a eclosão no nível 1.

### DEV-19 · Vaga deixada por conflito de forma

- **Origem:** conferência da 0.45 (PR #16) e fase 8, 2026-12-03.
- **O que acontece:** a INV13 tira da equipe quem perde o desempate de forma e pede "preservar slots
  dos demais". A formação do jogo não tem buraco: a equipe é uma lista em ordem de lugar.
- **O que o GDD diz:** 12.51, INV13.
- **O que o jogo faz hoje (fase 8, provisório):** quem sai abre a vaga no fim; os de trás sobem uma
  posição e mantêm a ordem entre si.
- **Pergunta:** uma vaga no meio da formação é aceitável, ou os de trás sobem?

### DEV-20 · Poções em sequência, decisão do responsável

- **Origem:** decisão do responsável pelo desenvolvimento, 2026-12-03.
- **O que acontece:** com uma poção por aliado por intervalo (ECO10), um Digimon muito ferido leva
  várias batalhas para voltar ao limiar e cai antes. Esperar a próxima batalha para cada poção é
  atrito sem ganho de jogo.
- **O que o GDD diz:** ECO10: "Uma poção por aliado vivo elegível por intervalo".
- **O que o jogo faz hoje (fase 8):** no intervalo entre duas batalhas, cada Digimon vivo abaixo do
  limiar bebe uma poção a cada 0,5 s até passar do limiar ou acabar o estoque. O intervalo dura 3 s ou
  o tempo da sequência mais longa.
- **Pergunta:** o game design ratifica a sequência e o passo de 0,5 s?

### DEV-21 · Oito Tamers no alfa e as trilhas

- **Origem:** decisão do responsável pelo desenvolvimento, 2026-12-03.
- **O que acontece:** o alfa abre as escolhas para teste, e os oito Tamers ficam disponíveis desde a
  criação da conta (uma das opções da PROG10). Cada Tamer tem a própria trilha até o 100, com 7.000
  bits, 10 chips e um ovo A (PROG3).
- **O que o GDD diz:** 12.50, PROG10 deixa o perfil de teste em aberto.
- **O que o jogo faz hoje (fase 8):** oito Tamers desde a criação; cada um com a sua trilha. No
  lançamento, a conta recebe só o Tamer escolhido.
- **Pergunta:** com os oito disponíveis, as oito trilhas valem inteiras no alfa?

### DEV-22 · Poções e receita: as metas não fecham com as fichas

- **Origem:** calibração da fase 8, 2026-12-03.
- **O que acontece:** com as fichas aprovadas, uma dupla inicial no nível 5 vence uns 700 abates por
  hora na Floresta (inimigos do nível 1 ao 5) e leva de 24 a 38 de dano por batalha, entre 17 mil e
  26 mil por hora. Para segurar isso com Small HP Potion (50 HP por 30 bits) são de 350 a 520 poções
  por hora, de 10 mil a 15 mil bits. A meta de receita do mesmo farm é de 3.000 bits por hora (ECO13)
  e a de custo de poção, de 10% a 25% dela (ECO15): de 300 a 750 bits. A economia experimental da
  0.27 já supunha umas 500 poções por hora.
- **O que o GDD diz:** ECO7, ECO8, ECO13 e ECO15; o HP persiste entre batalhas e só a poção cura no
  farm (4.1, ECO10).
- **O que o jogo faz hoje (fase 8):** os valores aprovados. A dupla inicial usa as 20 poções do kit em
  poucos minutos, cai e volta ao Hub, onde cura de graça. Offline, o farm para na primeira derrota
  (PROG17), quase sempre nos primeiros minutos.
- **Pergunta:** o que muda para o farm do começo se sustentar: o dano dos inimigos dos mapas, a cura
  ou o preço das poções, a receita, ou uma recuperação entre batalhas?
- **Sugestão do desenvolvimento:** uma recuperação parcial no descanso entre batalhas, que deixa a
  poção para o conteúdo difícil, como a ECO15 descreve.
- **Na 0.47:** a ECO37 dobra a cura das poções e a VIT1 dobra o HP.
- **Medida da fase 9 (2026-12-04), no motor:** cada dupla inicial no nível 5, com o primeiro Tamer, as
  20 Small HP Potion do kit e limiar de 50%, farmando uma hora no Mapa 1 novo, seis sementes. Todas
  caem em todas as sementes: Adventure depois de uns 8 abates, Adventure 02 e Tamers de 5 a 11,
  Esperança e Luz de 2 a 4, quase sempre sem gastar as poções, porque uma batalha leva mais da metade
  do HP. Os encontros de dois inimigos (20% antes da primeira eclosão) derrubam a dupla mesmo com
  inimigos no nível 1. Com um inimigo por vez, a dupla vai de 3 (Esperança e Luz) a 38 (Adventure)
  abates. Um Betamon no nível 5 tira 47 de um Patamon de 112 a cada 1,4 s.
- **Pergunta acrescida:** o começo do Mapa 1 precisa de um nível de inimigo, de um encontro ou de uma
  recuperação que deixe a dupla inicial farmar. Hoje, quem cria a conta volta ao Hub em menos de um
  minuto.

### DEV-23 · Mapas 2 e 3 e o DNA das linhas iniciais

- **Origem:** conferência da 0.47 (PR #19), 2026-12-04.
- **O que acontece:** a 0.46 põe Tentomon, Palmon e Betamon no Mapa 1, onde estavam Agumon, Gabumon e
  V-mon, e deixa os Mapas 2 e 3 "a definir". As linhas dos grupos iniciais ficam sem mapa de DNA.
- **O que o GDD diz:** 12.52, PVE3/PVE4: "Mapas 2/3 e chefes ainda a definir".
- **O que o jogo faz hoje (fase 9, provisório):** o Mapa 2 tem Agumon, Gabumon, V-mon e Wormmon, com
  o Greymon de boss, e o Mapa 3 tem Patamon, Salamon, Guilmon e Terriermon, com o Growlmon. Quatro
  linhas por mapa, para nenhuma linha inicial ficar sem DNA.
- **Pergunta:** quais espécies e chefes os Mapas 2 e 3 têm, e onde se farma DNA de cada linha inicial?
- **Na 0.51 (PR #25):** a PVE18, a PVE21 e a PVE22 respondem as espécies e os chefes. Com os mapas
  aprovados, as linhas de Agumon, V-mon, Wormmon, Patamon, Salamon, Guilmon e Terriermon ficam sem
  inimigo no farm, e a do Gabumon sobra só no chefe do Mapa 3 (PVE23). Por decisão do responsável
  (2026-12-08), o alfa não cria mapa extra: essas linhas vêm do grupo inicial e do ovo de parceiro da
  trilha do Tamer. Fica a pergunta: onde se farma DNA das linhas iniciais?
- **Na 0.53 (PR #28):** PVE18 e PVE20–PVE23 definem composição, faixas de nível e bosses dos
  Mapas 2 e 3. PVE23 confirma DNA e ovo da linha de Gabumon no boss do Mapa 3. A implementação das
  mudanças da 0.53 fica pendente. A fonte de DNA das demais linhas iniciais passa a DEV-39.

### DEV-25 · Alcance do reset do relógio do chefe

- **Origem:** fase 9, 2026-12-04; reaberto em 2026-12-05 com a HUNT6 aplicada.
- **O que acontece:** a HUNT6 aprovada pede um relógio por mapa, pausado fora dele, e o zera depois de
  1 min offline ou 10 min fora de combate. O jogo segue isso desde 2026-12-05. Fica a parte "a
  homologar": se o reset por ausência zera todos os relógios da conta ou só o do mapa deixado.
- **O que o GDD diz:** 12.54, HUNT6 e a operação a homologar logo abaixo dela.
- **O que o jogo faz hoje (provisório):** o reset zera todos os relógios, a proposta técnica da 12.54.
  A ausência é a da HUNT6, mais de 1 min sem requisição; o cliente fala com o servidor a cada 30 s.
- **Pergunta:** ratificar o reset de todos os relógios.

### DEV-26 · Ovo de boss com a bolsa cheia

- **Origem:** fase 9, 2026-12-04.
- **O que acontece:** o boss de Farm pode derrubar um ovo direto (HUNT2), e a bolsa guarda 100 ovos
  fora da incubadora (INV2).
- **O que o GDD diz:** HUNT2: "tratamento de drop direto com bolsa cheia ainda pendente".
- **O que o jogo faz hoje (fase 9, provisório):** o ovo que não cabe se perde, e o registro do farm só
  mostra os que entraram.
- **Pergunta:** o ovo se perde, vira DNA da espécie, ou espera numa fila até abrir vaga?

### DEV-27 · Detalhes da Jogress e da BAL4 que o GDD deixa em aberto

- **Origem:** fase 9, 2026-12-04.
- **O que acontece:** a 12.52 deixa sem regra a fração da média de XP, os favoritos e o HP do
  resultado, o preset que perde todos os integrantes e o empate de meia unidade no tamanho (BAL3). A
  BAL4 pede confirmação para toda tentativa sem proteção, mas até o +4 a tentativa não quebra.
- **O que o GDD diz:** 12.52, fim da J12 e BAL3 e BAL4: "ainda não especificados", "a homologar".
- **O que o jogo faz hoje (fase 9, provisório):** a média de XP perde o meio ponto; o resultado nasce
  com HP cheio e sem favorito; o preset que fica vazio é apagado; o meio centésimo segue o
  arredondamento do JavaScript; a confirmação só aparece do +5 em diante.
- **Pergunta:** confirmar ou trocar cada um.
- **Na 0.53 (PR #28):** a BAL3, a J4 e a J5 dão o teto decimal, o resultado nasce com HP cheio, fundir
  favorito pede confirmação de 5 s (J2) e o preset que cita os pais fica bloqueado (J11, INV14); a fase
  11 aplica. O favorito do resultado segue a homologar.

### DEV-28 · Quem cai revive na batalha seguinte

- **Origem:** decisão do responsável com a equipe, 2026-12-05.
- **O que acontece:** a dupla inicial não se sustenta no Mapa 1 (DEV-22), e cada queda deixava o
  integrante fora até o Hub.
- **O que o GDD diz:** B5: quem caiu fica fora; B3: a queda da equipe inteira volta ao Hub curada.
- **O que o jogo faz hoje:** quem cai numa batalha que a equipe vence ou empata volta com o HP cheio
  antes das poções; a queda da equipe inteira continua mandando ao Hub. A equipe pensa num item de
  reviver para mais tarde.
- **Pergunta:** ratificar a regra, ou trocar o HP com que o Digimon volta ou a forma de reviver.
- **Na 0.48 (12.56):** o GDD diz que "a regra de desmaio em vitória anterior não foi revogada", o
  oposto desta decisão, sem citar o item. O jogo mantém a decisão do responsável até a resposta.
- **Na 0.53 (PR #28):** a B5 é reafirmada ("vitória/poção comum não revive"), de novo sem citar o
  item. O responsável manteve a decisão em 2026-12-09, e o item segue aberto.

### DEV-29 · O GDD e as fórmulas viraram registro, e ler a regra vigente custa caro

- **Origem:** PR `docs/game-design-token-economy`, 2026-12-05.
- **O que acontece:** na 0.47, o GDD tem 272 KB e as fórmulas 181 KB, e quase tudo é registro. A
  seção 12 do GDD (12.1 a 12.54) ocupa 86% do arquivo, e a 3.1 das fórmulas (3.1 a 3.38), 85%. Uma
  subseção nova substitui partes das antigas, então o estado atual de um id só aparece lendo o
  registro até o fim. O arquivo cresce a cada revisão (a 0.1 tinha 15 KB), e as duas frentes pagam:
  o agente do game design relê tudo para escrever a revisão seguinte, e o do desenvolvimento relê tudo
  para conferir. De 1º a 5/12, esses dois documentos foram a maior fonte de texto lido nas
  conferências, e o custo em tokens atrasou o desenvolvimento.
- **O que o GDD diz:** seção 1 (estados) e seção 14 (histórico). O formato vem do passo 3 da skill
  `game-design-revision`, que põe "o que mudou, por quê" de cada decisão dentro do documento.
- **O que o jogo faz hoje:** nada muda no jogo; é custo de processo. Do lado do desenvolvimento, a
  conferência passou a ler só o diff do PR, com o inventário de ids feito à parte.
- **Pergunta:** o game design aceita separar a regra vigente do histórico, numa revisão só de formato
  feita pela própria frente?
- **Sugestão do desenvolvimento:**
  - Os dois vigentes dizem só o estado atual, por tema (combate, atributos, evolução, economia…), com
    o id em negrito no começo de cada regra e o estado ao lado. Um `grep` pelo id leva à regra.
  - O substituído sai do vigente; ele já fica na cópia de `archive/` e no git.
  - "O que mudou e por quê" vai para o corpo do PR, que o modelo `game-design.md` já pede (uma linha
    por decisão), e para o commit. A seção 14 fica com uma linha por revisão. O porquê de uma regra
    vigente, quando ajuda a mantê-la, cabe numa linha ao lado dela.
  - Cada vigente se lê de uma vez: uma meta como 60 KB, que o game design ajusta.
  - A revisão de formato não muda regra nenhuma, e o PR traz a lista dos ids com o estado de cada um,
    para a conferência só confirmar que nenhum mudou.
  - Com a resposta, o desenvolvimento ajusta o passo 3 da `game-design-revision` no PR que aplica o
    item, para as duas frentes escreverem e lerem a revisão do mesmo jeito.

### DEV-30 · Chefe do Mapa 2

- **Origem:** conferência da 0.51 (PR #25), 2026-12-08.
- **O que acontece:** a PVE18 põe dois Dracomon como chefe do Mapa 2, mas o motor precisa de nível,
  tamanho, formação e ordem das skills para montar a batalha.
- **O que o GDD diz:** 12.56, PVE18; 12.60 lista "nível/tamanho e formação/ordem do boss Dracomon do
  Mapa 2" como pendente, e a PVE20 pede para não fixar por analogia.
- **O que o jogo faz hoje (fase 10, provisório):** os dois Dracomon no nível 15 (a referência do
  mapa), tamanho 100, nas posições 1 e 2, skills na ordem 1 → 2 e barras em 60 (B6). Como as duas
  fichas são iguais, formação e ordem não mudam o resultado.
- **Pergunta:** nível e tamanho do chefe do Mapa 2.

### DEV-31 · Derrota contra chefe sem a B7.1

- **Origem:** conferência da 0.51 (PR #25), 2026-12-08.
- **O que acontece:** a B7 manda a equipe derrotada por um chefe de volta ao mapa, e não ao Hub, mas
  deixa para a B7.1 com que HP ela volta, se quem caiu revive, se o farm recomeça sozinho, se há
  desistência e o que acontece com o ciclo do chefe. A B7.1 não tem conteúdo em lugar nenhum.
- **O que o GDD diz:** 12.56, B7: "recuperação integral, ressurreição, retomada automática,
  desistência e reinício do ciclo como pacote B7.1 aguardam ratificação explícita; não inferir
  aprovação".
- **O que o jogo faz hoje (fase 10, provisório):** a equipe inteira volta com o HP cheio, quem caiu
  incluído; o farm segue no mesmo mapa depois do intervalo normal; o ciclo do chefe recomeça do zero;
  não há botão de desistir, e ir ao Hub continua sendo a saída. Vale para chefe de Farm e de Hunt.
  Offline não há chefe (PROG12), então nada muda lá. A derrota em encontro comum continua mandando ao
  Hub.
- **Pergunta:** os valores da B7.1.

### DEV-32 · Receita da Silphymon e ramificação do Gotsumon

- **Origem:** conferência da 0.51 (PR #25), 2026-12-08.
- **O que acontece:** a 0.48 aprova a ficha da Silphymon (D82) e a receita Aquilamon + Gatomon, e a
  0.51 abre Gotsumon → Icemon → Meteormon ao lado de Gotsumon → Golemon → Gogmamon. Nenhum dos dois
  tem requisito ou custo.
- **O que o GDD diz:** 12.57 e 12.60: "requisitos específicos de obtenção ainda não formalizados";
  "custos/requisitos de ramificação de Gotsumon ainda a formalizar; não inferir exceções".
- **O que o jogo faz hoje (fase 10, provisório):** a Silphymon segue a Paildramon (J7, J8): Aquilamon
  e Gatomon no nível 75, 180 chips, sem bits. Gotsumon → Icemon pede nível 20 e 20 chips, e Icemon →
  Meteormon nível 75 e 90 chips, como qualquer evolução (E11, ECO21, ECO22).
- **Pergunta:** os requisitos e o custo da Silphymon e da ramificação do Gotsumon.

### DEV-33 · Quanto sobe a recompensa do chefe evoluído

- **Origem:** conferência da 0.51 (PR #25), 2026-12-08.
- **O que acontece:** a PVE23 aprova "um pequeno aumento de drop rate" para os chefes de Farm
  evoluídos, com DNA e ovo do Rookie de origem, mas não diz o valor nem qual taxa sobe.
- **O que o GDD diz:** 12.59 e 12.60, PVE23: "6% foi apenas sugestão"; "valor exato pendente; não
  assumir 6%"; "confirmar qual taxa varia".
- **O que o jogo faz hoje (fase 10, provisório):** só a chance de ovo sobe, de 5% para 6% por
  integrante Champion do chefe (o do Mapa 3); o DNA fica em 5 por integrante, que a PVE23 diz não ter
  mudado.
- **Pergunta:** qual taxa sobe, e quanto.

### DEV-34 · Nível dos inimigos: referência ou nível fixo

- **Origem:** conferência da 0.51 (PR #25), 2026-12-08.
- **O que acontece:** o GDD chama os níveis 5, 15 e 25 de "referências para validação futura", e as
  fórmulas chamam de "nível de inimigos comuns". A PVE21, ratificada na 0.51, diz "Rookie nível 25"
  para o Mapa 3.
- **O que o GDD diz:** 12.56, PVE20; fórmulas 3.40, PVE20; 12.59, PVE21.
- **O que o jogo faz hoje (fase 10, provisório):** o Mapa 2 tem todos os inimigos no nível 15 e o
  Mapa 3 no 25, a leitura das fórmulas e da PVE21. O Mapa 1 fica sorteando de 1 a 5, porque um 5
  fixo derruba as duplas iniciais (DEV-22).
- **Pergunta:** nível fixo ou faixa, e qual faixa em cada mapa.

### DEV-35 · Pontos a homologar das regras de combate da 0.48 à 0.51

- **Origem:** conferência da 0.51 (PR #25), 2026-12-08.
- **O que acontece:** as regras H18 a H36 e algumas fichas deixam casos de borda "a homologar" ou sem
  texto, e o motor precisa de uma resposta para cada um.
- **O que o GDD diz:** 12.55 a 12.60 e fórmulas 3.39 a 3.44, nos ids abaixo.
- **O que o jogo faz hoje (fase 10, provisório), caso a caso:**
  - **H19 (D64):** a parte do dano absorvida pelo bônus contra escudo é arredondada para inteiro ao
    ser aplicada, como todo dano (Lacunas, Arredondamento).
  - **H20 (D66, D67):** entre dois provocadores, vale o mais recente; reaplicar o Provocar renova a
    duração.
  - **H26 (D76, D81):** o HP faltante é o do executor, que é o "aplicador vivo" do texto.
  - **H27, H32 e Henry:** as reduções de dano se multiplicam.
  - **H30:** "aprovado com ajuste", mas o ajuste não está descrito; vale o texto como está.
  - **H33 (D84, GG1, D91):** o Bleed guarda o SKI do aplicador no momento da aplicação; várias
    ativações no mesmo instante seguem a ordem dos eventos do motor; o básico que cai exatamente na
    expiração não aciona.
  - **H34 e H36 (D85, GB-C1, D92):** eventos no mesmo instante seguem a ordem da ficha; um efeito
    mais fraco que estava suprimido volta quando o mais forte sai (H10); reaplicar a imunidade renova
    a duração.
  - **H35 (D90):** a Retaliação acumula o HP de fato perdido, sem o excesso que passa do zero; o teto
    é avaliado ao acumular; se o executor cai antes de consumir, o acúmulo se perde.
  - **D64:** entre fontes de anticura de mesma intensidade, vale a do menor slot; o "menor %HP" usa o
    HP máximo depois da Fragmentação.
  - **D74:** a 12.56 e a 3.40 ainda dizem 25%/50%, e a 0.48 e a 0.50 dizem 20%/40%; vale 20%/40%.
- **Pergunta:** ratificar ou trocar cada um.
- **Na 0.53 (PR #28):** confirmados a H26, a D74 (20% e 40%) e a H35. Mudaram a H33 e a H15 (o
  Sangramento lê o SKI atual do aplicador vivo), a H10 (sem efeito latente) e o desempate da D64 (H4);
  a fase 11 aplica. Seguem abertos a H19, a H20, a H30 e a reaplicação da H36.

### DEV-36 · Seletores novos e o efeito "se o alvo sobreviver"

- **Origem:** conferência da 0.51 (PR #25), 2026-12-08.
- **O que acontece:** as fichas novas pedem dois seletores que o GDD não define por inteiro: menor HP
  absoluto (D85) e maior frequência (IC1, D91). Várias skills aplicam um efeito "se o alvo
  sobreviver" depois do dano (D63, D70, D74, D79, GG1, IC1, D91), e no IC1 o Slow tira do alvo a
  maior frequência: escolhido de novo, o seletor mudaria de alvo.
- **O que o GDD diz:** as fichas citadas, sem regra geral de seletor.
- **O que o jogo faz hoje (fase 10, provisório):** empate em qualquer seletor fica com o menor slot,
  como nos atuais; a frequência é a efetiva, com buffs e debuffs; o efeito "se o alvo sobreviver" cai
  sempre no mesmo alvo do dano, salvo no seletor sorteado, que sorteia de novo a cada efeito.
- **Pergunta:** ratificar o empate, a frequência efetiva e a fixação do alvo.
- **Na 0.53 (PR #28):** a H4 troca o empate pelo menor slot por sete critérios, e a frequência efetiva
  fica; a fase 11 aplica. Falta a fixação do alvo no efeito "se o alvo sobreviver".

### DEV-37 · Entrada e recompensas das Hunts por ticket

- **Origem:** parcela em aberto do DEV-03, após a revisão 0.53 (PR #28).
- **O que o GDD diz:** HUNT7 e HR1–HR3/HC1–HC3 definem a estrutura básica de entrada por ticket
  e seis duplas. HUNT5 limita o relógio de 10 minutos ao Farm.
- **Pergunta:** como obter, consumir ou reembolsar o ticket, quais são os limites de acesso e quais
  recompensas a Hunt concede na conclusão? O formato completo da dungeon segue em definição.
- **O que o jogo faz na fase 11 (decisão do responsável, 2026-12-09):** a caverna segue farmável, com
  as chances de chip e de proteção por abate da ECO35 e da ECO36, sem relógio nem chefe.

### DEV-38 · Desbloqueio de mapas após vitória sobre boss de Farm

- **Origem:** parcela em aberto do DEV-03, após a revisão 0.53 (PR #28).
- **O que o GDD diz:** PVE20 fixa níveis mínimos de conta 1/10/20 para os três mapas.
- **O que o jogo faz na fase 10 (PR #27):** a primeira vitória sobre o boss de Farm abre o mapa seguinte.
- **Pergunta:** o nível de conta basta para acesso ou a primeira vitória continua sendo um requisito?
- **O que o jogo faz na fase 11 (decisão do responsável, 2026-12-09):** só o nível de conta, 1, 10 e
  20; a caverna pede 5. A vitória sobre o chefe não abre mais mapa.

### DEV-39 · Fontes de DNA das demais linhas iniciais

- **Origem:** parcela em aberto do DEV-23, após a revisão 0.53 (PR #28).
- **O que o GDD diz:** PVE18 e PVE21–PVE23 definem as espécies e chefes dos Mapas 2 e 3.
  Gabumon tem DNA no boss do Mapa 3. A fase 10 registra grupo inicial e ovo da trilha do Tamer
  como formas de obter as demais linhas no alfa.
- **Pergunta:** quais fontes, se houver, concederão DNA de Agumon, V-mon, Wormmon, Patamon,
  Salamon, Guilmon e Terriermon no MVP?

### DEV-40 · Farm offline no alfa

- **Origem:** conferência da 0.53 (PR #28), decisão do responsável, 2026-12-09.
- **O que acontece:** a 0.53 adia o farm offline para depois do MVP (PROG11 a PROG20) e diz que,
  desconectado, não há farm nem recompensa (HUNT6). As mesmas entradas dão 50% e 6 h por dia como
  referência para o alfa (PROG13, PROG14), e o Alfa 1 é a próxima fase.
- **O que o jogo faz hoje:** o farm offline da fase 8 continua: metade das recompensas, cota de 6 h por
  dia com a virada à meia-noite de Brasília, sem chefe, 2 min de tolerância depois da última
  requisição e no máximo 3 dias por acerto (Lacunas, Farm offline). Os detalhes eram o DEV-17.
- **Pergunta:** o alfa pode ter o farm offline com essas referências? Se sim, quais detalhes da
  PROG16 a PROG20 valem para ele?

### DEV-41 · Casas decimais no HP

- **Origem:** conferência da 0.53 (PR #28), 2026-12-09.
- **O que acontece:** a ECO37 guarda a cura fracionária com duas casas, a VIT1 recalcula o HP pela %
  no level up e a BAL3 arredonda para cima na segunda casa. O motor aplica dano, cura e escudo
  inteiros (Lacunas, Arredondamento) e guarda o HP inteiro.
- **O que o GDD diz:** ECO37, VIT1 e BAL3; a XP10 dá duas casas à XP e deixa a homologar o ponto em
  que o crédito por abate é arredondado.
- **O que o jogo faz hoje (fase 11, provisório):** o HP continua inteiro, e a cura e o HP do level up
  sobem para o inteiro seguinte. A XP guarda duas casas, e cada abate é arredondado ao ser creditado.
- **Pergunta:** o HP atual passa a ter duas casas dentro e fora do combate? E a XP-B se arredonda por
  abate ou por batalha?

### DEV-42 · Desempate da H4 sem grade de origem

- **Origem:** conferência da 0.53 (PR #28), 2026-12-09.
- **O que acontece:** a H4 desempata pela grade original do ovo, mas inimigos não vêm de ovo.
- **O que o GDD diz:** a H4 deixa "a convenção de representação a homologar".
- **O que o jogo faz hoje (fase 11, provisório):** quem não tem grade de origem pula esse critério, e
  o desempate segue para a afinidade. O resultado de uma Jogress usa a grade que ganhou pelo tamanho
  (J6).
- **Pergunta:** que grade representa um inimigo e uma Jogress na H4?

## Encerrados

- **DEV-24 · Ultimate das cinco linhas novas:** respondido no complemento da 0.47 (12.55, D63 a D67), aplicado na fase 10 (PR #27). A revisão 0.53 mantém as cinco fichas aprovadas (PR #28).
- **DEV-09 · Espécies fora do elenco aprovado:** respondido na 0.51 (elenco de 64 formas, sem as cinco provisórias, e o Hawkmon na D69), aplicado na fase 10 (PR #27). Os inimigos da Hunt seguem provisórios, nas Lacunas da SPEC.
- **DEV-04 · Jogress: aquisição, herança e custo:** respondido na 0.46 (J1 a J12), aplicado na fase 9.
- **DEV-15 · Chip genérico ou por elemento:** respondido pela ECO20 ("chips genéricos"), já aplicado na fase 8.
- **DEV-11 · Várias equipes salvas e o deploy de uma delas:** respondido na 0.45 (INV9, INV14), aplicado na fase 8 com as equipes salvas.
