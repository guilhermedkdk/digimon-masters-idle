# `# Projeto Digimon — Game Design Consolidado` 

```
**Revisão de transição 0.51 | 08/12/2026**
```

```
**Predecessor:** Idle Piece — Game Design Consolidado, revisão 0.5 (25/11/2026).
**Nome oficial do novo projeto:** em aberto.
**Escopo:** migração da fundação de game design para Digimon; não é um GDD
final.
```

```
**Atualização vigente:** 12.60 (Champion/Ultimate do Mapa 3 aprovados; H35–H36,
D93.1, PVE22.1/22.2; 64 formas; roadmap e pendências); 12.59 (D82–D85
ratificados; H32–H33; Cleanse específico D85; PVE21–PVE23 e pendências do Mapa
3); 12.58 (histórico da calibração D82); 12.57 (SIM1, D74, D77–D82, H28–H31,
J13); 12.56 (Mapa 2, D68–D76, H21–H27, PVE18–PVE20 e revisão de bosses); 12.55
(D63–D67, cinco Ultimate do Mapa 1 aprovados; H18–H20, penetração, escudos,
Provocar/Redirecionar); 12.54 (TERM1, HUNT1–HUNT6 aprovados; ECO33 nova proposta
pendente; bosses de Hunt sem drops definidos); 12.53 (VIT1, D57–D62, H15–H17,
ECO32–ECO37 com ECO33 pendente); 12.52 (BAL1–BAL4, J1–J12, PVE1–PVE14, D52–D56 e
ajustes de Impmon/boss); 12.51 (INV1–INV17, inventário, incubação, coleção,
presets e conflitos de formas); 12.50 (PROG1–PROG20, trilhas, jornada ideal,
disponibilidade de Tamers e farm offline); 12.49 (ECO27–ECO31, condições
econômicas iniciais e armazenamento); 12.48 (ECO18–ECO26, recursos e bosses
duplos de desafio); 12.47 (ECO1–ECO17, complemento de economia); 12.46 (XP
acumulada, aquisição por DNA, grades D–S, aprimoramento, eclosão, starters e
quatro mapas); 12.45 (curva XP=10(N+9)², três progressões e marcos evolutivos,
com equivalência corrigida em 12.46); 12.44 mantém D48/D50/D51 aprovados,
Paildramon final, Dinobeemon fora do elenco inicial, Jogress F=1,5; detalhes de
fusão consolidados em 12.52. H13 ELN e C16/H14 vigentes; quatro duplas iniciais,
oito Tamers, Free unilateral. As seções históricas preservam propostas
substituídas; em conflito, prevalece a decisão vigente mais recente.
```

# `## 1. Convenções e histórico` 

- `**Confirmado:** informado explicitamente para o novo projeto.` 

- `**Substituído/descartado:** incompatível com a nova direção; não implementar como regra vigente.` 

- `**Candidato herdado:** solução anterior potencialmente reaproveitável, sujeita a confirmação.` 

- `**Em aberto:** decisão ainda não tomada.` 

- `**Proposta:** hipótese de design para investigação, não aprovação.` 

```
A revisão 0.5 do Idle Piece e sua compilação de fórmulas foram preservadas
integralmente, com as revisões anteriores. As aprovações do projeto anterior não
equivalem automaticamente a aprovações para Digimon. Este documento é a
referência ativa da transição; a compilação
```

```
`Digimon_Formulas_Universais_Transicao.md` registra a situação da matemática
herdada.
```

```
## 2. Visão e escopo
```

```
**Confirmado:** o time decidiu migrar de One Piece para Digimon, como jogo de
fã. Segundo o responsável, a equipe obteve permissão da Bandai e direitos de uso
das imagens. O escopo da permissão não foi verificado aqui; regras anteriores de
RMT, comércio e monetização não devem ser presumidas autorizadas nem mantidas
automaticamente. Não se está avaliando juridicamente a licença neste documento.
```

```
**Confirmado:** foco em jogo idle de celular. **Candidatos herdados:**
navegador/computador, farm automático como loop central, bosses/dungeons mais
longos, PvP e multiplayer, otimização e tempo investido relevantes. Confirmar se
a visão permanece.
```

```
**Princípio de design recomendado para reaproveitamento:** o poder é inerente ao
personagem; a dificuldade é inerente ao desafio. O conteúdo não deve alterar
arbitrariamente o dano de uma ação em condições idênticas. O FRC global havia
sido descartado e não é reintroduzido nesta transição.
```

```
## 3. Combate — regras confirmadas para Digimon
```

```
- Tempo real; equipe de até três Digimon (quatro duplas iniciais no escopo
atual; ver 12.30). O jogador configura separadamente a formação de campo e a
ordem de execução de skills (C16, 12.42); slot 1 de campo é a linha de
frente/alvo prioritário; alvo padrão é o primeiro slot vivo; exceções por skill
Ultimate em 12.44; detalhes operacionais remanescentes em aberto.
```

```
- Básicos automáticos e independentes, com temporizador individual. A quantidade
de energia por básico pode variar entre Digimon; energia por ação básica, não
por hit ou alvo, no MVP em combates com energia. Passivas futuras podem alterar
essa regra.
```

```
- Durante toda a sequência, todos os básicos aliados ficam suspensos. Inimigos
continuam atacando, exceto quando uma habilidade impede sua ação. Após a
sequência, temporizadores dos básicos aliados retomam o progresso preservado
(C13, 12.28); não avançam durante a sequência. Sobreviventes continuam após
derrotas; slots derrotados são ignorados na sequência.
```

```
- Existem ataques básicos e habilidades especiais (skills).
```

```
- Cada Digimon possui uma habilidade especial correspondente ao seu estágio de
evolução; H14 permite múltiplos efeitos por skill a partir de Champion, cada
efeito com escalonamento e alvo próprios (12.43).
```

```
- No combate com skills, cada ação básica gera energia para uma barra
compartilhada pela equipe, não para uma barra individual. Capacidade inicial de
prototipação: 100 pontos (D13, 12.23).
```

```
- Farm contínuo MVP: somente ataques básicos, sem skills; geração de energia
desativada; combate com skills começa com barra vazia. Encontros aleatórios
intermitentes com bosses e drops adicionais confirmados no MVP; combate avançado
obrigatório nesses encontros, gatilho pelo tempo de farm, derrota apenas por
desistência ou equipe inteiramente derrotada, com retorno à área inicial (B1–B3,
12.30). Skills reduzidas no farm comum continuam fora do escopo confirmado.
- Ao encher a barra, consome-se toda a energia acumulada uma única vez e ativa-
se a sequência de skills: primeiro, segundo e terceiro na ordem de skills
configurada, independentemente da formação de campo.
```

- `Não é preciso recarregar a barra entre skills. A energia volta a acumular após a conclusão da sequência, por meio de ataques básicos, e o ciclo se repete.` 

- `SPD fora do MVP. Intervalo de ataque listado na ficha da espécie/forma ou instância; energia por ação é parâmetro independente.` 

- `Quatro atributos aprovados para MVP: HP, ATK, SKI e DEF única para básicos e skills. Funções Tanque/DPS/Suporte são classificações; composição livre. - Ângulo de visualização em aberto.` 

```
```mermaid
flowchart TD
```

```
  A[Ataques básicos dos três Digimon] --> B[Barra compartilhada]
  B --> C{Energia completa?}
  C -->|Não| A
  C -->|Sim| D[Consumo único da energia]
  D --> E[Skill na ordem 1]
  E --> F[Skill na ordem 2]
  F --> G[Skill na ordem 3]
  G --> H[Retomar acumulação de energia]
  H --> A
```
```

```
O gatilho descrito é automático ao encher a barra; confirmar regras de
concorrência e se haverá controle manual opcional. Básicos aliados e geração de
energia ficam suspensos durante a sequência; inimigos continuam agindo, salvo
efeitos impeditivos. Relógio de efeitos em tempo real e cancelamento de efeitos
ainda não aplicados após derrota do executor aprovados (H5). C14–C15 aprovam
concorrência de básicos e reserva temporal de slot interrompido; prioridades
entre categorias de eventos simultâneos continuam em aberto (12.32).
```

```
## 4. Regras substituídas e decisões operacionais
```

```
| Regra do Idle Piece | Situação no projeto Digimon |
```

```
| --- | --- |
```

```
| Cooldown individual como gatilho de skills | Substituído por energia
compartilhada e sequência coletiva. Não há cooldown individual confirmado. |
| Três a quatro skills por personagem | Substituído por uma skill especial
correspondente ao estágio atual. |
```

```
| Prioridade de skills concorrentes | Ordem de skills independente da formação
define a sequência (C16); C14–C15 definem simultaneidade de básicos e janela do
slot interrompido; início simultâneo de sequências e prioridade entre categorias
ainda em aberto. |
```

```
| Pausa e retomada individual do básico (Modelo B) | Aprovado para a sequência
coletiva por C13; substitui o reset anterior. |
```

```
| AGI reduz básico e cooldown | Fora do MVP: sem SPD, intervalo próprio na ficha
do Digimon, skills por energia. |
```

```
| Sustentação entre ondas | Intervalo entre lutas com poções automáticas
configuráveis; retorno à área inicial permite cura completa. |
```

```
| Alvos, aggro, posição e múltiplos inimigos | Slot 1 é alvo prioritário; demais
critérios, exceções e regras de múltiplos inimigos a detalhar. |
```

# `### 4.1. Questões operacionais sensíveis` 

```
- Geração de energia por ação básica confirmada no MVP; não multiplicar por
hits/alvos. Passivas futuras podem premiar múltiplos alvos. Condição de geração
em caso de erro, fontes de variação e excesso da barra em aberto.
```

```
- Todos os básicos aliados param durante a sequência; inimigos continuam agindo
salvo efeitos impeditivos; retomar temporizadores aliados ao final, preservando
o progresso acumulado (C13). Duração individual de execução permanece candidata;
C14–C15 definem básicos simultâneos e janela de skill interrompida (12.32);
relógio de efeitos em tempo real e cancelamento após derrota aprovados (H5).
- Digimon derrotado não gera energia nem executa skill; sobreviventes continuam.
C14 atualiza alvo padrão de básicos para o próximo slot vivo; B5 mantém
desmaiados indisponíveis até recuperação na área inicial ou recurso específico
de ressurreição; efeitos ainda não aplicados são cancelados se o executor for
derrotado (H5).
```

```
- Farm MVP só com básicos, sem energia; combates com skills começam com barra
vazia. Intervalo entre lutas permite poções automáticas; jogador pode sair de
combate a qualquer momento e retornar à área inicial, onde a equipe é
completamente curada. Persistência de HP fora da recuperação prevista é
pressuposto de trabalho coerente, ainda a formalizar. Consumo, limiares, duração
do intervalo, ressuscitação, consequências da saída e fim do combate no meio da
sequência estão em aberto.
```

```
- Bosses intermitentes: combate avançado e gatilho aleatório pelo tempo de farm
aprovados, derrota por desistência ou equipe inteiramente derrotada implica
retorno à área inicial (B1–B3, 12.30). B4 aprova retorno automático ao farm
anterior após vitória; frequência/distribuição exata, transição,
HP/efeitos/poções e recompensas detalhadas em aberto. Skills reduzidas no farm
comum continuam hipótese futura.
```

# `## 5. SPD e economia de energia` 

```
Confirmado (A2): SPD fora do MVP. O intervalo entre básicos consta diretamente
na ficha da espécie/forma ou do Digimon individual. Energia por ataque permanece
independente e variável. Não presumir que intervalo ou energia escalam com nível
ou tamanho; origem de variações individuais e efeitos temporários a definir. SPD
poderá ser reconsiderado pós-MVP. EPS é indicador derivado, não atributo.
```

```
Exemplo exclusivamente ilustrativo: barra de 120, 10 de energia por básico, três
Digimon com intervalo de 2 s, primeiro acerto após um intervalo completo, sem
interrupções. A barra enche em 8 s. Se um deles atacar a cada 1 s, a barra enche
em 6 s. Com sequência fixa de 3 s e reinício dos temporizadores a cada ciclo, o
ciclo seria 11 s vs. 9 s, respectivamente. Sem afirmar que esses números são
parâmetros do jogo.
```

# `## 6. Atributos — redefinição` 

```
Confirmado: distinguir ataques básicos/físicos e habilidades especiais. No MVP,
os básicos escalam em um atributo ofensivo exclusivo (nome provisório ATK); cada
skill usa um único atributo de poder de habilidade (sigla aprovada SKI (Skill
Power)), dedicado à magnitude/duração de seus efeitos, inclusive dano, cura,
escudo e debuff. No futuro, outras Características podem contribuir, como DEF no
escudo. Não presumir que tipo de dano e escalador sejam permanentemente
inseparáveis.
```

```
Confirmado (A1): HP (vida máxima), ATK (dano de básicos), SKI (potência de
skills) e DEF (mitigação de básicos e skills). DEF única, sem SDEF/RES no MVP.
SPD fora do MVP (A2). Intervalo de básico e energia por ação são propriedades de
combate independentes do conjunto de quatro atributos. Peso orçamentário igual e
curva de crescimento aprovados (O1–O3, P2–P3); parâmetros de mitigação aprovados
como base inicial (M2).
```

```
H3/H14: SKI influencia somente uma dimensão por efeito de skill (intensidade OU
duração); nível influencia via SKI nas lineares e por ELN nas limitadas (H13).
DoT cumulativo tende a priorizar duração e buff/debuff intensidade, exceto
redução de DEF: intensidade fixa por skill e duração escalável por SKI (12.23).
ELN aprovado (H13, 12.39), substituindo H8; parâmetros individuais em aberto.
Afinidades da franquia constituem sistema separado; triângulo recíproco de 1,20
aprovado (AF6–AF8), Free com vantagem exclusivamente ofensiva de 1,10 contra
tipos convencionais; todo ataque contra Free é neutro (1,00), inclusive Free ×
Free (correção explícita 0.22, 12.26, substitui AF9 recíproco). Orçamento
universal de 200 pontos e distribuição percentual por forma aprovados como base
inicial.
```

```
## 7. Raridade — eliminada
```

```
Confirmado: eliminar Raridade dos personagens. Remover categorias
Comum/Raro/Lendário e multiplicador R das fórmulas ativas. Não redistribuir
automaticamente o bônus perdido para Qualidade ou Evolução. A eliminação da
raridade dos Digimon não determina a raridade de itens, a dificuldade de
obtenção de espécies ou as diferenças de poder entre formas; esses tópicos estão
em aberto. A justificativa anterior de Qualidade superar Raridade em impacto
matemático deixa de se aplicar.
```

```
## 8. Qualidade — classificação, aprimoramento e tamanho
```

```
### 8.1. Regras confirmadas (Q2–Q15)
```

```
- Ovos D, C, B, A, S, SS e SSS (MVP somente D–S; SS/SSS futuros, 12.46):
classificação imutável, determina faixa inicial; faixas podem se sobrepor. Não
existe bônus direto pela letra, nem reclassificação do item.
- Investimento antes da eclosão eleva o limite inferior, preservando o superior.
Aprimoramento até +10, quando o tamanho máximo da classe é garantido. D–S:
amplitude inicial de 30 pontos percentuais e incremento de 3 pp por
aprimoramento; S tem teto 160%. SS e SSS devem ter faixas mais estreitas.
Limites exatos e incrementos das sete classes aprovados (Q15).
```

```
- Falha e possibilidade de destruição do ovo devem integrar a visão do MVP para
testar funcionamento e frustração; viabilidade técnica poderá ser reavaliada.
Falha comum mantém nível. Destruição é possível a partir da tentativa para +6;
+1 a +5 sem quebra. Proteção converte destruição em regressão de um nível.
Probabilidades e custos de energia aprovados em 12.46; regra de consumo da
proteção pendente.
```

```
- Tamanho final na escala global de 80% a 180%; multiplicador direto e uniforme
de HP, ATK, SKI e DEF naturais: q(s)=s/100, com s expresso em pontos
percentuais. Não utilizar lambda nem ponderações diferentes por atributo.
- Tamanho preservado após evolução; representação visual do tamanho confirmada.
Forma atual, nível, tamanho e demais variáveis iguais implicam equivalência
mecânica, independentemente da classificação original ou caminho evolutivo.
- Tamanho após eclosão: permanente (O6 de aquisição, 12.46). Alterações pós-
eclosão poderiam esvaziar o incentivo de aprimoramento pré-eclosão.
```

```
- O antigo multiplicador de Qualidade D–S do Idle Piece (0,75–1,25) está
```

```
descartado. A inspiração em DMO é baseada no relato do usuário, sem verificação
externa de suas regras.
```

```
### 8.2. Modelo matemático e propostas de balanceamento
```

```
Separar grade g (fixa), nível de aprimoramento u (0 a 10) e tamanho individual
s. Definir largura W_g=U_g-L_g e passo d_g=W_g/10. L(g,u)=L_g+d_g*u, U(g,u)=U_g;
amplitude restante W_g*(1-u/10). O nível de aprimoramento não é o nível de
combate. D–S têm W=30 e d=3 confirmados; para SS/SSS, larguras 20/10 pp e passos
2/1 pp aprovados (Q15).
```

```
Faixas aprovadas (Q15; D–S com limites inferiores espaçados aproximadamente 12,5
pp, arredondados a inteiros; SS/SSS com tetos 170 e 180):
```

```
| Grade | +0 | +5 | +10 | Passo (pp) |
| --- | --- | --- | --- | --- |
| D | 80–110 | 95–110 | 110 | 3 |
| C | 92–122 | 107–122 | 122 | 3 |
| B | 105–135 | 120–135 | 135 | 3 |
| A | 118–148 | 133–148 | 148 | 3 |
| S | 130–160 | 145–160 | 160 | 3 |
| SS | 150–170 | 160–170 | 170 | 2 |
| SSS | 170–180 | 175–180 | 180 | 1 |
```

```
S e SS se sobrepõem em 150–160; SS e SSS têm somente o ponto 170 em comum.
Limites exatos ratificados na revisão 0.8 (Q15). As tabelas de 40/50 pp
anteriores ficam arquivadas. Sorteio uniforme confirmado; precisão em aberto.
Para tamanhos inteiros inclusivos, média=(L+U)/2, chance de teto=1/(U-L+1). Em
+10, resultado determinístico. Cada aprimoramento eleva a média em d_g/2 (1,5 pp
em D–S; 1 pp em SS e 0,5 pp em SSS nas faixas aprovadas). Menor ganho marginal
nos ovos superiores exige observar custos e risco (tabela D–S aprovada em 12.46;
SS/SSS futuros).
```

```
Conversão confirmada: C_nat(s)=C_nat(100)*s/100 para cada um dos quatro
atributos. Ex.: tamanho 180 tem 2,25 vezes os atributos de tamanho 80, demais
fatores iguais; poder efetivo não é necessariamente proporcional, pois DEF e HP
interagem. A integração ao orçamento está aprovada como base inicial (O1–O3, P2,
E3). Não multiplicar duas vezes nem somar bônus da grade ou upgrade. Proposta:
intervalo, energia por ataque, coeficientes, execução e hitbox não recebem
multiplicador automático de tamanho; confirmar se necessário. Escala visual por
espécie deve preservar legibilidade.
```

```
### 8.3. Aprimoramento com risco e proteção — regras confirmadas e pendências
```

```
Para cada tentativa de u para u+1: sucesso (p_s), falha comum (p_f), destruição
(p_d), probabilidades mutuamente exclusivas e soma 1. Sucesso sobe um nível;
falha mantém nível; destruição remove o ovo sem proteção ou reduz o nível atual
em 1 com proteção (piso 0). Exemplo: +7 tentando +8, resultado destrutivo
protegido leva a +6. Proteção não altera probabilidades, apenas a consequência
destrutiva. A proteção fica disponível quando existe risco de destruição.
Primeiras cinco etapas sem destruição; a partir da tentativa para +6 há risco
(12.46). Não há garantia de alcançar +10; a garantia é do tamanho ao alcançar
+10.
```

```
Regra ECO24 (12.48): proteção ativa é consumida somente se impedir destruição,
mantendo custo normal de energia em toda tentativa. Sucesso e falha comum não
consomem proteção. Taxas e custos aprovados em 12.46; proteção obtida no quarto
mapa, juntamente com chips; metas de frequência em 12.48. Modo de
ativação/interface ainda pendente. Sem proteção e com falhas independentes sem
regressão, chance de superar uma etapa antes da destruição é p_s/(p_s+p_d);
chance de +10 é produto das etapas. Com proteção e regressão, não usar o
produto: modelar transições entre níveis (cadeia de Markov), incluindo
estoque/uso de proteção se limitado. Proteção integral em todas as etapas
destrutivas elimina perda do ovo por aprimoramento, mas não garante custo finito
```

```
máximo; com taxas fixas positivas de sucesso e proteção ilimitada, +10 é
atingido com probabilidade 1 no limite de tentativas. Registrar custos,
regressões, destruições, uso de proteção e desistências para avaliar frustração
e economia. Ver fórmulas de transição para detalhes.
```

# `### 8.4. Pendências` 

```
Precisão de sorteio (uniformidade aprovada), probabilidade/quantidade por abate
de DNA, catálogo de famílias e espécies por mapa, ativação de proteção, escala
visual e colisões, tabelas de drops. Metas de DNA/chips/proteções, custos em
chips e consumo por quebra aprovados em 12.48. Grades, custos, probabilidades,
limiar de quebra e permanência de tamanho aprovados em 12.46. Não confundir
grade do ovo com Raridade de Digimon (eliminada).
```

# `## 9. Evolução — escopo MVP confirmado` 

```
- Obtenção por ovos, dos quais nascem Digimon Rookie. No MVP, estágios Rookie →
Champion → Ultimate (três estágios jogáveis); estágios anteriores/posteriores
não integram o escopo confirmado.
```

```
- Evolução ordinária permanente, preserva nível; nível mínimo e materiais sempre
obrigatórios (E8–E11, 12.45). Rookie mínimo 1; iniciais da criação de conta
nível 5; Champion nível 20; Ultimate nível 75. Mega nível 200 é referência
futura provisória, fora do MVP. Chips evolutivos inicialmente genéricos como
direção de design; chips específicos por elemento do Digimon e outros materiais
possíveis. Condições não materiais por linha (ex.: derrotar X bosses) devem ser
suportadas, sem obrigação de uso no MVP. Chips obtidos no quarto mapa de
recursos evolutivos (12.46); quantidades, consumo, frequência e condições
específicas pendentes. Jogress tem requisitos especiais ainda não definidos.
- Diferentes caminhos podem convergir para a mesma forma. Mesma forma, nível e
demais variáveis iguais (incluindo tamanho) produzem Digimon idênticos em
atributos/funcionamento; o caminho não concede bônus próprio. Não confundir
histórico de missão/requisitos com poder natural.
```

```
- Recomenda-se separar definição da forma (atributos, básico, energia, skill),
grafo de evoluções (origem/destino/requisitos) e instância (nível, XP, tamanho e
forma atual). Recalcular atributos a partir da forma atual e variáveis da
instância é candidato coerente com independência do caminho; tratamento de XP
parcial, equipamento e mudança de função a detalhar.
```

```
- Modelo inicial aprovado (E3): Rookie 1x, Champion 1,5x, Ultimate 2,25x.
Sobreposição de orçamento entre estágios por tamanho é desejada (E4).
Redistribuição pode reduzir atributos individuais quando o orçamento total
aumenta (E5). Multiplicador de Forma F=1 para formas regulares e F=1,5 para
Jogress (12.44); outros bônus de forma ainda indefinidos (E6). Quantidade de
ramificações, dificuldade de obtenção e detalhes de requisitos pendentes.
```

# `## 10. Progressão, equilíbrio e composição` 

```
Confirmado (Digi-P1, P2, P3): nível individual ilimitado, ganhos automáticos sem
alocação manual, curva de poder polinomial deslocada K=50 e P=1,5. Confirmado
(M3): PvP de alto nível deve tender a durar mais entre adversários equivalentes.
Revisão 0.41 (12.45): três progressões distintas — conta, Tamer ativo e Digimons
individuais — na mesma régua de XP, com intenção de equivalência aproximada
entre a XP acumulada da conta e as somas das XP acumuladas de Tamers e Digimons
da conta (correção explícita em 12.46). A curva por nível é XP(N)=10(N+9)²;
fontes MVP farm e Hunt; cada Digimon elegível recebe a XP base integral por
recompensa. Referência de ritmo: três níveis por hora solo sem modificadores no
mapa ideal, a calibrar; não é garantia global. Crédito agregado de XP por
recompensa descrito em 12.46; elegibilidade dos derrotados, tratamento de níveis
iniciais e Jogress permanecem em aberto. A curva de poder não foi alterada.
```

```
Trindade Tanque/DPS/Suporte como classificação funcional; composição livre
confirmada (A3), sem obrigatoriedade de um de cada, inclusive farm. Farm sem
skills admite equipes especializadas; resistência pode reduzir consumo de
poções. Avaliar XP/h, custo de poções e eficiência líquida separadamente. Cura,
escudos e debuffs por skill foram explicitamente contemplados; detalhes,
```

```
críticos, equipamentos, PvP/multiplayer e viabilidade de formas iniciais no
endgame continuam a reconfirmar. Uma skill de preparação pode beneficiar skills
seguintes; geradores de energia são úteis nos combates com skills.
```

```
## 11. Fórmulas — situação de migração
```

```
- Orçamento natural: aprovado como base B = B0 × G(N) × E × Q × F (sem R);
B0=200, E=1/1,5/2,25, Q=q(s)=s/100. Distribuição C_i=B×D_i, soma D_i=1, pesos
iguais, quatro atributos. Igual orçamento para mesmo estágio, nível e tamanho
como regra inicial. Futuras exceções para fusões e BM/formas especiais (exemplo
dado: VictoryGreymon) podem ser suportadas por multiplicador de forma F=1 por
padrão; extensão aprovada (E6); F=1,5 para Jogress inicial ratificado em 12.44;
demais exceções indefinidas.
```

```
- Curva G(N)=(1+(N-1)/50)^1,5 aprovada (P2); ganhos automáticos (P3). Curva de
custo de XP aprovada: XP(N)=10(N+9)² (XP4, 12.45), compartilhada pelas três
progressões; regra de crédito de XP da conta/Tamer ainda pendente.
```

```
- Escalonamento universal X = soma(C_i × S_i): estrutura reaproveitável para o
futuro; MVP usa ATK exclusivamente em básicos e SKI exclusivamente em skills.
Coeficiente individual de básicos aprovado (M1): dano bruto=ATK efetivo × c_b.
ELN aprovado para efeitos percentuais e temporais (H13, 12.39); parâmetros por
efeito em aberto. DoT de duração escalável usa fração fixa do HP máximo do alvo
e mitigação por DEF (H9).
```

```
- Mitigação hiperbólica por diferença relativa de níveis aprovada (M2): K_D=40
G(N_def)^0,90 [G(N_atk)/G(N_def)]^1,00; redução=0,90 DEF/(K_D+DEF); dano
final=dano bruto × (1−redução). DEF única para ambos os tipos. Nenhum FRC.
- Normalização de AGI e fórmula temporal: fora do MVP, sem SPD; intervalo de
básico é propriedade individual. Cooldown individual de skills não é mais o
gatilho.
```

```
- Cura/escudo e DPS/TTK: estruturas condicionais a efeitos e regras que ainda
serão definidos. DPS de básico isolado não é DPS da equipe.
```

```
- Novo modelo candidato de geração de energia: soma da energia gerada por
unidade de tempo por cada Digimon. A taxa e o tempo de carregamento são
aproximações contínuas, não fórmula de resolução aprovada.
```

```
Ver a compilação matemática de transição para detalhes. A matemática do Idle
Piece permanece disponível no arquivo histórico, mas não é a referência
operacional do jogo Digimon.
```

```
## 12. Registro de alinhamentos (primeira rodada)
```

```
| ID | Resposta / decisão |
```

- `| --- | --- | | Digi-C1 | Sim: básicos automáticos e independentes, com temporizador próprio. | | Digi-C2 | Sim: todos os básicos aliados param; inimigos continuam atacando, salvo habilidades impeditivas. |` 

- `| Digi-C3 | Varia a energia por ataque; origem e eventos de geração ainda não definidos. |` 

- `| Digi-C4 | Sim: ordem livre e influencia sequência, posicionamento e alvos. | | Digi-E1 | Evoluções permanentes, nível preservado. |` 

- `| Digi-P1 | Níveis ilimitados, escala de centenas de milhares mantida. |` 

```
| Digi-Q1 | Qualidade mantida, porém será reformulada. |
```

```
### 12.1. Segunda rodada — respostas confirmadas
```

```
| ID | Decisão |
| --- | --- |
```

```
| Digi-C5 | Slot 1 é alvo prioritário/linha de frente. |
```

- `| Digi-C6 | Sobreviventes continuam; skill de derrotado é ignorada. |` 

```
| Digi-C7 | Farm comum MVP apenas básicos. Bosses ocasionais confirmados
posteriormente na 0.25; skills reduzidas no farm comum seguem hipótese. HP e
energia entre encontros não foram definidos. |
```

- `| Digi-C8 | Histórico: reinício após sequência, substituído por C13 (pausa e retomada). |` 

```
| Digi-C9 | Energia por ação no MVP; passivas futuras podem premiar múltiplos
alvos. |
```

```
| Digi-C10.1 | Separação de básicos/físicos e skills; escalador exclusivo para
cada categoria no MVP; uma ou duas defesas a decidir. |
```

```
| Digi-C10.2 | Trindade mantida; obrigatoriedade por modalidade a confirmar. |
| Digi-E2 | Ovos → Rookie; Champion e Ultimate com requisitos de nível e
material; formas convergentes equivalentes sob mesmas variáveis. Atualização
vigente E8–E11 (12.45): chips genéricos inicialmente, suporte a materiais
específicos/condições especiais, marcos de nível. |
```

```
### 12.2. Implicações históricas da revisão 0.2 (subordinadas às decisões 0.3)
```

```
- Energia por ação e intervalo de básico são parâmetros independentes. EPS =
energia por ataque / intervalo; pode haver geradores de energia sem SPD. EPS
mede fase de carga, não média de todo o ciclo. SPD estava em aberto nessa
revisão histórica; foi excluído do MVP na 0.4.
```

```
- Sequência ocupa tempo da equipe inteira e não impede ações inimigas por
padrão. Durações de skills são custo de oportunidade coletivo; controle, cura e
ordem dos slots podem alterar exposição. Não impor duração a partir da animação;
considerar tempo mecânico explícito. Nenhuma duração ou regra de controle nova
aprovada.
```

```
- Exemplo ilustrativo: intervalo de 2 s para todos, energia por básico 10/10/10
vs 10/20/30, capacidade 120, primeiro acerto após um intervalo completo, sem
interrupções. Carga em 8 s vs 4 s; com sequência de 3 s e mesmos pressupostos,
ciclos de 11 s vs 7 s. Sem parâmetros de jogo definidos.
```

```
- Proposta inicial para SPD: prototipar intervalos e energia por ação
independentes, sem assumir SPD como atributo, e comparar com modelo que inclua
SPD antes de decidir. Não é decisão de exclusão.
```

```
- Preservar separação entre definição da forma, ligações evolutivas e instância.
Não assumir cinco estágios ou multiplicadores antigos. Nível e item específico
foram posteriormente confirmados para as evoluções do MVP. Qualidade será
tratada em etapa específica.
```

```
- Prioridade: fechar regras de combate que influenciam atributos, depois
evolução/Qualidade e novo conjunto de atributos; não definir valores universais
ainda.
```

```
### 12.3. Pendências históricas da revisão 0.3 (resolvidas na 0.4)
```

```
- A1: DEF única para básicos e skills (recomendação) ou duas defesas?
- A2: SPD como atributo progressivo ou intervalo individual por forma para o
MVP? Energia por ação permanece independente, salvo efeitos explicitamente
previstos.
```

```
- A3: trindade obrigatória (um de cada) também no farm ou apenas categorias
funcionais?
```

```
- C11: como recuperar HP no farm sem skills? Definir persistência entre ondas,
recuperação, e eventual uso de poções (não confirmado).
- C12: desativar geração de energia no farm e iniciar combate com skills com
energia vazia? Proposta para evitar pré-carga; não aprovado.
```

- `Após esses pontos: reformular Qualidade e definir orçamento/curva de nível/multiplicadores de estágio. Não assumir valores antigos.` 

```
### 12.4. Terceira rodada — revisão 0.4
```

```
| ID | Decisão |
```

```
| --- | --- |
```

```
| Digi-A1 | HP, ATK, SKI, DEF única aprovados no MVP. |
```

- `| Digi-A2 | Sem SPD no MVP; intervalo de ataque na ficha da espécie/Digimon. |` 

```
| Digi-A3 | Trindade apenas funcional; composição de três Digimon livre. |
```

- `| Digi-C11 | Intervalo entre lutas, poções automáticas; saída a qualquer momento para área inicial com cura completa dos Digimon. |` 

- `| Digi-C12 | Sem energia no farm; combate com skills começa com barra vazia. | | Digi-Q2 | Ovos D–S têm faixa de tamanho inicial; investimento eleva limite inferior, mantém superior; tamanho impacta atributos. Faixas, passo e conversão ainda abertos. |` 

```
### 12.5. Quarta rodada — revisão 0.5
```

```
| ID | Decisão |
| --- | --- |
| Digi-Q3 | Grade do ovo imutável; faixas sobrepostas e equivalência pelo
tamanho final. |
| Digi-Q4 | Falha e destruição desejadas já no MVP para avaliar frustração e
viabilidade; taxas e regras pendentes. |
```

```
| Digi-Q5 | Aprimoramento até +10 garante tamanho máximo daquela classe se
alcançado. |
| Digi-Q6 | Preferência por tamanho imutável pós-eclosão; não definitivo. |
| Digi-Q7 | Preservar tamanho na evolução. |
| Digi-Q8 | Mesma forma, nível, tamanho e demais variáveis iguais: equivalência
independente do ovo. |
```

```
| Digi-Q9 | Tamanho 80–180% multiplica uniformemente os quatro atributos; sem
lambda. |
```

```
| Digi-Q10 | Tamanho representado visualmente. |
```

```
### 12.6. Quinta rodada — revisão 0.6
```

```
| ID | Decisão |
```

```
| --- | --- |
```

```
| Digi-Q11 | Amplitude 40 pp e incremento 4 pp até +10; reduzir sobreposição e
separar D de S. Limites por grade propostos, não aprovados. |
```

```
| Digi-Q12 | Sucesso +1, falha mantém, destruição perde ovo; item de proteção
converte destruição em regressão de 1 nível. Início do risco e consumo do item
pendentes. |
```

```
| Digi-Q13 | Sorteio uniforme dentro da faixa disponível; precisão pendente. |
```

```
Qualidade tem regras suficientes para avançar; calibrar taxas e custos com
economia e testes. Próxima etapa: orçamento natural, curva de nível e evolução.
```

```
### 12.7. Proposta histórica de trabalho (aprovada na revisão 0.7, ver 12.8)
```

```
Reaproveitar B0=200, G(N)=(1+(N-1)/50)^1,5 e distribuição de quatro atributos
somando 100%, com pesos iguais como candidato inicial. Considerar orçamento
natural igual entre formas de mesmo estágio, nível e tamanho; identidade por
distribuição, básico, energia e skill, e não por raridade. Esses parâmetros de
ação não integram o orçamento numérico, mas precisam ser balanceados
conjuntamente. Multiplicadores candidatos E_Rookie=1, E_Champion=1,5,
E_Ultimate=2,25; em mesmo nível, um Ultimate de tamanho 80 e um Rookie de
tamanho 180 têm o mesmo orçamento, não necessariamente o mesmo desempenho.
Validar se evolução deve necessariamente superar tamanho ou se essa sobreposição
é desejada. Curva de XP, níveis mínimos de evolução e eventuais diferenças de
orçamento entre espécies ainda pendentes. Ganhos automáticos e equivalência de
orçamento também requerem ratificação para Digimon.
```

```
### 12.8. Sexta rodada — revisão 0.7
```

```
| ID | Decisão |
| --- | --- |
```

```
| Digi-Q14 | Incluir SS e SSS com intervalos mais estreitos; D–S largura 30 pp,
passo 3 pp, teto S 160%. Proposta de faixas na seção 8.2 ainda a validar. |
```

```
| Digi-O1 | B0=200 aprovado. |
```

```
| Digi-O2 | Pesos iguais dos quatro atributos aprovados. |
```

```
| Digi-O3 | Mesmo orçamento por estágio, nível e tamanho, como regra inicial;
possíveis exceções futuras para fusões e BM (ex.: VictoryGreymon). |
| Digi-P2 | K_G=50 e P=1,5 aprovados. |
```

```
| Digi-P3 | Crescimento automático, sem distribuição manual. |
```

- `| Digi-E3 | Multiplicadores iniciais Rookie 1, Champion 1,5, Ultimate 2,25 aprovados provisoriamente. |` 

```
| Digi-E4 | Sobreposição de orçamento entre estágios devido ao tamanho é
desejada. |
```

```
A arquitetura de atributos está suficientemente definida para avançar. Sugestão
técnica: guardar multiplicador de forma opcional F, igual a 1 para todas as
formas regulares do MVP; não atribuir bônus especiais antes de discutir
fusões/BM. Não equivale a restaurar raridade. O orçamento numérico não precifica
automaticamente a frequência dos básicos, energia, efeitos e alvos das skills.
Distribuições podem mudar ao evoluir: aumento do total não garante aumento de
cada atributo. Definir se essa troca é desejada ao criar fichas.
```

```
### 12.9. Proposta histórica da revisão 0.7 — fórmulas de combate (M1–M3
aprovadas na 0.8)
```

```
Reaproveitar a mitigação hiperbólica do Idle Piece, com DEF única, referência
exclusiva aos níveis do atacante e defensor, sem FRC, tamanho, evolução ou grade
como fatores diretos de K. Candidatos K_D0=40, gama=0,90, delta=1, teto=0,90. A
origem de K confere vantagem direta ao nível além do crescimento dos atributos;
revalidar para Digimon. Dano bruto de básicos ATK*c_b, skill ofensiva SKI*c_s,
cura e escudo SKI*c_e; coeficientes candidatos por ação/efeito. Efeitos
percentuais e duração exigem conversões limitadas a definir. Exemplo de teste:
duas formas idênticas equilibradas 50/50/50/50 no nível 1, tamanho 100, Rookie,
básico 100% ATK a cada 2s: mitigação 50%, TTK contínuo 4s; no nível 100.000,
mitigação 71,67%, TTK contínuo 7,06s. Não representa combate real; incluir
sequência, cura, escudos, ação discreta e inimigos ao simular. Parâmetros
anteriores de PvP não ratificados para Digimon. Próximos alinhamentos: faixa
nova, modelo de mitigação e coeficientes de básicos, não valores definitivos de
cada skill.
```

```
### 12.10. Sétima rodada — revisão 0.8
```

- `| ID | Decisão |` 

```
| --- | --- |
```

- `| Digi-Q15 | Faixas D 80–110, C 92–122, B 105–135, A 118–148, S 130–160, SS 150– 170, SSS 170–180 aprovadas. |` 

- `| Digi-E5 | Evolução pode reduzir atributos individuais desde que aumente o orçamento total. |` 

```
| Digi-E6 | Multiplicador de Forma reservado, F=1 para formas regulares no MVP.
|
```

- `| Digi-M1 | Cada básico possui coeficiente próprio de ATK, intervalo e energia por ação. |` 

- `| Digi-M2 | Mitigação relativa por níveis e parâmetros iniciais aprovados: K_D0=40, gama=0,90, delta=1,00, teto=0,90. |` 

- `| Digi-M3 | PvP de nível elevado entre equivalentes deve durar mais que no início; validar com equipes reais. |` 

```
### 12.11. Arquitetura das skills v0.1 — proposta histórica (subordinada às
revisões posteriores)
```

```
Uma habilidade especial por forma, com lista de efeitos independentes (não novos
slots de skill). Cada efeito usa somente SKI como escalador de atributo no MVP,
com coeficiente/função e alvo próprios. Propriedades sugeridas: ID, nome, forma,
duração de execução, lista de efeitos, tipo, alvo, instante de aplicação,
condição, duração temporal e regra de reaplicação. Sem cooldown individual como
gatilho; energia coletiva e ordem da equipe já determinam ativação.
```

```
- Tipos candidatos para MVP: dano, cura, escudo, buff/debuff de atributo e
controle impeditivo de ação. Efeitos de dano/cura/escudo em unidades absolutas:
SKI efetivo × coeficiente individual. Dano passa pela DEF única; cura limitada
ao HP ausente, escudo absorve dano após mitigação (propostas). Dano por tempo,
críticos, afinidades, imunidades e passivas ainda a definir.
```

```
- Efeitos relativos ou temporais: evitar multiplicar porcentagens/segundos
diretamente por SKI ilimitado. Candidata: U=SKI_efetivo/G(N_atk), com conversão
f(U)=U/(k_e+U), k_e>0. Intensidade r=r_min+(r_max−r_min) f(U); duração t=t_min+
(t_max−t_min) f(U). Limites e k_e por efeito; usar somente quando efeito escala.
Tamanho, evolução, distribuição e modificadores de SKI continuam influenciando
```

```
resultado; nível sozinho não aumenta porcentagem/duração se SKI natural
acompanha G. Dano/cura/escudo absolutos continuam usando SKI integral. Avaliar
se nível deve influenciar também efeitos relativos; nenhuma curva nova aprovada.
Exemplo: teto 50%, k_e=50, U=50 => 25%; U=100 => 33,33%. Duração 2–6 s, k_e=50,
U=50 => 4 s. Mesmo SKI absoluto em níveis diferentes pode dar efeito relativo
distinto, por construção.
```

```
- Alvos candidatos por efeito: primeiro inimigo vivo (slot prioritário), todos
os inimigos vivos, próprio executor, aliado com menor percentual de HP, todos os
aliados vivos. Selecionar no instante de aplicação; filtros e desempates
determinísticos, sem ressurreição implícita. Básicos priorizam frente; exceções
por ação em aberto. Efeitos de área não geram energia adicional.
```

```
- Sequência: skill pode aplicar efeitos em instantes distintos de execução,
ordenados explicitamente. Proposta: resolver cada efeito no instante previsto,
atributos e alvos atualizados nesse momento; efeitos de duração correm em tempo
real durante skills. Se executor derrotado antes de um efeito, cancelar efeitos
ainda não aplicados; efeitos já aplicados permanecem até expiração, salvo regra
explícita. Pular slots mortos; encerrar combate imediatamente se todos de um
lado derrotados, cancelar ações restantes. Inimigos agem normalmente salvo
controle. Em PvP, investigar sequências independentes por equipe com relógio
comum e resolução determinística de eventos simultâneos.
```

```
- Reaplicação candidata: mesmo efeito da mesma origem renova duração e atualiza
magnitude, sem empilhamento automático; coexistência entre origens e limites
globais a detalhar. Não permitir redução de DEF abaixo de zero; efeitos de
controle e cura/escudos acumulados exigem testes para evitar combate sem
resolução. Definir se cada tipo de buff altera atributo natural, efetivo ou
modificador separado em etapa própria.
```

```
- Perguntas pendentes H1–H6: múltiplos efeitos por skill; conjunto inicial de
efeitos; normalização de SKI para intensidade/duração; alvos padrão e exceções;
relógio de aplicação/cancelamento; reaplicação e empilhamento. Valores de
exemplos não são kits reais nem aprovados.
```

```
### 12.12. Oitava rodada — revisão 0.9 (H1–H6)
```

```
| ID | Decisão |
```

```
| --- | --- |
| Digi-H1 | Uma skill de efeito único no MVP; múltiplos efeitos possíveis
futuramente. |
```

```
| Digi-H2 | Sete categorias: dano direto, cura, escudo, buff, debuff, controle e
dano contínuo (DoT), incluindo queimadura e sangramento. |
| Digi-H3 | Preferência por uma dimensão escalável por skill (intensidade OU
duração); DoT cumulativo prioriza duração, buff/debuff intensidade. Nível
influencia indiretamente aumentando SKI. Funções e parâmetros ainda em
discussão. |
```

```
| Digi-H4 | Seletores por efeito, com exceções à prioridade do primeiro slot. |
| Digi-H5 | Instantes próprios de aplicação, relógio de efeitos em tempo real,
cancelamento do que ainda não foi aplicado se executor for derrotado. |
| Digi-H6 | Empilhamento definido pela natureza do efeito, sem regra única
aprovada. |
```

```
### 12.13. Arquitetura das skills v0.2 — registro histórico, substituído pela
seção 12.14 nas divergências
```

```
- Uma skill por forma e um efeito por skill no MVP como regra geral (D47
híbridas em avaliação, 12.42); manter suporte interno a lista de efeitos como
recomendação de arquitetura futura. DoT com ticks repetidos é um único efeito
persistente, não várias skills/efeitos distintos. Seletores e momentos de
aplicação pertencem ao efeito. A execução serial coletiva e energia
compartilhada continuam vigentes.
```

```
- Scaling Mode candidato: magnitude ou duração. Dano e cura escalam em
magnitude; escudos em absorção com duração fixa; buffs/debuffs em intensidade
com duração fixa; DoT cumulativo e controle em duração com intensidade/natureza
fixa. Permitir exceções por skill sem escalar os dois eixos simultaneamente.
Intervalo dos ticks e tempo de execução fixos em relação ao SKI como proposta.
Nenhum valor numérico de skill aprovado.
```

```
- Substituir a normalização integral por nível como candidata principal. H3 pede
nível atuando através do SKI; dividir por G(N) cancelaria essa progressão para
efeitos relativos. Proposta de função limitada usando SKI efetivo diretamente,
com expoente de compressão p_e>0 e referência fixa k_e>0: x=(SKI_ef/k_e)^p_e;
f=x/(1+x). Converter intensidade ou duração entre limites próprios do efeito.
p_e=0,20 e k_e=50 são exemplos exploratórios, não constantes aprovadas. p_e<1
desacelera a saturação em valores altos, mas não impede convergência
assintótica. Testar sensibilidade perto de SKI zero e em alto nível. Ver
fórmulas de transição.
```

```
- DoT cumulativo: candidato de aplicações independentes com temporizador
próprio, dano periódico e duração variável; uma reaplicação não renova as
anteriores. Dano por tick fixo em unidades absolutas se tornaria irrelevante com
HP crescente; candidato para duração escalável: potência fixa em % do HP máximo
do alvo por tick (aplicando a mitigação universal como hipótese). Isso é
dependência de propriedade do alvo, não outro atributo escalador do executor;
exige validar dano contra bosses, limites e cálculo do HP de referência.
Alternativa: DoT de intensidade escalável com SKI por tick e duração fixa. Não
aprovar automaticamente nenhuma. Exemplo ilustrativo: 2% do HP máximo bruto por
tick, 1 tick/s; 4 s => 8% e 6 s => 12% antes de DEF, assumindo ticks completos e
alvo vivo. Intervalo, primeiro/último tick, mitigação, snapshot, limite de
aplicações e persistência após derrota do aplicador a definir. Efeitos já
aplicados não são cancelados automaticamente por H5; regra de persistência de
DoT ainda requer validação explícita.
```

```
- Empilhamento candidato: DoT com aplicações independentes e limite por tipo a
testar; buff/debuff no mesmo atributo e direção usa o maior efeito ativo,
mantendo durações próprias dos demais, sem somar automaticamente; efeitos sobre
atributos distintos coexistem. Escudos podem somar com durações próprias,
consumo em ordem de expiração como proposta; avaliar teto global. Controle
impeditivo não soma duração automaticamente; regras de reaplicação e proteção
contra bloqueio permanente em aberto. Nenhuma dessas políticas foi aprovada em
H6.
```

```
- Alvos individuais aprovados (H4); catálogo inicial sugerido: primeiro inimigo
vivo, todos os inimigos vivos, próprio executor, aliado vivo com menor
percentual de HP, todos os aliados vivos. Selecionar no momento de aplicação,
com desempate determinístico, é proposta operacional. H5 aprova tempo real e
cancelamento de efeito pendente após morte. Desempates simultâneos, retarget,
morte do aplicador após efeito e fim de batalha ainda a detalhar.
```

```
- Próxima validação: H7 escolha de eixo por skill (duração/intensidade), H8
curva limitada dependente só de SKI, H9 modelo de potência de DoT e mitigação,
H10 políticas iniciais de empilhamento. Afinidades/tipos de Digimon vêm depois;
protótipo e simulação ainda pendentes.
```

```
### 12.14. Nona rodada — revisão 0.10: Arquitetura de skills v1.0 (H7–H10)
```

```
| ID | Decisão vigente |
```

```
| --- | --- |
```

```
| Digi-H7 | Scaling Mode individual aprovado: SKI escala intensidade OU duração,
não ambas. |
```

```
| Digi-H8 | Hipérbole comprimida aprovada para conversão de efeitos
percentuais/temporais; nível atua via SKI, sem normalização por G(N). |
```

```
| Digi-H9 | DoT cumulativo de duração escalável: dano bruto por tick = fração
fixa do HP máximo do alvo, mitigado por DEF universal. Base inicial aprovada. |
| Digi-H10 | Escudos não cumulativos, sobreposição pelo maior valor, mesmo se
duração menor. Controle também não cumulativo, com sobreposição por prioridade
do maior efeito. DoT cumulativo e maior efeito de buff/debuff na mesma
propriedade são mantidos por interpretação da resposta (sem alteração
solicitada). |
```

```
| Nomenclatura | SKI = Skill Power. Substitui a sigla anterior em toda
referência vigente, sem mudar a matemática. Arquivos históricos arquivados
permanecem originais. |
```

```
- Efeito único por skill no MVP; sete categorias. Dano direto, cura e absorção:
conversão absoluta por coeficiente individual de SKI, quando escalarem em
magnitude. Buff/debuff preferencialmente intensidade, DoT cumulativo e controle
```

```
preferencialmente duração; redução de DEF obrigatoriamente em duração, com
intensidade fixa por habilidade (12.23); demais exceções individuais permitidas
sem dois eixos. Coeficientes e durações a calibrar.
```

```
- Conversão aprovada: x=(SKI_ef/k_e)^p_e; V=V_min+(V_max−V_min)x/(1+x), k_e>0,
p_e>0 (compressão com 0<p_e<1). Valores ilustrativos p_e=0,20 e k_e=50 não são
universais aprovados. Mesma SKI efetiva e mesma skill implicam mesma conversão,
independentemente do nível. Crescimento ilimitado aproxima do teto sem eliminá-
lo; testar diferenciação em alto nível.
```

```
- DoT: d_bruto_tick=a×HP_max_alvo; d_final_tick=d_bruto_tick×(1−M), M conforme
mitigação M2. Duração via SKI, a e intervalo de tick fixos por skill. Aplicações
independentes, com duração própria, são a referência de implementação candidata;
definir limite de stacks, primeiro/último tick, snapshot ou leitura dinâmica,
persistência após morte e tratamento de bosses antes de balancear. Não
acrescentar multiplicadores por tipo de conteúdo automaticamente.
```

```
- Escudos: maior valor tem prioridade sobre duração; jamais somar reservas.
Proposta operacional para MVP: comparar novo valor com absorção restante do
escudo vigente; maior substitui definitivamente o menor, menor é ignorado; não
recuperar escudo anterior após expiração. Empates e renovação pendentes; essas
escolhas ainda não foram ratificadas. Escudo absorve dano pós-DEF como proposta.
- Controle: não somar durações. Para controles idênticos, proposta de priorizar
maior duração restante versus nova duração; para controles distintos, definir
prioridade por natureza/intensidade (se necessário), sem supor que duração menor
seja sempre menos potente. Política de substituição, empate, interrupção e
proteção contra bloqueio contínuo pendentes.
```

```
- Buff/debuff: maior efeito ativo sobre mesma propriedade e direção; efeitos
distintos coexistem. Manter temporizadores próprios dos efeitos suprimidos como
proposta; resolver combinação de buff e debuff sobre mesma propriedade
futuramente. Cura limitada ao HP faltante como proposta.
```

```
- Próxima etapa: afinidades e tipos. Investigar se o MVP terá triângulo
Vaccine/Data/Virus ou apenas classificação; se houver vantagem, decidir
multiplicadores, alcance em básicos/skills/DoT e tratamento de neutros. Nenhuma
regra de afinidade aprovada nesta revisão. Proposta para discussão: Vaccine >
Virus > Data > Vaccine; Free neutro; multiplicador de dano 1,20 em vantagem,
1/1,20 em desvantagem, 1 em neutralidade, aplicado ao dano (básicos, skills
ofensivas e DoT como hipótese), não à cura, escudo ou controle. Não confundir
afinidade com atributo numérico; elementos adicionais ficam para avaliação
futura.
```

```
### 12.15. Décima rodada — revisão 0.11: H11–H12 e AF1–AF5 (histórico;
afinidades atualizadas em 12.16)
```

```
| ID | Decisão vigente |
```

```
| --- | --- |
```

```
| Digi-H11 | Escudos: comparar absorção restante do vigente com a capacidade
inicial do novo; maior prevalece, menor é descartado definitivamente,
independentemente da duração. Empate mantém vigente como proposta. |
```

```
| Digi-H12 | Controle: intensidade primeiro; duração como desempate. Não
acumular durações. |
```

```
| Digi-AF1 | Vaccine, Data e Virus no MVP. Ciclo Vaccine > Virus > Data >
Vaccine. |
```

```
| Digi-AF2 | Free incluído; neutralidade original substituída pela vantagem
recíproca aprovada (AF9, 12.17). |
```

```
| Digi-AF3 | 1,20 e inverso parecem bons, mas multiplicadores permanecem em
avaliação; solicitado benchmark de jogos idle, especialmente digiidle.net. |
| Digi-AF4 | Afinidade afeta somente dano (básicos, skills ofensivas e ticks de
DoT), não efeitos não ofensivos ou energia. |
```

```
| Digi-AF5 | Sem afinidades elementais no MVP. |
```

```
Controle: representar prioridade de intensidade por efeito; comparar primeiro
essa prioridade, depois duração restante do vigente versus duração da nova
aplicação (interpretação operacional). Não somar tempos. Empate exato mantém
vigente como proposta; hierarquia entre naturezas, política de descarte ou
retomada do menor controle, reação de ações em curso e proteção contra bloqueio
contínuo permanecem pendentes. Não confundir intensidade de controle com SKI ou
```

```
duração automaticamente.
```

```
**Benchmark público, 01/12/2026:** DigiIdle (https://digiidle.net/) confirma
atributos, elementos e golpes; wiki interna não acessível nesta pesquisa e
nenhum multiplicador confiável localizado. Não confundir com Digi World Idle
(https://digiworldidle.com.br/wiki/?tab=titulos), cuja wiki documenta 2x/0,5x,
neutralidade Free/Variable e elementos informativos, nem Evolution Idle World
(https://www.evolutionidleworld.com.br/wiki/en/atributos), cuja wiki documenta
1,5x/0,8x. AFK Arena: +25% em vantagem, sem penalidade direta no ataque inverso
(https://gamerempire.net/afk-arena-faction-advantages-guide/;
https://www.afk.global/afk-arena/guides/factions-and-hero-types). AFK Journey:
+15%/-15% (https://www.prydwen.gg/afk-journey/guides/tips-and-tricks). Mobile
Legends: Adventure: +30% em vantagem, sem penalidade direta no ataque inverso
(https://gamerempire.net/faction-power-advantages-guide-mobile-legends-
adventure/). Guias externos não substituem teste no jogo. Não há verificação
empírica de nenhuma dessas regras nesta rodada.
```

```
**Proposta para AF3:** comparar três cenários recíprocos a=1,15/1,20/1,25, com
preferência inicial por 1,20 (1/1,20 em desvantagem) e 1,25 como cenário de
maior relevância. Razão de dano entre dois combatentes equivalentes em confronto
de tipos opostos: a², respectivamente 1,3225/1,44/1,5625. Alternativa
unilateral: a em vantagem e 1 nos demais confrontos. Sem bônus de composição por
afinidade proposto no MVP. Aplicar por par executor/alvo, após DEF e antes do
escudo se ratificada a ordem de absorção; tipos não alteram atributos nem K_D.
Testar farm (tempo, poções e custo), boss (dano, DoT e sobrevivência), PvP
(linha de frente, tempo de abate, acesso a skills e equilíbrio de composição),
incluindo equipes Free e diferenças de nível/tamanho. Sem imposição de tipos na
equipe. O valor final ainda não foi aprovado.
```

```
### 12.16. Décima primeira rodada — revisão 0.12: AF6–AF8 e revisão de Free
(histórico: reciprocidade Free substituída em 12.26)
```

```
| ID | Decisão vigente |
```

```
| --- | --- |
```

```
| Digi-AF6 | Modelo B: vantagem e desvantagem recíprocas. |
| Digi-AF7 | Vantagem convencional 1,20; desvantagem 1/1,20; mesmo tipo 1. |
| Digi-AF8 | Sem bônus adicionais por composição de afinidade. |
| Free (nova proposta do responsável) | Vantagem universal de 1,10 contra
Vaccine, Data e Virus, em substituição à neutralidade original. |
```

```
**Aprovado (AF9, revisão 0.13):** manter a reciprocidade também para Free: tipos
convencionais causam 1/1,10 contra Free; Free × Free é neutro (1). Alternativa
unilateral descartada para a base atual. Não aplicar a vantagem de Free junto à
vantagem convencional; selecionar um único multiplicador por par atacante/alvo.
Valores de implementação exatos, sem arredondar os inversos.
```

```
Matriz de trabalho (linhas = atacante, colunas = defensor):
```

```
| | Vaccine | Data | Virus | Free |
| --- | --- | --- | --- | --- |
| Vaccine | 1 | 1/1,20 | 1,20 | 1/1,10 |
| Data | 1,20 | 1 | 1/1,20 | 1/1,10 |
| Virus | 1/1,20 | 1,20 | 1 | 1/1,10 |
| Free | 1,10 | 1,10 | 1,10 | 1 |
```

```
Todas as interações da matriz estão aprovadas como base inicial de balanceamento
(AF6–AF9).
```

```
Aplicar exclusivamente ao dano de básicos, skills ofensivas e DoT, uma vez por
alvo/tick, sem alterar atributos, K_D, cura, escudo, buffs/debuffs, controle ou
energia diretamente. Ordem proposta: dano bruto → DEF → afinidade → absorção por
escudo → HP. Sem afinidades elementais nem bônus de composição no MVP. Não
inserir multiplicadores por conteúdo.
```

```
**Risco de balanceamento:** Free recíproco apresenta razão ofensiva em duelo
simétrico de 1,10²=1,21, versus 1,20²=1,44 para vantagem convencional. Contra
mistura igualmente frequente de Vaccine/Data/Virus, sob condições fixas, tipo
convencional tem fator médio (1+1,20+1/1,20)/3=1,01111; Free causa 1,10, cerca
de 8,79% acima desse índice. O multiplicador médio recebido por um Free é
1/1,10=0,90909. Contra um alvo conhecido, o especialista em vantagem causa 1,20
e recebe 1/1,20, superando o perfil genérico Free nesses dois indicadores. Não é
prova de desempenho real; em encontros mistos, Free pode tornar-se escolha
dominante, particularmente na linha de frente e para suportes. Testar farm
mono/multitipo, bosses, equipes PvP mistas e inteiramente Free, custo de poções,
sobrevivência, tempo de ciclo de energia e DoT. Sem compensação numérica ou
restrição de obtenção definida; preservar orçamento igual e composição livre.
Considerar um Rookie Free adicional ao grupo experimental de nove convencionais,
sem fixar catálogo nesta rodada.
```

```
### 12.17. Décima segunda rodada — revisão 0.13: AF9 e seleção dos protótipos
(histórico: matriz Free substituída em 12.26)
```

```
**Confirmado (AF9):** Free → Vaccine/Data/Virus = 1,10; Vaccine/Data/Virus →
Free = 1/1,10; Free → Free = 1. Matriz da seção 12.16 ratificada. Nenhum bônus
de composição, nenhuma afinidade elemental, efeito exclusivamente sobre dano.
Manter o risco de dominância Free como hipótese de teste, sem penalidades
preventivas.
```

```
**Elenco indicado pelo responsável** (função é decisão de design do projeto; não
classificação oficial):
```

```
| Forma | Estágio | Afinidade | Função/especialização indicada |
| --- | --- | --- | --- |
| Agumon | Rookie | Vaccine | DPS bruiser |
| Gabumon | Rookie | Data | Suporte debuffer |
| V-mon (Veemon) | Rookie | Free | Generalista |
| Wormmon | Rookie | Free | Suporte |
| Guilmon | Rookie | Virus | DPS de básicos |
| Shoutmon | Rookie (Xros Wars) | Data | DPS de skill |
```

```
| Ballistamon | Champion (Xros Wars) | Vaccine | Tank |
```

```
Shoutmon e Ballistamon verificados diretamente no Digimon Reference Book
oficial. Ballistamon é Champion, não Rookie; não alterar o estágio para acomodar
a dupla. Obtenção e pré-evolução ainda em aberto, respeitando a regra vigente de
ovos que eclodem em Rookie. Eventual dupla inicial Shoutmon/Ballistamon não é
decisão confirmada; poderia ser uma dupla temática que se completa após
evolução. Orçamento natural de referência Champion = 300 a nível 1 e tamanho
100%, versus 200 de um Rookie, com F=1; comparar com formas equivalentes ou
registrar a diferença de estágio.
```

- `**Sugestões em avaliação (não fazem parte do elenco aprovado):**` 

```
| Forma | Estágio / afinidade | Função sugerida | Efeito candidato |
| --- | --- | --- | --- |
| Terriermon | Rookie / Vaccine | Suporte de controle, alta geração média de
energia | Terrier Tornado: controle escalando em duração |
| Renamon | Rookie / Data | DPS de DoT; alternativa de dupla para Guilmon |
Diamond Storm: sangramento (adaptação) |
```

```
| Impmon | Rookie / Virus | DPS de DoT | Night of Fire: queimadura cumulativa |
| Tentomon | Rookie / Vaccine | Tanque | Super Shocker: controle (adaptação) |
| Patamon | Rookie / Data | Suporte de cura | Cura de HP (adaptação de design,
não golpe oficial de cura) |
```

```
| Armadillomon | Rookie / Free | Tanque alternativo | Diamond Shell: escudo
próprio (adaptação) |
```

```
Recomendação de dupla inicial para Guilmon: Terriermon; afinidades distintas e
funções complementares, ambos de Tamers. Guilmon prioriza básicos; Terriermon
contribui com energia e controle no combate avançado, mas deve ter básico útil
```

```
no farm. Renamon e Impmon são alternativas ou candidatos posteriores. Não
definir valores, alvos definitivos, nem fichas completas nesta rodada. A seleção
recomendada para ampliar a primeira lista é Terriermon, Tentomon, Patamon e
Impmon; os demais são alternativas. Isso totaliza 11 formas propostas (10 Rookie
e 1 Champion), não um catálogo obrigatório. Composição de equipe continua livre
e duplas não conferem bônus intrínsecos.
```

```
Fontes oficiais consultadas (01/12/2026):
```

- `Shoutmon: https://digimon.net/reference_en/detail.php?directory_name=shoutmon — Data, Rookie; Soul Crusher entre as técnicas oficiais.` 

```
- Ballistamon: https://digimon.net/reference_en/detail.php?
directory_name=baristamon — Vaccine, Champion; Horn Breaker, Heavy Speaker.
- Terriermon: https://digimon.net/reference_en/detail.php?
directory_name=terriermon — Vaccine, Rookie; Terrier Tornado.
```

- `Renamon: https://digimon.net/reference_en/detail.php?directory_name=renamon — Data, Rookie; Diamond Storm.` 

- `Impmon: https://digimon.net/reference_en/detail.php?directory_name=impmon — Virus, Rookie; Night of Fire.` 

- `Tentomon: https://digimon.net/reference_en/detail.php?directory_name=tentomon — Vaccine, Rookie; Super Shocker.` 

- `Patamon: https://digimon.net/reference_en/detail.php?directory_name=patamon — Data, Rookie; Air Shot, Wing Slap, sem técnica de cura listada.` 

```
- Armadillomon: https://digimon.net/reference_en/detail.php?
directory_name=armadimon — Free, Rookie; Diamond Shell.
```

```
As mecânicas propostas para essas técnicas são criações do projeto, não
afirmações sobre seus efeitos oficiais. Próximos passos: selecionar elenco,
resolver obtenção de Ballistamon, definir distribuição de HP/ATK/SKI/DEF,
intervalo, coeficiente do básico, energia por ação e uma skill por forma.
```

```
### 12.18. Décima terceira rodada — revisão 0.14: grupos iniciais e Tamers
(histórico; atualizado em 12.19)
```

```
**Confirmado (D1, D3 e contextualização):** na criação da conta, o jogador
escolhe um grupo inicial temático (um Digimon, dupla ou trio) e um Tamer
associado à opção. Tamers distintos possuem efeitos diferentes e favorecem seus
parceiros (ex.: Tai favorece Agumon; Matt favorece Gabumon). Grupos inspirados
no anime devem oferecer experiências de progressão distintas. Agumon/Gabumon, V-
mon/Wormmon e Guilmon/Terriermon são a base indicada; Terriermon como dupla de
Guilmon aprovado (D1). A escolha inicial não impõe composição permanente; regra
de equipe livre permanece. D2 não constitui aprovação em bloco das sugestões
anteriores: priorizar grupos coerentes com a obra em vez de preencher matriz de
afinidades. Patamon/Gatomon é exemplo temático indicado, não confirmação de
estágio inicial. D4 em investigação.
```

```
**Pesquisa e propostas:** Ballistamon é oficialmente Champion/Vaccine. Hagurumon
é listado como possível antecessor por bases secundárias, mas não foi confirmada
uma obra específica que demonstre a evolução nem uma forma Rookie exclusiva
canônica. Não reclassificar Ballistamon. Starmons (unidade de Starmon e Pickmons
de Xros Wars, Rookie/Data) permite a combinação canônica Shoutmon + Star Sword;
contar o grupo como uma unidade jogável é proposta. Cutemon (Rookie/Vaccine) tem
cura oficial e é integrante de Xros Heart. Candidato de trio
Shoutmon/Starmons/Cutemon, com Ballistamon obtido posteriormente; Taiki/Akari
como possíveis Tamers, Zenjirou relacionado a Ballistamon (mangá e Young
Hunters). Starmons não tem Tamer individual equivalente; efeitos e opções são
adaptações. DigiXros permanece pós-MVP, salvo decisão futura.
```

- `| Grupo | Tamer(s) candidato(s) | Identidade de gameplay proposta | Estado | | --- | --- | --- | --- |` 

- `| Agumon + Gabumon | Tai / Matt | Bruiser e debuff | Indicado; efeitos a definir |` 

- `| V-mon + Wormmon | Davis / Ken | Generalista e suporte Free | Indicado; efeitos a definir |` 

- `| Guilmon + Terriermon | Takato / Henry | Básicos e controle/energia | Dupla` 

# `aprovada; efeitos a definir |` 

- `| Patamon + Salamon (Plotmon) | T.K. / Kari | Cura e controle, progressão angelical | Proposta; Salamon é Rookie/Vaccine, Gatomon Champion/Vaccine |` 

- `| Shoutmon + Starmons (+ Cutemon) | Taiki / Akari (trio); Zenjirou se associado à linha de Ballistamon | Skills e energia/buff; cura no trio | Proposta |` 

```
| Hawkmon + Armadillomon | Yolei / Cody | Ofensiva e escudo | Proposta |
| Gammamon + Angoramon + Jellymon | Hiro / Ruli / Kiyoshiro | DPS, tanque,
controle | Proposta; Rookie Virus/Vaccine/Data respectivamente |
| Impmon solo | Ai / Mako | DoT, início concentrado | Proposta; efeitos a
definir |
```

```
**Pendências:** distribuição de tamanho/nível inicial, número de unidades
recebidas, como compensar/evitar vantagem de início com trio ou Champion, acesso
rápido aos slots restantes, valor/alcance dos bônus de Tamer
(espécie/linha/instância/equipe), permanência/troca/obtenção posterior, efeitos
no farm versus combate avançado e orçamento externo. Não modificar orçamento
natural nem fórmulas aprovadas nesta rodada; nenhum bônus numérico definido.
Evitar fazer dos Tamers condição obrigatória para usar um Digimon; recomendação,
não aprovação. Não confundir bônus do Tamer com bônus por composição de
afinidades (este último excluído).
```

```
Fontes consultadas (01/12/2026):
```

```
- https://digimon.net/reference_en/detail.php?directory_name=baristamon
```

```
- https://wikimon.net/Ballistamon e https://www.digimondb.com/linhas/ballistamon
(Hagurumon listado; sem confirmação primária de evolução específica)
```

- `https://digimon.net/reference_en/detail.php?directory_name=starmons e https://wikimon.net/Star_Sword (combinação com Shoutmon)` 

```
- https://digimon.net/reference_en/detail.php?directory_name=cutemon
```

- `https://wikimon.net/Hinomoto_Akari e https://wikimon.net/Tsurugi_Zenjirou - https://digimon.net/reference_en/detail.php?directory_name=plotmon e https://digimon.net/reference_en/detail.php?directory_name=tailmon; https://digimon.fandom.com/wiki/Gatomon_(Adventure) (linha Salamon–Gatomon) - https://www.toei-anim.co.jp/movie/digimon-adventure/eng/character/ (parceiros de Adventure 02)` 

```
- https://digimon.fandom.com/wiki/List_of_characters_in_Digimon_Tamers
- https://www.toei-anim.co.jp/tv/digimon_ghost_game/en/about/cast-staff.php;
https://digimon.net/reference_en/detail.php?directory_name=gammamon;
https://digimon.net/reference_en/detail.php?directory_name=angoramon;
https://digimon.net/reference_en/detail.php?directory_name=jellymon
```

```
### 12.19. Décima quarta rodada — revisão 0.15: elenco de trabalho e sistema de
Tamers (histórico; regras de Tamers atualizadas em 12.20)
```

```
**D5/D6/D7:** disponibilidade de sprites e animações é um bloqueio de escopo; o
responsável ainda não confirmou o inventário. As três duplas previamente
indicadas permanecem na base de trabalho. Patamon + Salamon e Impmon solo foram
adicionados explicitamente. Shoutmon/Ballistamon, Starmons, Cutemon e demais
sugestões permanecem candidatos condicionados à confirmação dos assets; não
foram descartados nem aprovados como requisitos de produção. Não presumir
disponibilidade de sprites para nenhuma forma, inclusive evoluções. A presença
de grupos de três continua possível, sem trio ratificado nesta rodada.
```

```
| Grupo inicial de trabalho | Tamer(s) candidato(s) | Funções/identidade de
trabalho |
```

- `| --- | --- | --- |` 

- `| Agumon + Gabumon | Tai / Matt | DPS bruiser Vaccine + suporte debuffer Data |` 

- `| V-mon + Wormmon | Davis / Ken | Generalista Free + suporte Free |` 

- `| Guilmon + Terriermon | Takato / Henry | DPS básico Virus + suporte de controle Vaccine (especialização candidata) |` 

- `| Patamon + Salamon | T.K. / Kari | Data + Vaccine; cura e controle/proteção candidatos |` 

- `| Impmon solo | Ai / Mako | Virus; DPS DoT candidato; opções de Tamer a validar |` 

```
Total de trabalho: cinco grupos, nove Rookie, dez opções candidatas de Tamer.
Não representa catálogo final nem confirmação de assets. As identidades
mecânicas que ainda eram sugestões continuam propostas. Grupo inicial não
restringe composição posterior; slots vazios são possíveis no início, com teto
de três Digimon.
```

```
| Referência | Decisão |
```

```
| --- | --- |
```

```
| T1 | Tamer escolhido entra no roster de Tamers; pode ser trocado
posteriormente. |
| T2 | Benefícios gerais, desenhados intencionalmente para sinergia com o
parceiro canônico, sem exigência de espécie ou linha. |
```

```
| T3 | Progressão individual do Tamer por nível; somente nível no escopo
inicial. |
```

```
| T4 | Direção preliminar: benefícios temporários para a conta que começa com
menos Digimon; segundo Digimon, ainda que de qualidade baixa, deve estar
acessível rapidamente. Valores, duração e condições não definidos. |
```

```
**Registro histórico de propostas:** um Tamer ativo por equipe e XP apenas ao
ativo foram aprovados em T5/T8 (12.20). A hipótese de escalonar a passiva por
nível foi descartada em T7; nível ilimitado aprovado em T9. Efeitos concretos e
ordem de modificadores externos seguem em discussão; troca fora de combate
aprovada em T11 (12.21). Benefícios do Tamer não são bônus por composição de
afinidades.
```

```
**Compensação de iniciais — proposta:** auxílio temporário de conta, não
alteração de orçamento, tamanho ou poder permanente de Impmon. Priorizar acesso
acelerado ao próximo ovo e recursos de início, com objetivo de progressão e
limite único por conta; evitar benefício que incentive adiar a obtenção do
segundo parceiro. Considerar validade até o primeiro recrutamento adicional ou
limite de progresso, o que vier primeiro, sem reativação por retirar Digimon da
equipe. Testar diferença de tempo até o segundo e terceiro parceiro, progresso,
consumo de poções, perdas e recursos ganhos entre iniciais. Não fixar horas,
bônus ou qualidade garantida sem calibrar economia e aquisição. Nenhuma
compensação numérica aprovada.
```

```
**Próxima etapa histórica:** arquitetura de Tamers, atualizada em 12.20; depois
fichas experimentais de parceiros e Tamers juntos. Inventário de assets deve
anteceder expansão do elenco e produção de sprites.
```

```
### 12.20. Décima quinta rodada — revisão 0.16: passivas fixas, nível e
recompensas de Tamer
```

```
| Referência | Decisão vigente |
```

```
| --- | --- |
```

```
| T5 | Um Tamer ativo por equipe; os demais permanecem no roster. |
| T6 | Passivas podem afetar atributos, propriedades de combate, XP, drops,
economia e eficiência de poções; efeitos concretos a definir. |
| T7 | Uma passiva única por Tamer; não escala com seu nível. Nível
exclusivamente como marcador de progressão. Trilha de recompensas com marcos
únicos aprovada em T13 (12.21); conteúdo dos marcos em aberto. Exemplo do
responsável: Tai nível 1.000 → ovo A de Agumon (exemplo, não marco definitivo).
|
```

```
| T8 | Somente o Tamer ativo recebe XP nas atividades elegíveis. |
```

```
| T9 | Níveis de Tamer ilimitados. |
```

```
| T10 | Obtenção por missões e progressão de conta; opções no Cash Shop,
cosméticas ou mecânicas a decidir. |
```

```
**Regra vigente:** passiva não tem multiplicador, desbloqueio ou evolução de
potência por nível de Tamer. Pode alterar propriedades de combate, economia ou
progressão conforme seu efeito e condições; o efeito fixo pode produzir ganhos
absolutos distintos conforme atributos do Digimon e contexto, sem representar
escalonamento por nível de Tamer. Benefícios gerais, sinergia intencional com
parceiros canônicos, sem exclusividade de espécie/linha (T2). Não alterar
```

```
orçamento natural. Somente a passiva do ativo concede benefícios (T14); troca
somente fora de combate (T11). Preservação da progressão ao trocar é proposta
operacional coerente com roster e trilhas individuais.
```

```
**Trilha de recompensas — marcos únicos aprovados em T13; conteúdo candidato:**
marcos individuais de nível com recompensa única por conta/Tamer/marco, sem
reinício ao trocar ou reobter Tamer. Exemplos possíveis: consumíveis, recursos
de evolução/aprimoramento, ovos do parceiro canônico, cosméticos. Marcos,
grades, quantidades e regras de XP não aprovados. Separar recompensas de poder
da passiva fixa: itens e Digimon podem fortalecer a conta indiretamente. Marcos
únicos no MVP com progressão ilimitada; eventual recorrência fica para expansão
futura. Novos marcos podem ser avaliados posteriormente. Evitar exploração por
troca/reobtenção, criação de contas ou recompensas excessivas de ovos de
qualidade alta. Não assumir que o jogador terá de usar o parceiro canônico para
ganhar XP ou resgatar recompensas. Fontes de XP iguais às dos Digimon (T12);
valores, curva e critérios de distribuição de XP a definir. Não presumir
quantidade igual.
```

```
**Cash Shop:** cosméticos e possíveis opções mecânicas em avaliação; não aprovar
venda de passivas exclusivas, Tamers pagos ou aceleração de XP por inferência.
Preferência de design para discussão: separar cosméticos da vantagem mecânica e
preservar caminhos de obtenção pelo jogo para passivas funcionais. Qualquer
monetização depende também da confirmação do escopo da autorização de uso da
franquia (seção 2).
```

```
**Próxima etapa:** prototipar fichas de Digimon/Tamer em conjunto (12.21). Cinco
grupos de trabalho e bloqueio de inventário de sprites mantidos. Nenhum
coeficiente definitivo de passiva, nível de recompensa ou fórmula de experiência
definido.
```

```
### 12.21. Décima sexta rodada — revisão 0.17: T11–T14 e primeiro grupo
experimental (histórico; atualizado em 12.22)
```

```
**Aprovações:** T11: troca de Tamer apenas fora de combate. T12: Tamer recebe XP
das mesmas fontes que os Digimon; valor recebido, curva e distribuição ainda em
aberto. T13: trilha de recompensas de marcos únicos, resgatáveis uma vez por
Tamer/conta/marco; recorrência fora do MVP. T14: somente o Tamer ativo concede a
passiva; inativos não concedem benefícios. T5–T10 continuam vigentes, incluindo
passiva única fixa, nível ilimitado sem poder direto, XP apenas ao ativo.
Nenhuma alteração às fórmulas naturais.
```

```
**Protótipo Adventure v0.1 — todos os números e efeitos abaixo são propostas
para testes, não aprovações.** Referência: Rookie, nível 1, tamanho 100%, F=1,
sem modificadores externos; 200 pontos por forma. Identidades de Agumon
(Vaccine/DPS bruiser) e Gabumon (Data/suporte debuffer) já escolhidas pelo
responsável. Sem nova confirmação de disponibilidade de sprites.
```

```
| Campo | Agumon | Gabumon |
```

```
| --- | --- | --- |
```

- `| HP / ATK / SKI / DEF | 65 / 65 / 35 / 35 | 50 / 35 / 85 / 30 |` 

- `| Distribuições | 32,5 / 32,5 / 17,5 / 17,5% | 25 / 17,5 / 42,5 / 15% |` 

- `| Básico | Garras; 100% ATK | Golpe físico; 100% ATK |` 

- `| Intervalo de básico | 2 s | 1,5 s |` 

- `| Energia por básico (combate avançado) | 10 | 15 |` 

- `| Alvo básico | Primeiro inimigo vivo | Primeiro inimigo vivo |` 

- `| Skill | Pepper Breath | Blue Blaster |` 

- `| Efeito único | Dano direto | Redução percentual de DEF (adaptação, sem dano direto) |` 

- `| Alvo | Primeiro inimigo vivo | Primeiro inimigo vivo |` 

- `| Escalonamento | Intensidade; 250% SKI | Intensidade; hipérbole comprimida, piso 0%, teto 40%, K_e=50, p_e=0,20 |` 

- `| Duração do efeito | Instantâneo | 6 s fixos antes de modificadores externos |` 

- `| Execução / aplicação | 1,5 s / 1,0 s | 1,2 s / 0,8 s |` 

- `| DPS básico bruto / EPS de carga | 32,5 / 5 | 23,333... / 10 |` 

```
Referências oficiais consultadas: https://digimon.net/reference_en/detail.php?
directory_name=agumon e https://digimon.net/reference_en/detail.php?
directory_name=gabumon (Rookie, afinidades, Pepper Breath e Blue Blaster).
Efeitos e todos os parâmetros de combate são criação do projeto; nenhuma técnica
oficial é apresentada como tendo redução de DEF canônica.
```

```
**Tamers — candidatos:** Tai: Coragem, +10% ATK efetivo para todos os Digimon da
equipe; sem restrição por espécie. Matt: Amizade, +25% de duração dos debuffs da
equipe, sem aumentar intensidade; modificador externo fixo, não segundo eixo de
escalonamento por SKI. Testar interação com tetos se aplicado a efeitos de
duração variável; aplicação inicial apenas ao debuff de duração fixa de Gabumon.
Alternativa examinada: +15% SKI de equipe, que pouco altera debuff percentual
sob compressão (21,0603% → 21,3388% no exemplo). Matt focado em debuff não
beneficia o farm somente de básicos; Tai tem vantagem de farm. Não considerar
essa assimetria aprovada ou equilibrada; se necessário avaliar alternativa com
utilidade nos dois modos, como DEF de equipe. Não fixar regras de outros Tamers
por inferência.
```

```
**Teste analítico:** DPS básico bruto contínuo da dupla = 55,833...; Tai =
61,416... (+10%), Matt com duração de debuff = 55,833... no farm. EPS de carga =
15; barra hipotética 100, vazia no início, primeiros básicos após intervalo
completo, acertos garantidos, ambos vivos, sem interrupção; carga em 7,5 s (3
básicos de Agumon + 5 de Gabumon, 105 energia potencial). Sequência = 2,7 s,
ciclo = 10,2 s; excedente descartado conforme consumo integral. Gabumon em
primeiro aplica debuff em t=8,3 s; Agumon aplica dano em t=9,7 s. Debuff expira
em t=14,3 s (Tai/sem Tamer) ou t=15,8 s (Matt candidato). Agumon na frente
protege o suporte, mas a primeira skill ofensiva antecede o debuff. Sem
simulação de combate completa. Exemplo de DEF alvo=50, níveis 1, Virus:
mitigação inicial 50%; Pepper Breath bruto 87,5, pós-DEF/afinidade 52,5 sem
debuff ou 58,0652 com debuff. Escudo e demais efeitos ausentes. Valores e
capacidade de energia não aprovados; desempates, morte, relógio e efeitos
precisam de validação no motor.
```

```
**Próximas decisões:** validar identidades de skill, distribuições e tempos
candidatos; decidir se passivas de iniciais devem ser úteis no farm e no combate
avançado ou podem ser especializadas; validar Tai/Matt; definir capacidade de
barra para testes, inimigos de referência e parâmetros de animação. XP,
recompensa concreta, compensação de iniciais e catálogo/sprites continuam em
aberto.
```

```
### 12.22. Décima sétima rodada — revisão 0.18: revisão de Gabumon e passivas
Adventure (histórico; substituições em 12.23)
```

```
**Aprovações:** D9: Pepper Breath = dano direto; Blue Blaster = redução de DEF,
respeitando efeito único. D10: intervalos de básicos Agumon 2 s, Gabumon 1,5 s e
energia por ação 10/15 respectivamente aceitos como referência inicial; geração
no farm permanece desativada. D8: o responsável questionou o investimento de 85
SKI de Gabumon e solicitou a avaliação com 80 SKI; não aprovou nova
distribuição. A ficha de Agumon permanece proposta de trabalho sem objeção
expressa, não nova aprovação numérica. T15: Tai +10% ATK de equipe; Matt +10% de
duração dos debuffs da equipe, substituindo os +25% candidatos. Passivas únicas,
fixas, gerais e apenas do Tamer ativo. T16: resposta afirmativa interpretada
como aceitar Tamers especializados que não beneficiem o farm (primeira
alternativa da pergunta); Matt não afeta o farm MVP. Não considerar que todas as
passivas têm obrigação de servir nos dois modos.
```

```
**Análise de SKI:** parâmetros candidatos de Blue Blaster preservados (piso 0%,
teto 40%, K=50, p=0,20, duração base 6 s). Com SKI efetivo de 85, redução DEF
21,0602616%; com 80, 20,9393157% (perda 0,1209459 pp, aproximadamente 0,574% da
intensidade). Com 75, 20,8104861%; 70, 20,6726906%; 65, 20,5246082%. Para fração
q do potencial, 0<q<1, SKI=50(q/(1−q))^5. Ex.: 75% do potencial (30% DEF) requer
12.150 SKI; 90% (36% DEF), 2.952.450; 95% (38% DEF), 123.804.950; 99% (39,6%
DEF), 475.495.024.950. Não existe SKI finito que alcance exatamente o teto. Não
```

```
confundir 100% do potencial com redução de 100% da DEF. Não alterar a compressão
universal nesta rodada.
```

- `| Distribuição candidata | HP | ATK | SKI | DEF | DPS bruto básico | Redução de DEF (nível 1, tamanho 100%) |` 

- `| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |` 

- `| Original | 50 | 35 | 85 | 30 | 23,3333 | 21,0603% |` 

- `| Ajuste de 5 (para ATK, sugestão) | 50 | 40 | 80 | 30 | 26,6667 | 20,9393% |` 

- `| Redistribuição recomendada, não aprovada | 60 | 45 | 65 | 30 | 30 | 20,5246% |` 

```
Todas somam 200. Redistribuição recomendada +10 HP/+10 ATK/−20 SKI; perda de
0,53565 pp de debuff e ganho bruto de DPS individual de 28,57%, sem alterar
intervalo, energia ou DEF. SKI permanece maior atributo. Não aplicar alteração
até aprovação de D8. Valores em nível 1, Rookie, tamanho 100%, F=1, sem
modificadores. A compressão reduz diferenciação entre especialistas em SKI;
testar se isso gera distribuição ótima concentrada em HP/ATK/DEF em detrimento
de SKI. Ajustar parâmetros individuais se necessário, sem alterar regra
universal sem nova aprovação.
```

```
**Matt na proposta histórica de Blue Blaster:** 6 s × 1,10 = 6,6 s; exemplo de
Gabumon na frente, aplicação em t=8,3 s, expiração em t=14,9 s (sem Matt: 14,3
s). Os cálculos anteriores de +25%/7,5 s/15,8 s são históricos. Tai mantém +10%
ATK; não afeta diretamente o dano de skills. Igualdade de percentual não
significa igualdade de eficácia. Não há simulação completa. Capacidade de
energia 100, coeficientes, tempos de execução/aplicação, duração base do debuff,
distribuição final de ambos e sprites continuam pendentes de validação.
```

```
### 12.23. Décima oitava rodada — revisão 0.19: Adventure v0.2 e redução de DEF
horizontal
```

```
**Aprovações (D11–D13):** Gabumon HP/ATK/SKI/DEF = 60/45/65/30; Agumon =
65/65/35/35; ambos totalizam 200 pontos de referência em Rookie, nível 1,
tamanho 100%, F=1. Capacidade compartilhada de energia de 100 pontos aprovada
como parâmetro inicial de prototipação (não altera farm sem energia). D9–D10 e
T15–T16 permanecem vigentes. Distribuições, identidades de skills, intervalos e
energia ratificados; demais coeficientes e tempos de execução permanecem
candidatos.
```

```
**Nova regra confirmada para todo Digimon com redução de DEF:** a intensidade é
fixa por habilidade, independente de SKI/nível/tamanho; SKI escala
exclusivamente a duração, por meio da hipérbole comprimida já aprovada. Não
universalizar a intensidade de 20% para outras skills. Não alterar outras
categorias de buffs/debuffs. Empilhamento de debuffs na mesma
```

```
propriedade/direção continua pelo maior efeito ativo, sem soma de intensidades.
Matt continua +10% duração dos debuffs, como modificador externo, não como
escalador adicional de SKI. Tai mantém +10% ATK.
```

- `| Campo | Agumon | Gabumon |` 

- `| --- | --- | --- |` 

- `| Afinidade / função | Vaccine / DPS bruiser | Data / Suporte debuffer |` 

- `| HP / ATK / SKI / DEF aprovados | 65 / 65 / 35 / 35 | 60 / 45 / 65 / 30 |` 

- `| Distribuição | 32,5 / 32,5 / 17,5 / 17,5% | 30 / 22,5 / 32,5 / 15% |` 

- `| Básico (coeficiente candidato) | 100% ATK | 100% ATK |` 

- `| Intervalo / energia por ação aprovados | 2 s / 10 | 1,5 s / 15 |` 

- `| Skill / efeito único aprovado | Pepper Breath / dano direto | Blue Blaster / redução de DEF |` 

- `| Alvo candidato | Primeiro inimigo vivo | Primeiro inimigo vivo |` 

- `| Escalonamento | Intensidade; 250% SKI candidato | Duração; intensidade fixa 20% aprovada |` 

- `| Duração | Instantâneo | 4 s de referência em SKI=65, aprovado D14 (12.24) |` 

- `| Execução / aplicação (candidatas) | 1,5 s / 1 s | 1,2 s / 0,8 s |` 

- `| DPS básico bruto / EPS de carga | 32,5 / 5 | 30 / 10 |` 

```
**Calibração de duração (ratificada em D14, 12.24):** t_min=2 s, t_max=6 s
```

```
(assíntota natural), K_e=65, p_e=0,20. x=(SKI_ef/65)^0,20; t=2+4x/(1+x). Assim
t(65)=4 s e com Matt 4,4 s. Matt aplicado após a conversão; teto natural não é
necessariamente teto global (com Matt, assíntota 6,6 s). Parâmetros naturais e
referência aprovados em D14; tratamento geral de tetos externos ainda a validar.
A fórmula anterior de intensidade variável e duração fixa 6 s fica substituída.
Não escalar simultaneamente intensidade/duração via SKI.
```

```
**Teste analítico candidato:** barra 100; carga em 7,5 s, sequência 2,7 s, ciclo
10,2 s, conforme hipóteses de 12.21. Gabumon em slot 1 aplica em 8,3 s e Agumon
causa dano em 9,7 s. Expiração de Blue Blaster em 12,3 s sem Matt ou 12,7 s com
Matt; básicos seguintes em 11,7 s (Gabumon) e 12,2 s (Agumon), ambos
beneficiados nos dois cenários. Neste ciclo isolado Matt não acrescenta um
acerto beneficiado; testar outros tempos, terceiro parceiro, alvos, interrupções
e progressão. Agumon em slot 1: dano em 8,5 s, debuff em 9,8 s, expiração
13,8/14,2 s; um básico de Agumon coincide com a expiração com Matt, dependendo
do desempate ainda pendente. Uptime idealizado 4/10,2=39,22% vs 4,4/10,2=43,14%,
não equivale a dano extra de 10%. DPS bruto de farm da dupla 62,5 sem
Tamer/Matt, 68,75 com Tai, antes de afinidades, DEF e tempos discretos. Alvo
Virus nv.1 DEF=50: após redução, DEF=40, mitigação=45%; Pepper Breath 52,5 →
57,75 (+10%) com vantagem Vaccine 1,20, sob coeficiente candidato 250% SKI, sem
escudo. Não há simulação completa.
```

```
**Próximos passos:** calibrar duração e parâmetros de habilidades pendentes;
avançar para V-mon/Wormmon e Davis/Ken. Disponibilidade de sprites e XP/economia
permanecem em aberto. Não inferir aprovação de novos valores individuais.
```

```
### 12.24. Décima nona rodada — revisão 0.20: D14 e protótipo Adventure 02 v0.1
(histórico; atualização em 12.25)
```

```
**D14 aprovado:** Blue Blaster: redução fixa de DEF de 20%, duração natural
$t=2+4x/(1+x)$, $x=(SKI_{ef}/65)^{0,20}$; mínimo 2 s, referência 4 s para SKI=65
e assíntota natural 6 s. Matt mantém +10% de duração de debuff, 4,4 s na
referência; aplicar após conversão como proposta operacional já apresentada,
assíntota efetiva 6,6 s na ausência de teto externo. Nenhum novo teto global
aprovado. Identidades, atributos e básicos de Adventure permanecem conforme
12.23; coeficientes e tempos de execução não ratificados continuam candidatos.
```

```
**Adventure 02 — protótipo candidato, não aprovado:** dupla Free com identidade
de versatilidade, proteção e frequência de skills; V-mon generalista e Wormmon
suporte defensivo. Sem bônus de composição ou modificadores de afinidade nos
escudos. Referência Rookie, nível 1, tamanho 100%, F=1. A disponibilidade de
sprites/efeitos ainda não foi confirmada.
```

```
| Campo | V-mon | Wormmon |
```

```
| --- | --- | --- |
```

```
| Afinidade / função | Free / Generalista | Free / Suporte defensivo |
```

- `| HP / ATK / SKI / DEF | 55 / 55 / 50 / 40 | 50 / 40 / 75 / 35 |` 

```
| Distribuição (%) | 27,5 / 27,5 / 25 / 20 | 25 / 20 / 37,5 / 17,5 |
```

```
| Básico | 100% ATK; primeiro inimigo vivo | 100% ATK; primeiro inimigo vivo |
```

- `| Intervalo / energia por ação | 1,8 s / 12 | 1,5 s / 14 |` 

- `| DPS bruto / EPS de carga | 30,5556 / 6,6667 | 26,6667 / 9,3333 |` 

- `| Skill | Veemon Headbutt | Sticky Net (adaptação defensiva) |` 

- `| Categoria / alvo | Dano direto / primeiro inimigo vivo | Escudo / primeiro aliado vivo (inclui próprio executor) |` 

- `| Scaling Mode | Intensidade, 180% SKI | Intensidade, 60% SKI; duração fixa 5 s |` 

```
| Valor na referência | 90 dano bruto | 45 de absorção |
```

- `| Execução / aplicação | 1,4 s / 0,9 s | 1,2 s / 0,7 s |` 

```
Sticky Net é uma técnica ofensiva de teia na descrição oficial; o escudo
protetor é adaptação do projeto, não efeito canônico. Alvo de escudo sugerido:
primeiro aliado vivo, incluindo executor; nova opção de seletor a validar.
Escudo não cumulativo, comparar absorção restante conforme H11; absorção após
DEF e afinidade segue proposta operacional. Proteger linha de frente dá sinergia
```

```
com V-mon; se Wormmon estiver no primeiro slot, protege a si próprio, mas fica
exposto. SKI não escala duração do escudo.
```

```
**Tamers candidatos:** Davis: +5% ao dano da equipe (básicos, dano direto de
skill e DoT; não cura/escudo/buff/controle), multiplicador externo de dano 1,05
antes da absorção de escudo, sem alterar ATK/SKI naturais; propositalmente menor
que Tai +10% ATK para evitar dominância trivial no básico. Ken: +10% energia por
ação básica, multiplicador 1,10; não gera energia no farm. Passivas únicas,
fixas, gerais e sem escalonamento por nível. Precisão fracionária de energia
(12→13,2, 14→15,4) proposta, não aprovada; pode representar em décimos inteiros.
Não alterar regras de energia excedente ou simultaneidade já pendentes.
```

```
**Análise isolada (não simulação de batalha):** sem Ken, energia em t=6 s:
3×12+4×14=92; em 7,2 s: 4×12+4×14=104, primeira ativação. Com Ken, t=5,4 s:
85,8; em 6 s: 101,2, primeira ativação. Assumir primeiro ataque após intervalo
completo, ambos vivos, sem interrupções, temporizadores resetados após
sequência, excedente descartado apenas para análise. Execução 2,6 s → ciclo 9,8
s sem Ken e 8,6 s com Ken (aprox. 13,95% mais ciclos por tempo); não equivale a
13,95% mais DPS. DPS bruto básico 57,2222, EPS de carga 16 (17,6 com Ken); com
Davis DPS 60,0833. Contra tipo convencional, após afinidade mas antes de DEF:
62,9444 / 66,0917 com Davis. Contra Free: 57,2222 / 60,0833 com Davis.
Comparação Adventure antes de DEF e sem skills: contra Vaccine/Data/Virus/Free,
sem Tamer = 68,5 / 57,0833 / 64 / 56,8182; com Tai = 75,35 / 62,7917 / 70,4 /
62,5. Não prediz TTK real; habilidades, tamanho, níveis, inimigos e interrupções
precisam de simulação. Escudo de Wormmon 45 pontos contra dano já mitigado se
adotada a ordem candidata; 5 s de duração, pode expirar antes de absorver tudo.
```

```
**Fontes canônicas (consulta 01/12/2026):**
https://digimon.net/reference_en/detail.php?directory_name=v-mon e
https://digimon.net/reference_en/detail.php?directory_name=wormmon. Referências
confirmam estágio, afinidade e nomes das técnicas, não mecânicas do protótipo.
```

```
**Alinhamentos:** D15 distribuições, D16 efeito e alvo das skills, D17
intervalo/energia, T17 passivas Davis/Ken. Todos em aberto. Depois Tamers
(Guilmon/Terriermon, Takato/Henry). Não ampliar elenco sem confirmação dos
assets.
```

```
### 12.25. Vigésima rodada — revisão 0.21: D15/D17, lentidão de Wormmon e
monitoramento de Davis (histórico: ver 12.26 para aprovações e correção de Free)
```

```
**Aprovações:** D15: V-mon HP/ATK/SKI/DEF = 55/55/50/40; Wormmon = 50/40/75/35
(Rookie, nível 1, tamanho 100%). Ambos somam 200. D17: intervalos 1,8/1,5 s e
energia por básico 12/14, respectivamente. D16: responsável solicitou explorar
redução de velocidade de ataque inimiga para Wormmon, em lugar de escudo; escudo
deixa de ser a proposta corrente. V-mon: Veemon Headbutt, dano direto de 180%
SKI, primeiro inimigo vivo, execução/aplicação 1,4/0,9 s, permanece candidato
sem nova aprovação explícita. T17: Davis e Ken ainda não ratificados;
responsável solicita comparação de Davis com Tamers, em especial Adventure, para
evitar BIS universal. Não inferir aprovação de Ken.
```

```
**Afinidades (esclarecimento, sem mudança na matriz):** Agumon 32,5 DPS e
Gabumon 30 DPS brutos, c_b=1. Data recebe 32,5/1,2 + 30 = 57,083333; Free recebe
(32,5+30)/1,1 = 56,818182. Data recebe ~0,4667% mais dano porque Gabumon é
neutro contra Data e ambos têm desvantagem contra Free. Contra
Vaccine/Data/Virus/Free, DPS conjunto antes de DEF é
68,5/57,083333/64/56,818182; com Tai: 75,35/62,791667/70,4/62,5. Efeitos de
afinidade são por par atacante-alvo, não por composição.
```

```
**Sticky Net — proposta revisada (não aprovada):** debuff de velocidade de
básicos, todos os inimigos vivos no instante da aplicação, sem dano direto.
Intensidade fixa r=0,20 de redução de frequência, duração natural t=2+4x/(1+x),
x=(SKI_ef/75)^0,20. Referência 4 s; mínimo 2 s, assíntota 6 s.
Execução/aplicação candidatas 1,2/0,7 s. Não introduz SPD como stat. Intervalo
efetivo T_base/(1−r), logo +25% de intervalo para −20% de frequência. Energia
```

```
por ação e duração de skills não mudam; a geração por tempo cai enquanto houver
básicos. Classificar como debuff, não controle incapacitante: maior intensidade
ativa na mesma propriedade, coexistência com DEF debuff e controles de outras
categorias; Matt prolongaria a duração em 10% conforme passiva geral. Todas
essas escolhas (alvo em área, r, curva, categoria, interação de relógio) são
propostas, não aprovadas. Não estender a regra fixa de DEF debuff a toda
categoria de debuffs por inferência. D15 permanece válido; testar eficiência de
SKI 75 com novo efeito comprimido antes de recomendar redistribuição.
```

```
**Relógio candidato:** preservar progresso normalizado q do básico ao aplicar,
substituir ou expirar lentidão; dq/dt=(1−r)/T_base enquanto básicos habilitados.
Em q=1, executar conforme regra de eventos a definir e iniciar próximo
intervalo; durante sequência própria, básicos suspensos e resetados ao fim como
já aprovado. Efeitos continuam expirando em tempo real. Ex.: T_base=2 s, q=0,5,
r=0,20 → restante 1,25 s se lentidão persistir; se expirar antes, taxa retorna
ao normal preservando progresso. Reaplicação não reseta temporizador. Não
definir desempates de eventos, ordem com outros modificadores ou imunidades
nesta rodada.
```

```
**Davis — auditoria analítica (não simulação completa):** candidato +5% de todo
dano, incluindo DoT; Tai aprovado +10% ATK. Se B e S são dano efetivo de básicos
e de skills/DoTs numa janela idêntica, sem mudança na agenda de ações, Tai =
1,10B+S, Davis=1,05(B+S). Davis supera Tai se S>B; empata quando S=B. No farm
(S=0), Tai 68,75 vs Davis 65,625 DPS bruto, antes de DEF/afinidade; Matt/Ken
62,5. Davis não é BIS universal. O teste não determina melhor Tamer para
sobrevivência ou economia.
```

```
Teste de Adventure em alvo Free, nível 1, DEF=50, HP suficiente, Gabumon no slot
1, Agumon no slot 2, ambos nível 1/100%, vivos, acertos garantidos, sem
interrupções, sem escudos, inimigo sem ação no teste, após primeiro ciclo. Usar
coeficientes e tempos candidatos de 12.23–12.24. Carga 7,5 s (3 básicos de
Agumon e 5 de Gabumon; E=90 aos 6 s, 105 aos 7,5 s), sequência 2,7 s. Com Ken
+10% de energia: E(6)=99, E(7,5)=115,5, portanto mesma carga. Assumir excedente
descartado para análise. Debuff 20% de DEF em 8,3 s, Pepper Breath em 9,7 s, fim
da sequência 10,2 s; expiração 12,3 s ou 12,7 s com Matt. Os básicos seguintes
em 11,7/12,2 são ambos cobertos nos dois casos, e os seguintes 13,2/14,2 não.
DEF inicial 50 → 40, mitigação 50% → 45%. Em regime repetido,
```

```
B=(420×0,50+110×0,05)/1,10=195,90909; S=87,5×0,55/1,10=43,75. Bônus de Tai afeta
apenas B; Davis afeta B e S. Por ciclo 10,2 s: sem Tamer/Matt/Ken = 239,65909
(23,49599 DPS), Tai=259,25 (25,41667 DPS), Davis=251,64205 (24,67079 DPS). Skill
representa 18,2551% do dano de referência; Tai aumenta dano total ~8,1745%,
Davis +5%, Tai ~3,0233% acima de Davis. Matt e Ken sem ganho ofensivo nesse
cenário específico, não em todos os cenários. No primeiro ciclo sem debuff
residual B=420×0,50/1,10; o resultado relativo continua favorecendo Tai. A troca
de slots, outros alvos/níveis, composição e eventos discretos podem mudar
resultados.
```

```
**Monitoramento de balanceamento solicitado:** manter Davis em avaliação em cada
grupo de protótipos, sem aprovar ou nerfar coeficiente a priori. Comparar com
todos os Tamers disponíveis, sob mesmas condições de nível/tamanho/inimigos: DPS
básico/skill/DoT separado, dano por ciclo e TTK, ciclos de skill, sobrevivência,
poções, tempo de farm e eficiência de recursos quando pertinente. Incluir
equipes focadas em skills e DoT, híbridas, suporte/controle, dois/três Digimon,
ambos os posicionamentos e afinidades, níveis/tamanhos diferentes; examinar se
Davis domina alternativas de forma consistente e não apenas se tem boa utilidade
geral. Sem automação ou simulação completa realizada. Registrar resultados nas
próximas fichas. Ken +10% segue candidato e deve ser validado separadamente.
Próximos alinhamentos D18 (Sticky Net), D19 (curva e relógio), T18 (Davis/Ken
como parâmetros experimentais), e validação explícita de Veemon Headbutt. Assets
ainda pendentes.
```

```
### 12.26. Vigésima primeira rodada — revisão 0.22: Free unilateral, Adventure
02 consolidada e protótipo Tamers
```

```
**Correção expressa do responsável (substitui AF9 recíproco):** Free tem
vantagem exclusivamente ofensiva de 1,10 contra Vaccine/Data/Virus.
Vaccine/Data/Virus atacando Free são sempre neutros (1,00); Free × Free também
1,00. Nenhum bônus defensivo por afinidade para Free. Triângulo convencional
1,20 e 1/1,20 mantido. Aplicação por par exclusivamente sobre dano; não alterar
outros atributos, composição ou orçamento. Matriz vigente:
```

```
| Atacante / alvo | Vaccine | Data | Virus | Free |
|---|---:|---:|---:|---:|
| Vaccine | 1 | 1/1,20 | 1,20 | 1 |
| Data | 1,20 | 1 | 1/1,20 | 1 |
| Virus | 1/1,20 | 1,20 | 1 | 1 |
| Free | 1,10 | 1,10 | 1,10 | 1 |
```

```
Resultados anteriores envolvendo penalidade 1/1,10 contra Free são históricos e
não vigentes. Adventure vs Vaccine/Data/Virus/Free: 68,5/57,083333/64/62,5 DPS
de básicos antes de DEF; com Tai 75,35/62,791667/70,4/68,75. Adventure 02:
62,944444 contra cada convencional e 57,222222 contra Free, sem Tamer. Duelo
simétrico Free vs convencional: razão 1,10 (não 1,21). Ainda monitorar
versatilidade ofensiva; sem compensações novas.
```

```
**D18–D20 aprovados:** Sticky Net em área, lentidão fixa de frequência de
básicos de 20%, duração natural 2+4x/(1+x), x=(SKI_ef/75)^0,20; 4 s na
referência, sem dano, preservação do progresso dos temporizadores na
aplicação/expiração/modificação aprovada. Debuff não incapacitante, segue maior
efeito ativo na propriedade; Matt prolonga duração em 10%. Veemon Headbutt =
180% SKI, dano direto. Fichas de 12.25 com essas alterações aprovadas para
prototipagem; tempos de execução/aplicação e coeficientes de básicos 100%
continuam candidatos. T18 aprova Davis +5% de dano geral e Ken +10% de energia
como parâmetros experimentais, sujeitos à auditoria transversal; não
definitivos. Valores fracionários de energia e descarte de excedente continuam
pressupostos analíticos, não aprovação operacional geral.
```

```
**Terceiro grupo candidato — Tamers:** Guilmon (Rookie Virus, DPS básicos),
Terriermon (Rookie Vaccine, suporte de controle). Referência nível 1, tamanho
100%, sem modificadores. Identidades canônicas e nomes de técnicas consultados
em https://digimon.net/reference_en/detail.php?directory_name=guilmon e
https://digimon.net/reference_en/detail.php?directory_name=terriermon. Fire Ball
é o nome do Reference Book; efeito de atordoamento de Terrier Tornado é
adaptação de design.
```

```
| Parâmetro | Guilmon | Terriermon |
|---|---:|---:|
| HP | 55 | 55 |
| ATK | 85 | 40 |
| SKI | 30 | 55 |
| DEF | 30 | 50 |
| Total | 200 | 200 |
| Intervalo básico (s) | 2 | 1,2 |
| Energia por básico | 8 | 12 |
| Coeficiente básico | 1 | 1 |
| DPS bruto básico | 42,5 | 33,3333 |
| EPS durante carga | 4 | 10 |
| Skill | Fire Ball | Terrier Tornado |
| Efeito | Dano 200% SKI (60) | Atordoamento, duração escalável |
| Alvo | Primeiro inimigo vivo | Primeiro inimigo vivo |
| Execução/aplicação (s) | 1,3/0,9 | 1,2/0,7 |
```

```
Terrier Tornado candidato: intensidade fixa (impede básicos e início de novas
skills), duração natural 0,5+2x/(1+x), x=(SKI_ef/55)^0,20; referência 1,5 s,
assíntota 2,5 s. Não causa dano. Controle segue prioridade de intensidade e
duração como desempate; proposta de pausar progresso do relógio de básicos e
retomar após fim sem reset extra. Interrupção de skill inimiga já em execução e
imunidades/anti-permalock em aberto. Takato candidato +10% frequência de básicos
```

```
da equipe (intervalo dividido por 1,10; não reduzir intervalo em 10%); Henry
candidato +10% duração de controles incapacitantes, sem afetar lentidão
classificada como debuff. Uma passiva fixa geral para cada, não vinculada a
nível ou parceiro.
```

```
**Auditoria analítica de Tamers (Davis):** alvo Free nível 1 DEF50 (mitigação
50%, afinidade 1), HP suficiente, sem ações inimigas, ambos vivos, sem
interrupções, ciclos repetidos, primeiro básico após intervalo, excedente
descartado para teste, c_b=1, execução serial. Adventure Gabumon primeiro:
B=215,5 e S=48,125 por 10,2 s; sem Tamer/Matt/Ken 25,8456 DPS, Tai 27,9583,
Davis 27,1379. Corrige escala absoluta antiga, sem alterar razão Tai/Davis.
Adventure 02: B=190 S=45, carga 7,2 s/ciclo 9,8 s; Ken B=162,5 S=45 carga 6
s/ciclo 8,6 s. DPS base/Matt 23,9796, Tai 25,9184, Davis 25,1786, Ken 24,1279.
Tamers candidato: carga 8 s (4 básicos Guilmon e 6 Terriermon, energia 104),
ciclo 10,5 s, B=290 S=30; Ken carga 7,2 s (3 básicos Guilmon +6 Terriermon,
E=105,6), ciclo 9,7 s, B=247,5 S=30. Takato carga 8/1,10 s, mesmos básicos,
ciclo 9,772727 s. DPS base/Matt/Henry 30,4762, Tai 33,2381, Davis 32,0, Ken
28,6082, Takato 32,7442. Farm bruto neutro Tamers =75,8333, Tai/Takato 83,4167,
Davis 79,625; Matt/Ken/Henry sem efeito no farm. Ken pode reduzir DPS ao
encurtar janela de básicos apesar de elevar frequência de skills; avaliar
utilidade de controle, sobrevivência, custo e TTK separadamente. Não é simulação
de batalha e não estabelece BIS global. Próximos alinhamentos D21–D24
(atributos, básicos, Fire Ball, Terrier Tornado), T19 (Takato/Henry). Assets
continuam pendentes.
```

```
### 12.27. Revisão 0.23 — Auditoria dos temporizadores e ajustes de Tamers
(histórico; decisões vigentes em 12.28)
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
| Tai | 27.9583 / 30.4340 | 25.9184 / 27.5334 | 33.2381 / 34.2812 |
| Matt | 25.8455 / 28.1183 | 23.9796 / 25.4679 | 30.4762 / 31.4375 |
| Davis | 27.1378 / 29.5242 | 25.1786 / 26.7413 | 32.0000 / 33.0094 |
| Ken | 25.8455 / 28.1183 | 24.1279 / 25.1937 | 28.6082 / 30.9920 |
| Takato | 27.6969 / 30.0925 | 25.6958 / 27.2568 | 32.7442 / 33.7378 |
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
```

```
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
### 12.28. Revisão 0.24 — C13, Tamers aprovados e Esperança e Luz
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
**Esperança e Luz — proposta inicial (não aprovada):** Patamon healer e Salamon
tanque de escudo. Referência Rookie, nível 1, tamanho 100%, orçamento 200.
Patamon Data, Salamon Vaccine, confirmados pelo Reference Book:
```

```
https://digimon.net/reference_en/detail.php?directory_name=patamon e
https://digimon.net/reference_en/detail.php?directory_name=plotmon. Patamon
possui Air Shot/Wing Slap e poder oculto; Salamon possui Puppy Howl paralisante
e natureza sagrada. As skills de cura/proteção abaixo são adaptações temáticas,
não técnicas oficiais com esses efeitos.
```

```
| Campo | Patamon | Salamon |
| --- | --- | --- |
| HP / ATK / SKI / DEF | 50 / 35 / 80 / 35 | 65 / 40 / 50 / 45 |
| Intervalo / energia | 1,4 s / 16 | 1,8 s / 12 |
| Básico | 100% ATK, primeiro inimigo vivo | 100% ATK, primeiro inimigo vivo |
| Skill candidata | Hidden Power | Sacred Protection |
| Efeito | Cura instantânea 60% SKI = 48 | Escudo 70% SKI = 35, 5 s fixos |
| Alvo | Aliado vivo de menor % HP, inclui executor | Primeiro aliado vivo,
inclui executor |
```

```
| Execução / aplicação | 1,3 / 0,9 s | 1,2 / 0,7 s |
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
| Sem Tamer | 28.1183 | 25.4679 | 29.9373 | 16.3237 |
| Tai | 30.4340 | 27.5334 | 32.9311 | 17.9561 |
| Matt | 28.1183 | 25.4679 | 29.9373 | 16.3237 |
| Davis | 29.5242 | 26.7413 | 31.4342 | 17.1399 |
| Ken | 28.1183 | 25.1937 | 29.3888 | 16.3237 |
| Takato | 30.0925 | 27.2568 | 32.3291 | 17.4185 |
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
### 12.29. Revisão 0.25 — Bosses intermitentes, Esperança e Luz aprovados e
candidato Impmon
```

```
**Nota de vigência 0.26:** D28–D32/T21 continuam vigentes. B1–B3 em 12.30
substituem as propostas de boss abaixo; Impmon solo/Ai/Mako e seus benchmarks
são históricos, sem aprovação de D33–D36/T22.
```

```
**Aprovações:** D28 ratifica Terrier Tornado t=2x/(1+x), x=(SKIef/55)^0,50,
```

```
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
```

```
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
```

```
| Mako | 28.1183 | 25.4679 | 29.9373 | 16.3237 | 18.1605 | 29.5387 |
```

```
### 12.30. Revisão 0.26 — B1–B3 e fechamento do elenco de prototipação
```

```
**Confirmado:** B1: bosses intermitentes usam combate avançado completo (energia
e skills, barra inicialmente vazia pela regra universal). B2: encontros
aleatórios em função do tempo de farm, não de abates. B3: derrota exclusivamente
por desistência ou todos os Digimon da equipe desmaiados; ambos retornam à área
inicial, onde se aplica recuperação integral já aprovada. Não há derrota
automática por timeout. Um aliado desmaiado não encerra a batalha se houver
outros vivos. Farm comum permanece sem energia/skills. Drops adicionais de itens
nos bosses confirmados. **Pendentes:** distribuição/frequência do aparecimento,
definição exata de relógio (tempo ativo e pausas), transição/participação,
retorno automático após vitória (proposta), HP e efeitos na transição, poções,
offline, tabelas de drops e stats dos bosses. Um eventual limite computacional
de simulação deve registrar censura/impasse, nunca derrota automática no jogo.
```

```
**Escopo de iniciais:** D33–D36 e T22 não aprovados; responsável descartou por
ora Impmon como inicial solo. Preservar ficha de Night of Fire e propostas
Ai/Mako exclusivamente como histórico/candidatos futuros, não como requisitos de
produção. Auxílio temporário por diferença entre tamanhos de grupos fica
suspenso por ora, pois todos os iniciais de trabalho têm dois integrantes;
possibilidade arquitetural de grupos de outros tamanhos não revogada. DoT
universal H9 e empilhamento já aprovado permanecem vigentes, mas não há
especialista DoT entre iniciais. Não inferir exclusão de Impmon do catálogo
futuro. Elenco ainda condicionado ao inventário de sprites.
```

```
| Grupo | Digimon | Tamers | Identidade |
```

```
| --- | --- | --- | --- |
```

```
| Adventure | Agumon / Gabumon | Tai / Matt | Bruiser + debuff DEF |
```

```
| Adventure 02 | V-mon / Wormmon | Davis / Ken | Versatilidade Free + lentidão |
| Tamers | Guilmon / Terriermon | Takato / Henry | Básicos, Berserk e
interrupção |
```

```
| Esperança e Luz | Patamon / Salamon | T.K. / Kari | Cura e escudo (provisório)
|
```

```
**Balanceamento:** 4 grupos × 8 Tamers = 32 combinações, mais 4 controles sem
Tamer. Não mudar números antes de comparar cenários bilaterais, incluindo ambos
os posicionamentos, afinidades, farm e bosses. Preservar benchmark unilateral de
0.25 (somente quatro duplas e oito Tamers + controle); código reexecutado em
0.26, valores reproduzidos. Medir DPS, TTK, vitórias, sobrevivência,
cura/absorção aproveitada, interrupções, frequência de skills, consumo de poções
e retorno por tempo total incluindo bosses. Não confundir ranking de DPS com BIS
universal. Testar Tai/Takato pela eficiência ofensiva, Davis por generalidade,
Ken por frequência, Matt por janelas de debuff e Henry/T.K./Kari por
sobrevivência. Priorizar verificar se Esperança e Luz compensa seu farm inferior
via bosses e/ou evolução; não presumir compensação. Próximo passo recomendado:
motor bilateral com cenários de farm, boss de pressão sustentada e boss de
skills interrompíveis, alvos variados; sem definir prematuramente stats/drops de
conteúdo real. Testar DoT em cenário isolado futuro, não como inicial aprovado.
```

```
### 12.31. Revisão 0.27 — Primeira bateria bilateral (experimental)
```

```
**Execução:** motor Python de eventos discretos
```

```
`Simulador_Bilateral_rev_0.27.py`; 2.592 batalhas isoladas (4 grupos × 9 Tamers
incluindo controle × 2 posições × 3 perfis × 3 dificuldades × 4 afinidades),
nenhuma censurada; 288 sessões de 30 min (72 combinações × 4 sementes
11/22/33/44), 144 h nominais, nenhuma censura prematura. Arquivos
`Balanceamento_Bilateral_0.27.csv`, `Resumo_Bilateral_0.27.csv`,
```

```
`Economia_Experimental_0.27.csv`. Testes de regressão unilateral em 20
combinações de referência: diferença máxima absoluta aproximada 0,0054 DPS
frente ao código 0.25 (janelas finitas distintas). Não alterar fichas ou
constantes universais.
```

```
**Fixtures de teste, não conteúdo aprovado:** nível 1, tamanho 100%, HP completo
nas batalhas isoladas. Farm HP 40/60/80, ATK 12/18/24, DEF 20/25/30, intervalo 2
s, sem energia/skills. Boss pressão HP400, ATK18/24/30, SKI20, DEF50, intervalo
1,8 s, energia20, dano 70% SKI, execução 1,2 s/aplicação 0,8 s. Boss explosivo
HP300, ATK15, SKI30/45/60, DEF45, intervalo2 s, energia30, dano 180% SKI,
execução1,6 s/aplicação1,2 s. Graus emparelhados, não combinações independentes
de todos os valores. Boss único sem Tamer, todas as afinidades. Limite
computacional 180 s = censura, nunca derrota automática. Não inclui PvP, DoT,
três aliados, evolução, variação de nível/tamanho nesta bateria, resistência a
controles, equipamento ou desistência voluntária.
```

```
**Convenções operacionais provisórias:** q acumula em tempo ativo à taxa 1/T,
modificado por Takato e lentidão. Pausa durante a sequência da própria equipe e
atordoamento; preservação ao retomar. Básico causa dano instantâneo quando q=1;
último 20% da preparação é proxy de interrupção, não animação real. Skills
canceladas antes da aplicação quando executor atordoado/derrotado; janela do
slot interrompido permanece reservada até seu fim; slots mortos ou atordoados no
instante de início são pulados. Efeitos já aplicados não revertidos. Desempate:
expiração antes de aplicação, skill do jogador antes da inimiga, fim de slots,
básicos simultâneos com alvo vivo selecionado no snapshot; sem redirecionar dano
excedente; morte simultânea da equipe implica derrota. Energia por básico
concluído, frações internas, excedente descartado. Tamer Tai após conversão
Berserk, DEF debuff multiplicativo sobre DEF após Berserk, Matt após curva; cura
por menor % HP (empates por slot), escudo primeiro vivo, Henry após
DEF/afinidade antes de escudo. Dano medido como HP efetivamente removido +
absorção, sem overkill. Estas escolhas não resolvem pendências de produção.
```

```
**Resultados sem Tamer, média das duas ordens:**
```

```
| Grupo | TTK farm (s) | Vitórias pressão/24 | Vitórias explosão/24 | Vitórias
total/48 |
| --- | ---: | ---: | ---: | ---: |
| Adventure | 2,333 | 9 | 24 | 33 |
| Adventure 02 | 2,200 | 6 | 24 | 30 |
| Tamers | 2,067 | 15 | 24 | 39 |
| Esperança e Luz | 2,733 | 20 | 22 | 42 |
```

```
Salamon na frente: 24/24 vitórias sem Tamer em bosses; Patamon 18/24. Terriermon
na frente 21/24, Guilmon 18/24. Adventure Gabumon 17/24, Agumon 16/24; V-mon e
Wormmon 15/24 cada. Sustentação ajuda contra pressão, explosão favorece eliminar
antes da skill. Não inferir taxa de vitória populacional de jogo a partir de
grade determinística.
```

```
**Monitoramento de Tamers — vitórias em bosses por dupla (48 cenários por
célula):**
```

```
| Tamer | Adventure | Adventure 02 | Tamers | Esperança e Luz |
| --- | ---: | ---: | ---: | ---: |
| Nenhum | 33 | 30 | 39 | 42 |
| Tai | 38 | 35 | 41 | 44 |
| Matt | 33 | 30 | 39 | 42 |
| Davis | 34 | 33 | 40 | 44 |
| Ken | 33 | 27 | 38 | 43 |
| Takato | 35 | 34 | 40 | 44 |
| Henry | 38 | 32 | 40 | 45 |
| T.K. | 33 | 30 | 39 | 42 |
| Kari | 33 | 30 | 39 | 44 |
```

```
Tai liderou DPS médio bilateral nas quatro duplas; 158/192 vitórias de boss,
Henry 155/192, Takato 153/192, Davis 151/192, Kari 146/192, Matt/T.K./controle
144/192, Ken 141/192. Ken aumentou interrupções de skills adversárias de 10 para
21 na grade Tamers, mas não se traduziu em melhor DPS/resultado geral. Matt e
T.K. requerem perfis favoráveis adicionais; saturação/overheal e limiares
```

```
discretos podem ocultar benefícios. Henry competitivo em sobrevivência. Não
declarar BIS universal ou aprovar ajuste com esta grade.
```

```
**Economia ilustrativa (não aprovada):** encontro exponencial em tempo ativo de
combate comum, média 90 s, verificado na fronteira de encontros; distribuição
uniforme dos graus/afinidades e dos dois tipos de bosses; HP persiste,
buffs/escudos/energia/timers reiniciam em cada luta; vitória retoma farm;
intervalo 1 s, poção automática de 25% HP máximo uma por aliado vivo com HP
<=50%, custo 0,25 unidade; sem reviver fora da área inicial; derrota retorna e
cura todos, custo temporal 15 s. Cada abate comum vale 1, boss vale 20
adicionais (sem drop comum nesse boss); recompensas fictícias em unidades
comuns, não moeda. Horizonte 30 min, sem recompensa por luta incompleta no fim.
Taxa por hora = 2 × (abates comuns + 20 vitórias boss − 0,25 poções). Quatro
sementes por ordem, resultados exploratórios e não estimativas precisas da
economia real.
```

```
| Tamer | Adventure | Adventure 02 | Tamers | Esperança e Luz |
| --- | ---: | ---: | ---: | ---: |
| Nenhum | 905,4 | 986,2 | 1026,0 | 952,5 |
| Tai | 967,1 | 972,4 | 1103,4 | 997,6 |
| Matt | 905,4 | 986,2 | 1026,0 | 952,5 |
| Davis | 919,6 | 984,8 | 1065,3 | 960,4 |
| Ken | 905,4 | 983,2 | 994,8 | 966,9 |
| Takato | 1058,4 | 1049,6 | 1289,1 | 1049,4 |
| Henry | 930,1 | 1040,1 | 1102,1 | 1041,7 |
| T.K. | 905,4 | 986,2 | 1026,0 | 955,9 |
| Kari | 905,4 | 986,2 | 1026,0 | 963,8 |
```

```
RPH líquido médio por dupla, ambas as posições e quatro sementes. Salamon frente
sem Tamer 1120,375/h versus Terriermon frente 1075/h. Reprecificando apenas
recompensa de boss, fronteira entre esses dois resultados: 13,95 unidades comuns
por vitória boss; não é recomendação de valor de drop. Takato liderou RPH nas
quatro médias de dupla, e foi a melhor combinação inicial de Tamers; atenção a
DPS/frequência simultâneos. Melhor ordem e Tamer canônico nas amostras:
Adventure Agumon/Tai 978,625; Adventure 02 V-mon/Davis 1003,75; Tamers
Terriermon/Takato 1299,625; Esperança e Luz Salamon/T.K. 1127,25. Há forte
disparidade residual; ainda não balanceado. Aumentar amostra e variar
recompensa/frequência/pressão, incluir múltiplos níveis/tamanhos, formação
tripla, PvP e economia após aprovação das convenções operacionais. Ajustes
específicos de passivas ficam para etapa de calibração comparativa; nenhuma
alteração aprovada nesta revisão.
```

```
### 12.32. Revisão 0.28 — C14–C15, B4–B5 e alvo de Terrier Tornado
```

```
**C14 aprovado:** básicos prontos no mesmo instante em lados opostos são válidos
mesmo se o executor for derrotado pelo impacto adversário simultâneo. Dentro de
uma mesma equipe, ações simultâneas contra o mesmo alvo são ordenadas; cada
básico atualiza seu alvo para o próximo inimigo vivo quando o anterior é
derrotado. Não aplicar overkill nem redirecionar excedente de um único golpe.
Critério candidato de implementação: maior frequência efetiva de ataque
(considera modificadores vigentes), depois menor slot em empate. Se não houver
mais alvo válido, demais ataques não são aplicados no protótipo; energia desses
casos ainda a formalizar. Morte mútua é possível; no teste PvE, derrota se toda
equipe do jogador desmaia, conforme B3; adjudicação PvP pendente. Prioridade
entre tipos de eventos exatamente simultâneos (skill, expiração, básico etc.)
continua hipótese do simulador.
```

```
**C15 aprovado:** ao interromper a skill em execução, cancelar o efeito ainda
não aplicado, mantendo reservada a janela temporal original daquele slot; a
próxima skill só inicia no instante originalmente previsto de término. Não
cancelar toda a fila de skills em razão de um stun em área: somente o executor
atualmente em animação é candidato à interrupção da skill. Efeitos já aplicados
não são revertidos (convenção operacional). D29 preserva progresso dos básicos.
Se um aliado ainda estiver atordoado quando chegar sua própria vez de executar,
```

```
comportamento exato continua pendente; protótipo pula o slot, não como decisão
de produção. Animação de básico permanece aproximada (impacto instantâneo q=1 e
proxy de interrupção), sem validação completa de cancelamento de animação.
```

```
**Terrier Tornado:** confirmado alvo único, sempre primeiro inimigo vivo (front
line). Não redireciona para executor de skill adversária que esteja atrás da
frente. Nenhuma alteração de coeficientes: curva 0–2 s, referência 1 s em SKI
55, K=55, p=0,50; execução 1,2 s e aplicação 0,7 s continuam parâmetros de
teste. Já implementado assim na 0.27.
```

```
**B4/B5 aprovados:** vitória em boss intermitente retorna automaticamente ao
farm anterior. Desmaiados permanecem indisponíveis nas batalhas subsequentes até
recuperação na área inicial ou recurso específico de ressurreição; não revivem
automaticamente por vitória ou poção comum. B3 permanece: desistência ou equipe
toda desmaiada retorna à área inicial. Existência/obtenção/custo do recurso de
ressurreição não definidos. Ambos os comportamentos já estavam no protótipo
econômico 0.27.
```

```
**Regressão 0.28:** `Simulador_Bilateral_rev_0.28.py` resolve básicos em lote de
executores prontos de ambos os lados, ordenados por frequência efetiva e slot
dentro da equipe, com reseleção de alvo a cada impacto. Testes automatizados de
morte mútua, prioridade do atacante rápido com redirecionamento ao segundo
inimigo e interrupção reservando a duração original do slot passaram. Reexecução
de 2.592 batalhas e 288 sessões econômicas nas mesmas condições/sementes:
nenhuma mudança de vitória/derrota/censura; nenhuma diferença de DPS ou tempo
acima de 1e-6; resultados econômicos idênticos. Há 69 linhas de batalha com
diferenças de representação numérica em campos existentes, sem mudança material
nos indicadores citados. Arquivos de referência
```

```
`Balanceamento_Bilateral_0.28.csv`, `Resumo_Bilateral_0.28.csv`,
```

```
`Economia_Experimental_0.28.csv`. A grade anterior contém um inimigo por
batalha; cenário de múltiplos inimigos validado pelo teste específico de C14,
não por uma bateria ampla. Ainda não foram testados stun em área de produção,
múltiplos níveis/tamanhos, economia definitiva ou PvP. Sem alterações numéricas
de fichas e passivas. Próxima etapa: calibração transversal, começando pelo
desempenho de Tai/Takato, Matt/Ken/T.K. e diferenças de farm/boss das duplas.
```

```
### 12.33. Calibração de Tamers — investigação v0.29 (histórico; decisões
vigentes em 12.34)
```

```
- Auditoria de `Economia_Experimental_0.28.csv`: médias igualmente ponderadas
das quatro duplas, duas ordens e quatro sementes; unidades por hora. Sem Tamer:
889,875 abates comuns, 10,125 bosses, 499,375 poções e RPH 967,53125. Tai:
907,4375 abates, 11,5 bosses, 509,25 poções, RPH 1010,125. Takato: 965,125
abates, 11,3125 bosses, 319,0625 poções, RPH 1111,609375. Ganho Takato vs
controle +144,078125/h: 75,25 abates, 23,75 recompensas de boss, 45,078125
economia de poções. C14 permite retaliação simultânea; antecipar um ataque fatal
evita retaliação. Takato ainda acelera energia. Todos os inimigos comuns
anteriores tinham intervalo 2s; análise de sensibilidade com 1,8/2/2,2s por tier
confirma vantagem, embora os valores dependam das fixtures.
- 14 variantes individuais (2.688 batalhas de boss, 448 sessões de farm), mais
128 sessões com intervalos variados. Mesmas quatro sementes e parâmetros, sem
combinação simultânea de mudanças. `Sensibilidade_Tamers_0.29.csv` e
`Sensibilidade_Intervalos_Farm_0.29.csv` detalham resultados. Scripts de
reprodução requerem o motor 0.28. Vitórias em 192 cenários de boss, RPH média de
quatro grupos. Baseline sem Tamer 144/192 e 967,53. Tai vigente 158 e 1010,13;
Davis 151 e 982,55; Henry 155 e 1028,48.
```

```
| Tamer | Variante | Vitórias/192 | RPH |
```

```
| --- | --- | ---: | ---: |
```

```
| Takato | vigente +10% frequência | 153 | 1111,61 |
| Takato | +5% | 147 | 1070,91 |
| Takato | +7% | 146 | 1078,22 |
| Matt | vigente +10% duração | 144 | 967,53 |
| Matt | +30% duração | 144 | 966,28 |
```

```
| Matt | +50% duração | 144 | 966,22 |
| Matt | +25% intensidade | 144 | 967,53 |
| Matt | +50% intensidade | 144 | 967,22 |
| Matt | +20% dano contra alvo sob debuff | 147 | 968,88 |
| Matt | +25% dano contra alvo sob debuff | 147 | 968,95 |
| Ken | vigente +10% energia | 141 | 962,59 |
| Ken | +20% energia | 140 | 960,17 |
| Ken | +30% energia | 144 | 956,48 |
| Ken | -20% tempo de execução de skills | 146 | 983,94 |
| T.K. | vigente +10% cura | 144 | 968,39 |
| T.K. | +25% cura de skills | 144 | 969,64 |
| T.K. | +25% cura de skills e poções | 144 | 1017,08 |
| Kari | vigente +10% absorção | 146 | 970,34 |
| Kari | +25% absorção | 146 | 975,50 |
```

```
Candidatos para discussão (não substituem passivas aprovadas): Takato +5%
frequência; Matt +20% dano contra alvo sob debuff de propriedade (sem bônus por
número de debuffs, exclui controle, sem extensão de duração; DoT a validar
quando introduzido); Ken -20% duração de execução e instante de aplicação de
skills (sem +energia, sem alterar duração dos efeitos; exige animação compatível
e avaliação PvP); T.K. +25% cura recebida de skills e poções (sem ultrapassar HP
máximo ou ressuscitar); Kari +25% absorção; Tai, Davis e Henry mantidos para
controle. Matt e Kari ainda com contribuição econômica modesta; não concluir
inviabilidade a partir de duplas isoladas. Takato +5% continua forte; testar
interação com outros parâmetros e níveis antes de consolidar. Nenhum valor
aprovado foi alterado. Limitações: mesmas fixtures, nível 1, tamanho 100, quatro
sementes, economia arbitrária, simulações sem PvP, efeitos de controle/tempo de
animação e futuros DoT ainda sujeitos a validação. RPH é média experimental, não
estimativa de economia de produção; sessões não mantêm encontros idênticos
quando o resultado da batalha muda.
```

```
### 12.34. Revisão 0.30 — Histórico de aprovações e sensibilidade de Takato
(substituída por 12.35 quando divergente)
```

```
**Passivas na revisão 0.30 (histórico):** vigência atual em 12.35. Continuam
fixas, únicas, gerais e exclusivas do Tamer ativo, sem escalonamento pelo nível
do Tamer.
```

```
| Tamer | Passiva vigente | Aprovação |
| --- | --- | --- |
```

```
| Tai | +10% ATK da equipe | T28, mantido provisoriamente |
| Matt | +20% dano contra alvo sob debuff de propriedade | T24; substitui +10%
duração. Não acumula por quantidade de debuffs; controle incapacitante sozinho
não qualifica. Testar DoT futuramente. |
```

```
| Davis | +5% dano geral | T28, mantido provisoriamente |
```

```
| Ken | -20% tempo de execução e instante de aplicação das skills | T25;
substitui +10% energia. Duração de efeitos inalterada; preservar tempo reservado
em interrupção conforme C15, usando execução efetiva. |
| Takato | +10% frequência de básicos, sem compensação de energia | T19 vigente
experimentalmente; T23 não decidido; +5% e compensação são variantes, não
aprovações |
```

```
| Henry | -10% dano recebido de básicos inimigos | T28, mantido provisoriamente
|
| T.K. | +20% recuperação de HP de skills e poções | T26; substitui +10% cura de
skills e rejeita magnitude candidata de 25%; cura limitada a HP faltante; não
ressuscita |
```

```
| Kari | +20% capacidade inicial de absorção dos escudos aplicados | T27;
substitui +10%, não 25%; empilhamento vigente inalterado |
```

```
T23: teste fatorial cruzou intervalo de ataque de TODOS os inimigos comuns (2,0
ou 1,8 s) com Takato +5/+10% e energia original ou compensada exatamente por
$E_{ef}=E_{base}/(1+b)$, preservando EPS médio durante básicos sem outros
modificadores. Intervalo de bosses permanece anterior; controle sem Tamer e Tai
nas duas condições. Não testar subtração literal de 5/10% de energia (daria
```

```
99,75%/99% EPS de referência). Energia fracionária é hipótese técnica. T23 segue
pendente. Mesmas fixtures, 4 sementes, duas ordens, nível 1/tamanho 100%, 30 min
por sessão; 1.152 batalhas distintas de boss (não repetir por intervalo comum) e
384 sessões. Todos os valores de RPH abaixo são unidades de recompensa
experimental/hora; boss 20, poção 0,25, encontro 90s médios de farm ativo.
```

```
| Variante | RPH 2,0 s | RPH 1,8 s | Vitórias boss /192 | DPS médio boss |
Sequências médias/batalha boss |
```

```
| --- | ---: | ---: | ---: | ---: | ---: |
```

```
| Sem Tamer | 967.53 | 878.14 | 144 | 23.3062 | 1.1615 |
```

```
| Tai +10% ATK | 1010.12 | 931.83 | 158 | 25.8440 | 1.0573 |
```

```
| Takato +5% | 1070.91 | 1028.45 | 147 | 24.1886 | 1.1823 |
```

```
| Takato +5% compensado | 1060.31 | 1011.00 | 141 | 24.4421 | 1.0208 |
```

```
| Takato +10% | 1111.61 | 1058.98 | 153 | 25.1751 | 1.1771 |
```

```
| Takato +10% compensado | 1115.09 | 1061.14 | 153 | 26.0293 | 1.0156 |
```

```
Compensar energia reduziu sequências médias por batalha de boss (5%:
1,1823→1,0208; 10%: 1,1771→1,0156), mas não eliminou vantagem econômica. Em 10%,
RPH aumentou ligeiramente na amostra e vitórias totais permaneceram 153, com
redistribuição por grupo. Em 5%, reduziu RPH e vitórias 147→141 (as seis
perdidas são Esperança e Luz, 44→38). Em 1,8s, V-mon e Salamon têm intervalo
natural igual ao inimigo; qualquer bônus positivo quebra essa simultaneidade
inicial. Guilmon/Agumon com +10% ainda atacam a cada 1,818s, mais tarde que
inimigo de 1,8s. No cenário 1,8s, Takato +5% sem compensação supera controle em
~17,12% e Tai em ~10,37%; +10% sem compensação supera controle em ~20,59%.
Resultados de sessão não isolam perfeitamente causalidade de cada componente;
trajetórias de encontros e mortes mudam, amostra pequena. Não inferir domínio
universal. Recomendação para debate: +5% sem compensação como ajuste menos
complexo, manter +10% vigente até T23 explícito; compensar energia não é
correção econômica confiável. Não fixar intervalo comum em 1,8s como regra de
produção.
```

```
**Validação adicional das passivas aprovadas:** mais 768 batalhas e 256 sessões,
mesmos dois intervalos comuns. Matt +20% condicional: 147 vitórias, RPH
968,875/878,421875; Ken -20% execução: 146 vitórias, RPH 983,9375/882,96875;
T.K. +20% skills/poções: 144 vitórias, RPH 1009,921875/925,0625; Kari +20%
escudos: 146 vitórias, RPH 976,5625/878,890625 (2,0/1,8s). Em Esperança e Luz
com 2,0s, T.K. 1029,875 e Kari 988,625; a poção de 25% HP de teste passa a 30%
com T.K.; cura Patamon 48→57,6, escudo Salamon 35→42. Não confundir resultados
com as variantes de 25% da 0.29.
```

```
Arquivos: `Simulador_Bilateral_rev_0.30.py` (passivas aprovadas e configuração
padrão Takato vigente), `Teste_Takato_rev_0.30.py`,
```

```
`Takato_Comparativo_0.30.csv`, `Takato_Bosses_0.30.csv`,
`Takato_Sessoes_0.30.csv`, `Teste_Passivas_Aprovadas_rev_0.30.py`,
`Passivas_Aprovadas_0.30.csv` e respectivos arquivos detalhados de
bosses/sessões. Testes de regressão do motor passaram. Mantidas limitações 0.28,
sem PvP, economia real, variação de nível/tamanho, DoT ou trio. Nenhuma
alteração de atributos/skills de Digimon. Próximo: fechar T23 e avaliar duplas
com passivas atualizadas.
```

```
### 12.35. Revisão 0.31 — Tamers fechados e calibração dos Rookie em
investigação
```

```
**Regras vigentes (decisão explícita do responsável):** T23 +5% frequência de
básicos sem compensação de energia; Tai +8% ATK em substituição aos +10%; T.K.
+20% cura exclusivamente por skills, sem alteração de poções. Passivas com
efeitos exclusivamente de combate (diretriz atual, restringe possibilidade
econômica direta de T6); consequências econômicas indiretas permitidas. Demais
passivas mantidas. Encerrar rodada de revisão de Tamers, sem novas propostas de
ajuste. Uma passiva fixa por Tamer ativo, sem escala de nível.
```

```
| Tamer | Passiva vigente |
```



<!-- Start of picture text -->
| --- | --- |<br><!-- End of picture text -->

```
| Tai | +8% ATK |
| Matt | +20% dano contra alvo com debuff de propriedade, sem acumular por
quantidade |
| Davis | +5% dano geral |
| Ken | -20% tempo de execução e deslocamento de aplicação de skills |
| Takato | +5% frequência de básicos, energia por ataque inalterada |
| Henry | -10% dano recebido de básicos |
| T.K. | +20% cura por skills; poções sem bônus |
| Kari | +20% capacidade inicial de absorção de escudos |
```

```
**Calibração dos Rookie — apenas candidatos, sem alterar fichas vigentes.**
Motor 0.31 aplica somente decisões de Tamers; script de investigação executa
variantes com cópias das fichas. Todos os oito Tamers + controle, duas ordens,
dois perfis de boss, três tiers, quatro afinidades, nível 1, tamanho 100%. 4.320
batalhas de boss, 1.440 sessões de 30 min (quatro sementes, dois intervalos de
inimigo comum 1,8/2,0 s); 0 batalhas de boss censuradas. Economia e parâmetros
de inimigos hipotéticos, mesmas convenções de 0.28–0.30. Resultados médios
igualmente ponderados; não representam probabilidades ou economia definitivas.
Candidatos: Guilmon intervalo 2,2 s; Terriermon 1,4 s; ambos; Guilmon ATK 75, HP
60, DEF 35, SKI 30; Wormmon HP 55, ATK 40, SKI 65, DEF 40; Patamon HP 50, ATK
40, SKI 75, DEF 35 e Salamon HP 65, ATK 45, SKI 45, DEF 45. Orçamento 200
preservado. K de habilidades não alterado ao redistribuir SKI; demais parâmetros
mantidos.
```

```
| Grupo | Variante | Vitórias /432 | DPS bilateral | RPH 1,8 s | RPH 2,0 s |
| --- | --- | ---: | ---: | ---: | ---: |
| Adventure | Base | 305 | 24.41 | 921.61 | 928.94 |
| Adventure 02 | Base | 283 | 23.64 | 919.20 | 996.99 |
| Adventure 02 | Wormmon defensivo | 289 | 23.61 | 936.69 | 1006.67 |
| Tamers | Base | 354 | 30.28 | 1072.35 | 1070.66 |
| Tamers | Guilmon 2,2s | 322 | 26.31 | 1025.06 | 1006.11 |
| Tamers | Terriermon 1,4s | 334 | 28.88 | 1048.33 | 1048.65 |
| Tamers | Ambos intervalos | 314 | 27.15 | 956.22 | 955.72 |
| Tamers | Guilmon ATK -10 | 350 | 27.34 | 1043.78 | 1043.16 |
| Esperança e Luz | Base | 391 | 17.23 | 724.90 | 985.17 |
| Esperança e Luz | Luz ATK +5 cada | 398 | 20.06 | 816.80 | 1052.52 |
```

```
**Recomendação candidata:** Guilmon 2,2 s com ATK 85 preservado e Terriermon
inalterado; Wormmon 55/40/65/40; Patamon 50/40/75/35 e Salamon 65/45/45/45. Não
implementar antes de aprovação. Adventure inalterado como referência. Esperança
e Luz melhora DPS sem perder vitórias nesta grade, mas permanece vulnerável a
sincronização de inimigos de 1,8 s; não inferir que cura/escudo menores são
sempre melhores. Revisar conteúdo, níveis, tamanho e evoluções posteriormente. A
amostra é determinística para bosses e pequena para farm; não há teste combinado
dos candidatos numa mesma campanha, PvP ou trios; não recalibrar Tamers por
estes resultados.
```

```
Arquivos: `Simulador_Bilateral_rev_0.31.py`, `Teste_Rookies_rev_0.31.py`,
`Rookies_Bosses_0.31.csv`, `Rookies_Farm_0.31.csv`, `Rookies_Resumo_0.31.csv`.
Regressão do motor passou.
```

```
### 12.36. Revisão 0.32 — D37/D40 e sensibilidade do expoente de compressão
```

```
D37 aprovado: Guilmon intervalo 2,2 s, ATK 85 e demais atributos inalterados.
D40 aprovado: Agumon, Gabumon, V-mon e Terriermon mantidos. D38/D39 não
aprovados: preservar por ora as fichas originais de Wormmon (50/40/75/35),
Patamon (50/35/80/35) e Salamon (65/40/50/45). A preocupação do responsável é
preservar identidade de especialização e tornar SKI relevante, antes de
redistribuir atributos. Passivas dos Tamers fechadas conforme 12.35. O
responsável pediu comparar p universal 0,20 e 0,50, inclusive bosses reforçados.
Não é aprovação definitiva de p=0,50.
```

```
Experimento: motor 0.32 corrige HP inicial, recuperação e poções do módulo
econômico para HP máximo escalado por nível/tamanho (em 0.31 nível 1/100% não
```

```
era afetado). Fichas originais e Guilmon 2,2 s em todos os braços. Curvas de
duração conservam K, mínimo, máximo, intensidade fixa e referência; somente p
varia. A=0,20 universal hipotético; B=vigente (Gabumon/Wormmon 0,20;
Guilmon/Terriermon 0,50); C=0,50 universal candidato. Skills lineares (Agumon/V-
mon/Patamon/Salamon) inalteradas. Seis pares nível/tamanho: 1/80, 1/100, 1/180,
100/100, 1.000/100, 100.000/100. Inimigos do mesmo nível, tamanho 100%,
atributos crescem por G(N), mitigação universal; multiplicadores de boss 1, 1,5
e 2 nos quatro atributos HP/ATK/SKI/DEF, intervalos/energia/skills fixos. 4
grupos, 9 opções de Tamer, 2 ordens, 2 perfis de boss, 3 tiers e 4 afinidades,
432 cenários por grupo/nível-tamanho/força/política. 93.312 batalhas de boss,
zero censuras (limite técnico 600s); 10.368 lutas comuns (B/C, intervalo 2s, sem
skills), idênticas nos 5.184 pares. 1.728 sessões econômicas de 15 min (B/C,
níveis 1/100/1000, tamanho 100, bosses x1/x2, duas sementes por configuração,
intervalo 2s); economia hipotética anterior, sem censuras internas. Não são
taxas probabilísticas de produção.
```

```
| Política | Vitórias /31.104 | Boss x1 /10.368 | Boss x1,5 /10.368 | Boss x2
/10.368 |
```

```
|---|---:|---:|---:|---:|
| 0,20 universal | 11.525 | 7.740 | 2.667 | 1.118 |
| Vigente | 11.570 | 7.762 | 2.689 | 1.119 |
| 0,50 universal | 11.571 | 7.763 | 2.689 | 1.119 |
```

```
C vs B: 1 resultado alterado (Adventure 02, nível 100.000, tamanho 100, V-mon
frente, Ken, boss pressão tier 1 Free x1: derrota→vitória); 2.323 tempos de
batalha mudam, 61 casos com dano recebido diferente, 7 de 864 pares de sessões
com RPH diferente. A vs B: 47 resultados mudam (45 vitórias líquidas perdidas,
todas de Tamers). No nível 1/100, p não muda nenhum resultado pois SKI=K. No
nível 1/180, todos vencem x1; x2, C: Adventure 128/432, Adventure 02 43/432,
Tamers 187/432, Esperança e Luz 416/432. No nível 1/100 x2 apenas Luz vence
17/432, revelando dificuldade excessiva da duplicação para os demais. Nível
100.000/100 x2 apenas Luz 219/432. Não inferir que todos os bosses devem ter
esses valores.
```

```
Sensibilidade matemática: derivada em relação a ln(SKI) = (máx-mín) p x/(1+x)^2,
máximo local em SKI=K igual a amplitude*p/4. Em Sticky Net, SKI 75→60 (−20%):
duração 4→3,9554 s com p=.2 e 4→3,8885 s com p=.5. A diferença aumenta 2,5x
localmente mas ainda é só 0,1115 s (~2,79%); lentidão 20% dá 0,0223 s de atraso
de preparação equivalente nesse delta se continuamente elegível. Tamanho 80→180
no nível 1: 3,9554→4,1174 s versus 3,8885→4,2918 s. Nível 100/100: 4,3247→4,7760
s; nível 1.000/100: 4,8545→5,6297; 100.000/100: 5,6290→5,9867. p=.5 aproxima
teto mais cedo. Conclusão de investigação: padronização .5 é candidata razoável,
não é solução suficiente para relevância marginal de SKI em efeitos de duração
curta; considerar depois K, amplitude, duração/intensidade de Sticky Net. Não
alterar regra de intensidade horizontal de redução de DEF, nem habilidades
lineares. Nenhum novo ajuste de atributos ou expoente efetivado além de D37/D40.
```

```
Arquivos: `Simulador_Bilateral_rev_0.32.py` (p vigente por padrão),
`Teste_Expoente_rev_0.32.py`, `Expoente_Bosses_0.32.csv`,
`Expoente_Farm_0.32.csv`, `Expoente_Resumo_0.32.csv`,
`Expoente_Economia_0.32.csv`, `Expoente_Economia_Resumo_0.32.csv`.
```

```
### 12.37. Revisão 0.33 — Relevância marginal de SKI: três alternativas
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
```

```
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
```

```
atrasados/cancelados, dano adicional/evitado, TTK, taxa de vitória, RPH, por
nível e tamanho; testar bosses e PvP, incluindo limiares de duração e
resistência excessiva. Não houve nova simulação bilateral nesta revisão.
Priorizar C em conjunto com A como candidato estrutural se for aceitável revisar
a restrição anterior; B é candidato específico de Wormmon.
```

```
### 12.38. Revisão 0.34 — Proposta única de escalonamento linear normalizado com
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
```

```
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
`Teste_SKI_Multialvo_rev_0.34.py`, `Teste_SKI_Economia_rev_0.34.py`,
`SKI_Bosses_Resumo_0.34.csv`, `SKI_Multialvo_Resumo_0.34.csv`,
`SKI_Economia_0.34.csv`.
```

```
### 12.39. Revisão 0.35 — Aprovação do ELN e comparação histórica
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
```

```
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
### 12.40. Revisão 0.36 — Calibração individual das skills com ELN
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
| Gabumon DEF fixa -30% | 426 | 421 | 442 | 895,88 |
| Gabumon duração ref 5 s | 423 | 420 | 443 | 895,88 |
| Wormmon atual | 392 | 392 | 424 | 1011,00 |
| Wormmon intensidade ref 20% | 392 | 391 | 423 | 1011,00 |
| Wormmon intensidade ref 30% | 401 | 394 | 428 | 1027,12 |
| Wormmon intensidade ref 35% | 401 | 401 | 431 | 1027,12 |
| Wormmon intensidade ref 40% | 403 | 401 | 434 | 1027,12 |
| Guilmon atual | 478 | 477 | 484 | 1064,06 |
| Guilmon duração ref 7 s | 479 | 478 | 487 | 1064,06 |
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
```

```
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
### 12.41. Revisão 0.37 — Rookie aprovados e candidatos Champion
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
evolução, animação ou sprite confirmada.
```

```
| Rookie → Champion | Afinidade | HP/ATK/SKI/DEF | Intervalo/energia | Skill |
Efeito | Scaling / K0 | Execução/aplicação |
```

```
|---|---|---|---|---|---|---|---|
```

```
| Agumon → Greymon | Vaccine | 100/95/55/50 | 2.1 s / 10 | Mega Flame | Dano em
área, 180% SKI por inimigo vivo | Linear / — | 1.7 / 1.1 s |
```

```
| Gabumon → Garurumon | Vaccine | 85/70/100/45 | 1.4 s / 15 | Fox Fire | DEF
-25% fixa, todos os inimigos vivos, duração ref. 4,5 s, teto 9 s | ELN duração /
100 | 1.3 / 0.8 s |
```

```
| V-mon → ExVeemon | Free | 85/85/75/55 | 1.8 s / 12 | Vee Laser | Dano 220%
SKI, primeiro inimigo vivo | Linear / — | 1.5 / 1 s |
```

```
| Wormmon → Stingmon | Free | 75/65/110/50 | 1.4 s / 14 | Spiking Strike | ATK
-30% ref., primeiro inimigo vivo, 5 s fixos, teto 60% | ELN intensidade / 110 |
1.2 / 0.7 s |
```

```
| Guilmon → Growlmon | Virus | 85/125/45/45 | 2.3 s / 8 | Crimson Roar | ATK
próprio +20% ref., 6 s fixos, teto +40%; sem conversão DEF | ELN intensidade /
45 | 1.4 / 0.9 s |
```

```
| Terriermon → Gargomon | Vaccine | 80/60/85/75 | 1.2 s / 12 | Dumdum Uppercut |
```

```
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
### 12.42. Revisão 0.38 — Ordens independentes, Growlmon e Luz híbrida
```

```
**Vigente — C16 (correção do responsável):** formação de campo e ordem de
execução de skills são duas permutações independentes dos mesmos Digimon;
primeira posição de campo define front line, não a primeira skill. Vale para
todos os estágios e ambos os lados. Energia compartilhada, suspensão de básicos,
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
```

```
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
### 12.43. Revisão 0.39 — Champions aprovados, H14 e Ultimate candidatos
(histórico; Ultimate substituídos por 12.44)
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
133.9286. Não representa TTK, sobrevivência nem retorno econômico. Nenhuma
batalha Ultimate executada; motor ainda precisa suportar as combinações de
efeitos candidatas, e assets e DNA pendentes. Próximo passo: ratificar fichas,
definir DNA, implementar candidatos e validar equipes de três, mistas e
diferentes níveis/tamanhos.
```

```
### 12.44. Revisão 0.40 — Ultimate consolidados e Jogress inicial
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
```

```
de skill por forma, efeitos múltiplos permitidos a partir de Champion (H14).
Tempos de execução e aplicação em segundos.
```

```
| Forma / origem | Afinidade | HP/ATK/SKI/DEF | Intervalo / energia | Skill |
Efeitos | Escalonamento / K0 | Execução / aplicação |
```

```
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
```

```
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
```

```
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
### 12.45. Revisão 0.41 — Experiência, três progressões e marcos de evolução
(vigente salvo correções de 12.46)
```

```
**Autoridade:** decisões explícitas do responsável após a 0.40. Esta seção
prevalece sobre referências históricas de XP indefinida, divisão de XP, nível de
conta apenas candidato e limiares de evolução ainda não determinados. Nenhuma
mudança nas fichas de combate, Tamers/passivas, atributos naturais, ELN ou
escopo confirmado de formas jogáveis.
```

```
#### Experiência — aprovações
```

```
| ID | Regra vigente / situação |
```

```
| --- | --- |
```

```
| XP1 | Fontes de XP no MVP: farm convencional e Hunt (bosses intermitentes do
farm). Outras fontes não aprovadas; PvP sem XP no MVP. |
| XP2 | Distribuição igualitária originalmente por divisão do montante fixo;
substituída por XP9. Não implementar divisão pelo número de integrantes. |
| XP3 | Nível ilimitado, level up automático. |
```

```
| XP4 | Curva universal quadrática: XP base 1.000, constante 10, expoente 2. A
XP necessária do nível N ao N+1 é 1.000 × (1+(N−1)/10)² = 10(N+9)². |
```

```
| XP8 | Meta média solo, sem bônus/modificadores, no mapa mais apropriado e
otimizado: três níveis por hora (20 minutos por nível). Referência de calibragem
do loop farm/Hunt; não garantia para todas as contas, níveis, mapas ou
composições. |
```

```
| XP9 | XP base integral para cada Digimon elegível, independentemente de nível,
tamanho, estágio ou contribuição ofensiva. A equipe gera n vezes a XP base para
n integrantes elegíveis; sem penalidade por divisão. |
```

```
| XP10 | Recompensas de XP determinadas pelo inimigo/conteúdo; não escalonadas
dinamicamente pelo nível do jogador. Valores e curva de recompensas em aberto. |
```

```
A experiência deve incentivar equipe completa e desenvolvimento coletivo,
evitando que a divisão de XP favoreça o treinamento solo com efeito de bola de
neve. XP integral garante igualdade por recompensa, não igualdade de XP/h em
qualquer composição: TTK, sobrevivência, deslocamentos, transições e frequência
de Hunts influenciam o ritmo. Não confundir custo por nível com XP acumulada ou
XP/h. A forma quadrática foi escolhida para progressão ilimitada e menor
inflação numérica que a referência externa; propostas anteriores 100/50/2,
1.000/10/5 e 1.000/10/2,35 não são vigentes. Coeficientes aprovados são
ajustáveis futuramente se necessário, não autorização para ajuste automático.
```

```
**Três progressões distintas (novo alinhamento confirmado):**
```

```
| Progressão | Entidade | Regra confirmada |
```

```
| --- | --- | --- |
| Conta | Uma por conta | Nível total da conta, separado dos outros dois tipos.
|
```

```
| Tamer | Cada Tamer individual | Somente o equipado/ativo ganha XP (T8); fontes
farm e Hunt (T12); trilha individual de recompensas, passiva não escala com
nível. |
```

```
| Digimon | Cada instância individual | XP integral para integrantes elegíveis;
nível e progressão próprios; iniciais começam no nível 5. |
```

```
**Registro histórico de interpretação, substituído pela correção de XP acumulada
em 12.46:** As três devem seguir a mesma régua de progressão (curva universal
XP4). Intuito do responsável: nível total da conta aproximadamente igual à soma
dos níveis dos Tamers da conta, aproximadamente igual à soma dos níveis dos
Digimons da conta; discrepâncias de níveis iniciais (especialmente os starters
nível 5) são aceitáveis. É uma meta conceitual de equivalência, não igualdade
rígida nem fórmula já implementável. Não confundir soma de níveis com soma de
XP: a curva é não linear; XP acumulada agregada e convertida uma única vez não
gera a soma dos níveis individuais. Com XP integral por integrante, creditar uma
recompensa base única à conta e ao Tamer também não acompanha automaticamente o
conjunto dos Digimons. Precisamos decidir como creditar XP/níveis à conta e ao
Tamer ativo de modo compatível com XP9 e a meta, sem mudar nenhuma das
aprovações atuais. Não presumir que XP da conta/Tamer consuma ou divida XP dos
Digimons. Níveis iniciais da conta e dos Tamers, contabilização de personagens
recém-obtidos, retirados ou fundidos e base de comparação das somas em aberto.
```

```
Ver Fórmulas Universais 3.29 para diagnóstico matemático.
```

```
#### Evolução — marcos e requisitos
```

```
| Estágio | Nível mínimo | Situação | Tempo equivalente a partir do inicial
nível 5, a 3 níveis/h |
```

```
| --- | ---: | --- | --- |
```

```
| Rookie | 1 | Confirmado; iniciais da conta no nível 5 | Já disponível |
| Champion | 20 | Aprovado para MVP | 5 h |
```

```
| Ultimate | 75 | Aprovado para MVP | 23 h 20 min |
```

```
| Mega | 200 | Referência futura provisória; fora do MVP | 65 h |
```

```
Os tempos são projeções idealizadas de progressão de nível solo, não previsão do
tempo de acesso à forma. Entre Champion e Ultimate: 55 níveis (18 h 20 min);
entre Ultimate e Mega: 125 níveis (41 h 40 min). Materiais, condições
específicas, ritmo coletivo, eventos e dificuldade podem mudar o tempo real. A
origem, quantidade e consumo dos materiais não foram aprovados. O nível mínimo
não substitui requisitos Jogress específicos, pendentes.
```

```
- E8: evolução exige sempre nível e material. E9: material evolutivo baseado em
chips; chips inicialmente genéricos como direção provável, com suporte a chips
específicos do elemento do Digimon. Não definir taxonomia elemental nem
confundir automaticamente com afinidade Vaccine/Virus/Data/Free.
- E10: outros materiais e condições não materiais podem ser requisitos
adicionais por linha (ex.: derrotar X bosses para habilitar uma linha). Suportar
condições na arquitetura, sem presumir inclusão efetiva no MVP. Exemplo não
define quantidade, tipo de boss ou critério de participação.
```

```
- E11: níveis mínimos atualizados conforme a tabela. Substitui a proposta
anterior 1/25/75/150. A conta começa com os Rookie iniciais no nível 5; não
assumir que todos os ovos e aquisições posteriores eclodam no nível 5.
```

```
**Intenção das fases (qualitativa, não gates adicionais):** Rookie → Champion
corresponde à conclusão do tutorial; Champion → Ultimate introduz team building
e decisões de desenvolvimento de conta; Ultimate → Mega representa entrada no
mid game. Endgame sugerido para níveis mais altos (exemplos 300, 400, 500) e
acesso a Jogress/BM que excedam Mega, quando a otimização se torna central. Não
são limites rígidos, novas formas prometidas ou escopo aprovado de Mega/BM.
Paildramon continua única Jogress prevista inicialmente; não confundir com a
ideia de Jogress pós-Mega.
```

```
#### Trilhas e coleção — histórico da 0.41 (trilhas aprovadas em 12.50; coleção
pós-MVP)
```

```
- Trilha de recompensa por nível da conta: direção futura qualitativa,
conteúdo/marcos/quantidades pendentes.
```

```
- Trilha por nível de cada Tamer: preserva a regra T13 de marcos individuais e
resgate único por Tamer/conta/marco. Conteúdo futuro, sem nível de marco
aprovado.
```

```
- Coleção: recompensar conjuntos temáticos de Digimons, como o elenco de
Adventure (Agumon, Gabumon, Gatomon e demais). Ideia futura; critérios de
posse/registro, evoluções, conjuntos, repetição, recompensas e implementação não
definidos.
```

```
**Pendências históricas desta revisão (ver 12.46 para resolução parcial):** XP5
excedentes de level up/precisão (recomendação anterior, operacionalização
pendente); XP7 elegibilidade de derrotados em combate vencido; crédito XP
conta/Tamer e equivalência das três progressões; inicialização dos níveis/XP que
não sejam os starters; recompensas por inimigo/Hunt e calibração da meta solo;
aquisição de ovos, chips, aprimoramento, desbloqueio de slots/áreas; detalhes de
Jogress conforme 12.44. Não assumir multiplicadores de XP, bônus de eventos,
regras de catch-up ou valores de materiais. Manter esta revisão 0.41 como base
de trabalho para as próximas edições, conforme solicitado. Nenhuma simulação de
progressão ou implementação de XP foi realizada nesta revisão.
```

```
### 12.46. Revisão 0.42 — Aquisição, ovos, aprimoramento e correção de XP
(vigente)
```

```
**Autoridade:** decisões do responsável posteriores à 0.41; aprovação final da
tabela regular de aprimoramento (35/45/20 no +10) e cálculos. Em divergências,
esta seção prevalece. Os IDs O1–O7 desta rodada referem-se à aquisição de ovos;
não renumeram os IDs O1–O3 históricos de orçamento/qualidade. Para desambiguação
usar `AQ-O1` a `AQ-O7` como aliases documentais.
```

# `#### XP acumulada e crédito` 

```
O responsável corrigiu a interpretação da 0.41: a equivalência pretendida é
entre XP **acumulada**, não níveis. XP da conta ≈ soma das XP acumuladas dos
Tamers ≈ soma das XP acumuladas dos Digimons da conta. Mesma curva XP4, passivas
e XP integral por Digimon (XP9) preservadas. Regra operacional apresentada e
aceita nesta rodada: para recompensa base x e n Digimons elegíveis, cada um
recebe x; creditar n*x à conta e n*x ao Tamer ativo, sem retirar XP dos
Digimons. Ex.: três elegíveis, recompensa 100 => 100 para cada Digimon, 300 para
conta e 300 para Tamer ativo. Não igualar níveis nem aplicar divisor. A
equivalência é objetivo agregado; níveis iniciais, XP inicial dos starters,
retirada de personagens, Jogress, elegibilidade de derrotados (XP7), ausência de
Tamer ativo se possível, excedentes e precisão ainda exigem regras. Não
confundir XP acumulada vitalícia com XP parcial no nível. Recompensas por
conteúdo e meta solo 3 níveis/h permanecem.
```

# `#### Aquisição e fontes — MVP` 

```
- Três mapas convencionais de farm como única fonte inicial de DNA de espécie
para aquisição de ovos. Digimons selvagens concedem DNA/data da própria espécie;
quantidades, probabilidade e tabela de inimigos pendentes. Não assumir que ovos
são drops diretos. O quarto mapa é dedicado a recursos evolutivos: chips e
proteção de ovos; funcionamento, acesso e drops específicos pendentes.
```

```
- AQ-O1: conversão explícita de 100 DNA da espécie por um ovo dessa espécie,
sorteando grade uma vez na conversão; acrescido de 1.000 Bits conforme ECO11
(12.47). AQ-O2: alternativa de conversão 1 DNA = 1 energia da família do ovo.
Ex.: DNA de Agumon pode ser convertido em ovo de Agumon ou Dragon Energy.
Recurso consumido na conversão; não receber os dois resultados pelo mesmo DNA.
Espécie, família de ovo/energia e afinidade de combate são campos distintos.
Catálogo de famílias e mapeamento por espécie a definir.
```

```
- AQ-O3: distribuição convencional universal D 49%, C 30%, B 15%, A 5%, S 1%;
soma 100%. SS/SSS não disponíveis no MVP. As faixas Q15 permanecem, inclusive as
futuras. Não há garantia/pity aprovada; cálculos de raridade pressupõem sorteios
independentes.
```

```
- Todas as três posições de equipe vêm desbloqueadas desde o início; preencher
posições vagas requer adquirir/chocar Digimon. Formação e ordem de skills
independentes (C16).
```

```
- AQ-O6: eclosão em qualquer aprimoramento +0 a +10, gratuita; a eclosão
imediata aprovada nesta rodada foi substituída pela incubação de 12.51 (INV10–
INV12); tamanho permanente após eclosão, preservado na evolução ordinária.
Sorteio uniforme na faixa vigente; precisão pendente. Novos ovos geram Rookie;
nível de eclosão não inicial a confirmar, mínimo Rookie 1.
```

```
- AQ-O7: starters predeterminados nível 5, tamanho 100%, maior grade compatível
= C (faixa 92–122). Sem sorteio inicial. Não inferir upgrade inicial a partir do
tamanho predeterminado; registro técnico do starter pendente.
```

```
| Grade | Chance de conversão MVP | Faixa +0 | Faixa +5 | Tamanho +10 |
```

- `| --- | ---: | --- | --- | ---: |` 

```
| D | 49% | 80–110 | 95–110 | 110 |
| C | 30% | 92–122 | 107–122 | 122 |
| B | 15% | 105–135 | 120–135 | 135 |
| A | 5% | 118–148 | 133–148 | 148 |
| S | 1% | 130–160 | 145–160 | 160 |
| SS | 0% (futuro) | 150–170 | 160–170 | 170 |
| SSS | 0% (futuro) | 170–180 | 175–180 | 180 |
```

# `#### AQ-O4 — Tabela de aprimoramento aprovada` 

```
| Destino | Energia/tentativa | Sucesso | Falha | Quebra |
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
Custos inteiros por tentativa, não cumulativos; substituem a hipótese geométrica
8×1,5^u. +1 a +5 seguros contra quebra (não contra falha simples). A cada avanço
do destino, 5 pontos percentuais de sucesso viram falha; a partir de +6, 4 pp
adicionais por etapa viram quebra. A progressão regular chega a 35/45/20, não
30/50/20. Energia da família correspondente consumida em toda tentativa.
Probabilidades mutuamente exclusivas, sem distinção de grade D–S. Sucesso +1;
falha simples mantém; quebra destrói sem proteção, ou reduz aprimoramento atual
em 1 com proteção. AQ-O5: proteção disponível no quarto mapa; não exigir
pagamento real para obtê-la. Seleção prévia e consumo apenas quando impede
quebra são propostas anteriores, não aprovadas como regra operacional;
frequência e custo a calibrar.
```

# `#### Indicadores analíticos sem proteção` 

- `| Destino | Custo mínimo | Sobrevivência | Custo médio condicionado ao sucesso | Custo médio incluindo reposições |` 

```
| --- | ---: | ---: | ---: | ---: | ---: |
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
Hipóteses: tentativas independentes; insistir até o destino ou quebra; ao
quebrar, iniciar novo ovo equivalente +0 para a coluna de reposições; custos de
aquisição em DNA, proteção e tempo de farm não incluídos. Em +10: 31,905094% de
sobrevivência, 3,1343 ovos em média, custo mínimo 1.155, custo condicionado ao
sucesso 1.799,31 e custo total esperado incluindo energia gasta nos ovos
quebrados 4.182,40. Não é garantia nem simulação de economia. +5: custo médio
181,88 e 100% de sobrevivência. Ex. S: tamanho médio 145 (+0), 152,5 (+5), 160
(+10). Fórmulas exatas em 3.30 da compilação.
```

# `#### Futuro e exclusões do MVP` 

```
- Ovos SS/SSS: farm específico ou obtenção excepcional extremamente rara;
exemplo verbal 0,000005 para SSS não aprovado como taxa, unidade/base de
probabilidade não definida. Não incluir na conversão normal D–S nem implementar
ainda.
```

```
- Digimon Alpha (nome provisório): ovos especiais com modificador permanente de
atributos, exemplos +20% em todos ou +30% no atributo principal; sem coeficiente
aprovado, sem implementação MVP; interação com tamanho, grade, evolução e
Jogress pendente. Não reintroduzir raridade geral de personagens.
```

# `#### Próxima frente e pendências` 

```
Desenhar quatro mapas, três convencionais de DNA e quarto de recursos
evolutivos; definir acesso, distribuição de espécies, inimigos, dificuldade, XP
e DNA por abate, frequência e recompensas de Hunts, chips/proteções e poções.
Calibrar tempo de aquisição/aprimoramento e ritmo de XP conjuntamente; sem
constantes novas de PvE aprovadas nesta revisão. Persistem XP7, XP
inicial/excedentes, detalhes Jogress, precisão de tamanho, consumo da proteção e
validação transversal. Nenhum motor de combate ou simulador alterado nesta
revisão.
```

```
### 12.47. Revisão 0.42 — Complemento de economia e recursos (ECO1–ECO17
aprovados)
```

```
**Autoridade:** alinhamentos econômicos aprovados pelo responsável em
02/12/2026, inclusive ECO13.1 e ECO15. A numeração 0.42 permanece por
solicitação expressa. Esta seção prevalece sobre propostas e fixtures econômicas
anteriores, inclusive AQ-O1 quanto ao custo em Bits. A vertical de mapas/PvE e a
de arte são paralelas; não se definem suas tabelas de conteúdo aqui.
```

```
| ID | Regra vigente / referência de balanceamento |
| --- | --- |
| ECO1 | Bits é a moeda convencional. |
| ECO2 | Fontes de Bits: farm e Hunt. |
| ECO3 | Consumo de Bits no MVP: compra de poções e conversão de DNA em ovos.
Não incluir outros consumíveis de loja neste escopo inicial. |
```

```
| ECO4 | Poções de cura absoluta e uma poção percentual final de 50% do HP
máximo. |
```

```
| ECO5 | Comércio entre jogadores fora do MVP. |
```

```
| ECO6 | Moeda premium e Cash Shop fora do MVP. |
```

```
| ECO7 | Cinco categorias de poções conforme tabela abaixo. |
```

```
| ECO8 | Preços de 30/75/180/375/600 Bits, parâmetros iniciais aprovados,
revisáveis após validação integrada. |
```

```
| ECO9 | Auto Potion com configuração global da party: limiar percentual de HP
restante ajustável por slider. Poção selecionada para a equipe, aplicada a cada
aliado vivo abaixo do limiar. |
```

```
| ECO10 | Consumo de poções exclusivamente entre combates, nunca durante farm ou
Hunt em curso. Uma poção por aliado vivo elegível por intervalo; sem
ressurreição por poção. Sem estoque não há consumo; não interromper
automaticamente o farm por essa razão. |
```

```
| ECO11 | Converter 100 DNA de uma espécie em um ovo dessa espécie custa também
1.000 Bits, independentemente do grade sorteado. |
```

```
| ECO12 | Converter DNA em energia da família (1:1) sem custo em Bits. Eclosão
gratuita, aprimoramento com energia e, quando aplicável, proteção. |
```

```
| ECO13 / ECO13.1 | Metas brutas de farm comum: 3.000/9.000/24.000 Bits/h,
respectivamente Rookie nível 5, Champion nível 20 e Ultimate nível 75. Solo,
tamanho 100%, sem modificadores, conteúdo apropriado e otimizado para cada
referência, não necessariamente mesmo mapa. Hunts adicionais separadas. |
| ECO14 | Bits e DNA creditados à conta uma vez por inimigo abatido, sem
multiplicação pelo número de Digimons da equipe; equipe ganha eficiência por
abates. Não altera crédito integral de XP por Digimon. |
```

```
| ECO15 | Meta de custo operacional de poções de 10–25% da receita bruta em farm
apropriado, principalmente early game. Não é regra de cobrança, limite, imposto,
nem obrigação. Equipes eficientes podem gastar menos, conteúdo difícil mais;
custos tendem a ficar triviais em níveis altos. Sem indexação automática de
preço por nível. |
```

```
| ECO16 | Meta original de aquisição do terceiro Digimon: 30–60 min sem
bônus/eventos, incluindo DNA e Bits necessários; revisada em 12.51 (INV15) para
aquisição do primeiro ovo, sem incluir incubação. |
```

```
| ECO17 | Metas iniciais de obtenção de chips para uma evolução: Champion 30–60
min; Ultimate 2–4 h. Referências, não garantia; quantidades e metas de
produtividade em 12.48; taxas por abate pendentes. |
```

```
| Poção (nome de trabalho) | Cura bruta | Preço (Bits/unidade) |
```

```
| --- | ---: | ---: |
| Small HP Potion | 50 HP | 30 |
| Medium HP Potion | 150 HP | 75 |
| Large HP Potion | 400 HP | 180 |
| Superior HP Potion | 1.000 HP | 375 |
```

```
| Ultimate HP Potion | 50% do HP máximo | 600 |
```

```
Cura efetiva limitada ao HP faltante do aliado vivo; T.K. não modifica poções
(T26 vigente). Limite estrito abaixo do limiar, não igual. Limiar padrão, faixa
e precisão do slider, arredondamento da cura fracionária, prioridade quando
estoque insuficiente e compra/gestão de estoque a detalhar. As taxas de Bits são
âncoras de calibração por conteúdo, não função automática do nível do jogador.
Preços de poções e ovos não escalam com nível/grade. Não introduzir custo
monetário de evolução, outros consumíveis ou compra de chips/proteções sem nova
aprovação.
```

```
**Exclusões:** proteções e chips seguem obtíveis no quarto mapa, não dependem de
dinheiro real. Comércio futuro poderá ser discutido, mas não há mercado entre
jogadores no MVP.
```

```
**Complemento posterior:** ver 12.48 para os parâmetros aprovados de DNA, chips,
proteção e bosses de desafio. As antigas sugestões de Ultimate nível 15 e uma
proteção a cada 30 min não são vigentes.
```

```
### 12.48. Revisão 0.43 — Recursos evolutivos e desafios (ECO18–ECO26 aprovados)
```

```
**Autoridade:** decisões do responsável em 02/12/2026. Mantém ECO1–ECO17 de
12.47. As metas por hora são referências de produtividade da conta, não
recompensas automáticas, garantias de drop ou tabelas por inimigo. A vertical de
PvE permanece paralela.
```

```
| ID | Decisão vigente |
| --- | --- |
| ECO18 | DNA da espécie desejada: 150 unidades/h como referência central de
aquisição inicial (100 em 40 min); faixa desejada 100–200/h, correspondente a 60
–30 min, não garantia. |
```

```
| ECO19 | DNA com drops frequentes e baixa variabilidade, evitando frustração
antes da conversão de ovos. Probabilidade e quantidade por abate a calibrar com
PvE. |
```

```
| ECO20 | Chips genéricos: meta de 30/h no desafio Rookie e 45/h no desafio
Champion (+50%). |
| ECO21 | Evolução convencional para Champion: 20 chips, além do nível mínimo
20. |
| ECO22 | Evolução convencional para Ultimate: 90 chips, além do nível mínimo
75. Requisitos particulares e Jogress permanecem separados. |
| ECO23 | Proteção: média de uma a cada 2 h no desafio Rookie (0,5/h); uma a
cada 1 h 30 min no desafio Champion (2/3 por hora). Substitui propostas
anteriores de 30/60/48 min. |
```

```
| ECO24 | Consumir uma proteção somente quando uma rolagem de quebra é
efetivamente impedida; ovo preservado e aprimoramento atual −1 (piso zero).
Sucesso/falha simples não consomem proteção. Energia gasta em toda tentativa,
sem mudança de chances. |
```

```
| ECO25 | Chips e proteções obtidos na mesma atividade de desafio evolutivo, sem
necessidade de escolher um recurso em detrimento do outro. |
| ECO26 | Desafios de dificuldade superior devem recompensar com produtividade
superior de recursos; calibrar cada recurso separadamente. Não fixar
multiplicador universal para demais drops. |
```

```
**Identidade do desafio:** conteúdo de recursos evolutivos mais exigente que
farm convencional, acessível antes da evolução-alvo, de modo que o jogador possa
obter os materiais necessários para evoluir. Exemplo futuro de progressão
Rookie: farm níveis 5/10 e desafio próximo de 15–20; esses níveis de inimigos
comuns não são tabela definitiva. Evitar exigir a evolução para obter seus
próprios materiais. O comércio permanece fora do MVP (ECO5), mesmo que
```

# `futuramente jogadores avançados possam vender materiais.` 

```
**Bosses de Hunts de desafio — decisão aprovada:** dois inimigos por encontro,
ambos um estágio acima do estágio de referência da Hunt, no nível mínimo da
evolução seguinte e com tamanho de 130% cada. São mais desafiadores que os
bosses do farm convencional; não aplicar automaticamente estas regras aos
encontros intermitentes de farm comum. Os níveis abaixo são marcos de evolução,
não tetos de nível do Digimon (níveis ilimitados).
```

```
| Hunt de desafio | Composição do boss | Nível de cada | Tamanho de cada |
```

```
| --- | --- | ---: | ---: |
```

```
| Rookie | Greymon + Garurumon (Champion) | 20 | 130% |
```

```
| Champion | Dois Ultimate convencionais; espécies a definir | 75 | 130% |
```

```
O cenário anterior de boss único Ultimate nível 15 foi exploratório e fica
substituído. A escolha de Greymon e Garurumon vale para o desafio Rookie; ordem
de formação, sequência de skills, atributos específicos de boss, frequência de
encontro, recompensas por vitória e acessibilidade das duplas serão validadas
com a vertical PvE. Não presumir aumento adicional de atributos nem vitória
garantida das equipes Rookie. A dupla Ultimate do desafio Champion permanece sem
espécies aprovadas. Mega e desafio Ultimate ficam para expansão futura.
```

```
**Tempos derivados das metas:** 20/30 h = 40 min para uma evolução Champion no
desafio Rookie; 90/45 h = 2 h para uma evolução Ultimate no desafio Champion.
Três evoluções requerem 60 e 270 chips, respectivamente, equivalentes a 2 h e 6
h de farm nos respectivos desafios. Proteções esperadas nesses períodos: 1 e 4,
respectivamente. Não somar tempos de farm simultâneo; não interpretar médias
como garantias. A proteção continua opcional e rara; com estoque ilimitado e uso
em todas as quebras, custo analítico médio de 3.023,75 energia e 1,73979
proteções para chegar de +0 a +10 (ver Fórmulas 3.32). Sem proteção, valores de
12.46 inalterados.
```

```
**Pendências:** integrar as metas com os abates/h e duração de combate reais;
calibrar probabilidade e quantidade por inimigo/Hunt, distribuição de espécies e
contribuição de recursos do boss; testar dificuldade das novas duplas, sem
alterar a vertical de PvE; decidir ativação/estoque de proteção e demais
detalhes de inventário. Não foram executadas novas simulações de combate ou de
economia nesta revisão. As metas são iniciais e revisáveis.
```

```
### 12.49. Revisão 0.43 — Complemento: condições econômicas iniciais (ECO27–
ECO31 aprovados)
```

```
**Autoridade:** aprovação expressa do responsável em 02/12/2026. Mantém a
revisão 0.43 por solicitação do responsável e preserva ECO1–ECO26 (12.47–12.48).
```

```
| ID | Decisão vigente |
```

```
| --- | --- |
```

```
| ECO27 | A conta inicia com 1.000 Bits. |
```

```
| ECO28 | A conta inicia com 20 Small HP Potions. |
```

```
| ECO29 | Demais poções, DNA de todas as espécies, energia de todas as famílias,
chips evolutivos e proteções de ovos começam zerados. |
| ECO30 | Bits e recursos econômicos são compartilhados pela conta,
independentemente do Digimon ou Tamer equipado; não há saldos individuais desses
recursos. A progressão individual de XP permanece inalterada. |
| ECO31 | Sem limite de armazenamento definido pelo game design para Bits, DNA,
energia de família, chips evolutivos, proteções de ovos e poções. |
```

```
Os recursos iniciais são concedidos na criação da conta; trocar Tamer ou Digimon
não cria novo saldo. Os starters mantêm as regras de nível, grade e tamanho de
12.46. Os preços e custos aprovados permanecem inalterados. A ausência de limite
de armazenamento aplica-se aos recursos acumuláveis listados, não define limites
de ovos, coleção de Digimon ou outros itens futuros. Os limites de ovos e
coleção e as regras de inventário foram definidos posteriormente em 12.51;
interface e ativação de proteção ainda requerem detalhamento. Sem comércio entre
```

```
contas, moeda premium ou Cash Shop no MVP.
```

```
**Status:** ECO1–ECO31 consolidados conceitualmente; calibração dos drops,
acessibilidade dos desafios e validação integrada permanecem pendentes. Nenhuma
alteração nas fichas ou fórmulas de combate, nem nova simulação nesta
atualização.
```

```
### 12.50. Revisão 0.44 — Progressão integrada e farm offline (PROG1–PROG20)
```

```
**Autoridade:** decisões do responsável na rodada de progressão integrada,
incluindo aprovação expressa de PROG16–PROG20. Esta seção prevalece sobre escopo
e pendências históricas das trilhas (12.45), aquisição de Tamers (T11–T14 e
seções anteriores) e offline. Regras de combate, XP4/XP9, economia ECO1–ECO31 e
demais parâmetros anteriores preservados. Homologação técnica e calibração
integrada ainda pendentes.
```

```
#### Direção e trilhas de progressão (PROG1–PROG7, PROG9)
```

```
- PROG1: início hands-on, com incentivo à exploração, reorganização e otimização
ativa; não exigir cliques repetitivos nem penalizar artificialmente o jogador
idle. Maior autonomia ao longo da progressão; direção de lançamento, não
exigência de todo o conteúdo ideal no MVP.
```

```
- PROG2–PROG3: trilhas de conta a cada 10 níveis e de cada Tamer a cada 25,
ambas até o nível 100 no MVP; níveis continuam ilimitados. Não somar níveis
individuais para determinar nível da conta; preservar crédito agregado de XP de
12.46.
```

```
- PROG4/PROG6: manter valores das trilhas propostas, com alteração aprovada da
recompensa do Tamer nível 100 para ovo A de seu parceiro canônico. PROG5:
resgate manual, único por conta/marco ou conta/Tamer/marco, sem expiração. Não
reiniciar trilha ao trocar Tamer. Passivas fixas não escalam com nível.
- PROG7: coleções temáticas com recompensas ficam pós-MVP. PROG9: sem obrigações
diárias ou sequência de login no MVP.
| Nível da conta | Recompensa |
| ---: | --- |
| 10 | 20 Small HP Potions |
| 20 | 2.000 Bits |
| 30 | 10 chips evolutivos |
| 40 | 20 Medium HP Potions |
| 50 | 5.000 Bits |
| 60 | 20 chips evolutivos |
| 70 | 20 Large HP Potions |
| 80 | 10.000 Bits |
| 90 | 30 chips evolutivos |
| 100 | 1 proteção de ovo |
```

```
| Nível de cada Tamer | Recompensa |
| ---: | --- |
| 25 | 2.000 Bits |
| 50 | 10 chips evolutivos |
| 75 | 5.000 Bits |
| 100 | 1 ovo grade A do parceiro canônico |
```

```
| Tamer | Espécie do ovo A |
| --- | --- |
| Tai | Agumon |
| Matt | Gabumon |
| Davis | V-mon |
| Ken | Wormmon |
| Takato | Guilmon |
| Henry | Terriermon |
| T.K. | Patamon |
| Kari | Salamon (Rookie da linha de Gatomon) |
```

```
Totais da conta até 100: 17.000 Bits, 60 chips, 60 poções (20 de cada
Small/Medium/Large), uma proteção. Cada Tamer: 7.000 Bits, 10 chips, um ovo A.
Caso os oito estejam disponíveis e completem as trilhas: 73.000 Bits, 140 chips,
60 poções, uma proteção e oito ovos A no total combinado. São créditos únicos,
não drops recorrentes. Entrega direta de ovo +0 sem custo de DNA/Bits,
respeitando faixa A 118–148, é proposta operacional coerente com a recompensa;
confirmar detalhes de entrega; capacidade e resgate com inventário cheio
definidos em 12.51 (INV17). Não conceder ovo S, nem sortear novamente o grade
garantido.
```

# `#### Jornada ideal de lançamento (PROG8)` 

```
Não é requisito de implementação integral no MVP. Sequência de referência, sem
presumir bloqueios rígidos:
```

```
1. Escolha da dupla inicial e de um dos dois Tamers associados; starters
preservam nível 5, grade C, tamanho 100%.
```

```
2. Primeiro combate convencional e apresentação de ataques básicos, XP, Bits e
drops.
```

```
3. Recuperação da equipe, poções e configuração global de auto potion.
```

```
4. Spawn introdutório de um boss/Hunt online para apresentar energia, skills e
combate avançado.
```

```
5. Provável derrota, retorno à área inicial e recuperação, orientação sobre
formação e ordem de skills; se vencer, manter orientação disponível. Exemplo de
configuração inicial deliberadamente não otimizada: Gabumon na frente, Agumon
executa skill antes de Gabumon. A alternativa Agumon na frente e debuff antes do
dano ilustra otimização; não impor derrota programada. Outras formações iniciais
e dificuldade do encontro ainda não calibradas.
```

```
6. Primeira conversão de DNA e Bits em ovo.
```

```
7. Conversão de DNA em energia e primeiro aprimoramento.
```

`8. Eclosão e expansão da equipe para três.` 

```
9. Direcionamento ao mapa de desafio em marco apropriado (Tamer nível 15 é
exemplo, não requisito de acesso aprovado), para buscar chips e proteções.
10. Notificação de possibilidade de evolução ao Rookie atingir nível 20;
materiais e demais requisitos continuam necessários. A implementação da
notificação ainda deve ser homologada.
```

# `#### Disponibilidade de Tamers (PROG10)` 

```
Sistema de aquisição/desbloqueio de Tamers fora do MVP. Para testes,
alternativas: todos os oito disponíveis desde a criação ou somente o Tamer
escolhido entre os canônicos da dupla inicial. Suportar ambas é recomendação,
não escolha definitiva do perfil de teste. Tamers mantêm XP individual, passivas
fixas, trilhas e alternância fora de combate quando disponíveis. Não implementar
missão de aquisição, custo ou desbloqueio automático por parceiro. Sistema de
conquistas além das trilhas e notificações gerais ainda não definidos.
```

# `#### Farm offline (PROG11–PROG20)` 

```
| ID | Regra vigente |
```

- `| --- | --- |` 

- `| PROG11 | Farm offline disponível no MVP. |` 

```
| PROG12 | Hunts, bosses e combate avançado desabilitados offline; somente farm
convencional de ataques básicos, sem energia ou skills. |
```

```
| PROG13 | 50% das recompensas do farm efetivamente realizado offline (XP, Bits,
DNA e demais drops aplicáveis, incluindo chips e proteções quando provenientes
de combate convencional). Não incluir recompensas de bosses ausentes. |
```

```
| PROG14 | Cota de seis horas de farm offline por dia, compartilhada pela conta
e não por sessão. |
```

```
| PROG15 | Pós-MVP: possibilidade de benefício pago com cash para receber 100%
das recompensas do farm offline; sem preço, duração, alteração de cota ou
habilitação de Hunts/bosses definidos. Cash Shop e moeda premium continuam fora
do MVP. |
```

- `| PROG16 | Poções consumidas integralmente conforme regras online; auto potion` 

```
global, somente entre combates; não reduzir consumo em 50%. |
| PROG17 | Derrota da equipe inteira interrompe o farm offline; preservar
retorno/recuperação da área inicial, sem reinício automático de farm. |
| PROG18 | Renovação diária em horário fixo do servidor, sem acumular cota não
utilizada. Horário e fuso exatos pendentes. |
| PROG19 | Início automático ao desconectar se o jogador estava farmando. |
| PROG20 | Entrega automática de recompensas ao reconectar, com relatório de
retorno. |
```

```
Para uma sessão sem atravessar a renovação, tempo efetivo de farm é limitado
pelo menor entre tempo desconectado, saldo diário de cota e tempo até
interrupção por derrota. Somar o tempo efetivo das sessões do mesmo dia; não
conceder seis horas a cada login/logout. Se atravessar renovação, contabilizar
cada dia separadamente. A redução atua sobre recompensas, não sobre o tempo
consumido da cota, dano recebido, consumo de poções ou XP necessária por nível.
Exemplo: 100 XP base e 100 DNA obtidos no farm convencional tornam-se 50 XP base
e 50 DNA; se três Digimon forem elegíveis, cada um recebe 50 XP e a conta e o
Tamer ativo recebem 150 cada. Bits e DNA não multiplicam por integrantes
(ECO14). Seis horas equivalem a três horas de recompensas brutas do mesmo farm
convencional, mantidas as condições; não garantem número de níveis nem margem
financeira.
```

```
**Proposta de contabilização para homologação:** reduzir quantidade de
XP/Bits/DNA/chips, preservando frações internas sem arredondar cada drop para
zero; para proteção unitária, preservar cada drop com probabilidade 50%, sem
entregar meio item. Precisa definir precisão, arredondamento, persistência de
resíduos e mecanismo aleatório antes de implementação. Não usar a taxa de
recompensa total de uma Hunt para estimar offline se ela inclui bosses; as metas
ECO18–ECO26 exigem separar drops convencionais de bosses. Relatório de retorno
deve distinguir tempo desconectado, tempo efetivamente farmado, recompensas
creditadas, poções consumidas, motivo de interrupção e cota diária (campos
sugeridos). Homologar desconexão no meio de boss/combate, retomada, transição de
dia, estoque insuficiente, idempotência de créditos e técnica de
execução/simulação offline; não presumir farm em área inicial ou recuperação
automática que retome o farm após derrota. Não alterar curvas de XP nem fórmulas
de combate.
```

```
**Status:** PROG1–PROG20 consolidados conceitualmente; PROG7 e PROG15 fora do
MVP, PROG8 como direção ideal, PROG10 exclui aquisição no MVP. Implementação,
notificações gerais, conquistas, critérios de inventário posteriormente
definidos em 12.51; homologação ainda pendente. Nenhuma simulação nova nesta
revisão.
```

```
### 12.51. Revisão 0.45 — Inventário, incubação e gerenciamento da coleção (INV1
–INV17)
```

```
**Autoridade:** decisões aprovadas pelo responsável nas rodadas de inventário,
encerradas em 02/12/2026. Esta seção prevalece sobre AQ-O6 quanto à eclosão
imediata, sobre ECO16 quanto ao marco de aquisição inicial e sobre propostas
anteriores de limites, duplicatas e presets. Não altera probabilidades de
grade/aprimoramento, tamanho permanente, custos de DNA/Bits ou as fórmulas de
combate. Não confundir gerenciamento da coleção com recompensas de coleções
temáticas (pós-MVP).
```

```
| ID | Regra vigente |
```

```
| --- | --- |
```

```
| INV1 | Recursos acumuláveis organizados por categoria, sem limite de
quantidade ou pilha (ECO30–31); estoque compartilhado por conta. |
```

```
| INV2 | Inventário de ovos com capacidade de 100 ovos simultâneos, excluindo
ovos em incubadoras. |
```

```
| INV3 | Reciclagem de ovos em energia da família correspondente, por grade,
inclusive seleção múltipla; tabela abaixo. |
```

```
| INV4 | Retorno independente do aprimoramento; não devolver DNA, Bits ou
energia investidos. Ex.: D +2 e D +0 retornam igualmente 10 energias. |
```

```
| INV5 | Armazenamento de Digimon ilimitado, incluindo os equipados. |
```

```
| INV6 | Duplicatas permitidas na coleção; cada Digimon tem identidade
individual persistente. |
```

```
| INV7 | Party de até três Digimon de formas atuais distintas. Mesma linhagem em
formas diferentes é permitida; duas cópias da mesma forma são proibidas mesmo
com tamanho/grade/nível distintos. |
```

```
| INV8 | Ovos e Digimon favoritos protegidos contra descarte acidental. |
| INV9 | Presets de equipes no MVP (desenvolvimento em paralelo com UI). |
| INV10 | Incubação por grade conforme tabela abaixo; substitui eclosão
imediata. |
```

```
| INV11 | Uma incubadora disponível inicialmente por conta; incubadoras
adicionais e forma de aquisição a definir futuramente. |
```

```
| INV12 | Incubação gratuita, em tempo real inclusive offline e independente da
cota de farm; ovo em incubação deixa de ocupar o inventário. Não pode ser
retirado, aprimorado ou reciclado. Eclosão automática disponibiliza Digimon na
coleção, sem equipá-lo automaticamente. |
```

```
| INV13 | Após evolução que gere formas duplicadas na formação, resolver por
nível, tamanho, grade original, nessa ordem; empate total remove ambas. Sem
aviso prévio; pop-up de motivo após remoção exige fechamento manual. |
```

```
| INV14 | Preset guarda identidades individuais, formação, ordem de skills,
Tamer e auto potion (tipo, limiar global e ativação); aplicação fora de combate.
|
```

```
| INV15 | ECO16 revisado: 30–60 min para obter o primeiro ovo (DNA e Bits),
antes da incubação. Sem exceção de incubação para o primeiro ovo. |
| INV16 | Liberação/eliminação de Digimon não implementada no MVP; ao tentar
usar a função, apresentar notificação de funcionalidade ainda não implementada.
Prever qualitativamente compensação futura pela eliminação, sem valor/material
aprovado. |
```

```
| INV17 | Inventário cheio impede conversão em ovo sem consumir DNA/Bits;
recompensas de ovos ficam disponíveis para resgate posterior; farm e acumulação
de recursos continuam. |
```

# `#### Reciclagem e incubação` 

```
| Grade | Energia retornada | Tempo de incubação (vigente) |
| --- | ---: | ---: |
| D | 10 | 30 min |
| C | 20 | 1 h 20 min |
| B | 30 | 3 h 30 min |
| A | 50 | 9 h |
| S | 100 | 24 h |
```

```
A escala de tempo foi inspirada em 30 × 48^(g/4) minutos, g=0..4; os valores
arredondados acima são os efetivamente aprovados, não arredondar novamente em
runtime. Não extrapolar para SS/SSS. Ovo pode entrar na incubadora em qualquer
aprimoramento +0..+10, se houver incubadora livre. A transferência libera
imediatamente uma vaga do inventário de ovos; com uma incubadora inicial, é
possível manter 100 ovos na mochila e um incubando. Incubação continua mesmo
após esgotar as seis horas de farm offline (PROG14). Após o prazo, entregar
automaticamente um Rookie à coleção ilimitada, preservando a regra de sorteio de
tamanho no intervalo do grade/aprimoramento e a permanência do tamanho; nível
inicial de não-starter e precisão de tamanho continuam pendentes. O grade
original deve persistir no Digimon após eclosão e evolução. Não confundir grade
com multiplicador de poder independente. Recompensas de ovo não devem ser
perdidas nem marcadas como resgatadas se não houver vaga; detalhes de entrega +0
permanecem sujeitos a homologação. Favoritos não podem ser reciclados enquanto
protegidos. Não há compensação de eliminação de Digimon no MVP.
```

# `#### Formação e conflito pós-evolução` 

```
Exemplos: Gabumon + Garurumon + WereGarurumon é permitido; Garurumon + Garurumon
não. Evolução permanente não é bloqueada por colisão de forma. Após evoluir,
comparar as duas identidades que agora compartilham a mesma forma atual: (1)
remover a de menor nível; (2) se níveis iguais, remover a de menor tamanho; (3)
```

```
se ambos iguais, remover a de menor grade original do ovo (D<C<B<A<S no MVP);
(4) se todos iguais, retirar as duas. A retirada é somente da formação, nunca da
coleção, sem perda de XP, tamanho, grade ou evolução. Não usar ordem de
aquisição, slot ou identidade como desempate adicional. O pop-up posterior
informa motivo da remoção por sobreposição e precisa ser fechado manualmente.
Não há aviso prévio de conflito. Preservar slots dos demais integrantes e
independência entre formação e ordem de habilidades (C16).
```

```
Presets referenciam o ID do indivíduo, não a espécie, e guardam as configurações
listadas em INV14. Quantidade de presets e apresentação ficam com a vertical UI;
validar disponibilidade dos indivíduos e formas no momento de aplicar preset,
inclusive após evolução; comportamento de preset inválido ainda a homologar, não
aplicar formação que viole INV7. Proibição de mudanças durante combate
permanece. A restrição por forma é uma decisão de design a validar futuramente;
não foi realizada análise de balanceamento nesta rodada por solicitação do
responsável.
```

# `#### Pendências e próxima frente` 

```
INV1–INV17 aprovados conceitualmente; implementação/homologação pendente. Não
implementar incubadoras extras, eliminação de Digimon ou compensação no MVP.
Definir posteriormente precisão de tamanho, nível inicial dos não-starters,
proteção ativa/estoque, notificações gerais/conquistas, detalhes Jogress e
parâmetros de PvE. Homologar persistência de temporizadores, transações atômicas
de conversão/reciclagem/eclosão/resgate, idempotência no retorno offline,
conflitos de presets e evolução. Próxima frente: homologação e balanceamento
integrado, com cenários de teste e metas econômicas já aprovadas, coordenada com
PvE e UI. Nenhuma fórmula de combate ou simulador alterado.
```

```
### 12.52. Revisão 0.46 — Ajustes BAL, Jogress, Mapa 1 e novos Rookie
```

```
**Estado:** decisões conceituais e referências de trabalho; implementação e
homologação pendentes. Esta seção prevalece sobre regras históricas
conflitantes.
```

# `#### Ajustes de homologação — BAL1–BAL4 (aprovados)` 

```
- **BAL1:** todos os Digimon eclodidos começam no nível 1; starters continuam
nível 5. Jogress segue sua regra própria de herança, não eclosão.
```

```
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
```

```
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
- **PVE3/PVE4:** três espécies Rookie por cada um dos três mapas convencionais
do MVP, nove novas espécies no total, sem impor esse limite aos desafios/bosses.
Mapa 1 (floresta): Tentomon (Vaccine), Palmon (Data), Betamon (Virus). Catálogo
nominal de referência `digimons.md`; receitas do catálogo não definem regras do
jogo. Spritesheets não inspecionados aqui. Mapas 2/3 e chefes ainda a definir.
- **PVE5:** encontros convencionais sem formas repetidas, exceto exceções
explicitamente desenhadas. Para as três espécies, há 7 subconjuntos não vazios,
15 formações consecutivas distintas e 51 configurações com ordens de skills
independentes. Pesos das espécies dentro de cada tamanho de encontro ainda a
```

# `definir/homologar.` 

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

# `#### Direção das cinco linhas — PVE8–PVE11 e Betamon` 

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

# `#### Cinco Rookie — D52–D56, D55.1–D55.3` 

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
| Palmon (D53) | Data | 55/45/65/35 | 1,4 / 16 | Poison Ivy | DoT 5% HP máximo
```

```
do primeiro inimigo vivo por tick de 1 s; duração ELN ref. 5 s, teto assintótico
10 s, K0=65 | 1,2 / 0,8 |
| Betamon (D54) | Virus | 50/60/50/40 | 1,4 / 10 | Electric Shock | Dano linear
170% SKI (85 brutos ref.), primeiro inimigo vivo | 1,4 / 0,9 |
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
linhas (inclusive mecânicas de energia, antissustentação e redirecionamento de
básicos), então partir para o elenco do Mapa 2/3 em coordenação com a vertical
de mapas e UI. A recomendação de ordem de trabalho não é aprovação de novas
fichas.
```

```
### 12.53. Revisão 0.47 — Vitalidade, Champions, sustentação e economia
```

```
**Autoridade:** decisões do responsável nas rodadas posteriores à rev_0.46,
consolidadas em 03/12/2026. Esta seção prevalece em caso de conflito com todas
as seções anteriores, que são mantidas como histórico. Não interpretar a menção
histórica de HP como quarto atributo, H15 pendente ou fichas Champion ainda não
aprovadas como regra vigente.
```

```
#### VIT1 — Vitalidade e HP derivado (aprovado)
```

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

```
#### D57–D61 — Cinco Champions do Mapa 1 (aprovados)
```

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

```
#### D62 — Sustentação de Esperança e Luz (aprovado)
```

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

# `| ID | Status e decisão |` 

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
```

```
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

- `| Recurso | Chance e quantidade por abate elegível | Base | Expectativa/h |` 

- `|---|---|---|---|` 

- `| DNA total | 60%×1 + 30%×2 + 10%×3 = 1,5 DNA | 300/h | 450 |` 

- `| DNA da espécie | mesma rolagem, assumindo 1/3 dos abates | 100/h | 150 |` 

- `| Chips Rookie | 15% × 1 | 180/h | 27 (meta anterior 30) |` 

- `| Chips Champion | 25% × 1 | 180/h | 45 |` 

- `| Proteção Rookie | 0,3% × 1 | 180/h | 0,54 (meta anterior 0,50) |` 

- `| Proteção Champion | 0,4% × 1 | 180/h | 0,72 (meta anterior 2/3) |` 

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
```

- `|---|---:|---:|` 

- `| Small HP Potion | 100 HP | 30 |` 

- `| Medium HP Potion | 300 HP | 75 |` 

- `| Large HP Potion | 800 HP | 180 |` 

- `| Superior HP Potion | 2.000 HP | 375 |` 

- `| Ultimate HP Potion | 50% HP máximo derivado | 600 |` 

```
ECO37 substitui valores absolutos antigos de ECO7/ECO8. Mantém regras de uso
entre combates, uma por aliado elegível por intervalo, sem ressuscitar, limite
HP faltante, estoque inicial e recompensas de progressão, preços e limiar
percentual. Meta de custo operacional 10–25% da receita bruta permanece
referência, não regra de consumo. Não presumir homologação do consumo só por
duplicar recuperação.
```

```
#### Evidências, limites e sequência de trabalho
```

```
Histórico conversacional reportou 98.688 combates de Champion, 12.192 testes
pareados de HP e 1.296 testes de sustentação. Resultados reportados (não
reexecutados nem auditados nesta revisão): HP ×2 prolongou Hunts Rookie de 6,27
```

```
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
### 12.54. Revisão 0.47 (complemento) — Nomenclatura, bosses de Farm,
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

```
|---|---|
```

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
```

```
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
```

```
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
### 12.55. Revisão 0.47 (complemento) — Ultimate do Mapa 1 e regras H18–H20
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
```

```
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
```

```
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

```
#### H18–H20 — Regras universais aprovadas
```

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

```
#### Evidências experimentais e escopo
```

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

```
| Comparação (192 por variante/condição) | MegaSeadramon C 260% | D 285% | C
300% aprovada |
```

```
|---|---:|---:|---:|
```

```
| Farm de referência | 144 | 148 | 144 |
```

```
| Avançado 3×3 E0 | 92 | 86 | 98 |
| Avançado 3×3 E60 | 157 | 162 | 161 |
```

```
| Boss duplo 130% E0 | 122 | 134 | 134 |
```

```
| Boss duplo 130% E60 | 120 | 142 | 140 |
```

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
### 12.56. Revisão 0.47 (complemento) — Bosses, Mapa 2, Rookie e Champion; H21–
H27
```

```
**Autoridade:** decisões do responsável até 04/12/2026. Seção vigente, prevalece
sobre disposições conflitantes anteriores. Nenhuma ficha Ultimate do Mapa 2
ratificada nesta consolidação. H13 (ELN), G(N), mitigação, VIT1 e demais
fórmulas vigentes são preservadas.
```

# `#### PvE, bosses e progressão` 

# `| ID | Decisão vigente |` 

# `|---|---|` 

```
| Bosses (B5 da rodada de Hunts; não confundir com B5 histórico de desmaio) |
Aprovado: tamanho 100% para bosses de Hunt; substitui 130% de ECO25/ECO26.
Greymon + Garurumon Nv.20; dupla Ultimate Nv.75 ainda a definir. |
| B6 | Aprovado: energia inicial bilateral de 60/100 para bosses de Farm e Hunt.
Farm comum continua exclusivamente básicos. |
| B7 | Aprovado: derrota contra qualquer boss retorna ao mapa de origem, não ao
hub. Recuperação integral, ressurreição, retomada automática, desistência e
reinício do ciclo como pacote B7.1 aguardam ratificação explícita; não inferir
aprovação. Derrotas em encontros comuns não foram alteradas. |
```

```
| PVE18 | Aprovado: Mapa 2 montanhoso; Farm com Gotsumon, Hawkmon e Monodramon;
boss com dois Dracomon (mesma forma Rookie, antecipando as linhagens azul e
verde). Caminhos: Gotsumon→Golemon→Gogmamon; Hawkmon→Aquilamon→Garudamon;
Monodramon→Strikedramon→Cyberdramon; Dracomon→Coredramon Azul→Wingdramon ou
Coredramon Verde→Groundramon. Não há Jogress adicional aprovada. |
```

```
| PVE19 | Aprovado: DNA e ovo únicos de Dracomon, escolha irreversível entre os
caminhos no momento da evolução Champion. Boss concede 10 DNA totais garantidos
e duas rolagens independentes de ovo de 5% (9,75% de ao menos um, 0,25% de
dois), conforme HUNT2. Diferenciação visual dos dois Rookie é proposta de arte,
não alteração de stats/afinidade. |
```

```
| PVE20 | Referências aprovadas para validação futura dos inimigos
convencionais: Mapa 1 Nv.5, Mapa 2 Nv.15, Mapa 3 Nv.25; todos Rookie. Não fixar
por analogia nível/tamanho dos bosses 2/3. |
```

```
Mantêm-se TERM1 e HUNT1–HUNT6. Drops e frequência dos bosses de Hunt, ECO33
(duas retas), escopo global de reset dos relógios e B7.1 permanecem pendentes. A
restrição de duplicidade admite exceções declaradas na habilidade (H24);
Dracomon até dois por equipe; demais formas seguem o limite vigente de uma por
forma. O conflito de ID B5 é apenas histórico; a regra de desmaio em vitória
anterior não foi revogada por reduzir o tamanho dos bosses.
```

# `#### D68–D71 — Rookie do Mapa 2 (aprovados)` 

```
Valores naturais em Nv.1, tamanho 100%, VIT/ATK/SKI/DEF somam 200; HP máximo =
2×VIT efetiva. Intervalo e execução/aplicação em segundos.
```

```
| ID | Forma | Afinidade | VIT | ATK | SKI | DEF | Intervalo | Energia | Skill |
Exec./aplic. |
```

```
|---|---|---|---:|---:|---:|---:|---:|---:|---|---|
```

```
| D68 | Gotsumon | Data | 80 | 30 | 25 | 65 | 2,0 | 12 | Stone Guard | 1,2/0,7 |
| D69 | Hawkmon | Free | 45 | 65 | 55 | 35 | 1,4 | 12 | Feather Slash | 1,3/0,8
|
```

```
| D70 | Monodramon | Vaccine | 55 | 70 | 40 | 35 | 1,8 | 10 | Crack Bite |
1,4/0,9 |
```

```
| D71 | Dracomon | Data | 55 | 55 | 50 | 40 | 1,7 | 12 | Baby Breath | 1,4/0,9 |
```

```
- D68: buff próprio de DEF +30% fixos, duração ELN ref. 5 s, teto assintótico 10
s, K0=25. Sem dano direto.
```

```
- D69: dois impactos de 85% SKI cada, alvo primeiro inimigo vivo fixado na
aplicação; descartar impactos restantes se esse alvo morrer. H22.
```

```
- D70: 120% SKI ao primeiro inimigo vivo; após o dano, se sobreviver,
Fragmentação ELN ref. 10%, teto 20%, K0=40, até o fim da batalha. H23.
```

```
- D71: 180% SKI ao primeiro inimigo vivo, ×1,30 se outro Dracomon aliado estiver
vivo na aplicação (234% SKI total). A própria descrição de Baby Breath declara
que permite dois Dracomon na equipe, não três. Limite avaliado na montagem de
equipe, bônus avaliado na aplicação; sem campo separado de passiva. A sinergia
Rookie não é ativada por Coredramon ou outras formas.
```

```
#### D72–D76 — Champions do Mapa 2 (aprovados; D74 ajustado pelo responsável)
```

```
Valores naturais somam 300; HP máximo = 2×VIT efetiva.
```

```
| ID | Forma | Afinidade | VIT | ATK | SKI | DEF | Intervalo | Energia | Skill |
Exec./aplic. |
```

```
|---|---|---|---:|---:|---:|---:|---:|---:|---|---|
```

```
| D72 | Golemon | Data | 115 | 45 | 35 | 105 | 2,0 | 12 | Rock Guard | 1,4/0,9 |
| D73 | Aquilamon | Free | 65 | 95 | 90 | 50 | 1,5 | 12 | Blast Rings | 1,5/1,0
|
```

- `| D74 | Strikedramon | Vaccine | 85 | 105 | 55 | 55 | 1,8 | 10 | Strike Fang | 1,5/0,9 |` 

- `| D75 | Coredramon Azul | Vaccine | 75 | 70 | 105 | 50 | 1,3 | 14 | Blue Flare Breath | 1,4/0,9 |` 

- `| D76 | Coredramon Verde | Virus | 100 | 105 | 55 | 40 | 2,0 | 11 | Green Flare Breath | 1,5/1,0 |` 

- `D72: DEF própria +30% na primeira aplicação bem-sucedida, +10 pontos percentuais por aplicação posterior, máximo +70%; duração ELN ref. 5 s, teto 10 s, K0=35; contador H21. A intensidade não escala com SKI.` 

- `D73: 4 impactos independentes de 50% SKI; cada hit sorteia uniformemente entre inimigos ainda vivos, com repetição possível. H22.` 

```
- **D74 vigente:** 160% SKI ao primeiro inimigo vivo; se sobreviver,
Fragmentação ELN **ref. 25%, teto assintótico 50%, K0=55**, até o fim da
batalha. Substitui os 15%/30% da ficha experimental. Outros parâmetros
preservados.
```

```
- D75 (AZ1): 180% SKI ao primeiro inimigo vivo, aceleração própria de básicos
+25% fixos, duração ELN ref. 5 s, teto 10 s, K0=105. A descrição da habilidade
também inclui o texto de Vínculo Dracônico abaixo.
```

```
- D76 (VD3, distribuição original A): ao primeiro inimigo vivo, dano bruto = SKI
efetivo × [1,6 + 1,6 × (1 − HP atual/HP máximo efetivamente disponível)]. 160%
em HP cheio, 320% limite teórico em HP zero. Avaliar na aplicação. Nome Green
Flare Breath por escolha do responsável. A descrição da habilidade também inclui
exatamente o mesmo texto de Vínculo Dracônico abaixo.
```

```
**Texto compartilhado de ambas as skills (SIN3/H27):** Enquanto Coredramon Azul
e Coredramon Verde estiverem vivos na mesma equipe, ambos recebem 15% menos dano
de ataques básicos. O terceiro integrante não recebe a redução. O efeito opera
independentemente de ativar a skill, inclusive no farm, não acumula pela
presença nas duas descrições e cessa quando um é derrotado. Não incluir um campo
separado de passiva. Multiplicador após mitigação/afinidade e demais
modificadores convencionais, antes de escudos. **H27 aprovado, mas sujeito a
revisão futura por decisão explícita do responsável.**
```

# `#### H21–H27 — Regras universais aprovadas` 

# `| ID | Regra |` 

# `|---|---|` 

```
| H21 | Contador individual de aplicações bem-sucedidas por habilidade e
combate; crescimento limitado na ficha; expirar buff não zera contador;
interromper antes do efeito não incrementa; fim do combate zera. Buff ativo
segue regra de maior intensidade. |
```

```
| H22 | Multihit sequencial no instante de aplicação, sem janelas adicionais de
interrupção; dano, mitigação, afinidade e escudo por impacto; sem energia
adicional. Alvo fixo: descartar restante se morrer. Alvo aleatório: novo sorteio
independente entre vivos a cada hit. |
```

```
| H23 | Fragmentação reduz HP máximo disponível, não VIT. Limita HP atual ao
novo máximo; cura respeita limite; não altera escudo. Aplicações convencionais
não somam, prevalece maior intensidade; fim do combate restaura máximo original
sem cura automática. DoT usa HP máximo anterior à Fragmentação. Perda por clamp
não é dano direto nem absorvida pelo escudo. |
```

```
| H24 | Exceções de duplicidade e sinergia declaradas na descrição da skill, sem
campo separado de passiva. Dracomon até dois, bônus de Baby Breath condicionado
ao outro vivo. |
```

```
| H25 | Aceleração multiplica frequência natural, preservando progresso do
básico; não altera energia por ataque. Buffs de frequência prevalecem pelo mais
forte; Takato e lentidão são fatores multiplicativos distintos. |
```

```
| H26 | Multiplicador de dano por HP atual/faltante avaliado na aplicação; usar
máximo efetivamente disponível inclusive após Fragmentação. |
```

```
| H27 | Efeito condicional contínuo incorporado à descrição da skill, não
depende da execução; condição reavaliada conforme combate. SIN3 conforme texto
acima; não duplicar efeito. Aprovado com ressalva de possível mudança futura. |
```

# `#### Evidências experimentais e pendências` 

```
Arquivos de auditoria anteriores: `DMI_Hunt_Tamanho_100_120.zip` (5.148
registros), `DMI_Mapa2_Rookies_D68-D71.zip` (25.552 registros, inclui 32
controles) e `DMI_Mapa2_Champions_D72-D76.zip` (19.552 registros, inclui 32
controles). Controle Mapa 1: 26/32 vitórias. As baterias Champion precedem a
aprovação do novo D74, de modo que taxas publicadas para Strikedramon não
homologam 25%/50%. Referências anteriores D74 (15%/30%): 64/96 em 3×3 E60,
58/128 contra sustentação com Fragmentação versus 55/128 sem efeito. D72
acumulação em boss longo: 25/64 versus 24/64 com buff fixo; D73 aleatório 65/96
versus concentrado 69/96 em 3×3; SIN3 farm comparativo 98/128 versus 78/128 sem
vínculo. As amostras não são exaustivas nem sessões econômicas persistentes.
```

```
Elenco de referência agora: 17 Rookie, 18 Champions e 12 Ultimate (11
convencionais e Paildramon), 47 formas; ressalva histórica de quatro fichas
Rookie do Mapa 1 sem ratificação individual inequívoca permanece. Próxima
frente: desenvolver Gogmamon, Garudamon, Cyberdramon, Wingdramon e Groundramon
```

```
(D77–D81 candidatos), sem antecipar aprovação de valores. Mantêm-se as direções
conceituais: defesa acumulativa compartilhada, multihit aleatório com repetição
crescente, Fragmentação cumulativa limitada por alvo e especialização
complementar dos dragões. Tamanho/nível final dos bosses 2/3, Hunt Champion
definitivo e recompensas de Hunt em aberto.
```

```
## 13. Roadmap revisado
```

```
**Atualização 0.51: ver 12.60, roadmap vigente e inventário de pendências. As
notas abaixo são históricas.**
```

```
**Atualização vigente 12.56:** Mapas 1 e 2 com Rookie/Champion definidos;
próximo passo Ultimate do Mapa 2 (D77–D81, ainda candidatos), depois Mapa 3 e
homologação. Bosses de Hunt 100%, energia 60; recompensas e frequência da Hunt
pendentes. Elenco 47 formas de referência. Em conflito, 12.56 prevalece sobre as
notas históricas abaixo.
```

```
**Atualização 0.47 (complemento Ultimate):** 13 Rookie de referência, 13
Champions aprovados, 12 Ultimate aprovados (11 convencionais + Paildramon). D63–
D67 e H18–H20 em 12.55; TERM1/HUNT1–HUNT6 em 12.54; ECO33 candidato pendente.
Próxima frente recomendada: calibração dos bosses de Hunt e seus drops, depois
Mapas 2/3. As linhas abaixo registram planos anteriores; prevalecem 12.55, 12.54
e 12.53.
```

```
1. Fundamentos do combate, atributos, afinidades, energia coletiva, ELN e
arquitetura de efeitos: definidos conceitualmente; detalhes de concorrência e
empilhamento ainda pendentes.
```

```
2. Elenco inicial: oito Rookie, oito Champion, sete Ultimate (seis convencionais
e Paildramon); oito Tamers; fichas vigentes de referência aprovadas. Verificar
sprites/animações e implementar/validar Ultimate no motor.
```

```
3. **Progressão e aquisição (12.45–12.46).** Curva XP, crédito agregado, metas,
níveis mínimos, DNA, grades, custos de aprimoramento, proteção, eclosão e slots
definidos conceitualmente. BAL1–BAL4 e J1–J12 resolvidos conceitualmente
(12.52); detalhes de implementação a homologar; trilhas e offline aprovados em
12.50; coleção temática pós-MVP.
```

```
4. **Frentes paralelas:** mapas/PvE (quatro mapas, inimigos, dificuldade, Hunts
e drops) e artwork. **Inventário e gerenciamento da coleção (INV1–INV17,
12.51):** concluído conceitualmente. **Etapa atual desta vertical:** completar
as cinco linhas do Mapa 1, Champion e Ultimate, depois roster dos Mapas 2/3 e
homologação integrada; ordem recomendada, sujeita ao responsável. Economia ECO1–
ECO31 e progressão integrada PROG1–PROG20 consolidadas conceitualmente;
homologar offline e trilhas, preservar pendências de notificações e conquistas.
Calibrar drops e validar as duplas de desafio junto à vertical PvE. Validar
ritmo e custos com PvE, sem assumir fixtures como regras.
```

```
5. **Homologação e balanceamento integrado:** validar regras, transações,
persistência, offline, incubação e presets; integrar dados PvE antes de validar
a economia e progressão. Validar transversalmente equipes completas de três,
equipes mistas entre estágios, níveis/tamanhos variados, bosses multialvo e PvP
quando o escopo correspondente estiver confirmado. Medir TTK, dano evitado,
sobrevivência, XP/h e eficiência econômica.
```

```
6. Jogress: J1–J12 concluídos conceitualmente em 12.52; homologar transação de
fusão, média de XP/tamanho, grade e presets. Mapa 1: cinco Rookie de referência,
boss e probabilidades definidos; desenvolver Champion/Ultimate antes do próximo
mapa como recomendação.
```

```
7. Expansões além de Ultimate, demais Jogress, Mega, monetização e
multiplayer/PvP de produção dependem de escopo e aprovação; não inferir
aprovação pelo roadmap.
```

## 14. Histórico de revisões

| Data | Revisão | Mudanças |
| --- | --- | --- |
| 08/12/2026 | 0.51 | Fichas IK1, GG1, GB-C1, IC1 e D90–D93.1, regras H35–H36 e configuração do boss glacial PVE22.1–PVE22.2. Complementa DEV-03 e DEV-23 na parte do boss do Mapa 3. Ver 12.60. |
| 07/12/2026 | 0.50 | Ratificação de D82, fichas D83–D85, H32–H34 e PVE21–PVE23. Responde em parte ao DEV-23 pela composição do Mapa 3 e ao DEV-13 pela origem do DNA e dos ovos de bosses evoluídos de Farm. Ver 12.59. |

```
| Data | Revisão | Mudanças |
```

```
| --- | --- | --- |
```

```
| 25/11/2026 | Idle Piece 0.5 | Fundação anterior e fórmulas consolidadas;
preservada nos arquivos históricos. |
```

```
| 01/12/2026 | Digimon transição 0.1 | Nova franquia, remoção de Raridade, uma
skill por estágio e energia coletiva; atributos/SPD em aberto; inventário de
decisões herdadas e prioridades. |
```

```
| 01/12/2026 | Digimon transição 0.2 | Respostas Digi-C1–C4, E1, P1, Q1; ciclo
coletivo, posição, energia variável, evolução permanente e nível preservado,
progressão ilimitada, Qualidade a reformular; novas pendências e propostas. |
| 01/12/2026 | Digimon transição 0.3 | Respostas C5–C10 e E2: farm só básicos,
reinício dos timers, energia por ação, trindade, escaladores exclusivos, três
estágios por ovo e evolução, convergência de formas; proposta de DEF única e
conjunto mínimo de atributos. |
```

```
| 01/12/2026 | Digimon transição 0.4 | A1–A3, C11–C12 e Q2: quatro atributos,
DEF única, sem SPD, composição livre, recuperação e farm sem energia; Qualidade
reformulada como classificação de ovo, aprimoramento e tamanho. |
```

```
| 01/12/2026 | Digimon transição 0.5 | Q3–Q10: grade imutável, aprimoramento +10
com risco, tamanho direto e uniforme 80–180%, preservação na evolução e
representação visual; imutabilidade pós-eclosão provisória; propostas de risco e
faixas. |
```

```
| 01/12/2026 | Digimon transição 0.6 | Q11–Q13: amplitude 40 pp, passo 4 pp,
sorteio uniforme, proteção com regressão; tabela de faixas candidata; início da
revisão de orçamento e progressão. |
```

```
| 01/12/2026 | Digimon transição 0.7 | Q14, O1–O3, P2–P3, E3–E4: sete grades,
largura 30 pp D–S, teto S 160; faixas SS/SSS candidatas; arquitetura de
atributos aprovada; exceções futuras e nova validação de mitigação. |
```

```
| 01/12/2026 | Digimon transição 0.8 | Q15, E5–E6, M1–M3 aprovados; faixas, F e
mitigação vigentes; arquitetura de skills v0.1 proposta. |
```

```
| 01/12/2026 | Digimon transição 0.9 | H1–H6: efeito único no MVP, inclusão de
DoT, eixo único de escalonamento, nível via SKI, alvos e relógio aprovados;
curvas e empilhamento candidatos. |
```

```
| 01/12/2026 | Digimon transição 0.10 | H7–H10: Scaling Mode, hipérbole
comprimida, DoT por HP máximo mitigado, escudos e controle não cumulativos;
renomeação para SKI. |
```

```
| 01/12/2026 | Digimon transição 0.11 | H11–H12 e AF1–AF5: escudos por absorção
restante, controle por intensidade/duração, afinidades confirmadas, benchmark e
multiplicadores pendentes. |
```

```
| 01/12/2026 | Digimon transição 0.12 | AF6–AF8: triângulo recíproco 1,20, sem
bônus de composição; Free com vantagem 1,10 proposto, reciprocidade e Free ×
Free a validar. |
```

```
| 01/12/2026 | Digimon transição 0.13 | AF9 aprovado; elenco inicial indicado,
verificação oficial de Shoutmon/Ballistamon e sugestões de dupla e novos
protótipos. |
```

```
| 01/12/2026 | Digimon transição 0.14 | D1/D3 e filosofia dos iniciais: escolha
de grupo e Tamer; propostas canônicas de Xros Wars, duplas/trios/solo e riscos
de paridade inicial. |
```

```
| 01/12/2026 | Digimon transição 0.15 | D5/D6/D7 e T1–T4: cinco grupos de
trabalho; Impmon solo e Patamon/Salamon; limitação de sprites; roster/troca de
Tamer, benefícios gerais com sinergia, nível individual e compensação temporária
candidata. |
```

```
| 01/12/2026 | Digimon transição 0.16 | T5–T10: um Tamer ativo, passiva única
fixa, XP apenas ao ativo, nível ilimitado, obtenção por missões/progressão da
conta; trilha de recompensas e Cash Shop em avaliação. |
```

```
| 01/12/2026 | Digimon transição 0.17 | T11–T14: troca fora de combate, fontes
de XP iguais às dos Digimon, marcos únicos, passiva somente do ativo. Protótipo
Adventure v0.1 candidato. |
```

```
| 01/12/2026 | Digimon transição 0.18 | D8–D10/T15–T16: revisão de SKI de
Gabumon, identidades de skills e intervalo/energia aceitos; Tai +10% ATK, Matt
+10% duração de debuffs; especialização sem benefício de farm aceita na
interpretação de T16. Nova distribuição ainda candidata. |
```

```
| 01/12/2026 | Digimon transição 0.19 | D11–D13: distribuições Adventure e barra
de 100 aprovadas; redução de DEF fixa por habilidade e duração escalável por
SKI; Blue Blaster 20%, 4 s de referência a validar; nova calibração candidata. |
| 01/12/2026 | Digimon transição 0.20 | D14 ratifica curva de duração de Blue
Blaster; protótipo candidato V-mon/Wormmon/Davis/Ken, comparação analítica de
dano e energia. |
```

```
| 01/12/2026 | Digimon transição 0.21 | D15/D17 aprovados; Sticky Net revisada
como lentidão candidata; esclarecimento de afinidades e auditoria
Davis/Tai/Matt/Ken. |
```

```
| 01/12/2026 | Digimon transição 0.22 | Free unilateral substitui reciprocidade
AF9; D18–D20 aprovados; T18 experimental; protótipo Tamers e auditoria
comparativa corrigida. |
```

```
| 01/12/2026 | Digimon transição 0.23 | D21/D22 e Takato aprovados; Fire Ball
rejeitado; comparação discreta A/B, Berserk, curva de controle e Henry
candidatos. |
| 01/12/2026 | 0.24 | C13, D25–D27, T20; protocolo de balanceamento, protótipo
Esperança e Luz e benchmark vigente. |
| 01/12/2026 | 0.25 | D28–D32, T21; bosses intermitentes confirmados; Impmon
candidato e benchmark DoT. |
```

```
| 01/12/2026 | 0.26 | B1–B3; Impmon solo/Ai/Mako suspensos como iniciais, quatro
duplas e oito Tamers; benchmark unilateral reproduzido e balanceamento bilateral
planejado. |
```

```
| 01/12/2026 | 0.27 | Primeira bateria bilateral e economia experimental
executadas, sem alterações de balanceamento; convenções pendentes documentadas.
|
| 01/12/2026 | 0.28 | C14–C15, B4–B5; Terrier Tornado alvo único confirmado;
regressão bilateral e econômica sem alteração material dos indicadores. |
```

```
| 01/12/2026 | 0.29 | Auditoria de Takato e testes de sensibilidade de Tamers;
propostas de calibração sem alteração de passivas vigentes. |
```

```
| 01/12/2026 | 0.30 | T24–T28 aprovados (Matt/Ken/T.K./Kari atualizados;
Tai/Davis/Henry mantidos); T23 em aberto após teste fatorial de Takato e
intervalos. |
```

```
| 01/12/2026 | 0.31 | T23 +5% sem compensação, Tai +8%, T.K. sem bônus de
poções; passivas de combate; investigação de calibração Rookie sem novas fichas
aprovadas. |
```

```
| 01/12/2026 | 0.32 | D37/D40 aprovados, D38/D39 em investigação; comparação de
expoente 0,20/0,50 e bosses reforçados, sem aprovar nova curva. |
```

```
| 01/12/2026 | 0.33 | Investigação analítica de sensibilidade de SKI, três
alternativas candidatas; sem mudanças nas regras vigentes. |
```

```
| 01/12/2026 | 0.34 | Proposta ELN; validação analítica, bosses, multialvo e
economia; sem novas aprovações. |
```

```
| 01/12/2026 | 0.35 | H13 aprovado; ELN vigente, comparação histórica AGI e
calibração individual pendente. |
```

```
| 01/12/2026 | 0.36 | Calibração individual candidata D41–D43; 27.648 batalhas e
192 sessões. |
```

```
| 01/12/2026 | 0.37 | D41–D43 aprovados, oito Champion candidatos, regressão do
motor Rookie. |
```

```
| 01/12/2026 | 0.38 | C16 ordens independentes; D44/D45 aprovados, Growlmon
revisado, D47 híbrido candidato e teste bilateral Champion. |
```

```
| 01/12/2026 | 0.39 | C16, D46, D47 e H14 ratificados; Ultimate candidatos e DNA
pendente. |
```

```
| 01/12/2026 | 0.40 | D48/D50/D51 aprovados; Paildramon final, Dinobeemon fora
do elenco inicial, F=1,5 aprovado; balanceamento por composições completas e
detalhes Jogress adiados. |
```

```
| 02/12/2026 | 0.41 | XP4 (1.000/10/2), XP8–XP10, três progressões e objetivo de
```

```
equivalência aproximada; Rookie inicial nível 5, Champion 20, Ultimate 75, Mega
200 provisório; E8–E11, trilhas e coleção futuras. Revisão em andamento. |
```

```
| 02/12/2026 | 0.42 | Corrige equivalência por XP acumulada; AQ-O1–O7,
DNA/energia, grades D–S, custos e probabilidades de aprimoramento, proteção e
chips no quarto mapa, starters C 100% nível 5, slots livres, SS/SSS e Alpha
futuros; cálculos analíticos e roadmap PvE. |
```

```
| 02/12/2026 | 0.42 (complemento) | ECO1–ECO17 e ECO13.1 aprovados; preços de
poções e ovos, Bits, auto potion global, metas econômicas e exclusões MVP; PvE e
arte em paralelo. Ver 12.47. |
```

```
| 02/12/2026 | 0.43 | ECO18–ECO26 aprovados; DNA 150/h, chips 30/45 por hora e
custos 20/90, proteções 0,5 e 2/3 por hora consumidas somente na quebra; bosses
duplos de desafio 130%, Greymon + Garurumon nv.20 e dupla Ultimate nv.75 a
definir. Ver 12.48. |
```

```
| 02/12/2026 | 0.43 (complemento) | ECO27–ECO31 aprovados: 1.000 Bits, 20 Small
HP Potions, demais recursos econômicos zerados, estoque compartilhado por conta
e sem limite para os recursos acumuláveis listados. Ver 12.49. |
```

```
| 02/12/2026 | 0.44 | PROG1–PROG20: trilhas de conta/Tamer, ovos A canônicos,
jornada ideal, aquisição de Tamers e coleção temática pós-MVP, farm offline 50%,
sem bosses, cota 6h/dia e regras operacionais; ver 12.50. |
```

```
| 02/12/2026 | 0.45 | INV1–INV17: 100 ovos, incubação por grade e uma incubadora
inicial, reciclagem por grade, coleção ilimitada, restrição por forma e
resolução de conflitos, presets MVP, liberação futura, ECO16 revisado; ver
12.51. |
```

```
| 02/12/2026 | 0.46 | BAL1–BAL4, J1–J12, PVE1–PVE14 e cinco Rookie do Mapa 1;
Impmon revisado, boss 100% e energia inicial 60 bilateral, proteção inicial do
farm; H15 e homologação pendentes. Ver 12.52. |
```

```
| 03/12/2026 | Digimon transição 0.47 | VIT1, D57–D62, H15–H17, ECO32–ECO37
(ECO33 pendente): HP máximo derivado 2× VIT, cinco Champions, sustentação +50%,
drops e poções revisados; ver 12.53. |
```

```
| 03/12/2026 | 0.47 (complemento) | TERM1 e HUNT1–HUNT6 aprovados; relógios
independentes e reset por ausência; ECO33 nova proposta de retas por nível,
pendente; drops bosses de Hunt em aberto; ver 12.54. |
```

```
| 03/12/2026 | 0.47 (complemento Ultimate) | D63–D67 aprovados; D65 C 300%, D66
DoT coletivo 10%; H18–H20, distinção Provocar/Redirecionar; dados experimentais
auditados por leitura; Hunt e ECO33 pendentes; ver 12.55. |
```

```
| 04/12/2026 | 0.47 (complemento Mapa 2) | D68–D76 aprovados (D74
ref.25%/teto50%), H21–H27 com H27 revisável; PVE18–PVE20, bosses 100% Hunt,
energia 60 bilateral e retorno ao mapa após derrota. Ver 12.56. |
```

```
## 12.57. Revisão 0.48 — SIM1, Ultimate do Mapa 2 e Silphymon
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
```

```
F_a'=min(0,75,F_a+f), por alvo e combate; F_ef=max(F_c,F_a), HP disponível=HP
original×(1−F_ef), HP atual limitado ao disponível; sem alteração de VIT/escudo,
DoT sobre HP original; cura limitada ao disponível; fim do combate restaura
máximo sem cura automática. Piso 25% do HP original para Cyberdramon (cap 75%
fragmentado) aprovado para primeira bateria, controle piso 40%. Não soma com
convencional.
```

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

- `| ID | Forma / afinidade / função | VIT/ATK/SKI/DEF | Intervalo / energia | Skill (nome de trabalho) | Exec./aplic. |` 

- `|---|---|---|---|---|---|` 

- `| D77 | Gogmamon / Data / tanque protetor | 165/65/50/170 | 2,0 / 12 | Crystal Guard | 1,6/1,0 |` 

```
| D78 | Garudamon / Free / DPS multihit | 100/135/145/70 | 1,5 / 12 | Wing Blade
| 1,7/1,1 |
```

- `| D79 | Cyberdramon / Vaccine / DPS debuffer | 125/150/85/90 | 1,8 / 10 | Erase Claw | 1,7/1,1 |` 

- `| D80 | Wingdramon / Vaccine / DPS acelerador | 110/100/165/75 | 1,3 / 14 | Blaze Sonic Breath | 1,6/1,0 |` 

- `| D81 | Groundramon / Virus / bruiser | 145/145/80/80 | 2,0 / 11 | Scrapless Claw | 1,7/1,1 |` 

- `| D82 | Silphymon (Aquilamon+Gatomon) / Free / DPS protetor | 90/175/350/60 | 2,0 / 18 | Dual Sonic Arrow | 1,8/1,2 |` 

- `D77: +40% DEF própria inicial, +10 pp por aplicação bem-sucedida, cap +80%, aliados vivos recebem metade da intensidade (20→40%), duração comum ELN ref. 6 s/teto 12, K0=50, H21. Sem dano.` 

```
- D78: seis impactos aleatórios independentes; no n-ésimo sobre o mesmo inimigo,
dano bruto=0,40 SKI×[1+0,10(n−1)]; contador por alvo por execução.
- D79: 200% SKI primeiro inimigo vivo; sobrevivente recebe f=0,20 F_ELN(r) de
Fragmentação cumulativa, K0=85, teto por aplicação 40%, cap agregado 75%
conforme H28.
```

- `D80: 200% SKI primeiro inimigo vivo; frequência própria de básicos +35% fixa, duração ELN ref.6 s/teto12, K0=165.` 

```
- D81: 200% SKI + 180% SKI×(1−HP atual/HP máximo disponível), primeiro inimigo
vivo, coeficiente 2→3,8, H26.
```

- `D80/D81: descrição de ambas skills inclui Vínculo Dracônico: enquanto ambos vivos na mesma equipe, cada um recebe 15% menos dano de básicos; terceiro não; não acumula, atua no farm, H27. Não estender automaticamente a pares entre estágios.` 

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
```

```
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
## 12.58. Revisão 0.49 — Ratificação D77–D81 e recalibração D82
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
```

```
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

```
| Farm principal |43/72|43/72|52/72|72/72|
```

- `| Trio E0 principal |43/72|47/72|56/72|69/72|` 

```
| Trio E60 principal |45/72|51/72|65/72|70/72|
```

```
| Solo principal |55/72|62/72|72/72|72/72|
```

```
| Hunt principal |72/72|72/72|72/72|72/72|
```

```
| Boss sintético principal |70/72|70/72|71/72|72/72|
```

```
| Trio E0 independente |33/72|34/72|53/72|65/72|
```

```
| Trio E60 independente |28/72|33/72|60/72|65/72|
```

```
| Boss estresse |9/36|10/36|16/36|12/36|
```

```
| Sobrevivência própria frente |0/48|0/48|5/48|21/48|
```

```
| Sobrevivência própria retaguarda |38/48|42/48|48/48|48/48|
```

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

# `## 12.59. Revisão 0.50 — Mapa 3, Rookie e ratificação D82` 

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
```

# `aceita.` 

```
- **D82:** seis impactos globais H29–H31, sorteio uniforme entre todos os vivos
incluindo executor, independente por impacto. Contador por alvo e por execução.
Inimigo: dano bruto = 0,55×SKI efetiva×[1+0,10(n−1)]. Aliado: escudo bruto = SKI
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

```
#### Estado de calibração e fonte de verdade
```

```
A versão final D85 (10 energia/30% DEF) foi escolhida por intenção de design,
para evitar que a forma seja valorizada sobretudo por baixa geração energética
em composições de básicos ou pelo buff de DEF em vez de sua identidade de
Cleanser. EPS contínua de referência = 10/1,5 = 6,6667 (antes 15/1,5=10;
candidato 8/1,5=5,3333); DPS básico bruto permanece 60/1,5=40. Não tratar EPS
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

```
#### PVE21–PVE23 — Mapa 3 (região glacial)
```

```
| ID | Estado e decisão |
|---|---|
```

```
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
```

```
s/teto 9 s, K0=100, exec./aplic.1,3/0,8 s. Nenhuma segunda ficha exclusiva de
boss. PVE1 e B6 preservados. A configuração do boss e a difficulty serão
calibradas após Icemon ser desenvolvido, considerando equipes Rookie e Champion,
diferentes afinidades, posições, ordens, HP e energia. B7.1, encontros/pesos,
drops de Hunt e demais pendências anteriores permanecem em aberto; revisitar
especialmente o PvE de Farm após finalizar o elenco.
```

```
**Histórico da revisão:** 07/12/2026 — rev.0.50; consolidação D82–D85, H32–H33,
D85 Cleanse específico, PVE21–PVE23. Próxima etapa: duas propostas conceituais
por novo Champion; fichas numéricas e testes somente após escolha.
```

```
## 12.60. Revisão 0.51 — Elenco MVP concluído: Champion e Ultimate do Mapa 3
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

# `#### Fichas aprovadas — N1, tamanho 100%` 

```
| ID | Forma | Estágio | Afinidade / função | VIT | ATK | SKI | DEF | HP |
Intervalo (s) | Energia/ação | Skill | Exec./aplic. (s) |
```

```
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
```

- `| IK1 | Ikkakumon | Champion | Vaccine / Bruiser | 105 | 85 | 50 | 60 | 210 | 1,8 | 12 | Harpoon Torpedo | 1,5/0,9 |` 

```
| GG1 | Gaogamon | Champion | Data / DPS Bleed | 75 | 95 | 75 | 55 | 150 | 1,3 |
12 | Spiral Blow | 1,5/0,9 |
| GB-C1 | Garurumon (Black) | Champion | Virus / Cleanser | 85 | 90 | 60 | 65 |
170 | 1,4 | 10 | Black Purge | 1,3/0,8 |
```

- `| IC1 | Icemon | Champion | Data / Tanque controlador | 110 | 55 | 55 | 80 | 220 | 1,8 | 12 | Glacial Strike | 1,5/0,9 | | D90 | Zudomon | Ultimate | Vaccine / Bruiser retaliação | 155 | 125 | 80 | 90 | 310 | 1,8 | 12 | Vulcan's Hammer | 1,7/1,1 |` 

- `| D91 | MachGaogamon | Ultimate | Data / DPS Bleed | 110 | 140 | 120 | 80 | 220 | 1,3 | 12 | Winning Knuckle | 1,6/1,0 |` 

- `| D92 | WereGarurumon (Black) | Ultimate | Virus / Cleanser | 130 | 155 | 75 | 90 | 260 | 1,4 | 10 | Black Purge | 1,5/0,9 |` 

- `| D93 | Meteormon (Insekimon) | Ultimate | Data / DPS acelerador | 120 | 185 | 70 | 75 | 240 | 3,0 | 18 | Orbital Resonance | 1,5/0,9 |` 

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
```

```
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
antes de outros modificadores.
```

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

```
#### Mapa 3, evolução e escopo
```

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
| Free | 3 | 3 | 3 | 9 |
| **Total** | **20** | **22** | **22** | **64** |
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
#### Roadmap vigente e inventário de pendências (proposta de ordem, não novas
decisões)
```

```
O fechamento das fichas encerra a criação do elenco do MVP; as próximas decisões
são de conteúdo, economia, progressão e operação. Não reabrir automaticamente
questões já ratificadas (BAL1–BAL4, J1–J13, H32–H36, PVE22.1/22.2, T23, ECO34–
37). O inventário abaixo separa decisões de design, homologação e trabalho
futuro; não pressupõe status de implementação da equipe.
```

```
| Frente | Decisões em aberto antes do MVP | Dependência/entrega |
```

```
|---|---|---|
```

```
| A. Farm e bosses | Nível/tamanho e formação/ordem do boss Dracomon do Mapa 2;
tamanhos dos inimigos comuns por mapa; pesos das espécies, quantidade de
inimigos M2/M3, distribuição de tamanhos e acesso/desbloqueio de áreas; PVE23
valor do aumento de drop de ovo/DNA (confirmar qual taxa varia, demais
recompensas mantidas); B7.1 recuperação, ressurreição, retomada, desistência e
reset; HUNT6 alcance global do reset, fronteiras do relógio e desconexão;
HP/efeitos/poções nas transições; bolsa cheia em drop direto | Mapa 1 já tem
pesos por tamanho de encontro antes/depois da primeira eclosão, boss Nv5/100%;
M3 boss Nv25/120% aprovado. Não repetir decisões de elenco. |
```

```
| B. Hunt | Espécies dos encontros convencionais, estágios/níveis/tamanhos,
composição/ordens e pesos, duas faixas de dificuldade, acesso antes da evolução-
alvo; formação e ordem do boss Greymon+Garurumon Nv20/100%; dupla Ultimate
Nv75/100% e suas ordens; frequência/relógios de bosses de Hunt e recompensas
completas por encontro e boss (XP, Bits, chips, proteção, eventual DNA/ovo
somente se aprovado), vitória e derrota; validar acessibilidade e produtividade
| ECO35/36 já fixam chances comuns de chip/proteção (15/25%, 0,3/0,4%); não
copiar HUNT2–5 automaticamente. |
```

```
| C. Economia e XP | ECO33 ratificar ou revisar retas de Bits e sorteio inteiro;
XP base por abate (nível/estágio/conteúdo), multiplicadores e crédito em derrota
parcial/total se pertinente, XP inicial conta/Tamers/starter,
excedentes/precisão; catálogo DNA→famílias de energia, escolha da família quando
aplicável; calibrar XP/h, Bits/h, DNA/h, chips/h, proteção/h, poções e tempos de
evolução com TTK real, variação e risco de aprimoramento; revisar metas
incompatíveis e oportunidades de abuso de farm fácil | Curva XP, XP integral
BAL2, custos de ovo/chips, chances comuns e poções aprovados; não reajustar por
presunção. |
```

```
| D. Aquisição, evolução e inventário | Formalizar receita Silphymon
(Aquilamon+Gatomon, requisitos/custo específicos), ramificação Gotsumon→Icemon e
eventual fluxo de escolha de caminho; precisão/arredondamento de tamanho e XP
médio de Jogress, HP pós-evolução/fusão/eclosão, favoritos em fusão, bolsa cheia
em drops/conversões/resgates; entrega ovo +0 de Tamer; presets (quantidade,
inválidos e UI), limites de slots/desbloqueios se aplicável; auto potion (limiar
padrão/faixa/precisão, ordem com estoque insuficiente, arredondamento de cura,
compra/estoque/intervalo entre lutas) | INV/BAL/J conceitualmente aprovados;
atomicidade/idempotência de consumo, proteção, fusão, incubação, reciclagem,
resgate e presets a testar. |
```

```
| E. Jornada e offline | Disponibilidade dos oito Tamers no perfil MVP/teste
(todos ou só escolhido); tutorial (escolha, orientação de formação/skills,
primeiro boss sem derrota roteirizada, ovo/energia/incubação, Hunt/evolução),
notificações, escopo de conquistas; horário/fuso reset diário offline, redução
de recompensas fracionárias/itens discretos, saldo residual, transição de
dia/desconexão durante boss, relatório e método de simulação persistente |
PROG11–20: 6h/dia, 50% recompensas comuns, poções integrais, sem bosses; sem
farm automático após derrota offline. PROG8 direção ideal, sem impor todos os
passos. |
```

```
| F. Homologação de combate e simulador | Atualizar simulador e roster completo
64; resolver prioridade de eventos simultâneos (básicos bilaterais,
skills/DoT/Bleed/expiração/mortes), interrupção/slot e fim de luta, KO mútuo e
recompensas, energia (excesso, frações, hit inválido), snapshot/dinâmica de SKI
e modificadores após morte, reaplicações H10/11/12 e efeito latente, combinação
de resistências H27/H32/Henry, Cleanse/Imunidade H34/H36, H35 reserva,
D93.1/haste/Slow, HP disponível/Fragmentação, alvos/empates/retarget; validar
regressão de todas fichas e regras | Regressões parciais relatadas não
substituem testes reprodutíveis. Limite computacional não é derrota nem tempo
limite do jogo. |
```

```
| G. Balanceamento integrado | Simular equipes mistas, duplas/trios,
tamanhos/níveis variados, oito Tamers, duas Jogress coexistindo,
cura/escudos/mitigação e possíveis impasses sem timeout, Bleed x
frequência/Slow, D85/GB-C1/D92 situacionais, D93 renovação, farm
repetido/poções/downtime/offline, recursos por hora e caudas de distribuição;
reavaliar somente com evidência | Gates de QA: jornada viável da criação até
Ultimate, ausência de deadlock/exploit crítico e integridade das recompensas. |
| H. Produção paralela e lançamento | UI/UX (formação, ordem, inventário,
```

```
presets, poções, tutorial, indicadores, escala visual, acessibilidade e
relatório offline), câmera/layout, auditoria real de sprites/animações/nomes,
implementação cliente/servidor, testes de carga, integridade de RNG e
persistência, telemetria e métricas, critérios de aceite e teste fechado;
verificar escopo plataformas/PvP/multiplayer e licença antes de expansão
comercial | Status de arte, código de produção e QA não confirmado nesta
documentação. Não presumir entrega/cronograma. |
```

```
**Ordem recomendada:** A (fechar PvE Farm e regras transversais B7.1/HUNT6) → B
(Hunt completa) → C (XP/Bits e economia) → D/E (aquisição, jornada e offline) →
G (balanceamento integrado) → H (aceite/lançamento). F inicia em paralelo antes
de novas simulações que dependam de regras inéditas; UI/arte/produção também
paralelas, sem aguardar o encerramento econômico. A homologação é contínua e não
apenas a etapa final. Não aprovar backlog por inferência.
```

```
**Fora do MVP ou escopo não confirmado:** Mega/estágios superiores,
IceDevimon/DemiDevimon e outras linhas, SS/SSS, Jogress adicionais, Alpha e
outros sistemas herdados não ratificados, recompensas de coleções temáticas,
aquisição de Tamers, incubadoras extras, descarte de Digimon,
comércio/marketplace/RMT, Cash Shop/moeda premium e benefício pago de offline,
PvP/multiplayer de produção e plataformas além do foco móvel. Sem obrigações
diárias ou sequência de login. Não incluir como bloqueio do MVP sem mudança
explícita de escopo. Nome oficial do projeto e situação da
licença/ativos/plataformas a confirmar com a equipe, sem presunção de aprovação
legal.
```

```
**Histórico:** 08/12/2026 — rev.0.51, consolidação das fichas e regras
aprovadas; sem alteração de simulador.
```

