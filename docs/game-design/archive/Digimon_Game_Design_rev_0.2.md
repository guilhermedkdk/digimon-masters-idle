# Projeto Digimon — Game Design Consolidado

**Revisão de transição 0.2 | 01/12/2026**  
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

- Tempo real; equipe de três Digimon. O jogador organiza livremente a ordem, que influencia a sequência de skills, o posicionamento e a seleção de alvos; regras exatas de alvo ainda em aberto.
- Básicos automáticos e independentes, com temporizador individual. A quantidade de energia por básico pode variar entre Digimon; fontes da variação e regra por ação/hit/alvo em aberto.
- Durante toda a sequência, todos os básicos aliados ficam suspensos. Inimigos continuam atacando, exceto quando uma habilidade impede sua ação. Pausa, reinício ou avanço dos temporizadores aliados ainda não decidido.
- Existem ataques básicos e habilidades especiais (skills).
- Cada Digimon possui uma habilidade especial correspondente ao seu estágio de evolução.
- Cada ataque básico gera energia para uma barra compartilhada pela equipe, não para uma barra individual.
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

O gatilho descrito é automático ao encher a barra; confirmar regras de concorrência e se haverá controle manual opcional. Básicos aliados e geração de energia ficam suspensos durante a sequência; inimigos continuam agindo, salvo efeitos impeditivos. Regras de concorrência, relógio de efeitos e derrotas ainda em aberto.

## 4. Regras substituídas e decisões operacionais

| Regra do Idle Piece | Situação no projeto Digimon |
| --- | --- |
| Cooldown individual como gatilho de skills | Substituído por energia compartilhada e sequência coletiva. Não há cooldown individual confirmado. |
| Três a quatro skills por personagem | Substituído por uma skill especial correspondente ao estágio atual. |
| Prioridade de skills concorrentes | Ordem da equipe define a sequência; desempates de básicos e início da sequência ainda em aberto. |
| Pausa e retomada individual do básico (Modelo B) | Candidato a adaptar, não aprovado automaticamente para a sequência coletiva. |
| AGI reduz básico e cooldown | Substituído/pendente: SPD pode ou não existir; não assumir redução direta do intervalo de skills. |
| Sem restauração automática de HP entre ondas, poções e cura | Candidato herdado a reconfirmar. |
| Alvos, aggro, posição e múltiplos inimigos | Ordem da equipe influencia posicionamento e alvos; critérios concretos e múltiplos inimigos em aberto. |

### 4.1. Questões operacionais sensíveis

- Geração de energia: quantidade variável confirmada; depende de Digimon, forma, atributo ou modificador? Ao executar, acertar, por alvo atingido, por hit ou por ação? Críticos, esquiva e ataques em área alteram a geração? Proposta inicial: energia por ação básica bem-sucedida, fixa, não por alvo/hit/dano, para isolar a economia de energia; validar.
- Sequência: todos os básicos aliados param, inimigos continuam atacando salvo efeito impeditivo; acúmulo de energia suspenso. Definir temporizadores dos básicos, duração de buffs/debuffs, relógio de efeitos e interrupções da skill em curso.
- Excesso de energia: a descrição indica consumo total; confirmar descarte de excedente e ordem de resolução de ações simultâneas quando a barra enche.
- Digimon derrotado: pular sua skill, interromper a sequência ou outra regra? E se morrer durante a sequência? Equipe incompleta e renascimento ainda não definidos.
- Continuidade: energia, progresso dos básicos, HP e efeitos persistem entre ondas? Em farm curto, reset da energia pode impedir qualquer skill de ser usada. Se a energia persistir, decidir tratamento da sequência interrompida ao derrotar o último inimigo, e impedir exploração de pré-carregamento entre conteúdos quando necessário.
- Ordem dos slots: livre e influencia tanto sequência quanto posicionamento e alvos. Efeitos de preparação podem alterar skills posteriores; regras concretas de alvo e aggro ainda abertas.

## 5. SPD e economia de energia

SPD está em aberto. No novo sistema, se SPD aumentar a frequência de básicos, também aumenta a energia gerada por segundo e, portanto, pode acelerar as skills de toda a equipe. O valor de SPD passa a ser coletivo, além do DPS pessoal. Seu balanceamento deve preceder a escolha do conjunto de atributos. Três modelos candidatos: (A) intervalos próprios por forma sem SPD; (B) SPD controla frequência dos básicos, gerando mais energia indiretamente; (C) SPD controla frequência de básicos, mas a geração é compensada/normalizada para reduzir o ganho coletivo. Não há escolha aprovada.

Exemplo exclusivamente ilustrativo: barra de 120, 10 de energia por básico, três Digimon com intervalo de 2 s, primeiro acerto após um intervalo completo, sem interrupções. A barra enche em 8 s. Se um deles atacar a cada 1 s, a barra enche em 6 s. Com sequência fixa de 3 s e reinício dos temporizadores a cada ciclo, o ciclo seria 11 s vs. 9 s, respectivamente. Sem afirmar que esses números são parâmetros do jogo.

## 6. Atributos — redefinição

O conjunto de seis atributos anterior não está vigente. Antes de escolher siglas ou fórmulas, definir: tipos de dano e defesa (um ou múltiplos), identidade dos ataques básicos e skills, existência e função de SPD, papéis de equipe e efeitos, distinção entre atributos numéricos e categorias/afinidades do Digimon. Não confundir o atributo de combate (ex.: ATK) com categorias da espécie ou afinidades; se houver relações de vantagem, definir se são mecânicas separadas. Não se presume que qualquer sistema específico da franquia será implementado.

O orçamento universal com distribuição percentual por forma, custo igual por ponto e coeficientes individuais continua candidato. Não fixar 200 pontos, seis atributos, conversão de HP ou parâmetros numéricos antes da nova definição.

## 7. Raridade — eliminada

Confirmado: eliminar Raridade dos personagens. Remover categorias Comum/Raro/Lendário e multiplicador R das fórmulas ativas. Não redistribuir automaticamente o bônus perdido para Qualidade ou Evolução. A eliminação da raridade dos Digimon não determina a raridade de itens, a dificuldade de obtenção de espécies ou as diferenças de poder entre formas; esses tópicos estão em aberto. A justificativa anterior de Qualidade superar Raridade em impacto matemático deixa de se aplicar.

## 8. Qualidade — mantida, reformulação pendente

No Idle Piece, Qualidade era individual, imutável, global e determinada na obtenção, com multiplicadores D 0,75 / C 0,875 / B 1,00 / A 1,125 / S 1,25. Mantinha diferença relativa constante e absoluta crescente. A existência de Qualidade foi reconfirmada (Digi-Q1), mas sua mecânica será reformulada; nenhuma regra ou multiplicador anterior foi ratificado. Sem Raridade, torna-se uma possível fonte permanente de diferenciação relevante; avaliar se unidades da mesma espécie/forma terão variação individual, se será imutável, se afeta evolução, obtenção e investimento. A diferença S/D de 66,67% era referência antiga e pode ser excessiva ou desejável dependendo das novas fontes de poder. Não assumir multiplicador global Q até a reformulação; Q é apenas um símbolo candidato.

## 9. Evolução — redefinição prioritária

O sistema anterior de cinco estágios (três iniciais lineares por nível, dois finais ramificados por itens, escolha permanente, nível preservado, redistribuição retroativa) é histórico. Foram confirmadas para Digimon apenas a permanência da evolução e a preservação do nível (Digi-E1); demais regras seguem em aberto.

Confirmar: quais estágios estarão disponíveis e se o estágio inicial depende da espécie; caminhos ramificados desde cedo ou mais tarde; requisitos por nível, itens, condições de atributos ou outros; tratamento da experiência parcial ao evoluir; mudança de função e distribuição de atributos; skill vinculada à forma atual e possíveis efeitos passivos. Se diferentes origens alcançarem a mesma forma, definir se têm os mesmos valores naturais em condições equivalentes ou se o histórico influencia. A separação entre definição de forma, grafo de evolução e instância do jogador é recomendação reaproveitável. Se houver convergência, um grafo geral é mais flexível que uma árvore exclusiva por personagem inicial.

## 10. Progressão, equilíbrio e composição

Confirmado (Digi-P1): nível individual ilimitado na casa de centenas de milhares. Candidatos herdados: nível de conta independente, XP em combate, ganhos automáticos, curva de poder polinomial deslocada K=50 e P=1,5, tempo de obtenção de níveis relativamente constante com desaceleração gradual, PvP de alto nível mais longo que início. Os demais parâmetros ainda não foram reconfirmados para Digimon. A curva de XP ainda não existia. A curva de poder deverá ser analisada em conjunto com o significado da evolução e o teto/escala de níveis.

Trindade Tanque/DPS/Suporte era obrigatória em solo; no novo combate, uma skill de preparação no slot 1 pode aumentar o resultado das skills seguintes, e um Digimon rápido pode ser um gerador de energia. Confirmar se há funções formais, composição obrigatória ou sinergias emergentes; se há PvP e conteúdo multiplayer; se todas as espécies devem ser viáveis no endgame, inclusive formas iniciais ou apenas evoluídas. Equipamentos, cura, escudos, críticos, buffs e debuffs são possibilidades herdadas, não novas aprovações.

## 11. Fórmulas — situação de migração

- Orçamento natural: candidato B = B0 × G(N) × E × Q (sem R); E e Q são conceitos confirmados, mas sua aplicação matemática depende de definição. Distribuição C_i = B × D_i, soma D_i = 1, número de atributos variável.
- Curva G(N) antiga: candidata, não aprovada para Digimon.
- Escalonamento universal X = soma(C_i × S_i): estrutura reaproveitável, coeficientes e atributos em aberto.
- Mitigação hiperbólica por diferença relativa de níveis: candidata se os novos atributos e a progressão justificarem; não impor DEF/RES separados nem valores antigos.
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

### 12.1. Próxima rodada — pontos decisivos (em aberto)

- Digi-C5: o slot 1 funciona como linha de frente/alvo prioritário, ou posição e seleção de alvos seguem regras diferentes? A ordem determina também alvo dos básicos/skills?
- Digi-C6: o que acontece se um Digimon for derrotado, inclusive durante a sequência? Pular slot, cancelar sequência ou outra regra? O restante da equipe continua gerando energia?
- Digi-C7: energia e HP persistem entre ondas de farm? Como resolver o fim de uma onda no meio da sequência?
- Digi-C8: após a sequência, básicos retomam progresso anterior (proposta), reiniciam ou ficam disponíveis por relógio independente? Duração das skills e relógio de efeitos a definir.
- Digi-C9: energia por ação básica ou por hit/alvo? Recomendação inicial: por ação resolvida, independentemente do número de hits/alvos; geração em caso de erro depende de regra de acerto ainda não definida.
- Digi-C10: ainda haverá separação de dano físico/especial e trindade obrigatória ou composição livre? São decisões relevantes para atributos; não pressupor as regras anteriores.
- Digi-E2: estágios disponíveis, ramificações, convergência de caminhos e requisitos evolutivos; decidir se mesma forma/nivel/Qualidade tem mesmos atributos naturais independentemente do caminho.

### 12.2. Implicações e propostas da revisão 0.2

- Energia por ação e intervalo de básico são parâmetros independentes. EPS = energia por ataque / intervalo; pode haver geradores de energia sem SPD. EPS mede fase de carga, não média de todo o ciclo. SPD permanece em aberto; pode ser avaliado após testar ritmo e geração independentes.
- Sequência ocupa tempo da equipe inteira e não impede ações inimigas por padrão. Durações de skills são custo de oportunidade coletivo; controle, cura e ordem dos slots podem alterar exposição. Não impor duração a partir da animação; considerar tempo mecânico explícito. Nenhuma duração ou regra de controle nova aprovada.
- Exemplo ilustrativo: intervalo de 2 s para todos, energia por básico 10/10/10 vs 10/20/30, capacidade 120, primeiro acerto após um intervalo completo, sem interrupções. Carga em 8 s vs 4 s; com sequência de 3 s e mesmos pressupostos, ciclos de 11 s vs 7 s. Sem parâmetros de jogo definidos.
- Proposta inicial para SPD: prototipar intervalos e energia por ação independentes, sem assumir SPD como atributo, e comparar com modelo que inclua SPD antes de decidir. Não é decisão de exclusão.
- Preservar separação entre definição da forma, ligações evolutivas e instância. Não assumir cinco estágios, requisitos por itens ou multiplicadores antigos. Qualidade será tratada em etapa específica.
- Prioridade: fechar regras de combate que influenciam atributos, depois evolução/Qualidade e novo conjunto de atributos; não definir valores universais ainda.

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
