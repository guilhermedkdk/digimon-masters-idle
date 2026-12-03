# Projeto Digimon — Fórmulas Universais: inventário de transição

**Revisão 0.3 | 01/12/2026**  
Não é uma especificação matemática aprovada. Níveis ilimitados na escala de centenas de milhares foram reconfirmados; conjunto final de atributos, SPD, curva matemática de progressão e parâmetros continuam em aberto. Escaladores exclusivos de básicos e skills, farm sem skills, energia por ação e reinício dos temporizadores foram confirmados. O arquivo `Idle_Piece_Formulas_Universais.md` contém integralmente as fórmulas históricas anteriores.

## 1. Estruturas candidatas a reaproveitamento

### Crescimento de nível

$$G(N)=\left(1+\frac{N-1}{K_G}\right)^P$$

Referência histórica: $K_G=50$, $P=1{,}5$. Escala ilimitada reconfirmada; evolução permanente preserva nível. Curva e parâmetros ainda candidatos, a validar com a nova progressão. A fórmula de XP não havia sido definida.

### Orçamento natural sem Raridade

$$B=B_0\,G(N)\,E\,Q$$

$$C_{i,\mathrm{nat}}=B D_i,\qquad \sum_{i=1}^{m}D_i=1,\quad D_i\geq0$$

$m$ é a quantidade de atributos a definir; $E$ representa evolução e $Q$ uma eventual representação matemática da Qualidade. Ambos os conceitos existem, porém a forma de aplicação ainda não foi definida; a Qualidade será reformulada, não presumir multiplicador global. $B_0=200$ era referência histórica, não aprovada para Digimon. Não há multiplicador de Raridade. Aplicação de equipamentos/buffs/debuffs permanece em aberto. Não transferir automaticamente para E ou Q a diferença de poder que antes vinha de R.

### Escalonamento universal de efeitos

$$X_{\mathrm{bruto}}=\sum_{i=1}^{m}C_{i,\mathrm{efetiva}}S_i$$

Estrutura genérica preservada para expansão futura. No MVP, um único escalador por categoria: ATK (nome provisório) para dano de básicos e SKP (nome provisório) para todos os efeitos de skills. Modelos candidatos para efeitos quantitativos:

$$D_{\mathrm{bruto,basico}}=ATK\,c_b,\qquad X_{\mathrm{skill}}=SKP\,c_s$$

Coeficientes individuais por efeito/ação ainda não definidos. Um efeito de debuff em porcentagem ou tempo pode precisar de função limitada $f(SKP)$ em vez de multiplicação direta ilimitada; curvas e tetos em aberto. A regra de escalador único está confirmada, mas não as funções exatas. Skills podem futuramente usar escaladores adicionais.

### Mitigação

$$r=m_{\max}\frac{D}{K_D+D},\qquad X_{\mathrm{final}}=X_{\mathrm{bruto}}(1-r)$$

$D$ representa uma defesa efetiva genérica; pode representar defesa única (recomendação MVP pendente) ou a defesa correspondente ao canal de dano (alternativa). Distinção de básicos e skills confirmada; não confundir tipo de dano com escalador. Modelo histórico candidato:

$$K_D=K_{D0}G(N_{def})^\gamma\left(\frac{G(N_{atk})}{G(N_{def})}\right)^\delta$$

Referências históricas: $K_{D0}=40$, $\gamma=0{,}90$, $\delta=1$, $m_{\max}=0{,}90$. Revalidar após decidir progressão e defesas. A estrutura não contém Raridade, Qualidade ou nível do conteúdo. O FRC global continua descartado como modelo herdado, sem reintrodução proposta.

### Intervalo de básicos (condicional à existência de SPD)

A fórmula anterior pode ser avaliada apenas se SPD existir e controlar frequência de ataques:

$$SPD_t=\frac{SPD}{G(N)^\alpha}$$

$$T=T_{\min}+\frac{T_{\mathrm{base}}-T_{\min}}{1+SPD_t F/K_A}$$

$\alpha=0{,}90$, $K_A=100$ eram referências anteriores; não confirmadas para Digimon. $F$ é eficiência individual, $T$ intervalo resultante. Não aplicar às skills: seu gatilho agora é a barra coletiva. Básicos de toda a equipe são suspensos durante a sequência. Temporizadores de básicos reiniciam ao fim da sequência (confirmado). Tempo de execução e relógio de efeitos continuam em aberto.

## 2. Energia compartilhada — modelo analítico candidato

### Regra confirmada (sem parâmetros numéricos)

Nos combates com skills há uma barra coletiva. Cada ação básica gera energia (não multiplicar por hits/alvos no MVP); ao completar a barra consome-se toda a energia acumulada e executam-se as skills dos slots 1, 2, 3 sequencialmente. Não recarregar entre skills. Voltar a acumular energia após a conclusão da sequência. Energia por ataque pode variar; básicos automáticos e independentes com temporizador próprio. Todos os básicos aliados param na sequência; inimigos continuam agindo, salvo efeitos impeditivos. Digimon derrotados não geram energia e suas skills são ignoradas. Farm MVP só básicos; desativação da barra no farm é proposta pendente. Capacidade, fontes de variação, simultaneidade, excesso e energia entre encontros em aberto.

### Taxa aproximada de geração durante a fase de básicos

Os Digimon vivos atacam independentemente na fase de carga. Os derrotados contribuem zero. Se a energia por ataque é $e_i$ e o intervalo de básico é $T_i>0$, sem interrupções:

$$EPS_i=\frac{e_i}{T_i},\qquad \dot{E}\approx\sum_{i\in V}EPS_i$$

$V$ é o conjunto de Digimon vivos e aptos a atacar, assumido constante para a aproximação.

EPS é um indicador derivado durante a fase de básicos, não atributo aprovado. Intervalo e energia por ação são parâmetros independentes.

$$T_{\mathrm{carga}}\approx\frac{E_{\max}-E_0}{\dot{E}}$$

Para $\dot E>0$, com $E_0$ a energia inicial e $0\leq E_0<E_{\max}$. Esta é uma aproximação de taxa contínua; o tempo real depende dos instantes discretos de ataques, simultaneidade, acertos, interrupções e regras de excedente. Não implica SPD existente.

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
- Seis atributos fixos, escalonamentos FOR/POT, VIT/POT e DEF/RES, conversão 1 VIT = 1 HP: substituídos/suspensos; MVP tem um escalador exclusivo por categoria de ação (ATK/SKP, nomes provisórios).
- Multiplicadores de Qualidade e evolução, curva de crescimento/XP, parâmetros de mitigação e AGI: candidatos históricos; não ratificados. Nível ilimitado confirmado, assim como evolução permanente com preservação de nível.
- Nenhuma fórmula nova de energia é definitiva; acima estão apenas relações derivadas para comparar hipóteses.

## 5. Histórico

- 0.1 — Inventário de transição.
- 0.2 — Confirmações Digi-C1–C4, E1, P1, Q1; EPS e exemplos de carga; suspensão coletiva de básicos, inimigos ativos durante sequência. Nenhum parâmetro numérico novo aprovado.

- 0.3 — C5–C10 e E2: energia por ação, reinício dos temporizadores, farm só básicos, escaladores exclusivos, três estágios e independência do caminho. Modelos de DEF única e novos coeficientes ainda candidatos.
