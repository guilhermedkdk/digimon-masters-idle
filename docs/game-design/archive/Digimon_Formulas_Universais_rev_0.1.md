# Projeto Digimon — Fórmulas Universais: inventário de transição

**Revisão 0.1 | 01/12/2026**  
Não é uma especificação matemática aprovada. O conjunto de atributos, SPD e progressão ainda não foram reconfirmados para o projeto Digimon. O arquivo `Idle_Piece_Formulas_Universais.md` contém integralmente as fórmulas históricas anteriores.

## 1. Estruturas candidatas a reaproveitamento

### Crescimento de nível

$$G(N)=\left(1+\frac{N-1}{K_G}\right)^P$$

Referência histórica: $K_G=50$, $P=1{,}5$. Não adotar antes de confirmar escala de níveis, evolução e progressão. A fórmula de XP não havia sido definida.

### Orçamento natural sem Raridade

$$B=B_0\,G(N)\,E\,Q$$

$$C_{i,\mathrm{nat}}=B D_i,\qquad \sum_{i=1}^{m}D_i=1,\quad D_i\geq0$$

$m$ é a quantidade de atributos a definir; $E$ representa evolução e $Q$ eventual Qualidade. Se não houver Qualidade, $Q=1$ ou retirar o termo. $B_0=200$ era referência histórica, não aprovada para Digimon. Não há multiplicador de Raridade. Aplicação de equipamentos/buffs/debuffs permanece em aberto. Não transferir automaticamente para E ou Q a diferença de poder que antes vinha de R.

### Escalonamento universal de efeitos

$$X_{\mathrm{bruto}}=\sum_{i=1}^{m}C_{i,\mathrm{efetiva}}S_i$$

Estrutura genérica para dano, cura ou escudo, caso esses efeitos existam. Os atributos, coeficientes, tipos de dano e ordem dos modificadores ainda serão definidos.

### Mitigação

$$r=m_{\max}\frac{D}{K_D+D},\qquad X_{\mathrm{final}}=X_{\mathrm{bruto}}(1-r)$$

$D$ representa uma defesa efetiva genérica; não implica duas defesas nem tipos de dano já aprovados. Modelo histórico candidato:

$$K_D=K_{D0}G(N_{def})^\gamma\left(\frac{G(N_{atk})}{G(N_{def})}\right)^\delta$$

Referências históricas: $K_{D0}=40$, $\gamma=0{,}90$, $\delta=1$, $m_{\max}=0{,}90$. Revalidar após decidir progressão e defesas. A estrutura não contém Raridade, Qualidade ou nível do conteúdo. O FRC global continua descartado como modelo herdado, sem reintrodução proposta.

### Intervalo de básicos (condicional à existência de SPD)

A fórmula anterior pode ser avaliada apenas se SPD existir e controlar frequência de ataques:

$$SPD_t=\frac{SPD}{G(N)^\alpha}$$

$$T=T_{\min}+\frac{T_{\mathrm{base}}-T_{\min}}{1+SPD_t F/K_A}$$

$\alpha=0{,}90$, $K_A=100$ eram referências anteriores; não confirmadas para Digimon. $F$ é eficiência individual, $T$ intervalo resultante. Não aplicar às skills: seu gatilho agora é a barra coletiva. Tempo de execução das skills, pausa dos básicos e relógio de ações estão em aberto.

## 2. Energia compartilhada — modelo analítico candidato

### Regra confirmada (sem parâmetros numéricos)

Há uma barra coletiva. Cada básico gera energia; ao completar a barra consome-se toda a energia acumulada e executam-se as skills dos slots 1, 2, 3 sequencialmente. Não recarregar entre skills. Voltar a acumular energia após a conclusão da sequência. Quantidade por ataque, capacidade, tratamento de simultaneidade e excesso ainda precisam de definição operacional.

### Taxa aproximada de geração durante a fase de básicos

Se os três Digimon atacam independentemente, a energia por ataque é $e_i$ e o intervalo de básico é $T_i>0$, sem interrupções:

$$\dot{E}\approx\sum_{i=1}^{3}\frac{e_i}{T_i}$$

$$T_{\mathrm{carga}}\approx\frac{E_{\max}-E_0}{\dot{E}}$$

Para $\dot E>0$, com $E_0$ a energia inicial e $0\leq E_0<E_{\max}$. Esta é uma aproximação de taxa contínua; o tempo real depende dos instantes discretos de ataques, simultaneidade, acertos, interrupções e regras de excedente. Não implica SPD existente.

Se a sequência for estritamente serial, sem pausas adicionais, e cada skill durar $s_i$, então:

$$T_{\mathrm{seq}}=\sum_{i=1}^{3}s_i,\qquad T_{\mathrm{ciclo}}\approx T_{\mathrm{carga}}+T_{\mathrm{seq}}$$

As durações e regras temporais ainda não foram definidas. A aproximação não resolve comportamento de Digimon derrotados, fim de ondas ou início dos ataques.

Exemplo discreto ilustrativo (temporizadores começam do zero e primeiro acerto ocorre após um intervalo): capacidade 120, energia 10 por ataque, três intervalos 2 s => carga em 8 s (12 ataques). Intervalos 1, 2, 2 s => carga em 6 s (12 ataques). Com sequência de 3 s e reinício dos temporizadores a cada ciclo, ciclos de 11 s e 9 s. Não são parâmetros aprovados.

## 3. Indicadores derivados

Para uma ação básica de dano positivo constante, sem interrupções: $DPS_{\mathrm{básico}}=D_{\mathrm{final}}/T$. O DPS real da equipe depende da sequência, do tempo ocupado por skills, dos efeitos e dos alvos. Não usar a fórmula isolada como previsão de desempenho real. Uma simulação discreta será necessária.

## 4. Retirado ou suspenso

- Multiplicador R e categorias de Raridade dos personagens: retirados.
- Cooldown individual como ativador de skills: substituído pela energia compartilhada.
- Seis atributos fixos, escalonamentos FOR/POT, VIT/POT e DEF/RES, conversão 1 VIT = 1 HP: suspensos até redefinir atributos.
- Multiplicadores de Qualidade e evolução, níveis ilimitados, curva de XP, parâmetros de mitigação e AGI: candidatos históricos; não ratificados.
- Nenhuma fórmula nova de energia é definitiva; acima estão apenas relações derivadas para comparar hipóteses.
