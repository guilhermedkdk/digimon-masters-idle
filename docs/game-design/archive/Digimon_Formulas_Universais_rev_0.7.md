# Projeto Digimon — Fórmulas Universais: inventário de transição

**Revisão 0.7 | 01/12/2026**  
Inventário de transição: regras confirmadas são distinguidas de fórmulas candidatas. Níveis ilimitados na escala de centenas de milhares foram reconfirmados; HP, ATK, SKP e DEF única confirmados para MVP, sem SPD; curva de poder, orçamento e multiplicadores evolutivos iniciais aprovados; XP e parâmetros de combate continuam em aberto. Escaladores exclusivos de básicos e skills, farm sem skills, energia por ação e reinício dos temporizadores foram confirmados. O arquivo `Idle_Piece_Formulas_Universais.md` contém integralmente as fórmulas históricas anteriores.

## 1. Arquitetura de atributos aprovada e fórmulas de combate candidatas

### Crescimento de nível

$$G(N)=\left(1+\frac{N-1}{K_G}\right)^P$$

Aprovado (P2–P3): $K_G=50$, $P=1{,}5$. Nível ilimitado, evolução preserva nível, ganhos automáticos sem distribuição manual. Fórmula de XP ainda não definida.

### Orçamento natural sem Raridade

$$B=B_0\,G(N)\,E\,Q$$

$$C_{i,\mathrm{nat}}=B D_i,\qquad \sum_{i=1}^{m}D_i=1,\quad D_i\geq0$$

$m=4$ (HP, ATK, SKP e DEF); $E$ representa evolução e $Q=q(s)=s/100$ o multiplicador de tamanho confirmado. Aprovado como base inicial (O1–O3, E3): $B_0=200$, pesos iguais, $E=1/1{,}5/2{,}25$ para Rookie/Champion/Ultimate. Não usar multiplicador direto da letra. Ver seção 1.1. Não há multiplicador de Raridade. Aplicação de equipamentos/buffs/debuffs permanece em aberto. Não transferir automaticamente para E ou Q a diferença de poder que antes vinha de R.

### Escalonamento universal de efeitos

$$X_{\mathrm{bruto}}=\sum_{i=1}^{m}C_{i,\mathrm{efetiva}}S_i$$

Estrutura genérica preservada para expansão futura. No MVP, um único escalador por categoria: ATK para dano de básicos e SKP para todos os efeitos de skills. Modelos candidatos para efeitos quantitativos:

$$D_{\mathrm{bruto,basico}}=ATK\,c_b,\qquad X_{\mathrm{skill}}=SKP\,c_s$$

Coeficientes individuais por efeito/ação ainda não definidos. Um efeito de debuff em porcentagem ou tempo pode precisar de função limitada $f(SKP)$ em vez de multiplicação direta ilimitada; curvas e tetos em aberto. A regra de escalador único está confirmada, mas não as funções exatas. Skills podem futuramente usar escaladores adicionais.

### Mitigação

$$r=m_{\max}\frac{D}{K_D+D},\qquad X_{\mathrm{final}}=X_{\mathrm{bruto}}(1-r)$$

$D=DEF$ efetiva é a defesa única confirmada para ambos os tipos de dano no MVP. Distinção de básicos e skills confirmada; não confundir tipo de dano com escalador. Modelo histórico candidato:

$$K_D=K_{D0}G(N_{def})^\gamma\left(\frac{G(N_{atk})}{G(N_{def})}\right)^\delta$$

Referências históricas e proposta de revalidação: $K_{D0}=40$, $\gamma=0{,}90$, $\delta=1$, $m_{\max}=0{,}90$. Ainda não aprovados para Digimon. K não depende de tamanho nem evolução. Com dois Digimon iguais de 50 HP, ATK, SKP e DEF de referência, básico de 100% ATK e intervalo de 2s, mitigação 50% e TTK contínuo 4s no nível 1; 71,67% e 7,06s no nível 100.000. Sem habilidades, cura ou escudos; não representa desempenho real. A estrutura não contém Raridade, Qualidade ou nível do conteúdo. O FRC global continua descartado como modelo herdado, sem reintrodução proposta.

### Intervalo de básicos (MVP)

SPD não integra o conjunto de atributos. $T_i>0$ é intervalo individual listado na ficha; energia por ação é parâmetro separado. Não aplicar normalização antiga de AGI nem fórmula de cooldown. Variação por forma/instância e efeitos temporários a detalhar. Básicos aliados suspensos durante skills, temporizadores reiniciados ao fim. Tempo de execução ainda pendente.

### 1.1. Qualidade, tamanho e aprimoramento de ovos

**Confirmado:** grades D, C, B, A, S, SS e SSS imutáveis, faixas sobrepostas, aprimoramento até +10 garante tamanho máximo da classe se alcançado; chance de falha e destruição desejada no MVP. Escala global de tamanho 80–180%, preservada na evolução e representada visualmente; imutabilidade pós-eclosão é preferência provisória. Separar nível do ovo de nível de combate.

**Conversão confirmada:** para tamanho $s$ expresso em pontos percentuais (80 a 180):

$$q(s)=\frac{s}{100},\qquad C_{i,\mathrm{nat}}(s)=C_{i,\mathrm{nat}}(100)q(s)$$

Aplicar uniformemente a HP, ATK, SKP e DEF naturais. Ex.: 80/130/180 = 0,80/1,30/1,80; razão extrema 1,80/0,80=2,25. Sem lambda ou pesos específicos. Não aplicar tamanho duas vezes. Mesma forma, nível, tamanho e demais variáveis iguais produzem mesmo resultado independentemente da grade, upgrade ou caminho evolutivo. Proposta: não alterar automaticamente intervalo, energia, coeficientes ou hitbox. Efeitos de equipamentos/buffs ainda pendentes.

Integração aprovada como base inicial:

$$B=B_0G(N)E q(s),\qquad C_{i,\mathrm{nat}}=BD_i$$

**Faixas e aprimoramento:** para grade $g$, faixa inicial $[L_g,U_g]$, largura $W_g=U_g-L_g$ e $u\in\{0,\ldots,10\}$:

$$d_g=W_g/10,\qquad L(g,u)=L_g+u d_g,\qquad U(g,u)=U_g,\qquad A(g,u)=W_g(1-u/10)$$

D–S: largura 30 pp, passo 3 pp e teto S 160% confirmados. SS e SSS devem ter menor largura; propostas de 20/10 pp e passo 2/1 pp, respectivamente. Faixas candidatas: D 80–110, C 92–122, B 105–135, A 118–148, S 130–160, SS 150–170, SSS 170–180. Substituem as faixas de 40/50 pp. Limites exatos ainda a validar, exceto teto S e extremos globais. Distribuição uniforme confirmada, precisão em aberto. Se tamanhos inteiros inclusivos:

$$s\sim\mathrm{UniformeDiscreto}(L,U),\quad \mathbb E[s]=(L+U)/2,\quad P(s=U)=1/(U-L+1)$$

Em +10, resultado determinístico. Cada aprimoramento eleva a média em $d_g/2$ (1,5 pp em D–S, 1 pp em SS e 0,5 pp em SSS nas faixas candidatas). Em uma implementação uniforme contínua, a chance de ponto exato é zero quando L<U; a chance de teto depende da precisão.

**Risco e proteção — transições confirmadas:** por tentativa de u para u+1, $p_{s,u}+p_{f,u}+p_{d,u}=1$. Sucesso: $u\to u+1$; falha comum: $u\to u$; destruição sem proteção: ovo perdido; destruição com proteção: $u\to\max(0,u-1)$. Proteção altera a consequência, não as probabilidades. Primeiras etapas têm $p_{d,u}=0$; limiar exato em aberto, em torno de +5 foi exemplo. Custos e regras de consumo/obtenção de proteção ainda em aberto.

Sem proteção, se tentativas independentes e $p_{s,u}+p_{d,u}>0$:

$$P(\text{avançar antes de destruir}\mid u)=\frac{p_{s,u}}{p_{s,u}+p_{d,u}}$$

$$P(\text{chegar a +10 com o mesmo ovo}\mid +0)=\prod_{u=0}^{9}\frac{p_{s,u}}{p_{s,u}+p_{d,u}}$$

Com custo fixo por tentativa $c_u$, custo esperado na etapa até sucesso ou destruição é $c_u/(p_{s,u}+p_{d,u})$. Exemplo histórico ilustrativo de taxas constantes (não proposta de tabela real): 80% sucesso, 15% falha, 5% destruição em todas as 10 etapas; chance de +10 sem proteção ≈ 54,54%. A garantia de tamanho máximo é condicional a atingir +10.

**Modelo candidato com proteção:** para política fixa de proteção por etapa, $a_u\in\{0,1\}$ (1=proteger), probabilidades fixas e tentativas independentes, probabilidade $h_u$ de chegar a +10 com o mesmo ovo:

$$h_{10}=1,\qquad h_u=p_{s,u}h_{u+1}+p_{f,u}h_u+p_{d,u}a_u h_{\max(0,u-1)}$$

Destruição desprotegida contribui zero. Se há proteção em todas as etapas de risco, estoque ilimitado e chance de sucesso positiva em cada etapa, $h_u=1$; não há garantia de número máximo de tentativas. Para custo esperado até +10 ou destruição, usar recorrência análoga com custo esperado por tentativa somado; com estoque finito incluir o estoque no estado. Se consumo somente ao impedir destruição (proposta), custo esperado da proteção na tentativa é $a_u p_{d,u} c_{prot}$; se consumida a cada tentativa protegida, é $a_u c_{prot}$. Probabilidades e custos reais não definidos.

### 1.2. Orçamento e progressão — base inicial aprovada

$B_0=200$, $K_G=50$, $P=1{,}5$; $E_{Rookie}=1$, $E_{Champion}=1{,}5$, $E_{Ultimate}=2{,}25$. Orçamento igual por estágio, nível e tamanho, distribuição dos quatro atributos com pesos iguais; identidade adicional por ações, balanceadas conjuntamente. Para formas de mesmo nível, $B_{Ultimate,80}=B_{Rookie,180}$, dado $2{,}25\times0{,}8=1{,}8$; igualdade de orçamento não implica igualdade de combate. Sobreposição entre estágios aceita (E4). Curva de XP e requisitos evolutivos ainda em aberto.

Proposta de arquitetura futura: multiplicador de forma opcional $F_f=1$ por padrão, permitindo exceções para fusões e BM após validação, sem reintroduzir raridade. Não ativar bônus especiais no MVP sem decisão. Com essa extensão, $B=B_0G(N)E q(s)F_f$. A redistribuição da forma após evolução pode reduzir atributos individuais mesmo quando o total sobe; validar nas fichas.

## 2. Energia compartilhada — modelo analítico candidato

### Regra confirmada (sem parâmetros numéricos)

Nos combates com skills há uma barra coletiva. Cada ação básica gera energia (não multiplicar por hits/alvos no MVP); ao completar a barra consome-se toda a energia acumulada e executam-se as skills dos slots 1, 2, 3 sequencialmente. Não recarregar entre skills. Voltar a acumular energia após a conclusão da sequência. Energia por ataque pode variar; básicos automáticos e independentes com temporizador próprio. Todos os básicos aliados param na sequência; inimigos continuam agindo, salvo efeitos impeditivos. Digimon derrotados não geram energia e suas skills são ignoradas. Farm MVP só básicos, sem geração de energia. Combates com skills começam com barra vazia (E_0=0). Capacidade, fontes de variação, simultaneidade e excesso em aberto.

### Taxa aproximada de geração durante a fase de básicos

Os Digimon vivos atacam independentemente na fase de carga. Os derrotados contribuem zero. Se a energia por ataque é $e_i$ e o intervalo de básico é $T_i>0$, sem interrupções:

$$EPS_i=\frac{e_i}{T_i},\qquad \dot{E}\approx\sum_{i\in V}EPS_i$$

$V$ é o conjunto de Digimon vivos e aptos a atacar, assumido constante para a aproximação.

EPS é um indicador derivado durante a fase de básicos, não atributo aprovado. Intervalo e energia por ação são parâmetros independentes.

$$T_{\mathrm{carga}}\approx\frac{E_{\max}-E_0}{\dot{E}}$$

Para $\dot E>0$, com $E_0$ a energia inicial e $0\leq E_0<E_{\max}$ (no início de combate com skills, $E_0=0$). Esta é uma aproximação de taxa contínua; o tempo real depende dos instantes discretos de ataques, simultaneidade, acertos, interrupções e regras de excedente. Não implica SPD existente.

Se a sequência for estritamente serial, sem pausas adicionais, e cada skill durar $s_i$, então:

$$T_{\mathrm{seq}}=\sum_{i=1}^{3}s_i,\qquad T_{\mathrm{ciclo}}\approx T_{\mathrm{carga}}+T_{\mathrm{seq}}$$

Durante a sequência, a geração por básicos é zero. Os temporizadores dos básicos são reiniciados ao final da sequência. A soma das durações inclui apenas skills executadas; se todos sobreviverem são três. A aproximação não resolve derrotas durante execução, fim de ondas ou simultaneidade. Para uma fase sem interrupções, iniciada com temporizadores zerados e primeiros básicos após um intervalo completo, o total potencial de energia em tempo t é $\sum_{i\in V}e_i\lfloor t/T_i\rfloor$; o primeiro instante em que atinge a capacidade determina o gatilho, sujeito à política de resolução simultânea. Modelo discreto candidato, não especificação de desempate.

Exemplo discreto ilustrativo (temporizadores começam do zero e primeiro acerto ocorre após um intervalo): capacidade 120, energia 10 por ataque, três intervalos 2 s => carga em 8 s (12 ataques). Intervalos 1, 2, 2 s => carga em 6 s (12 ataques). Com sequência de 3 s e reinício dos temporizadores a cada ciclo, ciclos de 11 s e 9 s. Não são parâmetros aprovados.

Exemplo adicional ilustrativo: três intervalos de 2 s, energia por ação 10/10/10 versus 10/20/30, barra de 120, primeiros ataques após 2 s, sem interrupções. Carga em 8 s versus 4 s. Com sequência de 3 s, ciclos de 11 s versus 7 s. Sem parâmetros aprovados.

## 3. Indicadores derivados

Para uma ação básica de dano positivo constante, sem interrupções: $DPS_{\mathrm{básico}}=D_{\mathrm{final}}/T$. No farm MVP, sob alvos disponíveis e sem interrupções, DPS da equipe pode ser aproximado por soma dos DPS básicos dos vivos; em combates com skills, o DPS depende da sequência, do tempo ocupado por skills, dos efeitos e dos alvos. Não usar a fórmula isolada como previsão de desempenho real. Uma simulação discreta será necessária.

## 4. Retirado ou suspenso

- Multiplicador R e categorias de Raridade dos personagens: retirados.
- Cooldown individual como ativador de skills: substituído pela energia compartilhada.
- Seis atributos fixos, escalonamentos FOR/POT, VIT/POT e DEF/RES, conversão 1 VIT = 1 HP: substituídos/suspensos; MVP tem quatro atributos e um escalador exclusivo por categoria de ação (ATK/SKP).
- Multiplicadores antigos de Qualidade e fórmula de AGI: fora do MVP; nova Qualidade por tamanho direto confirmada; limites de faixa, custos e probabilidades de risco em desenvolvimento. Multiplicadores evolutivos iniciais e curva de poder ratificados na 0.7; curva de XP e parâmetros de mitigação ainda não ratificados. Nível ilimitado confirmado, assim como evolução permanente com preservação de nível.
- Nenhuma fórmula nova de energia é definitiva; acima estão apenas relações derivadas para comparar hipóteses.

## 5. Histórico

- 0.1 — Inventário de transição.
- 0.2 — Confirmações Digi-C1–C4, E1, P1, Q1; EPS e exemplos de carga; suspensão coletiva de básicos, inimigos ativos durante sequência. Nenhum parâmetro numérico novo aprovado.

- 0.3 — C5–C10 e E2: energia por ação, reinício dos temporizadores, farm só básicos, escaladores exclusivos, três estágios e independência do caminho. Modelos de DEF única e novos coeficientes ainda candidatos.

- 0.4 — A1–A3, C11–C12 e Q2: quatro atributos/DEF única, sem SPD, composição livre, farm sem energia e barra vazia em combate avançado; fórmulas candidatas de faixa, aprimoramento, sorteio e conversão de tamanho.

- 0.5 — Q3–Q10: grade imutável, +10 garante teto se alcançado, falha/destruição desejadas no MVP, tamanho direto 80–180% nos quatro atributos, preservado na evolução e visual; pós-eclosão preferencialmente imutável; modelos candidatos de faixa e risco.

- 0.6 — Q11–Q13: largura 40 pp e passo 4 pp, sorteio uniforme, proteção contra destruição com regressão; novos limites candidatos e modelo de transições; início das propostas de orçamento e progressão.

- 0.7 — Q14, O1–O3, P2–P3, E3–E4: grades SS/SSS, D–S largura 30 pp e passo 3 pp, teto S 160; novas faixas candidatas; B0, pesos iguais, equivalência inicial, curva de poder, evolução e sobreposição aprovados; extensão futura de forma proposta; mitigação a revalidar.
