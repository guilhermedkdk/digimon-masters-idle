# Digital Masters Idle — Fórmulas Universais

**Revisão 1.12 | 19/12/2026 | Alpha/Beta — Ultimate convencionais do Mapa 2 ratificados**

Base: Fórmulas 1.11 (pacote anterior preservado separadamente). Referência complementar: [GDD 1.12](Digimon_Game_Design_Consolidado.md). Fichas e parâmetros individuais vigentes estão na seção 5 do GDD, pelos IDs de habilidade; não duplicar ficha. As expressões abaixo preservam os limites e estados de aprovação da origem; identidades analíticas não são novas regras. Estados: aprovado, candidato, proposta, em aberto, substituído, adiado. Toda duração em segundos, salvo indicação de minutos/horas; porcentagens como frações nas equações; pp = pontos percentuais. Nível inteiro N≥1; tamanho s em porcentagem, não fração. Coeficientes de ATK/SKI adimensionais; HP/dano/escudo/atributos em pontos; energia por ação em pontos de barra; frequências em ações/s. Variáveis naturais não incluem efeitos temporários.

## 1. Atributos, nível, tamanho, evolução e mitigação

**Versionamento e escopo:** 0.x = MVP (baseline congelada 0.54); 1.x = Alpha/Beta. Rev. 1.4 ratifica GC01–GC03, CH01–CH08, TK1 (Modelo B) e PAS21 revisada por linhagem. A rev. 1.6 ratificou UT01–UT07; a rev. 1.7 ratificou M1R01–M1R05; a rev. 1.8 ratifica M1C01–M1C05, revisa PAS14, formaliza PAS22 e restringe PAL-A/TOG-A a Poison (M1R02-R/M1C02-R). A rev. 1.9 ratifica M1U01–M1U05 e TK1 na apropriação de cura. A rev. 1.10 ratifica M2R01–M2R04. A rev. 1.11 ratifica M2C01–M2C05 e ALN8. A rev. 1.12 ratifica M2U01–M2U05. As 23 formas iniciais, as quinze do Mapa 1 e catorze do Mapa 2 têm configuração Alpha aprovada (§5 do GDD), totalizando 52/64 formas (81,25%); as 12 restantes são referências herdadas para migração, não solução de produção com ELN. Permanecem LC5–LC13, ALN1–ALN8, PAS1–PAS4 e PAS10–PAS20/PAS18.1, H14-A. Conta/Tamer (exceto TK1), economia, mapas, Hunts, Jogress específicas e Mega não recalibrados. Farm offline segue hipótese. A revisão 1.5 ratifica a classificação elemental e de subespécies das 64 formas, com CLASS01–CLASS07 e substituição de Mutante por Celestial. A classificação é estrutural; nenhum efeito novo de combate, loot ou economia foi aprovado.

**Digi-P1** — **Aprovado (Alpha/Beta).** Nível de Digimon inteiro de 1 a 100; MVP 0.54 ilimitado. Conta/Tamer fora da alteração.

**Digi-P2** — **Aprovado.**

$$G(N)=\left(1+\frac{N-1}{K_G}\right)^P$$

Aprovado (P2–P3): $K_G=50$, $P=1{,}5$. Cap de Digimon 100 no Alpha (Digi-P1), evolução preserva nível, ganhos automáticos sem distribuição manual. Fórmula de XP aprovada na 0.41: $XP(N)=10(N+9)^2$ (XP4), distinta de G(N).

**Digi-P3** — **Aprovado.** Crescimento automático sem distribuição manual, G(N) de P2.

**Digi-O1** — **Aprovado.** B0=200; orçamento natural em pontos de atributo.

**Digi-O2** — **Aprovado.** Pesos iguais de VIT, ATK, SKI e DEF; distribuições D_i não negativas, soma 1.

**Digi-O3** — **Aprovado.**

$$B=B_0\,G(N)\,E\,Q\,F_f$$

$$C_{i,\mathrm{nat}}=B D_i,\qquad \sum_{i=1}^{m}D_i=1,\quad D_i\geq0$$

$m=4$ (VIT, ATK, SKI e DEF); $E$ representa evolução e $Q=q(s)=s/100$ o multiplicador de tamanho confirmado. Aprovado como base inicial (O1–O3, E3): $B_0=200$, pesos iguais, $E=1/1{,}5/2{,}25$ para Rookie/Champion/Ultimate. Não usar multiplicador direto da letra. Ver Q15/AQ-O3 no GDD. Para o multiplicador de forma, ver Digi-E6. Não há multiplicador de Raridade. Aplicação de equipamentos/buffs/debuffs permanece em aberto. Não transferir automaticamente para E ou Q a diferença de poder que antes vinha de R.

**Digi-E3** — **Aprovado.** Multiplicador de estágio E=1/1,5/2,25 para Rookie/Champion/Ultimate, referência inicial. Não multiplicar novamente fichas já escaladas.

**Digi-E6** — **Aprovado.** F_f=1 para formas convencionais. Paildramon e Silphymon têm F_f=1,5 conforme J1/J13. Outras formas excepcionais têm multiplicador definido individualmente quando aprovado.

**VIT1** — **Aprovado.** HP_max=2×VIT_efetiva, não entra no orçamento; não aplicar tamanho/estágio novamente. HP atual: evolução/eclosão/Jogress = máximo; level up conserva HP percentual: HP_atual' = HP_max_novo × HP_atual_antigo / HP_max_antigo, fora de efeitos temporários de combate. Transições entre lutas conservam HP atual, descartam efeitos; cura Hub B7.1; Fragmentação H23/H28. Migração HP salvo e interação de mudanças durante combate a homologar.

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

**Alpha 1.5 — Classificação ratificada.** Elemento e subespécie são propriedades independentes da afinidade, conforme GDD §4.2 e [cadastro das 64 formas, Apêndice A do GDD](Digimon_Game_Design_Consolidado.md). Não aplicar multiplicador, resistência, bônus de composição ou efeito econômico por essas propriedades até aprovação de regras específicas.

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

Aplicar multiplicador A sobre dano após mitigação, antes de escudo. Tamers GDD T15/T20/T23–T28: Tai ATK×1,08; Matt dano×1,20 sob debuff de propriedade (não por quantidade, stun sozinho não qualifica); Davis dano×1,05; Ken tempos execução/aplicação×0,80, não duração; Takato frequência×1,05 sem compensação; Henry básicos recebidos×0,90; T.K. cura de skills e passivas em combate×1,20 (TK1/T26/PAS16 Alpha; MVP somente skills), não poções/Hub/recuperação entre batalhas; Kari escudo inicial×1,20. Apenas ativo, não escalam com nível. Tamers calculados primeiro, coexistem com modificadores diretos e de atributos. Incorporar ATK/SKI/DEF efetivos no dano bruto e mitigação; fatores diretos multiplicativos aplicáveis antes do escudo. H32/C14 no GDD; ordem aritmética completa e combinação de direções opostas a homologar.

## 3. Energia, temporizadores e indicadores

**D13 (GDD) — Aprovado; referência cruzada.**

Nos combates com skills, barra coletiva de 100 pontos, energia inicial bilateral 60/100 (B6) salvo exceção explícita. Ações básicas concluídas válidas geram energia por ação (não hit/alvo); sem alvo ou interrompida não gera. Resolver todas ações válidas do instante antes do gatilho; frações preservadas; ao atingir 100, consumir tudo inclusive excedente, executar fila C16, sem recarga entre skills; ambas equipes podem iniciar simultaneamente. Básicos aliados pausados com progresso preservado durante sequência, efeitos continuam; inimigos agem salvo controle. Derrotados ignorados; C15 mantém janela de skill cancelada por stun; H14 encerra pendências no fim da batalha. Farm convencional sem energia ou skills.

**D13 / C13 (GDD) — Referência analítica de validação, não regra de resolução:** geração durante fase de básicos

Os Digimon vivos atacam independentemente na fase de carga. Os derrotados contribuem zero. Se a energia por ataque é $e_i$ e o intervalo de básico é $T_i>0$, sem interrupções:

$$EPS_i=\frac{e_i}{T_i},\qquad \dot{E}\approx\sum_{i\in V}EPS_i$$

$V$ é o conjunto de Digimon vivos e aptos a atacar, assumido constante para a aproximação.

EPS é um indicador derivado durante a fase de básicos, não atributo aprovado. Intervalo e energia por ação são parâmetros independentes.

$$T_{\mathrm{carga}}\approx\frac{E_{\max}-E_0}{\dot{E}}$$

Para $\dot E>0$, com $E_0$ a energia inicial e $0\leq E_0<E_{\max}$ (no início de combate com skills, $E_0=60$ bilateral salvo exceção explícita B6). Esta é uma aproximação de taxa contínua; o tempo real depende dos instantes discretos de ataques, simultaneidade, acertos, interrupções e regras de excedente. Não implica SPD existente.

Se a sequência for estritamente serial, sem pausas adicionais, e cada skill durar $s_i$, então:

$$T_{\mathrm{seq}}=\sum_{i=1}^{3}s_i,\qquad T_{\mathrm{ciclo}}\approx T_{\mathrm{carga}}+T_{\mathrm{seq}}$$

Durante a sequência, a geração por básicos é zero. Os temporizadores dos básicos são pausados durante a sequência e retomados ao final com o progresso preservado (C13). A soma das durações inclui apenas skills executadas; se todos sobreviverem são três. A aproximação não resolve derrotas durante execução, fim de ondas ou simultaneidade. Para uma fase sem interrupções, iniciada com temporizadores zerados e primeiros básicos após um intervalo completo, o total potencial de energia em tempo t é $\sum_{i\in V}e_i\lfloor t/T_i\rfloor$; o primeiro instante em que atinge a capacidade determina o gatilho, sujeito à política de resolução simultânea. Modelo discreto candidato, não especificação de desempate.

### Indicadores derivados

Para uma ação básica de dano positivo constante, sem interrupções: $DPS_{\mathrm{básico}}=D_{\mathrm{final}}/T$. No farm MVP, sob alvos disponíveis e sem interrupções, DPS da equipe pode ser aproximado por soma dos DPS básicos dos vivos; em combates com skills, o DPS depende da sequência, do tempo ocupado por skills, dos efeitos e dos alvos. Não usar a fórmula isolada como previsão de desempenho real. Uma simulação discreta será necessária.

C13/C15/C16: progresso normalizado q preservado durante pausa; efeitos reais não pausam. H25: frequência efetiva = (1+b_freq)(1+b_Takato)(1−r_slow)/I, I em segundos; intervalo efetivo inverso; maior haste, maior Slow, fatores separados. Energia por ação não muda com frequência, salvo D93.1; passivas com condição própria podem modificar a contribuição por ação (PA-B), sem transformar frequência em energia por hit. D29 stun preserva progresso. C14: cura/escudo antes de dano simultâneo; buffs/debuffs aplicados ou expirados no mesmo instante não afetam aquele dano. Demais prioridades a homologar. IC1/D91 seletor de maior frequência ignora pausa de skill/stun, considera modificadores, empate ordem de campo.

## 4. Escalonamento de efeitos

**Digi-H7** — **Aprovado (Alpha).** Escalonar intensidade diretamente pela SKI efetiva; duração fixa por ficha; efeitos múltiplos conforme H14 e ALN6 (GDD).

**H13** — **Substituído (Alpha/Beta; vigente na baseline MVP 0.54).** ELN com normalização por G(N), K0 e saturação universal não integra a arquitetura-alvo do Alpha. Fórmula histórica integral em `archive/Digimon_Formulas_Universais_rev_0.54.md`, §4. Não migrar automaticamente os parâmetros legados.

**ALN1** — **Aprovado (Alpha).** Não normalizar intensidade de skills pelo crescimento G(N), K0, nível do adversário ou tamanho. SKI efetiva já contém os fatores naturais e modificadores pertinentes.

**ALN2** — **Aprovado (Alpha).** Para efeitos absolutos, $V=c\,SKI_{ef}$, em pontos de dano bruto, cura, escudo ou equivalente, com coeficiente individual adimensional. Para percentuais, contribuição direta de SKI conforme ALN3; preservar unidades, mitigação e afinidade pertinentes.

**ALN3** — **Aprovado (Alpha).** Modelos permitidos para intensidade percentual (em pontos percentuais): $I=k\,SKI_{ef}$ ou $I=I_0+k\,SKI_{ef}$; com limite quando aplicável, $I=\min(I_{max}, I_0+k\,SKI_{ef})$. $k$ em pp por ponto de SKI; $I_0$ e $I_{max}$ em pp. Para usar como fração multiplicativa, dividir I por 100. Coeficientes não negativos, calibrados por ficha; não há coeficiente universal. Aplicação de modificadores e persistência conforme categoria; DoT/Bleed recalculados conforme H15/H33.

**ALN8 — Aprovado (Alpha, 1.11).** Intensidades percentuais em pp: base I0 arredondada ao inteiro mais próximo (HALF_UP); coeficiente k em pp por ponto de SKI truncado para quatro casas decimais, k'=floor(10000k)/10000; teto inteiro preservado. Usar exatamente esses coeficientes no motor e na interface, dividindo a intensidade por 100 apenas para obter fração. Sem arredondamento intermediário obrigatório da intensidade calculada. Coeficientes diretos de dano/cura/escudo já padronizados não mudam. Âncoras antigas são referências de calibragem, não fórmulas operacionais. Aplicação retroativa a todas as fichas Alpha; baseline MVP 0.54 e resultados históricos preservados.

**ALN4** — **Aprovado (Alpha).** Durações fixas em segundos por habilidade/efeito; não escalar automaticamente com SKI, tamanho ou nível. Podem mudar por estágio mediante aprovação. Preservar efeitos definidos até fim da batalha e regras de ticks/expiração.

**ALN5** — **Aprovado (Alpha).** Limites específicos por categoria para segurança; GC01–GC03, CH02/CH04/CH05, UT02/UT04, M1R02/M1R04/M1R05 e M1C01/M1C02/M1C04/M1C05 ratificados por ficha; GC05 ratificado em M1R02, GC06 ratificado em M1C01 (5 s); GC07–GC10 não ratificados; GC04 não selecionado. Preservar cap acumulado 75% de Fragmentação (H28). Evitar saturação precoce na calibragem de efeitos ordinários. ALN6/ALN7 no GDD.

**Digi-H9** — **Aprovado (Alpha: arquitetura; coeficientes a ratificar).** DoT temporizado pode ser absoluto ($D_{bruto,tick}=c\,SKI_{ef}$) ou percentual ($D_{bruto,tick}=HP_{max,original}\,I/100$, com I conforme ALN3). Duração/intervalo fixos por ficha; modelos em avaliação individual, não substituir automaticamente efeitos vigentes. Dano após DEF = bruto × (1−M), afinidade/modificadores e escudo normalmente. H15: aplicações independentes, primeiro tick após intervalo, último inclusive quando coincide com expiração, sem parcial; recalcular mitigação e modificadores por tick; aplicador vivo usa atributos efetivos atuais, derrotado usa naturais escalados, sem buffs/debuffs temporários; persiste após derrota até expiração ou fim da batalha. H23/H28: HP máximo antes de Fragmentação.

**Convenção de leitura da seção:** exemplos D57–D93 e fórmulas específicas abaixo que ainda mencionam ELN, K0, duração variável ou intensidade herdada são referências da ficha de controle (baseline 0.54/1.1); não são parâmetros finais do Alpha. Serão substituídos à medida que as fichas forem ratificadas; não aplicar ELN no sistema-alvo nem converter por analogia. Compensação D93.1 dinâmica e novos caps são candidatos, não aprovados.

H16 (GDD): e_gerada=e_vigente(1−r_supressao), maior intensidade, descartar menor H10, preservar frações; não drena barra nem altera frequência ou sequência iniciada. D63 drena e'=max(0,e−20) sem transferir. D93.1 e_vigente=6 sob buff próprio, caso contrário 18.

H17/PAS16 (GDD): cura efetiva = min(HP_faltante, h(1−r_anticura)), h após modificadores elegíveis do aplicador; maior anticura, não poções/escudos ou recuperação entre batalhas, cura não revive. No Alpha, a anticura também atua sobre curas passivas em combate. HP faltante calculado sobre máximo disponível. TK1 multiplica curas de skills e passivas em combate por 1,20 antes da anticura.

Com $p$ a fração de penetração e $D_{ef}$ a DEF efetiva após modificadores, $D'=D_{ef}(1-p)$ e $M'=0,90D'/(K_D+D')$; dano após mitigação = dano bruto × (1−M'), com afinidade e passivas aplicáveis nas posições já previstas. Para D65, p=0,10, bruto=3×SKI efetiva. Sem penetração, p=0.

Se $d\ge0$ é o dano que alcançaria o alvo após mitigação, afinidades e demais multiplicadores, $S\ge0$ é a absorção restante do escudo ativo e $m\ge1$ é o fator de dano contra escudo, então:

$$A=\min(S,md),\qquad S'=S-A,\qquad D_{HP}=\max(0,d-A/m).$$

Limitar HP perdido ao HP atual; m=1,5 nos ticks de Lillymon, m=1 nos efeitos sem bônus. Ex.: d=100, S=90, m=1,5 → escudo absorve 90 e HP perde até 40; sem escudo HP perde até 100. H19 não altera os coeficientes de DoT; $d_{bruto}=q\,HP_{max,alvo}$ com HP máximo derivado de VIT e q=0,08 para D64 ou 0,10 para D66.

Para cura sob H17, sejam $h$ a cura bruta após modificadores do aplicador, $F$ o HP faltante antes da aplicação e $r$ a intensidade efetiva da anticura. Cura sem anticura $C_0=\min(F,h)$; cura real $C_1=\min(F,h(1-r))$; cura efetivamente impedida $I=\max(0,C_0-C_1)$. Se a anticura efetiva que impediu a cura é de Lillymon viva, quantidade candidata à apropriação $A_c=0,5I$. Para o aliado vivo de menor HP atual/HP máximo, com falta $F_a$ e anticura efetiva $r_a$, recuperação real $\min(F_a,A_c m_{TK}(1-r_a))$. Aplicar m_TK=1,20 se T.K. ativo na equipe de Lillymon, senão 1; não reaplicar bônus do aplicador original nem disparar outra apropriação. Ex.: h=100 e F≥100, r=0,5 → 50 curados e 25 candidatos à transferência. Se F=30, cura de 50 já preencheria a falta e I=0. Anticuras não somam intensidades; desempate de fontes concorrentes elegíveis à apropriação conforme H4.

D63: se barra coletiva inimiga tem energia $e$, imediatamente $e'=\max(0,e-20)$; não iniciar/cancelar sequência por essa drenagem. H16: contribuição de cada básico do alvo suprimido $g'=g(1-0,5)$; frações preservadas. D67: $ATK_{ef}$ recebe o debuff de 25% segundo as regras universais de modificadores, enquanto o seletor de básico é alterado somente durante Provocar. Seleção no momento do básico; regras de eventos simultâneos C14 e empates H4; múltiplos provocadores H20 em homologação.

H21–H22 (GDD; referências MVP para D72/D77, curvas Alpha nas seções de configuração): contador de aplicações bem-sucedidas por combate; D72: +min(0,70;0,30+0,10(n−1)) DEF própria; D77: +min(0,80;0,40+0,10(n−1)) DEF própria, aliados metade, n≥1; duração ELN da ficha. Multihit fixo não redistribui se morto, aleatório re-sorteia vivos, cada hit resolve M2/afinidade/escudo, sem energia adicional.

H23/H28 (GDD): F_c=max(aplicações convencionais), F_a'=min(0,75,F_a+f), F_ef=max(F_c,F_a), HP_disponível=HP_original(1−F_ef), HP_atual'=min(HP_atual,HP_disponível). Clamp não é dano, não passa por escudo; cura limitada, VIT/escudo inalterados. Fim combate restaura máximo sem cura automática. D70 ref.10%/teto20%; D74 ref.20%/teto40%, K0=55; D79 f=0,20 F_ELN(r), K0=85, teto por aplicação 40%, cap agregado75%.

H26 (GDD): dano dependente de HP atual e máximo disponível na aplicação. D76 = SKI[1,6+1,6(1−HP_atual/HP_disponível)]; D81 = SKI[2+1,8(1−HP_atual/HP_disponível)]; HP é do executor. H27/SIN3: par Coredramon Azul/Verde ou Wingdramon/Groundramon vivo, multiplicador 0,85 apenas básicos recebidos pelos dois, não terceiro, não cumulativo, inclusive farm.

D50/Paildramon: EHP restante = (HP_atual+escudo_restante)/[(1−M)A] no caso multiplicativo simples; incluir todos fatores pertinentes. Se não linear, refletir dano bruto necessário para eliminar. D_n=1,8 SKI×0,8^(n−1), reavaliar sobreviventes após eliminação, encerrar no primeiro não letal ou sem alvos; sem energia extra; desempate EHP por H4; sincronização a homologar.

H29–H31: D78 n-ésimo impacto no mesmo inimigo = 0,40 SKI[1+0,10(n−1)]; D82 inimigo =0,55 SKI[1+0,10(n−1)], aliado escudo=SKI[0,25+0,06(n−1)]; n=1..6, por alvo/cast, H22/H11. D82 seis disparos todos vivos inclusive executor; D78 inimigos somente.

D83 e ramificação buff de D85: $t=5F_{ELN}(r)$ segundos; $K_0=30$ e $40$, respectivamente. Referência N1/100%, SKI igual a K0: t=5 s, limite 10 s. A intensidade fixa não escala simultaneamente. D83: $D_{pre\ escudo}=D_{conv}(1-0{,}40)$ se dano direto e resistência ativa; caso contrário $D_{conv}$, onde $D_{conv}$ já inclui modificadores convencionais. Aplicar H11 depois. Ex.: 100 de dano convencional direto → 60 antes do escudo. Não confundir com aumento de DEF.

D84: para uma ação básica concluída do alvo em t, cada aplicação j ativa contribui $D_{bruto,j}=0{,}95 SKI_{ef,j}$; aplicar M2, afinidade e modificadores pertinentes por instância e H11 em sequência. Soma bruta para uma aplicação e k ativações enquanto alvo vivo = $0{,}95 SKI_{ef}k$ sob SKI constante. k depende das ações efetivamente concluídas, não de $\lfloor 8/I\rfloor$ universal: pausas, stun, Slow, haste e fase do relógio mudam o número de ações. Não adicionar ticks artificiais nem energia por Bleed. SKI efetiva recalculada por ativação enquanto aplicador vivo; após derrota, usar SKI natural escalada sem buffs/debuffs temporários. Básico exatamente na expiração não aciona Bleed; não alterar H15 ou aplicar H32 a esse dano.

D85: seja A o conjunto de aliados vivos, B o subconjunto com DEF↓ ativa. Se B não vazio, alvo $\arg\min_{i\in B}(HP_i,slot_i)$ e remover DEF↓ elegível; se B vazio, alvo $\arg\min_{i\in A}(HP_i,slot_i)$ e aplicar $b_{DEF}=0{,}30$ por $5F_{ELN}(r)$, conforme H10. Comparação lexicográfica; HP atual absoluto, não HP percentual/EHP. Para um alvo sem outros modificadores de DEF, $DEF'=1{,}30 DEF$; mitigação $M=0{,}9 DEF'/(K_D+DEF')$. Em N1 bilateral, DEF=45, K_D=40: M sem buff=47,6471%, com buff=53,4518%; dano recebido passa de 52,3529 a 46,5482 por 100 de bruto, redução relativa 11,0877%. Não confundir DEF+30% com resistência direta de 30%. Sem novo multiplicador universal.

H35: R'=min(1,5 SKI,R+0,5 D_HP), SKI constante; D90 dano bruto=1,6 SKI+R≤3,1 SKI. D_HP dano direto efetivamente perdido, após escudo, exclui DoT/Bleed/fragmentação; não acumular dano evitado/absorvido nem overkill. Skill cancelada não consome reserva. Começa no início, consumo na aplicação bem-sucedida, fim combate zera. H36 imunidade por categoria, D92 DEF↓, sem retroatividade. Alvos D85/GB-C1/D92 e condições exatas no GDD. D91/D84/GG1 Bleed por ação concluída, coeficientes nas fichas, nunca por tempo fixo.

D93/D93.1 (Galactic Flare): +200% fator 3, I=3/3=1 s sem outros modificadores. g=18/(1+2)=6 sob buff, 18 fora; EPS 18/3=6 antes, 6/1=6 após. DPS bruto 185/3=61,6667 e 185/1=185. Aliados +20% frequência, energia inalterada. ELN duração 8F_ELN(r) s, K0=70, teto16 s. Não compensar Takato, outros buffs ou outras formas. Supressão H16 sobre g vigente, preservar frações; expiração concorrente a homologar.

### 4.1. Passivas e TT-A dos Rookie iniciais (Alpha 1.3)

Referência canônica das fichas: GDD §5.1.2. PAS10–PAS20/PAS18.1 definem escopo, independência, simetria e aplicação; os multiplicadores a seguir formalizam seleções ratificadas, sem alterar orçamentos naturais, seletores ou tempos originais. Seja $H=HP_{atual}/HP_{max,disp}$, em fração para uma entidade viva; $HP_{max,disp}=HP_{max,original}(1-F_{ef})$ conforme H23/H28; $HP_{faltante}=\max(0,HP_{max,disp}-HP_{atual})$. Para condições de HP, usar o estado pertinente ao evento; ordenação de reações simultâneas ainda a homologar (C14/PAS20).

| Passiva aprovada | Expressão operacional |
| --- | --- |
| AG-C | Multiplicador de dano próprio de básico $m=1,10$ se $H_{executor}\ge0,70$, caso contrário 1. |
| GA-C3 ajustada | Por básico válido, $X\sim Bernoulli(0,40)$; se sucesso e alvo sobrevivente/elegível, DEF↓ de 0,10 por 4 s, após o dano disparador. H10/PAS19/PAS20, sem retroatividade. |
| VE-E | Multiplicador do dano direto próprio (básicos e skills) $m=1,10$ se $H_{alvo}\ge0,70$, caso contrário 1; não estender a DoT/Bleed. |
| WO-B | Enquanto Wormmon vivo, multiplicador de dano básico recebido pelos aliados (inclui Wormmon) $m=0,92$ se o atacante estiver sob Slow de qualquer origem; caso contrário 1. |
| GU-A | Multiplicador de dano próprio de básico $m=1,15$ se $H_{executor}\le0,50$, caso contrário 1. |
| TE-B revisada | Cada 3 básicos concluídos, curar o aliado vivo de menor $H$ (inclui executor) conforme a expressão PAS18/PAS18.1 abaixo, com $q=0,05$. |
| PA-B | $e_{vigente}=16+3\mathbf{1}[\exists\ outro\ aliado\ vivo: H\le0,50]$; $e_{gerada}=e_{vigente}(1-r_{supressao})$. Apenas em combate com energia; frações preservadas. |
| SA-C | Enquanto Salamon viva, $m=0,90$ ao dano direto recebido por aliado protegido por qualquer escudo ativo; caso contrário 1. H32: após mitigação/afinidade e antes de escudo. Exclui DoT/Bleed; não aumenta a capacidade nominal do escudo. |

Multiplicadores acima representam dano/energia, não alteração direta de ATK/DEF salvo DEF↓ de GA-C3. Aplicar os modificadores pertinentes do motor, preservando H10/H32/C14. PAS21 revisada: não duplicar benefícios coletivos sobrepostos da mesma linhagem; maior intensidade elegível quando comparáveis. Linhagens distintas podem coexistir, respeitando H10/PAS19 e limites; detalhes de combinação e Jogress a homologar.

**PAS18/PAS18.1/PAS16 — Aprovados (Alpha).** Para cura passiva de percentual $q$, alvo vivo, durante combate:

$$h=q\,HP_{max,disp}\,m_{TK},\qquad H_{efetiva}=\min(HP_{faltante},h(1-r_{anticura})).$$

Sem anticura, $r_{anticura}=0$. Usar HP máximo disponível, não original; sem SKI do aplicador, com $m_{TK}=1,20$ se T.K. ativo em combate, senão 1, sem energia adicional decorrente da cura. Recuperação passiva entre batalhas não sofre anticura (PAS16); somente quando uma ficha específica for aprovada para esse contexto. Gentle Breeze: $q=0,05$ Terriermon, $q=0,06$ Gargomon, contador de básicos por batalha; reinicia na transição. Ex.: HP disponível 200, falta 40, Terriermon sem T.K., anticura 50% → 5 HP curados; sem anticura → 10 HP. Com T.K., respectivamente 6 e 12 HP. A cura não ultrapassa a falta. Não altera o mecanismo de apropriação de cura de Lillymon D64, derivado de skill.

**H14-A/TT-A — Aprovados (Alpha).** Stun fixo 1,2 s no primeiro inimigo vivo e HoT de 3 s em aliado vivo de menor $H$, selecionado no início do efeito, incluindo executor. Ticks aos 1, 2 e 3 s após aplicação; sem cura no instante zero. Para cada tick, cura bruta $h=0,15\,SKI_{ef}$, vezes 1,20 se T.K. ativo; aplicar H17 e limitar ao HP faltante; sem reviver. Total nominal 0,45 SKI (0,54 com T.K.) se SKI constante, todos ticks resolvidos e sem desperdício/anticura. Encerrar com fim de batalha conforme H14. Reaplicação de HoT, regras de recálculo de SKI após aplicação/derrota e interações simultâneas a homologar; não transplantar automaticamente a regra de DoT H15.

**GA-C3 — verificação analítica (não regra de RNG adicional).** Em básicos contínuos de intervalo $T=1,5$ s, chance $p=0,40$, janela $d=4$ s, sem interrupções e sempre o mesmo alvo elegível, chance de ao menos um sucesso em $n$ tentativas é $1-(1-p)^n$. Uptime médio idealizado $U=1-(1-p)^m(1-p\,\delta)$, com $m=\lfloor d/T\rfloor$ e $\delta=d/T-m$: $U=0,736$, antes de considerar Blue Blaster, Cleanse, imunidade, morte ou sobreposição. Intensidade ponderada teórica 7,36 pp; versão anterior 15%/3 s resultava em 9,60 pp. Não é previsão de DPS ou de uptime real. Matt (T24) pode ser habilitado por DEF↓ de passiva, inclusive no Farm; validar impacto econômico.

**TK1 — Aprovado (Alpha, Modelo B).** Multiplicar cura de skills e passivas durante combate por 1,20 antes de H17. Não afeta poções, Hub ou recuperação entre encontros; não altera Kari/T27. Aplica-se também à nova cura por apropriação D64 (revisão 1.9).

**GC01–GC03 — Aprovados (Alpha).** GDD §5.1.3: Blue Blaster DEF↓ min(60;18 + 0,0650 × SKI) pp por 4,5 s; Sticky Net Slow min(60;19 + 0,0629 × SKI) pp por 4 s; Digital Hazard conversão min(85;29 + 0,1657 × SKI) pp da DEF natural escalada para ATK por 6 s. Dividir por 100 ao usar como fração. GC04 preterido por TT-A; GC05 ratificado em M1R02; GC06 ratificado em M1C01 (5 s); GC07–GC10 candidatos. A aprovação é por ficha, não por categoria.

### 4.2. Champion iniciais — CH01–CH08 (Alpha 1.4)

Fichas canônicas GDD §5.3.1. H representa HP percentual disponível em fração. Intensidades percentuais em pp, SKI efetiva. Multiplicadores de dano não modificam ATK persistente; debuffs H10/PAS19/PAS20. 

| ID | Fórmula ativa | Fórmula passiva |
| --- | --- | --- |
| CH01 | D=1,80 SKI por inimigo vivo | m=1,15 para básico próprio se H≥0,70 |
| CH02 | DEF↓ min(60;21 + 0,0450 × SKI) pp, 5 s, coletivo | Bernoulli(0,40) por básico válido; DEF↓ 0,12 por 4 s no alvo sobrevivente, após dano |
| CH03 | D=2,20 SKI, primeiro inimigo vivo | m=1,15 dano direto próprio se H do alvo≥0,70 |
| CH04 | ATK↓ min(60;18 + 0,0400 × SKI) pp, 5 s, primeiro inimigo vivo | m=0,92 básico recebido se Stingmon vivo e atacante sob Slow ou ATK↓ de qualquer origem; uma aplicação mesmo com ambos |
| CH05 | ATK↑ min(40;15 + 0,0650 × SKI) pp, 6 s próprio | m=1+0,30(1−H) se 0<H≤0,50; caso contrário 1; apenas básicos próprios |
| CH06 | Stun 1,5 s; 3 ticks de h=0,15 SKI × m_TK no mesmo aliado escolhido; H17 | Cada 3 básicos, PAS18 com q=0,06, aliado vivo de menor H; q×m_TK=0,072 com TK1 |
| CH07 | D=1,00 SKI + h=0,525 SKI por aliado vivo, aplicar TK1/H17 | e=(16+4·indicador de outro aliado vivo H≤0,50)·(1−r_supressão); H16; sem energia no Farm |
| CH08 | D=1,20 SKI + escudo=0,525 SKI por aliado vivo, 5 s; T27 | m=0,88 dano direto recebido se Gatomon viva e alvo com escudo ativo; H32 |

Dano bruto antes da mitigação; demais seletores/tempos no GDD. Multiplicador padrão 1 sem condição elegível. HoT nominal 0,45 SKI ou 0,54 SKI com T.K., sem desperdício/anticura e SKI constante. PAS21: para mesma linhagem e benefício sobreposto comparável, usar maior intensidade elegível por evento (por exemplo, Salamon/Gatomon: max(0,10;0,12)=0,12, não somar). Não usar esse máximo universal entre linhagens diferentes. H10 permanece para efeitos de status; combinar auras distintas e efeitos não comparáveis somente segundo regras homologadas; Jogress pendente. 

### 4.3. Ultimate iniciais — UT01–UT07 (Alpha 1.6)

Fichas canônicas GDD §5.5.2; H em fração do HP máximo disponível, SKI efetiva, intensidades em pp. Dano bruto antes da mitigação; condições avaliadas por evento conforme regras universais e homologação pendente.

| ID | Fórmula ativa | Fórmula passiva |
| --- | --- | --- |
| UT01 | D=2,00 SKI por inimigo vivo + 1,00 SKI ao sobrevivente prioritário 2→1→3 | m_out=1,10 e m_in=0,90 para básicos próprios/recebidos se H≥0,70 |
| UT02 | DEF↓ geral min(60;19 + 0,0320 × SKI) pp; prioritário min(60;29 + 0,0320 × SKI) pp; 5,5 s | Bernoulli(0,40) por básico válido; DEF↓ 0,15 por 4 s no alvo sobrevivente após dano; H10/PAS19/PAS20 |
| UT03 | D_n=1,80 SKI×0,8^(n−1), D50 | b_freq=0,10 por 4 s após eliminação pessoal direta; H25/H10; I=1,8/1,10≈1,63636 s sem outros modificadores; energia por básico 25 antes de H16 |
| UT04 | ATK↑ min(50;18 + 0,0500 × SKI) pp; DEF↑ min(15;5 + 0,0120 × SKI) pp, 6 s | m_out=1,20 para básico próprio se H≤0,50; m_in=0,90 para dano direto recebido se H≤0,25 |
| UT05 | Stun 1,7 s; HoT 3 ticks de h=0,15 SKI×m_TK no mesmo aliado escolhido; H17 | Cada 3 básicos, PAS18 com q=0,10 se H do alvo≤0,30, senão q=0,06; TK1 e H17 |
| UT06 | D=1,20 SKI + h=0,40 SKI por aliado vivo, TK1/H17 | e=(16+5·indicador de outro aliado vivo H≤0,50)·(1−r_supressão); H16; sem energia no Farm |
| UT07 | D=1,40 SKI + escudo=0,40 SKI por aliado vivo, 5 s; T27 | m=0,85 dano direto recebido se Angewomon viva e alvo com escudo ativo; H32/PAS21 |

Multiplicador padrão 1 sem condição elegível. PAS21 entre Salamon/Gatomon/Angewomon: máximo elegível entre 0,10/0,12/0,15, não soma. Relentless Momentum é haste própria, não altera coeficiente básico ou energia por ação; duração corre durante sequência. Rapidmon segue as pendências gerais de HoT, sem dano coletivo e sem marca. EHP D50 inclui resistências diretas elegíveis; implementação exata a homologar. Demais limites e seletores no GDD.

### 4.4. Rookie do Mapa 1 — M1R01–M1R05 (Alpha 1.7)

Fichas canônicas GDD §5.2.1. SKI efetiva, H = fração de HP máximo disponível; HP0 = HP máximo original antes de Fragmentação. Intensidades em pp, dividir por 100 para aplicar como fração. Dano bruto antes de mitigação, afinidade e escudo. Multiplicadores somente no evento elegível.

| ID | Fórmula ativa | Fórmula passiva |
| --- | --- | --- |
| M1R01 | D=1,80 SKI | Bernoulli(0,30) após básico válido; supressão r=0,15 por 3 s no alvo sobrevivente; e_gerada=e_vigente×(1−r), H16/H10/PAS19/PAS20 |
| M1R02 | I=min(10;3 + 0,0095 × SKI) pp; D_tick=HP0×I/100; 5 ticks nominais de 1 s | C=0,02 HPmax_disponível do aliado vivo de menor H se básico contra inimigo sob Poison de qualquer origem (M1R02-R); com TK1 C=0,024 HPmax_disponível antes de anticura e limite de HP faltante |
| M1R03 | D=1,70 SKI | n=contador de básicos válidos da batalha; m_basic=1,30 se n múltiplo de 3, senão 1; sem alteração de energia/frequência |
| M1R04 | I=min(13;7 + 0,0088 × SKI) pp; D_tick=HP0×I/100; 6 ticks nominais de 1 s | m_basic=1,20 se H_alvo≤0,50 antes do impacto, senão 1 |
| M1R05 | I=min(70;31 + 0,1243 × SKI) pp; ATK↓ por 5 s, sem dano | 3 básicos recebidos geram 1 carga; m_basic=1,30 ao consumir, senão 1; máximo 1 carga, recebimentos enquanto armado descartados; sem golpe/energia extra |

**Calibragem histórica pré-ALN8 (não operacional):** G(N) conforme curva de poder vigente. Para cada curva, use SKI natural S da ficha, x=S×G(5), y=S×G(100), k=(b−a)/(y−x), base=a−kx, em pp; tamanho 100% nas âncoras. Aplicar I=min(cap;base+k×SKI efetiva), sem normalização por nível em combate. A tabela abaixo documenta as âncoras históricas; para operação, usar coeficientes ALN8 vigentes.

| Skill | S | a (Nv5) | b (Nv100) | cap | I em Nv100 / tamanho160% |
| --- | ---: | ---: | ---: | ---: | ---: |
| Poison Ivy | 65 | 4 | 6,5 | 10 | 8,4186 |
| Night of Fire | 70 | 8 | 10,5 | 13 | 12,4186 |
| Goblin Strike | 30 | 35 | 50 | 70 | 61,5116 |

GC05 ratificado por M1R02. Night of Fire inicial (6→9 pp, teto 12) substituída pela curva 8→10,5 pp, teto 13. H15: recálculo dinâmico de DoT, tick em t+1 e inclusive na expiração, sem snapshot, sem tick parcial, persiste após derrota do aplicador usando atributos naturais escalados. PAL-A exige Poison de qualquer origem, excluindo Burn, outros DoTs e Bleed, avalia condição antes do básico e, na convenção laboratorial, cura após lote se batalha prosseguir e fonte viva, incluindo a própria. TEN-A e GOB-B reagem após lote; sem retroatividade no ataque disparador. GOB-B conta impactos básicos absorvidos por escudo quando sobrevive; contadores reiniciam por batalha. TK1/PAS16/PAS18/PAS18.1 mantidos. Timing simultâneo, H4 e H20 a homologar conforme GDD §5.2.1. Não cria nova regra universal de empilhamento ou efeito de espécie/elemento.

### 4.5. Champion do Mapa 1 — M1C01–M1C05 (Alpha 1.8)

GDD §5.4.1 é canônico. SKI efetiva; H conforme PAS18.1; HP0 = HP máximo original antes de Fragmentação. Dano bruto, mitigar normalmente. I em pp.

| ID | Fórmula ativa | Fórmula passiva |
| --- | --- | --- |
| M1C01 | D=1,60 SKI; sobrevivente: r=min(60;31 + 0,0567 × SKI)/100 por 5 s | Bernoulli(0,40) por básico válido, r=0,15 por 3 s após o dano; H10/H16 |
| M1C02 | I=min(14;7 + 0,0081 × SKI); D_tick=HP0×I/100, 5 ticks de 1 s; r_anticura=0,50 enquanto Poison ativo | q=0,03 do HP máximo disponível do aliado vivo de menor H, se básico contra alvo sob Poison de qualquer origem; q=0,036 com T.K. antes de anticura |
| M1C03 | D=2,00 SKI | e_vigente=20+3×indicador de último básico válido contra o mesmo indivíduo; e_gerada=e_vigente(1−r_supressao); reiniciar por batalha ou troca de alvo |
| M1C04 | I=min(13;7 + 0,0064 × SKI); D_tick=HP0×I/100, 6 ticks de 1 s por inimigo vivo na aplicação | m_basic=1,25 se H_alvo≤0,50 antes do impacto, senão 1 |
| M1C05 | D=1,40 SKI; sobrevivente: ATK↓ min(60;23 + 0,0851 × SKI) pp, 5 s | Após 3 básicos recebidos, 1 carga; m_basic=1,40 ao consumir, senão 1. Máximo 1 carga; recebimentos enquanto armado descartados |

Calibragem histórica pré-ALN8 das duas curvas revisadas: para S natural de SKI, x=S×G(20), y=S×G(100), k=(b−8)/(y−x), base=8−kx; Needle Spray S=105, b=11, cap=14; Death Claw S=110, b=10,5, cap=13. Electro Shocker e Pummel Whack usam os coeficientes ALN8 da tabela vigente. H15, PAS16/PAS18, PAS19/PAS20; contadores por batalha, sem energia no Farm convencional. Não homologar prioridades simultâneas por analogia.

#### 4.5.1. PAS14, PAS22 e Poison (revisão 1.8)

Condições de presença de status não filtram origem, mas preservam a categoria; exigências de ação pessoal permanecem. PAL-A e TOG-A exigem exclusivamente Poison ativo, com q=0,02/0,03; Poison Ivy e Needle Spray são Poison; demais DoTs não ativam essas passivas, salvo categoria explicitamente definida. Temptation será Poison quando migrada.

Digital Hazard: c=min(85;29 + 0,1657 × SKI)/100; por 6 s aplicar DEF↓ de c e ATK↑ de c×DEF_natural_escalada/ATK_natural_escalado (atributos naturais escalados sem buffs). Ambas categorias H10; não empilhar a DEF↓ com Blue Blaster. Matt reconhece DEF↓ autoaplicada. No teste, imunidade/Cleanse de DEF↓ não remove ATK↑; homologar se haverá vínculo entre os efeitos quando a Black for migrada. Crimson Roar: ATK↑ próprio; Assault Balancer: ATK↑ e DEF↑ próprios, conforme coeficientes CH05/UT04 existentes; status comuns, sem alterar intensidades. Ver GDD PAS22. Não alterar passivas GU-A/GRO-B/WGR-B.

### 4.6. Ultimate do Mapa 1 — M1U01–M1U05 (Alpha 1.9)

M1U01–M1U05 substituem os efeitos herdados D63–D67 no Alpha; atributos, afinidades, tempos e energia dessas fichas permanecem. F=1, orçamento 450. SKI efetiva; intensidades abaixo em percentuais.

- **M1U01 — MegaKabuterimon (MKA-B, Electrostatic Armor):** Horn Buster: 160% SKI ao primeiro inimigo vivo; drena até 20 de energia coletiva mesmo se o alvo morrer, sem transferência ou cancelamento de sequência. Sobrevivente: supressão individual min(70;35 + 0,0519 × SKI)%, 5 s. Passiva: recebe 10% menos dano direto de inimigos sob supressão energética de qualquer origem.
- **M1U02 — Lillymon (LIL-A, Parasitic Vines):** Temptation: Poison no primeiro inimigo vivo, 5 s, ticks de 1 s, min(16;7 + 0,0057 × SKI)% do HP máximo original por tick; +50% efetividade exclusivamente contra escudos (H19), anticura 50% enquanto ativo, apropriação de 50% da cura efetivamente impedida conforme D64/H17 e TK1 revisada. Básico contra alvo sob Poison de qualquer origem cura 4% do HP máximo disponível do aliado vivo de menor H, inclui executora; TK1/PAS14/16/18/18.1 e H4. Condição anterior ao básico; sem reviver ou curar após fim da batalha.
- **M1U03 — MegaSeadramon (MSEA-A, Thunder Focus):** Thunder Javelin: 300% SKI primeiro inimigo vivo, penetração de 10% da DEF efetiva nesse impacto. Após pelo menos dois básicos consecutivos contra o alvo da skill desde a última aplicação de skill, +15% de dano da skill (345% SKI); consome condição na skill. Contador reinicia na troca de alvo ou aplicação de skill.
- **M1U04 — Mephistomon (MEP-A, Cruel Intent):** Death Cloud: todos os inimigos vivos na aplicação, DoT 6 s, ticks de 1 s, min(15;8 + 0,0043 × SKI)% do HP máximo original por alvo, sem dano inicial. Marca somente último inimigo vivo; redireciona exclusivamente próprios básicos enquanto marca e DoT ativos e ambos vivos; Provocar prevalece, marca retorna se válida; sem remarcação automática, sem afetar skills ou aliados. Passiva: +30% dano básico contra alvo com H≤0,50 antes do impacto.
- **M1U05 — Etemon (ETE-A revisada, Retribution):** Love Serenade: ATK↓ coletivo min(60;10 + 0,1062 × SKI)%, 5 s; Provocar coletivo 3 s somente básicos, sem dano direto; Provocar termina na derrota de Etemon, ATK↓ permanece. A cada três básicos recebidos, contra-ataca primeiro inimigo vivo (prioridade 1→2→3) com 40% do dano bruto de básico normal; intervalo mínimo 3 s. Contador satura em três durante cooldown; próximo impacto elegível após intervalo pode disparar reação. Sem energia, alteração do temporizador natural ou disparo de outros contra-ataques/passivas de básico; Etemon e alvo vivos; afinidade, mitigação e escudos normais. Processamento após lote de básicos é convenção aceita para teste; homologação geral C14/H20 permanece pendente.

**Evidência e ratificação:** PS15.1, 3.168 combates, pool 38, 5 KOs mútuos, zero timeouts conforme relatório experimental. Passivas bilaterais. M1U01–05 ratificadas em 16/12/2026; PS15.2 dispensada pela equipe. TK1 na apropriação foi corrigida após a bateria e não ressimulada. Não promover triagem a homologação integral. Pendências gerais de concorrência, C14/H20 e PAS21 preservadas.

## 5. Experiência e progressão

**XP4 (GDD) — Aprovado; equação.** nível inteiro $N\ge1$; custo do nível N ao N+1:

$$X(N)=1000\left(1+\frac{N-1}{10}\right)^2=10(N+9)^2.$$

XP base 1.000, constante de progressão 10, expoente 2. Custo inteiro exato para níveis inteiros, sem arredondamento necessário. Não é a curva de poder $G(N)=(1+(N-1)/50)^{1,5}$, que permanece inalterada. Level up automático; cap de Digimon 100 no Alpha. A curva de custo permanece a mesma; conta/Tamer não foram recalibrados. A expressão acumulada derivada, tomando zero XP acumulada no nível 1, é:

$$C(L)=\sum_{n=1}^{L-1}10(n+9)^2=\frac{10}{6}[(L+8)(L+9)(2L+17)-9\cdot10\cdot19].$$

$C(1)=0$, $C(L+1)-C(L)=X(L)$. Custo acumulado de a até b≥a: $C(b)-C(a)$. XP5: inicializar sem parcial, conta/Tamer/eclodido Nv1=0 e starter Nv5=C(5)=5.340. Preservar excedentes e permitir múltiplos level ups. Precisão de inteiros grandes e algoritmo a homologar.

**XP10 (GDD) — Aprovado; XP-B (baseline MVP e referência de cálculo Alpha).** Para nível inteiro N do inimigo convencional, base de XP por abate:

$$x(N)=\frac{\sum_{k=0}^{3}10(N+9+k)^2}{300}=\frac{4N^2+84N+446}{30}.$$

Identidade: 300 abates de inimigos de nível N concedem exatamente $C(N+4)-C(N)$ antes de arredondamento. XP8 meta MVP solo 4 níveis/h em conteúdo apropriado, substituída para Digimon Alpha; não escalar pelo jogador. Precisão de duas casas decimais; ponto exato de arredondamento do crédito por abate/combate a homologar (não arredondar intermediários sem necessidade). Boss de Farm: 3× base por integrante, HUNT3; Hunt por ticket concede zero XP (HUNT11). 

**XP-Alpha (XP10) — Aprovado para Digimon.** Nível inimigo inteiro $M\ge1$; não depende do nível do jogador.

$$x_\alpha(M)=\frac{x(M)}{2{,}7+8{,}9\max(0,(M-5)/95)}.$$

Normalizador 95 fixo (não recalcular automaticamente em aumento de cap); b=2,7; a=8,9. Mesma regra de precisão de XP10. Boss Farm 3× por integrante; Hunt 0. Power leveling permitido.

**XP5/XP3 (GDD) — Aprovado.** $P=C(100)=4.254.690$; starter tem $C(5)=5.340$, logo falta 4.249.350 XP até cap. Para crédito não negativo $q$, com XP de progressão $u$ e reserva $z$: $u'=\min(P,u+q)$, $z'=z+\max(0,u+q-P)$; nível $L=\max\{n\in[1,100]\cap\mathbb{Z}:C(n)\le u'\}$. Reserva integral, ilimitada, sem expiração ou poder; XP histórica total $u'+z'$. Uso futuro e tratamento da reserva em Jogress pendentes. Não efetuar conversão automática.

XP9/BAL2: por vitória, cada Digimon vivo ao início recebe integralmente a XP aplicável, mesmo se derrotado durante luta; conta e Tamer ativo recebem uma vez cada, não nx. MVP: x idêntico. Alpha: impacto/integração de XP-Alpha em conta e Tamer em aberto; XP-B permanece baseline dessas progressões. Sem XP para quem começou desmaiado; KO mútuo integral PvE = derrota sem recompensa de vitória. XP4 vale para todas progressões.

**XP8 — Referência de calibragem Alpha, não garantia.** 6 h online + 6 h offline a 50% = 9 h equivalentes/dia; 300 abates/h. Usar inimigos uniformes por nível de encontro nos intervalos 1–5 (jogador 5–9), 10–15 (10–19), 20–25 (20–25) e janela hipotética [N−2,N+2] deslocada para respeitar teto 100 (26–99). Tempo por nível = X(N)/(300 média de x_alpha). Sem bosses, custos, tempo em Hunts ou requisitos de conta/material. Metas: Nv20 em 1–2 dias e Nv100 em 14–21 dias. Resultados reproduzíveis com esta janela no quadro abaixo.

| Marco | Horas equivalentes acumuladas | Dias (9 h equivalentes/dia) |
|---|---:|---:|
| Nv20 | 13,68 | 1,52 |
| Nv45 | 44,08 | 4,90 |
| Nv70 | 89,30 | 9,92 |
| Nv100 | 163,04 | 18,12 |

Janela explicitada para reprodução; pequenas diferenças frente à estimativa anterior de 18,13 dias não alteram os parâmetros aprovados.

J4–J6/BAL3: $A(x)=\lceil100x\rceil/100$ (teto decimal; qualquer fração além da segunda casa arredonda para cima, somente no resultado persistido). XP_resultado=A((XP_1+XP_2)/2), incluindo parcial; recuperar nível via C(L)≤XP<C(L+1), conservar resto até cap XP3/XP5; reserva dos componentes em aberto no Alpha. Conta/Tamer sem débito/crédito. Tamanho resultante=A((s_1+s_2)/2), grade menor cuja faixa natural Q15 contém tamanho persistido; limites GDD J6. J8 custo mínimo chips= custo evolução convencional×número componentes; Paildramon e Silphymon 180 chips, sem Bits, componentes Champion≥75 na baseline MVP; requisito Alpha em aberto (J7). Ambos HP cheio. Aplicar teto decimal também ao tamanho sorteado e cura fracionária ECO37, respeitando limites de HP/faixa.

## 6. Qualidade, aprimoramento e probabilidade

**Faixas e aprimoramento:** para grade $g$, faixa inicial $[L_g,U_g]$, largura $W_g=U_g-L_g$ e $u\in\{0,\ldots,10\}$:

$$d_g=W_g/10,\qquad L(g,u)=L_g+u d_g,\qquad U(g,u)=U_g,\qquad A(g,u)=W_g(1-u/10)$$

Q13/BAL3: uniforme na faixa disponível, persistir duas casas decimais com teto decimal BAL3; não aplicar automaticamente fórmula de sorteio inteiro. Em +10 faixa colapsa em U. E[s]=(L+U)/2 para distribuição uniforme simétrica; para discreta uniforme inclusiva com passo h, P(teto)=1/((U−L)/h+1) se divisível, somente modelo analítico, não nova regra de RNG. AQ-O3 chances D/C/B/A/S=0,49/0,30/0,15/0,05/0,01. Sob sorteios independentes sem pity, P(≥1 S em k)=1−0,99^k.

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

ECO30 saldo por recurso/conta = inicial + créditos − débitos, sem duplicar por integrante; ECO31 sem teto para acumuláveis. GDD ECO27–ECO29 saldos iniciais. DNA/ovo ECO11/AQ-O1, 100 DNA + 1.000 Bits; DNA/energia genérica ECO12/AQ-O2, 1:1. ECO14 recursos uma vez por inimigo, XP independente.

ECO32/34: $R_h=A_h pQ$ para abates/h A_h, probabilidade p, quantidade Q; distribuição múltipla $R_h=A_h\sum p(q)q$. DNA média 1,5 por abate (60/30/10% de 1/2/3); a 300/h total 450/h; com espécies equiprováveis, 150/h por espécie. $P(≥1)=1-(1-p)^n$, $E[X]=np$ para n tentativas independentes. Metas ECO13/ECO18 não são garantias. Metas antigas ECO17/20/23 e taxas ECO35/36 substituídas. Hunt por tickets: produtividade conforme HUNT8/11/13 abaixo, sem usar 180 abates/h. ECO37: cura 100/300/800/2000 HP ou 50% HP máximo (Ultimate); preços 30/75/180/375/600. Cura fracionária persistida com A(x), limitada a HP faltante; não revive. Auto Potion ECO9/10: limiar padrão 100%, passos 10 pp, ordem de campo, consumir maior categoria disponível repetidamente até limiar ou estoque esgotado; instantâneo no intervalo entre combates.

**ECO33 — Aprovado (entrada principal GDD).** Bits convencionais por nível inimigo N: âncoras N1 8–11 e N200 950–1050, duas retas sem teto, sem escala pelo nível do jogador.

$$L(N)=8+\frac{942}{199}(N-1),\qquad U(N)=11+\frac{1039}{199}(N-1).$$


Para N inteiro ≥1, limites inteiros $a=\lceil L(N)\rceil$ e $b=\lfloor U(N)\rfloor$; sortear uniformemente um inteiro inclusivo de a a b. Média $(a+b)/2$. Implementação exata possível com aritmética inteira: a = 8 + ceil(942(N−1)/199), b = 11 + floor(1039(N−1)/199). Para boss de Farm, multiplicar o sorteio convencional de cada integrante por 5 e somar os resultados após vitória; não sortear diretamente no intervalo escalado (isso mudaria a distribuição). Sorteio e arredondamento aprovados; multiplicador 5× HUNT3. XP do boss 3× por integrante independente do sorteio de Bits.

HUNT2/HUNT3: por integrante de boss Farm 5 DNA próprio (Rookie de origem) e rolagem ovo 5% independente; grade AQ-O3, +0, fila INV17. Dois Dracomon: 10 DNA, P≥1 ovo=1−0,95²=9,75%, P(dois)=0,25%. Bits 5× sorteio convencional por integrante e XP 3× base aplicável XP10 por integrante; PVE23 mesmas regras em todos os mapas. HUNT5: 0,66 por 10 min de Farm ativo online; sem pity. HUNT6: relógios próprios, pausa fora do mapa, >60 s offline ou >600 s fora de toda zona elegível zera TODOS os relógios. Desconexão durante boss ≤60 s preserva estado sem progresso; >60 s derrota e Hub. Não acumular rolagens offline; não copiar para Hunt.

**HUNT8/HUNT11/HUNT13 (GDD) — Aprovado; probabilidades e produtividade derivada.** Seja $p_m$ a chance de ticket por vitória contra boss de Farm (0,15/0,25/0,35 para M1/M2/M3), $b=0,66$ a chance de aparecimento por ciclo de 10 min de farm ativo, $w_m$ a probabilidade de vitória contra o boss, $t_b$ a duração média de encontro de boss em segundos (incluindo transições pertinentes). Sem outras interrupções, $\lambda_m=3600 b w_m p_m/(600+b t_b)$ tickets/h de ciclo de Farm; teto ideal $6bp_m$ com $w_m=1,t_b=0$. Uma rolagem por vitória da dupla, sem pity. Não somar as taxas dos mapas quando o tempo ativo é compartilhado. Meta de 1 ticket/h é referência. 

HUNT11: quantidade total de chips $C\in\{1,2,3,4,5\}$ com probabilidades $(0,40;0,30;0,15;0,10;0,05)$; proteção $P\sim Bernoulli(0,33)$ independente de C. $E[C]=2,10$, $E[P]=0,33$, $P(C=5,P=1)=0,0165$. Não adicionar chip garantido à quantidade sorteada. Vitória consome um ticket; resultado malsucedido consome zero e não paga recompensa. XP e Bits iguais a zero. 

Se $v$ é o número de vitórias recompensadas por hora total de jogo (incluindo obtenção, preparação, derrotas e transições), produtividade = $2,10v$ chips/h e $0,33v$ proteções/h. A longo prazo sem estoque prévio, $v$ não supera tickets obtidos/h; tentativas fracassadas afetam tempo e poções, não consumo de ticket. Modelo analítico sem estoque inicial: se $\lambda$ é taxa de tickets por hora de Farm (incluindo bosses), $w>0$ taxa de vitória de tentativa de Hunt e $d$ tempo médio de tentativa em segundos incluindo preparação/transições, então $v=1/(1/\lambda+d/(3600w))$, sob tentativas independentes e taxas estacionárias; não é garantia nem regra de RNG. Para $w=0$, $v=0$. 

| Referência ideal (sem tempo de boss/Hunt) | M1 | M2 | M3 |
|---|---:|---:|---:|
| Tickets/h | 0,594 | 0,990 | 1,386 |
| Chips/h | 1,2474 | 2,0790 | 2,9106 |
| Proteções/h | 0,19602 | 0,32670 | 0,45738 |

A $v=1$, custo/produtividade: 20/2,10=9,52 h para Champion, 90/2,10=42,86 h para Ultimate, 180/2,10=85,71 h para Jogress; 1/0,33=3,03 h por proteção. Razões de médias de longo prazo, não tempos exatos de primeira passagem; não incluem marcos de conta/Tamer, estoque ou variação aleatória. Recalibração no Alpha; H5 validação integrada pendente. Preparação inicial da Hunt: ressuscitar com 1 HP, usar poções ECO37/ECO10 visando 100%; entre repetições HP mantido, poções, efeitos descartados, 2 s; Hub apenas ao encerrar, cura integral gratuita (HUNT10).

**PROG11–PROG20 (GDD) — Adiado.** Farm offline fora do MVP. Fórmulas históricas e propostas de frações/cota/recompensas na revisão 0.52 arquivada; referências provisórias para Alpha no GDD. Nenhum crédito de farm durante desconexão no MVP; perfil offline de XP8 é hipótese experimental Alpha, não regra operacional aprovada; incubação em tempo real INV12 permanece.

PROG2–PROG6: marcos conta {10,20,…,100}, Tamer {25,50,75,100}; resgate manual único se nível≥marco e não resgatado, sem expiração. Tabelas no GDD. INV3/INV10 valores de reciclagem/incubação no GDD; curva 30×48^(g/4) min apenas inspiração, usar tempos aprovados discretos, não extrapolar.

## 8. Limites de aplicação e pendências

**Direcionamento 1.6 — Aprovado.** Elementos e subespécies são classificações estruturais para organização e possíveis requisitos de acesso a conteúdo. Não implementar triângulo elemental, vantagens/desvantagens ou multiplicadores de combate por elemento/subespécie no escopo atual. Afinidades vigentes preservadas. DNA é individualizado por espécie (AQ-O1/ECO11), não genérico nem compartilhado por subespécie; nenhuma alteração em quantidades, drops, custos ou ovos. Requisitos concretos de conteúdo ainda não definidos.

Ver GDD §12 para pendências. Em aberto para Desenvolvimento/QA: homologação de Hunt HUNT7–13, validação de produtividade XP/Bits/DNA/poções, precisão XP-B, eventos simultâneos não explicitamente definidos, combinações de modificadores, H20, H35 mudança de SKI/consumo, empate sem grade, persistência de HP/estados e transações, homologação dos seletores e regressão do motor. Cleanse genérico: categorias elegíveis a definir quando houver ficha. SIM1: atualização experimental 0.54 baseada no motor 0.49, 64 fichas e cenários E60; homologação integral e validação H5 pendentes (ver README do pacote). Não inferir novas regras.

**Complemento 1.4 (Alpha):** GC01–GC03, CH01–CH08, TK1 e PAS21 revisada ratificados. Homologar C14/PAS20, H20, HoT de TT-A/CH06, interação TK1/D64 (regra ratificada em 1.9; implementação a homologar), auras distintas e Jogress, efeitos passivos em inimigos, interação Matt e produtividade/poções. Nenhuma nova execução do motor nesta consolidação; evidência dos testes Champion na §5.3.1 do GDD. Elementos e subespécies eram propostas na 1.4.

**Complemento 1.5 (Alpha):** CLASS01–CLASS07 e cadastro de 64 formas ratificados; Celestial substitui Mutante. Nenhuma fórmula ou parâmetro de combate foi alterado.

**Complemento 1.6 (Alpha):** UT01–UT07 ratificados, evidência experimental no GDD §5.5.2. Nenhuma nova execução nesta consolidação. HoT de UT05, EHP com resistências, C14/PAS20/H20 e combinações de passivas permanecem a homologar.

**Complemento 1.7 (Alpha):** M1R01–M1R05 ratificados, curvas ALN exatas e passivas em §4.4; metodologia bilateral e evidência em GDD §5.2.1. Nenhuma nova simulação nesta consolidação. Patamon Vaccine permanece canônico; correção laboratorial não é mudança de ficha. HR1, boss M1 e homologação de eventos concorrentes permanecem sob avaliação.

**Complemento 1.8 (Alpha):** M1C01–M1C05 ratificados e PAS14/PAS22/M1R02-R/M1C02-R consolidados em §4.5. Evidência e ressalvas no GDD §5.4.1. Nenhuma nova simulação nesta consolidação.

**Complemento 1.9 (Alpha):** M1U01–M1U05 e TK1 na apropriação ratificados; PS15.2 dispensada. Nenhuma nova simulação nesta consolidação.

## Complemento 1.10 — M2R01–M2R04

#### 5.2.3. Configuração Alpha — M2R01–M2R04 ratificadas (1.10)

D68–D71 permanecem referências MVP; esta seção prevalece no Alpha. Atributos, classificação, intervalos, energia e tempos preservados. F=1, orçamento 200. SKI efetiva; I em pontos percentuais.

| ID / forma | Skill ativa Alpha | Passiva Alpha |
| --- | --- | --- |
| M2R01 Gotsumon | Stone Guard: DEF própria +min(60;26 + 0,1491 × SKI)%, 5 s | GOT-B — Crystalline Shell: a cada três impactos básicos recebidos, reduz em 30% o dano do próximo básico; uma camada, impacto protegido não conta para próxima camada |
| M2R02 Hawkmon | Feather Slash: dois impactos de 85% SKI, primeiro inimigo vivo fixado na aplicação; descartar restantes se morrer | HAW-B — Swift Wings: a cada quatro básicos naturais concluídos, básico adicional imediato contra primeiro inimigo vivo, 50% dano e energia (6 pontos nominais), sem reiniciar relógio nem incrementar contador próprio |
| M2R03 Monodramon | Crack Bite: 120% SKI ao primeiro inimigo vivo; sobrevivente recebe Fragmentação convencional min(20;9 + 0,0310 × SKI)%, até fim do combate | MON-B — Relentless Assault: +5% ATK após cada básico consecutivo contra mesmo indivíduo, até 15%; primeiro básico sem bônus; reinicia antes de atacar outro alvo; skill não reinicia sequência; H10, maior buff prevalece |
| M2R04 Dracomon | Baby Breath: 180% SKI ao primeiro inimigo vivo | DRA-A — Draconic Bond: permite até dois Dracomon na equipe; +30% dano de Baby Breath se outro Dracomon aliado vivo na aplicação; sem benefício de básicos/energia, outras formas não ativam |

Contadores reiniciam por combate. GOT-B coexiste com Stone Guard; mitigação multiplicativa antes do escudo, impactos absorvidos contam. HAW-B usa snapshot de ATK da ação natural; impacto adicional elegível para reações por impacto, não é nova ação natural para Bleed; sem alvo vivo não executa. Energia sujeita às regras gerais. MON-B não soma com buff externo de ATK; prevalece o maior, cargas vinculadas ao alvo. DRA-A legalidade na montagem, não permite três; não duplicar multiplicador na skill. ALN: âncoras históricas anteriores a ALN8, Nv5/Nv100 tamanho 100% de 30/45% (Gotsumon) e 10/15% (Monodramon), respectivamente.

**Evidência:** PS16, 1.792 cenários × 5 configurações, 8.960 combates, 87 KOs mútuos, zero censuras reportadas. Pool 17 Rookie, sem estágios mistos; controle bilateral. Configuração A ratificada pela equipe; HAW-A e MON-C arquivadas como alternativas não selecionadas, HAW-C descartada por proximidade com Paildramon. Sem alteração de atributos. Testes determinísticos parciais; C14/H20/PAS21, concorrência, autonomia, poções e TK1 com Lillymon não homologados nesta bateria. Convenções experimentais não constituem novas regras universais.



## Complemento 1.11 — ALN8 e Champion Mapa 2

| Forma | Skill | Componente | Base vigente (pp) | k vigente (pp/SKI) |
| --- | --- | --- | ---: | ---: |
| Gabumon | Blue Blaster | i | 18 | 0,0650 |
| Wormmon | Sticky Net | i | 19 | 0,0629 |
| Guilmon | Digital Hazard | i | 29 | 0,1657 |
| Terriermon | Terrier Tornado | i | 0 | 0,0000 |
| Garurumon | Fox Fire | i | 21 | 0,0450 |
| Stingmon | Spiking Strike | i | 18 | 0,0400 |
| Growlmon | Crimson Roar | i | 15 | 0,0650 |
| Gargomon | Dumdum Uppercut | i | 0 | 0,0000 |
| WereGarurumon | Kaiser Nail | i | 19 | 0,0320 |
| WarGrowlmon | Assault Balancer | i | 18 | 0,0500 |
| WarGrowlmon | Assault Balancer | def | 5 | 0,0120 |
| Palmon | Poison Ivy | i | 3 | 0,0095 |
| Impmon | Night of Fire | i | 7 | 0,0088 |
| Goblimon | Goblin Strike | i | 31 | 0,1243 |
| Kabuterimon | Electro Shocker | i | 31 | 0,0567 |
| Togemon | Needle Spray | i | 7 | 0,0081 |
| Devimon | Death Claw | i | 7 | 0,0064 |
| Ogremon | Pummel Whack | i | 23 | 0,0851 |
| Gotsumon | Stone Guard | i | 26 | 0,1491 |
| Monodramon | Crack Bite | i | 9 | 0,0310 |
| MegaKabuterimon | Horn Buster | i | 35 | 0,0519 |
| Lillymon | Temptation | i | 7 | 0,0057 |
| MegaSeadramon | Thunder Javelin | i | 0 | 0,0000 |
| Mephistomon | Death Cloud | i | 8 | 0,0043 |
| Etemon | Love Serenade | i | 10 | 0,1062 |
| Golemon | Rock Guard | i | 26 | 0,1065 |
| Strikedramon | Strike Fang | i | 22 | 0,0452 |
| Coredramon Azul | Blue Flare Breath | i | 21 | 0,0355 |

#### 5.4.2. Configuração Alpha — M2C01–M2C05 ratificadas (1.11)

D72–D76 são referências MVP. Esta seção prevalece no Alpha; atributos naturais, afinidade, classificação, intervalo, energia e tempos herdados preservados. SKI efetiva, I em pp, H=HP atual/HP máximo disponível. F=1, orçamento 300.

| ID / forma | Skill ativa Alpha | Passiva Alpha |
| --- | --- | --- |
| M2C01 Golemon | Rock Guard: DEF própria +min(70; 26 + 0,1065 × SKI + 10c)%, 5 s; c=aplicações bem-sucedidas anteriores, H21 | GOL-A / GOT-B — Crystalline Shell: três impactos básicos recebidos formam uma camada; reduz em 30% o próximo básico recebido; consumo não conta para próximo ciclo |
| M2C02 Aquilamon | Blast Rings: quatro impactos de 50% SKI, sorteio independente uniforme entre inimigos vivos, repetição permitida, H22 | AQU-B revisada — Aerial Barrage: após quatro básicos naturais concluídos, dois impactos adicionais de 25% do dano básico e 25% da energia nominal cada (3 pontos cada); primeiro frontal prioritário, segundo aleatório uniforme entre vivos, inclusive primeiro se vivo |
| M2C03 Strikedramon | Strike Fang: 160% SKI primeiro inimigo vivo; sobrevivente recebe Fragmentação convencional min(50; 22 + 0,0452 × SKI)%, até fim do combate, H28 | STR-B — Relentless Assault: +5 pp de ATK após cada básico consecutivo contra mesmo indivíduo, máximo 20%; primeiro sem bônus, quinto atinge teto; troca de alvo zera antes do impacto, skill não reinicia; H10 maior buff prevalece |
| M2C04 Coredramon Azul | Blue Flare Breath: 180% SKI primeiro inimigo vivo; frequência própria de básicos +min(50; 21 + 0,0355 × SKI)% por 5 s, H25 | COR-A — Draconic Bond: 15% menos dano básico recebido enquanto parceiro Coredramon Verde vivo na equipe |
| M2C05 Coredramon Verde | Green Flare Breath: SKI × [1,6 + 1,6(1−H)] primeiro inimigo vivo, H26, H avaliado na aplicação | COR-A — Draconic Bond: 15% menos dano básico recebido enquanto parceiro Coredramon Azul vivo na equipe |

GOL-A preserva GOT-B integralmente: impactos absorvidos por escudo contam, uma camada, mitigação multiplicativa antes do escudo, coexistência com Rock Guard. Contadores por batalha. AQU-B: primeiro impacto respeita prioridade universal Taunt/Mark; segundo respeita Taunt, sorteia entre sobreviventes após o primeiro; se nenhum vivo, descartar impacto e energia respectivos. Snapshot ATK da ação natural; cada impacto elegível a reações de básico, sem nova ação natural/contador/relógio. RNG independente para o sorteio na PS17. Energia conforme regras gerais. STR-B não soma com buffs externos de ATK; H10. COR-A desmembra SIN3 exclusivamente para os dois Champion: ambos vivos e com passiva ativa; não beneficia terceiro, não acumula, não mitiga skills/DoT/Bleed, cessa na derrota de parceiro; multiplicador 0,85 após mitigação/afinidade e antes de escudos. Ultimate D80/D81 migrados na 1.12 por DRU-A; sem transferência automática entre estágios. D74 divergência histórica 20/40 versus 25/50 resolvida para Alpha pela ratificação da curva com teto 50; baseline congelada intacta.

Evidência e ressalvas PS17 no GDD §5.4.2. Nenhuma nova simulação nesta consolidação.

## Complemento 1.12 — Ultimate Mapa 2 (Alpha)

### Referência GDD §5.6.2 — Configuração Alpha — Ultimate Mapa 2 (1.12)

Ratificação em 19/12/2026. D77–D81 permanecem referências MVP; esta seção prevalece no Alpha. F=1, orçamento 450 por forma. Atributos VIT/ATK/SKI/DEF em N1, tamanho 100%; SKI nas expressões é efetiva, I em pp, H=HP atual/HP máximo disponível. Classificação do Apêndice A, intervalo, energia e tempos herdados preservados.

| ID / forma | Atributos | Básico (s / energia) | Skill ativa Alpha (exec./aplic. s) | Passiva ratificada |
| --- | --- | --- | --- | --- |
| M2U01 Gogmamon | 165/50/65/170 | 2,0 / 12 | Crystal Guard (1,6/1,0): DEF própria +min(80; 36 + 0,0745 × SKI + 10c)%, aliados vivos recebem metade, 6 s; c=aplicações bem-sucedidas anteriores, H21 | GOG-B — Guardian Shell: três impactos básicos recebidos por Gogmamon formam camada própria de 30% e uma camada de 15% para cada aliado vivo |
| M2U02 Garudamon | 100/135/145/70 | 1,5 / 12 | Wing Blade (1,7/1,1): seis impactos aleatórios independentes entre inimigos vivos, n-ésimo por alvo na execução = 0,40 SKI × [1+0,10(n−1)] | GAR-B — Aerial Barrage: quarto básico natural concluído gera dois impactos adicionais, cada um 25% de dano básico e energia, ambos com sorteio independente entre inimigos vivos |
| M2U03 Cyberdramon | 125/150/85/90 | 1,8 / 10 | Erase Claw (1,7/1,1): 200% SKI primeiro inimigo vivo; sobrevivente recebe Fragmentação cumulativa min(40; 17 + 0,0292 × SKI)%, cap cumulativo 75%, até fim do combate, H28 | CYB-B — Relentless Assault: +5 pp ATK após cada básico consecutivo contra mesmo indivíduo, teto 25%; primeiro sem bônus, sexto atinge teto; mudança de alvo zera, skill não reinicia, H10 |
| M2U04 Wingdramon | 110/100/165/75 | 1,3 / 14 | Blaze Sonic Breath (1,6/1,0): 200% SKI primeiro inimigo vivo; frequência própria +min(60; 31 + 0,0226 × SKI)% por 6 s, H25 | DRU-A — Draconic Bond: 15% menos dano básico recebido enquanto Groundramon aliado vivo com passiva ativa |
| M2U05 Groundramon | 145/145/80/80 | 2,0 / 11 | Blaze Terra Breath (1,7/1,1): SKI × [2 + 1,8(1−H)] primeiro inimigo vivo, H26 | DRU-A — Draconic Bond: 15% menos dano básico recebido enquanto Wingdramon aliado vivo com passiva ativa |

**GOG-B:** somente os impactos básicos recebidos pelo próprio Gogmamon alimentam o contador; impactos absorvidos por escudo contam. Ao terceiro impacto não protegido, armar camada própria e uma por aliado vivo, sem empilhar ou renovar camada já armada. Cada beneficiário consome sua camada no próximo impacto básico recebido; multiplicadores 0,70 próprio e 0,85 aliado, após mitigação/afinidade e antes do escudo. O impacto que consome a camada própria não conta para o próximo ciclo. Benefício aliado exige fonte viva; desaparece funcionalmente na derrota de Gogmamon. Não mitiga skill/DoT/Bleed. Contadores por combate. Coexistência com Crystal Guard; sobreposição de linhagens segue PAS21, não homologada nesta bateria. GOG-A (camadas independentes) foi testada, mas não selecionada.

**GAR-B:** dois extras após cada quarto básico natural concluído (100% + 25% + 25%); sorteios uniformes independentes entre sobreviventes, Taunt prevalece; alvo pode repetir. Snapshot de ATK da ação natural; 3 pontos nominais de energia por extra, sujeitos a modificadores e regras gerais; sem energia em Farm comum, sem energia para impacto descartado. Cada extra elegível a reações por impacto, não constitui ação natural adicional para Bleed; não incrementa contador natural nem reinicia relógio. **CYB-B:** H10 maior buff de ATK prevalece; H28 estados convencional e cumulativo não somam, prevalece maior. **DRU-A:** SIN3/H27 desmembrado, 0,85 somente para básicos dos dois parceiros vivos com passiva ativa, inclusive extras e contra-ataques elegíveis e Farm; não beneficia terceiro, não acumula, não protege skills/DoT/Bleed, não cruza estágios. Perda do parceiro encerra proteção. ALN8 vigente; sem mudanças de economia, aquisição ou conteúdo.


**Expressões operacionais:** I em pp, converter I/100 para fração. GOG-B multiplica dano básico pré-escudo por 0,70 (próprio) ou 0,85 (aliado) quando camada armada e fonte viva; caso contrário 1. GAR-B: dano bruto de cada extra = 0,25 ATK_snapshot; energia nominal extra = 0,25 × 12 = 3. CYB-B: buff de ATK em fração = min(0,25; 0,05c), c = básicos anteriores consecutivos contra o mesmo alvo. DRU-A: multiplicador 0,85 quando condição satisfeita, senão 1. H28: F_a' = min(0,75; F_a + I/100), F_ef=max(F_a,F_c).

Evidência PS18 e verificação complementar no GDD §5.6.2.
