# Projeto Digimon — Fórmulas Universais: inventário de transição

**Revisão 0.4 | 01/12/2026**  
Não é uma especificação matemática aprovada. Níveis ilimitados na escala de centenas de milhares foram reconfirmados; HP, ATK, SKP e DEF única confirmados para MVP, sem SPD; curva matemática de progressão e parâmetros continuam em aberto. Escaladores exclusivos de básicos e skills, farm sem skills, energia por ação e reinício dos temporizadores foram confirmados. O arquivo `Idle_Piece_Formulas_Universais.md` contém integralmente as fórmulas históricas anteriores.

## 1. Estruturas candidatas a reaproveitamento

### Crescimento de nível

$$G(N)=\left(1+\frac{N-1}{K_G}\right)^P$$

Referência histórica: $K_G=50$, $P=1{,}5$. Escala ilimitada reconfirmada; evolução permanente preserva nível. Curva e parâmetros ainda candidatos, a validar com a nova progressão. A fórmula de XP não havia sido definida.

### Orçamento natural sem Raridade

$$B=B_0\,G(N)\,E\,Q$$

$$C_{i,\mathrm{nat}}=B D_i,\qquad \sum_{i=1}^{m}D_i=1,\quad D_i\geq0$$

$m=4$ (HP, ATK, SKP e DEF); $E$ representa evolução e $Q$ uma eventual representação matemática da Qualidade. Ambos os conceitos existem, porém a forma de aplicação ainda não foi definida; a Qualidade agora deriva do tamanho do Digimon obtido no ovo; não usar multiplicador direto da letra. Ver seção 1.1. $B_0=200$ era referência histórica, não aprovada para Digimon. Não há multiplicador de Raridade. Aplicação de equipamentos/buffs/debuffs permanece em aberto. Não transferir automaticamente para E ou Q a diferença de poder que antes vinha de R.

### Escalonamento universal de efeitos

$$X_{\mathrm{bruto}}=\sum_{i=1}^{m}C_{i,\mathrm{efetiva}}S_i$$

Estrutura genérica preservada para expansão futura. No MVP, um único escalador por categoria: ATK para dano de básicos e SKP para todos os efeitos de skills. Modelos candidatos para efeitos quantitativos:

$$D_{\mathrm{bruto,basico}}=ATK\,c_b,\qquad X_{\mathrm{skill}}=SKP\,c_s$$

Coeficientes individuais por efeito/ação ainda não definidos. Um efeito de debuff em porcentagem ou tempo pode precisar de função limitada $f(SKP)$ em vez de multiplicação direta ilimitada; curvas e tetos em aberto. A regra de escalador único está confirmada, mas não as funções exatas. Skills podem futuramente usar escaladores adicionais.

### Mitigação

$$r=m_{\max}\frac{D}{K_D+D},\qquad X_{\mathrm{final}}=X_{\mathrm{bruto}}(1-r)$$

$D=DEF$ efetiva é a defesa única confirmada para ambos os tipos de dano no MVP. Distinção de básicos e skills confirmada; não confundir tipo de dano com escalador. Modelo histórico candidato:

$$K_D=K_{D0}G(N_{def})^\gamma\left(\frac{G(N_{atk})}{G(N_{def})}\right)^\delta$$

Referências históricas: $K_{D0}=40$, $\gamma=0{,}90$, $\delta=1$, $m_{\max}=0{,}90$. Revalidar após decidir progressão e defesas. A estrutura não contém Raridade, Qualidade ou nível do conteúdo. O FRC global continua descartado como modelo herdado, sem reintrodução proposta.

### Intervalo de básicos (MVP)

SPD não integra o conjunto de atributos. $T_i>0$ é intervalo individual listado na ficha; energia por ação é parâmetro separado. Não aplicar normalização antiga de AGI nem fórmula de cooldown. Variação por forma/instância e efeitos temporários a detalhar. Básicos aliados suspensos durante skills, temporizadores reiniciados ao fim. Tempo de execução ainda pendente.

### 1.1. Qualidade, tamanho e aprimoramento de ovos — candidatos

Confirmado: classificação D–S determina faixa inicial de tamanhos, investir recursos no ovo eleva o limite inferior sem aumentar o superior, tamanho afeta atributos. Faixas, passos, distribuição, permanência e escala numérica não aprovados. Separar nível do ovo do nível de combate.

$$L(g,u)=\min(U_g,L_g+u d),\qquad U(g,u)=U_g$$

$g$ é classificação, $u$ nível inteiro não negativo do ovo, $d>0$ incremento, $L_g,U_g$ limites iniciais. Se o teto puder ser atingido, máximo útil $u_{max}=\lceil(U_g-L_g)/d\rceil$. Exemplo do usuário D [80,130], passo 5: níveis 0/1/2 = [80,130]/[85,130]/[90,130]. Extensão ilustrativa: nível 5 [105,130], 10 [130,130].

Caso se escolha sorteio uniforme inteiro inclusivo, $s\sim\mathrm{UniformeDiscreto}(L(g,u),U_g)$ e $\mathbb{E}[s]=(L(g,u)+U_g)/2$. Distribuição não aprovada. Níveis 0/1/2/5/10 no exemplo têm médias 105/107,5/110/117,5/130.

Candidata de conversão de tamanho: $$q(s)=1+\lambda\frac{s-100}{100}$$

$\lambda>0$ e $q(s)>0$ em toda a faixa. Com $\lambda=1$, 80/130/180 geram 0,80/1,30/1,80; com $\lambda=0,5$, geram 0,90/1,15/1,40. Referência 100 e valores são hipóteses. Candidata de integração, não aprovada:

$$B=B_0G(N)E q(s),\qquad C_{i,\mathrm{nat}}=B D_i$$

Não multiplicar adicionalmente pela classe do ovo, pelo nível do ovo ou por q(s) novamente em cada atributo. Se aplicado globalmente, tamanho afeta os quatro atributos naturais uma vez; não altera automaticamente intervalo, energia por básico ou coeficientes. Mesma forma, nível, tamanho e demais variáveis iguais devem resultar em mesmo poder (proposta coerente com independência do caminho evolutivo). Atributos efetivos/equipamentos, tamanho pós-eclosão e preservação na evolução ainda a definir.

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
- Multiplicadores antigos de Qualidade e fórmula de AGI: fora do MVP; nova Qualidade por tamanho em desenvolvimento. Multiplicadores evolutivos, curva de crescimento/XP e parâmetros de mitigação: candidatos históricos não ratificados. Nível ilimitado confirmado, assim como evolução permanente com preservação de nível.
- Nenhuma fórmula nova de energia é definitiva; acima estão apenas relações derivadas para comparar hipóteses.

## 5. Histórico

- 0.1 — Inventário de transição.
- 0.2 — Confirmações Digi-C1–C4, E1, P1, Q1; EPS e exemplos de carga; suspensão coletiva de básicos, inimigos ativos durante sequência. Nenhum parâmetro numérico novo aprovado.

- 0.3 — C5–C10 e E2: energia por ação, reinício dos temporizadores, farm só básicos, escaladores exclusivos, três estágios e independência do caminho. Modelos de DEF única e novos coeficientes ainda candidatos.

- 0.4 — A1–A3, C11–C12 e Q2: quatro atributos/DEF única, sem SPD, composição livre, farm sem energia e barra vazia em combate avançado; fórmulas candidatas de faixa, aprimoramento, sorteio e conversão de tamanho.
