# Digital Masters Idle — Fórmulas Universais

**Revisão 0.52 | 08/12/2026 | DEV-29 — reorganização editorial**

Base editorial: [Fórmulas 0.51](archive/Digimon_Formulas_Universais_rev_0.51.md) e [GDD 0.51](archive/Digimon_Game_Design_rev_0.51.md). Referência complementar: [GDD 0.52](Digimon_Game_Design_Consolidado.md). Fichas e parâmetros individuais vigentes estão na seção 5 do GDD, pelos IDs de habilidade; não duplicar ficha. As expressões abaixo preservam os limites e estados de aprovação da origem; identidades analíticas não são novas regras. Estados: aprovado, candidato, proposta, em aberto, substituído. Toda duração em segundos, salvo indicação de minutos/horas; porcentagens como frações nas equações; pp = pontos percentuais. Nível inteiro N≥1; tamanho s em porcentagem, não fração. Coeficientes de ATK/SKI adimensionais; HP/dano/escudo/atributos em pontos; energia por ação em pontos de barra; frequências em ações/s. Variáveis naturais não incluem efeitos temporários.

## 1. Atributos, nível, tamanho, evolução e mitigação

**Digi-P1** — **Aprovado.** Níveis ilimitados; escala de centenas de milhares.

**Digi-P2** — **Aprovado.**

$$G(N)=\left(1+\frac{N-1}{K_G}\right)^P$$

Aprovado (P2–P3): $K_G=50$, $P=1{,}5$. Nível ilimitado, evolução preserva nível, ganhos automáticos sem distribuição manual. Fórmula de XP aprovada na 0.41: $XP(N)=10(N+9)^2$ (XP4), distinta de G(N).

**Digi-P3** — **Aprovado.** Crescimento automático sem distribuição manual, G(N) de P2.

**Digi-O1** — **Aprovado.** B0=200; orçamento natural em pontos de atributo.

**Digi-O2** — **Aprovado.** Pesos iguais de VIT, ATK, SKI e DEF; distribuições D_i não negativas, soma 1.

**Digi-O3** — **Aprovado.**

$$B=B_0\,G(N)\,E\,Q\,F_f$$

$$C_{i,\mathrm{nat}}=B D_i,\qquad \sum_{i=1}^{m}D_i=1,\quad D_i\geq0$$

$m=4$ (VIT, ATK, SKI e DEF); $E$ representa evolução e $Q=q(s)=s/100$ o multiplicador de tamanho confirmado. Aprovado como base inicial (O1–O3, E3): $B_0=200$, pesos iguais, $E=1/1{,}5/2{,}25$ para Rookie/Champion/Ultimate. Não usar multiplicador direto da letra. Ver Q15/AQ-O3 no GDD. Para o multiplicador de forma, ver Digi-E6. Não há multiplicador de Raridade. Aplicação de equipamentos/buffs/debuffs permanece em aberto. Não transferir automaticamente para E ou Q a diferença de poder que antes vinha de R.

**Digi-E3** — **Aprovado.** Multiplicador de estágio E=1/1,5/2,25 para Rookie/Champion/Ultimate, referência inicial. Não multiplicar novamente fichas já escaladas.

**Digi-E6** — **Aprovado.** F_f=1 para formas convencionais. Paildramon e Silphymon têm F_f=1,5 conforme J1/J13. Outras formas excepcionais têm multiplicador definido individualmente quando aprovado.

**VIT1** — **Aprovado.** HP_max=2×VIT_efetiva. HP não entra no orçamento; antigo primeiro valor das fichas é VIT. Sem aplicar tamanho/estágio novamente. Cura, escudo, DoT e EHP usam HP derivado conforme suas próprias regras. Migração HP salvo e HP pós-level/evolução/fusão pendentes.

Tamanho Q9: **Conversão confirmada:** para tamanho $s$ expresso em pontos percentuais (80 a 180):

$$q(s)=\frac{s}{100},\qquad C_{i,\mathrm{nat}}(s)=C_{i,\mathrm{nat}}(100)q(s)$$

Aplicar uniformemente a VIT, ATK, SKI e DEF naturais; derivar HP máximo conforme VIT1, sem aplicar tamanho novamente. Ex.: 80/130/180 = 0,80/1,30/1,80; razão extrema 1,80/0,80=2,25. Sem lambda ou pesos específicos. Não aplicar tamanho duas vezes. Mesma forma, nível, tamanho e demais variáveis iguais produzem mesmo resultado independentemente da grade, upgrade ou caminho evolutivo. Proposta: não alterar automaticamente intervalo, energia, coeficientes ou hitbox. Efeitos de equipamentos/buffs ainda pendentes.

**Digi-M1** — **Aprovado.** Cada básico tem coeficiente, intervalo e energia próprios. Dano bruto = ATK efetiva × c_b. Efeito absoluto de skill = SKI efetiva × c_s. Valores individuais no GDD; a base de prototipagem 100% ATK não é nova ratificação de tempos antigos.

**Digi-M2** — **Aprovado.**

$$r=m_{\max}\frac{D}{K_D+D},\qquad X_{\mathrm{final}}=X_{\mathrm{bruto}}(1-r)$$

$D=DEF$ efetiva é a defesa única confirmada para ambos os tipos de dano no MVP. Distinção de básicos e skills confirmada; não confundir tipo de dano com escalador. Modelo aprovado como base inicial (M2):

$$K_D=K_{D0}G(N_{def})^\gamma\left(\frac{G(N_{atk})}{G(N_{def})}\right)^\delta$$

Parâmetros aprovados para balanceamento inicial: $K_{D0}=40$, $\gamma=0{,}90$, $\delta=1$, $m_{\max}=0{,}90$. Aprovados para Digimon (M2). K não depende de tamanho nem evolução.  K não depende de tamanho, estágio, grade ou nível do conteúdo. FRC global descartado.

**Digi-M3** — **Aprovado (meta).** PvP entre equivalentes de nível alto deve durar mais que no início; validar com equipes reais; não impor timeout.

## 2. Afinidades e modificadores de Tamer

**Digi-AF1** — **Aprovado.** Vaccine > Virus > Data > Vaccine.

**Digi-AF2** — **Aprovado.** Free incluído; correção unilateral AF9.

**Digi-AF3** — **Aprovado.** Multiplicadores convencionais ratificados por AF6/AF7.

**Digi-AF4** — **Aprovado.** Afinidade afeta exclusivamente dano por par (básico, skill ofensiva, DoT/Bleed), não cura, escudo, controle ou energia.

**Digi-AF5** — **Aprovado.** Sem afinidade elemental no MVP.

**Digi-AF6** — **Aprovado.** Modelo recíproco para convencionais, não Free.

**Digi-AF7** — **Aprovado.** Vantagem 1,20; desvantagem 1/1,20; neutro 1.

**Digi-AF8** — **Aprovado.** Sem bônus de composição de afinidade.

**AF9** — **Aprovado (corrigido 0.22).** Free ofensivo 1,10 contra convencionais; entrada neutra 1; Free×Free 1. Selecionar um único multiplicador.

| Atacante / alvo | Vaccine | Data | Virus | Free |
|---|---:|---:|---:|---:|
| Vaccine | 1 | 1/1,20 | 1,20 | 1 |
| Data | 1,20 | 1 | 1/1,20 | 1 |
| Virus | 1/1,20 | 1,20 | 1 | 1 |
| Free | 1,10 | 1,10 | 1,10 | 1 |

Aplicar multiplicador A sobre dano após mitigação, antes de escudo. Tamers GDD T15/T20/T23–T28: Tai ATK×1,08; Matt dano×1,20 sob debuff de propriedade (não por quantidade, stun sozinho não qualifica); Davis dano×1,05; Ken tempos execução/aplicação×0,80, não duração; Takato frequência×1,05 sem compensação; Henry básicos recebidos×0,90; T.K. cura de skills×1,20, não poções; Kari escudo inicial×1,20. Apenas ativo, não escalam com nível. Ordem completa de multiplicadores e interação com H27/H32 a homologar.

## 3. Energia, temporizadores e indicadores

**D13 (GDD) — Aprovado; referência cruzada.**

Nos combates com skills há uma barra coletiva. Cada ação básica gera energia (não multiplicar por hits/alvos no MVP); ao completar a barra consome-se toda a energia acumulada e executam-se as skills em ordem própria configurada, independente dos slots de campo (C16). Não recarregar entre skills. Voltar a acumular energia após a conclusão da sequência. Energia por ataque pode variar; básicos automáticos e independentes com temporizador próprio. Todos os básicos aliados param na sequência; inimigos continuam agindo, salvo efeitos impeditivos. Digimon derrotados não geram energia e suas skills são ignoradas. Farm MVP só básicos, sem geração de energia. Combates com skills começam com barra vazia (E_0=0), exceto bosses (B6: E_0=60 bilateral). Capacidade inicial de prototipação $E_{max}=100$ aprovada (D13); fontes de variação, simultaneidade e tratamento operacional do excesso em aberto.

**D13 / C13 (GDD) — Candidato analítico, não regra de resolução:** geração durante fase de básicos

Os Digimon vivos atacam independentemente na fase de carga. Os derrotados contribuem zero. Se a energia por ataque é $e_i$ e o intervalo de básico é $T_i>0$, sem interrupções:

$$EPS_i=\frac{e_i}{T_i},\qquad \dot{E}\approx\sum_{i\in V}EPS_i$$

$V$ é o conjunto de Digimon vivos e aptos a atacar, assumido constante para a aproximação.

EPS é um indicador derivado durante a fase de básicos, não atributo aprovado. Intervalo e energia por ação são parâmetros independentes.

$$T_{\mathrm{carga}}\approx\frac{E_{\max}-E_0}{\dot{E}}$$

Para $\dot E>0$, com $E_0$ a energia inicial e $0\leq E_0<E_{\max}$ (no início de combate com skills, $E_0=0$, salvo B6). Esta é uma aproximação de taxa contínua; o tempo real depende dos instantes discretos de ataques, simultaneidade, acertos, interrupções e regras de excedente. Não implica SPD existente.

Se a sequência for estritamente serial, sem pausas adicionais, e cada skill durar $s_i$, então:

$$T_{\mathrm{seq}}=\sum_{i=1}^{3}s_i,\qquad T_{\mathrm{ciclo}}\approx T_{\mathrm{carga}}+T_{\mathrm{seq}}$$

Durante a sequência, a geração por básicos é zero. Os temporizadores dos básicos são pausados durante a sequência e retomados ao final com o progresso preservado (C13). A soma das durações inclui apenas skills executadas; se todos sobreviverem são três. A aproximação não resolve derrotas durante execução, fim de ondas ou simultaneidade. Para uma fase sem interrupções, iniciada com temporizadores zerados e primeiros básicos após um intervalo completo, o total potencial de energia em tempo t é $\sum_{i\in V}e_i\lfloor t/T_i\rfloor$; o primeiro instante em que atinge a capacidade determina o gatilho, sujeito à política de resolução simultânea. Modelo discreto candidato, não especificação de desempate.

### Indicadores derivados

Para uma ação básica de dano positivo constante, sem interrupções: $DPS_{\mathrm{básico}}=D_{\mathrm{final}}/T$. No farm MVP, sob alvos disponíveis e sem interrupções, DPS da equipe pode ser aproximado por soma dos DPS básicos dos vivos; em combates com skills, o DPS depende da sequência, do tempo ocupado por skills, dos efeitos e dos alvos. Não usar a fórmula isolada como previsão de desempenho real. Uma simulação discreta será necessária.

C13/C15/C16: progresso normalizado q preservado durante pausa; efeitos reais não pausam. H25: frequência efetiva = (1+b_freq)(1+b_Takato)(1−r_slow)/I, I em segundos; intervalo efetivo inverso; maior haste, maior Slow, fatores separados. Energia por ação não muda com frequência, salvo D93.1. D29 stun preserva progresso. Empates entre categorias de evento pendentes. IC1/D91 seletor de maior frequência ignora pausa de skill/stun, considera modificadores, empate ordem de campo.

## 4. Escalonamento de efeitos

**Digi-H7** — **Aprovado.** Um eixo por efeito, intensidade OU duração. H14 autoriza efeitos múltiplos desde Champion. Efeitos absolutos lineares em SKI; H13 normaliza os limitados pelo próprio nível.

**H13** — **Aprovado.** Usar ELN H13 sem mudar constantes:

$$r=\frac{SKI_{ef}}{K_0 G(N)}\left[1+0{,}10\left(1-\frac{1}{G(N)}\right)\right],\qquad F_{ELN}(r)=\begin{cases}r&r\le1{,}8\\2-\frac{0{,}2}{1+(r-1{,}8)/0{,}2}&r>1{,}8\end{cases}$$

K0 = SKI de referência da habilidade/forma em N1/tamanho100%, fixo mesmo se distribuição mudar, não incluir tamanho/buffs; G(N) do executor, nunca oponente. V=V_ref F_ELN(r); F(0)=0, teto assintótico 2V_ref, derivada contínua em r=1,8; sem piso positivo universal, exceto mínimos explicitados nas fichas D57/D58/D63/D64. Limite seguro define V_ref (redução percentual não acima de 100%). Para distribuição de referência/tamanhos 80–180%, r∈[0,8;1,98); perda isolada de 20% SKI reduz efeito 16,4–20%, exatamente 20% em região linear. Não vale para buffs arbitrários. Crescimento residual de nível até 10% no argumento; não alterar SKI bruto.

**Digi-H9** — **Aprovado.** DoT temporizado: D_bruto_tick=a HP_max_original_alvo; dano após DEF = D_bruto_tick(1−M), afinidade/modificadores e escudo normalmente. Duração via ELN, a e intervalo fixos por ficha. H15: aplicações independentes, primeiro tick após intervalo, último inclusive quando coincide com expiração, sem parcial, recalcular mitigação por tick, persiste após morte aplicador. H23/H28: HP máximo antes de Fragmentação.

H16 (GDD): e_gerada=e_vigente(1−r_supressao), maior intensidade, preservar frações; não drena barra nem altera frequência ou sequência iniciada. D63 drena e'=max(0,e−20) sem transferir. D93.1 e_vigente=6 sob buff próprio, caso contrário 18.

H17 (GDD): cura efetiva = min(HP_faltante, h(1−r_anticura)), h após modificadores do aplicador; maior anticura, não poções/escudos, cura não revive. HP faltante calculado sobre máximo disponível.

Com $p$ a fração de penetração e $D_{ef}$ a DEF efetiva após modificadores, $D'=D_{ef}(1-p)$ e $M'=0,90D'/(K_D+D')$; dano após mitigação = dano bruto × (1−M'), com afinidade e passivas aplicáveis nas posições já previstas. Para D65, p=0,10, bruto=3×SKI efetiva. Sem penetração, p=0.

Se $d\ge0$ é o dano que alcançaria o alvo após mitigação, afinidades e demais multiplicadores, $S\ge0$ é a absorção restante do escudo ativo e $m\ge1$ é o fator de dano contra escudo, então:

$$A=\min(S,md),\qquad S'=S-A,\qquad D_{HP}=\max(0,d-A/m).$$

Limitar HP perdido ao HP atual; m=1,5 nos ticks de Lillymon, m=1 nos efeitos sem bônus. Ex.: d=100, S=90, m=1,5 → escudo absorve 90 e HP perde até 40; sem escudo HP perde até 100. H19 não altera os coeficientes de DoT; $d_{bruto}=q\,HP_{max,alvo}$ com HP máximo derivado de VIT e q=0,08 para D64 ou 0,10 para D66.

Para cura sob H17, sejam $h$ a cura bruta após modificadores do aplicador, $F$ o HP faltante antes da aplicação e $r$ a intensidade efetiva da anticura. Cura sem anticura $C_0=\min(F,h)$; cura real $C_1=\min(F,h(1-r))$; cura efetivamente impedida $I=\max(0,C_0-C_1)$. Se a anticura efetiva que impediu a cura é de Lillymon viva, quantidade candidata à apropriação $A_c=0,5I$. Para o aliado vivo de menor HP atual/HP máximo, com falta $F_a$ e anticura efetiva $r_a$, recuperação real $\min(F_a,A_c(1-r_a))$. Não aplicar bônus de cura novamente, nem disparar outra apropriação. Ex.: h=100 e F≥100, r=0,5 → 50 curados e 25 candidatos à transferência. Se F=30, cura de 50 já preencheria a falta e I=0. Anticuras não somam intensidades; desempate de fontes concorrentes para apropriação permanece a homologar.

D63: se barra coletiva inimiga tem energia $e$, imediatamente $e'=\max(0,e-20)$; não iniciar/cancelar sequência por essa drenagem. H16: contribuição de cada básico do alvo suprimido $g'=g(1-0,5)$; frações preservadas. D67: $ATK_{ef}$ recebe o debuff de 25% segundo as regras universais de modificadores, enquanto o seletor de básico é alterado somente durante Provocar. Seleção no momento do básico; regras de eventos simultâneos e empates ainda a homologar.

H21–H22 (GDD): contador de aplicações bem-sucedidas por combate; D72: +min(0,70;0,30+0,10(n−1)) DEF própria; D77: +min(0,80;0,40+0,10(n−1)) DEF própria, aliados metade, n≥1; duração ELN da ficha. Multihit fixo não redistribui se morto, aleatório re-sorteia vivos, cada hit resolve M2/afinidade/escudo, sem energia adicional.

H23/H28 (GDD): F_c=max(aplicações convencionais), F_a'=min(0,75,F_a+f), F_ef=max(F_c,F_a), HP_disponível=HP_original(1−F_ef), HP_atual'=min(HP_atual,HP_disponível). Clamp não é dano, não passa por escudo; cura limitada, VIT/escudo inalterados. Fim combate restaura máximo sem cura automática. D70 ref.10%/teto20%; D74 ref.20%/teto40%, K0=55; D79 f=0,20 F_ELN(r), K0=85, teto por aplicação 40%, cap agregado75%.

H26 (GDD): dano dependente de HP atual e máximo disponível na aplicação. D76 = SKI[1,6+1,6(1−HP_atual/HP_disponível)]; D81 = SKI[2+1,8(1−HP_atual/HP_disponível)]. H27/SIN3: par Coredramon Azul/Verde ou Wingdramon/Groundramon vivo, multiplicador 0,85 apenas básicos recebidos pelos dois, não terceiro, não cumulativo, inclusive farm.

D50/Paildramon: EHP restante = (HP_atual+escudo_restante)/[(1−M)A] no caso multiplicativo simples; incluir todos fatores pertinentes. Se não linear, refletir dano bruto necessário para eliminar. D_n=1,8 SKI×0,8^(n−1), reavaliar sobreviventes após eliminação, encerrar no primeiro não letal ou sem alvos; sem energia extra; desempate EHP e sincronização a homologar.

H29–H31: D78 n-ésimo impacto no mesmo inimigo = 0,40 SKI[1+0,10(n−1)]; D82 inimigo =0,55 SKI[1+0,10(n−1)], aliado escudo=SKI[0,25+0,06(n−1)]; n=1..6, por alvo/cast, H22/H11. D82 seis disparos todos vivos inclusive executor; D78 inimigos somente.

D83 e ramificação buff de D85: $t=5F_{ELN}(r)$ segundos; $K_0=30$ e $40$, respectivamente. Referência N1/100%, SKI igual a K0: t=5 s, limite 10 s. A intensidade fixa não escala simultaneamente. D83: $D_{pre\ escudo}=D_{conv}(1-0{,}40)$ se dano direto e resistência ativa; caso contrário $D_{conv}$, onde $D_{conv}$ já inclui modificadores convencionais. Aplicar H11 depois. Ex.: 100 de dano convencional direto → 60 antes do escudo. Não confundir com aumento de DEF.

D84: para uma ação básica concluída do alvo em t, cada aplicação j ativa contribui $D_{bruto,j}=0{,}95 SKI_{ef,j}$; aplicar M2, afinidade e modificadores pertinentes por instância e H11 em sequência. Soma bruta para uma aplicação e k ativações enquanto alvo vivo = $0{,}95 SKI_{ef}k$ sob SKI constante. k depende das ações efetivamente concluídas, não de $\lfloor 8/I\rfloor$ universal: pausas, stun, Slow, haste e fase do relógio mudam o número de ações. Não adicionar ticks artificiais nem energia por Bleed. Não alterar H15 ou aplicar H32 a esse dano.

D85: seja A o conjunto de aliados vivos, B o subconjunto com DEF↓ ativa. Se B não vazio, alvo $\arg\min_{i\in B}(HP_i,slot_i)$ e remover DEF↓ elegível; se B vazio, alvo $\arg\min_{i\in A}(HP_i,slot_i)$ e aplicar $b_{DEF}=0{,}30$ por $5F_{ELN}(r)$, conforme H10. Comparação lexicográfica; HP atual absoluto, não HP percentual/EHP. Para um alvo sem outros modificadores de DEF, $DEF'=1{,}30 DEF$; mitigação $M=0{,}9 DEF'/(K_D+DEF')$. Em N1 bilateral, DEF=45, K_D=40: M sem buff=47,6471%, com buff=53,4518%; dano recebido passa de 52,3529 a 46,5482 por 100 de bruto, redução relativa 11,0877%. Não confundir DEF+30% com resistência direta de 30%. Sem novo multiplicador universal.

H35: R'=min(1,5 SKI,R+0,5 D_HP), SKI constante; D90 dano bruto=1,6 SKI+R≤3,1 SKI. D_HP dano direto efetivamente perdido, após escudo, exclui DoT/Bleed/fragmentação; não acumular dano evitado/absorvido. Começa no início, consumo na aplicação bem-sucedida, fim combate zera. H36 imunidade por categoria, D92 DEF↓, sem retroatividade. Alvos D85/GB-C1/D92 e condições exatas no GDD. D91/D84/GG1 Bleed por ação concluída, coeficientes nas fichas, nunca por tempo fixo.

D93/D93.1: +200% fator 3, I=3/3=1 s sem outros modificadores. g=18/(1+2)=6 sob buff, 18 fora; EPS 18/3=6 antes, 6/1=6 após. DPS bruto 185/3=61,6667 e 185/1=185. Aliados +20% frequência, energia inalterada. ELN duração 8F_ELN(r) s, K0=70, teto16 s. Não compensar Takato, outros buffs ou outras formas. Frações/supressão/expiração concorrente a homologar.

## 5. Experiência e progressão

**XP4 (GDD) — Aprovado; equação.** nível inteiro $N\ge1$; custo do nível N ao N+1:

$$X(N)=1000\left(1+\frac{N-1}{10}\right)^2=10(N+9)^2.$$

XP base 1.000, constante de progressão 10, expoente 2. Custo inteiro exato para níveis inteiros, sem arredondamento necessário. Não é a curva de poder $G(N)=(1+(N-1)/50)^{1,5}$, que permanece inalterada. Níveis ilimitados; level up automático. A curva é a mesma régua para conta, Tamer individual e Digimon individual, mas regras de crédito da XP são independentes. A expressão acumulada derivada, tomando zero XP acumulada no nível 1, é:

$$C(L)=\sum_{n=1}^{L-1}10(n+9)^2=\frac{10}{6}[(L+8)(L+9)(2L+17)-9\cdot10\cdot19].$$

$C(1)=0$, $C(L+1)-C(L)=X(L)$. Custo acumulado para passar de nível $a$ para $b\ge a$ é $C(b)-C(a)$, sem descontar progresso parcial. É identidade matemática, não definição de como inicializar XP de starters. Níveis 5 dos starters confirmados; BAL1 e inicialização XP parcial pendente. Não usar ponto flutuante de precisão insuficiente para cálculos exatos em níveis muito altos; representação de inteiros grandes e algoritmo de múltiplos level ups são decisões técnicas a definir. Preservação de excedentes de XP recomendada anteriormente (XP5), detalhes operacionais pendentes.

XP9/BAL2: por vitória de recompensa base x, n elegíveis (vivos ao início), cada um recebe x mesmo se derrotado durante luta; conta e Tamer ativo cada recebem nx. Sem crédito a quem já desmaiado ao início; não inferir XP de derrota. Equivalência aproximada de XP acumulada, não níveis. XP4 vale igualmente para todas progressões; XP inicial, excedente e representação de inteiros grandes a homologar. XP8 ritmo ideal solo três níveis/h: C(N+3)−C(N) em uma hora, começando sem parcial. XP10 recompensa por inimigo/conteúdo em aberto, não escala pelo jogador.

J4–J6: XP_resultado=(XP_1+XP_2)/2 incluindo parcial; recuperar nível via C(L)≤XP<C(L+1), conservar resto. Conta/Tamer sem débito nem crédito. Tamanho resultante média dos dois, duas casas decimais; grade menor cuja faixa Q15 contém tamanho. Limites inclusivos de classificação Jogress no GDD J6; não são faixas de eclosão. J8 custo mínimo chips= custo evolução convencional×número componentes; Paildramon 180 chips, sem Bits, dois componentes Champion≥75. Precisão meia unidade e frações XP média pendentes.

## 6. Qualidade, aprimoramento e probabilidade

**Faixas e aprimoramento:** para grade $g$, faixa inicial $[L_g,U_g]$, largura $W_g=U_g-L_g$ e $u\in\{0,\ldots,10\}$:

$$d_g=W_g/10,\qquad L(g,u)=L_g+u d_g,\qquad U(g,u)=U_g,\qquad A(g,u)=W_g(1-u/10)$$

Q13/BAL3: uniforme na faixa disponível, persistir duas casas decimais; não aplicar automaticamente fórmula de sorteio inteiro. Em +10 faixa colapsa em U. E[s]=(L+U)/2 para distribuição uniforme simétrica; para discreta uniforme inclusiva com passo h, P(teto)=1/((U−L)/h+1) se divisível, somente modelo analítico, não nova regra de RNG. AQ-O3 chances D/C/B/A/S=0,49/0,30/0,15/0,05/0,01. Sob sorteios independentes sem pity, P(≥1 S em k)=1−0,99^k.

**Aprimoramento:** indexar por destino j=u+1 de 1 a 10. Falha simples f_j=0,05(j−1), quebra d_j=0,04 max(0,j−5), sucesso p_j=1−f_j−d_j. Portanto +10 é 0,35/0,45/0,20. Custo por tentativa c_j conforme tabela, não fórmula geométrica. Para j≥7, c_j=100+50(j−6). Energia consumida em todos os resultados; quebra protegida regride o nível atual em 1, sem alterar probabilidades. Grade não altera taxas no MVP.



$$P(\text{avançar antes de destruir}\mid u)=\frac{p_{s,u}}{p_{s,u}+p_{d,u}}$$

$$P(\text{chegar a +10 com o mesmo ovo}\mid +0)=\prod_{u=0}^{9}\frac{p_{s,u}}{p_{s,u}+p_{d,u}}$$

Com custo fixo por tentativa $c_u$, custo esperado na etapa até sucesso ou destruição é $c_u/(p_{s,u}+p_{d,u})$. A garantia de tamanho máximo é condicional a atingir +10.

**Modelo candidato com proteção:** para política fixa de proteção por etapa, $a_u\in\{0,1\}$ (1=proteger), probabilidades fixas e tentativas independentes, probabilidade $h_u$ de chegar a +10 com o mesmo ovo:

$$h_{10}=1,\qquad h_u=p_{s,u}h_{u+1}+p_{f,u}h_u+p_{d,u}a_u h_{\max(0,u-1)}$$

Destruição desprotegida contribui zero. Se há proteção em todas as etapas de risco, estoque ilimitado e chance de sucesso positiva em cada etapa, $h_u=1$; não há garantia de número máximo de tentativas. Para custo esperado até +10 ou destruição, usar recorrência análoga com custo esperado por tentativa somado; com estoque finito incluir o estoque no estado. Consumo somente ao impedir destruição aprovado (ECO24); custo esperado da proteção na tentativa é $a_u p_{d,u} c_{prot}$. A hipótese de consumir a cada tentativa protegida está descartada. Probabilidades e custos de energia aprovados em AQ-O4 no GDD; custo de aquisição em tempo depende da produtividade, não há preço em Bits aprovado.

ECO24/BAL4: proteção somente consumida se quebra impedida; u→max(0,u−1); energia sempre paga quando tentativa executada. Checkbox/avisos conforme GDD. Tabela de custo/chances AQ-O4 no GDD; não duplicar tabela.

Derivação analítica totalmente protegida (ECO24): para destino j=1..10 com p_j e d_j da tabela AQ-O4 no GDD, seja e_j o custo esperado incremental de atingir +j partindo de +(j−1), com retorno após regressões; e_0=0. Se r_j é o custo esperado de uma tentativa, então e_j=(r_j+d_j e_{j−1})/p_j. Total desde +0 = soma de e_j. Para energia, r_j=c_j; para proteções, r_j=d_j; para número de tentativas com risco, r_j=1 se j≥6 e 0 nos demais casos. Sob proteção ilimitada ativa em todas as etapas de risco e tentativas independentes, resultados calculados: 3.023,7458879 energia, 1,739787477 proteções e 13,23514428 tentativas de risco esperadas para +10. Probabilidade de não precisar de proteção = Q_10=0,31905094 (AQ-O4). Com estoque finito, incluir quantidade restante no estado; não há garantia de sucesso sem reposição. Os valores não incluem custo do ovo nem tempo de aquisição.

## 7. Economia, drops, relógios e farm offline

ECO30 saldo por recurso/conta = inicial + créditos − débitos, sem duplicar por integrante; ECO31 sem teto para acumuláveis. GDD ECO27–ECO29 saldos iniciais. DNA/ovo ECO11/AQ-O1, 100 DNA + 1.000 Bits; DNA/energia ECO12/AQ-O2, 1:1. ECO14 recursos uma vez por inimigo, XP independente.

ECO32–37: R_h=A_h pQ para abates/h A_h, probabilidade p, quantidade Q; distribuição múltipla R_h=A_h Σ p(q)q. DNA média 1,5 por abate (60/30/10% de 1/2/3); a 300/h total 450/h; se 1/3 dos abates da espécie, 150/h. Hunt comum 180/h; chip 15/25%→27/45 por h; proteção 0,3/0,4%→0,54/0,72 por h. P(≥1)=1−(1−p)^n, E[X]=np para n tentativas independentes. Metas ECO13/ECO18/ECO20/ECO23 são referências, não garantias ou pagamentos automáticos. Poções ECO37: cura absoluta 100/300/800/2000 HP, Ultimate 50% HP máximo, preço 30/75/180/375/600 Bits. Cura limitada HP faltante, não revive, uso apenas entre combates; arredondamento e HP disponível em transição a homologar.

**ECO33 — Proposta, não ratificada** (entrada de estado GDD). O responsável rejeitou recompensas fixas por estágio e a reta anterior por segmentos. As novas referências explícitas para nível N do inimigo são N=1, intervalo 8–11 Bits; N=200, intervalo 950–1050 Bits. Crescimento por duas retas sem teto, sem escala pelo nível do jogador. Proposta matemática (a ratificar):

$$L(N)=8+\frac{942}{199}(N-1),\qquad U(N)=11+\frac{1039}{199}(N-1).$$


Para N inteiro ≥1, limites inteiros $a=\lceil L(N)\rceil$ e $b=\lfloor U(N)\rfloor$; sortear uniformemente um inteiro inclusivo de a a b. Média $(a+b)/2$. Implementação exata possível com aritmética inteira: a = 8 + ceil(942(N−1)/199), b = 11 + floor(1039(N−1)/199). Para boss de Farm, multiplicar o sorteio convencional de cada integrante por 5 e somar os resultados após vitória; não sortear diretamente no intervalo escalado (isso mudaria a distribuição). Esta convenção de sorteio e arredondamento ainda é proposta. A regra de multiplicador 5× está aprovada. XP do boss 3× por integrante independente do sorteio de Bits.

HUNT2/HUNT3: por integrante de boss Farm 5 DNA próprio e rolagem ovo 5% independente; grade AQ-O3, +0; dois Dracomon: 10 DNA, P≥1 ovo=1−0,95²=9,75%, P(dois)=0,05²=0,25%. Bits 5× convencional do nível de cada membro e XP 3× base cada; ECO33 e XP10 pendentes, PVE23 aumento exato pendente; não copiar para Hunt. HUNT5 chance 0,66 por 10 min de Farm ativo online; sem pity. Relógio pausa fora, >60 s offline ou >600 s fora de toda zona elegível reseta; alcance global HUNT6 a homologar. Não acumular rolagens offline.

$$t_{off}=\min(t_{desconectado},\max(0,6-h_{usado}),t_{derrota})$$

Tempos em horas; t_derrota=+infinito se não houver derrota; se não estava farmando, t_off=0. Atualizar h_usado pelo tempo efetivo, não pela recompensa equivalente. Renovação diária em horário fixo do servidor, sem transferência de saldo; sessões que atravessam a renovação precisam de contabilização por dia. Derrota integral encerra o farm, mesmo se ainda houver cota. Sem reinício automático. Horário exato e tratamento de fronteiras de sessão a homologar.

Para recompensa convencional bruta x obtida no intervalo, crédito quantitativo alvo x_off=0,5x. Para XP por abate k de base x_k e n_k elegíveis, cada elegível recebe 0,5x_k; conta e Tamer ativo recebem separadamente 0,5 n_k x_k. Somar os créditos; não multiplicar novamente por tamanho da equipe. Bits/DNA e outros drops por inimigo seguem ECO14; não contar recompensas de bosses. Curva X não muda. Recompensas de marcos são independentes da redução offline: esta redução refere-se ao farm, não ao prêmio único de nível.

**Inteiros e raridade — Proposta a homologar:** preservar frações internas para XP, Bits, DNA e chips, evitando truncamento por abate. Para drop unitário de proteção, retenção Bernoulli com p=0,5; valor esperado de créditos = metade dos drops convencionais. Precisão e arredondamento finais pendentes. Se a taxa convencional de proteção for r por hora, taxa esperada offline = r/2; não usar diretamente taxa que inclua boss. A redução é de recompensas brutas, não da quantidade de poções usadas: com receita convencional B e consumo de poções de valor C, saldo econômico equivalente offline = 0,5B−C, sem presumir compra automática. Pode ser negativo. Poções debitadas integralmente do estoque; sem consumo em batalha. A derrota interrompe farm. Créditos automáticos ao reconectar com relatório (PROG20), sem duplicação por reconexões; detalhes técnicos a homologar.

Premium futuro: m_off=1 como possibilidade paga; sem alteração aprovada da cota ou da disponibilidade de bosses. Sem cash shop no MVP. As metas 3 níveis/h e 3.000/9.000/24.000 Bits/h continuam referências online conforme condições anteriores; 6h offline equivalem a 3h de recompensas convencionais brutas sob as mesmas condições, não garantem 9 níveis. Nenhuma nova simulação ou mudança de constantes de combate nesta revisão.

PROG2–PROG6: marcos conta {10,20,…,100}, Tamer {25,50,75,100}; resgate manual único se nível≥marco e não resgatado, sem expiração. Tabelas no GDD. INV3/INV10 valores de reciclagem/incubação no GDD; curva 30×48^(g/4) min apenas inspiração, usar tempos aprovados discretos, não extrapolar.

## 8. Limites de aplicação e pendências

Ver GDD §12 para inventário de pendências completo. Em aberto: ordem de eventos simultâneos, energia excedente/frações/hit inválido, empate, efeitos latentes, snapshot de SKI, dano após morte, HP persistente/overkill/KO mútuo, alvo/morte/retarget, proteção e transações, limites de precisão e frações, XP base por abate, ECO33, PVE23, acesso/estrutura Hunt, relógios e offline. Não inferir política universal de Cleanse, imunidade, compensação energética ou novos multiplicadores de boss. Não alterar aprovação de fichas. SIM1: simulador 0.49 arquivado, atualização para 64 fichas pendente.
