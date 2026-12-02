# Projeto Digimon — Game Design Consolidado

**Revisão de transição 0.3 | 01/12/2026**  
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

**Candidatos herdados:** RPG idle de navegador, computador e celular, farm automático como loop central, bosses/dungeons mais longos, PvP e multiplayer, otimização e tempo investido relevantes. Confirmar se a visão permanece.

**Princípio de design recomendado para reaproveitamento:** o poder é inerente ao personagem; a dificuldade é inerente ao desafio. O conteúdo não deve alterar arbitrariamente o dano de uma ação em condições idênticas. O FRC global havia sido descartado e não é reintroduzido nesta transição.

## 3. Combate — regras confirmadas para Digimon

- Tempo real; equipe de três Digimon. O jogador organiza livremente a ordem, que influencia a sequência de skills, o posicionamento e a seleção de alvos; slot 1 é a linha de frente/alvo prioritário; regras de alvo alternativas, após derrota e por habilidade ainda em aberto.
- Básicos automáticos e independentes, com temporizador individual. A quantidade de energia por básico pode variar entre Digimon; energia por ação básica, não por hit ou alvo, no MVP em combates com energia. Passivas futuras podem alterar essa regra.
- Durante toda a sequência, todos os básicos aliados ficam suspensos. Inimigos continuam atacando, exceto quando uma habilidade impede sua ação. Após a sequência, temporizadores dos básicos aliados são reiniciados (progresso anterior perdido). Sobreviventes continuam após derrotas; slots derrotados são ignorados na sequência.
- Existem ataques básicos e habilidades especiais (skills).
- Cada Digimon possui uma habilidade especial correspondente ao seu estágio de evolução.
- No combate com skills, cada ação básica gera energia para uma barra compartilhada pela equipe, não para uma barra individual.
- Farm contínuo MVP: somente ataques básicos, sem skills; desativar geração de energia no farm é recomendação pendente. Encontros de boss ocasionais e skills reduzidas no farm são ideias futuras, não escopo confirmado do MVP.
- Ao encher a barra, consome-se toda a energia acumulada uma única vez e ativa-se a sequência de skills: primeiro Digimon, segundo Digimon, terceiro Digimon, nessa ordem.
- Não é preciso recarregar a barra entre skills. A energia volta a acumular após a conclusão da sequência, por meio de ataques básicos, e o ciclo se repete.
- A existência de SPD e seu funcionamento estão em aberto.
- O conjunto de atributos será redefinido. Não se pressupõe VIT/FOR/DEF/POT/RES/AGI.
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
| AGI reduz básico e cooldown | Substituído/pendente: SPD pode ou não existir; não assumir redução direta do intervalo de skills. |
| Sem restauração automática de HP entre ondas, poções e cura | Candidato herdado a reconfirmar. |
| Alvos, aggro, posição e múltiplos inimigos | Slot 1 é alvo prioritário; demais critérios, exceções e regras de múltiplos inimigos a detalhar. |

### 4.1. Questões operacionais sensíveis

- Geração de energia por ação básica confirmada no MVP; não multiplicar por hits/alvos. Passivas futuras podem premiar múltiplos alvos. Condição de geração em caso de erro, fontes de variação e excesso da barra em aberto.
- Todos os básicos aliados param durante a sequência; inimigos continuam agindo salvo efeitos impeditivos; reiniciar temporizadores aliados ao final, perdendo o progresso acumulado. Duração de skills, relógio de efeitos, morte durante execução e resolução de ações simultâneas ainda pendentes.
- Digimon derrotado não gera energia nem executa skill; sobreviventes continuam. Alvo após morte do slot 1 (proposta: próximo slot vivo), renascimento e cancelamento de skill já iniciada a definir.
- Farm MVP só com básicos; HP entre ondas, cura/recuperação sem skill, energia acumulada e comportamento da barra em transições entre conteúdos a decidir. Proposta: sem geração de energia no farm e iniciar combate avançado com barra vazia; não aprovada. Fim do combate no meio da sequência ainda pendente.
- Bosses ocasionais no farm e versões reduzidas de skills são possibilidades futuras, não requisitos do MVP. Regras de gatilho e ativação manual/automática nesses encontros em aberto.

## 5. SPD e economia de energia

SPD está em aberto. No novo sistema, se SPD aumentar a frequência de básicos, também aumenta a energia gerada por segundo e, portanto, pode acelerar as skills de toda a equipe. O valor de SPD passa a ser coletivo, além do DPS pessoal. Seu balanceamento deve preceder a escolha do conjunto de atributos. Três modelos candidatos: (A) intervalos próprios por forma sem SPD; (B) SPD controla frequência dos básicos, gerando mais energia indiretamente; (C) SPD controla frequência de básicos, mas a geração é compensada/normalizada para reduzir o ganho coletivo. Não há escolha aprovada.

Exemplo exclusivamente ilustrativo: barra de 120, 10 de energia por básico, três Digimon com intervalo de 2 s, primeiro acerto após um intervalo completo, sem interrupções. A barra enche em 8 s. Se um deles atacar a cada 1 s, a barra enche em 6 s. Com sequência fixa de 3 s e reinício dos temporizadores a cada ciclo, o ciclo seria 11 s vs. 9 s, respectivamente. Sem afirmar que esses números são parâmetros do jogo.

## 6. Atributos — redefinição

Confirmado: distinguir ataques básicos/físicos e habilidades especiais. No MVP, os básicos escalam em um atributo ofensivo exclusivo (nome provisório ATK); cada skill usa um único atributo de poder de habilidade (nome provisório SKP), dedicado à magnitude/duração de seus efeitos, inclusive dano, cura, escudo e debuff. No futuro, outras Características podem contribuir, como DEF no escudo. Não presumir que tipo de dano e escalador sejam permanentemente inseparáveis.

Proposta de conjunto mínimo: HP (sobrevivência), ATK (dano de básicos), SKP (potência de skills) e DEF (mitigação de dano de básicos e skills). Alternativa: duas defesas independentes para os dois canais de dano. Recomenda-se DEF única no MVP: reduz atributos e especializações defensivas mortas no farm, que não utiliza skills aliadas; preserva a distinção de origem de dano e os escaladores ofensivos. Duas defesas permitem contrajogo e especialização, mas requerem utilidade nos diferentes conteúdos. Decisão de DEF única ou dupla, nomenclatura, SPD e peso do orçamento continuam pendentes. SPD permanece em aberto; intervalo e energia por ação podem ser propriedades da forma, sem atributo adicional. HP como nome/valor de vida máxima é candidato, não conversão aprovada.

SKP deve usar curvas por efeito: dano/cura/escudo podem começar proporcionais; intensidade e duração de debuffs devem ser limitadas e calibradas (evitar redução superior a 100%, duração permanente e controle infinito). Não definir valores universais ainda. Categorias/afinidades da franquia constituem sistema separado, não aprovado. Orçamento universal e distribuição percentual por forma continuam candidatos.

## 7. Raridade — eliminada

Confirmado: eliminar Raridade dos personagens. Remover categorias Comum/Raro/Lendário e multiplicador R das fórmulas ativas. Não redistribuir automaticamente o bônus perdido para Qualidade ou Evolução. A eliminação da raridade dos Digimon não determina a raridade de itens, a dificuldade de obtenção de espécies ou as diferenças de poder entre formas; esses tópicos estão em aberto. A justificativa anterior de Qualidade superar Raridade em impacto matemático deixa de se aplicar.

## 8. Qualidade — mantida, reformulação pendente

No Idle Piece, Qualidade era individual, imutável, global e determinada na obtenção, com multiplicadores D 0,75 / C 0,875 / B 1,00 / A 1,125 / S 1,25. Mantinha diferença relativa constante e absoluta crescente. A existência de Qualidade foi reconfirmada (Digi-Q1), mas sua mecânica será reformulada; nenhuma regra ou multiplicador anterior foi ratificado. Sem Raridade, torna-se uma possível fonte permanente de diferenciação relevante; avaliar se unidades da mesma espécie/forma terão variação individual, se será imutável, se afeta evolução, obtenção e investimento. A diferença S/D de 66,67% era referência antiga e pode ser excessiva ou desejável dependendo das novas fontes de poder. Não assumir multiplicador global Q até a reformulação; Q é apenas um símbolo candidato.

## 9. Evolução — escopo MVP confirmado

- Obtenção por ovos, dos quais nascem Digimon Rookie. No MVP, estágios Rookie → Champion → Ultimate (três estágios jogáveis); estágios anteriores/posteriores não integram o escopo confirmado.
- Evolução permanente, preserva nível; requisitos de nível e item específico (detalhes, limiares, consumo e vínculo do item ainda a definir). Requisitos de missão, como derrotar X bosses com o Digimon, são possibilidades pós-MVP/beta.
- Diferentes caminhos podem convergir para a mesma forma. Mesma forma, nível e demais variáveis iguais (incluindo futura Qualidade) produzem Digimon idênticos em atributos/funcionamento; o caminho não concede bônus próprio. Não confundir histórico de missão/requisitos com poder natural.
- Recomenda-se separar definição da forma (atributos, básico, energia, skill), grafo de evoluções (origem/destino/requisitos) e instância (nível, XP, Qualidade e forma atual). Recalcular atributos a partir da forma atual e variáveis da instância é candidato coerente com independência do caminho; tratamento de XP parcial, equipamento e mudança de função a detalhar.
- Modelo de poder por estágio: candidato a definir, sem importar bônus anteriores ou fixar multiplicadores. Quantidade de ramificações, dificuldade de obtenção e detalhes de requisitos pendentes.

## 10. Progressão, equilíbrio e composição

Confirmado (Digi-P1): nível individual ilimitado na casa de centenas de milhares. Candidatos herdados: nível de conta independente, XP em combate, ganhos automáticos, curva de poder polinomial deslocada K=50 e P=1,5, tempo de obtenção de níveis relativamente constante com desaceleração gradual, PvP de alto nível mais longo que início. Os demais parâmetros ainda não foram reconfirmados para Digimon. A curva de XP ainda não existia. A curva de poder deverá ser analisada em conjunto com o significado da evolução e o teto/escala de níveis.

Trindade Tanque/DPS/Suporte reconfirmada; confirmar se obrigatória (um de cada) no farm e demais modalidades, ou apenas funções formais. Farm sem skills exige verificar utilidade do suporte e sustentação entre ondas. Cura, escudos e debuffs por skill foram explicitamente contemplados; detalhes, críticos, equipamentos, PvP/multiplayer e viabilidade de formas iniciais no endgame continuam a reconfirmar. Uma skill de preparação pode beneficiar skills seguintes; geradores de energia são úteis nos combates com skills.

## 11. Fórmulas — situação de migração

- Orçamento natural: candidato B = B0 × G(N) × E × Q (sem R); E e Q são conceitos confirmados, mas sua aplicação matemática depende de definição. Distribuição C_i = B × D_i, soma D_i = 1, número de atributos variável.
- Curva G(N) antiga: candidata, não aprovada para Digimon.
- Escalonamento universal X = soma(C_i × S_i): estrutura reaproveitável para o futuro; MVP usa ATK exclusivamente em básicos e SKP exclusivamente em skills (siglas provisórias). Curvas de intensidade/duração por efeito ainda pendentes.
- Mitigação hiperbólica por diferença relativa de níveis: candidata se os novos atributos e a progressão justificarem; não impor DEF/RES separados nem valores antigos; defesa única recomendada, ainda não aprovada.
- Normalização de AGI e fórmula temporal: suspensas; somente a estrutura de intervalo de básico pode ser avaliada se SPD existir. Cooldown individual de skills não é mais o gatilho.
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

- Energia por ação e intervalo de básico são parâmetros independentes. EPS = energia por ataque / intervalo; pode haver geradores de energia sem SPD. EPS mede fase de carga, não média de todo o ciclo. SPD permanece em aberto; pode ser avaliado após testar ritmo e geração independentes.
- Sequência ocupa tempo da equipe inteira e não impede ações inimigas por padrão. Durações de skills são custo de oportunidade coletivo; controle, cura e ordem dos slots podem alterar exposição. Não impor duração a partir da animação; considerar tempo mecânico explícito. Nenhuma duração ou regra de controle nova aprovada.
- Exemplo ilustrativo: intervalo de 2 s para todos, energia por básico 10/10/10 vs 10/20/30, capacidade 120, primeiro acerto após um intervalo completo, sem interrupções. Carga em 8 s vs 4 s; com sequência de 3 s e mesmos pressupostos, ciclos de 11 s vs 7 s. Sem parâmetros de jogo definidos.
- Proposta inicial para SPD: prototipar intervalos e energia por ação independentes, sem assumir SPD como atributo, e comparar com modelo que inclua SPD antes de decidir. Não é decisão de exclusão.
- Preservar separação entre definição da forma, ligações evolutivas e instância. Não assumir cinco estágios ou multiplicadores antigos. Nível e item específico foram posteriormente confirmados para as evoluções do MVP. Qualidade será tratada em etapa específica.
- Prioridade: fechar regras de combate que influenciam atributos, depois evolução/Qualidade e novo conjunto de atributos; não definir valores universais ainda.

### 12.3. Pendências prioritárias da revisão 0.3

- A1: DEF única para básicos e skills (recomendação) ou duas defesas?
- A2: SPD como atributo progressivo ou intervalo individual por forma para o MVP? Energia por ação permanece independente, salvo efeitos explicitamente previstos.
- A3: trindade obrigatória (um de cada) também no farm ou apenas categorias funcionais?
- C11: como recuperar HP no farm sem skills? Definir persistência entre ondas, recuperação, e eventual uso de poções (não confirmado).
- C12: desativar geração de energia no farm e iniciar combate com skills com energia vazia? Proposta para evitar pré-carga; não aprovado.
- Após esses pontos: reformular Qualidade e definir orçamento/curva de nível/multiplicadores de estágio. Não assumir valores antigos.

## 13. Roadmap revisado

1. Fundamentos do combate: ataques básicos, sequência, barra e relógio de ações.
2. Identidade, aquisição e evolução dos Digimon: formas, ramificações, nível e Qualidade.
3. Conjunto de atributos e decisão sobre SPD; papéis e categorias de dano/afinidades.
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
