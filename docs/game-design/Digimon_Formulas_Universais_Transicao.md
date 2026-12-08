# `# Projeto Digimon — Fórmulas Universais: inventário de transição` 

```
**Revisão 0.51 | 08/12/2026**
```

```
Referência vigente: 3.44 (Champion/Ultimate Mapa 3, H35–H36, D93.1, PVE22.1/22.2
e elenco 64); 3.43 (D82–D85 ratificados, H32–H33, Cleanse específico D85 e Mapa
3); 3.42 (histórico da calibração D82); 3.41 (SIM1, D74, D77–D82, H28–H31, J13);
3.40 (D68–D76, H21–H27 e PvE); 3.39 (D63–D67 aprovados; H18–H20, penetração,
escudos, Provocar/Redirecionar); 3.38 (TERM1, HUNT1–HUNT6 aprovados; ECO33 nova
proposta pendente; bosses de Hunt sem drops definidos); 3.37 (VIT1, D57–D62, H15
–H17, ECO32–ECO37 com ECO33 pendente), 3.36 (BAL1–BAL4, J1–J12, PVE1–PVE14, D52–
D56 e ajustes de Impmon/boss), 3.35 (INV1–INV17, capacidade, incubação,
reciclagem, formação e presets), 3.34 (PROG1–PROG20, trilhas e contabilização
offline), 3.33 (ECO27–ECO31, condições iniciais e armazenamento), 3.32 (ECO18–
ECO26, recursos e bosses duplos de desafio), 3.31 (ECO1–ECO17, complemento de
economia), 3.30 (XP acumulada, DNA/energia, grades e aprimoramento), 3.29 (curva
XP e marcos evolutivos, equivalência corrigida em 3.30), 3.28 (Ultimate
aprovados, Paildramon Jogress, F=1,5; detalhes de fusão consolidados em 3.36).
As seções anteriores preservam experiências históricas, e a decisão mais recente
prevalece. Inventário de transição: regras confirmadas são distinguidas de
fórmulas candidatas. Níveis ilimitados na escala de centenas de milhares foram
reconfirmados; VIT, ATK, SKI e DEF única confirmados para MVP; HP máximo = 2×
VIT efetiva (VIT1), sem SPD; curva de poder, orçamento e multiplicadores
evolutivos iniciais aprovados; curva de XP aprovada; crédito agregado de XP
conta/Tamer descrito em 3.30; elegibilidade definida em BAL2/3.36; calibração de
recompensas em aberto; mitigação aprovada (M2). Escaladores exclusivos de
básicos e skills, farm sem skills, energia por ação e pausa/retomada dos
temporizadores (C13, substitui reinício) foram confirmados. O arquivo
`Idle_Piece_Formulas_Universais.md` contém integralmente as fórmulas históricas
anteriores.
```

```
## 1. Arquitetura de atributos e mitigação aprovadas; funções de efeitos
aprovadas como base inicial
```

# `### Crescimento de nível` 

```
$$G(N)=\left(1+\frac{N-1}{K_G}\right)^P$$
```

```
Aprovado (P2–P3): $K_G=50$, $P=1{,}5$. Nível ilimitado, evolução preserva nível,
ganhos automáticos sem distribuição manual. Fórmula de XP aprovada na 0.41:
$XP(N)=10(N+9)^2$ (3.29), distinta de G(N).
```

```
### Orçamento natural sem Raridade
```

```
$$B=B_0\,G(N)\,E\,Q\,F_f$$
```

```
$$C_{i,\mathrm{nat}}=B D_i,\qquad \sum_{i=1}^{m}D_i=1,\quad D_i\geq0$$
```

```
$m=4$ (VIT, ATK, SKI e DEF); $E$ representa evolução e $Q=q(s)=s/100$ o
multiplicador de tamanho confirmado. Aprovado como base inicial (O1–O3, E3):
$B_0=200$, pesos iguais, $E=1/1{,}5/2{,}25$ para Rookie/Champion/Ultimate. Não
usar multiplicador direto da letra. Ver seção 1.1. Multiplicador de Forma F_f=1
para todas as formas regulares do MVP (E6); F_f=1,5 para Jogress de dois Digimon
como referência inicial aprovada (3.28); outros bônus excepcionais indefinidos.
Não há multiplicador de Raridade. Aplicação de equipamentos/buffs/debuffs
permanece em aberto. Não transferir automaticamente para E ou Q a diferença de
poder que antes vinha de R.
```

```
**VIT1 (vigente):** $HP_{max}=2\,VIT_{efetiva}$. HP não integra o orçamento; os
antigos valores naturais de HP nas fichas são VIT. Ver 3.37. Os exemplos
numéricos históricos de HP ×1 não representam mais o modelo vigente.
```

```
### Escalonamento universal de efeitos
```

```
$$X_{\mathrm{bruto}}=\sum_{i=1}^{m}C_{i,\mathrm{efetiva}}S_i$$
```

```
Estrutura genérica preservada para expansão futura. No MVP, um único escalador
por categoria: ATK para dano de básicos e SKI para todos os efeitos de skills.
Modelos candidatos para efeitos quantitativos:
```

```
$$D_{\mathrm{bruto,basico}}=ATK\,c_b,\qquad X_{\mathrm{skill}}=SKI\,c_s$$
```

```
Coeficiente individual por básico aprovado (M1); seus valores e coeficientes por
efeito de skill ainda não definidos. Um efeito de debuff em porcentagem ou tempo
pode precisar de função limitada $f(SKI)$ em vez de multiplicação direta
ilimitada; ELN aprovado (H13, seção 3.23), substitui a hipérbole H8; parâmetros
individuais em aberto. A regra de escalador único e eixo único (H7) estão
confirmadas. Skills podem futuramente usar escaladores adicionais.
```

# `### Mitigação` 

```
$$r=m_{\max}\frac{D}{K_D+D},\qquad X_{\mathrm{final}}=X_{\mathrm{bruto}}(1-r)$$
```

```
$D=DEF$ efetiva é a defesa única confirmada para ambos os tipos de dano no MVP.
Distinção de básicos e skills confirmada; não confundir tipo de dano com
escalador. Modelo aprovado como base inicial (M2):
```

```
$$K_D=K_{D0}G(N_{def})^\gamma\left(\frac{G(N_{atk})}{G(N_{def})}\right)^\delta$$
```

```
Parâmetros aprovados para balanceamento inicial: $K_{D0}=40$, $\gamma=0{,}90$, $
\delta=1$, $m_{\max}=0{,}90$. Aprovados para Digimon (M2). K não depende de
tamanho nem evolução. Com dois Digimon iguais de 50 HP, ATK, SKI e DEF de
referência, básico de 100% ATK e intervalo de 2s, mitigação 50% e TTK contínuo
4s no nível 1; 71,67% e 7,06s no nível 100.000. Sem habilidades, cura ou
escudos; não representa desempenho real. A estrutura não contém Raridade,
Qualidade ou nível do conteúdo. O FRC global continua descartado como modelo
herdado, sem reintrodução proposta.
```

# `### Intervalo de básicos (MVP)` 

```
SPD não integra o conjunto de atributos. $T_i>0$ é intervalo individual listado
na ficha; energia por ação é parâmetro separado. Não aplicar normalização antiga
de AGI nem fórmula de cooldown. Variação por forma/instância e efeitos
temporários a detalhar. Básicos aliados suspensos durante skills, temporizadores
retomados ao fim preservando q (C13). Tempos individuais de execução ainda
pendentes; relógio de efeitos em tempo real e cancelamento de efeitos pendentes
por derrota aprovados (H5).
```

```
### 1.1. Qualidade, tamanho e aprimoramento de ovos
```

```
**Confirmado:** grades D, C, B, A, S, SS e SSS imutáveis (MVP D–S; SS/SSS
futuros), faixas sobrepostas, aprimoramento até +10 garante tamanho máximo da
classe se alcançado; chance de falha e destruição desejada no MVP. Escala global
de tamanho 80–180%, preservada na evolução e representada visualmente;
imutabilidade pós-eclosão aprovada em 3.30. Separar nível do ovo de nível de
combate.
```

```
**Conversão confirmada:** para tamanho $s$ expresso em pontos percentuais (80 a
180):
```

```
$$q(s)=\frac{s}{100},\qquad C_{i,\mathrm{nat}}(s)=C_{i,\mathrm{nat}}(100)q(s)$$
```

```
Aplicar uniformemente a VIT, ATK, SKI e DEF naturais; derivar HP máximo conforme
VIT1, sem aplicar tamanho novamente. Ex.: 80/130/180 = 0,80/1,30/1,80; razão
extrema 1,80/0,80=2,25. Sem lambda ou pesos específicos. Não aplicar tamanho
duas vezes. Mesma forma, nível, tamanho e demais variáveis iguais produzem mesmo
resultado independentemente da grade, upgrade ou caminho evolutivo. Proposta:
não alterar automaticamente intervalo, energia, coeficientes ou hitbox. Efeitos
de equipamentos/buffs ainda pendentes.
```

```
Integração aprovada como base inicial:
```

```
$$B=B_0G(N)E q(s)F_f,\qquad C_{i,\mathrm{nat}}=BD_i$$
```

```
**Faixas e aprimoramento:** para grade $g$, faixa inicial $[L_g,U_g]$, largura
$W_g=U_g-L_g$ e $u\in\{0,\ldots,10\}$:
```

```
$$d_g=W_g/10,\qquad L(g,u)=L_g+u d_g,\qquad U(g,u)=U_g,\qquad
A(g,u)=W_g(1-u/10)$$
```

```
D–S: largura 30 pp, passo 3 pp e teto S 160% confirmados. SS e SSS devem ter
menor largura; 20/10 pp e passo 2/1 pp aprovados (Q15), respectivamente. Faixas
aprovadas: D 80–110, C 92–122, B 105–135, A 118–148, S 130–160, SS 150–170, SSS
170–180. Substituem as faixas de 40/50 pp. Limites exatos aprovados (Q15).
Distribuição uniforme confirmada, precisão em aberto. Se tamanhos inteiros
inclusivos:
```

```
$$s\sim\mathrm{UniformeDiscreto}(L,U),\quad \mathbb E[s]=(L+U)/2,\quad
P(s=U)=1/(U-L+1)$$
```

```
Em +10, resultado determinístico. Cada aprimoramento eleva a média em $d_g/2$
(1,5 pp em D–S, 1 pp em SS e 0,5 pp em SSS nas faixas aprovadas). Em uma
implementação uniforme contínua, a chance de ponto exato é zero quando L<U; a
chance de teto depende da precisão.
```

```
**Risco e proteção — transições confirmadas:** por tentativa de u para u+1,
$p_{s,u}+p_{f,u}+p_{d,u}=1$. Sucesso: $u\to u+1$; falha comum: $u\to u$;
destruição sem proteção: ovo perdido; destruição com proteção:
$u\to\max(0,u-1)$. Proteção altera a consequência, não as probabilidades.
Primeiras cinco etapas têm $p_{d,u}=0$; quebra a partir da tentativa para +6.
Custos e taxas aprovados em 3.30; proteção no quarto mapa, consumo
exclusivamente ao impedir quebra aprovado em 3.32.
```

```
Sem proteção, se tentativas independentes e $p_{s,u}+p_{d,u}>0$:
```

```
$$P(\text{avançar antes de destruir}\mid u)=\frac{p_{s,u}}{p_{s,u}+p_{d,u}}$$
```

```
$$P(\text{chegar a +10 com o mesmo ovo}\mid +0)=\prod_{u=0}^{9}\frac{p_{s,u}}
{p_{s,u}+p_{d,u}}$$
```

```
Com custo fixo por tentativa $c_u$, custo esperado na etapa até sucesso ou
destruição é $c_u/(p_{s,u}+p_{d,u})$. Exemplo histórico ilustrativo de taxas
constantes (não proposta de tabela real): 80% sucesso, 15% falha, 5% destruição
em todas as 10 etapas; chance de +10 sem proteção ≈ 54,54%. A garantia de
tamanho máximo é condicional a atingir +10.
```

```
**Modelo candidato com proteção:** para política fixa de proteção por etapa,
$a_u\in\{0,1\}$ (1=proteger), probabilidades fixas e tentativas independentes,
probabilidade $h_u$ de chegar a +10 com o mesmo ovo:
```

```
$$h_{10}=1,\qquad h_u=p_{s,u}h_{u+1}+p_{f,u}h_u+p_{d,u}a_u h_{\max(0,u-1)}$$
```

```
Destruição desprotegida contribui zero. Se há proteção em todas as etapas de
risco, estoque ilimitado e chance de sucesso positiva em cada etapa, $h_u=1$;
não há garantia de número máximo de tentativas. Para custo esperado até +10 ou
destruição, usar recorrência análoga com custo esperado por tentativa somado;
com estoque finito incluir o estoque no estado. Consumo somente ao impedir
destruição aprovado (ECO24, 3.32); custo esperado da proteção na tentativa é
$a_u p_{d,u} c_{prot}$. A hipótese de consumir a cada tentativa protegida está
descartada. Probabilidades e custos de energia aprovados em 3.30; custo de
aquisição em tempo depende da produtividade, não há preço em Bits aprovado.
```

```
### 1.2. Orçamento e progressão — base inicial aprovada
```

```
$B_0=200$, $K_G=50$, $P=1{,}5$; $E_{Rookie}=1$, $E_{Champion}=1{,}5$,
$E_{Ultimate}=2{,}25$. Orçamento igual por estágio, nível e tamanho,
distribuição dos quatro atributos com pesos iguais; identidade adicional por
ações, balanceadas conjuntamente. Para formas de mesmo nível, $B_{Ultimate,80}
=B_{Rookie,180}$, dado $2{,}25\times0{,}8=1{,}8$; igualdade de orçamento não
implica igualdade de combate. Sobreposição entre estágios aceita (E4). Curva de
XP e marcos evolutivos aprovados na 0.41 (3.29); aquisição e custos de ovos
aprovados em 3.30; requisitos específicos de evolução e drops pendentes.
```

```
Arquitetura de extensão aprovada (E6): multiplicador de forma $F_f=1$ por
padrão, permitindo exceções para fusões e BM após validação, sem reintroduzir
raridade. Jogress inicial F_f=1,5 aprovado (3.28); não ativar outros bônus
especiais no MVP sem decisão. Com essa extensão, $B=B_0G(N)E q(s)F_f$. A
redistribuição da forma após evolução pode reduzir atributos individuais mesmo
quando o total sobe (E5); apresentar o resultado antes da evolução é
recomendação de interface.
```

```
## 2. Energia compartilhada — modelo analítico candidato
```

# `### Regra confirmada (capacidade inicial aprovada em D13)` 

```
Nos combates com skills há uma barra coletiva. Cada ação básica gera energia
(não multiplicar por hits/alvos no MVP); ao completar a barra consome-se toda a
energia acumulada e executam-se as skills em ordem própria configurada,
independente dos slots de campo (C16, 3.26). Não recarregar entre skills. Voltar
a acumular energia após a conclusão da sequência. Energia por ataque pode
variar; básicos automáticos e independentes com temporizador próprio. Todos os
básicos aliados param na sequência; inimigos continuam agindo, salvo efeitos
impeditivos. Digimon derrotados não geram energia e suas skills são ignoradas.
Farm MVP só básicos, sem geração de energia. Combates com skills começam com
barra vazia (E_0=0). Capacidade inicial de prototipação $E_{max}=100$ aprovada
(D13); fontes de variação, simultaneidade e tratamento operacional do excesso em
aberto.
```

# `### Taxa aproximada de geração durante a fase de básicos` 

```
Os Digimon vivos atacam independentemente na fase de carga. Os derrotados
contribuem zero. Se a energia por ataque é $e_i$ e o intervalo de básico é
$T_i>0$, sem interrupções:
```

```
$$EPS_i=\frac{e_i}{T_i},\qquad \dot{E}\approx\sum_{i\in V}EPS_i$$
```

```
$V$ é o conjunto de Digimon vivos e aptos a atacar, assumido constante para a
aproximação.
```

```
EPS é um indicador derivado durante a fase de básicos, não atributo aprovado.
Intervalo e energia por ação são parâmetros independentes.
```

```
$$T_{\mathrm{carga}}\approx\frac{E_{\max}-E_0}{\dot{E}}$$
```

```
Para $\dot E>0$, com $E_0$ a energia inicial e $0\leq E_0<E_{\max}$ (no início
de combate com skills, $E_0=0$). Esta é uma aproximação de taxa contínua; o
tempo real depende dos instantes discretos de ataques, simultaneidade, acertos,
interrupções e regras de excedente. Não implica SPD existente.
```

```
Se a sequência for estritamente serial, sem pausas adicionais, e cada skill
durar $s_i$, então:
```

```
$$T_{\mathrm{seq}}=\sum_{i=1}^{3}s_i,\qquad T_{\mathrm{ciclo}}\approx
T_{\mathrm{carga}}+T_{\mathrm{seq}}$$
```

```
Durante a sequência, a geração por básicos é zero. Os temporizadores dos básicos
são pausados durante a sequência e retomados ao final com o progresso preservado
```

```
(C13). A soma das durações inclui apenas skills executadas; se todos
sobreviverem são três. A aproximação não resolve derrotas durante execução, fim
de ondas ou simultaneidade. Para uma fase sem interrupções, iniciada com
temporizadores zerados e primeiros básicos após um intervalo completo, o total
potencial de energia em tempo t é $\sum_{i\in V}e_i\lfloor t/T_i\rfloor$; o
primeiro instante em que atinge a capacidade determina o gatilho, sujeito à
política de resolução simultânea. Modelo discreto candidato, não especificação
de desempate.
```

```
Exemplo discreto ilustrativo (temporizadores começam do zero e primeiro acerto
ocorre após um intervalo): capacidade 120, energia 10 por ataque, três
intervalos 2 s => carga em 8 s (12 ataques). Intervalos 1, 2, 2 s => carga em 6
s (12 ataques). Com sequência de 3 s e reinício dos temporizadores a cada ciclo,
ciclos de 11 s e 9 s. Não são parâmetros aprovados.
```

```
Exemplo adicional ilustrativo: três intervalos de 2 s, energia por ação 10/10/10
versus 10/20/30, barra de 120, primeiros ataques após 2 s, sem interrupções.
Carga em 8 s versus 4 s. Com sequência de 3 s, ciclos de 11 s versus 7 s. Sem
parâmetros aprovados.
```

# `## 3. Indicadores derivados` 

```
Para uma ação básica de dano positivo constante, sem interrupções:
$DPS_{\mathrm{básico}}=D_{\mathrm{final}}/T$. No farm MVP, sob alvos disponíveis
e sem interrupções, DPS da equipe pode ser aproximado por soma dos DPS básicos
dos vivos; em combates com skills, o DPS depende da sequência, do tempo ocupado
por skills, dos efeitos e dos alvos. Não usar a fórmula isolada como previsão de
desempenho real. Uma simulação discreta será necessária.
```

```
## 3.1. Arquitetura de efeitos de skills — v1.0 (H1–H10)
```

```
Uma skill por forma; H14 permite múltiplos efeitos no MVP a partir de Champion
(3.27), substituindo H1. Cada efeito tem um eixo escalável próprio. Sete
categorias: dano direto, cura, escudo, buff, debuff, controle e DoT. SKI é o
único atributo escalador do executor para skills; Scaling Mode aprovado (H7):
escalar somente intensidade OU duração por efeito (H14), com nível atuando via
SKI nas lineares e normalização ELN nas limitadas (H13). Alvos por efeito,
instantes de aplicação, duração em tempo real e cancelamento do efeito ainda não
aplicado se executor derrotado aprovados. ELN e política geral de empilhamento
aprovadas; parâmetros e detalhes operacionais pendentes. SKI = Skill Power, nova
sigla oficial.
```

# `Efeitos absolutos (candidatos):` 

```
$$D_{\mathrm{bruto,skill}}=SKI_{\mathrm{ef}}c_d,\quad H=SKI_{\mathrm{ef}}c_h,
\quad S=SKI_{\mathrm{ef}}c_s$$
```

```
Dano passa pela mitigação aprovada. Cura efetiva limitada ao HP ausente; escudo
absorve dano após mitigação (propostas). Coeficientes e duração do escudo por
skill.
```

```
### 3.1.1. Efeitos percentuais/temporais — histórico H8, substituído por ELN
(H13, 3.23)
```

```
A normalização integral $SKI/G(N)$ proposta na revisão 0.8 foi descartada,
porque cancela o crescimento do efeito por nível quando apenas SKI natural
aumenta. Conversão limitada aprovada diretamente do SKI efetivo, sem nível como
entrada independente:
```

```
$$x=\left(\frac{SKI_{\mathrm{ef}}}{k_e}\right)^{p_e},\quad f(x)=\frac{x}{1+x},
\quad k_e>0,\quad p_e>0$$
```

```
**Escolher uma única saída escalável por skill:** redução de DEF usa
obrigatoriamente duração e intensidade fixa por habilidade (12.23 do GDD / 3.8
```

```
deste inventário); outras categorias mantêm as regras anteriores.
```

```
$$r=r_{min}+(r_{max}-r_{min})f(x)\quad\text{(intensidade; duração fixa)}$$
```

```
$$t=t_{min}+(t_{max}-t_{min})f(x)\quad\text{(duração; intensidade fixa)}$$
```

```
$SKI_{ef}\geq0$, limites ordenados. $k_e$ é referência de meia amplitude, $p_e$
controla a compressão. Para $p_e=1$, hipérbole usual. $0<p_e<1$ desacelera
saturação em alto SKI, mas não elimina a convergência ao teto; pode elevar
sensibilidade próximo de zero. Ilustração, não parâmetros aprovados: teto 50%,
piso 0, k_e=50, p_e=0,20, Rookie tamanho 100 e SKI base 50. Níveis
1/100/1000/10000/100000: intensidade 25,00/29,06/35,68/41,54/45,36%. Para p_e=1:
25,00/41,86/49,49/49,98/49,9994%. Mesmo SKI efetivo produz mesma
intensidade/duração da mesma skill, independentemente do nível. Parâmetros a
validar; efeitos podem ter duração fixa, e controle contínuo exige testes de
uptime.
```

```
### 3.1.2. DoT — modelo aprovado (H9), detalhes pendentes
```

```
DoT cumulativo com duração escalável: aplicações independentes com
temporizadores próprios (proposta). Intensidade fixa por aplicação e intervalo
de tick $\tau>0$ fixo. Se primeiro tick ocorre após um intervalo completo e o
tick final no instante de expiração é incluído (convenção candidata):
```

```
$$n_{tick}=\lfloor t/\tau\rfloor,\qquad D_{\mathrm{bruto,total}}=n_{tick}
\,d_{tick}$$
```

```
Para um alvo que permanece vivo, sem mudança nas condições. Modelo aprovado como
base inicial para DoT de duração escalável:
```

```
$$d_{\mathrm{bruto,tick}}=a\,HP_{\max,alvo},\qquad d_{\mathrm{final,tick}}
=d_{\mathrm{bruto,tick}}(1-M)$$
```

```
$a$ é fração fixa por skill; $M$ é a mitigação universal de DEF (M2), calculada
com níveis do aplicador e alvo. SKI altera apenas duração pela função da seção
3.1.1. Não é um segundo atributo do executor. Exemplo: $a=0,02$, tick a cada 1
s, duração 4/6 s => 8/12% do HP máximo bruto antes de DEF, se todos os ticks
acontecerem. Testar bosses, stacking e limites. DoT de intensidade escalável por
SKI com duração fixa permanece possibilidade futura, não regra aprovada.
Snapshot versus leitura dinâmica de HP/DEF/níveis, persistência após morte do
aplicador, instante do primeiro/último tick e limite de stacks ainda pendentes.
```

```
### 3.1.3. Empilhamento — base aprovada (H10–H12)
```

```
- DoT cumulativo; aplicações independentes com relógios próprios são proposta
operacional, limite a testar.
```

```
- Buff/debuff na mesma propriedade e direção: maior intensidade ativa, $r_{ef}
=\max_j r_j$. Efeitos distintos coexistem. Manter temporizadores dos menores é
proposta; regra mantida por interpretação de H10, sem objeção explícita.
- Escudos não cumulativos: maior valor tem prioridade, ainda que menor duração.
Aprovado (H11): se novo escudo $S_n$ excede absorção restante $S_r$ do vigente,
substituir integralmente; se menor, ignorar; sem reativação de escudos antigos.
Empate mantém vigente como proposta. Absorção pós-mitigação proposta: $D_{HP}
=\max(0,D_{final}-S_r)$ e $S_r'=\max(0,S_r-D_{final})$. Não somar capacidades.
Comparar valor restante versus original é decisão operacional ratificada (H11).
- Controle não cumulativo, sobreposição pelo maior efeito. Aprovado (H12):
prioridade de intensidade; duração desempata. Comparação lexicográfica
candidata: $(I_n,t_n)>(I_a,t_{rest})$; se maior, novo prevalece. Não somar
durações. Empate exato mantém vigente como proposta. Hierarquia de intensidades,
descarte/retomada e prevenção de bloqueio contínuo pendentes. Duração de efeito
não é duração de execução.
```

```
- Regras anteriores de escudos somáveis e consumo por ordem de expiração
descartadas.
```

```
PvP M3: com formas iguais, básicos apenas e sem interrupções, TTK contínuo=HP ×
T / [ATK × c_b × (1−r)]. Para o exemplo equilibrado aprovado como teste, 4 s no
nível 1 e 7,059 s no nível 100.000. Não garante duração real com cura, escudos,
controle ou energia. A mitigação por níveis é universal; não reintroduzir FRC.
Testar separadamente PvE e PvP, inclusive sustentação e composição livre.
```

```
### 3.2. Afinidades — matriz vigente (AF1–AF8 e correção 0.22, substitui AF9
recíproco)
```

```
Vaccine > Virus > Data > Vaccine. Mesmo tipo convencional neutro. Sem afinidades
elementais nem bônus de composição no MVP. Aplicar exclusivamente ao dano de
básicos, skills ofensivas e DoT; não alterar K_D, atributos naturais, cura,
escudo, buff/debuff, controle ou energia diretamente.
```

```
$$D_{\mathrm{final}}=D_{\mathrm{bruto}}(1-M)A(t_{atk},t_{def})$$
```

```
Aprovado para o triângulo convencional:
```

```
$$a=1{,}20,\qquad A_{\mathrm{vantagem}}=a,\quad A_{\mathrm{desvantagem}}=1/a,
\quad A_{\mathrm{neutro}}=1$$
```

```
Free: vantagem exclusivamente ofensiva $b=1{,}10$ contra tipos convencionais.
Correção expressa 0.22: $A(Free,t)=b$, $A(t,Free)=1$ para $t$ convencional;
$A(Free,Free)=1$. Substitui AF9 recíproco. Um único fator por par.
```

```
| Atacante / defensor | Vaccine | Data | Virus | Free |
| --- | --- | --- | --- | --- |
| Vaccine | 1 | 1/a | a | 1 |
| Data | a | 1 | 1/a | 1 |
| Virus | 1/a | a | 1 | 1 |
| Free | b | b | b | 1 |
```

```
Usar inverso exato 1/a, sem arredondamento interno. Não usar 1/b. Aplicar por
alvo, antes da absorção por escudo (ordem proposta). DoT usa dano bruto por tick
de 3.1.2 sem duplicar A. Duelo simétrico convencional: razão de DPS $a^2=1{,}
44$; Free versus convencional: $b=1{,}10$ (não $b^2$). TTK contínuo neutro T0:
convencional em vantagem T0/a, desvantagem aT0; Free atacando convencional T0/b,
convencional atacando Free T0. Contra mistura equiprovável dos três
convencionais, fator ofensivo médio convencional (1+a+1/a)/3=1,01111; Free=1,10
(+8,79% relativo ao índice), sem redução de dano recebido. Não representa TTK ou
farm real. Monitorar versatilidade sem alterar orçamento ou obtenção
preventivamente.
```

```
Benchmark (01/12/2026): DigiIdle.net sem multiplicadores verificáveis; Digi
World Idle 2/0,5; Evolution Idle World 1,5/0,8; AFK Arena 1,25/1; AFK Journey
1,15/0,85; Mobile Legends: Adventure 1,30/1. Fontes e ressalvas no GDD, seção
12.15. Valores de terceiros não são parâmetros do projeto.
```

```
### 3.5. Tamers e grupos iniciais (revisão 0.17; passivas individuais vigentes
em 3.19)
```

```
Confirmado: escolha inicial de um, dois ou três Digimon e Tamer associado. T1:
Tamer inicial entra em roster e pode ser trocado posteriormente. T2: benefícios
gerais, intencionalmente sinérgicos com parceiros canônicos; não exclusivos de
espécie/linha. T3: nível individual de Tamer, sem árvore de talentos no MVP. T4:
direção preliminar de benefício temporário de conta para compensar grupos
menores; acesso rápido ao segundo Digimon de qualidade baixa esperado. Quatro
duplas de trabalho vigentes (GDD 12.30); Impmon solo e auxílio por tamanho de
grupo suspensos na 0.26; demais dependem de assets.
```

```
T5–T10 aprovados: um Tamer ativo por equipe; uma passiva única por Tamer, sem
crescimento com seu nível; efeitos podem atingir atributos, outras propriedades
de combate, economia e progressão; XP somente para Tamer ativo; nível ilimitado
usado exclusivamente para demarcar progressão; obtenção por missões e progressão
```

```
da conta. T11–T14 aprovados: troca apenas fora de combate; XP das mesmas fontes
dos Digimon; marcos únicos, resgate único; apenas a passiva do ativo concede
benefícios. Opções cosméticas ou mecânicas no Cash Shop em discussão. Nenhum
coeficiente definitivo, quantidade/curva de XP ou marco concreto definido.
```

```
Modelo matemático candidato para bônus de ATK percentual fixo:
```

```
$$ATK_{ef}=ATK_{nat}(1+b_T)$$
```

```
$b_T$ é parâmetro fixo da passiva do Tamer, independente de $L_T$. Portanto
$b_T(L_T)=b_T$ para todo nível válido. A hipótese anterior de crescimento da
passiva por nível está descartada (T7). A passiva pode depender de condições de
aplicação e produzir valores absolutos diferentes conforme os atributos
efetivos; isso não é escalonamento de nível de Tamer. Um bônus de SKI pode atuar
antes da conversão de efeitos, preservando eixo único de escalonamento e tetos.
Não modificar orçamento natural, tamanho ou multiplicador de forma. Troca fora
de combate aprovada (T11); empilhamento com buffs e ordem de modificadores
externos são propostas. Não presumir que todo Tamer modifica atributos; efeitos
em ações/economia são possibilidades. Não aplicar $G(N)$ à passiva.
```

```
Progressão de Tamer: XP acumulada individual $X_T$, nível $L_T$ determinado por
limiares de XP a definir, sem teto de nível. Se Tamer não está ativo, incremento
de XP = 0 (T8). Trilha de recompensa com marcos únicos aprovada (T13); modelo de
elegibilidade: liberar marco $m$ se $L_T\ge m$ e o marco ainda não foi resgatado
por esse Tamer na conta; resgate único por Tamer/conta/marco aprovado. Exemplo
do responsável: Tai nível 1.000 → ovo A de Agumon, não valor aprovado. Fontes de
XP iguais às dos Digimon (T12); nenhuma quantidade/curva de experiência ou marco
concreto definido. Não presumir igualdade de quantidades. Recompensas
recorrentes fora do MVP. Recompensas podem alterar poder da conta indiretamente;
não alteram a potência da passiva. Não há fórmula de monetização ou vantagem
paga aprovada.
```

```
Orçamento de referência inicial (Rookie, nível 1, tamanho 100%, F=1):
200/400/600 para um/dois/três Digimon. Champion = 300 por forma. Não representam
poder efetivo. Para grupos incompletos, soma de geração de energia apenas sobre
slots vivos ocupados; regras de combate de vagas e transições devem ser
testadas. Auxílio temporário de conta recomendado como acesso acelerado a
ovos/recursos, sem alteração permanente dos atributos naturais; limite de
progresso ou primeiro recrutamento adicional, não reativável, é proposta. Não há
multiplicador, janela de tempo ou recompensa aprovados. Medir tempo até
preencher slots e eficiência do farm, evitando incentivo a atrasar recrutamento.
DigiXros/fusão fora da matemática vigente do MVP.
```

```
### 3.6. Protótipo Adventure v0.1 — parâmetros candidatos (revisão 0.17;
histórico, ver 3.8)
```

```
Ver fichas e referências no GDD 12.21. Não são constantes universais nem
aprovação de balanceamento. Nível 1, Rookie, tamanho 100%, F=1. Vetores
HP/ATK/SKI/DEF: Agumon (65,65,35,35), Gabumon (50,35,85,30). Ambos somam 200.
Básicos c_b=1; T_A=2 s, T_G=1,5 s; e_A=10, e_G=15 apenas nos combates avançados.
DPS bruto contínuo 32,5 e 23,333...; EPS durante carga 5 e 10.
```

```
Pepper Breath: dano bruto 2,5 × SKI_A = 87,5, execução 1,5 s, aplicação em 1 s.
Blue Blaster: debuff de DEF, execução 1,2 s, aplicação 0,8 s, duração fixa 6 s;
intensidade r=0,40 x/(1+x), x=(SKI_G/50)^0,20. Para SKI_G=85, r=0,2106026158.
DEF efetiva candidata sem outros modificadores = DEF × (1−r). Alvos: primeiro
inimigo vivo. Cada skill tem um efeito único; Blue Blaster não causa dano neste
protótipo.
```

```
Tai candidato: ATK_ef=1,10 × ATK_nat antes de outros modificadores (não
definidos); Matt candidato: duração efetiva do debuff fixo=1,25 × duração
base=7,5 s. Ambos efeitos fixos independentes de nível de Tamer e gerais. Matt
não altera SKI, intensidade ou DPS de farm. Eixo único de escalonamento via SKI
preservado; modificador externo de duração, interação com tetos de efeitos
```

```
variáveis ainda pendente. Alternativa +15% SKI: r=0,213387754 em SKI=97,75,
apenas +0,2785 pp sobre o caso base. Não introduzir a alternativa como segunda
passiva.
```

```
Barra hipotética de 100, primeiros básicos após intervalo completo, nenhum
morto/interrompido, acerto garantido: E(6)=90, E(7,5)=105, primeira carga em 7,5
s; execução 2,7 s; ciclo 10,2 s. Com Gabumon primeiro, debuff aplicado em 8,3 s,
dano em 9,7 s, término da sequência em 10,2 s. Expiração do debuff 14,3 s sem
modificador ou 15,8 s com Matt. Reiniciar timers ao fim. Sem predição de batalha
completa.
```

```
Exemplo alvo Virus nível 1, DEF=50, sem escudo: K_D=40, M=0,5, A=1,20 para
Agumon, dano Pepper Breath=52,5. Após debuff, DEF≈39,4699, M≈0,446998,
dano≈58,0652. Farm: DPS bruto contínuo total 55,833... sem Tamer/Matt e
61,416... com Tai, antes de DEF/afinidades. Não extrapolar para inimigos reais,
tempo de combate ou economia. Os coeficientes e tempos são candidatos; limites
da barra, timing discreto e ordem de modificadores precisam de validação.
```

```
### 3.7. Revisão Adventure — D8–D10, T15–T16 (revisão 0.18; histórico, ver 3.8)
```

```
D9 aprova dano direto de Pepper Breath e debuff de DEF de Blue Blaster. D10
aceita intervalos T_A=2 s, T_G=1,5 s e energias e_A=10, e_G=15 como base de
teste. Outros parâmetros numéricos individuais continuam candidatos. D8
questiona SKI_G=85; nenhuma redistribuição aprovada. Referência: Rookie, nível
1, tamanho 100%, F=1, sem modificadores.
```

```
Blue Blaster, parâmetros candidatos mantidos: r=0,40 x/(1+x), x=(SKI/50)^0,20.
Para q=r/0,40, com 0<q<1, a inversa é:
```

```
$$SKI=50\left(\frac{q}{1-q}\right)^5$$
```

```
q=1 não é atingido para SKI finito. Valores: q=0,75 → 12.150; 0,80 → 51.200;
0,90 → 2.952.450; 0,95 → 123.804.950; 0,99 → 475.495.024.950.
r(85)=0,2106026158; r(80)=0,2093931570; diferença=0,0012094588 (=0,12094588 pp).
r(75)=0,2081048611; r(70)=0,2067269063; r(65)=0,2052460816. Redução de SKI de 85
para 80 diminui intensidade relativa cerca de 0,574%. A proposta de vetor
Gabumon (60,45,65,30) em vez de (50,35,85,30) tem DPS bruto 30 vs 23,333...
(+28,57%) e reduz intensidade em 0,5356534 pp. Alternativa mínima (50,40,80,30)
tem DPS 26,666...; ambos candidatos. Não mudar curva geral ou atributos vigentes
sem aprovação. Ver GDD 12.22.
```

```
T15 aprovado: Tai, ATK_ef=ATK_nat×1,10 (antes de outros modificadores); Matt,
duração efetiva do debuff fixo=1,10×duração base, portanto 6,6 s para Blue
Blaster candidato. Substitui a proposta 1,25×. Com Gabumon primeiro,
t_aplicação=8,3 s, t_expiração=14,9 s com Matt (14,3 sem). T16 interpretado como
aceitar que Matt não beneficie o farm. Nenhuma mudança de SKI, intensidade de
debuff ou energia pela passiva de Matt. Ordem de modificadores e tetos de
duração variáveis em aberto. Números de dano e farm da seção histórica dependem
da distribuição final; não são simulações de batalha completas.
```

```
### 3.8. Adventure v0.2 — D11–D13 e redução de DEF horizontal (revisão 0.19;
vigente)
```

```
D11/D12: aprovados os vetores de atributos de referência (HP, ATK, SKI, DEF):
Agumon (65,65,35,35); Gabumon (60,45,65,30). D13: capacidade de energia 100
pontos para prototipação. Intervalos 2/1,5 s e energia 10/15 por ação (D10); DPS
bruto 32,5/30 com coeficientes candidatos de básico 100%; EPS de carga 5/10. No
farm, EPS=0 na prática (geração desativada). T15: Tai +10% ATK; Matt +10%
duração de debuffs; fixos, externos e independentes de nível de Tamer.
```

```
**Regra confirmada:** para qualquer skill de redução de DEF, intensidade r fixa
por habilidade, SKI altera só a duração. Para Blue Blaster, r=0,20; duração
indicada 4 s, duração natural na referência SKI=65 (D14 aprovado, 3.9). A
fórmula de intensidade variável das seções 3.6–3.7 é histórica e não deve ser
```

```
implementada. Para uma única redução sem outros modificadores:
```

```
$$DEF_{ef}=DEF_{anterior}(1-r),\quad r=0{,}20\ \text{(Blue Blaster)}$$
```

```
A regra de maior intensidade ativa na mesma propriedade/direção mantém-se.
Combinação com outros modificadores segue pendente; não confundir 20% da DEF com
20 pp de mitigação.
```

```
**Calibração aprovada em D14 (3.9):** $K_e=65$, $p_e=0{,}20$, $t_{min}=2$ s,
$t_{max}=6$ s.
```

```
$$x=(SKI_{ef}/65)^{0{,}20},\qquad t_{nat}=2+4\frac{x}{1+x}$$
```

```
$$t_{ef}=t_{nat}\,(1+b_T),\quad b_T=0{,}10\ \text{com Matt; 0 sem Matt}$$
```

```
Aplicação de Matt após curva natural é proposta operacional; limites
externos/globais não aprovados. SKI=65 → 4 s; Matt → 4,4 s. Para Rookie 100% com
SKI_ref=65, níveis 1/100/1000/10000/100000: duração natural
4,000/4,325/4,855/5,323/5,629 s; com Matt 4,400/4,757/5,340/5,855/6,192 s. Teto
natural é assintótico, 6 s; com Matt 6,6 s se não houver cap externo. Mesma
entrada SKI efetivo dá mesma duração para a mesma habilidade; intensidade fixa.
```

```
**Verificação analítica:** E(6)=90; E(7,5)=105, carga 7,5 s, execução candidata
total 2,7 s, ciclo 10,2 s, ambos vivos e sem interrupções. Com Gabumon primeiro:
t_aplicação=8,3, t_dano Agumon=9,7, t_fim=10,2, t_expiração=12,3/12,7 (sem/com
Matt), básicos seguintes em 11,7/12,2, ambos cobertos nos dois casos. Uptime
teórico 39,22/43,14%; não implica ganho discreto de dano. Com Agumon primeiro,
t_dano=8,5, t_aplicação=9,8 e t_expiração=13,8/14,2; acerto de Agumon em 14,2
depende de desempate ainda aberto. Farm bruto 62,5 DPS sem Tamer ou com Matt,
68,75 com Tai. Exemplo alvo Virus nv.1 DEF=50, Agumon nv.1 SKI=35: dano bruto
87,5 com c_s=2,5 candidato, afinidade 1,20, M=50% antes e 45% depois de DEF=40.
Dano pré-escudo 52,5 → 57,75 (+10%). Valores analíticos, não simulação real.
Tempos de aplicação/execução e coeficientes não aprovados; sprites pendentes.
```

```
### 3.9. D14 e Adventure 02 v0.1 (revisão 0.20; atualização em 3.10)
```

```
**D14 aprovado:** Blue Blaster: $r=0,20$ fixo, $K_e=65$, $p_e=0,20$, $t_{min}=2$
s, $t_{max}=6$ s, referência $t(65)=4$ s. Matt mantém multiplicador 1,10 de
duração; aplicação pós-conversão é proposta operacional, sem aprovação de teto
global. Nenhuma constante universal alterada. Ver 3.8 e GDD 12.24.
```

```
**Protótipo Adventure 02 — parâmetros candidatos (não aprovados):** vetores
HP/ATK/SKI/DEF de V-mon (55,55,50,40), Wormmon (50,40,75,35), ambos Rookie Free,
nível 1, tamanho 100%, F=1. Básicos c_b=1, intervalos 1,8/1,5 s e energias por
ação 12/14. DPS bruto contínuo 55/1,8+40/1,5=57,2222; EPS de carga
12/1,8+14/1,5=16. No farm EPS=0. V-mon skill Veemon Headbutt: $D_{bruto}=1,8
SKI_{ef}$, 90 na referência; primeiro inimigo vivo; execução 1,4 s, aplicação
0,9 s. Wormmon Sticky Net adaptada: escudo $S=0,6 SKI_{ef}$, 45 na referência,
duração fixa 5 s, execução 1,2 s, aplicação 0,7 s; primeiro aliado vivo,
incluindo executor (seletor candidato). Escudo não recebe multiplicador de
afinidade; comparação por absorção restante, conforme H11; ordem
pós-mitigação/afinidade candidata. Sem dano adicional pela skill de escudo.
```

```
Davis: multiplicador candidato $m_D=1,05$ sobre dano de básicos, skills diretas
e DoT, não sobre cura/escudos e não sobre atributos naturais. $D_{pre-escudo}
=D_{bruto}(1-M)A m_D$. Ken: $e_{ef}=1,10e$ para ações básicas nos combates com
energia, 13,2 e 15,4 por ação na referência; precisão em décimos proposta. Sem
efeito no farm. Passivas fixas por Tamer ativo, sem dependência do nível.
Nenhuma passiva aprovada nesta rodada.
```

```
Cálculo discreto candidato: $E(t)=12\lfloor t/1,8\rfloor+14\lfloor t/1,5\rfloor$
durante carga, primeiro básico após intervalo completo. Sem Ken, E(6)=92,
E(7,2)=104 → carga 7,2 s. Com Ken, E(5,4)=85,8, E(6)=101,2 → carga 6 s. Execução
total 2,6 s, ciclos 9,8 e 8,6 s, frequência relativa 9,8/8,6=1,139535. EPS médio
```

```
durante carga 16/17,6; não equivale a frequência real de skills. Hipóteses:
ambos vivos, sem interrupções, descarte de excedente apenas para este cálculo,
reinício dos timers. Empates e excedente operacionais seguem pendentes.
```

```
DPS bruto contínuo 57,2222 e 60,0833 com Davis; contra tipos convencionais, após
afinidade e antes de DEF, 62,9444 e 66,0917. Contra Free, 57,2222 e 60,0833.
Adventure sem Tamer contra Vaccine/Data/Virus/Free: 68,5 / 57,0833 / 64 /
56,8182; Tai: 75,35 / 62,7917 / 70,4 / 62,5. Valores isolados, sem skills e sem
simulação de batalhas. A referência para escudo e dano considera SKI natural sem
modificadores. Ver GDD 12.24 para os alinhamentos pendentes D15–D17 e T17.
```

```
### 3.10. D15/D17, Sticky Net (lentidão candidata) e comparação de Davis —
revisão 0.21 (histórico: substituições em 3.11)
```

```
D15/D17 aprovados: Rookie V-mon (55,55,50,40), Wormmon (50,40,75,35), intervalos
1,8/1,5 s, energia por básico 12/14. C_b=1 e Veemon Headbutt 1,8 SKI seguem
candidatos. D16: explorar redução da velocidade dos inimigos, substituindo
proposta de escudo de 3.9; T17 em avaliação (Davis e Ken não ratificados). Ver
GDD 12.25.
```

```
**Afinidade por par:** $DPS_{equipe} = \sum_i (ATK_i c_{b,i}/T_i) A(i,alvo)$
antes de DEF e sem skills. Adventure vs Data: $32,5/1,2+30=57,083333$; vs Free:
$62,5/1,1=56,818182$. Diferença relativa 0,4667%, sem alteração de AF9.
```

```
**Lentidão candidata:** $r=0,20$ fixo, $0\le r<1$. Multiplica frequência de
básicos por $1-r$, não introduz SPD, e não altera energia por básico ou tempo de
execução de skill.
```

```
$$T_{ef}=\frac{T_{base}}{1-r},\qquad DPS_{bas,ef}=DPS_{bas,base}(1-r),\qquad
EPS_{carga,ef}=EPS_{carga,base}(1-r)$$
```

```
DPS/EPS são médias durante básicos sob efeito constante, não dano/energia
discretos da janela. Sticky Net: todos os inimigos vivos, debuff de velocidade
sem dano, duração natural candidata $x=(SKI_{ef}/75)^{0,20}$,
$t_{nat}=2+4x/(1+x)$ s. Referência 4 s; mínimo 2 s e assíntota 6 s. Matt, se
ativo: $t_{ef}=1,10t_{nat}$ como candidato operacional. Maior lentidão ativa na
mesma propriedade, não cumulativa; coexistência com redução DEF e controle
incapacitante. Execução 1,2 s, aplicação 0,7 s candidatos.
```

```
**Relógio candidato:** progresso normalizado $q\in[0,1]$, $dq/dt=(1-r)/T_{base}$
durante básicos habilitados; ataque em q=1 segundo resolução de eventos ainda
pendente. Ao aplicar/remover modificador, preservar q e alterar apenas taxa.
Restante se r constante: $(1-q)T_{base}/(1-r)$. Ex.: T=2 s, q=0,5, r=0,2 → 1,25
s. Pausa e reset após sequência própria conforme regra confirmada. Expiração em
tempo real. Não definir combinações de modificadores, simultaneidade ou
imunidades por inferência.
```

```
**Teste Davis/Tai:** se B e S são dano efetivo de básicos e skills/DoTs em
janela idêntica e agenda invariável:
```

```
$$D_{Tai}=1,10B+S,\quad D_{Davis}=1,05(B+S)$$
```

```
$$D_{Davis}>D_{Tai}\iff S>B$$
```

```
Para fração skill $q_s=S/(B+S)$, ganho Tai $0,10(1-q_s)$, Davis 0,05. No farm
bruto sem DEF/afinidade: Tai 68,75; Davis 65,625; Matt/Ken/sem Tamer 62,5. Em
alvo Free nv.1 DEF50, Gabumon slot1, Agumon slot2, ciclo repetido 10,2 s sem
mortes/interrupções: 3 básicos A+5 G, dano bruto B=420, 110 dos quais sob DEF
reduzida de 50 para 40; mitigação 0,50/0,45.
```

```
$B=(420\times0,50+110\times0,05)/1,10=195,90909$, $S=87,5\times0,55/1,10=43,75$.
Sem Tamer/Matt/Ken 23,49599 DPS; Tai 25,41667; Davis 24,67079. Ken E(6)=99 e
E(7,5)=115,5, não antecipa carga nesse teste. Matt 4,4 vs 4 s não inclui básico
adicional. Skill share 18,2551%, Tai +8,1745%, Davis +5%. Tai ~3,0233% acima de
Davis. Primeiro ciclo sem debuff residual usa B=420×0,50/1,10. Não é simulação
```

```
completa nem conclusão geral sobre BIS. Monitorar Davis em todos os grupos,
incluindo DPS por fonte, TTK, frequência de skills, sobrevivência e economia;
ver GDD 12.25. Sem alterar constantes universais ou aprovar passivas candidatas.
```

```
### 3.11. Revisão 0.22 — Free unilateral, D18–D20, T18 e Tamers candidato
```

```
Matriz vigente em 3.2 substitui qualquer penalidade 1/1,10 contra Free
registrada nas seções históricas. Adventure vs Free: 62,5 DPS básicos pré-DEF
(68,75 Tai); Adventure 02 vs Free: 57,2222. D18/D19 ratificam Sticky Net e
relógio normalizado de 3.10: $r=0,20$, $T_{ef}=T_{base}/(1-r)$,
$dq/dt=(1-r)/T_{base}$, preservando q quando modificador muda. Curva
$t=2+4x/(1+x)$, $x=(SKI_{ef}/75)^{0,20}$, 4 s referência, debuff em área, sem
dano. D20 ratifica dano bruto Veemon Headbutt $1,80 SKI_{ef}$. T18 aprova
experimentalmente Davis +5% dano geral e Ken +10% energia por básico. Tempos de
animação e demais parâmetros operacionais pendentes conforme GDD.
```

```
Tamers candidato: Guilmon vetor HP/ATK/SKI/DEF=(55,85,30,30),
Terriermon=(55,40,55,50), ambos Rookie nível 1/100%, coeficiente básico 1,
intervalos 2/1,2 s e energia 8/12. Guilmon Fire Ball: $D=2 SKI_{ef}$ bruto,
execução 1,3 s, aplicação 0,9 s. Terriermon Terrier Tornado: controle
incapacitante de intensidade fixa, $t=0,5+2x/(1+x)$ s, $x=(SKI_{ef}/55)^{0,20}$,
referência 1,5 s, assíntota 2,5 s; execução 1,2 s, aplicação 0,7 s. Ambos
primeiro inimigo vivo. Controle pausa relógio de básicos e impede início de
skill como proposta; skill já iniciada, imunidade e desempates ainda abertos.
Takato candidato frequência básica ×1,10, $T_{ef}=T/1,10$, Henry candidato
duração de controle ×1,10, não lentidão (debuff). Ordem/composição de
modificadores em aberto.
```

```
Auditoria com alvo Free nv.1 DEF50, sem ações inimigas, ambos vivos, agenda
discreta, excedente descartado para teste, c_b=1. Adventure: B=215,5
S=48,125/ciclo 10,2 s. Adventure 02: B=190 S=45/ciclo 9,8 s, Ken B=162,5
S=45/ciclo 8,6 s. Tamers candidato: B=290 S=30/ciclo 10,5 s, Ken B=247,5
S=30/ciclo 9,7 s, Takato B=290 S=30/ciclo 8/1,10+2,5 s. DPS por cenário
(base/Tai/Davis/Ken): Adventure 25,8456/27,9583/27,1379/25,8456; Adventure 02
23,9796/25,9184/25,1786/24,1279; Tamers 30,4762/33,2381/32/28,6082, Takato
32,7442. Matt não altera DPS nesses cenários; Henry não altera DPS sem ação
inimiga. Ken pode reduzir DPS em equipe que prioriza básicos, apesar de aumentar
frequência de skills. Comparar sobrevivência e utilidade separadamente, sem
conclusão de BIS universal. Ver GDD 12.26.
```

```
### 3.12. Revisão 0.23 — Temporizadores, Berserk e sensibilidade do controle
(histórico; ver 3.13)
```

```
**Teste controlado de temporizadores (não é decisão):** A = reset vigente após
sequência; B = pausa e retomada de q, sem avanço durante toda sequência; energia
consumida, excedente descartado apenas para teste. 10.000 sequências completas
por cenário, resolução conjunta de básicos simultâneos, primeiro básico após
intervalo completo, expiração exclusiva (t < fim), sem ataques inimigos, morte,
troca de alvo ou arredondamento de dano. Alvo Free nv.1 DEF50, HP ilimitado para
teste; Digimon Rookie nv.1 tamanho 100%. Ordem Gabu→Agu, V-mon→Wormmon,
Guilmon→Terriermon. Fire Ball rejeitado mantido exclusivamente como
contrafactual para isolar temporizadores. Tempos candidatos 2,7/2,6/2,5 s,
c_b=1; 6 Tamers e referência sem Tamer. DPS efetivo pré-escudo:
```

```
| Tamer | Adventure A/B | Adventure 02 A/B | Tamers A/B |
```

```
|---|---:|---:|---:|
```

```
| Sem Tamer | 25.8455 / 28.1183 | 23.9796 / 25.4679 | 30.4762 / 31.4375 |
```

```
| Tai | 27.9583 / 30.4340 | 25.9184 / 27.5334 | 33.2381 / 34.2812 |
```

```
| Matt | 25.8455 / 28.1183 | 23.9796 / 25.4679 | 30.4762 / 31.4375 |
```

```
| Davis | 27.1378 / 29.5242 | 25.1786 / 26.7413 | 32.0000 / 33.0094 |
```

```
| Ken | 25.8455 / 28.1183 | 24.1279 / 25.1937 | 28.6082 / 30.9920 |
```

```
| Takato | 27.6969 / 30.0925 | 25.6958 / 27.2568 | 32.7442 / 33.7378 |
```

```
| Henry | 25.8455 / 28.1183 | 23.9796 / 25.4679 | 30.4762 / 31.4375 |
```

```
Frequências sem Tamer A/B: Adventure 5,882/6,186; Adventure 02 6,122/6,417;
Tamers 5,714/6,000 seq/min. Ken A/B: 5,882/6,186; 6,977/6,977; 6,186/6,412. Ken
em Tamers vs sem Tamer: -6,13% A; -1,42% B. B melhora DPS das 21 combinações
neste teste; Tai supera Davis nos três grupos em ambos os modelos. A utilidade
defensiva e efeitos sobre TTK real não foram medidos. Recomenda-se B, sem
substituir regra confirmada até aprovação. Código reproduzível:
Simulador_Temporizadores_rev_0.23.py. Não é simulador completo de batalha.
```

```
**D21/D22 aprovados:** Guilmon (55,85,30,30), Terriermon (55,40,55,50);
HP/ATK/SKI/DEF, Rookie 100% nv.1. Intervalos 2/1,2 s; energia 8/12. **D23
rejeitado:** Fire Ball não é a skill vigente. Candidato Berserk/Digital Hazard:
postura própria ativada na sequência (não passiva permanente), conversão
temporária de 50% DEF natural disponível para ATK, antes de multiplicadores
externos, sem ganho total de pontos; SKI escala somente duração; t=2+8x/(1+x),
x=(SKIef/30)^0,5, referência 6 s, assíntota 10 s, mínimo 2 s. Referência 85→100
ATK e 30→15 DEF; sem dano imediato; não acumula, nova aplicação renova, sem
converter novamente DEF já reduzida; execução/aplicação 1,3/0,9 s candidatas.
Fonte oficial https://digimon.net/reference_en/detail.php?directory_name=guilmon
descreve ferocidade, potencial de luta, Digital Hazard e Rock Breaker (golpe de
garras); conversão de atributos não é técnica oficial, nome Digital
Hazard/Berserk é adaptação. https://digimon.net/reference_en/detail.php?
directory_name=growmon reforça ferocidade evolutiva. Modelo de conversão precisa
detalhar interação com outros modificadores/DEF reduzida e snapshot antes de
implementação. Caso teste Berserk 6 s, conversão 15 pontos fixa neste cenário,
DPS A/B sem Tamer 29,0475/29,9373; Tai 31,9522/32,9311; Davis 30,4998/31,4342;
Ken 27,0617/29,3888; Takato 31,2091/32,3291; Matt/Henry igual ao sem Tamer. Não
mede penalidade defensiva.
```

```
**D24 em revisão:** Terrier Tornado t=0,5+2x/(1+x), x=(SKIef/55)^p. Com p=0,20,
SKI 10/55/100 dá 1,3312/1,5/1,5597 s, diferença 0,2286 s. p=0,50 dá
1,0979/1,5/1,6484, diferença 0,5505 s; p=0,75 dá 0,9356/1,5/1,7205, diferença
0,7849 s; p=1 dá 0,8077/1,5/1,7903, diferença 0,9826 s. Recomenda-se p=0,50 como
candidato intermediário, preservar 0,5/1,5/2,5 s e K=55; maior p acelera
saturação no endgame; não alterar curva universal ou demais skills.
Atordoamento, pausa e retomada do alvo e interrupção de skill ainda sujeitos a
validação específica. T19: Takato +10% frequência de básicos aprovado
experimentalmente (Tbase/1,10); Henry +10% duração controle permanece não
aprovado, mecanicamente mesma estrutura de Matt (debuffs). Alternativa Henry:
-10% dano de básicos inimigos recebido pela equipe, multiplicador após
DEF/afinidade, antes de escudo (candidato); sinergia com suporte defensivo, atua
no farm; comparar com futuros Tamers. Nenhuma decisão de mudança de timer,
Berserk, curva de controle ou Henry aprovada nesta rodada. Monitorar Davis, Tai,
Takato, Ken e utilidade defensiva em futuras fichas.
```

```
### 3.13. Revisão 0.24 — Regras vigentes e benchmark
```

```
**Decisões da revisão 0.24 (vigentes):** C13 substitui Digi-C8: todos os básicos
da equipe pausam durante sua sequência de skills e retomam o progresso
normalizado q preservado; não acumulam progresso durante a pausa. Efeitos
temporários expiram em tempo real. D25 ratifica Digital Hazard (skill de buff
próprio, não passiva permanente): conversão de 50% da DEF natural em ATK,
duração natural t=2+8x/(1+x), x=(SKIef/30)^0,50; referência 6 s e assíntota 10
s. Referência ATK85/DEF30 → ATK100/DEF15. Sem dano direto. Conversão antes de
Tai no teste; interação com debuffs e demais modificadores ainda pendente. Fire
Ball rejeitada, apenas histórica. D26 ratifica p=0,50 para Terrier Tornado; D27
aprova interrupção de básicos e skills e referência de 1 s em SKI55. Proposta de
calibração: t=2x/(1+x), x=(SKIef/55)^0,50, mínimo matemático 0, assíntota
natural 2 s, preserva diferença de 0,5505 s entre 10 e 100 SKI. Limites da curva
revisada não foram explicitamente ratificados. Dano/efeito ainda não aplicado é
cancelado na interrupção; não reverter efeitos já aplicados (proposta
operacional). Progresso de básico ainda não iniciado, reset de básico cancelado,
destino dos próximos slots em sequência interrompida, energia e desempates
continuam por definir. T20 aprova Henry: multiplicador 0,90 no dano recebido
pela equipe de básicos inimigos, após DEF/afinidade e antes do escudo (ordem
```

```
operacional proposta); não reduz dano direto de skills ou DoT. Substitui o
candidato de duração de controle. Passiva fixa e geral. Takato permanece +10%
frequência de básicos.
```

```
**Protocolo de balanceamento aprovado:** manter comparações transversais de
todos os Tamers e grupos iniciais a cada ficha; adiar ajuste global de números
até completar todos os grupos de trabalho. Avaliar DPS por fonte, frequência de
skills, sobrevivência, cura efetiva, absorção, ações interrompidas, TTK, farm e
consumo de poções; incluir níveis/tamanhos/afinidades, ordens de slots e equipes
completas. Não confundir DPS isolado com BIS universal. Tai, Takato, Davis e Ken
continuam em monitoramento, assim como todos os demais.
```

```
**Relógio:** dq/dt=0 durante sequência própria; ao término, q_pos=q_pre para
ataques ainda não executados. Se a fase começa com q_i preservado, número
potencial de básicos até t de tempo ativo é floor(q_i+t/T_i), sem outros
efeitos, e energia potencial é a soma ponderada pelos e_i. Usar relógio real
para expiração de efeitos.
```

```
**Esperança e Luz — proposta inicial (não aprovada):** Patamon healer e Salamon
tanque de escudo. Referência Rookie, nível 1, tamanho 100%, orçamento 200.
Patamon Data, Salamon Vaccine, confirmados pelo Reference Book:
https://digimon.net/reference_en/detail.php?directory_name=patamon e
https://digimon.net/reference_en/detail.php?directory_name=plotmon. Patamon
possui Air Shot/Wing Slap e poder oculto; Salamon possui Puppy Howl paralisante
e natureza sagrada. As skills de cura/proteção abaixo são adaptações temáticas,
não técnicas oficiais com esses efeitos.
```

```
| Campo | Patamon | Salamon |
```

```
| --- | --- | --- |
```

```
| HP / ATK / SKI / DEF | 50 / 35 / 80 / 35 | 65 / 40 / 50 / 45 |
```

```
| Intervalo / energia | 1,4 s / 16 | 1,8 s / 12 |
```

```
| Básico | 100% ATK, primeiro inimigo vivo | 100% ATK, primeiro inimigo vivo |
| Skill candidata | Hidden Power | Sacred Protection |
```

```
| Efeito | Cura instantânea 60% SKI = 48 | Escudo 70% SKI = 35, 5 s fixos |
| Alvo | Aliado vivo de menor % HP, inclui executor | Primeiro aliado vivo,
inclui executor |
```

```
| Execução / aplicação | 1,3 / 0,9 s | 1,2 / 0,7 s |
```

```
| DPS bruto / EPS | 25 / 11,4286 | 22,2222 / 6,6667 |
```

```
Cura limitada ao HP faltante, sem ressuscitar; escudo não cumulativo, compara
absorção restante e descarta menor. Absorção após DEF/afinidade e modificadores
de dano é proposta operacional. T.K. +10% cura aplicada pela equipe (48→52,8);
Kari +10% capacidade de absorção de escudos aplicados pela equipe (35→38,5);
ambos candidatos fixos, sem efeito no farm básico. Patamon/Salamon terá menor
DPS e maior sustentação potencial, não concluir viabilidade sem simulação de
inimigos.
```

```
**Benchmark reproduzível atualizado:** `Simulador_Tamers_rev_0.24.py`, 10.000
sequências por combinação, temporizadores preservados, alvo Free nv1 DEF50 sem
ações e HP ilimitado, todos Rookie nv1 tamanho100%, primeiro básico após
intervalo completo, eventos simultâneos em lote, excedente de energia descartado
para teste, expiração exclusiva; ordem Gabumon/Agumon, V-mon/Wormmon,
Guilmon/Terriermon, Salamon/Patamon. Coeficientes e tempos candidatos permanecem
como nas fichas. Sem dano inimigo, não avalia interrupção, cura efetiva, escudo
absorvido, morte ou TTK. DPS efetivo:
```

```
| Tamer | Adventure | Adventure 02 | Tamers (Berserk) | Esperança e Luz |
| --- | ---: | ---: | ---: | ---: |
```

```
| Sem Tamer | 28.1183 | 25.4679 | 29.9373 | 16.3237 |
```

```
| Tai | 30.4340 | 27.5334 | 32.9311 | 17.9561 |
```

```
| Matt | 28.1183 | 25.4679 | 29.9373 | 16.3237 |
```

```
| Davis | 29.5242 | 26.7413 | 31.4342 | 17.1399 |
```

```
| Ken | 28.1183 | 25.1937 | 29.3888 | 16.3237 |
```

```
| Takato | 30.0925 | 27.2568 | 32.3291 | 17.4185 |
```

```
| Henry | 28.1183 | 25.4679 | 29.9373 | 16.3237 |
| T.K. | 28.1183 | 25.4679 | 29.9373 | 16.3237 |
| Kari | 28.1183 | 25.4679 | 29.9373 | 16.3237 |
```

```
Farm bruto contra Free, sem Tamer: 62,5 / 57,2222 / 75,8333 / 47,2222; Tai e
Takato +10% DPS contínuo, Davis +5%, outros neutros. Esperança e Luz: 7,4074
seq/min sem Tamer e com Ken, 7,9042 Takato; cura potencial/min 355,5556 base,
391,1111 T.K., 379,4012 Takato; escudo potencial/min 259,2593 base, 285,1852
Kari, 276,6467 Takato. Não são cura/absorção efetivas. Henry reduz básicos
recebidos e não altera DPS no alvo inerte. O código 0.23 foi executado e seus
resultados reproduzidos; as tabelas históricas com Fire Ball não são mais o
benchmark vigente de Tamers. A disponibilidade de sprites segue pendente.
```

```
### 3.14. Revisão 0.25 — Aprovações, bosses e benchmark DoT
```

```
**Nota 0.26:** D28–D32/T21 vigentes; regras de bosses substituídas por 3.15;
Impmon solo, Ai/Mako e parâmetros individuais de DoT abaixo são históricos, não
aprovados.
```

```
**Aprovações:** D28 ratifica Terrier Tornado t=2x/(1+x), x=(SKIef/55)^0,50,
referência 1 s, mínimo matemático 0 e assíntota 2 s. D29: atordoamento
interrompe básicos e skills; progresso acumulado do temporizador básico é
preservado e retomado após o efeito, assim como em outras pausas. Dano ainda não
aplicado é cancelado (regra operacional proposta); momento de reinício de
animação, ação já pronta, energia e sequência interrompida continuam pendentes.
D30–D32 aceitos provisoriamente: Patamon (50,35,80,35), Salamon (65,40,50,45),
intervalos 1,4/1,8, energia 16/12; cura 60% SKI e escudo 70% SKI por 5 s. T21:
T.K. +10% cura, Kari +10% absorção de escudos, experimentais. Sem ajustes de
números até análise global.
```

```
**Bosses intermitentes confirmados no farm:** encontros aleatórios, com drops
adicionais de itens. Farm comum continua somente básicos, sem energia. Proposta:
boss usa combate avançado completo com barra inicialmente vazia, retorno ao farm
ao terminar; gatilho aleatório por tempo ativo de farm, não por abate, para
evitar benefício duplo às equipes rápidas. Não aprovados ainda: gatilho exato,
frequência, participação automática, efeitos/HP entre encontros, poções,
derrota, recompensa, offline e stats dos bosses. Medir itens/hora, vitórias,
TTK, sobrevivência e custos de poções. Esperança e Luz tem DPS bruto 47,2222
versus Tamers 75,8333 (37,73% inferior); precisa compensar no combate avançado
e/ou nas evoluções Champion/Ultimate. Não assumir que cura/escudo já garantem
essa compensação.
```

```
**Impmon — proposta de inicial solo:** Rookie Virus, DPS DoT, atributos
HP/ATK/SKI/DEF 55/50/65/30 = 200; básico 100% ATK, intervalo 1,5 s, energia 20,
DPS bruto 33,3333, EPS 13,3333. Night of Fire (nome e chamas negras confirmados
em https://digimon.net/reference_en/detail.php?directory_name=impmon),
queimadura cumulativa é adaptação. Primeiro inimigo vivo; intensidade fixa 2% HP
máximo por tick, DEF e afinidade aplicáveis; tick 1 s, duração t=2+8x/(1+x),
x=(SKIef/65)^0,50, referência 6 s, limite 10 s, mínimo 2 s; execução 1,2 s,
aplicação 0,8 s. Sem dano inicial; primeiro tick após 1 s, incluir tick exato de
expiração (candidatos), instâncias independentes, sem cap no benchmark apenas,
cap e persistência após derrota pendentes. Ai: +10% XP de Digimon da equipe
(candidato econômico); Mako: +10% dano de DoT (candidato, após DEF/afinidade);
substituem ideias anteriores em discussão. Matt não afeta DoT neste teste
(categoria separada). Não alterar regra de qualidade/tamanho nem compensação
temporária de conta; detalhes de aquisição de segundo parceiro pendentes.
```

```
**Benchmark 0.25**: código Simulador_Tamers_rev_0.25.py, 10.000 sequências,
mesmas condições do 0.24 para quatro duplas (alvo Free nv1 DEF50 inerte sem
morte); Impmon com HP máximo de referência 500 e 2000, mantido vivo
artificialmente, nível 1/tamanho100%, efeitos por tempo real, tick final
inclusive; sem compensação solo. Não representa TTK nem sobrevivência. Os
resultados anteriores foram reproduzidos, não recalibrados. No solo, 5 básicos
por carga (inclusive Ken), 7,5 s carga + 1,2 s skill, 6,89655 seq/min; Takato
```

```
acelera ciclo, Tai multiplica básicos, Davis todo dano, Mako só DoT. Para alvo
HP H, sem Tamer, em regime permanente B=125 e S=0,06H por ciclo; Tai e Mako
empatam com Davis quando H=2083,33 (mesma frequência). Acima, Mako supera Davis
e Davis supera Tai; Takato também monitorado. Não introduzir cap universal antes
dos testes, mas avaliar risco de DoT desproporcional contra bosses de HP muito
alto, níveis diferentes e múltiplas aplicações.
```

```
| Tamer | Adventure | Adventure 02 | Tamers | Esperança e Luz | Impmon HP500 |
Impmon HP2000 |
```

```
|---|---:|---:|---:|---:|---:|---:|
| Sem Tamer | 28.1183 | 25.4679 | 29.9373 | 16.3237 | 17.8157 | 28.1595 |
| Tai | 30.4340 | 27.5334 | 32.9311 | 17.9561 | 19.2525 | 29.5963 |
| Matt | 28.1183 | 25.4679 | 29.9373 | 16.3237 | 17.8157 | 28.1595 |
| Davis | 29.5242 | 26.7413 | 31.4342 | 17.1399 | 18.7065 | 29.5675 |
| Ken | 28.1183 | 25.1937 | 29.3888 | 16.3237 | 17.8157 | 28.1595 |
| Takato | 30.0925 | 27.2568 | 32.3291 | 17.4185 | 19.3307 | 30.5541 |
| Henry | 28.1183 | 25.4679 | 29.9373 | 16.3237 | 17.8157 | 28.1595 |
| T.K. | 28.1183 | 25.4679 | 29.9373 | 16.3237 | 17.8157 | 28.1595 |
| Kari | 28.1183 | 25.4679 | 29.9373 | 16.3237 | 17.8157 | 28.1595 |
| Ai | 28.1183 | 25.4679 | 29.9373 | 16.3237 | 17.8157 | 28.1595 |
| Mako | 28.1183 | 25.4679 | 29.9373 | 16.3237 | 18.1605 | 29.5387 |
```

```
### 3.15. Revisão 0.26 — Bosses, escopo vigente e plano de avaliação
```

```
B1–B3 aprovados: boss intermitente com energia/skills (barra inicia vazia),
aparecimento aleatório pelo tempo de farm, derrota somente por desistência ou
equipe inteira desmaiada e retorno à área inicial. Sem timeout de derrota.
Frequência/distribuição, retorno após vitória, duração de transição,
HP/efeitos/poções/offline e recompensas específicas em aberto. Farm comum sem
energia/skills. Nenhuma constante universal alterada.
```

```
D33–D36/T22: proposta de Impmon solo retirada por ora; Ai/Mako fora do roster
inicial de trabalho. Não aprovar seus coeficientes individuais por inferência.
DoT H9 permanece aprovado, inclusive mitigação e afinidade; regras de
ticks/stack cap e persistência pendentes. Auxílio temporário para grupos menores
suspenso, não revoga arquitetura geral. Oito Rookie e oito Tamers em quatro
duplas. Orçamento natural de referência por dupla = 400 (nível 1, tamanho 100%).
```

```
Benchmark unilateral de 0.25 reexecutado em 0.26 com resultados reproduzidos,
selecionar quatro duplas × oito Tamers + controles, excluindo solo e Ai/Mako.
Código histórico `Simulador_Tamers_rev_0.25.py` permanece intacto; alvo Free,
DEF 50, nível 1, inerte, sem derrotas; 10.000 sequências. Não usar DPS
unilateral para declarar BIS universal. Próximo benchmark bilateral deve usar os
mesmos parâmetros iniciais e variar ordem de slots, afinidade, dano/skills
inimigos e fases do combate. Medir retorno por tempo total (farm comum + boss +
transição + recuperação, se aplicável), vitórias, TTK, HP restante, cura
efetiva, absorção efetiva, ações canceladas, poções. Se usar limite de execução
do simulador, resultado censurado/impasse não equivale a derrota no jogo. Não
fixar taxa de encontros, recompensa ou curva econômica ainda. Esperança e Luz
continua provisória, com farm 37,73% inferior a Tamers no cenário bruto; validar
compensação por boss/evolução. Manter passivas e fichas atuais até avaliação
global.
```

```
### 3.16. Revisão 0.27 — motor bilateral e indicadores experimentais
```

```
Sem alteração em parâmetros universais ou fichas. Ver GDD 12.31 e
`Simulador_Bilateral_rev_0.27.py` para fixtures, desempates, validação, 2.592
batalhas e 288 sessões. Para cada unidade viva fora da sequência própria e do
atordoamento, $dq/dt=(1+0,10 I_{Takato})(1-0,20 I_{StickyNet})/T_{base}$;
durante pausas, $dq/dt=0$. q=1 produz impacto básico e reinicia q; pausa e
retomada preservam q. Preparação nos últimos 20% de q é proxy de interrupção de
animação, não regra de jogo. Excedente de energia descartado; simultaneidade e
efeitos no instante de expiração conforme convenções provisórias do GDD. Bosses
```

```
independentes com barra de 100. Cura limitada ao HP ausente, escudo absorve pós-
mitigação/afinidade/Henry, HP e escudo removidos sem overkill. DPS de batalha =
dano efetivamente aplicado a HP/escudo dividido pela duração. TTK médio apenas
nas vitórias; TTS médio nas derrotas. Limite de 180s censura, não derrota. Taxas
de vitória refletem proporção da grade de teste, não probabilidade de produção.
```

```
Modelo econômico experimental: $RPH=3600(C+r_B W_B-c_P P)/H$, H=1800s, C=abates
comuns, W_B=bosses vencidos, P=poções. Parâmetros fictícios $r_B=20$,
$c_P=0,25$. Encontro exponencial médio 90s de combate comum, diferido à
fronteira; pausa fora de combate 1s, retorno/recuperação 15s. Poções recuperam
25% HP máximo se vivo e <=50% (uma por luta). Hipóteses não aprovadas.
Reprecificação sem alterar comportamento: para Salamon frente vs Terriermon
frente, ambos sem Tamer, valores médios por hora sem recompensas de boss 720,375
e 825, respectivamente, vitórias boss/h 20 e 12,5; equilíbrio $r_B=(825-
720,375)/(20-12,5)=13,95$. Não fixar economia com este resultado; variar
parâmetros e sementes.
```

```
### 3.17. Revisão 0.28 — concorrência de básicos, interrupção e continuidade do
farm
```

```
C14: congelar conjunto de executores elegíveis de ambos os lados no instante t
antes de impactos básicos. Um executor pronto não perde esse impacto por morte
causada por básico adversário simultâneo. Dentro de cada lado, ordenar ataques
concorrentes e recalcular alvo vivo após cada impacto. Chave candidata de teste:
$(-f_{ef},slot)$, com $f_{ef}=dq/dt$ quando apto a agir. Se todos os alvos
morrerem, não aplicar ataques restantes (energia dessa situação pendente).
Desempates entre tipos de evento e adjudicação de morte mútua em PvP pendentes;
derrota PvE se toda equipe do jogador desmaia. C15: se skill é interrompida,
cancelar efeito pendente, preservar $t_{fim}=t_{início}+T_{exec}$, sem antecipar
o próximo slot. Stun em área não cancela automaticamente fila de skills; somente
o executor atualmente em animação pode ter a skill interrompida. Se outro slot
ainda estiver sob stun ao iniciar sua vez, regra pendente (protótipo pula). D29:
preservar q de básicos. Terrier Tornado permanece alvo primeiro inimigo vivo;
$T=2x/(1+x)$, $x=(SKI_{ef}/55)^{0,50}$, referência 1 s. B4: vitória em boss
retoma farm anterior; B5: desmaiados indisponíveis até área inicial ou recurso
de ressurreição. Sem fórmula nova de recuperação/ressurreição.
```

```
`Simulador_Bilateral_rev_0.28.py` reexecutado com os mesmos parâmetros/fixtures
da 0.27: 2.592 batalhas, 288 sessões, nenhuma mudança de desfecho, DPS ou
duração material (tolerância 1e-6), economia idêntica. Testes específicos de
simultaneidade oposta, redirecionamento para alvo vivo, e reserva temporal de
skill interrompida aprovados. As convenções de implementação e limitações
restantes constam no GDD 12.32. Nenhuma constante ou coeficiente alterado.
```

```
### 3.18. Revisão 0.30 — Histórico de passivas e T23 em teste (substituído por
3.19 quando divergente)
```

```
Substitui modificadores históricos de Matt, Ken, T.K. e Kari nas seções
anteriores; ver GDD 12.34. Tai (+10% ATK), Davis (+5% dano geral) e Henry (−10%
dano básico recebido) mantidos provisoriamente. Takato permanece +10% frequência
de básicos sem redução de energia até decisão explícita de T23.
```

```
- Matt: $D_{ef}=1,20D$ se alvo sob ao menos um debuff de propriedade (DEF ou
lentidão nos protótipos); caso contrário $D_{ef}=D$. Aplicar antes do escudo,
não multiplicar por quantidade de debuffs, não qualificar somente por stun.
Duração de debuffs não recebe mais bônus. Avaliar DoT posteriormente.
```

```
- Ken: $T_{exec,ef}=0,80T_{exec}$ e $t_{app,ef}=0,80t_{app}$ (deslocamento
relativo ao início). Efeito permanece com duração natural; C15 preserva a janela
efetiva reservada mesmo após interrupção. Sem bônus de energia.
```

```
- T.K.: $H_{ef}=\min(HP_{max}-HP_{atual},1,20H_{bruta})$ para cura de skills e
poções em alvo vivo da equipe. Poção hipotética 25% passa a 30% HP máximo. Não
ressuscita. Cura Patamon 48→57,6 na referência.
```

```
- Kari: $S_{bruta,ef}=1,20S_{bruta}$ antes da comparação com absorção restante
do escudo existente; não altera duração/empilhamento. Salamon 35→42 na
```

# `referência.` 

```
Variante T23 (não aprovada): $f_{ef}=f_{base}(1+b)$ e $E_{ef}=E_{base}/(1+b)$,
logo $EPS_{carga}=f_{base}E_{base}$ sem outros modificadores. Valores $b=0,05$ e
$0,10$; multiplicadores energia 0,95238095 e 0,90909091. Não arredondar por
ação; precisão fracionária é convenção experimental. Subtrair literalmente b de
energia produziria $EPS=(1-b^2)EPS_{base}$ (0,9975 e 0,99), não neutralidade
exata. Limite 100, descarte de excedente e fase de skills congelando básicos
fazem a frequência real de sequências depender de eventos discretos; EPS
constante em carga não garante igual número de skills no combate completo. Farm
continua sem geração de energia, portanto compensação não altera uma batalha
comum isolada.
```

```
Bateria 0.30: intervalo comum 2/1,8s, bosses inalterados, controles e 4
variantes Takato; 1152 batalhas distintas de boss + 384 sessões; validação
passivas aprovadas +768 batalhas e 256 sessões. RPH controle 967,53/878,14; Tai
1010,13/931,83; Takato +5% 1070,91/1028,45; +5% compensado 1060,31/1011,00; +10%
1111,61/1058,98; +10% compensado 1115,09/1061,14. T23 pendente. Comparativos em
`Takato_Comparativo_0.30.csv` e `Passivas_Aprovadas_0.30.csv`, motor
`Simulador_Bilateral_rev_0.30.py`. Nenhuma fórmula natural/skill alterada.
Hipóteses econômicas, nível/tamanho e limitações do motor permanecem
experimentais.
```

```
### 3.19. Revisão 0.31 — Passivas fechadas e sensibilidade de Rookie
```

```
T23 aprovado: $f_{ef}=1,05 f_{base}$, $T_{ef}=T_{base}/1,05$, $E_{ef}=E_{base}$,
sem compensação. Tai: multiplicador ATK 1,08 (inclusive ATK resultante de
Berserk no motor), não 1,10. T.K.: cura de skills multiplicada por 1,20 antes de
limitar ao HP faltante, sem qualquer multiplicador de poção. Kari: escudo ×1,20;
Matt: dano ×1,20 sob debuff de propriedade, não acumulativo; Davis: dano ×1,05;
Ken: execução e instante relativo de aplicação ×0,80; Henry: dano básico
recebido ×0,90. Diretriz: passivas exclusivamente de combate, não bônus diretos
de economia/progressão/poções. Nenhuma alteração de fórmula universal,
orçamento, afinidade ou efeito individual de skill. Ver GDD 12.35.
```

```
Variantes de Rookie não aprovadas: Guilmon 2,2 s → DPS bruto 85/2,2 = 38,6364
(Berserk 100/2,2 = 45,4545), EPS 8/2,2 = 3,6364. Terriermon 1,4 s testado
isolado e em conjunto, não recomendado por ora. Wormmon 55/40/65/40, curva K=75
preservada, duração de referência experimental passa a
$2+4(65/75)^{0,2}/(1+(65/75)^{0,2})$ ≈ 3,9714 s. Patamon 50/40/75/35 → cura 45
(54 com T.K.); Salamon 65/45/45/45 → escudo 31,5 (37,8 com Kari). Mantém
coeficientes, tempos e orçamento; valores não aprovados. Teste de Guilmon
60/75/30/35 preserva orçamento, não recomendado. 4.320 batalhas, 1.440 sessões,
resultados em `Rookies_Resumo_0.31.csv`; ver GDD 12.35 para hipóteses e
resultados.
```

```
### 3.20. Revisão 0.32 — D37/D40 e comparação experimental de p
```

```
Guilmon 2,2 s aprovado; DPS bruto 85/2,2=38,6364; Berserk 100/2,2=45,4545; EPS
8/2,2=3,6364. Agumon, Gabumon, V-mon, Terriermon mantidos. D38/D39 aguardam
decisão, não redistribuir Wormmon/Patamon/Salamon. Nenhuma alteração nas
passivas dos Tamers.
```

```
Para $x=(SKI/K)^p$, $V=V_{min}+(V_{max}-V_{min})x/(1+x)$, a derivada logarítmica
é $dV/d\ln SKI=(V_{max}-V_{min})p x/(1+x)^2$. Em $SKI=K$, é $(V_{max}-
V_{min})p/4$. Logo p de 0,20 para 0,50 multiplica por 2,5 a sensibilidade local
nesse ponto, mas também acelera saturação. K mantém o ponto médio e, sozinho,
não supera esse limite de sensibilidade. Para Sticky Net (K=75, 2–6 s,
intensidade 20%), SKI 75→60 reduz 4 s para 3,9554 (p=.2) ou 3,8885 (p=.5). p=.5
não garante retorno proporcional. Skills lineares mantêm conversões existentes,
não têm expoente. p=.50 universal continua candidato; p=.20 vigente em
Gabumon/Wormmon e .50 em Guilmon/Terriermon.
```

```
93.312 lutas de boss em três políticas, 10.368 lutas de farm e 1.728 sessões
```

```
econômicas; ver 12.36 do GDD e arquivos Expoente. 11.570→11.571 vitórias /31.104
no modelo misto→.5 universal. .2 universal 11.525. Boss x2 multiplica HP, ATK,
SKI, DEF, não intervalos/energia; em tamanho 180%/nível 1, vitórias
128/43/187/416 de 432 por grupo. Farm sem skills idêntico em 5.184 pares. Motor
corrige cálculo de HP máximo para sessões em níveis/tamanhos diferentes, sem
alterar poções %. Nenhum expoente novo aprovado.
```

```
### 3.21. Revisão 0.33 — Sensibilidade de SKI: alternativas candidatas
```

```
**Status:** investigação analítica; nenhuma nova regra ou constante aprovada.
H13, D38/D39 seguem em aberto. Preservar as fichas atuais e os oito Tamers
conforme revisão vigente. O usuário solicita que perder 20% de SKI tenha impacto
relevante nos efeitos comprimidos, sem exigir proporcionalidade linear. Meta
experimental: cerca de 10–20% de perda de contribuição da skill na referência,
não de DPS total ou win rate.
```

```
**Alternativa A — calibrar sensibilidade local:** manter hipérbole, K e limites;
testar p=1,5 e p=2,0. Para S=K e S'=0,8K, f=0,8^p/(1+0,8^p). Com p=2,
Gabumon/Wormmon (2–6s) 4→3,561s (-10,98%); Guilmon (2–10s) 6→5,122s (-14,63%);
Terriermon (0–2s) 1→0,7805s (-21,95%). p=1,5 produz respectivamente -8,29%,
-11,05%, -16,58%. Risco: saturação muito precoce se K fixo, e duração relevante
matematicamente não garante impacto discreto em combate. p=0,50 não ratificado
universalmente.
```

```
**Alternativa B — trocar o eixo de Sticky Net:** proposta isolada, duração fixa
4s, intensidade comprimida com limite 70%, K=75, p=2, mínimo zero. Referência
35% de lentidão; 60 SKI gera 27,317%. Atraso equivalente no relógio de básicos
continuamente elegíveis: r*T, 1,4→1,093s por alvo (-21,95%). Também considerar
controle de potência via teste com referência original de 20% (limite 40%).
Redução de DEF permanece intensidade fixa por decisão anterior; não aplicar a
troca de eixo indiscriminadamente. Não altera energia por ação nem duração de
animação. Risco de excesso de lentidão coletiva; parâmetros ilustrativos.
```

```
**Alternativa C — normalização parcial da curva:** reabrir explicitamente a
restrição de escalonar exclusivamente via SKI sem normalização por nível, apenas
se necessário. Definir K_eff=K0*G(N)^q, q=0,95 ilustrativo, p=2; manter limites.
A proporção de SKI da ficha e tamanho continuam plenamente presentes;
crescimento líquido de nível no argumento é G^(1-q). Para habilidade 2–6s,
referência K0 igual a SKI base, tamanho 100%, perda de 20% SKI (demais attrs
fixos): nível 1: 4→3,561s; nível 100: 4,163→3,719; nível 1000: 4,449→4,010;
nível 100000: 5,031→4,667. Perdas de 10,98%, 10,67%, 9,86%, 7,23%. Sem
normalização, p=2 e nível 1000 já virtualmente saturado. q=1 eliminaria a
progressão de nível isolada; q<1 preserva crescimento e ainda satura no
infinito. Não confundir com reescalonamento de todo o atributo ou com defesa do
alvo. Nenhuma normalização aplicada a dano, cura e escudo lineares.
```

```
**Validação futura:** comparar SKI original e -20% mantendo demais atributos
fixos primeiro (teste causal); depois redistribuir o orçamento para ATK/HP/DEF
em cenários separados. Medir tempo efetivo de debuff, ataques
atrasados/cancelados, dano adicional/evitado, TTK, taxa de vitória, RPH, por
nível e tamanho; testar bosses e PvP, incluindo limiares de duração e
resistência excessiva. Não houve nova simulação bilateral nesta revisão.
Priorizar C em conjunto com A como candidato estrutural se for aceitável revisar
a restrição anterior; B é candidato específico de Wormmon.
```

```
### 3.22. Revisão 0.34 — Proposta única de escalonamento linear normalizado com
teto suave
```

```
**Status:** proposta única recomendada, sujeita à aprovação; não substituir as
regras vigentes antes dela. D37/D40 preservados; D38/D39 continuam pendentes,
sem redistribuições. Objetivo: tornar uma perda de 20% de SKI significativa para
efeitos limitados em qualquer nível e manter a identidade das fichas. Não se
pretende garantir 20% de perda de DPS total ou vitória.
```

```
**Escalonamento linear normalizado com teto suave (ELN):** K0 é o SKI de
referência da habilidade na forma considerada, nível 1/tamanho 100%, fixo mesmo
se a distribuição da ficha for alterada. G(N) é a curva de nível vigente. r =
SKI_ef/[K0 G(N)] * [1 + 0,10(1 - 1/G(N))]. Para estágio futuro, definir K0 da
forma (incluindo seu orçamento evolutivo de referência, nunca incluindo tamanho
ou buffs). Não normalizar pelo oponente. F(r)=r se 0<=r<=1,8; caso r>1,8,
F(r)=2-0,2/[1+(r-1,8)/0,2]. Efeito escalável V=V_ref F(r), sempre menor que 2
V_ref para r finito. Derivada contínua na transição. Para SKI=0, V=0. A escolha
de V_ref deve respeitar o limite de segurança de cada efeito (por exemplo,
redução percentual nunca acima de 100%; referência <= metade do teto seguro).
Não utilizar piso positivo artificial. Dano direto, cura e escudos continuam
lineares em SKI absoluto. A duração ou intensidade continua o único eixo
escalado por efeito (H14, 3.27).
```

```
**Garantia matemática:** para a distribuição de referência e tamanhos naturais
80–180%, r pertence a [0,8;1,98), em todo nível >=1, inclusive o limite
N→infinito. Uma perda isolada de 20% de SKI multiplica r por 0,8; a perda
relativa de V está entre 16,4% e 20% nesse intervalo. Na região linear é
exatamente 20%. Para 1,8<r<=1,98, 0,8r<1,8 e a perda relativa 1-0,8r/F(r)
decresce até 16,4%. A garantia vale no domínio natural das fichas de referência,
não em r arbitrariamente grande causado por buffs ou futuros tamanhos; qualquer
função crescente limitada tem sensibilidade decrescente perto do teto. A
progressão de nível do eixo limitado preserva um ganho gradual de até 10% no
argumento; a normalização integral evita saturação por nível sozinho. Não altera
o orçamento nem SKI bruto. Isso reabre a antiga regra de nível exclusivamente
via SKI e troca a hipérbole de p por uma função universal, além de remover pisos
de 2 s e elevar os tetos de duração de Blue Blaster (6→8 s), Sticky Net se
mantida por duração (6→8 s) e Digital Hazard (10→12 s). Terrier Tornado continua
com teto 2 s. Aprovação necessária.
```

```
**Referências para testar:** Blue Blaster 20% DEF fixa, duração 4 s (perda de
20% SKI: 3,2 s); Digital Hazard 50% conversão fixa, duração 6→4,8 s; Terrier
Tornado alvo único, duração 1→0,8 s. Sticky Net: candidato de intensidade,
35→28% de redução de frequência ao perder 20% SKI, duração fixa 4 s, teto 70%;
referência 20% e eixo duração continuam vigentes até aprovação. No exemplo
continuamente elegível, relógio de básicos atrasado 1,4→1,12 s por alvo. Não
altera alvos ou atributos naturais.
```

```
**Validação reproduzível:** 103.680 batalhas de boss (níveis
1/1.000/1.000.000.000, tamanhos 80/100/180, atributos inimigos x1/1,25/1,5/2;
duas ordens, dois Tamers por grupo, quatro afinidades, dois perfis e três tiers;
original, perda isolada, redistribuição igual para HP/DEF; variantes legada,
duração ELN e, para Wormmon, intensidade 35%/40%); 20.736 batalhas adicionais
com trios contra dois ou três inimigos; zero censuras nas duas baterias. Perda
isolada torna efeito mais sensível e em geral diminui vitórias, mas ganho de
HP/DEF continua produzindo mais vitórias agregadas em todos os quatro
```

```
personagens nas grades testadas. Não alegar custo de oportunidade resolvido, nem
tomar win rate agregado como medida única. É necessário calibrar a força de cada
efeito em relação a atributos defensivos, sem modificar a fórmula universal;
testar mais cenários posteriormente. 2.304 pares de batalhas de farm
convencional rigorosamente idênticos. 768 sessões de 15 minutos (192 h), bosses
x1/x2, tamanhos 100/180, níveis 1/1.000/1 bilhão, duas sementes, dois Tamers por
grupo e duas ordens; sem censura técnica após ajustar limite à sessão. RPH médio
(legado→ELN com Sticky Net intensidade 35%): Adventure 890,25→888,52; Adventure
02 959,36→971,19; Tamers 982,89→982,46; Luz 955,82→955,82. Parâmetros de
inimigos e economia são experimentais. Não representa validação de PvP completo,
nem resultados para todo nível possível (a garantia da fórmula é analítica).
Regressões do motor anteriores mantidas; duração/ordem de animações e regras de
empilhamento ainda aproximadas.
```

```
Arquivos: `Simulador_Bilateral_rev_0.34.py` (modo legado por padrão; candidato
ativado por SKILL_POLICY), `Teste_SKI_rev_0.34.py`,
```

```
`Teste_SKI_Multialvo_rev_0.34.py`, `Teste_SKI_Economia_rev_0.34.py`,
`SKI_Bosses_Resumo_0.34.csv`, `SKI_Multialvo_Resumo_0.34.csv`,
```

```
`SKI_Economia_0.34.csv`.
```

```
### 3.23. Revisão 0.35 — Aprovação do ELN e comparação histórica
```

```
**H13 aprovado.** ELN substitui a hipérbole H8 para todos os efeitos limitados;
a restrição anterior de nível exclusivamente via SKI é revista somente para
estes efeitos. Fórmula, parâmetros universais e garantias de domínio em 3.22 das
Fórmulas / 12.38 do GDD. A normalização histórica de AGI do Idle Piece está
confirmada em `Idle_Piece_Formulas_Universais.md`, seções 11–12 (P3/Q4.1):
AGI_temporal=AGI/G(N)^0,90, com crescimento residual G(N)^0,10 e hipérbole
temporal. O ELN limita também o crescimento residual de nível, sem reintroduzir
AGI/SPD ou cooldowns. A demonstração de validade para N ilimitado é analítica,
não extrapolação de 124.416 batalhas de 0.34. A garantia de perda de 16,4–20% de
eficácia por -20% SKI refere-se à faixa natural da distribuição de referência,
não à vitória nem a buffs arbitrários.
```

```
**Parâmetros ativos de referência para o protótipo:** Blue Blaster K0=65,
duração ref 4 s, teto 8 s, DEF -20% fixa; Sticky Net K0=75, duração ref 4 s,
teto 8 s, lentidão -20% fixa em área (eixo vigente preservado enquanto a
alternativa de intensidade é discutida); Digital Hazard K0=30, duração ref 6 s,
teto 12 s, conversão fixa de 50% DEF natural; Terrier Tornado K0=55, duração ref
1 s, teto 2 s, front line única. Todos sem piso positivo. Dano, cura e escudo
absolutos permanecem lineares em SKI bruto. Fichas naturais mantidas, D38/D39
não aprovados. D37/D40 vigentes. A proposta Sticky Net intensidade 35% ou 40%,
duração fixa 4 s, continua individualmente candidata; H13 não é interpretado
como aprovação de sua potência. Próxima etapa: calibrar efeitos individuais e
custo de oportunidade do SKI, sem reabrir fórmula ou Tamers. Dados existentes de
0.34: Wormmon original, 3456 cenários por modelo, duração ELN 1172 vitórias;
intensidade 35% 1204; 40% 1214. Redistribuição para HP/DEF ainda supera todas as
variantes em vitórias agregadas. Não declarar equilíbrio definitivo.
```

```
Motor `Simulador_Bilateral_rev_0.35.py`: ELN ativo por padrão, Sticky Net
duração; modelos históricos disponíveis apenas para regressão. Proteção de stun
de duração zero (não cancela ação).
```

```
### 3.24. Revisão 0.36 — Calibração individual das skills com ELN
```

```
**Status:** calibração individual exploratória após H13. ELN, Tamers, atributos
naturais e parâmetros ativos mantidos. D37/D40 aprovados; D38/D39 sem
redistribuição aplicada. Não tratar resultados como aprovação de coeficientes.
```

```
**Experimento:** motor v0.36 preserva defaults v0.35; parametriza referências de
Blue Blaster, Sticky Net, Digital Hazard e Terrier Tornado e registra básicos
inimigos. Regressão `selftest()` aprovada. 27.648 batalhas (12 variantes, 768
cenários por variante e por distribuição: original, -20% SKI isolado, -20% SKI
redistribuído igualmente a HP/DEF). Níveis 1 e 100.000, tamanhos 100/180,
inimigos x1/1,5/2 nos quatro atributos, um ou dois oponentes (para dois,
HP/ATK/SKI/energia por unidade divididos por dois, DEF e intervalos mantidos),
dois perfis, tiers extremos, afinidades Free e Virus, duas ordens, sem Tamer e
Matt para Gabumon/Wormmon, Tai para Guilmon, Henry para Terriermon. Zero
censuras. As grades de Guilmon e Terriermon não são diretamente comparáveis
entre si devido ao Tamer. 192 sessões de 10 minutos, 32 horas simuladas, dois
intervalos de inimigo comum (1,8/2 s), duas sementes, mesmas ordens e opções de
Tamer; nível 1, 100%, boss original. Economia experimental, não inferir
significância estatística. Nenhum novo teste de farm puro necessário, pois
alterações restritas a skills não afetam básicos.
```

```
| Digimon / variante | Vitórias original / 768 | -20% SKI isolado |
Redistribuição HP/DEF | RPH 2 s original |
```

```
|---|---:|---:|---:|---:|
```

```
| Gabumon atual | 420 | 419 | 440 | 895,88 |
```

```
| Gabumon DEF fixa -30% | 426 | 421 | 442 | 895,88 |
```

```
| Gabumon duração ref 5 s | 423 | 420 | 443 | 895,88 |
```

```
| Wormmon atual | 392 | 392 | 424 | 1011,00 |
```

```
| Wormmon intensidade ref 20% | 392 | 391 | 423 | 1011,00 |
| Wormmon intensidade ref 30% | 401 | 394 | 428 | 1027,12 |
| Wormmon intensidade ref 35% | 401 | 401 | 431 | 1027,12 |
| Wormmon intensidade ref 40% | 403 | 401 | 434 | 1027,12 |
| Guilmon atual | 478 | 477 | 484 | 1064,06 |
```

```
| Guilmon duração ref 7 s | 479 | 478 | 487 | 1064,06 |
```

```
| Terriermon atual | 474 | 472 | 493 | 1046,62 |
```

```
| Terriermon duração ref 1,25 s | 482 | 475 | 495 | 1046,62 |
```

```
**Recomendação candidata D41:** Sticky Net em área, reduzir frequência de
básicos, intensidade ELN com V_ref=0,30, K0=75, duração fixa 4 s; teto
assintótico 60%, zero piso, sem efeito sobre velocidade de animação ou energia
por ataque. Em nível 1 e tamanho 100%, 75→60 SKI gera lentidão 30→24%, atraso
equivalente 1,2→0,96 s por alvo continuamente elegível; a referência anterior
era 0,8 s. Variante 30% iguala vitórias de 35% e RPH de 35/40% a 2 s, menor teto
e perda isolada de sete vitórias. RPH 1,8 s atual=948,75, ref30%=948,75;
ref35/40%=947,25. Contra um inimigo, 168→177 vitórias em 384; contra dois,
224→224. Não alegar vantagem multialvo empiricamente validada; grade específica
não revelou novas vitórias multialvo. Preservar SKI 75 e distribuição
50/40/75/35.
```

```
**Recomendação candidata D42:** Blue Blaster, redução de DEF fixa 30% (antes
20%), duração ELN ref 4 s, K0=65, teto 8 s. Preserva eixo duração e natureza do
debuff. No alvo neutro nível 1 DEF50, multiplicador após mitigação sem debuff
0,5, debuff 20% 0,55 e 30% 0,58; esta última melhora dano em 16% versus
ausência. Efeito 4→3,2 s por -20% SKI de referência. Ganho de 6 vitórias em 768
e RPH inalterado; recomendação moderada, não garantia de equilíbrio.
```

```
**Recomendação candidata D43:** manter Digital Hazard (50% conversão, 6 s ref,
K0=30) e Terrier Tornado (alvo único, 1 s ref, K0=55); aumento de duração trouxe
ganhos pequenos, grupo ofensivo já eficiente. Manter dano, cura e escudo
lineares; preservar Patamon 50/35/80/35 e Salamon 65/40/50/45 nesta rodada. Não
adotar D38/D39 automaticamente. A redistribuição defensiva ainda ganha mais
vitórias em todas as variantes; o ELN garante sensibilidade do efeito, não
superioridade universal da especialização. Não perseguir win rate agregado igual
em fixtures orientados à sobrevivência. PvP, múltiplos aliados, progressão de
formas, custo de oportunidade e economia real continuam pendentes. Após
confirmar D41–D43, avançar às evoluções, sem reabrir fórmula universal.
```

```
Arquivos reproduzíveis: `Simulador_Bilateral_rev_0.36.py`,
`Teste_Calibracao_Skills_rev_0.36.py`, `Calibracao_Skills_Bosses_0.36.csv`,
`Calibracao_Skills_Economia_0.36.csv`.
```

```
### 3.25. Revisão 0.37 — D41–D43 e referências Champion candidatas
```

```
**D41–D43 aprovados:** Sticky Net intensidade ELN ref. 30%, K0=75, teto
assintótico 60%, duração fixa 4s, todos inimigos vivos; Blue Blaster redução de
DEF fixa 30%, K0=65, duração ELN ref. 4s/teto 8s, primeiro inimigo vivo.
Distribuições naturais originais dos oito Rookie e demais skills preservadas;
Guilmon 2,2s (D37). D38/D39 encerrados sem redistribuição. Nenhuma alteração dos
Tamers, ELN ou fórmulas universais. Motor 0.37 ativa WORM_MODE=intensity,
WORM_REF=.30, GABU_STRENGTH=.30, regressão e 2.592 batalhas executadas.
Empilhamento no protótipo preserva maior lentidão ativa; retomada de efeitos
mais fracos ainda não implementada.
```

```
**Diretriz Champion:** linhas principais do anime, manter papel funcional da
pré-evolução sem exigir mesma skill. Orçamento 300 em nível 1/tamanho 100%, F=1
(E3); valores absolutos já incluem multiplicador de estágio 1,5, não multiplicar
novamente. Afinidade por forma oficial, proposta: Garurumon e Angemon Vaccine
(pré-evoluções Data). Oito fichas abaixo candidatas, não implementadas no motor
ativo. Uma skill/efeito/eixo; ELN K0 fixado ao SKI natural da forma de
referência; coeficiente básico 1 para comparação; energia por ação mantida igual
à pré-evolução; tempos candidatos. Skills e efeitos de cura, proteção, debuff e
buff são adaptações mecânicas, não atribuições canônicas. Nenhuma exigência de
```

```
evolução, animação ou sprite confirmada.
```

```
| Rookie → Champion | Afinidade | HP/ATK/SKI/DEF | Intervalo/energia | Skill |
Efeito | Scaling / K0 | Execução/aplicação |
|---|---|---|---|---|---|---|---|
| Agumon → Greymon | Vaccine | 100/95/55/50 | 2.1 s / 10 | Mega Flame | Dano em
área, 180% SKI por inimigo vivo | Linear / — | 1.7 / 1.1 s |
| Gabumon → Garurumon | Vaccine | 85/70/100/45 | 1.4 s / 15 | Fox Fire | DEF
-25% fixa, todos os inimigos vivos, duração ref. 4,5 s, teto 9 s | ELN duração /
100 | 1.3 / 0.8 s |
| V-mon → ExVeemon | Free | 85/85/75/55 | 1.8 s / 12 | Vee Laser | Dano 220%
SKI, primeiro inimigo vivo | Linear / — | 1.5 / 1 s |
| Wormmon → Stingmon | Free | 75/65/110/50 | 1.4 s / 14 | Spiking Strike | ATK
-30% ref., primeiro inimigo vivo, 5 s fixos, teto 60% | ELN intensidade / 110 |
1.2 / 0.7 s |
| Guilmon → Growlmon | Virus | 85/125/45/45 | 2.3 s / 8 | Crimson Roar | ATK
próprio +20% ref., 6 s fixos, teto +40%; sem conversão DEF | ELN intensidade /
45 | 1.4 / 0.9 s |
| Terriermon → Gargomon | Vaccine | 80/60/85/75 | 1.2 s / 12 | Dumdum Uppercut |
Stun primeiro inimigo vivo, ref. 1,3 s, teto 2,6 s | ELN duração / 85 | 1.3 /
0.7 s |
```

```
| Patamon → Angemon | Vaccine | 75/55/120/50 | 1.4 s / 16 | Heaven’s Blessing |
Cura 50% SKI por aliado vivo, inclui executor | Linear / — | 1.5 / 1 s |
| Salamon → Gatomon | Vaccine | 95/60/75/70 | 1.6 s / 12 | Holy Ring | Escudo
60% SKI por aliado vivo, inclui executor, 5 s fixos | Linear / — | 1.3 / 0.8 s |
```

```
**Design:** Mega Flame amplia alcance sem dano por alvo excessivo (99 bruto por
alvo); Fox Fire amplia cobertura com menor redução por alvo que Gabumon (25% vs
30%); Vee Laser concentra 165 dano bruto em um alvo; Spiking Strike reduz ATK
(apenas básicos, não SKI), não causa dano, debuff único; Crimson Roar é nome
adaptado do rugido oficial de Growlmon, buff ATK próprio, referência 125→150 sem
penalidade DEF; Dumdum Uppercut mantém stun de front line, interrupção C15;
Heaven’s Blessing é nome/efeito adaptado, cura 60 HP por aliado vivo; Holy Ring
é elemento canônico, escudo adaptado de 45 por aliado, não cumulativo conforme
H11. Risco: AoE de cura e escudos em trio e composições mistas; testá-las depois
de aprovação. Não confundir o ataque Heaven’s Knuckle oficial com cura. Nenhuma
skill nova causa efeito secundário adicional.
```

```
**Fontes oficiais (formas e movimentos, consultadas 01/12/2026):**
- Greymon: https://digimon.net/reference_en/detail.php?directory_name=greymon-
first
```

- `Garurumon: https://digimon.net/reference_en/detail.php? directory_name=garurumon` 

- `ExVeemon: https://digimon.net/reference_en/detail.php?directory_name=xv-mon` 

- `Stingmon: https://digimon.net/reference_en/detail.php?directory_name=stingmon` 

- `Growlmon: https://digimon.net/reference_en/detail.php?directory_name=growmon` 

- `Gargomon: https://digimon.net/reference_en/detail.php?directory_name=galgomon` 

- `Angemon: https://digimon.net/reference_en/detail.php?directory_name=angemon` 

- `Gatomon: https://digimon.net/reference_en/detail.php?directory_name=tailmon` 

```
**Pendências D44–D47:** aprovação das fichas por dupla e das afinidades por
forma; validar candidatos com motor bilateral adaptado (incluindo novos
seletores e ATK buff/debuff), bosses equivalentes ao estágio, equipes mistas e
trios. Não foram simuladas batalhas Champion nesta rodada; cálculo de DPS/EPS
bruto apenas. Arquivos: `Champions_Candidatos_0.37.csv`,
`Simulador_Bilateral_rev_0.37.py`, `Balanceamento_Bilateral_0.37.csv`,
`Resumo_Bilateral_0.37.csv`.
```

```
### 3.26. Revisão 0.38 — Ordens independentes e habilidades híbridas candidatas
```

```
**Vigente — C16 (correção do responsável):** formação de campo e ordem de
execução de skills são duas permutações independentes dos mesmos Digimon;
primeira posição de campo define front line, não a primeira skill. Vale para
todos os estágios e ambos os lados. Energia compartilhada, suspensão de básicos,
```

```
interrupção e reserva de janela C15 permanecem. A sequência usa a ordem de
skills configurada, ignora derrotados; default no protótipo = ordem de campo
apenas quando nenhuma ordem explícita é fornecida. Dupla: 2! × 2! = 4
configurações; trio: 3! × 3! = 36. Exemplos históricos que vinculam slot de
campo a ordem de skill são substituídos; suas métricas valem apenas para as
configurações testadas. UI/persistência e edição fora de combate como proposta
operacional.
```

```
**D44/D45 aprovados; D46 revisado:** Greymon, Garurumon, ExVeemon e Stingmon com
fichas de 0.37 ratificadas. Growlmon perde 20 ATK, realocação proposta +10
HP/+10 DEF (95/105/45/55), conforme direção aprovada. Crimson Roar e Gargomon
inalterados. DPS bruto Tamers Champion 104,3478 → 95,6522; Growlmon ATK buff
ref. 126, DEF 55 sem conversão.
```

```
**D47 — candidatos híbridos (não ratificados):** Angemon 75/65/110/50, intervalo
1,4 s, energia 16; Heaven’s Knuckle (adaptação) dano direto 100% SKI ao primeiro
inimigo vivo + cura de 35% SKI por aliado vivo incluindo executor,
execução/aplicação 1,5/1 s. Gatomon 95/70/65/70, intervalo 1,6 s, energia 12;
Lightning Paw (adaptação) dano direto 120% SKI ao primeiro inimigo vivo + escudo
de 35% SKI por aliado vivo incluindo executor, duração fixa 5 s,
execução/aplicação 1,3/0,8 s. Afinidade Vaccine em ambos; orçamento 300, escala
linear absoluta dos dois efeitos em magnitude; uma skill por forma. Exceção
candidata a H1 (efeito único), restrita a essas fichas nesta rodada; não implica
aprovação de efeitos múltiplos irrestritos. Dano usa DEF/afinidade/Davis/Matt;
cura usa T.K.; escudo usa Kari; nenhum segundo efeito depende do dano efetivo.
Aplicação no mesmo instante, dano primeiro, suporte aos aliados vivos mesmo se
último inimigo cair (convenção de teste a ratificar); cancelamento pré-aplicação
cancela ambos. Não há energia extra, farm comum continua sem skills. Escudos não
cumulativos. Dano e suporte são adaptações para o jogo, não descrição oficial de
técnica.
```

```
**Validação exploratória:** motor 0.38 implementa ordens independentes,
dano/debuff coletivos, redução/aumento ATK e skills híbridas. Regressão e testes
de ordem/área passaram. 20.736 batalhas determinísticas, nível 1/100%, todos os
Tamers e controle, quatro combinações de formação/ordem para as duplas; bosses
1x/1,5x/2x nos quatro atributos, dois perfis, três tiers, quatro afinidades. 864
cenários por variante/tamanho de equipe/força. Trio: ExVeemon fixado na terceira
posição de campo e terceira skill, não todas as 36 configurações. Sem censura.
Vitórias boss 2x: Adventure 11/864, Adventure 02 0/864, Tamers anterior 102/864,
revisado 85/864; Luz pura 477/864 vs híbrida 292/864 em dupla; trio 753/864 vs
756/864; TTK médio das vitórias trio 22,03 vs 17,35 s. Boss 1,5x Luz
pura/híbrida dupla 816/783; trio ambos 864. Boss 1x todas as variantes 864/864.
DPS bruto Luz 76,7857 → 90,1786 (+17,44%); não simulado RPH nem farm
persistente. A variante modifica ATK e SKI e habilidades simultaneamente: não
isola contribuição causal de cada ajuste. Bosses testados são de alvo único, não
AoE; não inferir superioridade em PvP, níveis superiores, equipes mistas ou
todos os trios. Empilhamento de efeitos mais fracos que voltam após expiração
ainda não implementado; tempo de básicos interrompidos e prioridades de eventos
permanecem aproximações. Arquivos: Champions_Bosses_0.38.csv,
Champions_Resumo_0.38.csv, Simulador_Bilateral_rev_0.38.py,
Teste_Champions_rev_0.38.py, Champions_Fichas_0.38.csv.
```

```
### 3.27. Revisão 0.39 — Champions aprovados, H14 e Ultimate candidatos
(histórico; Ultimate substituídos por 3.28)
```

```
**C16/D46/D47/H14 ratificados:** oito Champions da ficha 0.38 aprovados,
incluindo Growlmon 95/105/45/55 e Angemon/Gatomon híbridos. A partir da fase
Champion, múltiplos efeitos por skill são permitidos no MVP; uma skill por forma
continua obrigatória. Rookie permanece com fichas aprovadas de efeito único. H14
substitui a restrição H1 e permite aplicar H7 por efeito: intensidade OU duração
por efeito, SKI como único escalador do executor; ELN nos efeitos limitados,
linear nos absolutos. Seletores, aplicação e empilhamento próprios de cada
efeito. Cancelamento de aplicação pendente por interrupção/derrota permanece.
Não implica que todas as skills precisem ser híbridas. Ordem de skills
```

```
independente da formação. Sem alterações dos Tamers, atributos universais,
energia coletiva ou farm básico. Convenção experimental de resolver dano antes
do suporte no mesmo instante e aplicar suporte mesmo após último inimigo cair
permanece a ratificar. Fichas aprovadas em Champions_Fichas_0.39.csv; motor 0.38
já possui estes valores e efeitos, sem nova simulação nesta revisão.
```

```
**Ultimate — candidatos, não aprovados (D48–D51):** orçamento 450 (E=2,25),
nível 1/tamanho 100%, coeficiente básico 1. Mantém identidade das linhas anime.
Paildramon é evolução DNA de ExVeemon + Stingmon no anime e Reference Book;
Dinobeemon é outra fusão oficial dos mesmos, não Ultimate individual canônico de
Stingmon no anime. Fichas separadas são propostas condicionais a uma regra de
aquisição/evolução por DNA ainda não decidida (E7); não presumir consumo, fusão
de instâncias, nível, tamanho, perda de parceiro ou desbloqueio individual. Não
alterar evolução permanente ordinária. Afinidades oficiais das formas de
referência. Rapidmon verde Ultimate, MetalGreymon Vaccine.
```

```
| Champion → Ultimate | Afinidade | HP/ATK/SKI/DEF | Intervalo / energia | Skill
| Efeitos | Scaling / K0 | Execução / aplicação |
|---|---|---|---|---|---|---|---|
```

```
| Greymon → MetalGreymon | Vaccine | 150/140/80/80 | 2.2 s / 10 | Giga Destroyer
| Dano 200% SKI a todos os inimigos vivos + escudo próprio 50% SKI, 5 s | Linear
(ambos) / — | 1.8/1.2 s |
```

```
| Garurumon → WereGarurumon | Vaccine | 130/105/140/75 | 1.5 s / 15 | Kaiser
Nail | Dano 100% SKI ao primeiro inimigo vivo + DEF -25% fixa em todos os
inimigos vivos, duração ref. 5,5 s, teto 11 s | Linear dano; ELN duração
debuff / 140 | 1.5/0.9 s |
```

```
| ExVeemon → Paildramon | Free | 125/125/115/85 | 1.8 s / 12 | Death Parade
Blaster | Dano 240% SKI ao primeiro inimigo vivo | Linear / — | 1.6/1.0 s |
| Stingmon → Dinobeemon | Free | 115/95/160/80 | 1.4 s / 14 | Hell Masquerade |
Dano 80% SKI ao primeiro inimigo vivo + ATK -25% ref. a todos os inimigos vivos,
5 s fixos, teto 50% | Linear dano; ELN intensidade debuff / 160 | 1.4/0.8 s |
| Growlmon → WarGrowlmon | Virus | 145/155/65/85 | 2.4 s / 8 | Double Edge |
Dano 150% SKI ao primeiro inimigo vivo + ATK próprio +25% ref., 6 s fixos, teto
50% | Linear dano; ELN intensidade buff / 65 | 1.6/1.0 s |
```

```
| Gargomon → Rapidmon | Vaccine | 120/90/130/110 | 1.2 s / 12 | Golden Triangle
| Dano 80% SKI a todos os inimigos vivos + stun no primeiro inimigo vivo, 1,5 s
ref., teto 3 s | Linear dano; ELN duração stun / 130 | 1.5/0.9 s |
| Angemon → MagnaAngemon | Vaccine | 110/100/165/75 | 1.4 s / 16 | Heaven’s Gate
| Dano 120% SKI ao primeiro inimigo vivo + cura 40% SKI por aliado vivo, inclui
executor | Linear (ambos) / — | 1.7/1.1 s |
| Gatomon → Angewomon | Vaccine | 140/100/105/105 | 1.6 s / 12 | Heaven’s Charm
| Dano 140% SKI ao primeiro inimigo vivo + escudo 40% SKI por aliado vivo,
inclui executor, 5 s | Linear (ambos) / — | 1.5/1.0 s |
```

```
**Fontes oficiais (nomes, afinidades e inspiração; efeitos e números são
adaptação):** [MetalGreymon](https://digimon.net/reference_en/detail.php?
directory_name=metalgreymon-v),
[WereGarurumon](https://digimon.net/reference_en/detail.php?
directory_name=weregarrumon),
[Paildramon](https://digimon.net/reference_en/detail.php?
directory_name=paildramon),
[Dinobeemon](https://digimon.net/reference_en/detail.php?
directory_name=dinobeemon),
[WarGrowlmon](https://digimon.net/reference_en/detail.php?
directory_name=megalogrowmon),
[Rapidmon](https://digimon.net/reference_en/detail.php?directory_name=rapidmon),
[MagnaAngemon](https://digimon.net/reference_en/detail.php?
directory_name=holyangemon),
```

```
[Angewomon](https://digimon.net/reference_en/detail.php?
directory_name=angewomon).
```

```
**Comparação analítica sem Tamer, DEF ou afinidades:** DPS bruto de duplas
Champion → Ultimate: Adventure 95.2381 → 133.6364; Adventure 02 (condicional)
93.6508 → 137.3016; Tamers 95.6522 → 139.5833; Esperança e Luz 90.1786 →
```

```
133.9286. Não representa TTK, sobrevivência nem retorno econômico. Nenhuma
batalha Ultimate executada; motor ainda precisa suportar as combinações de
efeitos candidatas, e assets e DNA pendentes. Próximo passo: ratificar fichas,
definir DNA, implementar candidatos e validar equipes de três, mistas e
diferentes níveis/tamanhos.
```

```
### 3.28. Revisão 0.40 — Ultimate consolidados e Jogress inicial
```

```
**Estado:** decisões vigentes de referência do game design, não certificação de
balanceamento final. D48, D50 e D51 aprovados explicitamente pelo responsável.
D49: Dinobeemon excluído do elenco inicial por solicitação explícita; Paildramon
é a única Jogress prevista inicialmente, resultante de ExVeemon + Stingmon.
F=1,5 aprovado como parâmetro inicial de Jogress (J1); a ficha final de
Paildramon foi aceita após revisão de dano, cadeia e remoção de debuff. A seção
anterior, 0.39, é mantida somente como histórico de candidatos. Não reabrir
Rookie, Champion, Tamers ou ELN sem pedido explícito.
```

```
**Fichas vigentes de referência:** nível 1, tamanho 100%, coeficiente de básico
1 como referência de protótipo; atributos na ordem HP/ATK/SKI/DEF. Um único slot
de skill por forma, efeitos múltiplos permitidos a partir de Champion (H14).
Tempos de execução e aplicação em segundos.
```

```
| Forma / origem | Afinidade | HP/ATK/SKI/DEF | Intervalo / energia | Skill |
Efeitos | Escalonamento / K0 | Execução / aplicação |
|---|---|---|---|---|---|---|---|
```

```
| MetalGreymon / Greymon | Vaccine | 150/140/80/80 | 2,0 s / 10 | Giga Destroyer
| Dano 200% SKI a todos os inimigos vivos, depois 100% SKI adicional em um alvo
vivo, prioridade de campo 2→1→3. Sem escudo. | Linear | 1,8 / 1,2 |
```

```
| WereGarurumon / Garurumon | Vaccine | 130/105/140/75 | 1,5 s / 15 | Kaiser
Nail | DEF −20% fixa em todos os inimigos vivos; alvo prioritário 2→1→3 recebe
−30% total (10 pontos percentuais adicionais). Duração ref. 5,5 s, teto
assintótico 11 s; sem dano direto. | ELN duração / 140 | 1,5 / 0,9 |
```

```
| Paildramon / ExVeemon + Stingmon | Free | 175/190/190/120 | 1,8 s / 25 | Sting
Strike | Dano inicial 180% SKI no menor EHP restante; se o golpe eliminar o
alvo, repete contra o sobrevivente de menor EHP, com 20% de perda multiplicativa
por repetição. Sem debuff. | Linear | 1,6 / 1,0 |
```

```
| WarGrowlmon / Growlmon | Virus | 145/155/65/85 | 2,4 s / 8 | Controlled Power
(nome de trabalho) | Buff próprio ATK +25% ref. e DEF +7,5% ref., ambos por 6 s
fixos; tetos assintóticos +50% e +15%, respectivamente. Sem dano direto. | ELN
intensidade (cada efeito) / 65 | 1,6 / 1,0 |
```

```
| Rapidmon (verde) / Gargomon | Vaccine | 120/90/130/110 | 1,2 s / 12 | Golden
Triangle | Dano 80% SKI a todos os inimigos vivos, stun único em inimigo vivo
com skill em cast cujo efeito ainda não foi aplicado no instante da aplicação;
se nenhum, primeiro inimigo vivo. Duração ref. 1,5 s, teto 3 s. | Linear dano;
ELN duração stun / 130 | 1,5 / 0,9 |
```

```
| MagnaAngemon / Angemon | Vaccine | 140/95/125/90 | 1,4 s / 16 | Heaven’s Gate
| Dano 120% SKI ao primeiro inimigo vivo + cura 40% SKI por aliado vivo,
inclusive executor. | Linear ambos | 1,7 / 1,1 |
```

```
| Angewomon / Gatomon | Vaccine | 125/105/140/80 | 1,6 s / 12 | Heaven’s Charm |
Dano 140% SKI ao primeiro inimigo vivo + escudo 40% SKI por aliado vivo,
inclusive executor, 5 s fixos. | Linear ambos | 1,5 / 1,0 |
```

```
**Semântica de alvos e efeitos:** C16 permanece: formação em campo e sequência
de skills independentes. A prioridade 2→1→3 usa slots fixos; nunca renumerar
após derrota. MetalGreymon resolve dano em área antes de selecionar sobrevivente
para o adicional; WereGarurumon aplica um único debuff por alvo (−20% ou −30%),
respeitando não cumulatividade. Rapidmon seleciona o stun na aplicação, após o
dano coletivo, sem aguardar cast futuro; desempate entre vários casts elegíveis
e prioridade de eventos simultâneos ainda precisam de decisão operacional. Para
Paildramon, reavaliar alvos vivos a cada aplicação, encerrar cadeia no primeiro
golpe não letal ou na ausência de sobreviventes. Não tratar cada repetição como
nova skill independente; sem recarga ou energia adicional. Resolver a cadeia na
mesma aplicação, sem ampliar o cast reservado, como convenção de implementação
proposta coerente com a ficha final; sincronização visual e casos de efeitos
```

```
simultâneos permanecem a validar. Não restaurar o debuff de ATK descartado.
Empate de EHP e detalhes de modificadores dependentes de estado permanecem
pendentes.
```

```
**Jogress:** usa o fator de forma F já existente. F=1 convencional; F=1,5
Jogress de dois componentes como referência inicial aprovada. B=200 G(N) E
(s/100) F. Em nível 1, tamanho 100%: Rookie 200→300, Champion 300→450, Ultimate
450→675. A única forma Jogress inicial é Paildramon; os demais valores ilustram
a fórmula, não anunciam novas formas. Mega/Gallantmon continuam fora do escopo
MVP definido. Paildramon soma 675 pontos, +12,5% sobre os dois Champion de
referência (600), +50% sobre um Ultimate convencional (450). Não inferir poder
efetivo diretamente do orçamento. A vantagem de espaço, quando houver um slot
por fusão, precisa ser avaliada na composição completa; por exemplo, um Jogress
+ dois Ultimate regulares somariam 1575, contra 1350 de três regulares
(+16,67%). Não impor restrição de número de Jogress sem decisão. O responsável
explicitamente adiou aprofundamento e não solicitou mudanças em F. Herança de
nível, XP, tamanho, grade/qualidade, permanência/reversão, consumo ou
preservação dos componentes, requisitos/custos, disponibilidade e ocupação de
slots da fusão ainda não estão formalmente fechados; não inventar regras, nem
aplicar a evolução ordinária automaticamente à DNA. E7 detalhamento pendente,
sem bloquear o design conceitual.
```

```
**Paildramon — seletor e dano:** para cada inimigo elegível, calcular o EHP
restante em unidades de dano bruto da skill, considerando HP atual, escudo
restante válido e os fatores de dano aplicáveis naquele instante (mitigação,
afinidade e outros modificadores do atacante/alvo). No caso multiplicativo
simples, EHP=(HP_atual+escudo_restante)/[(1−M) A], incluindo demais
multiplicadores quando aplicáveis. Caso haja modificadores não lineares, o
seletor deve refletir o dano bruto necessário à eliminação pela skill, não uma
aproximação que ignore esses modificadores. Menor EHP maximiza a possibilidade
de uma eliminação imediata sob dano determinístico; não promete maior taxa de
vitória ou DPS. D_n=1,8 SKI × 0,8^(n−1), n começando em 1. Com SKI=190, três
golpes potenciais são 342, 273,60 e 218,88; totais cumulativos 342, 615,60 e
834,48. Máximo de três golpes em equipe inimiga de três, condicionado à
eliminação nos golpes anteriores; valor bruto gerado não é HP efetivamente
removido. Não escalar o dano por F adicionalmente: F já integra o SKI natural.
Contra MetalGreymon (SKI=80) com 1/2/3 alvos sobrevivendo ao dano inicial,
potencial 240/400/560 versus 342/615,60/834,48 (+42,50%/+53,90%/+49,01% para
Paildramon com cadeia completa). Se o primeiro golpe não eliminar ninguém,
Paildramon causa apenas 342 brutos, −38,93% frente ao potencial de 560 em três
alvos. MetalGreymon pode perder o adicional se não restar sobrevivente. Nenhum
dos valores considera DEF, afinidade, sobre-dano, tempo de execução ou vantagem
de geração de energia.
```

```
**Diretriz de balanceamento vigente:** a partir de Ultimate, avaliar composições
completas, com parceiros de livre escolha, e não exigir igualdade isolada de DPS
entre as duplas iniciais nem Paildramon solo. Farm comum continua exclusivamente
com básicos, sem energia nem skills. Paildramon preserva os básicos originais de
1,8 s/25 energia: DPS bruto 190/1,8=105,5556, carga solo ideal de quatro ações
em 7,2 s. A alternativa 1,5 s/20 energia foi rejeitada em favor dos valores
originais; 15 energia seriam sete ações para barra 100, não cinco. A velocidade
de farm efetiva depende de TTK discreto, afinidade, DEF, sobrevivência e
composição. DPS bruto convencional de referência (duplas, apenas diagnóstico):
Adventure 140; Tamers 139,5833; Esperança e Luz 133,4821. Não são metas de
igualdade de composição.
```

```
**Histórico substituído:** v0.39 MetalGreymon com escudo próprio; WereGarurumon
com dano direto e DEF −25% em área; Paildramon convencional de 450 pontos com
Death Parade Blaster; Dinobeemon como alternativa individual; WarGrowlmon Double
Edge com dano + buff ATK; Rapidmon stun fixo na front line; distribuição
defensiva anterior de MagnaAngemon/Angewomon. Durante a discussão de Jogress,
também foram descartados Sting Strike de 150% SKI com debuff de ATK, seus
seletores de maior dano evitado e a alteração do intervalo/energia de
Paildramon. Não implementar esses candidatos históricos. Fontes canônicas de
```

```
inspiração preservadas na seção anterior; os efeitos e os números são design
original do jogo, não poderes oficiais.
```

```
**Validação:** esta revisão consolida decisões e recalcula as comparações
analíticas; não contém nova simulação bilateral, nem altera o motor versionado.
A conversa relatou uma bateria exploratória independente de 960 batalhas
Ultimate (modelo simplificado, resolução 0,1 s, sem Tamer, nível 1/tamanho 100%,
bosses únicos) antes da ficha final de Paildramon; código e dados dessa bateria
não estão disponíveis entre os arquivos identificados para esta revisão,
portanto não tratá-la como validação reproduzida ou integrada. O teste de
100.000 seleções sintéticas de EHP relatado anteriormente também não é uma
bateria de batalhas nem foi reproduzido aqui. Validar motor com as fichas
vigentes, prioridades, interrupções, cadeias, múltiplos alvos, equipes mistas e
completas, Tamers, níveis e tamanhos variados. Não declarar balanceamento final
ou novas regras de economia aprovadas.
```

```
### 3.29. Revisão 0.41 — Curva universal de XP e progressões distintas (vigente
salvo correções de 3.30)
```

```
**XP4 aprovado:** nível inteiro $N\ge1$; custo do nível N ao N+1:
```

```
$$X(N)=1000\left(1+\frac{N-1}{10}\right)^2=10(N+9)^2.$$
```

```
XP base 1.000, constante de progressão 10, expoente 2. Custo inteiro exato para
níveis inteiros, sem arredondamento necessário. Não é a curva de poder $G(N)=(1+
(N-1)/50)^{1,5}$, que permanece inalterada. Níveis ilimitados; level up
automático. A curva é a mesma régua para conta, Tamer individual e Digimon
individual, mas regras de crédito da XP são independentes. A expressão acumulada
derivada, tomando zero XP acumulada no nível 1, é:
```

```
$$C(L)=\sum_{n=1}^{L-1}10(n+9)^2=\frac{10}{6}[(L+8)(L+9)(2L+17)-
9\cdot10\cdot19].$$
```

```
$C(1)=0$, $C(L+1)-C(L)=X(L)$. Custo acumulado para passar de nível $a$ para
$b\ge a$ é $C(b)-C(a)$, sem descontar progresso parcial. É identidade
matemática, não definição de como inicializar XP de starters. Níveis 5 dos
starters confirmados; tratamento contábil do nível inicial e XP parcial
pendente. Não usar ponto flutuante de precisão insuficiente para cálculos exatos
em níveis muito altos; representação de inteiros grandes e algoritmo de
múltiplos level ups são decisões técnicas a definir. Preservação de excedentes
de XP recomendada anteriormente (XP5), detalhes operacionais pendentes.
```

```
| Nível N | XP(N) |
| ---: | ---: |
| 1 | 1.000 |
| 5 | 1.960 |
| 20 | 8.410 |
| 75 | 70.560 |
| 100 | 118.810 |
| 200 | 436.810 |
| 1.000 | 10.180.810 |
| 10.000 | 1.001.800.810 |
```

```
**XP1/XP8/XP9/XP10 aprovados:** fontes MVP farm comum e Hunt. Seja $x_e$ a
recompensa base de XP definida pelo inimigo/conteúdo e $n_e$ o número de
Digimons elegíveis. Cada um recebe $x_e$ integral, sem divisor; soma de XP dos
Digimons por recompensa $=n_e x_e$. Nenhum bônus de nível ou multiplicador de XP
aprovado. A elegibilidade de derrotados permanece pendente (XP7). A regra
anterior de divisão $x_e/n_e$ foi substituída. T8: apenas Tamer ativo recebe XP;
T12 mesmas fontes. Crédito agregado conta/Tamer conforme 3.30, que substitui a
pendência anterior.
```

```
**Ritmo de referência:** média de três níveis/hora solo sem modificadores no
mapa ideal, equivalendo localmente a $3X(N)$ XP/h ou $X(N)/1200$ XP/s para um
```

```
nível de custo aproximadamente constante. Exatamente, para avançar de N a N+3 em
uma hora partindo de XP parcial zero, são necessários $C(N+3)-C(N)$ pontos de XP
no intervalo. XP/h depende de recompensas, abates, tempo de luta/Hunt e
transições. Os valores de recompensa são definidos por inimigo/conteúdo, não
pelo nível atual do jogador. A curva de recompensas e frequência de Hunt
continuam pendentes; não fixar valor de XP por abate ou garantia de três
níveis/h para toda situação.
```

```
**Interpretação histórica substituída pela equivalência de XP acumulada em
3.30:** nível da conta ≈ soma dos níveis dos Tamers da conta ≈ soma dos níveis
dos Digimons da conta, admitindo pequenas discrepâncias (ex.: iniciais nível 5).
Os níveis são variáveis distintas. Isso não se segue automaticamente da adoção
de X(N), pois C é não linear. Exemplo puramente matemático: dois personagens
partindo do nível 1 que chegam ao nível 20 acumularam $2C(20)$; um personagem
que recebe essa mesma XP acumulada total não chega ao nível 40. Creditar uma XP
base única por abate também não acompanha a XP agregada de vários Digimons
elegíveis. Portanto, não impor igualdade exata, não somar XP e converter
presumindo igualdade de níveis, nem inventar multiplicador/redistribuição conta-
Tamer. Definir contabilização, inicialização, novas aquisições, Jogress e
eventuais diferenças de nível antes da implementação. T13 e passivas fixas
permanecem vigentes.
```

```
**E8–E11:** evolução ordinária exige nível mínimo e materiais; chips genéricos
inicialmente como direção, específicos de elemento/outros materiais e condições
não materiais suportados; valores e condições por linha pendentes. Rookie mínimo
1, starters nível 5, Champion 20, Ultimate 75; Mega 200 provisório, fora do MVP.
A 3 níveis/h a partir do nível 5: 5h até 20; 23h20 até 75; 65h até 200. Não são
tempos garantidos de evolução. Jogress F=1,5 permanece aprovado, requisitos
específicos de fusão ainda em aberto. Nenhuma alteração nas curvas de poder,
combate ou ELN.
```

```
**Histórico de referência:** as imagens da calculadora externa estavam no modo
Tamer. Expressão apresentada para acumulado: $\operatorname{arred}[(50/3)(L^3-
6L^2+17L-12)]$; diferença entre níveis inteiros $50(L^2-3L+4)$. A curva de
Digimon da referência não foi confirmada. A curva escolhida converge para 20% do
custo por nível daquela expressão em níveis altos. Não importar recompensas,
buffs ou parâmetros externos. Propostas anteriores 100/50/2, 1.000/10/5 e
1.000/10/2,35 substituídas. Trilhas por conta/Tamer e coleção temática
registradas qualitativamente no GDD 12.45; sem fórmula de recompensa aprovada.
Esta revisão contém consolidação e identidades analíticas, não execução de
simulação de progressão.
```

```
### 3.30. Revisão 0.42 — XP acumulada, aquisição e aprimoramento (vigente)
```

```
**Correção de XP:** equivalência aproximada entre XP acumulada da conta, soma
das XP acumuladas dos Tamers e soma das XP acumuladas dos Digimons, não soma de
níveis. Para recompensa x e n elegíveis, crédito de x a cada Digimon, n*x ao
Tamer ativo e n*x à conta, separadamente; sem divisão. Ex.: x=100, n=3 => 100
cada e 300 para cada progressão agregada. Curva X(N)=10(N+9)^2 inalterada.
Inicialização de XP, excedentes, retirada/fusão, elegibilidade dos derrotados e
situações sem Tamer ativo permanecem pendentes; equivalência não impõe níveis
iguais.
```

```
**Aquisição (AQ-O1–O7):** 100 DNA de espécie por ovo (mais 1.000 Bits, ECO11 em
3.31), 1 DNA por energia de família alternativa sem Bits; D/C/B/A/S com
probabilidades 0,49/0,30/0,15/0,05/0,01, SS/SSS indisponíveis no MVP. Sorteio de
grade no momento da conversão. Faixas Q15 e fórmula L(g,u) preservadas; eclosão
gratuita em qualquer u (a eclosão instantânea foi substituída pela incubação de
3.35), tamanho permanente. Starter C, s=100%, nível 5. Três mapas de DNA e
quarto mapa de chips/proteções, valores de drop indefinidos. Para sorteios
independentes sem garantia, P(pelo menos um S em k ovos)=1−0,99^k.
```

```
**Aprimoramento:** indexar por destino j=u+1 de 1 a 10. Falha simples
f_j=0,05(j−1), quebra d_j=0,04 max(0,j−5), sucesso p_j=1−f_j−d_j. Portanto +10 é
```

```
0,35/0,45/0,20. Custo por tentativa c_j conforme tabela, não fórmula geométrica.
Para j≥7, c_j=100+50(j−6). Energia consumida em todos os resultados; quebra
protegida regride o nível atual em 1, sem alterar probabilidades. Grade não
altera taxas no MVP.
```

```
| Destino | Energia/tentativa | Sucesso | Falha | Quebra |
```

```
| --- | ---: | ---: | ---: | ---: |
| +1 | 10 | 100% | 0% | 0% |
| +2 | 15 | 95% | 5% | 0% |
| +3 | 25 | 90% | 10% | 0% |
| +4 | 40 | 85% | 15% | 0% |
| +5 | 65 | 80% | 20% | 0% |
| +6 | 100 | 71% | 25% | 4% |
| +7 | 150 | 62% | 30% | 8% |
| +8 | 200 | 53% | 35% | 12% |
| +9 | 250 | 44% | 40% | 16% |
| +10 | 300 | 35% | 45% | 20% |
```

```
**Derivação sem proteção:** para destino m e tentativas independentes, definir
Q_0=1, Q_j=Q_{j−1} p_j/(p_j+d_j). Custo mínimo M_m=Σ c_j. Custo médio
condicionado a alcançar m com o mesmo ovo A_m=Σ c_j/(p_j+d_j), pois a quantidade
de tentativas até o primeiro resultado não neutro é independente de ser sucesso
ou quebra. Custo esperado de uma campanha até sucesso ou quebra B_m=Σ Q_{j−1}
c_j/(p_j+d_j). Recomeçando com novo ovo equivalente +0 após quebra, custo médio
total de energia até obter um +m é R_m=B_m/Q_m; ovos necessários em média 1/Q_m.
Não inclui DNA do ovo nem tempo ou proteção. Com proteção, usar cadeia de Markov
da seção 1.1; não aplicar produto Q_j à política de regressões.
```

```
| Destino | Custo mínimo | Sobrevivência | Custo médio condicionado ao sucesso |
Custo médio incluindo reposições |
```

```
| --- | ---: | ---: | ---: | ---: | ---: |
```

```
| +1 | 10 | 100,00% | 10,00 | 10,00 |
| +2 | 25 | 100,00% | 25,79 | 25,79 |
| +3 | 50 | 100,00% | 53,57 | 53,57 |
| +4 | 90 | 100,00% | 100,63 | 100,63 |
| +5 | 155 | 100,00% | 181,88 | 181,88 |
| +6 | 255 | 94,67% | 315,21 | 332,97 |
| +7 | 405 | 83,85% | 529,50 | 617,87 |
| +8 | 605 | 68,37% | 837,19 | 1.135,12 |
| +9 | 855 | 50,14% | 1.253,85 | 2.116,07 |
| +10 | 1155 | 31,91% | 1.799,31 | 4.182,40 |
```

```
Para +10, Q=0,31905094017094016, A=1.799,3086424, B=1.334,3983705,
R=4.182,3991171, ovos=3,1342957. Custo mínimo 1.155. Para +5, Q=1 e
A=R=181,876075. Valores analíticos calculados com frações exatas; tabela
arredondada apenas na apresentação. Não há simulação de economia nem taxa de
obtenção de energia aprovada. Ovos SS/SSS e Alpha (modificador permanente de
atributos, exemplos não aprovados) são futuros, sem alteração no orçamento
natural ou F vigente.
```

```
### 3.31. Revisão 0.42 — Economia e recursos (ECO1–ECO17, vigente)
```

```
Ver GDD 12.47 para decisões completas. Bits é moeda convencional, obtida por
farm/Hunt. Sem comércio entre jogadores, moeda premium ou Cash Shop no MVP. Bits
e DNA são creditados uma vez por inimigo abatido à conta, não por aliado; XP
segue 3.30. Conversão de ovo: 100 DNA da espécie + 1.000 Bits, sorteio universal
de grade inalterado; conversão alternativa 1 DNA = 1 energia da família, sem
Bits. Eclosão gratuita. Não há novo custo monetário de aprimoramento ou evolução
aprovado.
```

```
| Poção | Cura bruta H | Preço c (Bits) |
| --- | ---: | ---: |
| Small | 50 | 30 |
| Medium | 150 | 75 |
```

```
| Large | 400 | 180 |
| Superior | 1.000 | 375 |
```

```
| Ultimate | 0,5 HP_max | 600 |
```

```
Auto Potion: limiar global t (fração do HP máximo) e poção selecionada para toda
a party; entre combates, para cada aliado vivo com HP_atual/HP_max < t e estoque
disponível, consumir uma poção. Cura efetiva H_ef = min(H, HP_max − HP_atual);
sem ressurreição, sem bônus de T.K. em poção. Uma por aliado elegível por
intervalo; estoque insuficiente não interrompe automaticamente o farm.
Arredondamento e prioridade de consumo quando falta estoque pendentes.
```

```
Indicadores econômicos (derivados, não mecanismos de cobrança): para janela T em
horas, receita bruta R = soma dos Bits creditados pelos inimigos / T, custo
operacional C = soma_i(c_i × quantidade de poções i consumidas)/T, resultado
líquido R−C, percentual operacional = 100 C/R se R>0. Separar farm comum e Hunts
na medição; não misturar parâmetros fictícios históricos com as metas vigentes.
ECO15: 10–25% como faixa de calibração principalmente do early game, sem forçar
despesas ao jogador nem indexar preços ao nível. Referências ECO13/13.1: solo,
100% tamanho, sem buffs/eventos, conteúdo apropriado otimizado, Rookie N=5
R=3.000, Champion N=20 R=9.000, Ultimate N=75 R=24.000 Bits/h de farm comum. Não
interpolar como fórmula de drop; recompensas pertencem ao conteúdo. ECO16: meta
original de 30–60 min para terceiro Digimon, revisada em 3.35 para aquisição do
primeiro ovo sem incubação; ECO17: 30–60 min para chips de Champion, 2–4 h para
chips de Ultimate, metas por evolução sujeitas a validação.
```

```
Com sorteios independentes sem garantia, para grade-alvo de probabilidade p,
número esperado de conversões = 1/p; custos médios de aquisição = 100/p DNA e
1.000/p Bits (ex.: S, p=0,01, 10.000 DNA e 100.000 Bits). Não incluem
aprimoramento ou poções. Para S +10 sem proteção, sob hipóteses 3.30,
multiplicar os custos de aquisição de um S por 1/Q, com Q=0,31905094017, e
adicionar energia esperada R_energia=4.182,3991171 da seção 3.30, sem confundir
energia de família com Bits. Metas de obtenção e consumo de proteção em 3.32;
custo por abate e distribuição de drops a calibrar.
```

```
Complemento vigente em 3.32: metas de DNA/chips/proteções, quantidades de chips,
regra de consumo e parâmetros de bosses de desafio aprovados. Taxas por abate e
integração PvE pendentes. Nenhum simulador modificado nesta revisão.
```

```
### 3.32. Revisão 0.43 — Recursos evolutivos, proteção e duplas de desafio
(ECO18–ECO26)
```

```
Ver GDD 12.48. Metas de produtividade efetiva por conta, sem bônus; não são
função automática do nível. Para o recurso r e janela T em horas, taxa observada
= quantidade creditada / T. Recompensas por abate e Hunt dependem do conteúdo e
das taxas reais de conclusão; não multiplicar recursos por integrante. DNA alvo:
150/h, faixa de referência 100–200/h; tempo equivalente para acumular 100 DNA =
100/taxa horas, central 40 min. Para espécie com k abates/h, drop independente
de probabilidade p e quantidade média condicional q, produtividade esperada = k
p q (somar fontes adicionais se existirem). Preferir drops frequentes e baixa
variabilidade; probabilidades ainda não aprovadas.
```

```
| Desafio | Chips/h | Proteções/h | Intervalo médio de proteção |
```

```
| --- | ---: | ---: | ---: |
```

```
| Rookie | 30 | 1/2 | 120 min |
```

```
| Champion | 45 | 2/3 | 90 min |
```

```
Custo em chips por evolução convencional: Champion 20, Ultimate 90. Tempo
equivalente = custo/taxa: 40 min (20/30) e 120 min (90/45), respectivamente.
Para três Digimon, 2 h e 6 h; proteções esperadas no mesmo período, 1 e 4. Taxas
de proteção aumentam 33,33% e chips 50% entre desafios. Médias não garantem
drops em prazos específicos. Regra ECO24: proteção ativa e disponível é
consumida apenas em rolagem destrutiva, preservando ovo e reduzindo u em 1, piso
0; demais resultados não gastam proteção. Energia por tentativa inalterada.
Ativação e estoque pendentes.
```

```
**Derivação do aprimoramento totalmente protegido:** para destino j=1..10 com
p_j e d_j de 3.30, seja e_j o custo esperado incremental de atingir +j partindo
de +(j−1), com retorno após regressões; e_0=0. Se r_j é o custo esperado de uma
tentativa, então e_j=(r_j+d_j e_{j−1})/p_j. Total desde +0 = soma de e_j. Para
energia, r_j=c_j; para proteções, r_j=d_j; para número de tentativas com risco,
r_j=1 se j≥6 e 0 nos demais casos. Sob proteção ilimitada ativa em todas as
etapas de risco e tentativas independentes, resultados calculados: 3.023,7458879
energia, 1,739787477 proteções e 13,23514428 tentativas de risco esperadas para
+10. Probabilidade de não precisar de proteção = Q_10=0,31905094 (3.30). Com
estoque finito, incluir quantidade restante no estado; não há garantia de
sucesso sem reposição. Os valores não incluem custo do ovo nem tempo de
aquisição.
```

```
**Bosses de desafio em dupla:** Rookie → Greymon e Garurumon, Champion nível 20;
Champion → dois Ultimate convencionais nível 75, espécies pendentes. Cada membro
possui s=130% (Q=1,3), estágio um acima do desafio. Fórmula natural inalterada:
B=200 G(N) E (s/100) F_f. Com F_f=1 e E=1,5/2,25, orçamento por membro de
referência = 632,2418455 / 2.284,7221247, respectivamente; total da dupla =
1.264,483691 / 4.569,444249. Para comparação, três formas convencionais do
estágio anterior, mesmo nível e s=100%, possuem orçamento total de 972,6797623 /
3.514,957115. Razão 1,3 em ambos os casos, não equivalência de poder efetivo.
Não aplicar novo fator de boss sem aprovação. Ordem, habilidades e parâmetros
próprios de inimigos a validar; não se alteram bosses do farm comum. A antiga
hipótese de boss único Ultimate nível 15 não é vigente. Nenhuma simulação destas
duplas executada nesta revisão.
```

```
### 3.33. Revisão 0.43 — Complemento: saldos iniciais e armazenamento (ECO27–
ECO31)
```

```
Ver GDD 12.49. Condições iniciais aprovadas para criação de conta:
```

```
| Recurso | Saldo inicial |
| --- | ---: |
| Bits (ECO27) | 1.000 |
| Small HP Potion (ECO28) | 20 |
| Medium, Large, Superior e Ultimate HP Potion (ECO29) | 0 de cada |
| DNA por espécie (ECO29) | 0 |
| Energia por família (ECO29) | 0 |
| Chips evolutivos (ECO29) | 0 |
| Proteções de ovos (ECO29) | 0 |
```

```
ECO30: cada recurso possui saldo compartilhado por conta, não por Tamer ou
Digimon. Para um recurso r, a contabilização é saldo atual = saldo inicial +
créditos acumulados − débitos acumulados; conversões e consumo debitam o estoque
correspondente, sem duplicar créditos por integrante. A troca de Tamer ou
Digimon não reinicializa saldos. A XP individual e agregada mantém as regras de
3.30. ECO31: sem teto de armazenamento de game design para os recursos listados;
não aplicar truncamento por capacidade nem inferir limites para ovos ou coleção
a partir de ECO31; INV2/INV5 os definem em 3.35. Saldos insuficientes não
autorizam consumo a descoberto. Permanecem as regras de aquisição, preços,
consumo e proteção de 3.30–3.32. Detalhes da interface, gestão de inventário e
implementação numérica a definir.
```

```
Nenhuma nova constante de combate, alteração de curva de XP ou simulação nesta
atualização. Calibração PvE permanece pendente.
```

```
### 3.34. Revisão 0.44 — Trilhas de recompensas e contabilização offline (PROG1–
PROG20)
```

```
Ver GDD 12.50 para decisões completas, jornada ideal, disponibilidade de Tamers
e tabela canônica. Curva de XP X(N)=10(N+9)^2 e crédito agregado de 3.30
permanecem. PROG2: marcos da conta M_A={10,20,...,100}; PROG3: marcos de cada
Tamer M_T={25,50,75,100}. PROG5: resgate manual e não expirável, uma vez por
```

```
conta/marco ou conta/Tamer/marco, somente se nível atual >= marco e ainda não
resgatado; persistir registro do resgate junto ao crédito. Não gerar recompensas
novamente ao trocar Tamer ou ao reconectar. Nenhum escalonamento de passiva por
nível. Recompensas aprovadas:
```

```
| Nível conta | Bits | Small | Medium | Large | Chips | Proteções |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 0 | 20 | 0 | 0 | 0 | 0 |
| 20 | 2.000 | 0 | 0 | 0 | 0 | 0 |
| 30 | 0 | 0 | 0 | 0 | 10 | 0 |
| 40 | 0 | 0 | 20 | 0 | 0 | 0 |
| 50 | 5.000 | 0 | 0 | 0 | 0 | 0 |
| 60 | 0 | 0 | 0 | 0 | 20 | 0 |
| 70 | 0 | 0 | 0 | 20 | 0 | 0 |
| 80 | 10.000 | 0 | 0 | 0 | 0 | 0 |
| 90 | 0 | 0 | 0 | 0 | 30 | 0 |
| 100 | 0 | 0 | 0 | 0 | 0 | 1 |
| Nível Tamer | Bits | Chips | Ovo A do parceiro |
| ---: | ---: | ---: | ---: |
| 25 | 2.000 | 0 | 0 |
| 50 | 0 | 10 | 0 |
| 75 | 5.000 | 0 | 0 |
| 100 | 0 | 0 | 1 |
```

```
Totais por conta: 17.000 Bits, 60 poções, 60 chips, 1 proteção; por Tamer: 7.000
Bits, 10 chips, 1 ovo A. Parceiros Tai/Agumon, Matt/Gabumon, Davis/V-mon,
Ken/Wormmon, Takato/Guilmon, Henry/Terriermon, T.K./Patamon, Kari/Salamon.
Trilha de Tamer não dá proteção no nível 100. Totais combinados para oito Tamers
completos: 73.000 Bits, 140 chips, 60 poções, uma proteção e oito ovos A.
Entrega +0 sem custo de conversão é proposta de implementação a confirmar; grade
A garantido. Sem bônus de coleção no MVP (PROG7); aquisição de Tamers fora do
MVP (PROG10).
```

```
**Offline (PROG11–PROG20):** apenas farm convencional, sem
Hunts/bosses/energia/skills. Fator de recompensa m_off=0,5 e cota diária H=6 h
por conta. Para intervalo dentro do mesmo dia do servidor, seja h_usado o tempo
de farm offline já utilizado e t_desconectado o tempo desconectado disponível.
Se estava farmando ao desconectar, o tempo efetivo é limitado por:
```

```
$$t_{off}=\min(t_{desconectado},\max(0,6-h_{usado}),t_{derrota})$$
```

```
Tempos em horas; t_derrota=+infinito se não houver derrota; se não estava
farmando, t_off=0. Atualizar h_usado pelo tempo efetivo, não pela recompensa
equivalente. Renovação diária em horário fixo do servidor, sem transferência de
saldo; sessões que atravessam a renovação precisam de contabilização por dia.
Derrota integral encerra o farm, mesmo se ainda houver cota. Sem reinício
automático. Horário exato e tratamento de fronteiras de sessão a homologar.
```

```
Para recompensa convencional bruta x obtida no intervalo, crédito quantitativo
alvo x_off=0,5x. Para XP por abate k de base x_k e n_k elegíveis, cada elegível
recebe 0,5x_k; conta e Tamer ativo recebem separadamente 0,5 n_k x_k. Somar os
créditos; não multiplicar novamente por tamanho da equipe. Bits/DNA e outros
drops por inimigo seguem ECO14; não contar recompensas de bosses. Curva X não
muda. Recompensas de marcos são independentes da redução offline: esta redução
refere-se ao farm, não ao prêmio único de nível.
```

```
**Inteiros e raridade (proposta a homologar):** preservar frações internas para
XP, Bits, DNA e chips, evitando truncamento por abate. Para drop unitário de
proteção, retenção Bernoulli com p=0,5; valor esperado de créditos = metade dos
drops convencionais. Precisão e arredondamento finais pendentes. Se a taxa
convencional de proteção for r por hora, taxa esperada offline = r/2; não usar
diretamente taxa que inclua boss. A redução é de recompensas brutas, não da
quantidade de poções usadas: com receita convencional B e consumo de poções de
```

```
valor C, saldo econômico equivalente offline = 0,5B−C, sem presumir compra
automática. Pode ser negativo. Poções debitadas integralmente do estoque; sem
consumo em batalha. A derrota interrompe farm. Créditos automáticos ao
reconectar com relatório (PROG20), sem duplicação por reconexões; detalhes
técnicos a homologar.
```

```
Premium futuro: m_off=1 como possibilidade paga; sem alteração aprovada da cota
ou da disponibilidade de bosses. Sem cash shop no MVP. As metas 3 níveis/h e
3.000/9.000/24.000 Bits/h continuam referências online conforme condições
anteriores; 6h offline equivalem a 3h de recompensas convencionais brutas sob as
mesmas condições, não garantem 9 níveis. Nenhuma nova simulação ou mudança de
constantes de combate nesta revisão.
```

```
### 3.35. Revisão 0.45 — Inventário e incubação (INV1–INV17)
```

```
Ver GDD 12.51 para a totalidade das regras aprovadas. Não alterar distribuição
de grade, faixas, custos e probabilidades de aprimoramento nem XP. INV10–12
substituem eclosão imediata de AQ-O6; gratuidade e tamanho permanente
permanecem. INV15 revisa ECO16: tempo-alvo de aquisição de primeiro ovo = 30–60
min, excluindo incubação.
```

```
| Grade g | Índice | Energia de reciclagem R(g) | Duração vigente T(g), minutos
| T(g), segundos |
| --- | ---: | ---: | ---: | ---: |
| D | 0 | 10 | 30 | 1800 |
| C | 1 | 20 | 80 | 4800 |
| B | 2 | 30 | 210 | 12600 |
| A | 3 | 50 | 540 | 32400 |
| S | 4 | 100 | 1440 | 86400 |
```

```
Escala de referência para construção da tabela: T_ref(g)=30×48^(g/4) minutos;
usar os valores discretos aprovados acima, não a expressão contínua. Não
extrapolar para SS/SSS. Reciclagem: para conjunto de ovos elegíveis S_f da
família f, crédito de energia = soma de R(g_i) para i em S_f. R independe do
aprimoramento u; não reembolsar Bits, DNA ou energia anterior. Remover os ovos
reciclados; favoritos e ovos em incubação não são elegíveis. Sem eliminação de
Digimon implementada no MVP; compensação futura não definida.
```

```
Capacidade: 0 <= n_mochila <= 100, 0 <= n_incubando <= 1 inicialmente.
Incubadoras adicionais futuras sem quantidade/custo aprovados. O ovo em
incubação não integra n_mochila. Iniciar incubação reduz n_mochila em 1 e
aumenta n_incubando em 1, sem custo adicional e sem permitir retirada,
reciclagem ou aprimoramento durante o processo. Para início em t0, conclusão em
t0+T(g); tempo restante = max(0,T(g)−(t−t0)), em unidades coerentes de tempo
real. Cota offline de farm, fator m_off e interrupção por derrota não reduzem
nem interrompem incubação. Conclusão libera incubadora e entrega um Digimon à
coleção ilimitada automaticamente, não à party. Preservar grade original e
sorteio de tamanho segundo 3.30; nível inicial de não-starter e precisão
permanecem pendentes. Persistência e idempotência a homologar.
```

```
Conversão de DNA em ovo: se n_mochila=100, negar sem debitar DNA ou Bits; se
houver espaço e recursos suficientes, manter 100 DNA + 1000 Bits e sorteio de
grade vigente. Recompensa de marco que conceda ovo permanece não resgatada
enquanto não houver vaga. Farm continua acumulando recursos normalmente. Ovos em
incubação não impedem conversão se n_mochila<100. Tempo de disponibilização de
um novo Digimon = tempo de aquisição do ovo + eventual espera por incubadora
livre + duração T(g). Com incubadora livre e aquisição inicial em 30–60 min, D:
60–90 min; C: 110–140 min; B: 240–270 min; A: 570–600 min; S: 1470–1500 min. Não
representam garantia nem simulação.
```

```
Coleção ilimitada e duplicatas permitidas por identidade individual. Party: até
três formas atuais distintas. Quando evolução gerar duas formas iguais, comparar
lexicograficamente K=(N,s,r_grade), com N nível, s tamanho persistente e r_grade
ordem D<C<B<A<S. Se K1<K2, desequipar 1; se K1>K2, desequipar 2; se K1=K2,
```

```
desequipar ambos. Não usar outros desempates. A operação não destrói indivíduos,
nem altera XP, atributos ou recursos além do custo normal da evolução. Não
bloquear evolução nem mostrar aviso prévio; exibir pop-up obrigatório de motivo
após remoção. Preservar slots dos demais. Grade usado só no desempate, não como
novo multiplicador de atributos.
```

```
Presets MVP: referências a identidades individuais, formação, ordem de skills,
Tamer, tipo de poção, limiar global e estado de auto potion. Aplicação
exclusivamente fora de combate. Validar regra de formas distintas ao aplicar;
tratamento de presets inválidos, número e interface a homologar. Demais regras
de C16 e ECO9–10 preservadas.
```

```
Sem novas constantes de combate ou simulações. Próxima frente: homologação de
regras e balanceamento integrado; dependência das tabelas reais PvE e
homologação técnica de offline, economia, inventário e presets. Ver GDD 13.
```

```
### 3.36. Revisão 0.46 — BAL, Jogress e referência de combate do Mapa 1
```

```
**Estado:** regras conceituais aprovadas e fichas de referência conforme GDD
12.52. Esta seção prevalece sobre referências históricas conflitantes.
```

# `#### Ajustes de homologação — BAL1–BAL4 (aprovados)` 

```
- **BAL1:** todos os Digimon eclodidos começam no nível 1; starters continuam
nível 5. Jogress segue sua regra própria de herança, não eclosão.
- **BAL2:** em combate vencido, cada integrante que começou o combate vivo
recebe integralmente a XP base, mesmo que seja derrotado durante a luta. Quem já
estava derrotado no início não recebe XP desse combate. Conta e Tamer ativo
recebem a soma dos créditos efetivos conforme XP9/XP10 e regras de offline. Não
inferir XP de derrota.
```

```
- **BAL3:** tamanho individual persistido com duas casas decimais, utilizado nos
atributos e no desempate INV13. Convenção exata de arredondamento de empates de
meia unidade da última casa a homologar.
```

```
- **BAL4:** checkbox de proteção antes da tentativa de aprimoramento. Se
desmarcada, exigir pop-up de confirmação antes de tentar sem proteção. Se
marcada e estoque insuficiente, mostrar pop-up de aviso; não executar tentativa
desprotegida silenciosamente. Se o jogador optar por prosseguir sem proteção,
aplicar confirmação de tentativa desprotegida. Proteção consumida somente se
impedir quebra, com regressão de um nível conforme ECO24; energia paga em cada
tentativa executada. Não consumir recursos ao cancelar. Fluxo de interface e
atomicidade a homologar.
```

# `#### Jogress — J1–J12 (alinhamentos concluídos)` 

```
- **J1:** Paildramon conserva ficha final de 12.44/3.28 e F=1,5. Orçamento
natural de referência 675 no nível 1, tamanho 100%; não aplicar F novamente ao
dano. Multiplicador de outras formas excepcionais a definir.
```

```
- **J2:** fusão permanente e irreversível, os dois componentes deixam de existir
como unidades utilizáveis; preservar a proveniência da fusão (incluindo grades
dos componentes), sem reutilizá-los. Não há separação no MVP.
```

```
- **J3:** Paildramon ocupa uma única posição de combate. Ocupação configurável
por forma para futuras Jogress, não generalizar uma posição para todas.
- **J4:** XP acumulada individual do resultado = média aritmética das XP
acumuladas dos componentes, incluindo progresso parcial. Determinar nível pela
curva universal e conservar o resto de XP parcial. Não somar níveis. XP da conta
e dos Tamers não diminui nem recebe novo crédito pela operação.
- **J5:** tamanho resultante = média aritmética dos tamanhos individuais,
arredondada a duas casas decimais; não há bônus de tamanho além da fórmula
natural. Ex.: 100% + 160% → 130%.
```

```
- **J6:** grade resultante = menor grade cujo intervalo natural inclusivo contém
o tamanho resultante. Não herdar automaticamente o menor grade dos componentes.
Guardar grades dos componentes como proveniência; grade do resultado usado em
INV13. D 80–110%, C 110,01–122%, B 122,01–135%, A 135,01–148%, S 148,01–160%
(faixas de classificação de Jogress, NÃO novas faixas de eclosão). SS 160,01–
```

```
170% e SSS 170,01–180% somente quando disponíveis futuramente. Ex.: SSS 180% + D
110% → 145%, A, exemplo futuro. Grade não é multiplicador de poder.
- **J7:** ExVeemon e Stingmon, ambos Champion nível >=75, fora de combate; sem
boss específico ou materiais exclusivos no MVP.
```

```
- **J8:** custo mínimo universal em chips = custo convencional de evolução para
o estágio de destino × número de componentes (pode haver requisitos adicionais
em futuras fusões). Paildramon custa exatamente 180 chips (2 × 90), sem Bits nem
outros materiais. Os 40 chips das duas evoluções anteriores são independentes;
total de 220 chips desde os dois Rookie. Não generalizar a disponibilidade de
fusões com mais de dois componentes.
```

```
- **J9:** sucesso determinístico (100% se requisitos satisfeitos), prévia do
resultado, materiais e aviso de irreversibilidade antes da confirmação.
- **J10:** rejeitada a proposta de registro histórico adicional da XP descartada
pela média. Não criar saldo ou contabilização extra dessa XP; a soma das XP dos
Digimon atuais pode divergir da XP da conta/Tamers após Jogress. Preservar a XP
destas duas progressões sem ajuste retroativo. Não confundir proveniência da
fusão com contabilidade da XP não herdada.
```

```
- **J11:** componentes retirados da formação, referências aos componentes nos
presets invalidadas, Paildramon entregue à coleção e equipado manualmente. Não
substituir automaticamente referências ou slots; validar a transação fora de
combate.
```

```
- **J12:** quantidade ilimitada de Jogress na coleção; INV7 permanece, formas
idênticas não podem coexistir na mesma party. Sem limite de fusões por conta.
```

```
A fusão deve ser atômica: verificar requisitos, consumir componentes e chips e
entregar uma única instância. Precisão interna da XP quando a média gerar
fração, tratamento de favoritos e estado de HP após a fusão ainda não
especificados. Não criar regra adicional sem aprovação.
```

```
#### PvE — PVE1–PVE14 (Mapa 1)
```

```
- **PVE1:** inimigos e jogadores compartilham a mesma definição por forma,
orçamento, distribuição, atributos, nível, tamanho, afinidade, intervalos,
energia, habilidades e fórmulas. Não criar multiplicador oculto exclusivo de
inimigos. Parâmetros do encontro (nível, tamanho, quantidade, passivas
aplicáveis e configuração explícita) podem variar. Farm convencional permanece
só com básicos e sem barra; Hunts/bosses usam combate avançado; offline mantém
exclusão de bosses.
```

```
- **PVE2:** composição, formação e ordem de skills sorteadas independentemente
por padrão; conteúdo explicitamente desenhado pode sobrescrever a geração. A
formação e a ordem de skills permanecem independentes, conforme C16.
```

```
- **PVE3/PVE4:** três espécies Rookie por cada um dos três mapas convencionais
do MVP, nove novas espécies no total, sem impor esse limite aos desafios/bosses.
Mapa 1 (floresta): Tentomon (Vaccine), Palmon (Data), Betamon (Virus). Catálogo
nominal de referência `digimons.md`; receitas do catálogo não definem regras do
jogo. Spritesheets não inspecionados aqui. Mapas 2/3 e chefes ainda a definir.
- **PVE5:** encontros convencionais sem formas repetidas, exceto exceções
explicitamente desenhadas. Para as três espécies, há 7 subconjuntos não vazios,
15 formações consecutivas distintas e 51 configurações com ordens de skills
independentes. Pesos das espécies dentro de cada tamanho de encontro ainda a
definir/homologar.
```

```
- **PVE6/PVE14:** antes da primeira eclosão da conta, probabilidades do farm
Mapa 1 de 1/2/3 inimigos = 80%/20%/0%; após a primeira eclosão, marco
permanente, 35%/50%/15%. Médias de 1,2 e 1,8 inimigo por encontro. Não exigir
equipar o Digimon para alterar a distribuição. Não extrapolar a outros mapas sem
aprovação.
```

```
- **PVE7/PVE12/PVE13/PVE13.1/PVE13.2:** primeiro boss da floresta definitivo
para esta referência de design: Goblimon na posição 1, Impmon na posição 2,
ambos Rookie nível 5, tamanho 100%; sequência de skills Impmon → Goblimon,
energia inicial 60/100 para cada lado. Substitui tamanho 90% candidato e
formação/ordem provisórias. Energia pré-carregada explicitamente aprovada para
esse encontro, não para todas as Hunts. Não programar derrota obrigatória.
Recompensas, spawn, níveis/tamanhos dos encontros comuns e integração com
tutorial ainda a calibrar; não confundir com duplas de desafio ECO25–26.
```

```
#### Direção das cinco linhas — PVE8–PVE11 e Betamon
```

```
| Linha Rookie → Champion → Ultimate | Identidade e habilidades qualitativas |
|---|---|
```

```
| Tentomon → Kabuterimon → MegaKabuterimon (AtlurKabuterimon) | Tanque; dano
elétrico individual Rookie; Champion dano e supressão temporária da energia
gerada pelo time inimigo; Ultimate drenagem imediata da energia acumulada mais
supressão temporária. Não interromper sequência de skills já iniciada por
drenagem. |
```

```
| Palmon → Togemon → Lillymon | Suporte ofensivo. Palmon DoT leve; Togemon DoT +
redução de cura recebida enquanto ativo, sem redução de escudo. Lillymon DoT que
ignora escudos, redução de cura e conversão de parte da cura prejudicada em cura
do próprio time. Temptation é nome sugerido, não aprovado. Distribuição de cura,
overheal e números pendentes. |
```

```
| Betamon → Seadramon → MegaSeadramon | DPS; básicos rápidos no Rookie,
transição progressiva para maior dependência de SKI e dano direto na evolução.
Não implica redução obrigatória de dano absoluto ao evoluir. |
```

```
| Impmon → Devimon → Mephistomon | DoT ofensivo individual no Rookie, coletivo
no Champion, foco no último inimigo vivo (backline) na aplicação do Ultimate.
Enquanto Mephistomon estiver vivo e o alvo vivo sob seu DoT, apenas os próprios
ataques básicos de Mephistomon redirecionam para esse alvo; demais aliados e
seletores de skills não se alteram. Retorno ao alvo convencional na expiração ou
derrota do alvo. |
```

```
| Goblimon → Ogremon → Etemon | Bruiser controlador HP/ATK, intimidação por
redução de ATK individual; Champion dano direto + redução individual; Ultimate
redução de ATK coletiva inspirada em Love Serenade. |
```

```
As identidades/linhas são diretrizes de desenvolvimento. Nenhuma ficha numérica
Champion/Ultimate nova aprovada. Gottsumon e Floramon foram alternativas de boss
não selecionadas; não integram Mapa 1. Impmon volta ao elenco como boss, não
starter; forma de aquisição de DNA de bosses a definir, não presumir drops nem
mudar as fontes econômicas já aprovadas. As cinco linhas usam as fichas
compartilhadas PVE1.
```

```
#### Cinco Rookie — D52–D56, D55.1–D55.3
```

```
Referência de trabalho nível 1, tamanho 100%, orçamento 200 e coeficiente de
básico 1; atributos HP/ATK/SKI/DEF. Tempos em segundos. As mudanças D55.1–D55.3
de Impmon e a configuração do boss receberam aprovação explícita; as demais
quatro fichas são referências de continuidade da rodada, não houve ratificação
nominal separada de D52–D54/D56. Não reequilibrar fichas anteriores
automaticamente.
```

```
| Forma | Afinidade | HP/ATK/SKI/DEF | Básico / energia | Skill | Efeito |
Execução / aplicação |
```

```
|---|---|---|---|---|---|---|
```

```
| Tentomon (D52) | Vaccine | 75/35/35/55 | 1,8 / 12 | Super Shocker | Dano
linear 180% SKI (63 brutos ref.), primeiro inimigo vivo | 1,3 / 0,8 |
```

```
| Palmon (D53) | Data | 55/45/65/35 | 1,4 / 16 | Poison Ivy | DoT 5% HP máximo
do primeiro inimigo vivo por tick de 1 s; duração ELN ref. 5 s, teto assintótico
10 s, K0=65 | 1,2 / 0,8 |
```

```
| Betamon (D54) | Virus | 50/60/50/40 | 1,4 / 10 | Electric Shock | Dano linear
170% SKI (85 brutos ref.), primeiro inimigo vivo | 1,4 / 0,9 |
```

```
| Impmon (D55.1–D55.3) | Virus | 50/55/70/25 | 1,5 / 15 | Night of Fire | DoT 8%
HP máximo do primeiro inimigo vivo por tick de 1 s; duração ELN ref. 6 s, teto
assintótico 12 s, K0=70 | 1,2 / 0,8 |
```

```
| Goblimon (D56) | Virus | 70/65/30/35 | 2,0 / 10 | Goburi Intimidation (nome de
trabalho) | Redução ATK efetivo primeiro inimigo vivo, ELN intensidade ref. 35%,
teto assintótico 70%, K0=30, duração fixa 5 s; sem dano direto | 1,3 / 0,8 |
```

```
D55.1 substitui 55/50/65/30 por 50/55/70/25; D55.2 substitui K0=65 por K0=70
para preservar referência; D55.3 substitui 10% por 8% HP máximo por tick. Não
confundir K0 (por habilidade/forma) com constante universal. DoTs Rookie não
```

```
ignoram escudo, não causam dano direto na aplicação; somente duração escala com
SKI pela ELN H13. Dano por tick mitigado por DEF e afinidade, conforme H9. Cinco
ticks de Palmon totalizam 25% e seis de Impmon 48% brutos de HP máximo; 92% a
mais para Impmon nesse cenário completo, não dano garantido em combate.
```

```
**H15 pendente de ratificação:** convenções experimentais: aplicações
independentes cumulativas; primeiro tick 1 s após aplicação; tick no instante de
expiração se coincidente; mitigação recalculada a cada tick; persistência após
derrota do aplicador; inicialmente sem cap artificial de stacks. A
cumulatividade e o modelo H9/H13 preexistentes permanecem; detalhes de
concorrência, snapshot e limites devem ser homologados. Não elevar convenções
experimentais a regras aprovadas.
```

# `#### Notação e verificações analíticas` 

```
XP acumulada mínima para nível N (N inteiro >=1): A(N)=10 Σ_{k=1}^{N−1}(k+9)² =
10[(N+8)(N+9)(2N+17)/6 − 285]. Se os componentes tiverem XP acumulada X1 e X2,
X_J=(X1+X2)/2; N_J=max{N: A(N)<=X_J}; XP parcial = X_J−A(N_J). Não creditar
novamente XP, não criar registro de diferença. Tamanho s_J=round((s1+s2)/2,2).
Grade = primeiro intervalo natural inclusivo contendo s_J, na ordem D<C<B<A<S
(SS/SSS futuros). Paildramon B=200 G(N_J)×2,25×s_J/100×1,5. Custos C_J>=n
C_destino; Paildramon C_J=180. Para dois Champion iguais em nível e tamanho,
orçamento somado 600 em referência vs 675 da fusão (+12,5%); três Ultimate
comuns 1350 vs 1575 com Paildramon (+16,67%), não resultado de combate.
```

```
PVE14: probabilidade ponderada de qualquer desfecho = Σ p_k P(desfecho|k),
k=1,2,3. Antes eclosão p=(0,80;0,20;0); depois p=(0,35;0,50;0,15). E[k]=1,2 e
1,8 respectivamente. Não confundir 1−P(vitória) com derrota se empates
existirem. Energia inicial específica do boss mapa 1 E_A(0)=E_B(0)=60, barra
máxima 100; demais regras de carga, consumo e pausa permanecem vigentes. Não
aplicar energia inicial ao farm comum. PVE1: mesma função de atributos e skill
para qualquer controlador.
```

```
DoT Rookie: por aplicação j, duração D_j=D_ref ELN(SKI_eff,K0,N), tick bruto = p
HPmax_alvo (p=0,05 Palmon, 0,08 Impmon); aplicar os fatores universais de
mitigação, afinidade e escudo. H15 experimental: ticks inteiros a partir de +1s
até duração inclusiva, reavaliando mitigação, sem dano inicial. Não aplicar
multiplicador SKI adicional ao tick. Goblimon: redução ATK = 0,35
ELN(SKI_eff,30,N), duração 5 s fixa, teto 0,70; usar regra vigente de debuffs
não cumulativos. Fichas da rodada acima, K0 específico de habilidade. Não
alterar curva ELN nem orçamento universal.
```

# `#### Evidências de balanceamento e limites` 

```
O histórico conversacional reportou experimentos com cinco fichas, duplas e
trios, com oito Tamers e sem Tamer de controle; resultados anteriores não foram
reexecutados nem auditados nesta revisão. O motor v0.38 original está
disponível, mas a adaptação e os registros brutos das novas baterias não foram
localizados nos arquivos acessíveis nesta consolidação. Não tratar números
reportados como certificação reproduzível. O boss escolhido foi relatado com 18
vitórias, 12 derrotas e 2 empates dos jogadores em 32 configurações (8 por
dupla: 2 Tamers canônicos × 2 formações × 2 sequências), incluindo 0/8 para
Adventure 02, 6/8 Adventure, 8/8 Tamers e 4/8 Esperança e Luz. O responsável
aceitou a dificuldade inicial de Adventure 02, considerando seu acesso posterior
a Jogress; não estabelecer derrota obrigatória, nem inferir que a Jogress seja
obtida antes do nível 75. Testar novamente em nível maior e com terceiro
integrante. Resultados de controle e simulações de farm anteriores ficam como
relatos exploratórios, não parâmetros de código.
```

```
Recalcular farm com pesos de PVE14, registrando vitórias/derrotas/empates
separadamente e HP persistente, poções, XP/h, Bits/h, DNA/h e evolução temporal.
Homologar simetria, DoT, concorrência, precharge e ordem de skills. Calibrar
bosses e drops sem reabrir economia aprovada automaticamente. Próximo
recomendado: desenvolver as cinco fichas Champion e depois Ultimate destas
```

```
linhas (inclusive mecânicas de energia, antissustentação e redirecionamento de
básicos), então partir para o elenco do Mapa 2/3 em coordenação com a vertical
de mapas e UI. A recomendação de ordem de trabalho não é aprovação de novas
fichas.
```

```
### 3.37. Revisão 0.47 — Vitalidade, Champions, sustentação e economia
```

```
**Autoridade:** decisões do responsável nas rodadas posteriores à rev_0.46,
consolidadas em 03/12/2026. Esta seção prevalece em caso de conflito com todas
as seções anteriores, que são mantidas como histórico. Não interpretar a menção
histórica de HP como quarto atributo, H15 pendente ou fichas Champion ainda não
aprovadas como regra vigente.
```

# `#### VIT1 — Vitalidade e HP derivado (aprovado)` 

```
- Os quatro atributos naturais, nesta ordem de fichas, são VIT (Vitalidade),
ATK, SKI e DEF. O antigo primeiro valor das fichas HP/ATK/SKI/DEF passa a ser
VIT, sem redistribuição. HP atual e HP máximo são recursos derivados, não
atributos adicionais nem parcelas do orçamento.
```

```
- $B=200\,G(N)\,E\,(s/100)\,F_f$, $G(N)=(1+(N-1)/50)^{1,5}$, $C_{i,nat}=B D_i$,
$\sum D_i=1$ para VIT, ATK, SKI e DEF. E = 1/1,5/2,25; F=1 normalmente e 1,5
para Paildramon. Preservar os quatro valores de referência, nível, tamanho e
distribuições. Não aplicar tamanho ou estágio duas vezes.
```

```
- $K_{HP}=2$ universal; $HP_{max}=K_{HP}\times VIT_{efetiva}$. Ex.: Greymon VIT
100 → HP máximo 200 no nível 1 e tamanho 100%; Paildramon VIT 175 → 350. Aplica-
se simetricamente a todas as formas de jogadores e inimigos, inclusive Ultimate
e bosses, sem bônus exclusivo. Os atributos e coeficientes de ATK/SKI/DEF,
mitigação, afinidades, energia e tempos não mudam automaticamente.
```

```
- Fração de HP, EHP, seleção de menor % HP, DoT percentual, limite de cura e
Ultimate Potion usam HP máximo/atual derivados conforme a respectiva regra. DoT
permanece baseado no HP máximo real do alvo, sem redução de coeficientes nesta
revisão; monitorar bosses e múltiplas aplicações. Cura e escudo continuam
escalando com SKI, não com VIT, salvo regra específica futura. Não multiplicar
automaticamente todas as curas ou escudos.
```

```
- Implementação pendente: migração de HP salvo (proposta: preservar a fração de
HP, zero permanece zero), atualização de HP atual em evolução/nível/fusão,
precisão/arredondamento, UI, offline, testes, persistência. A revisão altera a
especificação, não certifica implementação no jogo. Recalibrar ritmo de farm,
XP/h, Bits/h, DNA/h, materiais/h, consumo de poções e tutorial; não mudar curva
de XP ou requisitos evolutivos por consequência automática.
```

# `#### D57–D61 — Cinco Champions do Mapa 1 (aprovados)` 

```
Referência: nível 1, tamanho 100%, orçamento 300 (VIT/ATK/SKI/DEF), HP máximo =
2 VIT. Intervalo básico, execução e aplicação em segundos; energia por ação
básica. Uma skill por forma, efeitos múltiplos permitidos por H14 a partir de
Champion. Dano direto mitigado conforme M2 e afinidades. Nomes de golpes
adaptados ao DMI.
```

```
| ID/Forma | Afinidade | VIT/ATK/SKI/DEF | Básico/energia | Skill e efeito |
Execução/aplicação |
```

```
|---|---|---|---|---|---|
```

```
| D57 Kabuterimon | Vaccine | 110/60/50/80 | 1,8 / 12 | Electro Shocker: dano
160% SKI ao primeiro inimigo vivo; suprime 50% da geração individual de energia
desse mesmo alvo, duração ELN ref. 5 s, mínimo 1 s, teto assintótico 10 s, K0=50
| 1,5 / 1,0 |
```

```
| D58 Togemon | Data | 80/65/105/50 | 1,6 / 15 | Needle Spray: DoT 8% HP
máximo/tick de 1 s, primeiro inimigo vivo, redução fixa de 50% da cura recebida
pelo mesmo alvo enquanto veneno ativo; duração comum ELN ref. 5 s, mínimo 1 s,
teto 10 s, K0=105; sem dano inicial nem redução de escudo | 1,4 / 0,9 |
```

```
| D59 Seadramon | Data | 80/75/95/50 | 1,6 / 20 | Ice Arrow: dano linear 200%
SKI ao primeiro inimigo vivo; sem efeito adicional | 1,5 / 1,0 |
```

```
| D60 Devimon | Virus | 75/80/110/35 | 1,6 / 15 | Death Claw: DoT 8% HP máximo
de cada inimigo vivo/tick de 1 s, todos os inimigos vivos na aplicação, duração
```

```
ELN ref. 6 s, teto assintótico 12 s, K0=110; sem dano direto inicial | 1,5 / 1,0
|
```

```
| D61 Ogremon | Virus | 105/100/50/45 | 2,1 / 10 | Pummel Whack: dano linear
140% SKI ao primeiro inimigo vivo; se sobreviver, ATK reduzido (ELN intensidade
ref. 30%, teto 60%, K0=50), duração fixa 5 s | 1,5 / 0,9 |
```

```
Para D57/D58, duração = max(1 s, 5 s × F_ELN(r)), com H13 e teto assintótico 10
s; não usar nova curva de ELN. D57 corrige a direção qualitativa de 12.52/3.36:
supressão é individual, não coletiva; a futura drenagem do Ultimate ainda não
tem números aprovados. Seadramon gera 12,5 energia/s teóricos em básicos
contínuos, maior que os demais Champions vigentes; não confundir com energia por
segundo de combate total. Devimon tem menor DEF natural entre os 13 Champions,
preservando fragilidade e nicho multialvo. Nenhuma nova ficha Ultimate dessas
cinco linhas aprovada.
```

# `#### D62 — Sustentação de Esperança e Luz (aprovado)` 

```
Multiplicar exclusivamente os coeficientes de cura/escudo das quatro formas por
1,5. Preservar atributos, afinidade, básicos, energia, seletores, tempos, dano
direto e duração dos escudos. Não aplicar bônus global nem automaticamente às
formas Ultimate.
```

```
| Forma | Skill | Coeficiente anterior | Coeficiente vigente | Resultado bruto
de referência (nível 1, tamanho 100%) |
```

```
|---|---|---|---|---|
```

```
| Patamon | Hidden Power | cura 60% SKI | cura 90% SKI | 72 HP, aliado vivo com
menor % HP, inclui executor |
```

```
| Angemon | Heaven's Knuckle | cura 35% SKI | cura 52,5% SKI | 57,75 HP por
aliado vivo, inclui executor; dano 100% SKI ao primeiro inimigo vivo inalterado
|
```

```
| Salamon | Sacred Protection | escudo 70% SKI | escudo 105% SKI | 52,5 escudo
ao primeiro aliado vivo, inclui executor; 5 s fixos |
```

```
| Gatomon | Lightning Paw | escudo 35% SKI | escudo 52,5% SKI | 34,125 escudo
por aliado vivo, inclui executor; 5 s fixos; dano 120% SKI ao primeiro inimigo
vivo inalterado |
```

```
T.K. e Kari mantêm passivas aprovadas, apenas sobre cura por skill e escudos
respectivamente. Limitar cura ao HP faltante e aplicar regra de escudos não
cumulativos. A tabela histórica de D47 permanece apenas como referência
anterior; D62 prevalece. Reavaliar formas Ultimate separadamente.
```

# `#### H15–H17 — Mecânicas operacionais (aprovadas)` 

```
- H15 DoT: cada aplicação tem temporizador independente, acumulando
independentemente; primeiro tick após intervalo configurado, último tick
inclusive na expiração quando coincidente; recalcular mitigação a cada tick;
efeito aplicado permanece após derrota do aplicador; inicialmente sem limite
artificial de aplicações simultâneas, sujeito a homologação. H9/H13 e efeitos
percentuais vigentes; DoT não ignora escudo salvo exceção explícita. Não
presumir regra de snapshot de modificadores ou desempate concorrente que não foi
aprovada. Duração contínua; não inventar tick parcial.
```

```
- H16 supressão: redução da contribuição de energia individual para barra
coletiva. $e_{gerada}=e_{base}(1-r_{supressao})$ (D57: r=0,50). Preservar
frações internamente; não remover energia acumulada, não mudar frequência
básica, não cancelar sequência já iniciada. Não somar intensidades simultâneas;
usar a mais forte, conforme política geral de efeitos. Testar retomada de efeito
inferior ainda ativo após expiração do maior.
```

```
- H17 anticura: $H_{efetiva}=\min(HP_{faltante}, H_{apos\ modificadores\ do\
aplicador}(1-r_{anticura}))$. Atua sobre cura recebida por habilidade em
combate, não poções entre lutas nem escudos. Efeitos simultâneos não somam
intensidades, prevalece o mais forte; não altera curas passadas. Togemon vincula
anticura de 50% ao veneno aplicado; aplicações independentes de DoT não implicam
acumular anticura. Lillymon permanece em direção qualitativa, inclusive
apropriação de parte da cura prejudicada, sem fórmula aprovada.
```

# `#### ECO32–ECO37 — Calibração econômica (decisões da rev_0.47)` 

```
Metas anteriores por hora continuam registradas como referências de design; as
expectativas abaixo derivam das taxas aprovadas e não constituem pagamento
automático, garantia, limite de eficiência nem simulação de sessão persistente.
Ajustes futuros por mapa exigem validação.
```

```
| ID | Status e decisão |
```

```
|---|---|
```

```
| ECO32 | Aprovado: referências iniciais de 300 abates creditáveis/h em farm
convencional (12 s/abate equivalente) e 180/h em farm de desafio (20 s/abate
equivalente), sujeitas à homologação. |
```

```
| ECO33 | Pendente de ratificação explícita nesta rodada: proposta anterior de
Bits garantidos por abate convencional, 10/30/80 por faixa de conteúdo
Rookie/Champion/Ultimate. Não impor como regra definitiva até confirmação;
mantém metas ECO13 de 3.000/9.000/24.000 Bits/h nas condições de referência
originais. |
```

```
| ECO34 | Aprovado: inimigo convencional dos mapas de aquisição concede DNA
próprio; sorteio único com 60% de 1, 30% de 2, 10% de 3 unidades. Não há
resultado zero nessa rolagem online elegível. Distribuição uniforme das três
espécies como referência inicial da proposta; composição e frequência efetivas
por mapa devem ser calibradas. |
```

```
| ECO35 | Aprovado: um chip por abate elegível com 15% no desafio Rookie
(correção final do responsável, não 17%) e 25% no desafio Champion. |
| ECO36 | Aprovado: uma proteção de ovo por abate elegível com 0,3% no desafio
Rookie e 0,4% no Champion. Sorteios independentes dos chips; sem pity/garantia
inicial. |
```

```
| ECO37 | Aprovado: duplicar cura absoluta das quatro poções, manter Ultimate
Potion 50% do HP máximo e preservar preços. |
```

```
$$R_h=A_h\,p\,Q$$
```

```
Para múltiplas quantidades, $R_h=A_h\sum_q p(q)q$. Para DNA de uma espécie,
multiplicar também pela fração dos abates creditáveis daquela espécie (não
necessariamente igual à frequência de spawn). Bits e DNA creditados uma vez por
inimigo elegível, não por membro da party (ECO14); XP continua sua regra
própria. Drops por boss de farm e por boss de desafio, incluindo DNA de Impmon e
Goblimon, não definidos por esta tabela. Não aplicar automaticamente chance do
farm de desafio aos bosses.
```

```
| Recurso | Chance e quantidade por abate elegível | Base | Expectativa/h |
|---|---|---|---|
```

```
| DNA total | 60%×1 + 30%×2 + 10%×3 = 1,5 DNA | 300/h | 450 |
```

```
| DNA da espécie | mesma rolagem, assumindo 1/3 dos abates | 100/h | 150 |
```

```
| Chips Rookie | 15% × 1 | 180/h | 27 (meta anterior 30) |
```

```
| Chips Champion | 25% × 1 | 180/h | 45 |
```

```
| Proteção Rookie | 0,3% × 1 | 180/h | 0,54 (meta anterior 0,50) |
```

```
| Proteção Champion | 0,4% × 1 | 180/h | 0,72 (meta anterior 2/3) |
```

```
Estimativas condicionais: 100 DNA desejado em 40 min; 20 chips Rookie em 44 min
26,7 s, 60 em 2 h 13 min 20 s; 90 chips Champion em 2 h, 180 em 4 h. Espera
média até primeira proteção de 1/0,54 h = 1 h 51 min 6,7 s, ou 1/0,72 h = 1 h 23
min 20 s. Em n abates com probabilidade p independente, $P(X\ge1)=1-(1-p)^n$ e
$E[X]=np$. Sem garantia temporal; produtividade real depende de combate, taxa de
vitória, downtime e transições. Offline permanece 50% de recompensas comuns,
6h/dia, poções integrais e sem bosses; definição de frações/arredondamento
offline pendente.
```

```
| Poção | Cura vigente | Preço Bits |
|---|---:|---:|
```

```
| Small HP Potion | 100 HP | 30 |
```

```
| Medium HP Potion | 300 HP | 75 |
```

```
| Large HP Potion | 800 HP | 180 |
```

```
| Superior HP Potion | 2.000 HP | 375 |
```

```
| Ultimate HP Potion | 50% HP máximo derivado | 600 |
```

```
ECO37 substitui valores absolutos antigos de ECO7/ECO8. Mantém regras de uso
entre combates, uma por aliado elegível por intervalo, sem ressuscitar, limite
HP faltante, estoque inicial e recompensas de progressão, preços e limiar
percentual. Meta de custo operacional 10–25% da receita bruta permanece
referência, não regra de consumo. Não presumir homologação do consumo só por
duplicar recuperação.
```

# `#### Evidências, limites e sequência de trabalho` 

```
Histórico conversacional reportou 98.688 combates de Champion, 12.192 testes
pareados de HP e 1.296 testes de sustentação. Resultados reportados (não
reexecutados nem auditados nesta revisão): HP ×2 prolongou Hunts Rookie de 6,27
para 12,21 s e Champion de 7,35 para 13,82 s, e uso de alguma skill do jogador
de 13,05% para 79,95% e de 34,68% para 92,72%, respectivamente. Boss do Mapa 1
com HP ×2 e 60 energia bilateral: Adventure 8/8, Adventure 02 8/8, Tamers 6/8,
Esperança e Luz 0/8 antes de D62 e 4/8 depois (Salamon na frente); as outras
duplas não foram reexecutadas na última bateria. As adaptações do motor e dados
brutos não são anexados nem verificados nesta consolidação. Não utilizar como
garantia de vitória, teste exaustivo ou parâmetro de código. Dificuldade de
duplas Ultimate 130% continua pendente de investigação; não alterar a regra de
desafio aqui.
```

```
Próximas etapas: recompensas e frequência dos bosses convencionais (separar de
farm comum, offline e desafio evolutivo); desenvolver os cinco Ultimate das
linhas do Mapa 1; homologar cura, escudos, DoT percentual, energia, anticura,
concorrência e economia com HP persistente; calibrar XP, tabelas de mapas e
aquisição de DNA de bosses; testar sustentabilidade online/offline e as duplas
de desafio. Não há nova aprovação de recompensas de boss nesta revisão.
```

```
### 3.38. Revisão 0.47 (complemento) — Nomenclatura, bosses de Farm,
temporizadores e Bits por nível
```

```
**Autoridade:** decisões do responsável em 03/12/2026; complemento da própria
rev_0.47, sem incremento de versão. Em conflitos de terminologia e regras de
bosses, esta seção prevalece. ECO33 tem novas âncoras aprovadas como direção,
mas fórmula e sorteio ainda candidatos à ratificação.
```

```
| ID | Decisão e status |
```

# `|---|---|` 

```
| TERM1 | Aprovado. Farm = mapas convencionais de XP, Bits e DNA; Hunt = mapas
especializados em recursos evolutivos (chips e proteção de ovos). Ambos podem
ter bosses. Referências históricas a Hunt como sinônimo de boss convencional
passam a significar boss de Farm conforme o contexto; não renomear a atividade
especializada nem alterar regras de combate por essa razão. |
```

```
| HUNT1 | Aprovado. Espécies de boss de Farm têm aquisição inicialmente
vinculada aos bosses no MVP; outras fontes de DNA podem surgir futuramente. Não
impor exclusividade permanente. |
```

```
| HUNT2 | Aprovado. Na vitória, cada integrante de boss de Farm concede 5 DNA
próprios garantidos e rola independentemente 5% para um ovo da própria espécie.
Possível drop de dois ovos na mesma vitória de boss duplo. Ovo direto com
distribuição universal D/C/B/A/S = 49/30/15/5/1%, aprimoramento +0, sem custo de
conversão nem consumo de DNA; regras usuais de inventário, aprimoramento e
incubação. Nenhum pity aprovado. 20 vitórias concedem 100 DNA por espécie,
suficientes para converter um ovo mediante custo vigente de 1.000 Bits; não é
garantia de ovo direto. Tratamento de drop direto com bolsa cheia ainda
pendente. |
```

```
| HUNT3 | Aprovado. Na vitória de boss de Farm, cada integrante concede 5× os
Bits convencionais correspondentes ao próprio nível e 3× sua XP base; regras de
crédito universais preservadas. Valores de Bits dependem da ratificação de
ECO33. XP base por inimigo ainda não calibrada. |
```

```
| HUNT4 | Aprovado. Bosses de Farm não concedem chips nem proteção de ovos;
```

```
esses recursos permanecem associados às Hunts. Drops específicos de bosses de
Hunt continuam em aberto. Não aplicar por analogia as recompensas de boss de
Farm aos bosses de Hunt. |
```

```
| HUNT5 | Aprovado para bosses de Farm: a cada 10 minutos completos de farm
ativo online, rolagem independente de 66%; sem aparecimento garantido/pity. Em
falha, iniciar novo ciclo; em sucesso, novo ciclo após o encontro. Não contar
tempo durante combate de boss, offline ou fora de atividade elegível. Tutorial
introdutório continua exceção. Frequência de boss de Hunt não ratificada
separadamente. |
```

```
| HUNT6 | Aprovado com esclarecimentos. Cada mapa tem relógio próprio, não
transferível; Farm e Hunt nunca compartilham progresso. Ao sair temporariamente
de mapa/atividade, pausa o relógio daquele mapa. Offline por mais de 1 minuto
(tolerância a desconexão breve) ou permanência fora de qualquer zona de combate
Farm/Hunt por mais de 10 minutos, mesmo online, zera o progresso do relógio. Não
acumular progresso ou aparições fora de atividade. Não somar 9 minutos em Farm
com 1 minuto em Hunt, nem transferir uma rolagem entre mapas. |
```

```
**Operação a homologar:** interpretar o reset por ausência global acima como
zerar todos os relógios da conta, proposta técnica coerente com o limite de
ausência; escopo exato ainda não ratificado expressamente. Usar tempo de
servidor, preservar relógios durante desconexões de até 60 s sem avançar
offline, não executar rolagens acumuladas; limites estritos >60 s e >600 s
conforme texto do responsável. Se o jogador muda diretamente de mapa elegível,
não se transfere progresso; cada relógio fica separado. Tratamento de troca no
exato instante da rolagem, desconexão durante boss, bolsa de ovos cheia e
persistência transacional ainda pendentes. O boss de Farm não é atividade
offline.
```

```
#### ECO33 — Recompensas de Bits por nível (nova proposta, pendente)
```

```
O responsável rejeitou recompensas fixas por estágio e a reta anterior por
segmentos. As novas referências explícitas para nível N do inimigo são N=1,
intervalo 8–11 Bits; N=200, intervalo 950–1050 Bits. Crescimento por duas retas
sem teto, sem escala pelo nível do jogador. Proposta matemática (a ratificar):
```

```
$$L(N)=8+\frac{942}{199}(N-1),\qquad U(N)=11+\frac{1039}{199}(N-1).$$
```

```
Para N inteiro ≥1, limites inteiros $a=\lceil L(N)\rceil$ e $b=\lfloor U(N)
\rfloor$; sortear uniformemente um inteiro inclusivo de a a b. Média $(a+b)/2$.
Implementação exata possível com aritmética inteira: a = 8 + ceil(942(N−1)/199),
b = 11 + floor(1039(N−1)/199). Para boss de Farm, multiplicar o sorteio
convencional de cada integrante por 5 e somar os resultados após vitória; não
sortear diretamente no intervalo escalado (isso mudaria a distribuição). Esta
convenção de sorteio e arredondamento ainda é proposta. A regra de multiplicador
5× está aprovada. XP do boss 3× por integrante independente do sorteio de Bits.
```

```
| N | Bits mín. | Bits máx. | Média |
|---:|---:|---:|---:|
| 1 | 8 | 11 | 9,5 |
| 5 | 27 | 31 | 29 |
| 20 | 98 | 110 | 104 |
| 30 | 146 | 162 | 154 |
| 60 | 288 | 319 | 303,5 |
| 75 | 359 | 397 | 378 |
| 100 | 477 | 527 | 502 |
| 200 | 950 | 1050 | 1000 |
| 500 | 2371 | 2616 | 2493,5 |
| 1000 | 4737 | 5226 | 4981,5 |
| 10000 | 47340 | 52216 | 49778 |
```

```
A média em N=100 é 502, não milhares: âncoras explícitas prevalecem sobre
comentário inicial de escala. Metas históricas ECO13 não são resultados desta
fórmula; reavaliar após ratificação, sem alterar preços/custos automaticamente.
Na referência ECO32 de 300 abates/h, N=1 implica 2.850 Bits/h; N=5, 8.700; N=20,
```

```
31.200; N=75, 113.400; N=200, 300.000. São projeções condicionais, não
produtividade verificada. Bits/DNA creditados uma vez por inimigo elegível; não
multiplicar pelo tamanho da equipe. Não alterar outros drops.
```

# `#### Expectativas analíticas de bosses de Farm` 

```
Com p=0,66 por ciclo de 10 minutos, intervalo esperado = 10/p = 15,1515 min
ativos; 6p = 3,96 aparições/h ativa, sem contar interrupções, perdas de relógio
ou duração de bosses. Probabilidade de nenhum aparecimento em k ciclos =
(1−p)^k; não há garantia. Com taxa de vitória ilustrativa w=0,75: 2,97
vitórias/h ativa, 14,85 DNA/h por espécie; 100 DNA em expectativa temporal de
20/2,97 = 6,734 h. Ovo direto independente por integrante: após m vitórias,
chance de ≥1 ovo de determinada espécie = 1−0,95^m; em boss duplo, de qualquer
espécie = 1−0,95^(2m). Em 20 vitórias: 100 DNA de cada, 2 ovos diretos esperados
no total, não garantidos. Tempo médio até primeiro ovo de uma espécie via drop
ou conversão = [1−0,95^20]/(0,05×6pw) horas ativas, supondo Bits e espaço
disponíveis, aproximadamente 4,32 h no cenário de referência. Não inclui
incubação. Nenhuma simulação de combate ou sessão persistente executada nesta
consolidação.
```

# `#### Próxima frente` 

```
Retomar os cinco Ultimate do Mapa 1: MegaKabuterimon (AtlurKabuterimon),
Lillymon, MegaSeadramon, Mephistomon e Etemon. Preservar identidades aprovadas e
VIT1. Nenhuma ficha nova, coeficiente ou habilidade Ultimate numérica aprovada
aqui. Drops dos bosses de Hunt em aberto, assim como calibração da dificuldade
130%, XP base, economia persistente e demais pendências anteriores.
```

```
### 3.39. Revisão 0.47 (complemento) — Ultimate do Mapa 1 e regras H18–H20
aprovadas
```

```
**Autoridade:** decisões do responsável em 03/12/2026. Mantida a revisão 0.47
por solicitação expressa. D63, D64 e D67 aprovados na primeira rodada de fichas;
D65 (variante C revisada, 300%) e D66 (DoT coletivo 10%) aprovados após
recalibração. H18/H19 aprovados; H20 distingue Provocar de Redirecionar. Esta
seção substitui as direções qualitativas anteriores destas cinco formas, sem
modificar D48/D50/D51, D57–D62, VIT1, H15–H17 nem recompensas aprovadas. Não
confundir aprovação de design com homologação exaustiva do motor.
```

# `#### Fichas vigentes — cinco Ultimate do Mapa 1` 

```
Referência natural nível 1 e tamanho 100%; F=1, E=2,25, orçamento 450;
VIT+ATK+SKI+DEF=450, HP máximo=2×VIT efetiva. Coeficiente básico de referência
1; básicos normalmente atingem o primeiro inimigo vivo. Uma habilidade por
forma; efeitos híbridos conforme H14, energia coletiva 100, farm convencional
exclusivamente básicos. Afinidades conforme fichas aprovadas, sem novos ajustes
canônicos nesta rodada.
```

```
| ID | Forma / linha | Afinidade / função | VIT/ATK/SKI/DEF | HP ref. |
Intervalo básico / energia por ação | Skill | Execução / aplicação |
|---|---|---|---|---:|---|---|---|
```

```
| D63 | Tentomon → Kabuterimon → MegaKabuterimon (AtlurKabuterimon) | Vaccine /
tanque controlador | 155/85/75/135 | 310 | 1,8 s / 12 | Horn Buster | 1,6 / 1,0
s |
```

```
| D64 | Palmon → Togemon → Lillymon | Data / suporte ofensivo antissustentação |
120/80/170/80 | 240 | 1,5 s / 16 | Temptation | 1,5 / 0,9 s |
| D65 | Betamon → Seadramon → MegaSeadramon | Data / DPS de alvo único |
125/90/180/55 | 250 | 1,9 s / 22 | Thunder Javelin | 1,8 / 1,2 s |
```

```
| D66 | Impmon → Devimon → Mephistomon | Virus / DPS periódico coletivo e
pressão de backline | 125/90/180/55 | 250 | 1,6 s / 18 | Death Cloud | 1,5 / 1,0
s |
```

```
| D67 | Goblimon → Ogremon → Etemon | Virus / tanque protetor | 180/110/55/105 |
360 | 2,0 s / 12 | Love Serenade | 1,5 / 0,9 s |
```

```
| ID | Efeitos aprovados / parâmetros de escalonamento |
```

```
|---|---|
```

```
| D63 | Primeiro inimigo vivo: dano direto linear de 160% SKI (120 bruto ref.).
Drenagem coletiva adversária de até 20 pontos fixos, sem transferir energia ao
executor; ocorre mesmo se o alvo do dano morrer. Se alvo sobreviver, suprimir
50% fixos da sua geração individual de energia, duração ELN ref. 5 s, mínimo 1
s, teto assintótico 10 s, K0=75. Não afeta geração de outros aliados nem
interrompe sequência iniciada. |
```

```
| D64 | Primeiro inimigo vivo: DoT de 8% do HP máximo do alvo por tick de 1 s,
mitigado normalmente; +50% de efetividade exclusivamente sobre escudos (H19),
não ignora escudos. Redução fixa de 50% da cura recebida e apropriação de 50% da
cura efetivamente impedida. Duração compartilhada ELN ref. 5 s, mínimo 1 s, teto
10 s, K0=170. Cura apropriada ao aliado vivo de menor %HP da equipe de Lillymon,
inclui a própria, exige Lillymon viva; sem overhealing artificial, sem reaplicar
bônus do aplicador, sujeita à anticura do destinatário e sem apropriação
recursiva. |
```

```
| D65 | Primeiro inimigo vivo: dano direto linear de 300% SKI (540 bruto ref.),
penetração de 10% da DEF efetiva apenas para Thunder Javelin (H18). Variante C
revisada aprovada; não usar variante D (285%) nem C antiga (260%). |
| D66 | DoT de 10% do HP máximo de **cada inimigo vivo** no momento da
aplicação, ticks a cada 1 s, duração ELN ref. 6 s, teto assintótico 12 s,
K0=180. Somente o último inimigo vivo na aplicação recebe a marca que
redireciona os próprios básicos de Mephistomon; outros recebem apenas DoT. A
marca não muda os seletores das skills ou ataques dos aliados; exige Mephistomon
e alvo vivos e seu DoT ativo. Provocar prevalece temporariamente; após
expiração, a marca volta a valer se ainda válida. Se marca expirar/alvo morrer,
retornar à seleção convencional, não remarcar automaticamente outro inimigo.
Nenhum dano direto inicial, bônus de +50% de básicos ou DoT individual. Contra
alvo único ainda aplica o DoT de 10%; direcionamento é redundante. |
| D67 | Todos os inimigos vivos: redução de ATK fixa de 25%, duração ELN ref. 5
s, teto assintótico 10 s, K0=55; Provocar coletivo de 3 s fixos, somente
básicos. Nenhum dano direto. Provocar termina quando Etemon é derrotado; redução
de ATK permanece até expiração. |
```

```
As durações ELN seguem H13; mínimos de 1 s apenas onde especificados. DoTs
independentes obedecem H15 (primeiro tick após 1 s, tick coincidente com
expiração permitido, mitigação dinâmica, efeito de dano persiste após morte do
aplicador); não transferir automaticamente DoT, marca ou debuff para outro alvo
morto. As intensidades fixas não escalam também com SKI. Execução e instante de
aplicação são relativos à própria skill, sujeitos a Ken e às regras C15/C16; não
modificar duração dos efeitos por Ken.
```

# `#### H18–H20 — Regras universais aprovadas` 

```
- **H18 — Penetração de DEF:** aplicar somente ao cálculo de dano do efeito que
possui penetração, sobre a DEF efetiva após modificadores de DEF, antes da
mitigação universal M2. Não é debuff, não altera a DEF persistente nem beneficia
outros atacantes. Ex.: Thunder Javelin considera 90% da DEF efetiva; sua
penetração não se aplica aos básicos de MegaSeadramon.
```

```
- **H19 — Dano adicional contra escudos:** aplicar o multiplicador
exclusivamente ao dano absorvido pelo escudo após mitigação, afinidade e demais
modificadores de dano pertinentes. O excedente que alcança HP não recebe o
bônus. Escudo continua sendo absorção normal não cumulativa, segundo H11. Não
equivale a ignorar escudo.
```

```
- **H20 — Dois tipos de manipulação de alvo:** nomes provisórios **Provocar**
(somente ataques básicos) e **Redirecionar** (seleção de alvo de skills). Para
básicos, prioridade: Provocar válido de provocador vivo > redirecionamento
especial próprio de Mephistomon válido > primeiro inimigo vivo pela formação.
Provocar não muda seletores de skill nem DoTs já aplicados, não cancela a marca
de Death Cloud, e termina na morte do provocador. A forma Redirecionar está
aprovada como categoria, não como efeito de Etemon. Ainda não há skill com
Redirecionar ratificada nesta seção; tratamento de AoE, suporte, múltiplos
seletores, empates entre provocadores e múltiplas marcas não está homologado.
```

```
Não assumir que uma convenção experimental do motor seja regra final.
```

```
#### Especificação matemática de implementação (derivada das decisões aprovadas)
```

```
Com $p$ a fração de penetração e $D_{ef}$ a DEF efetiva após modificadores,
$D'=D_{ef}(1-p)$ e $M'=0,90D'/(K_D+D')$; dano após mitigação = dano bruto ×
(1−M'), com afinidade e passivas aplicáveis nas posições já previstas. Para D65,
p=0,10, bruto=3×SKI efetiva. Sem penetração, p=0.
```

```
Se $d\ge0$ é o dano que alcançaria o alvo após mitigação, afinidades e demais
multiplicadores, $S\ge0$ é a absorção restante do escudo ativo e $m\ge1$ é o
fator de dano contra escudo, então:
```

```
$$A=\min(S,md),\qquad S'=S-A,\qquad D_{HP}=\max(0,d-A/m).$$
```

```
Limitar HP perdido ao HP atual; m=1,5 nos ticks de Lillymon, m=1 nos efeitos sem
bônus. Ex.: d=100, S=90, m=1,5 → escudo absorve 90 e HP perde até 40; sem escudo
HP perde até 100. H19 não altera os coeficientes de DoT; $d_{bruto}
=q\,HP_{max,alvo}$ com HP máximo derivado de VIT e q=0,08 para D64 ou 0,10 para
D66.
```

```
Para cura sob H17, sejam $h$ a cura bruta após modificadores do aplicador, $F$ o
HP faltante antes da aplicação e $r$ a intensidade efetiva da anticura. Cura sem
anticura $C_0=\min(F,h)$; cura real $C_1=\min(F,h(1-r))$; cura efetivamente
impedida $I=\max(0,C_0-C_1)$. Se a anticura efetiva que impediu a cura é de
Lillymon viva, quantidade candidata à apropriação $A_c=0,5I$. Para o aliado vivo
de menor HP atual/HP máximo, com falta $F_a$ e anticura efetiva $r_a$,
recuperação real $\min(F_a,A_c(1-r_a))$. Não aplicar bônus de cura novamente,
nem disparar outra apropriação. Ex.: h=100 e F≥100, r=0,5 → 50 curados e 25
candidatos à transferência. Se F=30, cura de 50 já preencheria a falta e I=0.
Anticuras não somam intensidades; desempate de fontes concorrentes para
apropriação permanece a homologar.
```

```
D63: se barra coletiva inimiga tem energia $e$, imediatamente $e'=\max(0,e-20)$;
não iniciar/cancelar sequência por essa drenagem. H16: contribuição de cada
básico do alvo suprimido $g'=g(1-0,5)$; frações preservadas. D67: $ATK_{ef}$
recebe o debuff de 25% segundo as regras universais de modificadores, enquanto o
seletor de básico é alterado somente durante Provocar. Seleção no momento do
básico; regras de eventos simultâneos e empates ainda a homologar.
```

# `#### Evidências experimentais e escopo` 

```
Arquivos de auditoria: `DMI_Ultimate_Bateria_D63-D67.zip` (registros
`resultados.csv`, `sensibilidade.csv`, `complemento.csv`) e
`DMI_D65_D66_Recalibracao.zip` (motor experimental, scripts
`followup.py`/`broad.py`, CSVs homônimos). Contagens verificadas nesta
consolidação por leitura dos registros: 4.908+4.032+1.976=10.916 na primeira
bateria e 8.064+5.376=13.440 na recalibração. Não somar as regressões reportadas
como novos combates únicos. Não houve nova execução nesta consolidação.
Amostragem, não busca exaustiva. HP ×2, nível 75 e tamanho 100% do jogador nas
comparações Ultimate; energia inicial zero ou 60 conforme cenário; sem poções,
HP inicial cheio. Batalhas com energia 60 são experimentais, não regra
universal. O código registra KO mútuo separadamente (`mutual_ko`), embora
`status` o classifique como derrota; ao separar resultados, empates não são
vitórias. Nenhum censurado nos CSVs lidos.
```

- `| Comparação (192 por variante/condição) | MegaSeadramon C 260% | D 285% | C 300% aprovada |` 

- `|---|---:|---:|---:|` 

- `| Farm de referência | 144 | 148 | 144 |` 

- `| Avançado 3×3 E0 | 92 | 86 | 98 |` 

- `| Avançado 3×3 E60 | 157 | 162 | 161 |` 

- `| Boss duplo 130% E0 | 122 | 134 | 134 |` 

- `| Boss duplo 130% E60 | 120 | 142 | 140 |` 

```
| Boss individual 160% E60 | 84 | 138 | 150 |
```

```
| Amostra variada 3×3 E0 | 130 | 138 | 133 |
```

```
| Amostra variada 3×3 E60 | 149 | 145 | 150 |
```

```
| Comparação (192 por variante/condição) | Meph. individual 8% | coletivo 8% |
coletivo 10% aprovado | individual 8% + bônus de básicos 50% |
|---|---:|---:|---:|---:|
```

```
| Farm de referência | 144 | 144 | 144 | 144 |
```

```
| Avançado 3×3 E0 | 3 | 5 | 8 | 3 |
```

```
| Avançado 3×3 E60 | 0 | 32 | 45 | 3 |
```

```
| Boss duplo 130% E0 | 35 | 43 | 57 | 38 |
```

```
| Boss duplo 130% E60 | 17 | 39 | 47 | 23 |
```

```
| Boss individual 160% E60 | 18 | 18 | 30 | 18 |
```

```
| Amostra variada 3×3 E0 | 68 | 78 | 80 | 74 |
```

```
| Amostra variada 3×3 E60 | 61 | 83 | 92 | 70 |
```

```
Valores = vitórias das equipes que contêm o Digimon (não taxa intrínseca
individual). A variante de bônus nos básicos foi experimental, não aprovada.
Atenção aos DoTs percentuais contra VIT elevada; supressão e drenagem em boss
solo; apropriação de cura e H20 em concorrência de efeitos. Simulador ainda tem
convenções de desempate/ordenação temporal e cobertura parcial; não constitui
código de produção homologado.
```

```
**Alerta de Hunt (bateria anterior):** três Rookie nível 20/100% contra
Greymon+Garurumon nível 20/130% obtiveram 0/286 vitórias em E0 e 0/286 em E60;
três Champions nível 75/100% contra duas duplas Ultimate experimentais nível
75/130% obtiveram 0/572 em E0 e 0/572 em E60; cenário 100% E0 obteve 29/572. Não
usar esses resultados para aprovar mudança de tamanho ou composição.
Chips/proteções também podem vir dos encontros comuns de Hunt (ECO35/ECO36);
vitória no boss não é requisito de evolução já aprovado. Paildramon tem
orçamento excepcional 675 e merece validação separada. Drops específicos e
frequência de boss de Hunt permanecem em aberto; ECO33 (duas retas e sorteio)
ainda aguarda ratificação; reset global de relógios permanece proposta técnica.
Sem mudanças econômicas nesta consolidação.
```

# `#### Próxima frente (recomendação, não aprovação)` 

```
Concluídas as cinco linhas Ultimate do Mapa 1. Elenco de referência: 13 Rookie
(quatro fichas PvE ainda sem ratificação individual inequívoca em 12.52), 13
Champions aprovados e 12 Ultimate aprovados (11 convencionais + Paildramon
Jogress), 38 formas no total. Recomenda-se uma etapa delimitada de calibração
dos bosses da Hunt: tamanho/nível/composição, energia inicial, acesso e
recompensas específicas, antes de ampliar o roster dos Mapas 2 e 3. Em seguida,
definir as três espécies convencionais e os integrantes de boss do Mapa 2, suas
linhas e respectivos níveis de conteúdo; depois Mapa 3, XP por abate e
homologação integrada do farm/Hunt, economia, progressão e persistência offline.
Não alterar a configuração aprovada de 130% até nova decisão do responsável.
```

```
### 3.40. Revisão 0.47 (complemento) — H21–H27, D68–D76 e configuração PvE
```

```
**Vigência:** decisões até 04/12/2026. Ver GDD 12.56 para fichas completas e
estados de aprovação. H13/ELN intacta; K0 nominal não aumenta com nível nem é
automaticamente redefinido em redistribuições de ficha. A referência efetiva é
K0×G(N). HP máximo original $M=2VIT_{efetiva}$. Nenhuma constante de
crescimento, mitigação ou afinidade alterada.
```

# `#### H21 — Contador de aplicações bem-sucedidas` 

```
Por executor/habilidade, contador $c=0$ no início do combate; incrementa na
aplicação bem-sucedida, não no início de execução. Para D72, após incrementar
$c$: $b(c)=\min(0,70;0,30+0,10(c-1))$. DEF própria recebe bônus $b(c)$ enquanto
ativo. Duração $5F(r)$ com K0=35 (limite assintótico 10 s), conforme H13.
Aplicação renova efeito respeitando prevalência do buff mais forte. Expiração
não zera contador, fim de combate zera. Interrupção anterior ao efeito não
```

```
incrementa. D68 usa +30% fixos, mesma duração ref. 5 s, K0=25.
```

# `#### H22 — Multihit` 

```
Para hit $j$, calcular dano bruto $q_j SKI_{efetivo}$ e aplicar
mitigação/afinidade/modificadores/escudos individualmente. Todos processados em
sequência no instante de aplicação, sem nova janela de interrupção nem energia
gerada. Alvo fixo escolhido na aplicação: se morrer, descartar hits restantes.
Alvo aleatório: sortear uniformemente entre vivos a cada hit, com repetição
possível; mortos excluídos. Se não houver vivos, terminar. D69: 2×0,85, alvo
fixo; D73: 4×0,50, aleatório. Dano efetivo respeita HP restante.
```

# `#### H23 — Fragmentação` 

```
Com maior intensidade ativa $f$, $M_f=M(1-f)$, $HP' = \min(HP,M_f)$; VIT e
escudo inalterados. Curas limitadas a $M_f-HP'$. Clamp é redução de recurso, não
dano comum e não consome escudos. Aplicações convencionais não acumulam:
$f\leftarrow\max(f,f_{novo})$. Ao fim do combate restaurar $M$ sem curar HP
atual. DoT percentual segue HP máximo não fragmentado $M$, não $M_f$. H23 não
autoriza acumulação para todas as skills; Cyberdramon é direção futura, requer
ficha e regras próprias.
```

```
- D70: dano direto 1,20×SKI, depois Fragmentação se alvo sobreviver; $f_{novo}
=0,10F(r)$, K0=40, limite assintótico 0,20; até fim do combate.
```

```
- **D74 vigente:** dano direto 1,60×SKI, depois Fragmentação se alvo sobreviver;
$f_{novo}=0,25F(r)$, K0=55, limite assintótico 0,50; até fim do combate.
Substitui ref. 0,15 e teto 0,30 usados nos testes anteriores.
```

# `#### H24 — Duplicidade e sinergia Rookie` 

```
Limite declarado na descrição da skill, avaliado ao montar equipe; padrão uma
cópia de uma forma, exceção Dracomon até duas. D71 $D_{bruto}=1,8 SKI_{efetivo}
\times (1,30\ \text{se outro Dracomon vivo; senão }1)$. Condição no instante da
aplicação; sem campo separado de passivas. Dois Dracomon no boss concedem 10 DNA
da mesma espécie e duas rolagens independentes de 5% de ovo (9,75% ≥1; 0,25%
dois); escolha Champion irreversível PVE19.
```

# `#### H25 — Aceleração` 

```
Frequência de básicos $r_b=(1+b_{freq})(1+b_{Takato})(1-r_{slow})/I$, quando o
básico estiver habilitado. $b_{freq}$ é o maior buff ativo de frequência, não a
soma; Takato = 0,05 quando ativo, senão 0. Preservar progresso normalizado do
relógio, inclusive ao ganhar/perder aceleração. Pausa por skill/controle mantém
regras anteriores. Não alterar energia por ação. D75: dano direto 1,80×SKI;
$b_{freq}=0,25$ fixo, duração ref. 5 s (ELN K0=105, teto 10 s). Intervalo
natural 1,3 s, sob apenas este buff 1,04 s.
```

# `#### H26 — Dano dependente de HP` 

```
D76: $D_{bruto}=SKI_{efetivo}[1,6+1,6(1-HP/M_f)]$, com $M_f$ máximo efetivo
disponível (inclusive H23). Avaliar na aplicação por aplicador vivo; 1,6 a menos
de 3,2 na faixa de HP vivo. Demais modificadores convencionais. Não usar HP
original como denominador se fragmentado. Não confundir H26 com a base de DoT,
que continua $M$.
```

# `#### H27 — Sinergia condicional contínua (aprovada, revisável futuramente)` 

```
SIN3 em D75/D76: se ambos Azul e Verde vivos na mesma equipe, multiplicar dano
básico recebido por qualquer um deles por 0,85, após DEF, afinidade e
modificadores convencionais, antes de escudo. Sem bônus para terceiro aliado,
skills ou DoT. O benefício não soma por aparecer nas duas descrições e cessa se
parceiro morrer. Funciona inclusive no farm sem energia/skills ativas. Com
demais condições iguais, EHP contra básicos aumenta por fator 1/0,85 = 1,17647.
Propriedade declarada na própria skill; não criar campo independente de passiva.
```

```
Responsável explicitou que H27 pode mudar no futuro; não presumir extensão a
outras espécies/estágios.
```

# `#### PvE — parâmetros vigentes` 

```
Bosses de Hunt 100% (substitui 130%); Greymon+Garurumon Nv.20, Ultimate Nv.75
dupla pendente. Energia inicial bilateral 60 em bosses de Farm e Hunt. B7:
derrota de boss retorna ao mapa de origem, não hub;
```

```
ressurreição/recuperação/retomada/desistência de B7.1 pendentes. PVE20: nível de
inimigos comuns 5/15/25 nos três mapas de Farm, não fixa nível dos bosses 2/3.
ECO33, drops/frequência de boss de Hunt e demais pendências anteriores
preservados. As simulações anteriores são evidência exploratória, não constantes
universais nem homologação do D74 revisado.
```

# `## 4. Retirado ou suspenso` 

```
- Multiplicador R e categorias de Raridade dos personagens: retirados.
```

```
- Cooldown individual como ativador de skills: substituído pela energia
compartilhada.
```

```
- Seis atributos fixos, escalonamentos FOR/POT, VIT/POT e DEF/RES, conversão 1
VIT = 1 HP: substituídos/suspensos; MVP tem quatro atributos e um escalador
exclusivo por categoria de ação (ATK/SKI).
```

```
- Multiplicadores antigos de Qualidade e fórmula de AGI: fora do MVP; nova
Qualidade por tamanho direto confirmada; limites de faixa aprovados (Q15),
custos e probabilidades D–S aprovados em 3.30. Multiplicadores evolutivos
iniciais e curva de poder ratificados na 0.7; curva de XP posteriormente
aprovada na 0.41 (3.29); parâmetros de mitigação ratificados na 0.8. Nível
ilimitado confirmado, assim como evolução permanente com preservação de nível.
- Nenhuma fórmula nova de energia é definitiva; acima estão apenas relações
derivadas para comparar hipóteses.
```

# `## 5. Histórico` 

```
- 0.1 — Inventário de transição.
```

```
- 0.2 — Confirmações Digi-C1–C4, E1, P1, Q1; EPS e exemplos de carga; suspensão
coletiva de básicos, inimigos ativos durante sequência. Nenhum parâmetro
numérico novo aprovado.
```

```
- 0.3 — C5–C10 e E2: energia por ação, reinício dos temporizadores, farm só
básicos, escaladores exclusivos, três estágios e independência do caminho.
Modelos de DEF única e novos coeficientes ainda candidatos.
```

```
- 0.4 — A1–A3, C11–C12 e Q2: quatro atributos/DEF única, sem SPD, composição
livre, farm sem energia e barra vazia em combate avançado; fórmulas candidatas
de faixa, aprimoramento, sorteio e conversão de tamanho.
```

```
- 0.5 — Q3–Q10: grade imutável, +10 garante teto se alcançado, falha/destruição
desejadas no MVP, tamanho direto 80–180% nos quatro atributos, preservado na
evolução e visual; pós-eclosão preferencialmente imutável; modelos candidatos de
faixa e risco.
```

```
- 0.6 — Q11–Q13: largura 40 pp e passo 4 pp, sorteio uniforme, proteção contra
destruição com regressão; novos limites candidatos e modelo de transições;
início das propostas de orçamento e progressão.
```

```
- 0.7 — Q14, O1–O3, P2–P3, E3–E4: grades SS/SSS, D–S largura 30 pp e passo 3 pp,
teto S 160; novas faixas candidatas; B0, pesos iguais, equivalência inicial,
curva de poder, evolução e sobreposição aprovados; extensão futura de forma
proposta; mitigação a revalidar.
```

```
- 0.8 — Q15, E5–E6, M1–M3: sete faixas ratificadas, redistribuição e F
aprovados, coeficiente próprio de básicos e mitigação por níveis ratificados,
objetivo de PvP mais longo; propostas de conversão limitada de SKI e arquitetura
de efeitos.
```

```
- 0.9 — H1–H6: efeito único no MVP, sete categorias com DoT, eixo único de
escalonamento, nível via SKI, alvos e relógio aprovados; curva comprimida,
modelos de DoT e empilhamento candidatos. Normalização integral deixa de ser
proposta principal.
```

```
- 0.10 — H7–H10: Scaling Mode, compressão, DoT percentual mitigado,
escudos/controle não cumulativos; nova sigla SKI (Skill Power). Parâmetros e
operacionalização pendentes.
```

```
- 0.11 — H11–H12, AF1–AF5: escudo por valor restante, controle por
intensidade/duração, afinidades apenas no dano e sem elementos; benchmark e
multiplicadores candidatos.
```

```
- 0.12 — AF6–AF8: triângulo recíproco 1,20 aprovado, sem bônus por composição.
Free com vantagem 1,10 sugerido pelo responsável; reciprocidade e Free × Free
pendentes (AF9).
```

```
- 0.13 — AF9: Free recíproco 1,10 e neutralidade Free × Free ratificados; matriz
completa aprovada como referência de balanceamento. Elenco em seleção no GDD;
nenhuma fórmula ou coeficiente individual novo definido.
```

```
- 0.14 — D1/D3 e grupos iniciais/Tamers confirmados conceitualmente; nenhuma
nova fórmula aprovada. Paridade de grupos e regras de modificadores de Tamer em
aberto.
```

```
- 0.15 — D5/D6/D7, T1–T4: elenco de trabalho condicionado a sprites;
roster/troca, benefícios gerais com sinergia e nível individual de Tamer
aprovados; auxílio temporário de conta em discussão. Nenhuma fórmula de combate
ou de atributos naturais alterada.
```

```
- 0.16 — T5–T10: um ativo, passiva única fixa sem escala de nível, XP apenas ao
ativo, nível ilimitado; trilha de recompensas candidata e obtenção por
missões/progressão de conta. Cash Shop em discussão. Hipótese de bônus crescente
por nível descartada; nenhuma fórmula de atributos naturais ou combate alterada.
```

```
- 0.17 — T11–T14: troca fora de combate, fontes de XP iguais às dos Digimon,
trilha de marcos únicos, benefícios exclusivamente do ativo. Protótipo Adventure
v0.1 e cálculos candidatos; nenhuma constante universal modificada.
```

```
- 0.18 — D8–D10, T15–T16: inversa e sensibilidade da hipérbole de Blue Blaster;
ajuste de distribuição candidato, identidades de skill e intervalo/energia
aceitos; Tai +10% ATK e Matt +10% duração de debuffs. Nenhuma constante
universal alterada.
```

```
- 0.19 — D11–D13: distribuições Adventure e capacidade 100 aprovadas; DEF debuff
de intensidade fixa, duração escalável; Blue Blaster 20% e 4 s, curva candidata
e verificação temporal.
```

```
- 0.20 — D14: duração de Blue Blaster ratificada; Adventure 02 v0.1, escudo e
passivas candidatas, cálculo discreto de carga. Nenhuma constante universal
alterada.
```

```
- 0.21 — D15/D17: atributos e intervalos/energia Adventure 02 aprovados;
lentidão de básicos e relógio normalizado candidatos, esclarecimento de
afinidades e critério de comparação Davis/Tai com cenário discreto.
```

```
- 0.22 — Free exclusivamente ofensivo (1,10) e alvo Free sempre neutro;
substitui AF9 recíproco. D18–D20 aprovados e T18 experimental; protótipo Tamers
candidato e auditoria comparativa corrigida.
```

```
- 0.23 — D21/D22 e Takato experimental aprovados; Fire Ball rejeitado;
comparação de temporizadores, conversão DEF→ATK e recalibração de controle
candidatos; Henry pendente.
```

```
- 0.24 — C13, D25–D27, T20; interrupção aprovada, nova referência de controle,
protocolo de comparação e candidato Esperança e Luz.
```

```
- 0.25 — D28–D32, T21; bosses intermitentes confirmados; Impmon candidato e
benchmark DoT.
```

```
- 0.26 — B1–B3; escopo de quatro duplas/oito Tamers; Impmon solo e auxílio de
conta suspensos, DoT universal mantido, benchmark unilateral reproduzido e plano
bilateral.
```

```
- 0.27 — Motor bilateral experimental, testes de regressão, grade de 2.592
batalhas e 288 sessões econômicas; parâmetros e convenções de teste
documentados, sem novos coeficientes aprovados.
```

```
- 0.28 — C14–C15, B4–B5; confirmação de alvo único de Terrier Tornado, regressão
da bateria bilateral e econômica, sem alterações de parâmetros.
```

```
- 0.29 — Auditoria econômica de Takato e teste de variantes individuais de
Tamers. Nenhuma fórmula vigente alterada. Ver GDD 12.33 e CSVs experimentais.
Candidatos: Takato frequência ×1,05; Matt dano ×1,20 se alvo com debuff de
propriedade (não cumulativo; exclui controle); Ken tempo de execução e aplicação
×0,80 (substitui energia ×1,10; duração do efeito inalterada); T.K. cura
recebida ×1,25 incluindo poções, limitada ao HP faltante; Kari escudo bruto
×1,25. Tai/Davis/Henry mantidos. RPH = (abates + 20 vitórias de boss − 0,25
poções)/horas, somente fixture experimental. Sensibilidade de intervalos comuns
1,8/2,0/2,2s por tier: RPH controle 960,41; Tai 1011,06; Takato +5% 1055,12;
+10% 1092,25. Não há novos parâmetros aprovados.
```

```
- 0.30 — T24–T28: Matt dano condicional ×1,20; Ken execução/aplicação ×0,80;
T.K. recuperação skills/poções ×1,20; Kari absorção ×1,20; Tai/Davis/Henry
mantidos. T23 pendente: compensação de energia e intervalos comuns testados, sem
substituir Takato vigente. Ver 3.18.
```

```
- 0.31 — T23 aprovado, Tai 8%, T.K. apenas cura por skills, passivas
exclusivamente de combate; calibração exploratória de Rookie, sem alterações
individuais aprovadas.
```

```
- 0.32 — D37/D40 aprovados; análise de p universal e sensibilidade de SKI,
D38/D39 pendentes; 3.20.
```

```
- 0.33 — Investigação analítica de sensibilidade de SKI; três alternativas
candidatas, nenhuma fórmula vigente alterada.
```

```
- 0.34 — Proposta ELN; validação analítica, bosses, multialvo e economia; sem
novas aprovações. Ver 3.22.
```

```
- 0.35 — H13 aprovado; ELN vigente, comparação histórica AGI, ajustes
individuais pendentes. Ver 3.23.
```

```
- 0.36 — Calibração individual candidata D41–D43; ELN vigente e parâmetros
ativos preservados. Ver 3.24.
```

```
- 0.37 — D41–D43 aprovados; referências Champion candidatas; ver 3.25.
```

```
- 0.38 — C16, D44/D45, D46 revisado e D47 híbrido candidato; ver 3.26.
```

- `0.39 — C16/D46/D47/H14 ratificados; Ultimate candidatos (3.27), DNA pendente.` 

- `0.40 — D48/D50/D51 aprovados; Paildramon final, Dinobeemon excluído do elenco inicial, F=1,5 ratificado; detalhes Jogress adiados. Ver 3.28.` 

```
- 0.41 — XP1/XP3/XP4/XP8/XP9/XP10, três progressões, equivalência aproximada
como intuito, E8–E11 (níveis 1/20/75, iniciais 5, Mega 200 provisório); 3.29.
Revisão em andamento.
```

```
- 0.42 — Corrigida equivalência por XP acumulada; crédito agregado, AQ-O1–O7,
tabela de custos e probabilidades D–S, cálculo exato de sobrevivência e energia
incluindo reposições, eclosão permanente, starters C e mapa de proteção/chips.
```

```
Ver 3.30. Nenhuma alteração em combate.
```

```
- 0.42 (complemento) — ECO1–ECO17 e ECO13.1 aprovados, Bits e poções, aquisição
com Bits, metas econômicas; ver 3.31 e GDD 12.47. Sem alterações das fórmulas de
combate ou simuladores.
```

```
- 0.43 — ECO18–ECO26 aprovados; fórmulas de produtividade e proteção consumida
na quebra, cálculo analítico de aprimoramento protegido, bosses de desafio
duplos 130%, Greymon/Garurumon nível 20 e Ultimate nível 75 a definir. Ver 3.32
e GDD 12.48. Sem alteração das constantes de combate ou simuladores.
```

```
- 0.43 (complemento) — ECO27–ECO31 aprovados, saldos iniciais e armazenamento
compartilhado sem limite para recursos acumuláveis listados. Ver 3.33 e GDD
12.49.
```

```
- 0.44 — PROG1–PROG20 consolidados; trilhas de recompensas e contabilização
offline, 50% de recompensas, 6h/dia, sem bosses, poções integrais; ver 3.34 e
GDD 12.50. Sem alterações de combate.
```

```
- 0.45 — INV1–INV17 aprovados; capacidade de ovos, incubação temporal
independente do farm, reciclagem por grade, coleção ilimitada, conflitos de
forma, presets e ECO16 revisado; ver 3.35/GDD 12.51. Nenhuma alteração de
combate.
```

```
- 0.46 — BAL1–BAL4, J1–J12, PVE1–PVE14 e D52–D56 de referência; Impmon revisado,
boss Mapa 1 e proteção inicial; 3.36/GDD 12.52. H15 pendente. Nenhuma mudança de
fórmula universal, nenhuma simulação executada nesta revisão.
```

```
- 0.47 — VIT1, D57–D62, H15–H17, ECO32–ECO37 (ECO33 pendente): HP máximo
derivado 2× VIT, cinco Champions, sustentação +50%, drops e poções revisados.
Ver 3.37/GDD 12.53. Sem nova execução de simulador nesta consolidação.
```

```
- 0.47 (complemento) — TERM1 e HUNT1–HUNT6 aprovados, ECO33 candidato por duas
retas, drops de bosses de Hunt em aberto; ver 3.38/GDD 12.54. Sem nova
simulação.
```

```
- 0.47 (complemento Ultimate) — D63–D67 aprovados; D65 C 300%, D66 DoT coletivo
10%; H18–H20 e derivações matemáticas; CSVs das duas baterias conferidos por
leitura; ver 3.39/GDD 12.55. Nenhuma nova simulação.
```

```
- 0.47 (complemento Mapa 2, 04/12/2026) — D68–D76, D74 ref.25%/teto50%, H21–H27
(H27 revisável), PVE18–PVE20 e bosses; 3.40/GDD 12.56. ELN inalterada.
```

```
## 3.41. Revisão 0.48 — Fragmentação H28, multihit híbrido e SIM1
```

```
**Revisão 0.48 — 05/12/2026.** Decisões confirmadas após 0.47; parâmetros dos
seis Ultimate são candidatos numéricos, ainda não aprovados. Preservar
histórico; esta seção prevalece em conflito. AL02 ratifica D52/D53/D54/D56. D74
Strike Fang: ELN ref. 20%, teto 40%, K0=55, 160% SKI; demais parâmetros
preservados. SIM1 aprovado e implementado em código derivado do motor original;
roster oficial 47 formas, candidatos seis separados. J13 aprovado: Jogress
distintas coexistem livremente no limite de três slots, sem penalidade de
quantidade; proibição de formas idênticas e exceção Dracomon preservadas;
Paildramon e Silphymon F=1,5/um slot, outras formas configuráveis
individualmente sem progressão obrigatória de ocupação/F. Não antecipar Mega.
D77–D82 aprovados conceitualmente; H28–H31 aprovados com ajuste H30.
```

```
**H28:** estado convencional F_c=max(aplicações convencionais) e cumulativo
F_a'=min(0,75,F_a+f), por alvo e combate; F_ef=max(F_c,F_a), HP disponível=HP
original×(1−F_ef), HP atual limitado ao disponível; sem alteração de VIT/escudo,
DoT sobre HP original; cura limitada ao disponível; fim do combate restaura
máximo sem cura automática. Piso 25% do HP original para Cyberdramon (cap 75%
fragmentado) aprovado para primeira bateria, controle piso 40%. Não soma com
```

# `convencional.` 

```
**H29/H30/H31:** Silphymon sorteia uniformemente entre todos combatentes vivos
(inclui executor), independentemente a cada impacto. Por alvo e por skill,
contador reinicia a cada execução; inimigo recebe dano crescente linear por
repetição, aliado recebe escudo crescente por repetição. Escudo não soma;
comparar capacidade do novo escudo ao restante do vigente, maior substitui
(H11); empate mantém vigente no protótipo. H22: todos os impactos sequenciais no
instante da aplicação, sem ações inimigas intercaladas, reavaliar vivos,
interromper restante quando combate termina; sem energia extra.
```

```
#### Fichas candidatas recomendadas — valores naturais N1/100%, básico 100% ATK
```

```
| ID | Forma / afinidade / função | VIT/ATK/SKI/DEF | Intervalo / energia |
Skill (nome de trabalho) | Exec./aplic. |
```

```
|---|---|---|---|---|---|
```

- `| D77 | Gogmamon / Data / tanque protetor | 165/65/50/170 | 2,0 / 12 | Crystal Guard | 1,6/1,0 |` 

- `| D78 | Garudamon / Free / DPS multihit | 100/135/145/70 | 1,5 / 12 | Wing Blade | 1,7/1,1 |` 

- `| D79 | Cyberdramon / Vaccine / DPS debuffer | 125/150/85/90 | 1,8 / 10 | Erase Claw | 1,7/1,1 |` 

- `| D80 | Wingdramon / Vaccine / DPS acelerador | 110/100/165/75 | 1,3 / 14 | Blaze Sonic Breath | 1,6/1,0 |` 

- `| D81 | Groundramon / Virus / bruiser | 145/145/80/80 | 2,0 / 11 | Scrapless Claw | 1,7/1,1 |` 

- `| D82 | Silphymon (Aquilamon+Gatomon) / Free / DPS protetor | 90/175/350/60 | 2,0 / 18 | Dual Sonic Arrow | 1,8/1,2 |` 

- `D77: +40% DEF própria inicial, +10 pp por aplicação bem-sucedida, cap +80%, aliados vivos recebem metade da intensidade (20→40%), duração comum ELN ref. 6 s/teto 12, K0=50, H21. Sem dano.` 

- `D78: seis impactos aleatórios independentes; no n-ésimo sobre o mesmo inimigo, dano bruto=0,40 SKI×[1+0,10(n−1)]; contador por alvo por execução.` 

```
- D79: 200% SKI primeiro inimigo vivo; sobrevivente recebe f=0,20 F_ELN(r) de
Fragmentação cumulativa, K0=85, teto por aplicação 40%, cap agregado 75%
conforme H28.
```

```
- D80: 200% SKI primeiro inimigo vivo; frequência própria de básicos +35% fixa,
duração ELN ref.6 s/teto12, K0=165.
```

```
- D81: 200% SKI + 180% SKI×(1−HP atual/HP máximo disponível), primeiro inimigo
vivo, coeficiente 2→3,8, H26.
```

```
- D80/D81: descrição de ambas skills inclui Vínculo Dracônico: enquanto ambos
vivos na mesma equipe, cada um recebe 15% menos dano de básicos; terceiro não;
não acumula, atua no farm, H27. Não estender automaticamente a pares entre
estágios.
```

```
- D82: seis disparos globais H29, dano bruto=0,28 SKI×[1+0,10(n−1)] por inimigo;
escudo bruto=SKI×[0,13+0,03(n−1)] por aliado, duração fixa 5s, não soma,
comparação H11. Inclusão própria H31. F=1,5 já integrado a 675 pontos; demais
450. Sem novos parâmetros universais.
```

# `#### Bateria reproduzível (SIM1)` 

```
9.664 registros históricos integralmente reproduzidos nos indicadores
comparáveis, delta máximo 0; 6.480 batalhas de calibração (42 censuras, 19 KOs
mútuos), 2.160 cruzamento de posição/refino (11 censuras, 0 KOs mútuos), 11.712
antes do refino D81 (24 censuras, 29 KOs mútuos) e 11.712 finais (24 censuras,
28 KOs mútuos). Total de 32.064 execuções de balanceamento incluindo
reexecuções, não cenários únicos. Níveis 75/1.000/100.000, tamanhos 100/120/160,
oito Tamers de jogador, adversário sem Tamer; HP cheio e sem poções. Censura
120s não é derrota de jogo. Hunt dupla 100%, boss sintético solo 160% com cura;
sem inferir drops/dificuldade oficial. Posição parcialmente correlacionada ao
nível na grade principal, teste cruzado isolou posição. Resultados finais,
vitórias por 72 cenários (KO mútuo separado, censuras não vitórias):
```

```
| Forma focal | Farm vs Ultimate | Trio E0 | Trio E60 | Hunt | Boss sintético |
|---|---:|---:|---:|---:|---:|
```

```
| Gogmamon | 49/72 | 37/72 | 36/72 | 69/72 | 56/72 |
| Garudamon | 50/72 | 50/72 | 42/72 | 72/72 | 69/72 |
| Cyberdramon | 57/72 | 50/72 | 46/72 | 72/72 | 71/72 |
| Wingdramon | 46/72 | 49/72 | 50/72 | 72/72 | 70/72 |
| Groundramon | 43/72 | 32/72 | 32/72 | 71/72 | 57/72 |
| Silphymon | 42/72 | 46/72 | 46/72 | 72/72 | 70/72 |
| Paildramon | 72/72 | 70/72 | 71/72 | 72/72 | 72/72 |
| Angewomon | 39/72 | 54/72 | 56/72 | 72/72 | 71/72 |
```

```
D74 640 casos por referência (15/20/25%): trio E60 64/64/65 de 96; sustentação
58/58/60 de 128. D79 25% piso (f=20%) vs piso 40%: 71/72 vitórias boss ambas;
TTK vitórias 29,08 vs 30,25s; média 65,16% HP original fragmentado no piso 25%;
não prova necessidade de nerf; monitorar anti-boss. D81 C→D: frente 20→26/48,
soma trio 56→63/144; boss cruzado 119→121/144, justificativa defesa absoluta.
D77 frente 39/48 vs Etemon 35/48, MegaKabuterimon 34/48; boss sintético 13
censuras. D82 A→B: trio E60 59→46/72; frente 0/48 sobrevivências, retaguarda
40/48; Garudamon 41/48 na retaguarda. Trio E60 D82 dano individual normalizado/s
7,78 básicos+4,89 skills; Garudamon 8,75+7,71; escudo absorvido individual D82
4,22/s vs Angewomon 6,92/s, normalizados por G×tamanho.
```

```
Silphymon+Paildramon+convencional 72/72 vs Silphymon+dois convencionais 45/72;
especialização preservada mas alerta para dominância Jogress, sem reabrir J13.
Dragões 46/72 com vínculo vs 41/72 sem. Os resultados não representam PvP
homologado nem economia persistente. Não alterar fichas oficiais com candidatos
sem ratificação.
```

```
Arquivos: `DMI_Simulador_rev_0.48.zip` contém código, histórico, CSVs, logs,
README e testes; usar `roster.py` como única fonte oficial, `candidates.py` para
variantes. Limitações operacionais herdadas e ressalvas no README.
```

```
## 3.42. Revisão 0.49 — Ratificação e recalibração D82
```

```
**Ratificação e recalibração D82 — 05/12/2026.** D77–D81 aprovadas integralmente
pelo responsável, incluindo todos os parâmetros da revisão 0.48. D82 permanece
em calibração numérica; H28–H31/J13 e D74 preservados. Objetivo aprovado de
design para D82: performance global claramente superior à maioria dos Ultimate
convencionais, próxima (não necessariamente igual) a Paildramon; preservar
fragilidade e identidade híbrida. Não tornar equivalência em farm ou cada função
uma exigência isolada.
```

```
**Candidato recomendado Z18E22, ainda não ratificado:** Silphymon Free, F=1,5, 1
slot, VIT/ATK/SKI/DEF = 100/175/330/70 (675), HP natural=200, básico 100% ATK,
intervalo 1,8 s, energia 22. Dual Sonic Arrow: seis impactos globais H29–H31,
execução/aplicação 1,5/0,9 s, escudos 5 s fixos. Dano bruto n-ésimo impacto no
mesmo inimigo = 0,55 SKI×[1+0,10(n−1)]; escudo bruto n-ésimo impacto no mesmo
aliado = SKI×[0,25+0,06(n−1)], maior escudo prevalece H11. A proposta do
responsável (35%/15%/+5pp, sem demais mudanças) foi testada; não se mostrou
suficientemente próxima do controle Paildramon em combate avançado. Não alterar
fórmulas universais. K0 herdado no código sem uso no efeito linear.
```

```
**Testes:** 24.516 execuções totais, 56 censuras (limite 120 s), 27 KOs mútuos.
Não são cenários independentes. Motor idêntico ao da revisão 0.48 (SHA256
afb9baaf20745e7b0b9fe384ae26378ae3287c5df7280c75f7979a1b4576d14c), sem
alterações nas regras. Comparações pareadas com os mesmos dois parceiros por
caso, 72 casos por modo na grade principal, níveis 75/1000/100000, tamanhos
100/120/160; 72 casos independentes (adversários incluem novas formas
convencionais; Tamers nos dois lados); 48 casos cruzados por posição, 36 de boss
sintético de estresse. HP cheio, sem poções ou economia persistente. Hunt e boss
são fixtures, não homologação. A posição e nível parcialmente correlacionados na
grade principal; cruzamento de posição mitiga essa limitação.
```

```
| Cenário | Rev. 0.48 | Proposta 35/15/+5 | Z18E22 | Paildramon |
```

```
|---|---:|---:|---:|---:|
```

- `| Farm principal |43/72|43/72|52/72|72/72|` 

- `| Trio E0 principal |43/72|47/72|56/72|69/72|` 

- `| Trio E60 principal |45/72|51/72|65/72|70/72|` 

- `| Solo principal |55/72|62/72|72/72|72/72|` 

- `| Hunt principal |72/72|72/72|72/72|72/72|` 

- `| Boss sintético principal |70/72|70/72|71/72|72/72|` 

- `| Trio E0 independente |33/72|34/72|53/72|65/72|` 

- `| Trio E60 independente |28/72|33/72|60/72|65/72|` 

- `| Boss estresse |9/36|10/36|16/36|12/36|` 

- `| Sobrevivência própria frente |0/48|0/48|5/48|21/48|` 

- `| Sobrevivência própria retaguarda |38/48|42/48|48/48|48/48|` 

```
A variante intermediária 50%/22%/+5pp com os demais parâmetros de Z18E22 teve
64/72 vitórias E60 principal e 56/72 independente. Z18E22: DPS individual
normalizado em trio independente E60, básicos 9,51 + skill 12,59 = 22,10;
absorção efetiva normalizada 6,30/s. Paildramon 12,20+12,34=24,54; Garudamon
8,27+7,45=15,72; Angewomon absorção 5,97/s. Indicadores dependentes das equipes
e duração; não provar superioridade universal. Silphymon pode superar
especialistas em certas composições, risco aceito para investigação; dominância
conjunta com Paildramon ainda não reavaliada após reforço. Reavaliar economia e
coexistência quando concluir elenco; sem declarar paridade em farm/E0.
```

```
**Arquivos:** DMI_Simulador_rev_0.49.zip; 52 oficiais em roster.py, Silphymon
candidato isolado em candidates.py; fichas.csv com status; experimentos_0.48
congelados para reproduzir as baterias, ZIP 0.48 original preservado, testes
unitários passaram na nova base. Sem nova regressão integral do motor, que não
mudou; não confundir testes unitários com homologação.
```

```
## 3.43. Revisão 0.50 — Ratificação D82, Rookie do Mapa 3 e novas mecânicas
```

```
**Vigência em 07/12/2026.** D82 (Silphymon Z18E22) ratificado após a rev. 0.49.
D83 (GM1), D84 (GA2), H32 e H33 aprovados integralmente; D85 aprovado com os
dois ajustes finais expressos do responsável: energia 10 por básico e buff de
DEF de 30%. A proposta anterior de 8 de energia e 35% DEF fica substituída. Não
reabrir as demais fichas, H13, D74 (ref.20%/teto40%), J13 ou as constantes
universais. Os registros históricos são preservados; prevalece esta seção em
conflito.
```

# `#### Fichas vigentes — referência N1, tamanho 100%` 

```
| ID | Forma | Estágio | Afinidade / função | VIT | ATK | SKI | DEF | HP | F |
Intervalo (s) | Energia por ação | Skill (nome de trabalho) | Exec./aplic. (s) |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
```

```
| D82 | Silphymon | Ultimate | Free / DPS protetor | 100 | 175 | 330 | 70 | 200
```

```
| 1,5 | 1,8 | 22 | Dual Sonic Arrow | 1,5/0,9 |
```

```
| D83 | Gomamon | Rookie | Vaccine / bruiser defensivo | 70 | 60 | 30 | 40 | 140
| 1 | 1,8 | 12 | Arctic Guard | 1,2/0,7 |
```

```
| D84 | Gaomon | Rookie | Data / DPS Bleed | 50 | 65 | 50 | 35 | 100 | 1 | 1,3 |
12 | Double Backhand | 1,3/0,8 |
```

```
| D85 | Gabumon (Black) | Rookie | Virus / suporte defensivo, Cleanser | 55 | 60
| 40 | 45 | 110 | 1 | 1,5 | 10 | Black Purge | 1,2/0,7 |
```

```
Todos usam básico 100% ATK, um slot de formação e uma skill por forma. HP=2×VIT
efetiva (VIT1); orçamento natural Rookie=200, Silphymon=675 já incluindo F=1,5
(não multiplicar F novamente). Energia por ação, não por impacto; farm
convencional sem skills/energia. D85 mantém os atributos, intervalo e tempos
anteriores. Nomes das três novas skills são nomes de trabalho mantidos da ficha
aceita.
```

```
- **D82:** seis impactos globais H29–H31, sorteio uniforme entre todos os vivos
incluindo executor, independente por impacto. Contador por alvo e por execução.
Inimigo: dano bruto = 0,55×SKI efetiva×[1+0,10(n−1)]. Aliado: escudo bruto = SKI
```

```
efetiva×[0,25+0,06(n−1)], duração fixa 5 s, H11 (novo versus capacidade
restante, sem soma). H22 para resolução sequencial. Aquilamon + Gatomon é
receita conceitual da Jogress; requisitos específicos de obtenção de Silphymon
ainda não formalizados. J13 permanece vigente.
```

```
- **D83:** Arctic Guard reduz em 40% fixos o dano de básicos e skills de dano
direto recebido pelo próprio Gomamon, após modificadores convencionais e antes
do escudo; não reduz dano periódico, incluindo Bleed. Duração ELN ref.5 s/teto
assintótico 10 s, K0=30. Sem cura, escudo, dano ou DEF adicional.
```

```
- **D84:** Double Backhand aplica Bleed no primeiro inimigo vivo, sem dano
imediato; duração fixa de 8 s, dano bruto por ativação = 0,95×SKI efetiva do
aplicador. Aplicações independentes cumulativas; cada básico concluído pelo alvo
aciona as aplicações ativas, após dano e energia desse básico. H33. Dano sujeito
a DEF, afinidade e escudos; não gera energia e permanece após derrota do
aplicador.
```

```
- **D85:** Black Purge avalia a situação no instante da aplicação. Se algum
aliado vivo (incluindo executor) tiver redução de DEF ativa, seleciona o afetado
de menor HP atual absoluto e remove integralmente sua redução de DEF. Não remove
ATK↓, Slow, supressão, anticura, DoT/Bleed, stun ou Fragmentação. Não concede
buff nessa ramificação. Se nenhum aliado vivo tiver redução de DEF, concede +30%
DEF fixa ao aliado vivo com menor HP atual absoluto (inclui executor), duração
ELN ref.5 s/teto 10 s, K0=40. Empate por ordem de campo. Buff não soma com buffs
da mesma propriedade/direção: maior efeito ativo prevalece (H10). Um único
resultado por aplicação; não acumula Cleanse e buff no mesmo cast. Sem dano
direto; não restaura HP, energia ou dano passado. A quantidade discreta de 1–2
efeitos por SKI e políticas amplas de Cleanse das propostas anteriores foram
descartadas para esta ficha.
```

# `#### H32–H34 e delimitação operacional` 

```
- **H32 aprovado — Resistência direta:** fator multiplicativo (1−r_res) sobre
dano direto após DEF, afinidade e demais modificadores convencionais, antes de
escudo. Não altera DEF ou HP máximo, não soma intensidade de reaplicações, não
atua em DoT/Bleed. D83 escala somente duração pelo ELN. A interação entre fontes
distintas de mitigação direta (incluindo H27 e Henry) deve ser homologada sem
reabrir as fichas por presunção.
```

```
- **H33 aprovado — Bleed:** regra geral de gatilho por ação básica concluída do
alvo afetado, não por ticks de tempo fixo. Uma ativação de cada aplicação ativa
por ação básica, não por hit; nenhuma ativação por skills, interrupções ou ações
não concluídas. O básico resolve primeiro, incluindo sua energia; não cancelar
retroativamente a ação. Aplicações independentes acumulam, relógio de duração
corre em tempo real inclusive durante pausas de básicos; efeitos persistem após
derrota do aplicador. D84 escala intensidade linear por SKI e tem duração fixa;
não impor esses parâmetros a todos os futuros Bleeds. Recalcular mitigação em
cada ativação, sem geração extra de energia. Convenção experimental anterior:
ação exatamente na expiração não aciona Bleed; resolução simultânea, snapshot
versus leitura dinâmica de SKI/modificadores e ordem de múltiplas ativações
ainda sujeitos à homologação. H15 (DoTs temporizados) permanece inalterado.
- **H34 / GB-R — escopo específico de D85:** elegibilidade por habilidade, nesta
forma exclusivamente DEF↓. Seleção e bifurcação descritas acima foram aceitas na
revisão de D85; não ratificar política universal de remoção de outras
categorias. Interpretação operacional para implementação a validar: eliminar
todas as aplicações elegíveis de DEF↓ do aliado selecionado, inclusive as
latentes ainda vigentes, para que uma redução inferior não reapareça
imediatamente. Não alterar registros de DEF↑. Ordem de eventos concorrentes e
retomada de efeitos inferiores em H10 ainda pendentes. As regras de Cleanse nas
formas Champion/Ultimate serão discutidas individualmente.
```

# `#### Estado de calibração e fonte de verdade` 

```
A versão final D85 (10 energia/30% DEF) foi escolhida por intenção de design,
para evitar que a forma seja valorizada sobretudo por baixa geração energética
em composições de básicos ou pelo buff de DEF em vez de sua identidade de
Cleanser. EPS contínua de referência = 10/1,5 = 6,6667 (antes 15/1,5=10;
candidato 8/1,5=5,3333); DPS básico bruto permanece 60/1,5=40. Não tratar EPS
```

```
contínua como energia efetiva por segundo com pausas coletivas. Performance da
combinação final será medida quando implementada; nenhuma nova simulação nesta
consolidação.
```

```
As baterias exploratórias anteriores foram relatadas no chat (29.412 execuções
dos três Rookie e 44.064 da revisão D85, regressões parciais de 144 cenários em
cada rodada). O código/logs dessas baterias não estão disponíveis entre os
arquivos da revisão 0.49 inspecionados nesta consolidação; números relatados não
foram reexecutados/auditados aqui. A comparação D85 anterior vs candidato 8/35%
relatou 869/1.728 vs 984/1.728 vitórias somadas em seis modalidades; não
atribuir esses números à combinação final 10/30%. Greymon + Garurumon foi
fixture de boss, não a dupla do Mapa 3. Não houve homologação de PvP, economia,
persistência ou balanceamento integrado. SIM1 preservada: o motor e o roster
arquivados na rev.0.49 continuam históricos (52 oficiais + D82 candidato no
CSV); não contêm a implementação vigente de D83–D85, H32–H34. Nesta revisão
exclusivamente documental, o elenco aprovado é 56 formas (20 Rookie, 18
Champion, 18 Ultimate, incluindo 2 Jogress); atualizar código, testes e
exportação de fichas antes da próxima bateria que use essas regras. Nenhum
ZIP/simulador atualizado nesta entrega.
```

# `#### Expressões de referência para implementação` 

```
Usar ELN H13 sem mudar constantes:
```

```
$$r=\frac{SKI_{ef}}{K_0 G(N)}\left[1+0{,}10\left(1-\frac{1}{G(N)}\right)\right],
\qquad F_{ELN}(r)=\begin{cases}r&r\le1{,}8\\2-\frac{0{,}2}{1+(r-1{,}8)/0{,}2}
&r>1{,}8\end{cases}$$
```

```
D83 e ramificação buff de D85: $t=5F_{ELN}(r)$ segundos; $K_0=30$ e $40$,
respectivamente. Referência N1/100%, SKI igual a K0: t=5 s, limite 10 s. A
intensidade fixa não escala simultaneamente. D83: $D_{pre\ escudo}=D_{conv}(1-
0{,}40)$ se dano direto e resistência ativa; caso contrário $D_{conv}$, onde
$D_{conv}$ já inclui modificadores convencionais. Aplicar H11 depois. Ex.: 100
de dano convencional direto → 60 antes do escudo. Não confundir com aumento de
DEF.
```

```
D84: para uma ação básica concluída do alvo em t, cada aplicação j ativa
contribui $D_{bruto,j}=0{,}95 SKI_{ef,j}$; aplicar M2, afinidade e modificadores
pertinentes por instância e H11 em sequência. Soma bruta para uma aplicação e k
ativações enquanto alvo vivo = $0{,}95 SKI_{ef}k$ sob SKI constante. k depende
das ações efetivamente concluídas, não de $\lfloor 8/I\rfloor$ universal:
pausas, stun, Slow, haste e fase do relógio mudam o número de ações. Não
adicionar ticks artificiais nem energia por Bleed. Não alterar H15 ou aplicar
H32 a esse dano.
```

```
D85: seja A o conjunto de aliados vivos, B o subconjunto com DEF↓ ativa. Se B
não vazio, alvo $\arg\min_{i\in B}(HP_i,slot_i)$ e remover DEF↓ elegível; se B
vazio, alvo $\arg\min_{i\in A}(HP_i,slot_i)$ e aplicar $b_{DEF}=0{,}30$ por
$5F_{ELN}(r)$, conforme H10. Comparação lexicográfica; HP atual absoluto, não HP
percentual/EHP. Para um alvo sem outros modificadores de DEF, $DEF'=1{,}30 DEF$;
mitigação $M=0{,}9 DEF'/(K_D+DEF')$. Em N1 bilateral, DEF=45, K_D=40: M sem
buff=47,6471%, com buff=53,4518%; dano recebido passa de 52,3529 a 46,5482 por
100 de bruto, redução relativa 11,0877%. Não confundir DEF+30% com resistência
direta de 30%. Sem novo multiplicador universal.
```

```
Para D85, testar após implementação a relevância do Cleanse em relação ao buff e
à fase de carga coletiva. Métricas: frequência de aplicações, proporção
Cleanse/buff, efeitos removidos e duração remanescente, DEF útil (tempo/dano
evitado), ordem em relação a Blue Blaster e Fox Fire, sobrevivência, TTK e
desempenho em equipes de básicos. Comparar 10/30% com ablações de skill e
energia preservando as composições; não considerar previamente a variante 8/35%
superior em intenção de design. Testar especificamente múltiplas reduções de DEF
latentes e empate de HP, ausência de alvo elegível, executor como alvo, aliados
derrotados, maior buff já ativo, supressão de energia, alterações de SKI,
```

```
aplicação interrompida e efeitos concorrentes.
```

```
#### PVE21–PVE23 — Mapa 3 (região glacial)
```

```
| ID | Estado e decisão |
|---|---|
| PVE21 | Aprovado: gelo/neve; farm convencional de Gomamon (Vaccine), Gaomon
(Data) e Gabumon (Black) (Virus), todos Rookie Nv.25. Público-alvo: equipes
Champion; acesso antecipado com Rookie permitido, assumindo risco, sem novo
bloqueio artificial. |
```

```
| PVE22 | Aprovado: boss duplo **Icemon + Garurumon convencional**, ambos
Champion Nv.25. Garurumon é Vaccine na ficha vigente, não Data nem a versão
Black. Icemon é novo Champion a desenvolver (Data como direção de trabalho).
IceDevimon foi retirado desta dupla e reservado para possível inclusão futura
via Impmon/DemiDevimon; nenhuma receita de convergência aprovada. Energia
inicial 60 bilateral (B6). Tamanho, formação e ordem de skills dos bosses ainda
pendentes; 100% e Icemon frente/Garurumon atrás são referências sugeridas, não
decisões homologadas. |
```

```
| PVE23 | Aprovado em direção: bosses evoluídos de Farm entregam os mesmos tipos
de recompensa dos demais bosses, DNA e ovos vinculados ao Rookie de origem
(Icemon→Gotsumon; Garurumon→Gabumon), com pequeno aumento de drop rate. Não
dropam ovos que eclodam diretamente como Champion. HUNT2–HUNT4 preservados como
referência de tipos de recompensa, rolagens independentes, grade universal,
multiplicadores e ausência de chips/proteções. O percentual elevado exato ainda
não foi ratificado (6% foi apenas sugestão); a quantidade de DNA e demais
detalhes de implementação não foram alterados nesta revisão. |
```

```
Novas linhas em desenvolvimento: Gomamon→Ikkakumon→Zudomon;
Gaomon→Gaogamon→MachGaogamon; Gabumon (Black)→Garurumon (Black)→WereGarurumon
(Black). Gotsumon→Icemon é nova ramificação a desenvolver, preservando
Golemon→Gogmamon. A escolha irreversível e o detalhamento de custos/requisitos
da nova ramificação devem ser formalizados antes da implementação, sem assumir
automaticamente regras específicas de Dracomon. Meteormon/Insekimon é somente
possibilidade para o Ultimate de Icemon; identidade de aceleração coletiva e
mesmo escolha de forma permanecem em aberto, por solicitação do responsável. Não
antecipar definições de Ultimate. Sprites dos quatro novos Champion constam
nominalmente em `DMI Sprites.md`, sem auditoria visual/animacional.
```

```
Garurumon convencional reutiliza exatamente a ficha vigente: Champion Vaccine,
VIT/ATK/SKI/DEF 85/70/100/45, HP 170, intervalo 1,4 s, energia 15, básico 100%
ATK; Fox Fire aplica DEF−25% fixa a todos os inimigos vivos, duração ELN ref.4,5
s/teto 9 s, K0=100, exec./aplic.1,3/0,8 s. Nenhuma segunda ficha exclusiva de
boss. PVE1 e B6 preservados. A configuração do boss e a difficulty serão
calibradas após Icemon ser desenvolvido, considerando equipes Rookie e Champion,
diferentes afinidades, posições, ordens, HP e energia. B7.1, encontros/pesos,
drops de Hunt e demais pendências anteriores permanecem em aberto; revisitar
especialmente o PvE de Farm após finalizar o elenco.
```

```
## 3.44. Revisão 0.51 — Elenco MVP concluído: Champion e Ultimate do Mapa 3
```

```
**Autoridade e escopo:** decisões expressas nas rodadas de Champion e Ultimate
do Mapa 3, culminando na aprovação de D93/D93.1 em 08/12/2026. Esta seção
prevalece sobre as propostas e pendências históricas relativas a essas fichas.
Encerrado o desenho das fichas do MVP, não a homologação de combate ou o
conteúdo PvE/economia. Não reabrir fichas aprovadas sem evidência ou nova
decisão. IDs IK1/GG1/GB-C1/IC1 mantidos conforme ratificação; não atribuir
silenciosamente D86–D89 (numeração conceitual anterior não consolidada). Nomes
das skills são os nomes de trabalho aceitos nas fichas, sujeitos a revisão de
nomenclatura.
```

```
#### Fichas aprovadas — N1, tamanho 100%
```

```
| ID | Forma | Estágio | Afinidade / função | VIT | ATK | SKI | DEF | HP |
```

```
Intervalo (s) | Energia/ação | Skill | Exec./aplic. (s) |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
```

```
| IK1 | Ikkakumon | Champion | Vaccine / Bruiser | 105 | 85 | 50 | 60 | 210 |
1,8 | 12 | Harpoon Torpedo | 1,5/0,9 |
```

```
| GG1 | Gaogamon | Champion | Data / DPS Bleed | 75 | 95 | 75 | 55 | 150 | 1,3 |
12 | Spiral Blow | 1,5/0,9 |
```

```
| GB-C1 | Garurumon (Black) | Champion | Virus / Cleanser | 85 | 90 | 60 | 65 |
170 | 1,4 | 10 | Black Purge | 1,3/0,8 |
```

- `| IC1 | Icemon | Champion | Data / Tanque controlador | 110 | 55 | 55 | 80 | 220 | 1,8 | 12 | Glacial Strike | 1,5/0,9 | | D90 | Zudomon | Ultimate | Vaccine / Bruiser retaliação | 155 | 125 | 80 | 90 | 310 | 1,8 | 12 | Vulcan's Hammer | 1,7/1,1 |` 

- `| D91 | MachGaogamon | Ultimate | Data / DPS Bleed | 110 | 140 | 120 | 80 | 220 | 1,3 | 12 | Winning Knuckle | 1,6/1,0 |` 

```
| D92 | WereGarurumon (Black) | Ultimate | Virus / Cleanser | 130 | 155 | 75 |
90 | 260 | 1,4 | 10 | Black Purge | 1,5/0,9 |
```

```
| D93 | Meteormon (Insekimon) | Ultimate | Data / DPS acelerador | 120 | 185 |
70 | 75 | 240 | 3,0 | 18 | Orbital Resonance | 1,5/0,9 |
```

```
Todos F=1, um slot, uma skill por forma, básico 100% ATK; orçamento Champion 300
e Ultimate 450. D93 energia 18 natural, 6 sob aceleração própria. Fórmulas de
crescimento/DEF/ELN permanecem vigentes, sem multiplicar orçamento novamente.
```

# `#### Efeitos aprovados` 

```
- **IK1:** dano direto 160% SKI no primeiro inimigo vivo; resistência própria de
40% fixa (H32), duração ELN ref.5 s/teto 10 s, K0=50. Não transfere resistência
a aliados.
```

```
- **GG1:** dano direto 120% SKI no primeiro inimigo vivo; se sobreviver, aplicar
Bleed de 95% SKI por ação básica concluída, duração fixa 8 s, H33. Substitui
candidato 160%/70% por escolha de identidade, sem nova bateria.
```

```
- **GB-C1:** se houver DEF↓ em aliados vivos, remover integralmente DEF↓ de até
dois afetados, prioridade menor HP atual absoluto, empate por ordem de campo,
incluindo executor. Se nenhum afetado, +30% DEF fixa ao primeiro aliado vivo da
formação, incluindo executor, ELN ref.5 s/teto 10 s, K0=60. Não usar capacidade
sobrante para buff quando houver Cleanse. Não limpar outras categorias. A
mudança de alvo do buff (frente, não menor HP) foi aprovada; a regra D85 Rookie
permanece distinta.
```

```
- **IC1:** selecionar inimigo vivo de maior frequência efetiva de básicos no
instante da aplicação, considerando haste/Slow/Takato sem zerar por pausas de
skills/stun; empate ordem de campo. Dano 160% SKI, sobrevivente recebe Slow de
35% fixo (redução de frequência, não acréscimo de intervalo), ELN ref.5 s/teto
10 s, K0=55, H25.
```

```
- **D90:** primeiro inimigo vivo, dano bruto 160% SKI + retaliação armazenada;
consumo na aplicação bem-sucedida; resistência própria 40% fixa, ELN ref.6
s/teto 12 s, K0=80. Acúmulo desde o início da batalha segundo H35, sem depender
de resistência ativa.
```

```
- **D91:** mesmo seletor de IC1; dano 125% SKI, sobrevivente recebe Bleed 100%
SKI por ação básica concluída, duração fixa 8 s, aplicações independentes
cumulativas H33.
```

```
- **D92:** se algum aliado vivo tiver DEF↓ ativa, purificar integralmente DEF↓
de todos os aliados vivos afetados, incluindo executor. Caso nenhum tenha DEF↓,
conceder imunidade temporária a novas aplicações de DEF↓ a todos os aliados
vivos, incluindo executor, ELN ref.5 s/teto 10 s, K0=75. H36. Ramos mutuamente
exclusivos; não concede buff DEF↑ nem imunidade após Cleanse; outras categorias
intactas. Especialização deliberadamente situacional; MetalGarurumon (Black)
futuro poderá ampliar utilidade, sem ficha Mega aprovada.
```

```
- **D93/D93.1:** Orbital Resonance sem dano direto. Meteormon recebe +200%
frequência própria fixa, demais aliados vivos +20% frequência fixa, duração ELN
ref.8 s/teto 16 s, K0=70. Maior buff de frequência prevalece H25/H10. Durante
aceleração própria de Orbital Resonance, energia por ação de Meteormon cai de 18
para 6; na expiração retorna a 18 imediatamente. Não compensar Takato ou
aceleração residual nos aliados, não aplicar regra global de compensação. Farm
comum continua sem skill/energia. Intervalo natural 3 s, sob buff próprio 1 s
```

# `antes de outros modificadores.` 

# `#### H35, H36 e expressões de implementação` 

```
**H35 ratificado — Retaliação:** armazenar 50% do dano direto efetivamente
perdido em HP por Zudomon desde o início da luta, após mitigação e escudo,
excluindo DoT, Bleed e Fragmentação. Não acumular dano absorvido pelo escudo nem
dano evitado; cura não reduz a reserva. Teto 150% SKI efetiva. Para SKI
constante, R' = min(1,5 SKI, R + 0,5 D_HP); dano bruto da skill = 1,6 SKI + R,
máximo 3,1 SKI. Resolver dano de saída normalmente contra DEF/afinidade/escudo
do alvo. Consumo integral na aplicação bem-sucedida (não no início do cast),
reset ao fim do combate. Homologar overkill, mudança de SKI durante acúmulo,
simultaneidade, morte/interrupção, persistência de estado e ordem de
consumo/renovação; não permitir transferência de reserva entre batalhas.
```

```
**H36 ratificado — Imunidade seletiva:** enquanto vigente, bloquear novas
aplicações da categoria indicada pela skill (D92: DEF↓), sem impedir dano direto
nem outras categorias da mesma skill. Não restaurar dano passado ou remover
efeitos retroativamente. Homologar reaplicação, efeitos latentes, expiração
simultânea e interação com H10/H34; não presumir imunidade global a debuffs.
```

```
**ELN:** para cada duração indicada, t = t_ref × F_ELN(r) de H13, com K0 da
ficha. Não mudar a função ou escalar simultaneamente intensidade fixa. H25:
frequência efetiva = (1+b_freq)(1+b_Takato)(1−r_slow)/I, preservando progresso
do temporizador; em IC1/D91 seleção ignora suspensão temporária de ação. +200%
significa fator 3, não fator 2. D93.1: g = 18/(1+2)=6 durante o buff próprio;
EPS contínua própria = 18/3=6 antes e 6/1=6 após, sem outros modificadores. DPS
bruto contínuo = 185/3=61,6667 antes e 185 após. Solo E0, se buff
hipoteticamente sempre ativo, ceil(100/6)=17 básicos (17 s) versus 6 básicos de
18 (6 s) sem compensação sob haste; duração real, pausas e energia coletiva
mudam o resultado. A compensação não garante que buff expire entre casts em
equipe. H16 supressão atua sobre a contribuição vigente; detalhes de
coexistência e transições de efeitos a homologar. Não extrapolar D93.1 para
Wingdramon/Coredramon ou Tamers.
```

# `#### Mapa 3, evolução e escopo` 

```
PVE21 e PVE22 ratificados: farm glacial com Gomamon, Gaomon, Gabumon (Black),
Rookie nível 25. Boss Champion **Icemon (Data) posição 1 + Garurumon
convencional (Vaccine) posição 2**, ambos nível 25/tamanho **120%**, ordem Fox
Fire (Garurumon) → Glacial Strike (Icemon), energia inicial 60 bilateral.
PVE22.1 e PVE22.2 aprovados; 100% é cenário histórico, não configuração vigente.
Reutilizar fichas de jogadores (PVE1). PVE23 mantém DNA/ovo Rookie de origem
(Gotsumon/Gabumon), mesmos tipos de recompensa e pequeno aumento de drop rate,
valor exato pendente; não assumir 6%. Nenhum novo bloqueio de acesso por
estágio; validar demais requisitos de área.
```

```
Linhas completas: Gomamon→Ikkakumon→Zudomon; Gaomon→Gaogamon→MachGaogamon;
Gabumon (Black)→Garurumon (Black)→WereGarurumon (Black);
Gotsumon→Icemon→Meteormon (Insekimon), em paralelo a Golemon→Gogmamon.
Custos/requisitos de ramificação de Gotsumon e receita específica de Silphymon
ainda a formalizar; não inferir exceções. IceDevimon reservado para futuro.
Notas de direção Mega (pós-MVP, não fichas): MetalGarurumon continua redução de
DEF; CresGarurumon possível amplificação ofensiva coletiva; MetalGarurumon
(Black) oportunidade de ampliar utilidade de Cleanse. Não fixar outras
ramificações.
```

# `#### Contagem verificada do elenco` 

```
| Afinidade | Rookie | Champion | Ultimate | Total |
|---|---:|---:|---:|---:|
| Vaccine | 6 | 9 | 9 | 24 |
| Data | 6 | 5 | 5 | 16 |
| Virus | 5 | 5 | 5 | 15 |
```

```
| Free | 3 | 3 | 3 | 9 |
| **Total** | **20** | **22** | **22** | **64** |
```

```
Inclui dois Jogress (Paildramon e Silphymon), sem Dinobeemon. Contagem derivada
do CSV 0.49 (53 linhas, incluindo Silphymon então candidato) + 3 Rookie 0.50 + 8
novas formas; não confundir número de formas com número de espécies Rookie ou
instâncias colecionáveis.
```

# `#### Evidências relatadas e limites` 

```
Rodada Champion: 63.510 execuções relatadas, 149 KOs mútuos, 0 censuras;
regressão parcial de 288. A amostra de boss 120% vs jogadores 100% nível 25, HP
cheio, sem poções, relatou 0/144 vitórias de trios Rookie, 0/144 de duplas
Champion e 117/144 de trios Champion; não representa sessões persistentes. GG1
120%/95% e mudança de alvo GB-C1 aprovadas sem reexecução. Ultimate: 26.928
execuções relatadas, 280 KOs mútuos, 0 censuras, regressão parcial 144. D93.1:
9.360 combates comparativos relatados +216 de estresse +3 isolados; 71 KOs
mútuos e 2 censuras nas baterias competitivas/estresse; trio E60 163/288
original vs 172/288 compensado, solo E0 61/288 ambos; renovação antes da
expiração 239/246 vs 109/141 reaplicações. São resultados históricos relatados
em chat, não verificados nesta consolidação. Os scripts/logs dessas rodadas não
estão presentes nos arquivos locais disponíveis; não certificar
reprodutibilidade. SIM1 permanece: atualizar e versionar motor/roster/exportação
de fichas e testes antes da validação integrada. Arquivo 0.49 preservado, nenhum
simulador novo gerado. Nenhuma nova simulação nesta revisão documental. A
aprovação de fichas não equivale a homologação de PvE/PvP/economia.
```

```
**Roadmap e inventário de pendências vigentes:** Game Design rev.0.51, seção
12.60. Manter a ratificação de ECO33, XP por abate, probabilidades de bosses de
Hunt, precisão e ordem de eventos em aberto.
```

```
**Histórico:** 08/12/2026 — rev.0.51, consolidação das fichas e regras
aprovadas; sem alteração de simulador.
```

