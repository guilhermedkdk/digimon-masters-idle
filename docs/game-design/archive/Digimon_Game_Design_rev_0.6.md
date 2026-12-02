# Projeto Digimon — Game Design Consolidado

**Revisão de transição 0.6 | 01/12/2026**  
**Predecessor:** Idle Piece — Game Design Consolidado, revisão 0.5 (25/11/2026).  
**Nome oficial do novo projeto:** em aberto.  
**Escopo:** migração da fundação de game design para Digimon; não é um GDD final.

## 1. Convenções e histórico

- **Confirmado:** informado explicitamente para o novo projeto.
- **Substituído/descartado:** incompatível com a nova direção; não implementar como regra vigente.
- **Candidato herdado:** solução anterior potencialmente reaproveitável, sujeita a confirmação.
- **Em aberto:** decisão ainda não tomada.
- **Proposta:** hipótese de design para investigação, não aprovação.

A revisão 0.5 do Idle Piece e sua compilação de fórmulas foram preservadas integralmente, com as revisões anteriores. As aprovações do projeto anterior não equivalem automaticamente a aprovações para Digimon. Este documento é a referência ativa da transição; a compilação `Digimon_Formulas_Universais_Transicao.md` registra a situação da matemática herdada.

## 2. Visão e escopo

**Confirmado:** o time decidiu migrar de One Piece para Digimon, como jogo de fã. Segundo o responsável, a equipe obteve permissão da Bandai e direitos de uso das imagens. O escopo da permissão não foi verificado aqui; regras anteriores de RMT, comércio e monetização não devem ser presumidas autorizadas nem mantidas automaticamente. Não se está avaliando juridicamente a licença neste documento.

**Confirmado:** foco em jogo idle de celular. **Candidatos herdados:** navegador/computador, farm automático como loop central, bosses/dungeons mais longos, PvP e multiplayer, otimização e tempo investido relevantes. Confirmar se a visão permanece.

**Princípio de design recomendado para reaproveitamento:** o poder é inerente ao personagem; a dificuldade é inerente ao desafio. O conteúdo não deve alterar arbitrariamente o dano de uma ação em condições idênticas. O FRC global havia sido descartado e não é reintroduzido nesta transição.

## 3. Combate — regras confirmadas para Digimon

- Tempo real; equipe de três Digimon. O jogador organiza livremente a ordem, que influencia a sequência de skills, o posicionamento e a seleção de alvos; slot 1 é a linha de frente/alvo prioritário; regras de alvo alternativas, após derrota e por habilidade ainda em aberto.
- Básicos automáticos e independentes, com temporizador individual. A quantidade de energia por básico pode variar entre Digimon; energia por ação básica, não por hit ou alvo, no MVP em combates com energia. Passivas futuras podem alterar essa regra.
- Durante toda a sequência, todos os básicos aliados ficam suspensos. Inimigos continuam atacando, exceto quando uma habilidade impede sua ação. Após a sequência, temporizadores dos básicos aliados são reiniciados (progresso anterior perdido). Sobreviventes continuam após derrotas; slots derrotados são ignorados na sequência.
- Existem ataques básicos e habilidades especiais (skills).
- Cada Digimon possui uma habilidade especial correspondente ao seu estágio de evolução.
- No combate com skills, cada ação básica gera energia para uma barra compartilhada pela equipe, não para uma barra individual.
- Farm contínuo MVP: somente ataques básicos, sem skills; geração de energia desativada; combate com skills começa com barra vazia. Encontros de boss ocasionais e skills reduzidas no farm são ideias futuras, não escopo confirmado do MVP.
- Ao encher a barra, consome-se toda a energia acumulada uma única vez e ativa-se a sequência de skills: primeiro Digimon, segundo Digimon, terceiro Digimon, nessa ordem.
- Não é preciso recarregar a barra entre skills. A energia volta a acumular após a conclusão da sequência, por meio de ataques básicos, e o ciclo se repete.
- SPD fora do MVP. Intervalo de ataque listado na ficha da espécie/forma ou instância; energia por ação é parâmetro independente.
- Quatro atributos aprovados para MVP: HP, ATK, SKP e DEF única para básicos e skills. Funções Tanque/DPS/Suporte são classificações; composição livre.
- Ângulo de visualização em aberto.

```mermaid
flowchart TD
  A[Ataques básicos dos três Digimon] --> B[Barra compartilhada]
  B --> C{Energia completa?}
  C -->|Não| A
  C -->|Sim| D[Consumo único da energia]
  D --> E[Skill do slot 1]
  E --> F[Skill do slot 2]
  F --> G[Skill do slot 3]
  G --> H[Retomar acumulação de energia]
  H --> A
```

O gatilho descrito é automático ao encher a barra; confirmar regras de concorrência e se haverá controle manual opcional. Básicos aliados e geração de energia ficam suspensos durante a sequência; inimigos continuam agindo, salvo efeitos impeditivos. Regras de concorrência, relógio de efeitos e morte durante a própria execução da skill ainda em aberto.

## 4. Regras substituídas e decisões operacionais

| Regra do Idle Piece | Situação no projeto Digimon |
| --- | --- |
| Cooldown individual como gatilho de skills | Substituído por energia compartilhada e sequência coletiva. Não há cooldown individual confirmado. |
| Três a quatro skills por personagem | Substituído por uma skill especial correspondente ao estágio atual. |
| Prioridade de skills concorrentes | Ordem da equipe define a sequência; desempates de básicos e início da sequência ainda em aberto. |
| Pausa e retomada individual do básico (Modelo B) | Descartado para a sequência coletiva: reiniciar temporizadores ao final. |
| AGI reduz básico e cooldown | Fora do MVP: sem SPD, intervalo próprio na ficha do Digimon, skills por energia. |
| Sustentação entre ondas | Intervalo entre lutas com poções automáticas configuráveis; retorno à área inicial permite cura completa. |
| Alvos, aggro, posição e múltiplos inimigos | Slot 1 é alvo prioritário; demais critérios, exceções e regras de múltiplos inimigos a detalhar. |

### 4.1. Questões operacionais sensíveis

- Geração de energia por ação básica confirmada no MVP; não multiplicar por hits/alvos. Passivas futuras podem premiar múltiplos alvos. Condição de geração em caso de erro, fontes de variação e excesso da barra em aberto.
- Todos os básicos aliados param durante a sequência; inimigos continuam agindo salvo efeitos impeditivos; reiniciar temporizadores aliados ao final, perdendo o progresso acumulado. Duração de skills, relógio de efeitos, morte durante execução e resolução de ações simultâneas ainda pendentes.
- Digimon derrotado não gera energia nem executa skill; sobreviventes continuam. Alvo após morte do slot 1 (proposta: próximo slot vivo), renascimento e cancelamento de skill já iniciada a definir.
- Farm MVP só com básicos, sem energia; combates com skills começam com barra vazia. Intervalo entre lutas permite poções automáticas; jogador pode sair de combate a qualquer momento e retornar à área inicial, onde a equipe é completamente curada. Persistência de HP fora da recuperação prevista é pressuposto de trabalho coerente, ainda a formalizar. Consumo, limiares, duração do intervalo, ressuscitação, consequências da saída e fim do combate no meio da sequência estão em aberto.
- Bosses ocasionais no farm e versões reduzidas de skills são possibilidades futuras, não requisitos do MVP. Regras de gatilho e ativação manual/automática nesses encontros em aberto.

## 5. SPD e economia de energia

Confirmado (A2): SPD fora do MVP. O intervalo entre básicos consta diretamente na ficha da espécie/forma ou do Digimon individual. Energia por ataque permanece independente e variável. Não presumir que intervalo ou energia escalam com nível ou tamanho; origem de variações individuais e efeitos temporários a definir. SPD poderá ser reconsiderado pós-MVP. EPS é indicador derivado, não atributo.

Exemplo exclusivamente ilustrativo: barra de 120, 10 de energia por básico, três Digimon com intervalo de 2 s, primeiro acerto após um intervalo completo, sem interrupções. A barra enche em 8 s. Se um deles atacar a cada 1 s, a barra enche em 6 s. Com sequência fixa de 3 s e reinício dos temporizadores a cada ciclo, o ciclo seria 11 s vs. 9 s, respectivamente. Sem afirmar que esses números são parâmetros do jogo.

## 6. Atributos — redefinição

Confirmado: distinguir ataques básicos/físicos e habilidades especiais. No MVP, os básicos escalam em um atributo ofensivo exclusivo (nome provisório ATK); cada skill usa um único atributo de poder de habilidade (nome provisório SKP), dedicado à magnitude/duração de seus efeitos, inclusive dano, cura, escudo e debuff. No futuro, outras Características podem contribuir, como DEF no escudo. Não presumir que tipo de dano e escalador sejam permanentemente inseparáveis.

Confirmado (A1): HP (vida máxima), ATK (dano de básicos), SKP (potência de skills) e DEF (mitigação de básicos e skills). DEF única, sem SDEF/RES no MVP. SPD fora do MVP (A2). Intervalo de básico e energia por ação são propriedades de combate independentes do conjunto de quatro atributos. Peso orçamentário, curva e parâmetros de crescimento/mitigação ainda candidatos.

SKP deve usar curvas por efeito: dano/cura/escudo podem começar proporcionais; intensidade e duração de debuffs devem ser limitadas e calibradas (evitar redução superior a 100%, duração permanente e controle infinito). Não definir valores universais ainda. Categorias/afinidades da franquia constituem sistema separado, não aprovado. Orçamento universal e distribuição percentual por forma continuam candidatos.

## 7. Raridade — eliminada

Confirmado: eliminar Raridade dos personagens. Remover categorias Comum/Raro/Lendário e multiplicador R das fórmulas ativas. Não redistribuir automaticamente o bônus perdido para Qualidade ou Evolução. A eliminação da raridade dos Digimon não determina a raridade de itens, a dificuldade de obtenção de espécies ou as diferenças de poder entre formas; esses tópicos estão em aberto. A justificativa anterior de Qualidade superar Raridade em impacto matemático deixa de se aplicar.

## 8. Qualidade — classificação, aprimoramento e tamanho

### 8.1. Regras confirmadas (Q2–Q13)

- Ovos D, C, B, A, S: classificação imutável, determina faixa inicial; faixas podem se sobrepor. Não existe bônus direto pela letra, nem reclassificação do item.
- Investimento antes da eclosão eleva o limite inferior, preservando o superior. Aprimoramento até +10, quando o tamanho máximo da classe é garantido. Amplitude inicial de 40 pontos percentuais e incremento de 4 pp por aprimoramento aprovados; limites por classe são candidatos.
- Falha e possibilidade de destruição do ovo devem integrar a visão do MVP para testar funcionamento e frustração; viabilidade técnica poderá ser reavaliada. Falha comum mantém nível. Destruição é possível a partir de uma etapa a definir; os primeiros aprimoramentos não têm chance de destruição. Proteção de ovo pode converter destruição em regressão de um nível. Probabilidades, custos e consumo do item ainda não definidos.
- Tamanho final na escala global de 80% a 180%; multiplicador direto e uniforme de HP, ATK, SKP e DEF naturais: q(s)=s/100, com s expresso em pontos percentuais. Não utilizar lambda nem ponderações diferentes por atributo.
- Tamanho preservado após evolução; representação visual do tamanho confirmada. Forma atual, nível, tamanho e demais variáveis iguais implicam equivalência mecânica, independentemente da classificação original ou caminho evolutivo.
- Tamanho após eclosão: preferência por imutabilidade, decisão provisória. Alterações pós-eclosão poderiam esvaziar o incentivo de aprimoramento pré-eclosão.
- O antigo multiplicador de Qualidade D–S do Idle Piece (0,75–1,25) está descartado. A inspiração em DMO é baseada no relato do usuário, sem verificação externa de suas regras.

### 8.2. Modelo matemático e propostas de balanceamento

Separar grade g (fixa), nível de aprimoramento u (0 a 10) e tamanho individual s. Amplitude inicial confirmada de 40 pp; incremento de 4 pp. L(g,u)=L_g+4u, U(g,u)=U_g=L_g+40; amplitude restante=40-4u. O nível de aprimoramento não é o nível de combate.

Faixas candidatas (espaçamento regular de 15 pp entre limites inferiores, proposta para validação):

| Grade | +0 | +5 | +10 |
| --- | --- | --- | --- |
| D | 80–120 | 100–120 | 120 |
| C | 95–135 | 115–135 | 135 |
| B | 110–150 | 130–150 | 150 |
| A | 125–165 | 145–165 | 165 |
| S | 140–180 | 160–180 | 180 |

As faixas vizinhas se sobrepõem em 25 pp; D/S não se encostam (120 < 140), D/A e C/S também não. A tabela anterior de largura 50 pp e incremento 5 pp está substituída. Sorteio uniforme confirmado (Q13); a precisão permanece aberta. Para tamanhos inteiros inclusivos, média=(L+U)/2, chance de teto=1/(U-L+1). Em +10, resultado determinístico. Cada aprimoramento aumenta a média esperada em 2 pp.

Conversão confirmada: C_nat(s)=C_nat(100)*s/100 para cada um dos quatro atributos. Ex.: tamanho 180 tem 2,25 vezes os atributos de tamanho 80, demais fatores iguais; poder efetivo não é necessariamente proporcional, pois DEF e HP interagem. A integração ao orçamento ainda é candidata. Não multiplicar duas vezes nem somar bônus da grade ou upgrade. Proposta: intervalo, energia por ataque, coeficientes, execução e hitbox não recebem multiplicador automático de tamanho; confirmar se necessário. Escala visual por espécie deve preservar legibilidade.

### 8.3. Aprimoramento com risco e proteção — regras confirmadas e pendências

Para cada tentativa de u para u+1: sucesso (p_s), falha comum (p_f), destruição (p_d), probabilidades mutuamente exclusivas e soma 1. Sucesso sobe um nível; falha mantém nível; destruição remove o ovo sem proteção ou reduz o nível atual em 1 com proteção (piso 0). Exemplo: +7 tentando +8, resultado destrutivo protegido leva a +6. Proteção não altera probabilidades, apenas a consequência destrutiva. A proteção fica disponível quando existe risco de destruição. Primeiras etapas sem destruição; em torno de +5 foi exemplo de possível início, não limiar aprovado. Não há garantia de alcançar +10; a garantia é do tamanho ao alcançar +10.

Proposta operacional: escolher proteção antes da tentativa e consumir somente se impedir destruição, mantendo custo normal de materiais em toda tentativa; alternativa de consumo por tentativa permanece aberta. Taxas de sucesso/falha/destruição, custos e obtenção de proteções a definir. Sem proteção e com falhas independentes sem regressão, chance de superar uma etapa antes da destruição é p_s/(p_s+p_d); chance de +10 é produto das etapas. Com proteção e regressão, não usar o produto: modelar transições entre níveis (cadeia de Markov), incluindo estoque/uso de proteção se limitado. Proteção integral em todas as etapas destrutivas elimina perda do ovo por aprimoramento, mas não garante custo finito máximo; com taxas fixas positivas de sucesso e proteção ilimitada, +10 é atingido com probabilidade 1 no limite de tentativas. Registrar custos, regressões, destruições, uso de proteção e desistências para avaliar frustração e economia. Ver fórmulas de transição para detalhes.

### 8.4. Pendências

Limites exatos por classe (tabela candidata), precisão de sorteio (uniformidade aprovada), probabilidades e custos por etapa/classificação, primeiro nível com destruição, consumo e obtenção de proteção, distribuição de classes e espécies na obtenção, permanência pós-eclosão definitiva, escala visual e colisões, regras de obtenção dos materiais. Não confundir grade do ovo com Raridade de Digimon (eliminada).

## 9. Evolução — escopo MVP confirmado

- Obtenção por ovos, dos quais nascem Digimon Rookie. No MVP, estágios Rookie → Champion → Ultimate (três estágios jogáveis); estágios anteriores/posteriores não integram o escopo confirmado.
- Evolução permanente, preserva nível; requisitos de nível e item específico (detalhes, limiares, consumo e vínculo do item ainda a definir). Requisitos de missão, como derrotar X bosses com o Digimon, são possibilidades pós-MVP/beta.
- Diferentes caminhos podem convergir para a mesma forma. Mesma forma, nível e demais variáveis iguais (incluindo tamanho) produzem Digimon idênticos em atributos/funcionamento; o caminho não concede bônus próprio. Não confundir histórico de missão/requisitos com poder natural.
- Recomenda-se separar definição da forma (atributos, básico, energia, skill), grafo de evoluções (origem/destino/requisitos) e instância (nível, XP, tamanho e forma atual). Recalcular atributos a partir da forma atual e variáveis da instância é candidato coerente com independência do caminho; tratamento de XP parcial, equipamento e mudança de função a detalhar.
- Modelo de poder por estágio: candidato a definir, sem importar bônus anteriores ou fixar multiplicadores. Quantidade de ramificações, dificuldade de obtenção e detalhes de requisitos pendentes.

## 10. Progressão, equilíbrio e composição

Confirmado (Digi-P1): nível individual ilimitado na casa de centenas de milhares. Candidatos herdados: nível de conta independente, XP em combate, ganhos automáticos, curva de poder polinomial deslocada K=50 e P=1,5, tempo de obtenção de níveis relativamente constante com desaceleração gradual, PvP de alto nível mais longo que início. Os demais parâmetros ainda não foram reconfirmados para Digimon. A curva de XP ainda não existia. A curva de poder deverá ser analisada em conjunto com o significado da evolução e o teto/escala de níveis.

Trindade Tanque/DPS/Suporte como classificação funcional; composição livre confirmada (A3), sem obrigatoriedade de um de cada, inclusive farm. Farm sem skills admite equipes especializadas; resistência pode reduzir consumo de poções. Avaliar XP/h, custo de poções e eficiência líquida separadamente. Cura, escudos e debuffs por skill foram explicitamente contemplados; detalhes, críticos, equipamentos, PvP/multiplayer e viabilidade de formas iniciais no endgame continuam a reconfirmar. Uma skill de preparação pode beneficiar skills seguintes; geradores de energia são úteis nos combates com skills.

## 11. Fórmulas — situação de migração

- Orçamento natural: candidato B = B0 × G(N) × E × Q (sem R); E permanece pendente; Q=q(s)=s/100 é a conversão direta confirmada. O orçamento e a integração de E permanecem candidatos; não multiplicar tamanho duas vezes. Distribuição C_i = B × D_i, soma D_i = 1, quatro atributos no MVP.
- Curva G(N) antiga: candidata, não aprovada para Digimon.
- Escalonamento universal X = soma(C_i × S_i): estrutura reaproveitável para o futuro; MVP usa ATK exclusivamente em básicos e SKP exclusivamente em skills (siglas provisórias). Curvas de intensidade/duração por efeito ainda pendentes.
- Mitigação hiperbólica por diferença relativa de níveis: candidata se os novos atributos e a progressão justificarem; não impor DEF/RES separados nem valores antigos; DEF única confirmada; fórmula e parâmetros pendentes.
- Normalização de AGI e fórmula temporal: fora do MVP, sem SPD; intervalo de básico é propriedade individual. Cooldown individual de skills não é mais o gatilho.
- Cura/escudo e DPS/TTK: estruturas condicionais a efeitos e regras que ainda serão definidos. DPS de básico isolado não é DPS da equipe.
- Novo modelo candidato de geração de energia: soma da energia gerada por unidade de tempo por cada Digimon. A taxa e o tempo de carregamento são aproximações contínuas, não fórmula de resolução aprovada.

Ver a compilação matemática de transição para detalhes. A matemática do Idle Piece permanece disponível no arquivo histórico, mas não é a referência operacional do jogo Digimon.

## 12. Registro de alinhamentos (primeira rodada)

| ID | Resposta / decisão |
| --- | --- |
| Digi-C1 | Sim: básicos automáticos e independentes, com temporizador próprio. |
| Digi-C2 | Sim: todos os básicos aliados param; inimigos continuam atacando, salvo habilidades impeditivas. |
| Digi-C3 | Varia a energia por ataque; origem e eventos de geração ainda não definidos. |
| Digi-C4 | Sim: ordem livre e influencia sequência, posicionamento e alvos. |
| Digi-E1 | Evoluções permanentes, nível preservado. |
| Digi-P1 | Níveis ilimitados, escala de centenas de milhares mantida. |
| Digi-Q1 | Qualidade mantida, porém será reformulada. |

### 12.1. Segunda rodada — respostas confirmadas

| ID | Decisão |
| --- | --- |
| Digi-C5 | Slot 1 é alvo prioritário/linha de frente. |
| Digi-C6 | Sobreviventes continuam; skill de derrotado é ignorada. |
| Digi-C7 | Farm MVP apenas básicos. Skills reduzidas e bosses ocasionais são possibilidades futuras. HP e energia entre encontros não foram definidos. |
| Digi-C8 | Reiniciar temporizadores dos básicos após sequência. |
| Digi-C9 | Energia por ação no MVP; passivas futuras podem premiar múltiplos alvos. |
| Digi-C10.1 | Separação de básicos/físicos e skills; escalador exclusivo para cada categoria no MVP; uma ou duas defesas a decidir. |
| Digi-C10.2 | Trindade mantida; obrigatoriedade por modalidade a confirmar. |
| Digi-E2 | Ovos → Rookie; Champion e Ultimate com requisitos de nível e item; missões pós-MVP; formas convergentes equivalentes sob mesmas variáveis. |

### 12.2. Implicações históricas da revisão 0.2 (subordinadas às decisões 0.3)

- Energia por ação e intervalo de básico são parâmetros independentes. EPS = energia por ataque / intervalo; pode haver geradores de energia sem SPD. EPS mede fase de carga, não média de todo o ciclo. SPD estava em aberto nessa revisão histórica; foi excluído do MVP na 0.4.
- Sequência ocupa tempo da equipe inteira e não impede ações inimigas por padrão. Durações de skills são custo de oportunidade coletivo; controle, cura e ordem dos slots podem alterar exposição. Não impor duração a partir da animação; considerar tempo mecânico explícito. Nenhuma duração ou regra de controle nova aprovada.
- Exemplo ilustrativo: intervalo de 2 s para todos, energia por básico 10/10/10 vs 10/20/30, capacidade 120, primeiro acerto após um intervalo completo, sem interrupções. Carga em 8 s vs 4 s; com sequência de 3 s e mesmos pressupostos, ciclos de 11 s vs 7 s. Sem parâmetros de jogo definidos.
- Proposta inicial para SPD: prototipar intervalos e energia por ação independentes, sem assumir SPD como atributo, e comparar com modelo que inclua SPD antes de decidir. Não é decisão de exclusão.
- Preservar separação entre definição da forma, ligações evolutivas e instância. Não assumir cinco estágios ou multiplicadores antigos. Nível e item específico foram posteriormente confirmados para as evoluções do MVP. Qualidade será tratada em etapa específica.
- Prioridade: fechar regras de combate que influenciam atributos, depois evolução/Qualidade e novo conjunto de atributos; não definir valores universais ainda.

### 12.3. Pendências históricas da revisão 0.3 (resolvidas na 0.4)

- A1: DEF única para básicos e skills (recomendação) ou duas defesas?
- A2: SPD como atributo progressivo ou intervalo individual por forma para o MVP? Energia por ação permanece independente, salvo efeitos explicitamente previstos.
- A3: trindade obrigatória (um de cada) também no farm ou apenas categorias funcionais?
- C11: como recuperar HP no farm sem skills? Definir persistência entre ondas, recuperação, e eventual uso de poções (não confirmado).
- C12: desativar geração de energia no farm e iniciar combate com skills com energia vazia? Proposta para evitar pré-carga; não aprovado.
- Após esses pontos: reformular Qualidade e definir orçamento/curva de nível/multiplicadores de estágio. Não assumir valores antigos.

### 12.4. Terceira rodada — revisão 0.4

| ID | Decisão |
| --- | --- |
| Digi-A1 | HP, ATK, SKP, DEF única aprovados no MVP. |
| Digi-A2 | Sem SPD no MVP; intervalo de ataque na ficha da espécie/Digimon. |
| Digi-A3 | Trindade apenas funcional; composição de três Digimon livre. |
| Digi-C11 | Intervalo entre lutas, poções automáticas; saída a qualquer momento para área inicial com cura completa dos Digimon. |
| Digi-C12 | Sem energia no farm; combate com skills começa com barra vazia. |
| Digi-Q2 | Ovos D–S têm faixa de tamanho inicial; investimento eleva limite inferior, mantém superior; tamanho impacta atributos. Faixas, passo e conversão ainda abertos. |

### 12.5. Quarta rodada — revisão 0.5

| ID | Decisão |
| --- | --- |
| Digi-Q3 | Grade do ovo imutável; faixas sobrepostas e equivalência pelo tamanho final. |
| Digi-Q4 | Falha e destruição desejadas já no MVP para avaliar frustração e viabilidade; taxas e regras pendentes. |
| Digi-Q5 | Aprimoramento até +10 garante tamanho máximo daquela classe se alcançado. |
| Digi-Q6 | Preferência por tamanho imutável pós-eclosão; não definitivo. |
| Digi-Q7 | Preservar tamanho na evolução. |
| Digi-Q8 | Mesma forma, nível, tamanho e demais variáveis iguais: equivalência independente do ovo. |
| Digi-Q9 | Tamanho 80–180% multiplica uniformemente os quatro atributos; sem lambda. |
| Digi-Q10 | Tamanho representado visualmente. |

### 12.6. Quinta rodada — revisão 0.6

| ID | Decisão |
| --- | --- |
| Digi-Q11 | Amplitude 40 pp e incremento 4 pp até +10; reduzir sobreposição e separar D de S. Limites por grade propostos, não aprovados. |
| Digi-Q12 | Sucesso +1, falha mantém, destruição perde ovo; item de proteção converte destruição em regressão de 1 nível. Início do risco e consumo do item pendentes. |
| Digi-Q13 | Sorteio uniforme dentro da faixa disponível; precisão pendente. |

Qualidade tem regras suficientes para avançar; calibrar taxas e custos com economia e testes. Próxima etapa: orçamento natural, curva de nível e evolução.

### 12.7. Proposta de trabalho — orçamento e progressão (não aprovada)

Reaproveitar B0=200, G(N)=(1+(N-1)/50)^1,5 e distribuição de quatro atributos somando 100%, com pesos iguais como candidato inicial. Considerar orçamento natural igual entre formas de mesmo estágio, nível e tamanho; identidade por distribuição, básico, energia e skill, e não por raridade. Esses parâmetros de ação não integram o orçamento numérico, mas precisam ser balanceados conjuntamente. Multiplicadores candidatos E_Rookie=1, E_Champion=1,5, E_Ultimate=2,25; em mesmo nível, um Ultimate de tamanho 80 e um Rookie de tamanho 180 têm o mesmo orçamento, não necessariamente o mesmo desempenho. Validar se evolução deve necessariamente superar tamanho ou se essa sobreposição é desejada. Curva de XP, níveis mínimos de evolução e eventuais diferenças de orçamento entre espécies ainda pendentes. Ganhos automáticos e equivalência de orçamento também requerem ratificação para Digimon.

## 13. Roadmap revisado

1. Fundamentos do combate: ataques básicos, sequência, barra e relógio de ações.
2. Identidade, aquisição e evolução dos Digimon: formas, ramificações, nível e Qualidade.
3. Atributos e SPD definidos; papéis funcionais sem restrição. Afinidades ainda em aberto.
4. Arquitetura matemática dos atributos e energia; reaproveitamento seletivo das fórmulas anteriores.
5. Arquitetura das skills (uma por forma), efeitos, alvos e ordem da sequência.
6. Primeiro trio de teste e inimigos; simulação de ciclos, farm, duração e balanceamento.

## 14. Histórico de revisões

| Data | Revisão | Mudanças |
| --- | --- | --- |
| 25/11/2026 | Idle Piece 0.5 | Fundação anterior e fórmulas consolidadas; preservada nos arquivos históricos. |
| 01/12/2026 | Digimon transição 0.1 | Nova franquia, remoção de Raridade, uma skill por estágio e energia coletiva; atributos/SPD em aberto; inventário de decisões herdadas e prioridades. |
| 01/12/2026 | Digimon transição 0.2 | Respostas Digi-C1–C4, E1, P1, Q1; ciclo coletivo, posição, energia variável, evolução permanente e nível preservado, progressão ilimitada, Qualidade a reformular; novas pendências e propostas. |
| 01/12/2026 | Digimon transição 0.3 | Respostas C5–C10 e E2: farm só básicos, reinício dos timers, energia por ação, trindade, escaladores exclusivos, três estágios por ovo e evolução, convergência de formas; proposta de DEF única e conjunto mínimo de atributos. |
| 01/12/2026 | Digimon transição 0.4 | A1–A3, C11–C12 e Q2: quatro atributos, DEF única, sem SPD, composição livre, recuperação e farm sem energia; Qualidade reformulada como classificação de ovo, aprimoramento e tamanho. |

| 01/12/2026 | Digimon transição 0.5 | Q3–Q10: grade imutável, aprimoramento +10 com risco, tamanho direto e uniforme 80–180%, preservação na evolução e representação visual; imutabilidade pós-eclosão provisória; propostas de risco e faixas. |
| 01/12/2026 | Digimon transição 0.6 | Q11–Q13: amplitude 40 pp, passo 4 pp, sorteio uniforme, proteção com regressão; tabela de faixas candidata; início da revisão de orçamento e progressão. |
