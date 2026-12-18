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
- **Na 1.8 (PR #34):** a PAS22 troca a conversão por DEF↓ e ATK↑ comuns no próprio Guilmon. A DEF↓
  segue a H10 com a do Blue Blaster (vale a maior, sem somar), e a fase 14 aplica. O ATK↑ entra
  como qualquer buff, depois dos +8% do Tai; falta o game design confirmar essa ordem.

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

### DEV-43 · Família do ovo de cada linha

- **Origem:** tapa visual de ovos e incubadora (feat/visual-overhaul), 2026-12-09.
- **O que acontece:** a tela de ovos e a incubadora mostram o ovo pintado da linha e o frasco de DNA,
  e `assets/icones/ovos` traz ovos por família (dragão, fera, pássaro, inseto, planta, aquático,
  demônio, rocha) e alguns de linha própria (Dracomon, Gaomon, Terriermon, Betamon).
- **O que o GDD diz:** nada sobre família de linha.
- **O que o jogo faz hoje (provisório):** `lineArt` em `packages/content/src/art.ts` liga cada uma das
  20 linhas a uma família escolhida pelo desenvolvimento (Agumon, Veemon e Monodramon dragão; Guilmon
  e Impmon demônio; Gabumon, Gabumon Black e Salamon fera; Patamon e Hawkmon pássaro; Wormmon e
  Tentomon inseto; Palmon planta; Gomamon aquático; Gotsumon e Goblimon rocha).
- **Pergunta:** qual família cada linha tem? Ela pode virar regra mais tarde (bônus ou ovo misterioso
  por família); por ora só muda a arte.
- **Na 1.9 (PR #34):** o cadastro dá a subespécie de cada forma. A família pode ser a subespécie do
  Rookie da linha? A lista é quase a mesma, mas o cadastro põe o Patamon em Besta e o Goblimon em
  Demônio, e o jogo pinta o ovo do Patamon como pássaro e o do Goblimon como rocha. A 1.6 diz que o
  DNA continua por espécie, nunca por subespécie, e não fala do ovo.

### DEV-44 · Fichas ALN para o elenco inteiro

- **Origem:** conferência da 1.3 (PR #32), 2026-12-14. O Alfa 1 segue o Alpha do GDD, por decisão
  do responsável.
- **O que acontece:** a 1.2 troca a ELN pela ALN (H13 substituída) e pede para não misturar as duas
  em produção. A 1.4 ratificou GC01 a GC03 e os oito Champion iniciais (CH01 a CH08), e aplicamos
  isso na fase 13: são 16 formas com configuração Alpha. As outras 48 continuam como referência
  herdada, com a ELN, e a 1.5 diz que a migração começa pelos Ultimate iniciais.
- **O que o GDD diz:** ALN1 a ALN7, H13, §5.1.2, §5.1.3, §5.3.1 e §12 (pendências 1.5).
- **O que o jogo faz hoje (provisório):** as 16 formas iniciais pela ALN; as demais 48 pela ELN
  herdada, até ter ficha.
- **Pergunta:** a mistura vale como transição até as 48 fichas chegarem? Em que ordem e com que
  prazo elas chegam?
- **Da 1.6 à 1.9 (PR #34):** chegaram os sete Ultimate iniciais e as quinze formas do Mapa 1 (UT01 a
  UT07, M1R01 a M1R05, M1C01 a M1C05, M1U01 a M1U05), aplicados na fase 14: 38 formas pela ALN e 26
  pela ELN herdada. O próximo grupo indicado são os Rookie do Mapa 2, sem prazo. Segue a pergunta:
  até lá, as 26 continuam pela ELN no jogo, ou a 1.x quer outra coisa delas?

### DEV-45 · LC5 a LC13 sem definição

- **Origem:** conferência da 1.3 (PR #32), 2026-12-14.
- **O que acontece:** o cabeçalho dos dois documentos diz que "ALN1–ALN7, LC5–LC13 e a direção
  PAS1–PAS4 permanecem vigentes", mas nenhum dos dois define LC5 a LC13. Os ids só aparecem no
  histórico da 1.1.
- **O que o GDD diz:** só o rótulo, no cabeçalho e no §14.
- **O que o jogo faz hoje:** segue as regras da 1.1 com id próprio (XP3, XP5, XP10, E11 e as
  demais) e ignora os rótulos LC.
- **Pergunta:** LC5 a LC13 são outro nome desses ids ou regras que ficaram fora do documento?

### DEV-46 · Hunt no Alpha: níveis, acesso e sequência

- **Origem:** conformidade com a 0.54 e a 1.3 (fase 12), 2026-12-14.
- **O que acontece:** a HUNT7 fixa os chefes de Hunt nos níveis 20 e 75 e a HUNT9 abre as Hunts
  com conta 15 e 60, "baseline MVP; a revisar no Alpha". No Alpha o Ultimate chega no nível 45 (E11).
  A HUNT10 deixa a homologar a restituição de poções por falha técnica e se o Digimon desmaiado
  fica fora das repetições da sequência ("convenção do simulador"). No farm, o jogo revive quem
  caiu (decisão do responsável, DEV-28).
- **O que o GDD diz:** HUNT7, HUNT9, HUNT10, B5 e B7.
- **O que o jogo faz hoje (provisório):** níveis 20 e 75, acesso 15 e 60, desmaiado fora até o fim
  da sequência, como na convenção do simulador, e nenhuma restituição de poções. O servidor só vê a
  desconexão pela falta de requisições: conta a batalha que acaba até 20 s depois da última, e o
  cliente pergunta a cada 10 s. A batalha sem vencedor em 120 s (DEV-05) encerra a sequência como a
  derrota.
- **Pergunta:** os níveis e o acesso das Hunts mudam no Alpha? E o desmaiado na sequência fica fora
  ou volta como no farm?

### DEV-47 · XP de conta e de Tamer, e a Jogress no Alpha

- **Origem:** conformidade com a 1.1 (fase 12), 2026-12-14.
- **O que acontece:** a XP-Alpha vale para Digimon. Conta e Tamer "não foram recalibrados" (XP9,
  T12, BAL2). A J4 deixa em aberto o destino da reserva de XP na fusão, e a J7 mantém os
  componentes de Jogress no nível 75 ("não reduzir automaticamente a 45"), mesmo com o Ultimate
  convencional no 45 (E11, ECO22).
- **O que o GDD diz:** XP9, XP10, T12, BAL2, J4 e J7.
- **O que o jogo faz hoje (provisório):** conta e Tamer recebem a XP-B por abate e os Digimon, a
  XP-Alpha. A reserva dos componentes de uma Jogress é somada na reserva do resultado, sem virar
  XP de progressão. A Jogress pede componentes no nível 75.
- **Pergunta:** a conta e o Tamer passam à XP-Alpha? O que acontece com a reserva na Jogress? O
  requisito da Jogress muda no Alpha?

### DEV-48 · HoT da TT-A e ordem das passivas

- **Origem:** conformidade com a 1.3 (fase 12), 2026-12-14.
- **O que acontece:** a TT-A e a Dumdum Uppercut (CH06) deixam a homologar a reaplicação do HoT, a
  SKI do aplicador entre os ticks e depois da derrota, e as interações simultâneas. A PAS20 e a C14
  deixam pendente a prioridade entre reações passivas no mesmo instante. Também não dizem se a
  reação a um básico sai quando esse básico encerra a batalha ou quando o dono da passiva cai no
  mesmo instante, nem se a apropriação da Lillymon (D64) vale para a cura contínua e a cura de
  passiva. A PAS21 da 1.4 respondeu as auras da mesma linha (vale a mais forte, aplicado na fase
  13), mas deixa a homologar a combinação de auras do mesmo tipo de linhas diferentes, a das
  linhas de Jogress e a interação do TK1 com a D64.
- **O que o GDD diz:** TT-A, H14-A, CH06, PAS20, PAS21, TK1, C14 e §4.1 e §4.2 das Fórmulas.
- **O que o jogo faz hoje (provisório):** os valores ficam nas Lacunas da SPEC. Auras do mesmo tipo
  de linhas diferentes se multiplicam (hoje nenhuma forma do elenco cria esse caso), e a parte da
  cura que a D64 desvia já leva o bônus do T.K. de quem cura, sem outro bônus na transferência.
- **Pergunta:** que regras valem para o HoT, para a ordem das reações passivas e para auras de
  linhas diferentes?
- **Na 1.9 (PR #34):** o TK1 vale para a cura que a D64 desvia, pelo T.K. da equipe da Lillymon,
  sem repetir o bônus de quem curou; a fase 14 aplica. Seguem abertos o HoT (também o da Rapidmon,
  UT05), a ordem das reações passivas (agora com TEN-A, PAL-A, GOB-B e ETE-A reagindo no mesmo
  instante) e as auras de linhas diferentes.

### DEV-49 · D74: 20/40 ou 25/50

- **Origem:** conferência da 1.3 (PR #32), 2026-12-14.
- **O que acontece:** o §12 da 1.3 diz que a D74 tem "divergência herdada [20/40 vs 25/50] a
  conferir com responsável". A 0.53 tinha confirmado 20% e 40% (DEV-35).
- **O que o GDD diz:** D74 e §12.
- **O que o jogo faz hoje:** 20% de referência e 40% de teto.
- **Pergunta:** qual par vale?

### DEV-50 · Tamanho na tela por estágio

- **Origem:** batalha de farm no mapa real (`feat/visual-overhaul`), 2026-12-15.
- **O que acontece:** a arte de cada espécie tem o tamanho que o artista deu, e nela um Agumon ocupa
  quase a mesma tela que um Greymon; uma evolução não lê como maior que o Rookie dela.
- **O que o GDD diz:** define o tamanho de nascimento de cada Digimon (BAL3), que escala o desenho, e
  nada sobre o tamanho relativo entre espécies ou estágios.
- **O que o jogo faz hoje:** puxa cada espécie em direção a um alvo do estágio, 60% do caminho e no
  máximo 20% para cada lado; os alvos (54, 80 e 99) saíram da média medida da arte. O tamanho de
  nascimento multiplica por cima.
- **Pergunta:** o game design quer definir o tamanho na tela por estágio ou por espécie (por exemplo,
  uma tabela de alturas), ou fica a regra provisória?

### DEV-52 · O Tamer pode ficar no Hub enquanto a equipe farma?

- **Origem:** Hub andável (`feat/hub`), 2026-12-15.
- **O que acontece:** o Hub virou uma cidade onde o Tamer anda e fala com a Loja, os Ovos, as Hunts
  e os Mapas, e é onde os jogadores devem se encontrar quando houver multiplayer. Hoje ir ao Hub
  para o farm, então todo tempo passado na cidade não rende nada, e um jogador que quiser conversar
  ou esperar alguém ali perde o farm.
- **O que o GDD diz:** nada sobre o Hub além de curar e parar o farm.
- **O que o jogo faz hoje:** ir ao Hub cura a equipe e para o farm; a cidade só aparece com o farm
  parado.
- **Pergunta:** o Tamer pode estar no Hub enquanto a equipe segue farmando? Se pode, a equipe
  farma no mapa de antes, com as mesmas regras de HP e derrota, e o que cura passa a ser só a
  chegada dela ao Hub?
- **Sugestão do desenvolvimento:** separar o lugar do Tamer do da equipe resolveria o multiplayer
  sem mexer no farm; fica a pergunta em aberto, por decisão do responsável.

### DEV-53 · O Tamer em campo e o retrato da conta

- **Origem:** Tamer na batalha (`feat/visual-overhaul`), 2026-12-16, ideia do responsável.
- **O que acontece:** o Tamer só aparecia na placa do jogador e na tela de Tamers. Agora o ativo
  fica em campo em toda batalha, e a conta escolhe um retrato.
- **O que o GDD diz:** o Tamer não luta (12.18); nada sobre ele em campo nem sobre retrato.
- **O que o jogo faz hoje:** o Tamer ativo fica atrás da equipe no farm, no chefe e na Hunt, no
  tamanho do Hub, só como encenação: sem HP, nunca alvo. Chama pelo nome o aliado que
  começa uma skill, e pula na vitória. O retrato sai dos Tamers e das espécies dos Digimon
  que a conta tem; sem escolha, é o Tamer ativo; o escolhido fica mesmo depois que o Digimon sai da
  coleção.
- **Pergunta:** o game design quer regra para algum destes pontos? Em especial: o retrato de uma
  espécie que a conta não tem mais continua valendo, ou volta ao Tamer ativo? E o retrato pode vir
  de outras fontes (marcos, chefes vencidos)?

### DEV-54 · Skins de Tamer e de Digimon

- **Origem:** Tamer na batalha (`feat/visual-overhaul`), 2026-12-16, ideia do responsável.
- **O que acontece:** com o Tamer em campo e o retrato na placa, o jogo passa a ter lugar para
  cosméticos: roupa do Tamer, cor do Digimon, moldura ou retrato exclusivo. Nada disso existe.
- **O que o GDD diz:** nada sobre cosméticos. O MVP não vende nada, e sorte paga não existe em
  versão nenhuma.
- **O que o jogo faz hoje:** não há skin, nem loja de cosmético. O retrato só oferece o que a conta
  já tem.
- **Pergunta:** haverá skins depois do MVP? Se sim: de quê (Tamer, Digimon, retrato), como se
  ganham (marco, evento, compra) e, se houver venda, por qual moeda?
- **Sugestão do desenvolvimento:** só cosmético, sem efeito em combate, e só compra direta do item
  escolhido, nunca caixa ou sorteio. Não é decisão.

### DEV-55 · EHP "com resistências" na Sting Strike

- **Origem:** conformidade com a 1.6 (fase 14), 2026-12-17.
- **O que acontece:** a UT03 diz que o EHP do seletor da Paildramon "considera resistências elegíveis
  e escudo, com homologação do seletor pendente".
- **O que o GDD diz:** UT03, §5.5.2 e Fórmulas §4.3.
- **O que o jogo faz hoje (provisório):** EHP = (HP + escudo) dividido pelo que passa de um ponto de
  dano da skill: DEF, afinidade, bônus de dano do Tamer, passiva de dano da Paildramon, resistência
  a dano direto, Sacred Barrier e as guardas próprias do alvo (WGR-B, MKA-B). Empate pela H4.
- **Pergunta:** é essa a lista de resistências elegíveis?

### DEV-56 · Thunder Focus: contra quem contam os dois básicos

- **Origem:** conformidade com a 1.9 (fase 14), 2026-12-17.
- **O que acontece:** a M1U03 pede "pelo menos dois básicos consecutivos contra o alvo da skill desde a
  última aplicação de skill". O alvo da skill só existe na aplicação (o primeiro inimigo vivo), e os
  básicos podem ter ido a outro inimigo por Provocar ou porque o primeiro caiu.
- **O que o GDD diz:** M1U03, §5.6.1 e Fórmulas §4.6.
- **O que o jogo faz hoje (provisório):** conta os básicos seguidos no mesmo inimigo desde a última
  skill; o bônus de 15% vale se, na aplicação, o alvo da skill é esse inimigo e a conta chegou a 2.
  Trocar de alvo recomeça a conta em 1, e a aplicação da skill a zera. A Glacial Focus (M1C03-R), que
  também lê básicos seguidos no mesmo inimigo, não zera a conta na skill: um básico logo depois da
  skill no mesmo alvo já dá a energia extra.
- **Pergunta:** é essa a leitura? E a skill interrompe a sequência da Glacial Focus?

### DEV-57 · Retribution e Grudge: ordem e natureza do contra-ataque

- **Origem:** conformidade com a 1.7 e a 1.9 (fase 14), 2026-12-17.
- **O que acontece:** a ETE-A contra-ataca com "40% do dano bruto de básico normal", e a GOB-B e a
  OGR-A armam uma carga, ambas "após o lote de básicos" como convenção de teste. Não está dito se o
  contra-ataque é um básico para as outras regras (Henry, Entangling Threads, Iron Courage, Matt) nem
  a ordem quando a Etemon e o Goblimon ou o Ogremon estão na mesma equipe.
- **O que o GDD diz:** M1U05, GOB-B, OGR-A, C14 e H20 (a homologar).
- **O que o jogo faz hoje (provisório):** depois de todos os básicos do instante, as cargas armam e os
  contra-ataques saem, aliados antes, na ordem de campo. O contra-ataque é dano direto com o ATK
  atual da Etemon, no primeiro inimigo vivo, sem Provocar: passa por DEF, afinidade, escudo,
  resistência e Sacred Barrier, mas não pelas reduções de básico (Henry, Entangling Threads, Iron
  Courage), e não conta como básico para nenhuma passiva. Na tela, ele é encenado como um básico.
  Ele sai mesmo com a Etemon atordoada ou no meio de uma skill da equipe. Durante a recarga de 3 s, os
  básicos recebidos seguem contando até 3, então o primeiro básico depois da recarga já dispara outro.
- **Pergunta:** o contra-ataque é básico para alguma dessas regras? E qual a ordem dentro do lote?
  Atordoamento ou skill seguram o contra-ataque? Os básicos recebidos na recarga contam?

### DEV-58 · Poison e Digital Hazard sob Purificação e imunidade

- **Origem:** conformidade com a 1.8 (fase 14), 2026-12-17.
- **O que acontece:** a 1.8 cria o Poison como categoria de DoT e pede "imunidades e Cleanse da
  categoria" para a DEF↓ e o ATK↑ do Digital Hazard, mas nenhuma regra diz o que uma purificação ou
  uma imunidade faz com um Poison, e a PAS22 deixa em aberto se a DEF↓ e o ATK↑ ficam ligados.
- **O que o GDD diz:** PAS22, M1R02-R, M1C02-R e Fórmulas §4.5.1.
- **O que o jogo faz hoje (provisório):** nenhuma purificação ou imunidade toca o Poison. A DEF↓ e o
  ATK↑ são independentes, como no teste do game design: uma imunidade a DEF↓ barra a DEF↓ e deixa o
  ATK↑. Pelo mesmo motivo, uma Purificação de DEF de um aliado tira a DEF↓ e o ATK↑ fica; uma DEF↓
  mais forte já no Guilmon (H10) barra a dele e o ATK↑ entra; e, pela PAS14, o Guilmon conta como
  "com debuff" para o Matt enquanto a DEF↓ dura.
- **Pergunta:** quem tira ou barra um Poison? A DEF↓ e o ATK↑ do Digital Hazard se ligam? A DEF↓ que
  o próprio Digimon se aplica conta como debuff para o Matt?

### DEV-59 · Emblemas do kit da ficha

- **Origem:** kit da ficha (conferência da 1.5), 2026-12-15; separado do DEV-51 na fase 14.
- **O que acontece:** os emblemas de Gelo e Água quase não se distinguem em 22 px (ladrilho da
  coleção); os de subespécie têm 384 px, um terço dos outros; e as molduras `variable`, `unknown` e
  `no_data` não têm uso no jogo. O retrato ilustrado da referência só existe para o Agumon, e a ficha
  usa o sprite de batalha. O papel ("DPS Bruiser") da referência ficou fora, porque o GDD só o define
  para parte das formas.
- **O que o GDD diz:** `docs/game-design/art/emblems/`.
- **O que o jogo faz hoje:** usa os emblemas como vieram, sem molduras extras nem papel.
- **Pergunta:** a arte pode ser revista nesses três pontos? O papel vai ser definido para as 64 formas?

## Encerrados

- **DEV-51 · Cadastro da classificação por elemento e subespécie:** respondido na 1.9 (o cadastro das 64 formas em `docs/game-design/DMI_Classificacao_Digimon.md`, PR #34), aplicado na fase 14: 20 formas mudaram em relação ao provisório. A família do ovo segue no DEV-43 e os pontos da arte dos emblemas, no DEV-59.
- **DEV-37 · Entrada e recompensas das Hunts por ticket:** respondido na 0.54 (HUNT8–HUNT13), aplicado na fase 12; os níveis, o acesso e a sequência no Alpha seguem no DEV-46.
- **DEV-13 · DNA de inimigo que não é Rookie:** respondido na 0.54 (HUNT11: a Hunt não rende DNA nem ovo) e na 0.51 (PVE23, para o chefe de Farm), aplicado na fase 12.
- **DEV-34 · Nível dos inimigos: referência ou nível fixo:** respondido na 0.53 (PVE20: faixa por mapa, um nível por encontro), aplicado na fase 11 (PR #30).
- **DEV-33 · Quanto sobe a recompensa do chefe evoluído:** respondido na 0.53 (PVE23: as mesmas chances, sem aumento), aplicado na fase 11 (PR #30).
- **DEV-32 · Receita da Silphymon e ramificação do Gotsumon:** respondido na 0.53 (E7, J7, J8: Silphymon com os requisitos e o custo da Paildramon); o jogo já seguia (PR #30).
- **DEV-31 · Derrota contra chefe sem a B7.1:** respondido na 0.53 (B7.1), aplicado na fase 11 (PR #30).
- **DEV-30 · Chefe do Mapa 2:** respondido na 0.53 (PVE18: dois Dracomon no nível 15), aplicado na fase 11 (PR #30).
- **DEV-29 · O GDD e as fórmulas viraram registro, e ler a regra vigente custa caro:** respondido na 0.52 (PR #26), que separou a regra vigente do histórico; ficou acima da meta de ~60 KB (GDD com 111 KB, fórmulas com 31 KB).
- **DEV-26 · Ovo de boss com a bolsa cheia:** respondido na 0.53 (HUNT2, INV17: fila de resgate), aplicado na fase 11 (PR #30).
- **DEV-25 · Alcance do reset do relógio do chefe:** respondido na 0.53 (HUNT6: a ausência zera todos os relógios); o jogo já seguia (PR #30).
- **DEV-23 · Mapas 2 e 3 e o DNA das linhas iniciais:** respondido na 0.51 e na 0.53 (PVE18, PVE20 a PVE23), aplicado na fase 11 (PR #30); a fonte de DNA das demais linhas iniciais segue no DEV-39 (PR #29).
- **DEV-21 · Oito Tamers no alfa e as trilhas:** respondido na 0.53 (PROG10, PROG6: os oito Tamers e as trilhas inteiras no MVP); o jogo já seguia (PR #30).
- **DEV-20 · Poções em sequência, decisão do responsável:** respondido na 0.53 (ECO9, ECO10, Digi-C11: poções instantâneas e intervalo de 2 s), aplicado na fase 11 (PR #30).
- **DEV-17 · Farm offline: os detalhes que faltam:** perdeu o objeto com o farm offline adiado na 0.53 (PROG11 a PROG20); o offline do alfa segue no DEV-40 (PR #30).
- **DEV-16 · Recompensa por inimigo:** respondido na 0.53 (ECO33, XP10, XP9), aplicado na fase 11 (PR #30); o ponto de arredondamento da XP-B fica no DEV-41.
- **DEV-14 · Pontos de partida da progressão:** respondido na 0.53 (XP4, XP5, BAL1, BAL2), aplicado na fase 11 (PR #30).
- **DEV-12 · Famílias de energia:** respondido na 0.53 (AQ-O2, ECO12: energia genérica, famílias fora do MVP); o jogo já usava uma energia só (PR #30).
- **DEV-03 · Bosses intermitentes: o que falta para implementar:** respondido na 0.53 (PVE18, B7.1, HUNT5) e aplicado na fase 11 (PR #30); a entrada e as recompensas das Hunts seguem no DEV-37 e o desbloqueio por chefe no DEV-38 (PR #29).
- **DEV-24 · Ultimate das cinco linhas novas:** respondido no complemento da 0.47 (12.55, D63 a D67), aplicado na fase 10 (PR #27). A revisão 0.53 mantém as cinco fichas aprovadas (PR #28).
- **DEV-09 · Espécies fora do elenco aprovado:** respondido na 0.51 (elenco de 64 formas, sem as cinco provisórias, e o Hawkmon na D69), aplicado na fase 10 (PR #27). Os inimigos da Hunt seguem provisórios, nas Lacunas da SPEC.
- **DEV-04 · Jogress: aquisição, herança e custo:** respondido na 0.46 (J1 a J12), aplicado na fase 9.
- **DEV-15 · Chip genérico ou por elemento:** respondido pela ECO20 ("chips genéricos"), já aplicado na fase 8.
- **DEV-11 · Várias equipes salvas e o deploy de uma delas:** respondido na 0.45 (INV9, INV14), aplicado na fase 8 com as equipes salvas.
