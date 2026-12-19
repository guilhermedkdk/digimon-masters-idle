# Digital Masters Idle — Game Design Consolidado

**Revisão 1.12 | 19/12/2026 | Alpha/Beta — Ultimate convencionais do Mapa 2 ratificados**

Base: GDD e Fórmulas 1.11 (pacote anterior preservado separadamente). Documento complementar: [Fórmulas Universais 1.12](Digimon_Formulas_Universais_Transicao.md).

## 1. Convenções e autoridade

**Versionamento e escopo:** 0.x = MVP (baseline congelada 0.54); 1.x = Alpha/Beta. Rev. 1.4 ratifica GC01–GC03, CH01–CH08, TK1 (Modelo B) e PAS21 revisada por linhagem. A rev. 1.6 ratificou UT01–UT07; a rev. 1.7 ratificou M1R01–M1R05; a rev. 1.8 ratifica M1C01–M1C05, revisa PAS14, formaliza PAS22 e restringe PAL-A/TOG-A a Poison (M1R02-R/M1C02-R). A rev. 1.9 ratifica M1U01–M1U05 e TK1 na apropriação de cura. A rev. 1.10 ratifica M2R01–M2R04. A rev. 1.11 ratifica M2C01–M2C05 e ALN8. A rev. 1.12 ratifica M2U01–M2U05. As 23 formas iniciais, as quinze do Mapa 1 e catorze do Mapa 2 têm configuração Alpha aprovada (§5 do GDD), totalizando 52/64 formas (81,25%); as 12 restantes são referências herdadas para migração, não solução de produção com ELN. Permanecem LC5–LC13, ALN1–ALN8, PAS1–PAS4 e PAS10–PAS20/PAS18.1, H14-A. Conta/Tamer (exceto TK1), economia, mapas, Hunts, Jogress específicas e Mega não recalibrados. Farm offline segue hipótese. A revisão 1.5 ratifica a classificação elemental e de subespécies das 64 formas, com CLASS01–CLASS07 e substituição de Mutante por Celestial. A classificação é estrutural; nenhum efeito novo de combate, loot ou economia foi aprovado.

Aprovado = decisão explícita vigente, inclusive parâmetros iniciais revisáveis; Candidato = solução em avaliação; Proposta = recomendação não ratificada; Em aberto = decisão pendente; Substituído = não implementar, consultar histórico somente se necessário; Adiado = fora do MVP, referência para etapa futura, sem implementação vigente. Em entradas aprovadas, condições marcadas como pendentes ou propostas não são aprovação. Os prefixos históricos Digi- são mantidos nos IDs das rodadas iniciais (C1 etc. são abreviações do mesmo ID). IDs de aquisição AQ-O1–AQ-O7 distinguem-se dos O1–O3 de orçamento. Referências às seções 12.xx e 3.xx da 0.51 são referências de origem, não numeração vigente. A regra explícita mais recente prevalece, não a proposta mais recente. Fichas de referência não equivalem a homologação do motor.

## 2. Visão, escopo e elenco inicial

**Confirmado:** o time decidiu migrar de One Piece para Digimon, como jogo de fã. Segundo o responsável, a equipe obteve permissão da Bandai e direitos de uso das imagens. O escopo da permissão não foi verificado aqui; regras anteriores de RMT, comércio e monetização não devem ser presumidas autorizadas nem mantidas automaticamente. Não se está avaliando juridicamente a licença neste documento.

**Confirmado:** foco em jogo idle de celular. **Candidatos herdados:** navegador/computador, farm automático como loop central, bosses/dungeons mais longos, PvP e multiplayer, otimização e tempo investido relevantes. Confirmar se a visão permanece.

**Princípio de design recomendado para reaproveitamento:** o poder é inerente ao personagem; a dificuldade é inerente ao desafio. O conteúdo não deve alterar arbitrariamente o dano de uma ação em condições idênticas. O FRC global havia sido descartado e não é reintroduzido nesta transição.

**D1** — **Aprovado.** Escolha de grupo temático inicial e um Tamer associado; Terriermon é parceiro de Guilmon. A escolha não impõe composição permanente.

**D2** — **Aprovado.** Priorizar coerência temática com a obra, sem aprovação em bloco de sugestões de grupos.

**D3** — **Aprovado.** Grupos inspirados no anime, Tamers distintos favorecem o parceiro sem exigir sua presença; quatro duplas vigentes abaixo.

**D4** — **Em aberto.** Investigação de alternativas de grupos iniciais e disponibilidade de assets; não inferir disponibilidade nem novos starters. Shoutmon/Ballistamon, Starmons e Cutemon permanecem candidatos condicionados a assets (0.51 §12.18–12.19), não requisitos do MVP.

**D5** — **Aprovado.** Direção de escopo condicionada à disponibilidade de sprites/animações; verificar inventário real de assets.

**D6** — **Aprovado.** Patamon + Salamon integra os iniciais.

| Grupo | Digimon | Tamers | Identidade |
| --- | --- | --- | --- |
| Adventure | Agumon / Gabumon | Tai / Matt | Bruiser + debuff DEF |
| Adventure 02 | V-mon / Wormmon | Davis / Ken | Versatilidade Free + lentidão |
| Tamers | Guilmon / Terriermon | Takato / Henry | Básicos, Berserk e interrupção |
| Esperança e Luz | Patamon / Salamon | T.K. / Kari | Cura e escudo |

**PROG10** — **Aprovado.** Os oito Tamers estão disponíveis no MVP. Aquisição/desbloqueio de novos Tamers fica fora do MVP.

## 3. Combate e efeitos

**Digi-C1** — **Aprovado.** Básicos automáticos independentes, temporizador individual.

**Digi-C2** — **Aprovado.** Todos os básicos aliados suspendem durante toda a sequência de skills; inimigos continuam salvo controle impeditivo.

**Digi-C3** — **Aprovado.** Energia por básico varia conforme ficha; barra coletiva (D13).

**Digi-C4** — **Aprovado.** Ordem livre; formação e sequência são independentes (C16).

**Digi-C5** — **Aprovado.** Slot 1 é frente; alvo padrão primeiro inimigo vivo, salvo exceções de skill/Provocar.

**Digi-C6** — **Aprovado.** Sobreviventes continuam; derrotado não gera energia nem executa skill; ignorar slots derrotados.

**Digi-C7** — **Aprovado.** Farm convencional apenas básicos, sem energia/skills; no Alpha, passivas cujas condições forem atendidas também operam (PAS12/PAS17). Bosses intermitentes usam avançado. Skills reduzidas no farm não aprovadas.

**Digi-C9** — **Aprovado.** Energia por ação concluída, não por hit/alvo; passivas podem alterar a contribuição individual (PA-B no Alpha), respeitando D13/H16.

**Digi-C10.1** — **Aprovado.** ATK para básicos, SKI para skills, DEF única; ver M1/M2/H7/H14 nas Fórmulas.

**Digi-C10.2** — **Aprovado.** Tanque/DPS/Suporte funções, composição livre.

**Digi-C11** — **Aprovado.** Intervalo entre encontros de no mínimo 2 s (2 s em condições normais; atrasos técnicos possíveis). Processamento instantâneo de poções, sem tempo adicional por unidade (ECO9/ECO10). HP atual preservado nas transições normais, inclusive Farm↔boss; efeitos temporários descartados ao fim da batalha. Saída voluntária para Hub com cura completa; derrota/desistência de boss conforme B7/B7.1.

**Digi-C12** — **Aprovado.** Farm convencional só básicos e, no Alpha, passivas aplicáveis, sem energia. Todo combate com energia começa bilateralmente em 60/100, salvo determinação explícita em contrário (B6).

**Digi-A1** — **Aprovado.** Quatro atributos VIT/ATK/SKI/DEF após VIT1; HP derivado.

**Digi-A2** — **Aprovado.** Sem SPD; intervalo próprio da ficha, não cooldown/AGI.

**Digi-A3** — **Aprovado.** Composição de até três livre quanto a funções, sujeita a INV7/J13/H24.

**D13** — **Aprovado.** Barra coletiva de 100 pontos, frações preservadas internamente. Ações básicas concluídas e válidas geram energia; ação interrompida ou sem alvo válido não gera. Resolver todas as ações válidas do mesmo instante antes do gatilho; atingidos 100, consumir toda energia, inclusive excedente, executar fila sem recarga entre skills; básicos voltam a gerar após fim da sequência. Ambas equipes atingindo 100 simultaneamente iniciam suas sequências. Energia inicial B6.

**C13** — **Aprovado.** Pausa/retomada do progresso normalizado dos básicos (q); não avançar durante sequência; efeitos continuam em tempo real.

**C14** — **Aprovado.** Básicos simultâneos de lados opostos são válidos mesmo se o executor for derrotado pelo impacto adversário simultâneo. Dentro de cada equipe, resolver básicos simultâneos sequencialmente e redirecionar cada ação ao próximo inimigo vivo quando o anterior morrer; sem transferir excedente de dano de um golpe. Sem alvo válido, não aplicar nem gerar energia. Critério candidato para ordenar básicos da mesma equipe: maior frequência efetiva, depois menor slot (não ratificado). Cura e escudo simultâneos ao dano são resolvidos antes do dano; buffs/debuffs aplicados ou expirados no mesmo instante não influenciam aquele dano (novo efeito só afeta eventos posteriores; efeito expirado não conta). Preservar exceções de resolução sequencial H22 e fim de batalha H14. KO mútuo integral em PvE é derrota sem recompensa de vitória; PvP pendente. Demais desempates entre tipos de eventos não expressamente decididos: homologar.

**C15** — **Aprovado.** Interrupção antes da aplicação cancela o efeito, sem liberar a janela temporal original. Se o aliado estiver atordoado ao iniciar seu slot, a skill permanece cancelada mesmo se o stun expirar antes da aplicação prevista; toda a janela de windup/execução transcorre. Não cancelar toda a fila por stun em área: avaliar cada executor em seu slot. Efeitos já aplicados não são revertidos; básicos preservam progresso D29/C13. Animação de básico e casos de interrupção concorrente a homologar. Fim da batalha H14 interrompe toda execução pendente.

**C16** — **Aprovado.** Formação e ordem de skills são permutações independentes, ambos os lados e todos os estágios. Slots fixos não renumerados após morte; ignorar derrotados. Dupla 4 configurações, trio 36. Ordem de campo é padrão se não configurada outra. Presets e persistência INV14; fim de batalha H14.

**Digi-H2** — **Aprovado.** Dano direto, cura, escudo, buff, debuff, controle, dano contínuo; Bleed reativo separado do DoT por H33; categorias adicionais H18–H36.

**Digi-H3** — **Aprovado.** No Alpha, intensidade escala diretamente com SKI e duração é fixa (ALN1–ALN8, Fórmulas §4). H14 regula efeitos múltiplos; H14-A autoriza especificamente Terrier Tornado (TT-A) no Alpha.

**Digi-H4** — **Aprovado.** Seletores próprios por efeito; exceções declaradas por skill. Em empate após aplicar o seletor específico, comparar lexicograficamente: maior nível, maior tamanho, maior grade original do ovo, vantagem ofensiva de afinidade do executor contra alvo inimigo, maior HP percentual, maior HP absoluto; empate total por ordem de campo. Desconsiderar afinidade quando não houver relação ofensiva pertinente. Seletor/desempate explícito de ficha prevalece; não substituir INV13 nem sorteios uniformes. Para entidades sem grade de origem definida, convenção de representação a homologar.

**Digi-H5** — **Aprovado.** Instante de aplicação relativo ao cast; efeitos em tempo real; cancelar efeitos ainda não aplicados após derrota do executor. Não reverter efeitos já aplicados.

**Digi-H6** — **Aprovado.** Empilhamento pela natureza do efeito; ver H9–H12, H15, H28, H33.

**Digi-H10** — **Aprovado.** Buff/debuff de mesma propriedade, direção e categoria: maior intensidade prevalece, sem soma. Mais forte substitui e apaga o menor mesmo se durar menos; mais fraco é descartado, sem efeito latente. Igual intensidade: renovar apenas se a nova duração superar a restante; caso contrário manter vigente. Propriedades distintas e direções opostas coexistem; combinação aritmética de direções opostas ainda a homologar. Escudos H11, controle H12, DoT/Bleed H15/H33 e Fragmentação H23/H28 têm regras específicas.

**Digi-H11** — **Aprovado.** Comparar capacidade inicial do novo escudo com absorção restante do vigente; maior prevalece, menor descartado definitivamente, independentemente da duração. Empate exato mantém vigente sem renovar duração; nunca somar. Absorção pós-modificadores de dano; prioridade sobre dano simultâneo C14.

**Digi-H12** — **Aprovado.** Nome/ID da categoria mecânica do efeito (não nome da skill) determina sua classe. Categorias distintas não se sobrescrevem mesmo quando desempenham função idêntica; impedimento permanece enquanto ao menos uma categoria impeditiva estiver ativa. Na mesma categoria, controle não soma duração: intensidade primeiro, duração restante versus nova no desempate; empate exato mantém vigente conforme H10. Hierarquia entre controles distintos, proteção contra permalock e implementação a homologar.

**H14** — **Aprovado.** Uma skill por forma; a partir de Champion, múltiplos efeitos permitidos. Rookie de efeito único por execução, inclusive bifurcação D85. Cada efeito tem seletor, escalonamento, instante e empilhamento próprios; no Alpha, ALN1–ALN8 substituem o escalonamento de duração. Regra de efeito único Rookie preservada, exceto H14-A no Alpha; GC04 dano+Stun não foi escolhido. Cancelamento por interrupção/derrota permanece. O fim da batalha interrompe toda ativação, inclusive efeitos subsequentes, hits ou cadeia pendentes; não reverter efeitos resolvidos. Cura e escudo simultâneos ao dano têm prioridade (C14); respeitar ordem/condições explícitas de efeitos sequenciais da ficha.

**H15** — **Aprovado.** DoT temporizado: aplicações independentes; primeiro tick após intervalo configurado, último inclusive quando coincide com expiração, sem tick parcial. Recalcular mitigação e modificadores a cada tick, inclusive atributos do aplicador enquanto vivo; após sua derrota, usar atributos naturais do aplicador escalados por nível, tamanho, estágio e fator de forma, sem buffs/debuffs temporários. Efeito permanece após derrota do aplicador, termina com a batalha. Inicialmente sem limite artificial de aplicações, sujeito a homologação. HP máximo original H23/H28, H9/ALN2; H13 somente referência MVP; escudo normalmente salvo exceção. Não criar snapshot de SKI.

**H16** — **Aprovado.** Supressão reduz contribuição individual para barra coletiva: $e_{gerada}=e_{vigente}(1-r_{supressao})$ (D57/D63: r=0,50). Preservar frações; não remover energia acumulada nem mudar frequência ou cancelar sequência. Maior intensidade, sem soma ou efeitos latentes (H10). D93.1 define contribuição vigente de Meteormon.

**H17** — **Aprovado.** anticura: $H_{efetiva}=\min(HP_{faltante}, H_{apos\ modificadores\ do\ aplicador}(1-r_{anticura}))$. No MVP atua sobre cura recebida por habilidade em combate; no Alpha inclui curas de passivas em combate (PAS16). Não atua em poções, escudos ou recuperação entre batalhas. Efeitos simultâneos não somam intensidades, prevalece o mais forte (H10); empate entre fontes elegíveis à apropriação por D64 usa H4; não altera curas passadas. Togemon vincula anticura de 50% ao veneno aplicado; aplicações independentes de DoT não implicam acumular anticura. Ver D64 para apropriação de Lillymon.

**H18** — **Aprovado.** Penetração de DEF: aplicar somente ao cálculo de dano do efeito que possui penetração, sobre a DEF efetiva após modificadores de DEF, antes da mitigação universal M2. Não é debuff, não altera a DEF persistente nem beneficia outros atacantes. Ex.: Thunder Javelin considera 90% da DEF efetiva; sua penetração não se aplica aos básicos de MegaSeadramon.

**H19** — **Aprovado.** Dano adicional contra escudos: aplicar o multiplicador exclusivamente ao dano absorvido pelo escudo após mitigação, afinidade e demais modificadores de dano pertinentes. O excedente que alcança HP não recebe o bônus. Escudo continua sendo absorção normal não cumulativa, segundo H11. Não equivale a ignorar escudo.

**H20** — **Aprovado.** Dois tipos de manipulação de alvo: nomes provisórios **Provocar** (somente ataques básicos) e **Redirecionar** (seleção de alvo de skills). Para básicos, prioridade: Provocar válido de provocador vivo > redirecionamento especial próprio de Mephistomon válido > primeiro inimigo vivo pela formação. Provocar não muda seletores de skill nem DoTs já aplicados, não cancela a marca de Death Cloud, e termina na morte do provocador. A forma Redirecionar está aprovada como categoria, não como efeito de Etemon. Ainda não há skill com Redirecionar ratificada nesta seção; tratamento de AoE, suporte, múltiplos seletores, empates entre provocadores e múltiplas marcas não está homologado. Não assumir que uma convenção experimental do motor seja regra final.

**H21** — **Aprovado.** Contador individual de aplicações bem-sucedidas por habilidade e combate; crescimento limitado na ficha; expirar buff não zera contador; interromper antes do efeito não incrementa; fim do combate zera. Buff ativo segue regra de maior intensidade.

**H22** — **Aprovado.** Multihit sequencial no instante de aplicação, sem janelas adicionais de interrupção; dano, mitigação, afinidade e escudo por impacto; sem energia adicional. Alvo fixo: descartar restante se morrer. Alvo aleatório: novo sorteio independente entre vivos a cada hit.

**H23** — **Aprovado.** Fragmentação reduz HP máximo disponível, não VIT. Limita HP atual ao novo máximo; cura respeita limite; não altera escudo. Aplicações convencionais não somam, prevalece maior intensidade; fim do combate restaura máximo original sem cura automática. DoT usa HP máximo anterior à Fragmentação. Perda por clamp não é dano direto nem absorvida pelo escudo.

**H24** — **Aprovado.** Dracomon até dois, bônus de Baby Breath condicionado ao outro vivo. No MVP, sinergia declarada na skill; no Alpha, direção de separação em passiva (PAS3/PAS4), migração da ficha a ratificar, sem duplicar benefício.

**H25** — **Aprovado.** Aceleração multiplica frequência natural, preservando progresso do básico; não altera energia por ataque. Buffs de frequência prevalecem pelo mais forte; Takato e lentidão são fatores multiplicativos distintos.

**H26** — **Aprovado.** Multiplicador de dano por HP atual/faltante avaliado na aplicação; usar máximo efetivamente disponível inclusive após Fragmentação.

**H27** — **Aprovado.** Efeito condicional contínuo não depende da execução; condição reavaliada conforme combate. SIN3 conforme fichas D75/D76 e D80/D81; não duplicar efeito. No MVP incorporado à descrição da skill; no Alpha direção de campo separado de passiva (PAS3/PAS4), migração específica ratificada para Coredramon em 1.11 e Wingdramon/Groundramon em 1.12.

**H28** — **Aprovado.** estado convencional F_c=max(aplicações convencionais) e cumulativo F_a'=min(0,75,F_a+f), por alvo e combate; F_ef=max(F_c,F_a), HP disponível=HP original×(1−F_ef), HP atual limitado ao disponível; sem alteração de VIT/escudo, DoT sobre HP original; cura limitada ao disponível; fim do combate restaura máximo sem cura automática. Piso 25% do HP original para Cyberdramon (cap 75% fragmentado) aprovado. Não soma com convencional.

**H29** — **Aprovado.** Multihit global de Silphymon: sorteio uniforme independente entre todos os vivos por hit; inimigo recebe dano, aliado escudo. H22; não intercalar ações inimigas; encerrar impactos quando batalha termina.

**H30** — **Aprovado.** Contador por alvo e por execução, reinicia a cada cast; dano/escudo crescem linearmente por repetição, coeficientes na ficha D82; escudos não cumulativos, H11.

**H31** — **Aprovado.** Executor incluído entre os possíveis alvos aliados do multihit global.

**H32** — **Aprovado.** Resistência direta multiplica por (1−r_res) após mitigação/afinidade e antes do escudo. Não altera DEF ou HP máximo, não soma reaplicações e não atua em DoT/Bleed. D83 escala somente duração. Prioridade de modificadores: efeitos de Tamer primeiro, modificadores diretos de dano em segundo lugar, modificadores de atributos em terceiro como hierarquia conceitual; coexistem, não se anulam. Incorporar atributos efetivos antes do cálculo de dano bruto e DEF/mitigação; fatores diretos multiplicativos conforme condições H27/T20/H32. Ordem aritmética completa e regressão a homologar (Fórmulas §2/4).

**H33** — **Aprovado.** Cada aplicação independente de Bleed aciona uma vez por básico concluído do alvo, depois do dano e energia do básico; não por hit, skill ou ação interrompida. Sem energia extra. Duração em tempo real inclusive nas pausas, sem ativação se básico coincidir com expiração. Recalcular SKI efetiva/modificadores e mitigação por ativação enquanto aplicador vivo; após derrota, usar atributos naturais escalados sem modificadores temporários (H15), mantendo efeito até expiração ou fim da luta. Coeficiente/duração na ficha; não impor D84 a todos os Bleeds. Ordem de múltiplas ativações e casos concorrentes a homologar.

**H34** — **Aprovado.** Distinguir Cleanse genérico (remoção de debuffs adquiridos durante combate; catálogo de categorias elegíveis a definir quando houver ficha dessa classe) e Cleanse seletivo (somente categorias especificadas pela habilidade). D85, GB-C1 e D92 permanecem exclusivamente DEF↓; não ampliar automaticamente. H10 elimina efeitos latentes da mesma categoria. Sem alteração de DEF↑ nem restauração retroativa.

**GB-R** — **Aprovado (escopo específico).** Cleanse seletivo de DEF↓, alvos e bifurcação conforme D85 e H34.

**H35** — **Aprovado.** armazenar 50% do dano direto efetivamente perdido em HP por Zudomon desde o início da luta, após mitigação e escudo, excluindo DoT, Bleed e Fragmentação. Não acumular dano absorvido pelo escudo nem dano evitado; cura não reduz a reserva. Teto 150% SKI efetiva. Para SKI constante, R' = min(1,5 SKI, R + 0,5 D_HP); dano bruto da skill = 1,6 SKI + R, máximo 3,1 SKI. Resolver dano de saída normalmente contra DEF/afinidade/escudo do alvo. Consumo integral na aplicação bem-sucedida (não no início do cast), reset ao fim do combate. Overkill não acumula (somente HP efetivamente perdido); skill cancelada não consome reserva. Homologar mudança de SKI durante acúmulo, simultaneidade, morte e ordem de consumo/renovação; não permitir transferência de reserva entre batalhas.

**H36** — **Aprovado.** enquanto vigente, bloquear novas aplicações da categoria indicada pela skill (D92: DEF↓), sem impedir dano direto nem outras categorias da mesma skill. Não restaurar dano passado ou remover efeitos retroativamente; debuff bloqueado não é armazenado para aplicação posterior. Homologar reaplicação e expiração simultânea; não presumir imunidade global a debuffs.

## 4. Afinidades, atributos e parâmetros universais

As equações de atributos, VIT1, mitigação, afinidades, energia e ELN estão nas Fórmulas Universais, pelos IDs Digi-O1–O3, Digi-P1–P3, Digi-E3/E6, Digi-M1–M3, Digi-AF1–AF8, AF9, Digi-H7–H9 e H13. Não há Raridade nem SPD; o poder não depende diretamente da letra do ovo nem de multiplicador oculto de conteúdo.

**Digi-E4** — **Aprovado.** Sobreposição de orçamento entre estágios por tamanho é desejada.

**Digi-E5** — **Aprovado.** Evolução pode reduzir atributos individuais desde que aumente orçamento total.

**ALN6** — **Aprovado (Alpha).** Efeitos binários/comportamentais podem permanecer fixos (Stun, Cleanse, imunidade, Provocar, seletores). A skill como um todo deve possuir pelo menos um componente relevante dependente de SKI; não obrigar todo componente a escalar. Conciliação com H14 em cada ficha; sem aprovação automática de efeitos adicionais.

**ALN7** — **Aprovado (Alpha).** Calibrar cada habilidade considerando estágio, nível, tamanho, SKI, frequência, duração e abrangência; testar sinergias, limites e casos extremos. A validação preliminar GC01–GC10 sustenta a arquitetura, não ratifica fichas. ALN1–ALN5 nas Fórmulas §4.

**PAS1** — **Aprovado (direção experimental).** MachGaogamon: manter seletor da skill Winning Knuckle; passiva candidata de priorização de alvos com Bleed apenas para básicos (P-B). Ordem perante Provocar/marcas e desempates ainda a ratificar (H20).

**PAS2** — **Aprovado (direção experimental).** A passiva de perseguição reconhece Bleed de qualquer fonte; ficha e interações finais pendentes.

**PAS3** — **Aprovado (direção experimental).** Uma passiva por forma em todos os estágios (Modelo C), campo próprio separado da skill ativa. Desmembrar sinergias existentes sem duplicar efeitos. Funcionamento em farm comum e interações entre passivas definidos por ficha, respeitando PAS10–PAS20 e PVE1.

**PAS4** — **Aprovado (direção experimental).** Orçamento híbrido: preservar, adicionar ou redistribuir poder conforme testes, sem aumento automático de atributos naturais. Revisar skill e passiva em conjunto; sequência de trabalho: iniciais, Mapa 1, Mapa 2, Mapa 3 (Icemon/Meteormon no último grupo). Rookie e Champion iniciais ratificados nas §5.1 e §5.3; demais fichas pendentes de migração. A evolução das passivas deve preservar continuidade clara de identidade mecânica, sem exigir mero aumento de multiplicador. Revisão retroativa da linhagem Black no Mapa 3.

### 4.1. Passivas — princípios Alpha ratificados

**PAS10** — **Aprovado (Alpha).** Cada passiva deve possuir identidade mecânica própria, evitando ser apenas extensão desnecessária do texto da skill. O teste de independência é diretriz de design, não exige que toda condição seja satisfeita sem a própria skill.

**PAS11** — **Aprovado (Alpha).** Passivas de Digimon podem atuar em combate, transições entre encontros, produtividade e outros sistemas de gameplay. Não ratifica automaticamente bônus econômicos nem altera as regras dos Tamers.

**PAS12** — **Aprovado (Alpha).** Passivas podem ser especializadas por conteúdo; não é obrigatório funcionar em todos os conteúdos.

**PAS13** — **Aprovado (Alpha).** Monitorar desempenho por conteúdo para evitar superioridade universal ou irrelevância sistemática. Avaliar abates/h, Bits líquidos/h, autonomia, utilidade em combate avançado e diversidade de composição; esses indicadores são instrumentos de validação, não metas numéricas novas.

**PAS14** — **Aprovado (Alpha, revisado 1.8).** Quando uma passiva exige a presença de efeito positivo ou negativo sobre um indivíduo, verifica a existência e a categoria do efeito, independentemente de sua origem (o próprio afetado, aliado, adversário ou outra fonte válida). Não altera categoria, intensidade, duração ou natureza do efeito; não elimina requisitos explícitos de ação pessoal do portador da passiva. Aplicação retroativa a todas as fichas Alpha, inclusive WO-B, ST-A, SA-C/GAT-A/AW-A e PAL-A/TOG-A. Poison é uma categoria específica de DoT, não sinônimo de todo dano periódico.

**PAS15** — **Aprovado (Alpha).** Avaliar separadamente benefícios econômicos, produtividade, consumo de recursos e exploração/abuso; não aprovar bônus de drops, XP ou Bits por analogia.

**PAS16** — **Aprovado (Alpha).** Anticura afeta curas realizadas durante o combate, incluindo passivas (H17); não afeta poções ou recuperação pós-batalha. T.K. amplifica em 20% as curas de skills e passivas durante combate (TK1/T26 Alpha); não amplifica recuperação entre batalhas, Hub ou poções.

**PAS17** — **Aprovado (Alpha).** Inimigos também possuem as passivas das suas formas quando as condições são satisfeitas, respeitando PVE1. Passivas econômicas/de gameplay só operam quando a entidade e o contexto forem elegíveis; não presumir concessão de recompensas aos inimigos. Reavaliar encontros após migração.

**PAS18** — **Aprovado (Alpha).** Curas de passivas escalam em percentual do HP máximo do alvo, não em SKI do aplicador. Curas ativas permanecem conforme suas fichas e ALN. Não converte automaticamente efeitos de apropriação derivados de skills (D64).

**PAS18.1** — **Aprovado (Alpha).** A referência das curas passivas é o HP máximo disponível após Fragmentação (H23/H28). Limitar cura ao HP faltante, sem reviver; aplicar H17/PAS16 em combate.

**PAS19** — **Aprovado (Alpha).** Debuffs oriundos de passivas usam as mesmas categorias, sobreposição, Cleanse e imunidade dos debuffs oriundos de skills; H10/H12/H34/H36. Não criar uma categoria separada para acumular passiva com skill de mesma propriedade/direção. Ex.: Piercing Instinct e Blue Blaster são DEF↓.

**PAS20** — **Aprovado (Alpha).** Efeito disparado por básico não modifica retroativamente o dano do próprio ataque disparador. Preservar C14 quanto a eventos de mesmo instante. Prioridades entre reações passivas simultâneas e fim de batalha ainda a homologar.

**PAS21 — Aprovado (Alpha, revisão por linhagem).** A restrição de acúmulo de auras passivas tem como finalidade impedir que a utilização simultânea de diferentes estágios ou formas da mesma linhagem evolutiva duplique benefícios coletivos sobrepostos da mesma identidade mecânica. O critério é a relação evolutiva entre as fontes, e não simplesmente a categoria ou o atributo afetado. Se duas formas da mesma linhagem concederem benefícios coletivos sobrepostos, não somar suas contribuições redundantes, mesmo quando suas condições ou a descrição do efeito diferirem. Para benefícios diretamente comparáveis, prevalece a maior intensidade elegível por alvo/evento; a fonte inferior pode voltar a atuar quando a superior deixar de ser elegível. Digimon de linhagens distintas podem conceder benefícios coletivos semelhantes ou complementares (por exemplo, DEF↑ e resistência a dano), inclusive ao mesmo aliado, desde que respeitem H10/PAS19 para efeitos de status e os limites e regras próprios de cada mecânica. Não há proibição universal de coexistência por categoria, nem autorização para ignorar os limites de segurança. A combinação matemática de auras distintas, efeitos não diretamente comparáveis da mesma linhagem e o tratamento de linhagens compostas/Jogress serão especificados na homologação das fichas pertinentes. Ex.: Salamon/Gatomon com escudo ativo → prevalece 12%, não 22% aditivos ou 20,8% multiplicativos; Wormmon/Stingmon contra inimigo com Slow → apenas 8%. Stingmon e Gatomon são de linhagens distintas e suas condições podem coexistir. A revisão não altera a regra de prevalência de debuffs/buffs temporários H10/PAS19 nem proíbe montar equipes com formas distintas da mesma linhagem.

**PAS22 — Aprovado (Alpha, 1.8).** Digital Hazard aplica DEF↓ e ATK↑ ao próprio Guilmon, Crimson Roar aplica ATK↑ ao próprio Growlmon, Assault Balancer aplica ATK↑ e DEF↑ ao próprio WarGrowlmon. São status convencionais, sujeitos a H10, PAS14, T24, imunidades e Cleanse da categoria. Em Digital Hazard, preservar GC03: c = min(85; 29 + 0,1657 × SKI)/100, duração 6 s; DEF↓ de c e ATK↑ de c × DEF_natural_escalada/ATK_natural_escalado, ambas calculadas sem usar DEF já reduzida. Não acumular com status de mesma propriedade/direção. A interpretação testada permite bloquear/remover DEF↓ sem retirar ATK↑; confirmar vínculo ou independência definitiva ao homologar Cleanse/imunidade (linhagem Black ainda não migrada). Bloodlust, Unleashed Fury e Last Stand inalteradas.


**H14-A** — **Aprovado (Alpha).** Exceção específica a H14: Terrier Tornado (TT-A) aplica Stun e HoT na mesma execução. Não libera genericamente skills Rookie com dois efeitos; nenhum dano direto é adicionado.

### 4.2. Classificação elemental e de subespécies — Alpha

**Direcionamento 1.6 — Aprovado.** Elementos e subespécies são classificações estruturais para organização e possíveis requisitos de acesso a conteúdo. Não implementar triângulo elemental, vantagens/desvantagens ou multiplicadores de combate por elemento/subespécie no escopo atual. Afinidades vigentes preservadas. DNA é individualizado por espécie (AQ-O1/ECO11), não genérico nem compartilhado por subespécie; nenhuma alteração em quantidades, drops, custos ou ovos. Requisitos concretos de conteúdo ainda não definidos.

**Classificação (Alpha) — Aprovada.** Cada forma possui um elemento e uma subespécie, independentes da afinidade Vaccine/Data/Virus/Free. A classificação pode mudar durante a evolução. Elementos: Fogo, Luz, Gelo, Vento, Raio, Terra, Água, Madeira, Aço, Neutro, Escuridão. Subespécies: Aquático, Demônio, Inseto, Celestial, Besta, Dragão, Planta, Pedra, Pássaro, Fogo. Celestial substitui Mutante na lista de subespécies; Mutante é excluída do jogo, não apenas deixada vazia. A tabela ratificada das 64 formas consta no cadastro incorporado ao final deste GDD (Apêndice A). A classificação não altera afinidades, fichas, atributos, habilidades, DNA, ovos, economia ou fórmulas de combate; eventuais interações mecânicas dependem de aprovação específica. Digi-AF5 permanece vigente no MVP.

| ID | Decisão aprovada |
| --- | --- |
| CLASS01 | WereGarurumon normal: Gelo; Gabumon (Black), Garurumon (Black) e WereGarurumon (Black): Escuridão. |
| CLASS02 | Angemon, MagnaAngemon e Angewomon: Celestial; Patamon, Salamon e Gatomon permanecem Besta. |
| CLASS03 | Rapidmon: Aço/Besta. |
| CLASS04 | MegaSeadramon: Raio/Aquático. |
| CLASS05 | Etemon: Escuridão/Besta. |
| CLASS06 | Gogmamon: Terra/Pedra. |
| CLASS07 | MetalGreymon e WarGrowlmon: Fogo/Dragão. |

## 5. Elenco e fichas — migração Alpha por grupos

Referência N1, 100% de tamanho. VIT/ATK/SKI/DEF naturais, HP=2×VIT efetiva (VIT1). F=1 e um slot para formas convencionais; Paildramon e Silphymon F=1,5, um slot cada (J1/J13); orçamento 200/300/450 ou 675. Básico de referência 100% ATK; os tempos são execução/aplicação em segundos. Parâmetros de prototipagem são mantidos como referência, não promovidos a homologação; onde a origem distingue candidato de aprovação, anotado abaixo. SKI em efeitos absolutos = SKI efetiva. **Nesta seção, todas as menções a ELN, K0, referências e tetos assintóticos descrevem a baseline herdada (0.54/1.1), não o sistema-alvo Alpha.** As fichas de controle mantidas servem de referência, sem conversão automática para ALN. Nas subseções Alpha ratificadas (§5.1–§5.6.2), a configuração Alpha ratificada abaixo dos controles prevalece sobre os parâmetros herdados; as demais formas aguardam migração. ALN1–ALN8 prevalecem como arquitetura-alvo. Seletores e condições são parte da ficha.

### 5.1 Rookie — iniciais

#### 5.1.1. Controle herdado (MVP; não implementar ELN no Alpha)

**D11/D12** — **Aprovado.** Agumon — Vaccine / DPS bruiser. 65/65/35/35; HP 130; intervalo 2 s, energia 10. Pepper Breath: 250% SKI ao primeiro inimigo vivo, execução/aplicação 1,5/1 s. D8–D10 e D40; coeficiente/tempos de prototipagem.

Gabumon — Data / Suporte debuffer. 60/45/65/30; HP 120; intervalo 1,5 s, energia 15. Blue Blaster: DEF−30% fixa ao primeiro inimigo vivo; ELN duração ref. 4 s/teto 8 s, K0=65 (D42); execução/aplicação 1,2/0,8 s. D8–D10, D14, D40.

**D15** — **Aprovado.** V-mon — Free / Generalista: 55/55/50/40; HP 110; intervalo 1,8 s, energia 12; Veemon Headbutt 180% SKI primeiro inimigo vivo, execução/aplicação 1,4/0,9 s. Wormmon — Free / Suporte: 50/40/75/35; HP 100; intervalo 1,5 s, energia 14; Sticky Net todos inimigos vivos, Slow intensidade ELN ref.30%/teto60%, K0=75, duração fixa 4 s, sem dano; execução/aplicação 1,2/0,7 s. D17–D20/D41.

**D21** — **Aprovado.** Guilmon — Virus / DPS básicos: 55/85/30/30; HP 110; intervalo 2,2 s (D37), energia 8. Digital Hazard: converter temporariamente 50% DEF natural em ATK próprio; ELN duração ref.6 s/teto12 s, K0=30; sem dano, não acumula, nova aplicação renova sem converter DEF já reduzida. Exec./aplic. 1,3/0,9 s. Conversão antes de Tai foi convenção de teste; outros modificadores a homologar.

**D22** — **Aprovado.** Terriermon — Vaccine / controle: 55/40/55/50; HP 110; intervalo 1,2 s, energia 12. Terrier Tornado: stun primeiro inimigo vivo; ELN duração ref.1 s/teto2 s, K0=55; execução/aplicação 1,2/0,7 s. D27–D29/C15, sem dano.

**D30–D32** — **Aprovado.** Patamon — Vaccine / healer: 50/35/80/35; HP 100; intervalo 1,4 s, energia 16. Hidden Power: cura 90% SKI (D62), aliado vivo de menor %HP, inclui executor, limitada HP faltante, não revive. Exec./aplic. 1,3/0,9 s.

Salamon — Vaccine / tanque escudo: 65/40/50/45; HP 130; intervalo 1,8 s, energia 12. Sacred Protection: escudo 105% SKI (D62), primeiro aliado vivo, inclui executor, 5 s fixos; H11. Exec./aplic. 1,2/0,7 s.

**D9** — **Aprovado.** Identidades de skills Adventure preservadas em D11/D12.

**D10** — **Aprovado.** Intervalos e energia Adventure em D11/D12.

**D16** — **Aprovado.** Direção de Wormmon passa de escudo a Slow; D18/D41.

**D17** — **Aprovado.** Intervalos e energia V-mon/Wormmon em D15.

**D18** — **Aprovado.** Sticky Net em área, Slow, preservar progresso do básico; intensidade vigente D41.

**D19** — **Aprovado.** Veemon Headbutt 180% SKI, D15.

**D20** — **Aprovado.** Fichas Adventure 02 aprovadas para prototipagem; tempos/coeficiente básico eram candidatos.

**D25** — **Aprovado.** Digital Hazard conforme D21; duração ELN H13.

**D27** — **Aprovado.** Stun interrompe básicos/skills; referência 1 s (D22).

**D29** — **Aprovado.** Stun preserva progresso dos básicos, cancela aplicação pendente e respeita C15.

**D37** — **Aprovado.** Guilmon 2,2 s, ATK 85 e demais atributos preservados.

**D40** — **Aprovado.** Agumon/Gabumon/V-mon/Terriermon mantidos.

**D41** — **Aprovado.** Sticky Net intensidade ELN ref.30%/teto60%, K0=75, 4 s fixos, todos inimigos vivos.

**D42** — **Aprovado.** Blue Blaster DEF−30% fixa; duração ELN ref.4 s/teto8 s, K0=65.

**D43** — **Aprovado.** Manter Digital Hazard, Terrier Tornado e distribuições originais de Esperança e Luz; D62 atualiza sustentação.

#### 5.1.2. Configuração Alpha — oito passivas ratificadas

Os atributos naturais, afinidades, intervalos, energia e tempos de execução/aplicação dos oito Rookie permanecem os de §5.1.1. Abaixo, a skill Alpha é indicada como preservada ou ratificada. Os códigos de variantes são identificadores de seleção, não novos IDs universais. As passivas aprovadas são campos próprios; não duplicar seus efeitos no texto da skill. As condições de HP percentual usam HP máximo disponível (H23/H28); desempates de alvo pela regra H4 quando não houver seletor específico.

| Forma | Skill ativa Alpha | Passiva aprovada | Farm comum |
| --- | --- | --- | --- |
| Agumon | Pepper Breath: 250% SKI, primeiro inimigo vivo; preservada | AG-C — Fighting Spirit: +10% dano de básicos enquanto o próprio HP for ≥70% | Sim |
| Gabumon | Blue Blaster: DEF↓, primeiro inimigo vivo; ALN GC01 aprovado | GA-C3 ajustada — Piercing Instinct: 40% de chance por básico de aplicar DEF↓ de 10% por 4 s ao alvo atingido | Sim |
| V-mon | Veemon Headbutt: 180% SKI, primeiro inimigo vivo; preservada | VE-E — First Impact: +10% dano direto próprio de básicos e skills contra alvos com HP ≥70% | Sim |
| Wormmon | Sticky Net: Slow em todos inimigos vivos; ALN GC02 aprovado | WO-B — Entangling Threads: enquanto vivo, equipe (inclui executor) recebe 8% menos dano básico de inimigos afetados por Slow de qualquer origem | Condicional a fonte externa de Slow |
| Guilmon | Digital Hazard: DEF↓ e ATK↑ autoaplicados equivalentes à conversão de DEF natural em ATK; ALN GC03/PAS22 aprovados | GU-A — Bloodlust: +15% dano de básicos enquanto o próprio HP for ≤50% | Sim |
| Terriermon | TT-A — Terrier Tornado: Stun de 1,2 s e HoT 3×15% SKI; aprovado | TE-B revisada — Gentle Breeze: a cada 3 básicos concluídos, cura 5% do HP máximo disponível do aliado vivo com menor HP percentual, inclui executor | Sim |
| Patamon | Hidden Power: 90% SKI de cura instantânea ao aliado vivo de menor HP percentual, inclui executor; preservada | PA-B — Call of Hope: +3 energia por básico enquanto pelo menos outro aliado vivo tiver HP ≤50% | Não (sem energia) |
| Salamon | Sacred Protection: escudo de 105% SKI ao primeiro aliado vivo, inclui executor, 5 s; preservada | SA-C — Sacred Barrier: enquanto viva, aliados com qualquer escudo ativo recebem 10% menos dano direto, independentemente da fonte do escudo | Condicional a fonte externa de escudo |

As oito passivas são aplicáveis em bosses de Farm e Hunts quando suas condições são atendidas. Aquelas condicionadas a fonte externa não têm essa fonte garantida no Farm atual. O escudo ativo de qualquer origem é condição de SA-C (inclusive se proteger a própria Salamon); a resistência termina quando não houver escudo ou Salamon deixar de estar viva. Não altera a capacidade nominal de absorção; H32 aplica o multiplicador antes do escudo. Aplicar PAS21 revisada por linhagem; detalhes de homologação permanecem pendentes.

**GA-C3 ajustada — Aprovada.** Um sorteio por básico válido que atinge o alvo; redução aplica-se ao alvo sobrevivente, não retroage ao golpe. H10/PAS19: quebra mais forte substitui mais fraca; fraca não renova forte; intensidades iguais seguem duração restante. Imunidade/Cleanse de DEF↓ afetam ambas as fontes. Parâmetros anteriores 15%/3 s substituídos por 10%/4 s, chance permanece 40%. A intenção é ampliar o gap para Blue Blaster e permitir mais básicos durante a janela de vulnerabilidade. Matt (T24) reconhece DEF↓ de passiva segundo a condição de debuff de propriedade; avaliar efeito integrado no Farm.

**TT-A / H14-A — Aprovada.** Terriermon assume função de suporte controlador/protetor. Terrier Tornado aplica Stun de 1,2 s ao primeiro inimigo vivo e HoT ao aliado vivo com menor HP percentual (inclui executor). Selecionar o aliado na aplicação, manter o mesmo alvo durante a duração; três ticks a cada 1 s, primeiro após 1 s e último aos 3 s; sem cura imediata, sem dano direto. Cada tick cura 15% SKI, total nominal 45% SKI, limitado ao HP faltante; sem reviver. Execução/aplicação 1,2/0,7 s preservadas. T.K. vigente amplifica o HoT de skill; anticura aplica-se. C14/H14 preservados; regras gerais de reaplicação/concorrência do HoT e tratamento da SKI do aplicador entre ticks ou após derrota permanecem pendentes de homologação.

**TE-B — Aprovada, revisada.** Cada terceiro básico concluído de Terriermon cura o aliado elegível de menor HP percentual, incluindo o próprio executor, em 5% do HP máximo disponível. Contador reinicia por batalha; sem cura de derrotados ou energia adicional pela cura. Não se baseia em SKI, recebe bônus de T.K. em combate conforme TK1 (6% com T.K.), sujeita a anticura. PAS18/PAS18.1. Versão anterior de 15% SKI substituída. Monitorar escalonamento do HP do alvo em estágios mistos, economia de poções e coexistência com Bloodlust.

**PA-B — Aprovada.** Enquanto outro aliado vivo estiver com HP ≤50%, contribuição nominal de Patamon é 19 em vez de 16 por básico válido, independentemente de quantos aliados satisfaçam a condição. H16 aplica supressão à contribuição vigente; não cria energia no Farm comum. Sem ganho adicional por executar Hidden Power. PA-C (cura pós-vitória) não selecionada; ideia preservada como alternativa futura, sem implementação.

**Filosofia aprovada.** Agumon/Gabumon: dupla vanilla/mid-range, favorecendo respectivamente manutenção de HP e exploração coletiva de vulnerabilidade. V-mon: pressão de abertura; Wormmon: proteção via controle; Guilmon: poder sob risco e escolhas de sustentação; Terriermon: sustentação gradual e interrupção; Patamon: reação energética a aliados críticos; Salamon: proteção consistente via escudos de fontes diversas. Preservar diferenças de utilidade por conteúdo sem tornar uma forma universalmente obrigatória.

#### 5.1.3. Três skills ALN ratificadas — GC01–GC03

Os valores GC01–GC03/ALN-V2 abaixo foram ratificados em 14/12/2026, incluindo coeficientes, limites e durações; substituem ELN nessas fichas Alpha. Os limites são por ficha, não novos limites universais por categoria.

| Forma/skill | Intensidade aprovada em pp (SKI efetiva) | Duração | Seletor/efeito preservado |
| --- | --- | --- | --- |
| Gabumon — Blue Blaster (GC01) | min(60; 18 + 0,0650 × SKI) | 4,5 s | DEF↓ no primeiro inimigo vivo |
| Wormmon — Sticky Net (GC02) | min(60; 19 + 0,0629 × SKI) | 4 s | Slow em todos os inimigos vivos |
| Guilmon — Digital Hazard (GC03) | min(85; 29 + 0,1657 × SKI) | 6 s | Conversão de DEF natural em ATK próprio, sem dano direto |

Para Digital Hazard, PAS22 substitui a conversão especial do motor por dois status autoaplicados, preservando os valores de GC03; DEF↓ e ATK↑ são calculados a partir dos atributos naturais escalados. Ver PAS22 e Fórmulas §4.5.1. TT-A foi escolhida em vez de GC04 (Stun + dano) e TT-B (HoT sem Stun). GC05 ratificado em M1R02 na 1.7; GC06 ratificado em M1C01 (duração 5 s); GC07–GC10 permanecem candidatos. Oito fichas Rookie iniciais com parâmetros Alpha aprovados; a homologação de implementação ainda está pendente.

### 5.2 Rookie — Mapas de Farm

**Status Alpha 1.7:** D52–D56 abaixo são referências herdadas; os efeitos vigentes no Alpha para os cinco Rookie do Mapa 1 constam em §5.2.1 (M1R01–M1R05). As demais fichas desta seção continuam aguardando migração. Não implementar ELN no Alpha.

**D52** — **Aprovado.** Tentomon (D52); Vaccine; 75/35/35/55; 1,8 / 12; Super Shocker; Dano linear 180% SKI (63 brutos ref.), primeiro inimigo vivo; 1,3 / 0,8

**D53** — **Aprovado.** Palmon (D53); Data; 55/45/65/35; 1,4 / 16; Poison Ivy; DoT 5% HP máximo do primeiro inimigo vivo por tick de 1 s; duração ELN ref. 5 s, teto assintótico 10 s, K0=65; 1,2 / 0,8

**D54** — **Aprovado.** Betamon (D54); Virus; 50/60/50/40; 1,4 / 10; Electric Shock; Dano linear 170% SKI (85 brutos ref.), primeiro inimigo vivo; 1,4 / 0,9

**D55.1–D55.3** — **Aprovado.** Impmon (D55.1–D55.3); Virus; 50/55/70/25; 1,5 / 15; Night of Fire; DoT 8% HP máximo do primeiro inimigo vivo por tick de 1 s; duração ELN ref. 6 s, teto assintótico 12 s, K0=70; 1,2 / 0,8

**D56** — **Aprovado.** Goblimon (D56); Virus; 70/65/30/35; 2,0 / 10; Goblin Strike; Redução ATK efetivo primeiro inimigo vivo, ELN intensidade ref. 35%, teto assintótico 70%, K0=30, duração fixa 5 s; sem dano direto; 1,3 / 0,8

**AL02** — **Aprovado.** D52/D53/D54/D56 ratificados na 0.48.

#### 5.2.1. Configuração Alpha — M1R01–M1R05 ratificadas

Ratificação integral em 15/12/2026. Substitui os efeitos ativos/passivos herdados de D52–D56 no Alpha, preservando afinidade, classificação, VIT/ATK/SKI/DEF naturais, intervalo, energia natural e execução/aplicação. M1R01–M1R05 são IDs auxiliares de seleção, não renumeração de D52–D56. SKI = SKI efetiva; intensidades em pp; H = HP atual / HP máximo disponível; DoT usa HP máximo original (antes de Fragmentação). Todos os alvos ativos permanecem o primeiro inimigo vivo.

| ID / forma | Skill ativa Alpha | Passiva Alpha | Farm comum |
| --- | --- | --- | --- |
| M1R01 Tentomon | Super Shocker: dano direto 180% SKI | TEN-A — Static Interference: 30% de chance por básico válido de suprimir em 15% a geração individual de energia do alvo sobrevivente durante 3 s | Não (sem energia) |
| M1R02 Palmon | Poison Ivy: DoT min(10; 3 + 0,0095 × SKI)% do HP máximo original por tick de 1 s, 5 s | PAL-A — Parasitic Vines: ao concluir básico contra inimigo sob Poison de qualquer origem, cura 2% do HP máximo disponível do aliado vivo de menor H, incluindo executora | Condicional a Poison |
| M1R03 Betamon | Electric Shock: dano direto 170% SKI | BET-B — Electric Rhythm: cada terceiro básico válido e concluído causa 30% mais dano | Sim |
| M1R04 Impmon | Night of Fire: DoT min(13; 7 + 0,0088 × SKI)% do HP máximo original por tick de 1 s, 6 s (curva revisada) | IMP-B — Cruel Intent: +20% dano básico contra alvo com H ≤ 0,50 | Sim |
| M1R05 Goblimon | Goblin Strike: ATK↓ min(70; 31 + 0,1243 × SKI)%, 5 s; sem dano direto | GOB-B — Grudge: após receber três básicos, armazena uma carga que fortalece o próximo básico próprio em 30% | Sim |

**Regras de execução e convenções testadas:**

- TEN-A: supressão individual H16/H10/PAS19, sem drenagem de energia acumulada, sem cancelamento de sequência ou soma com supressões de mesma categoria. PAS20: não retroage ao ataque disparador. No motor de teste, aplicação/renovação após o lote de básicos, somente com fonte e alvo vivos, batalha em andamento; não há rolagem no Farm sem energia.
- PAL-A: condição de Poison ativo de qualquer origem avaliada antes do básico (M1R02-R; exclui Burn, outros DoTs e Bleed); no teste, seleção do destinatário vivo após lote de básicos, H4, cura limitada ao HP faltante, sem reviver, sem cura depois do fim da batalha. Não exige sobrevivência do alvo atingido se Palmon estiver viva e a batalha prosseguir. TK1 multiplica por 1,20 (2,4% HP antes de anticura); PAS16/PAS18/PAS18.1. Não é apropriação de cura D64, nem concede anticura ou bônus contra escudos.
- BET-B: contador por batalha, cada terceiro básico válido recebe multiplicador 1,30 antes da mitigação; não é golpe adicional, não aumenta frequência ou energia por básico. Reinicia por batalha.
- IMP-B: H do alvo antes do impacto; multiplicador 1,20 somente para dano básico, não para DoT ou skill. Não antecipa a marca de Mephistomon.
- GOB-B: uma única carga armazenada, novos básicos recebidos enquanto armado não contam; depois de consumir a carga, reiniciar contagem. Conta básicos recebidos inclusive absorvidos por escudo se Goblimon sobreviver. No teste, reações ao fim do lote, sem fortalecer retroativamente um básico simultâneo; não cria golpe ou energia adicional. Reinicia por batalha.
- H15/Digi-H9: DoT temporizado com aplicações independentes, primeiro tick em t+1 s, último inclusive no vencimento, sem dano imediato; intensidade e mitigação recalculadas por tick, aplicador derrotado usa atributos naturais escalados, efeitos persistem até expiração ou fim de batalha. Aplicar ALN8 aos coeficientes finais; âncoras históricas na seção 4.4 das Fórmulas. C14, H20 e reações concorrentes ainda a homologar: convenções de laboratório não substituem regras universais aprovadas.

**Direção evolutiva aprovada para os Rookie; referências futuras, não fichas ratificadas:** Tentomon inicia supressão ofensiva moderada, sem escalada indefinida de drenagem; Palmon usa sustentação parasitária e reserva anticura/escudos para formas posteriores; Betamon prioriza intensidade física antes de migrar para geração de energia e dano de skill; Impmon explora inimigos enfraquecidos, preparando pressão de retaguarda; Goblimon recompensa absorção de ataques, preparando possível contra-ataque parcial de Etemon (sem parâmetros aprovados). Alternativas TEN-B/PAL-B/BET-A/IMP-A/GOB-A não selecionadas. Nenhum novo efeito elemental ou de subespécie.

**Evidência experimental — DMI_Alpha_Rookie_Mapa1_Testes.zip:** 13.280 chamadas (3.600 avançado, 2.400 Farm focal, 2.400 Farm inicial, 960 boss, 480 HR1, 1.600 mistos, 400 Jogress, 1.440 sensibilidade incluindo 720 reexecuções), 44 KOs mútuos como derrotas, nenhuma censura. Pool exclusiva de 28 formas migradas/candidatas; comparações pareadas com passivas desligadas nos dois lados ou ligadas nos dois lados, sem comparação unilateral. TK1 sempre vigente. Patamon corrigido no motor experimental de Data para Vaccine conforme D30–D32, sem alteração de ficha; resultados anteriores podem ter sido afetados. As taxas bilaterais medem desempenho relativo, não ganho causal isolado.

| Focal | Herdada | ALN sem passivas | ALN + passivas bilaterais |
| --- | ---: | ---: | ---: |
| Tentomon | 145/240 | 145/240 | 145/240 |
| Palmon | 88/240 | 90/240 | 99/240 |
| Betamon | 144/240 | 144/240 | 142/240 |
| Impmon (curva inicial) | 75/240 | 77/240 | 79/240 |
| Goblimon | 129/240 | 129/240 | 130/240 |
| Agregado (curva inicial) | 581/1200 | 585/1200 | 595/1200 |

Impmon revisado: 81/240 versus 79/240 na curva inicial; dano periódico efetivo médio 58,49 versus 51,27 (inclui escudos). Boss M1: 480/480 sem passivas, 480/480 com passivas e curva inicial, 471/480 com curva revisada; 195/480 sem perda de integrantes na versão revisada. Farm inicial: 1109/1200 sem passivas, 1114/1200 com passivas (encontros isolados). HR1 estresse: 122/240 sem passivas, 115/240 com passivas; não homologação da Hunt. Mistos convencionais 383/800 versus 379/800; Jogress bilateral 102/200 versus 100/200. Limitações: encontros isolados com HP inicial cheio, poções estimadas para sobreviventes, não sessões contínuas, sem nova validação nesta consolidação. A curva de Night of Fire é a única alteração de multiplicador após os testes de seleção. Os resultados não ratificam alterações de conteúdo, drops, dificuldade ou futuras evoluções.

#### 5.2.2. Rookie dos Mapas 2 e 3 — referências herdadas (D68–D71 substituídas no Alpha por §5.2.3)

**D68** — **Aprovado.** Gotsumon — Data; VIT/ATK/SKI/DEF 80/30/25/65; intervalo 2,0 s; energia 12; Stone Guard, exec./aplic. 1,2/0,7 s. buff próprio de DEF +30% fixos, duração ELN ref. 5 s, teto assintótico 10 s, K0=25. Sem dano direto.

**D69** — **Aprovado.** Hawkmon — Free; VIT/ATK/SKI/DEF 45/65/55/35; intervalo 1,4 s; energia 12; Feather Slash, exec./aplic. 1,3/0,8 s. dois impactos de 85% SKI cada, alvo primeiro inimigo vivo fixado na aplicação; descartar impactos restantes se esse alvo morrer. H22.

**D70** — **Aprovado.** Monodramon — Vaccine; VIT/ATK/SKI/DEF 55/70/40/35; intervalo 1,8 s; energia 10; Crack Bite, exec./aplic. 1,4/0,9 s. 120% SKI ao primeiro inimigo vivo; após o dano, se sobreviver, Fragmentação ELN ref. 10%, teto 20%, K0=40, até o fim da batalha. H23.

**D71** — **Aprovado.** Dracomon — Data; VIT/ATK/SKI/DEF 55/55/50/40; intervalo 1,7 s; energia 12; Baby Breath, exec./aplic. 1,4/0,9 s. 180% SKI ao primeiro inimigo vivo, ×1,30 se outro Dracomon aliado estiver vivo na aplicação (234% SKI total). A própria descrição de Baby Breath declara que permite dois Dracomon na equipe, não três. Limite avaliado na montagem de equipe, bônus avaliado na aplicação; sem campo separado de passiva. A sinergia Rookie não é ativada por Coredramon ou outras formas.

**D83** — **Aprovado.** Gomamon — Vaccine / bruiser defensivo; VIT/ATK/SKI/DEF 70/60/30/40; HP 140; F=1; intervalo 1,8 s; energia 12; Marching Fishes, exec./aplic. 1,2/0,7 s.  Marching Fishes reduz em 40% fixos o dano de básicos e skills de dano direto recebido pelo próprio Gomamon, após modificadores convencionais e antes do escudo; não reduz dano periódico, incluindo Bleed. Duração ELN ref.5 s/teto assintótico 10 s, K0=30. Sem cura, escudo, dano ou DEF adicional.

**D84** — **Aprovado.** Gaomon — Data / DPS Bleed; VIT/ATK/SKI/DEF 50/65/50/35; HP 100; F=1; intervalo 1,3 s; energia 12; Double Backhand, exec./aplic. 1,3/0,8 s.  Double Backhand aplica Bleed no primeiro inimigo vivo, sem dano imediato; duração fixa de 8 s, dano bruto por ativação = 0,95×SKI efetiva do aplicador. Aplicações independentes cumulativas; cada básico concluído pelo alvo aciona as aplicações ativas, após dano e energia desse básico. H33. Dano sujeito a DEF, afinidade e escudos; não gera energia e permanece após derrota do aplicador.

**D85** — **Aprovado.** Gabumon (Black) — Virus / suporte defensivo, Cleanser; VIT/ATK/SKI/DEF 55/60/40/45; HP 110; F=1; intervalo 1,5 s; energia 10; Dark Purge, exec./aplic. 1,2/0,7 s.  Dark Purge avalia a situação no instante da aplicação. Se algum aliado vivo (incluindo executor) tiver redução de DEF ativa, seleciona o afetado de menor HP atual absoluto e remove integralmente sua redução de DEF. Não remove ATK↓, Slow, supressão, anticura, DoT/Bleed, stun ou Fragmentação. Não concede buff nessa ramificação. Se nenhum aliado vivo tiver redução de DEF, concede +30% DEF fixa ao aliado vivo com menor HP atual absoluto (inclui executor), duração ELN ref.5 s/teto 10 s, K0=40. Empate por ordem de campo. Buff não soma com buffs da mesma propriedade/direção: maior efeito ativo prevalece (H10). Um único resultado por aplicação; não acumula Cleanse e buff no mesmo cast. Sem dano direto; não restaura HP, energia ou dano passado.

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

### 5.3 Champion — iniciais

- Agumon → Greymon; Vaccine; 100/95/55/50; 2.1 s / 10; Mega Flame; Dano em área, 180% SKI por inimigo vivo; Linear / —; 1.7 / 1.1 s

- Gabumon → Garurumon; Data; 85/70/100/45; 1.4 s / 15; Fox Fire; DEF -25% fixa, todos os inimigos vivos, duração ref. 4,5 s, teto 9 s; ELN duração / 100; 1.3 / 0.8 s

- V-mon → ExVeemon; Free; 85/85/75/55; 1.8 s / 12; Vee Laser; Dano 220% SKI, primeiro inimigo vivo; Linear / —; 1.5 / 1 s

- Wormmon → Stingmon; Free; 75/65/110/50; 1.4 s / 14; Spiking Strike; ATK -30% ref., primeiro inimigo vivo, 5 s fixos, teto 60%; ELN intensidade / 110; 1.2 / 0.7 s

- Guilmon → Growlmon; Virus; 95/105/45/55; 2.3 s / 8; Crimson Roar; ATK próprio +20% ref., 6 s fixos, teto +40%; sem conversão DEF; ELN intensidade / 45; 1.4 / 0.9 s

- Terriermon → Gargomon; Vaccine; 80/60/85/75; 1.2 s / 12; Dumdum Uppercut; Stun primeiro inimigo vivo, ref. 1,3 s, teto 2,6 s; ELN duração / 85; 1.3 / 0.7 s

- Patamon → Angemon; Vaccine; 75/65/110/50; 1,4 s / 16; Heaven’s Knuckle; Dano 100% SKI primeiro inimigo vivo + cura 52,5% SKI por aliado vivo, inclui executor (D62); Linear ambos; 1,5 / 1 s

- Salamon → Gatomon; Vaccine; 95/70/65/70; 1,6 s / 12; Lightning Paw; Dano 120% SKI primeiro inimigo vivo + escudo 52,5% SKI por aliado vivo, inclui executor; 5 s fixos (D62); Linear ambos; 1,3 / 0,8 s

**D44** — **Aprovado.** Greymon e Garurumon ratificados; fichas imediatamente acima.

**D45** — **Aprovado.** ExVeemon e Stingmon ratificados; fichas acima.

**D46** — **Aprovado.** Growlmon (redistribuição 95/105/45/55) e Gargomon ratificados.

**D47** — **Aprovado.** Angemon/Gatomon híbridos ratificados; cura/escudo atualizados por D62.

#### 5.3.1. Configuração Alpha — CH01–CH08 ratificadas

A tabela substitui apenas os efeitos ativos/passivos da referência Champion acima. VIT/ATK/SKI/DEF, afinidade, intervalo, energia e execução/aplicação permanecem os valores originais. Intensidade em pp, SKI efetiva; H = HP atual / HP máximo disponível. Todas as linhas foram aprovadas integralmente em 14/12/2026. Os identificadores CH01–CH08 são referências de seleção, não renumeração de D44–D47/D62.

| ID / forma | Skill ativa Alpha | Passiva Alpha | Farm comum |
| --- | --- | --- | --- |
| CH01 Greymon | Mega Flame: 180% SKI a cada inimigo vivo | GR-A — Fighting Spirit: +15% dano próprio de básicos se H ≥ 0,70 | Sim |
| CH02 Garurumon | Fox Fire: DEF↓ a todos os inimigos vivos, min(60; 21 + 0,0450 × SKI)%, 5 s | GAR-A — Piercing Fangs: 40% chance por básico válido de DEF↓ 12% no alvo sobrevivente, 4 s; H10/PAS19/PAS20 | Sim |
| CH03 ExVeemon | Vee Laser: 220% SKI ao primeiro inimigo vivo | EX-A — First Impact: +15% dano direto próprio (básicos e skills) contra alvo H ≥ 0,70; exclui DoT/Bleed | Sim |
| CH04 Stingmon | Spiking Strike: ATK↓ no primeiro inimigo vivo, min(60; 18 + 0,0400 × SKI)%, 5 s | ST-A — Entangling Threads: enquanto vivo, equipe incluindo executor recebe 8% menos dano básico de inimigo sob Slow ou ATK↓ de qualquer origem; uma única redução mesmo se ambos ativos | Condicional a fonte externa |
| CH05 Growlmon | Crimson Roar: ATK↑ próprio, min(40; 15 + 0,0650 × SKI)%, 6 s; sem conversão DEF | GRO-B — Unleashed Fury: +30(1−H)% de dano básico se 0 < H ≤ 0,50; zero acima de 50%; 15% no limiar, aproxima 30% quando HP tende a zero | Sim |
| CH06 Gargomon | Dumdum Uppercut: Stun 1,5 s ao primeiro inimigo vivo; HoT em um aliado vivo de menor H (inclui executor), 3 ticks de 15% SKI aos 1/2/3 s, total nominal 45% SKI; sem dano direto | GARG-A — Gentle Breeze: a cada 3 básicos concluídos, cura 6% do HP máximo disponível do aliado vivo de menor H (inclui executor) | Sim |
| CH07 Angemon | Heaven’s Knuckle: 100% SKI primeiro inimigo vivo + cura instantânea 52,5% SKI por aliado vivo, inclui executor | AN-A — Call of Hope: +4 pontos de energia por básico válido se pelo menos outro aliado vivo H ≤ 0,50; base 16, total nominal 20; H16 | Não |
| CH08 Gatomon | Lightning Paw: 120% SKI primeiro inimigo vivo + escudo 52,5% SKI por aliado vivo, inclui executor, 5 s | GAT-A — Sacred Barrier: enquanto viva, aliados (inclui executor) com qualquer escudo ativo recebem 12% menos dano direto; H32; exclui DoT/Bleed | Condicional a escudo externo |

Gargomon segue TT-A na seleção fixa do alvo do HoT e na ausência de cura no instante zero; contador de básicos reinicia por batalha; não revive. TK1/PAS16/PAS18/PAS18.1 aplicam-se. HoT concorrente e SKI entre ticks/derrota a homologar. Gatomon e Stingmon seguem PAS21 revisada. Os nomes das passivas são os rótulos experimentais selecionados. Os seletores e o desempate universal H4 seguem vigentes. Nenhum novo efeito ofensivo/defensivo foi aprovado por analogia para outras formas.

**Evidência experimental (pacote DMI_Alpha_Champions_Iniciais_Testes.zip).** 3.120 chamadas ao motor (1.152 individuais, 768 Farm, 768 integradas, 432 sensibilidade), 10 KOs mútuos e nenhuma censura. Individuais: 195/384 vitórias herdadas, 197/384 ALN sem passiva, 201/384 completas. Integrado (4 equipes, três modos destacados): 77/192, 98/192, 108/192. Sensibilidade Gargomon: 99/144 sem TK1 no lado jogador, 103/144 TK1, 89/144 TK1 com HoT reduzido. No Farm isolado, Gargomon reduziu estimativa de Small Potions em 5,41%. Ensaios usaram maior aura prevalecendo nas famílias testadas (WO/ST, SA/GAT); a regra PAS21 final não foi ressimulada em combinações novas de outras linhagens. Evidência de triagem, não homologação; C14/H20, HoT e sessões contínuas seguem pendentes. Manter Gargomon e sinergias de sustentação sob observação; preservar multiplicadores CH01–CH08. Não extrapolar a taxa agregada a todo o elenco.

### 5.4 Champion — Mapas de Farm

**Status Alpha 1.8:** D57–D61 são referências herdadas; as fichas vigentes constam em §5.4.1. As demais formas desta seção aguardam migração.

**D57** — **Aprovado.** Kabuterimon; Vaccine; 110/60/50/80; 1,8 / 12; Electro Shocker: dano 160% SKI ao primeiro inimigo vivo; suprime 50% da geração individual de energia desse mesmo alvo, duração ELN ref. 5 s, mínimo 1 s, teto assintótico 10 s, K0=50; 1,5 / 1,0

**D58** — **Aprovado.** Togemon; Data; 80/65/105/50; 1,6 / 15; Needle Spray: DoT 8% HP máximo/tick de 1 s, primeiro inimigo vivo, redução fixa de 50% da cura recebida pelo mesmo alvo enquanto veneno ativo; duração comum ELN ref. 5 s, mínimo 1 s, teto 10 s, K0=105; sem dano inicial nem redução de escudo; 1,4 / 0,9

**D59** — **Aprovado.** Seadramon; Data; 80/75/95/50; 1,6 / 20; Ice Arrow: dano linear 200% SKI ao primeiro inimigo vivo; sem efeito adicional; 1,5 / 1,0

**D60** — **Aprovado.** Devimon; Virus; 75/80/110/35; 1,6 / 15; Death Claw: DoT 8% HP máximo de cada inimigo vivo/tick de 1 s, todos os inimigos vivos na aplicação, duração ELN ref. 6 s, teto assintótico 12 s, K0=110; sem dano direto inicial; 1,5 / 1,0

**D61** — **Aprovado.** Ogremon; Virus; 105/100/50/45; 2,1 / 10; Pummel Whack: dano linear 140% SKI ao primeiro inimigo vivo; se sobreviver, ATK reduzido (ELN intensidade ref. 30%, teto 60%, K0=50), duração fixa 5 s; 1,5 / 0,9

**D62** — **Aprovado.** Sustentação Esperança e Luz: Patamon Hidden Power 90% SKI, Angemon Heaven’s Knuckle cura 52,5% SKI por aliado (dano 100% SKI inalterado), Salamon Sacred Protection 105% SKI, Gatomon Lightning Paw escudo 52,5% SKI por aliado (dano 120% SKI inalterado); ambos escudos 5 s. Seletores nas respectivas fichas. T.K./Kari inalterados.

**Status Alpha 1.11:** D72–D76 são referências MVP; §5.4.2 prevalece no Alpha.

**D72** — **Aprovado.** Golemon — Data; VIT/ATK/SKI/DEF 115/45/35/105; intervalo 2,0 s; energia 12; Rock Guard, exec./aplic. 1,4/0,9 s. DEF própria +30% na primeira aplicação bem-sucedida, +10 pontos percentuais por aplicação posterior, máximo +70%; duração ELN ref. 5 s, teto 10 s, K0=35; contador H21. A intensidade não escala com SKI.

**D73** — **Aprovado.** Aquilamon — Free; VIT/ATK/SKI/DEF 65/95/90/50; intervalo 1,5 s; energia 12; Blast Rings, exec./aplic. 1,5/1,0 s. 4 impactos independentes de 50% SKI; cada hit sorteia uniformemente entre inimigos ainda vivos, com repetição possível. H22.

**D74** — **Aprovado.** Strikedramon — Vaccine; VIT/ATK/SKI/DEF 85/105/55/55; intervalo 1,8 s; energia 10; Strike Fang, exec./aplic. 1,5/0,9 s. 160% SKI ao primeiro inimigo vivo; se sobreviver, Fragmentação ELN ref. 20%, teto assintótico 40%, K0=55, até o fim da batalha. Outros parâmetros preservados.

**D75** — **Aprovado.** Coredramon Azul — Vaccine; VIT/ATK/SKI/DEF 75/70/105/50; intervalo 1,3 s; energia 14; Blue Flare Breath, exec./aplic. 1,4/0,9 s. 180% SKI ao primeiro inimigo vivo, aceleração própria de básicos +25% fixos, duração ELN ref. 5 s, teto 10 s, K0=105. A descrição da habilidade também inclui o texto de Vínculo Dracônico abaixo.

**D76** — **Aprovado.** Coredramon Verde — Virus; VIT/ATK/SKI/DEF 100/105/55/40; intervalo 2,0 s; energia 11; Green Flare Breath, exec./aplic. 1,5/1,0 s. ao primeiro inimigo vivo, dano bruto = SKI efetivo × [1,6 + 1,6 × (1 − HP atual do executor/HP máximo efetivamente disponível do executor)]. 160% em HP cheio, 320% limite teórico em HP zero. Avaliar na aplicação. Nome Green Flare Breath por escolha do responsável. A descrição da habilidade também inclui exatamente o mesmo texto de Vínculo Dracônico abaixo.

**AZ1** — **Aprovado.** Coredramon Azul, ver D75.

**VD3** — **Aprovado.** Coredramon Verde, ver D76.

**SIN3** — **Aprovado (revisável).** Enquanto Coredramon Azul e Coredramon Verde estiverem vivos na mesma equipe, ambos recebem 15% menos dano de ataques básicos. O terceiro integrante não recebe a redução. O efeito opera independentemente de ativar a skill, inclusive no farm, não acumula pela presença nas duas descrições e cessa quando um é derrotado. No MVP, não incluir campo separado de passiva; no Alpha 1.11, COR-A é campo separado para os dois Coredramon. Multiplicador após mitigação/afinidade e demais modificadores convencionais, antes de escudos. **H27 aprovado, mas sujeito a revisão futura por decisão explícita do responsável.**

**IK1** — **Aprovado.** Ikkakumon — Vaccine / Bruiser; VIT/ATK/SKI/DEF 105/85/50/60; HP 210; intervalo 1,8 s; energia 12; Harpoon Torpedo, exec./aplic. 1,5/0,9 s.  dano direto 160% SKI no primeiro inimigo vivo; resistência própria de 40% fixa (H32), duração ELN ref.5 s/teto 10 s, K0=50. Não transfere resistência a aliados.

**GG1** — **Aprovado.** Gaogamon — Data / DPS Bleed; VIT/ATK/SKI/DEF 75/95/75/55; HP 150; intervalo 1,3 s; energia 12; Dash Double Claw, exec./aplic. 1,5/0,9 s.  dano direto 120% SKI no primeiro inimigo vivo; se sobreviver, aplicar Bleed de 95% SKI por ação básica concluída, duração fixa 8 s, H33.

**GB-C1** — **Aprovado.** Garurumon (Black) — Virus / Cleanser; VIT/ATK/SKI/DEF 85/90/60/65; HP 170; intervalo 1,4 s; energia 10; Black Hole, exec./aplic. 1,3/0,8 s.  se houver DEF↓ em aliados vivos, remover integralmente DEF↓ de até dois afetados, prioridade menor HP atual absoluto, empate por ordem de campo, incluindo executor. Se nenhum afetado, +30% DEF fixa ao primeiro aliado vivo da formação, incluindo executor, ELN ref.5 s/teto 10 s, K0=60. Não usar capacidade sobrante para buff quando houver Cleanse. Não limpar outras categorias. A mudança de alvo do buff (frente, não menor HP) foi aprovada; a regra D85 Rookie permanece distinta.

**IC1** — **Aprovado.** Icemon — Data / Tanque controlador; VIT/ATK/SKI/DEF 110/55/55/80; HP 220; intervalo 1,8 s; energia 12; Iceball Bomb, exec./aplic. 1,5/0,9 s.  selecionar inimigo vivo de maior frequência efetiva de básicos no instante da aplicação, considerando haste/Slow/Takato sem zerar por pausas de skills/stun; empate ordem de campo. Dano 160% SKI, sobrevivente recebe Slow de 35% fixo (redução de frequência, não acréscimo de intervalo), ELN ref.5 s/teto 10 s, K0=55, H25.

#### 5.4.1. Configuração Alpha — M1C01–M1C05 ratificadas

Ratificação em 15/12/2026 após revisão conceitual. A configuração abaixo substitui os efeitos herdados D57–D61 apenas no Alpha; atributos, afinidade, classificação, intervalo, energia e execução/aplicação preservados. SKI efetiva; I em pp; H = HP atual/HP máximo disponível. Todos os alvos ativos individuais são o primeiro inimigo vivo.

| ID / forma | Skill ativa Alpha | Passiva Alpha | Farm comum |
| --- | --- | --- | --- |
| M1C01 Kabuterimon | Electro Shocker: 160% SKI de dano direto; sobrevivente recebe supressão min(60; 31 + 0,0567 × SKI)%, 5 s (GC06 ajustado) | KAB-A — Static Interference: 40% chance por básico válido de suprimir 15% da geração individual de energia do alvo sobrevivente por 3 s | Não |
| M1C02 Togemon | Needle Spray: Poison min(14; 7 + 0,0081 × SKI)% HP máximo original por tick de 1 s, 5 s; anticura fixa 50% enquanto ativo | TOG-A — Parasitic Vines: básico contra alvo sob Poison de qualquer origem cura 3% HP máximo disponível do aliado vivo de menor H, inclui executor (M1C02-R) | Condicional a Poison |
| M1C03 Seadramon | Ice Arrow: 200% SKI de dano direto | SEA-B — Glacial Focus: +3 energia a partir do segundo básico consecutivo contra o mesmo indivíduo | Não |
| M1C04 Devimon | Death Claw: DoT min(13; 7 + 0,0064 × SKI)% HP máximo original por tick de 1 s, 6 s, cada inimigo vivo na aplicação | DEV-A — Cruel Intent: +25% dano básico próprio contra alvo H≤0,50 | Sim |
| M1C05 Ogremon | Pummel Whack: dano 140% SKI; sobrevivente recebe ATK↓ min(60; 23 + 0,0851 × SKI)%, 5 s | OGR-A — Grudge: após 3 básicos recebidos, armazena uma carga que fortalece o próximo básico próprio em 40% | Sim |

**Operação:** KAB-A segue TEN-A/H10/H16/PAS19/PAS20, sem drenagem ou cancelamento de sequência; prevalece maior supressão. TOG-A segue PAL-A revisada: Poison apenas, qualquer origem, estado anterior ao básico; cura depois da ação/lote conforme convenção de teste, TK1/PAS16/PAS18/PAS18.1/H4, sem reviver ou curar após fim da batalha. TOG-A com T.K. = 3,6% HP antes de anticura. Needle Spray não causa dano imediato nem bônus contra escudo. SEA-B: memória do último alvo de básico válido, mantém durante pausas/skills; trocar de indivíduo ou começar batalha reinicia. Energia nominal 20→23, aplicar H16, não gera energia no Farm. DEV-A verifica H antes do impacto, não modifica DoT. Death Claw é DoT não Poison; sem dano imediato. OGR-A segue GOB-B (uma carga máxima, recebimentos enquanto armado descartados, reinício após consumo, sem golpe ou energia extra, impacto absorvido por escudo conta se sobreviver). Poison Ivy/Needle Spray são Poison; Temptation é Poison (M1U02); Night of Fire/Death Claw/Death Cloud não são Poison. H15 e homologação C14/H20 mantidas.

**Evidência experimental:** DMI_Alpha_Champion_Mapa1_Testes.zip: 11.360 chamadas, pool 33 formas, 83 KOs mútuos, zero censuras. Modos sem passiva bilateral e com passiva bilateral, não comparação unilateral. Curvas iniciais substituídas em Needle Spray e Death Claw para preservar 8% no Nv20, tamanho 100%. Bateria 240 confrontos por focal: ALN sem passivas 530/1200; Alpha inicial 531/1200; Alpha com curvas finais 535/1200 (113/75/135/95/117 por focal). Integradas 268/480 sem passiva, 284/480 finais. SEA-A e SEA-B 137/240 cada no ensaio de sensibilidade; selecionada SEA-B. Farm real M1 saturado, estresse artificial não representa mapas futuros.

**Revisão PAS14/PAS22/M1R02-R/M1C02-R:** DMI_Alpha_Revisao_Poison_Guilmon.zip: 7.920 chamadas, 30 KOs mútuos, zero censuras; todos com passivas bilaterais. Com as duas mudanças, Champion 536/1200 (113/75/136/95/117), integradas 285/480, Rookie 588/1200 vs referência reexecutada 591/1200. Palmon+Impmon cura média 9,92→8,85, Togemon+Devimon 19,88→13,29; vitórias inalteradas nesses pares (32/120 e 23/120). Guilmon contra Matt 50→49/120; Growlmon/WarGrowlmon inalterados no teste. Origem/categoria testadas unitariamente; sem teste real de Cleanse/imunidade da Black ou novo Farm. Não extrapolar a ausência de impacto para futuras composições. C14/H20 e interações simultâneas continuam pendentes.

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

**Evidência PS17 (seed 17192026; configuração NEW ratificada em 18/12/2026):** 2.416 casos, 10.656 combates, 30 KOs mútuos como derrotas, zero censuras reportadas. 47 fichas; 28 pares ALN auditados em 27 formas. Comparação bilateral; REF/OFF isolam ALN8; BASE/AQU/STR/NEW isolam variantes de Aquilamon e Strikedramon com demais passivas ativas.

| Ambiente | Casos por modo | REF | OFF | BASE | AQU | STR | NEW |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Champion PvP | 800 | 427 | 428 | 427 | 427 | 427 | 427 |
| Farm sintético Champion | 160 | 150 | 150 | 151 | 151 | 151 | 151 |
| Estresse | 240 | 80 | 80 | 76 | 76 | 76 | 76 |
| Dupla Coredramon | 256 | 135 | 135 | 152 | 152 | 152 | 152 |
| Regressão ALN8 | 960 | 427 | 426 | — | — | — | — |

AQU-B: 113 ativações, 220 impactos, 398,1 energia adicional em 240 cenários focais; STR-B: 14 básicos no quarto acúmulo em 240 cenários focais. Nenhum desfecho de vitória mudou entre BASE e NEW; não implica equivalência de dano. Regressão ALN8: duas vitórias viraram derrotas e uma derrota virou vitória. Equivalência SIN3 antiga/nova em seis testes determinísticos reportada. Farm sintético não representa população real Rookie do M2; sem estágios mistos, autonomia, poções ou homologação de C14/H20/PAS21. Sem ajuste de atributos naturais. Evidências originais mantidas no pacote experimental PS17, não reexecutadas nesta consolidação.

### 5.5 Ultimate — iniciais e Jogress

#### 5.5.1. Controle herdado (MVP; não implementar ELN no Alpha)

- MetalGreymon / Greymon; Vaccine; 150/140/80/80; 2,0 s / 10; Giga Destroyer; Dano 200% SKI a todos os inimigos vivos, depois 100% SKI adicional em um alvo vivo, prioridade de campo 2→1→3. Sem escudo.; Linear; 1,8 / 1,2

- WereGarurumon / Garurumon; Data; 130/105/140/75; 1,5 s / 15; Kaiser Nail; DEF −20% fixa em todos os inimigos vivos; alvo prioritário 2→1→3 recebe −30% total (10 pontos percentuais adicionais). Duração ref. 5,5 s, teto assintótico 11 s; sem dano direto.; ELN duração / 140; 1,5 / 0,9

- Paildramon / ExVeemon + Stingmon; Free; 175/190/190/120; 1,8 s / 25; Sting Strike; Dano inicial 180% SKI no menor EHP restante; se o golpe eliminar o alvo, repete contra o sobrevivente de menor EHP, com 20% de perda multiplicativa por repetição. Sem debuff.; Linear; 1,6 / 1,0

- WarGrowlmon / Growlmon; Virus; 145/155/65/85; 2,4 s / 8; Assault Balancer; Buff próprio ATK +25% ref. e DEF +7,5% ref., ambos por 6 s fixos; tetos assintóticos +50% e +15%, respectivamente. Sem dano direto.; ELN intensidade (cada efeito) / 65; 1,6 / 1,0

- Rapidmon (verde) / Gargomon; Vaccine; 120/90/130/110; 1,2 s / 12; Golden Triangle; Dano 80% SKI a todos os inimigos vivos, stun único em inimigo vivo com skill em cast cujo efeito ainda não foi aplicado no instante da aplicação; se nenhum, primeiro inimigo vivo. Duração ref. 1,5 s, teto 3 s.; Linear dano; ELN duração stun / 130; 1,5 / 0,9

- MagnaAngemon / Angemon; Vaccine; 140/95/125/90; 1,4 s / 16; Heaven’s Gate; Dano 120% SKI ao primeiro inimigo vivo + cura 40% SKI por aliado vivo, inclusive executor.; Linear ambos; 1,7 / 1,1

- Angewomon / Gatomon; Vaccine; 125/105/140/80; 1,6 s / 12; Heaven’s Charm; Dano 140% SKI ao primeiro inimigo vivo + escudo 40% SKI por aliado vivo, inclusive executor, 5 s fixos.; Linear ambos; 1,5 / 1,0

**D48** — **Aprovado.** Ultimate convencionais e seletores conforme fichas acima, com D50/D51.

**D50** — **Aprovado.** Paildramon: ficha final Sting Strike, F=1,5; J1–J13.

**D51** — **Aprovado.** Ultimate consolidados acima. Não impor igualdade isolada de DPS; avaliar composições completas. Dinobeemon permanece fora do elenco inicial (D49).

C16 permanece: formação em campo e sequência de skills independentes. A prioridade 2→1→3 usa slots fixos; nunca renumerar após derrota. MetalGreymon resolve dano em área antes de selecionar sobrevivente para o adicional; WereGarurumon aplica um único debuff por alvo (−20% ou −30%), respeitando não cumulatividade. Rapidmon seleciona o stun na aplicação, após o dano coletivo, sem aguardar cast futuro; desempate entre vários casts elegíveis por H4; prioridade de eventos C14. Para Paildramon, reavaliar alvos vivos a cada aplicação, encerrar cadeia no primeiro golpe não letal ou na ausência de sobreviventes. Não tratar cada repetição como nova skill independente; sem recarga ou energia adicional. Resolver a cadeia na mesma aplicação, sem ampliar o cast reservado, conforme H22; sincronização visual a validar. Não restaurar o debuff de ATK descartado. Empate de EHP por H4; detalhes de modificadores dependentes de estado a homologar.

#### 5.5.2. Configuração Alpha — UT01–UT07 ratificadas

As sete fichas abaixo substituem os efeitos ativos/passivos herdados acima no Alpha. Atributos naturais, afinidades, intervalos, energia natural, execução/aplicação e fatores de forma preservados. H = HP atual / HP máximo disponível, SKI = SKI efetiva. Intensidades ALN em pp. UT01–UT07 são identificadores de seleção, não renumeração de D48/D50/D51. Todas ratificadas em 15/12/2026.

| ID / forma | Skill ativa Alpha | Passiva Alpha | Farm comum |
| --- | --- | --- | --- |
| UT01 MetalGreymon | Giga Destroyer: 200% SKI a cada inimigo vivo, depois 100% SKI adicional ao sobrevivente prioritário 2→1→3 | MG-B — Iron Courage: +10% dano básico próprio e −10% dano básico recebido enquanto H ≥ 0,70 | Sim |
| UT02 WereGarurumon | Kaiser Nail: DEF↓ coletiva min(60;19 + 0,0320 × SKI)%, por 5,5 s; alvo prioritário 2→1→3 recebe 10 pp adicionais, limitado a 60%; sem dano direto | WG-A — Piercing Claws: 40% chance por básico válido de DEF↓ 15% no alvo sobrevivente, por 4 s; H10/PAS19/PAS20 | Sim |
| UT03 Paildramon | Sting Strike: 180% SKI ao inimigo de menor EHP restante; repetir após eliminação pessoal contra próximo sobrevivente de menor EHP, multiplicando dano por 0,8 a cada repetição | PD-B — Relentless Momentum: após eliminação pessoal com dano direto de básico ou skill, +10% frequência própria por 4 s; renova sem acumular, energia por básico permanece 25 | Sim |
| UT04 WarGrowlmon | Assault Balancer: ATK↑ próprio min(50;18 + 0,0500 × SKI)% e DEF↑ próprio min(15;5 + 0,0120 × SKI)%, ambos por 6 s; sem dano direto | WGR-B — Last Stand: +20% dano básico próprio quando H ≤ 0,50; adicionalmente −10% dano direto recebido quando H ≤ 0,25 | Sim |
| UT05 Rapidmon (verde) | Golden Triangle: Stun 1,7 s priorizando inimigo vivo com skill em execução e efeito ainda pendente, fallback primeiro inimigo vivo; HoT em um aliado vivo de menor H, inclui executor, 3 ticks de 15% SKI aos 1/2/3 s, total nominal 45% SKI; sem dano direto ou marca mecânica | RAP-B — Emergency Breeze: a cada 3 básicos concluídos, cura o aliado vivo de menor H (inclui executor) em 6% do HP máximo disponível, ou 10% se H ≤ 0,30 | Sim |
| UT06 MagnaAngemon | Heaven’s Gate: 120% SKI ao primeiro inimigo vivo + cura instantânea 40% SKI por aliado vivo, inclui executor | MA-A — Call of Hope: +5 energia por básico válido se pelo menos outro aliado vivo H ≤ 0,50; base 16, total nominal 21; H16 | Não |
| UT07 Angewomon | Heaven’s Charm: 140% SKI ao primeiro inimigo vivo + escudo 40% SKI por aliado vivo, inclui executora, 5 s | AW-A — Sacred Barrier: enquanto viva, aliados (inclui executora) com qualquer escudo ativo recebem 15% menos dano direto, exclui DoT/Bleed; H32/PAS21 | Condicional a escudo externo |

**Operação e limites.** Kaiser Nail aplica um único DEF↓ por alvo; prioridade de slots fixos conforme C16. Piercing Claws não retroage ao golpe disparador. Relentless Momentum segue H25/H10; sem transferência a aliados, sem energia extra por eliminação, não contar eliminações de terceiros nem prolongar batalha encerrada. A cadeia de Sting Strike preserva D50/H22; EHP considera resistências elegíveis e escudo, com homologação do seletor pendente. Last Stand não altera ATK/DEF persistentes por si só; os buffs da skill continuam independentes. Rapidmon segue TT-A/CH06 para alvo fixo do HoT, ausência de cura inicial, H4 para empate de casts, contador por batalha, sem reviver, TK1/H17/PAS18/PAS18.1; com T.K. a cura passiva equivale a 7,2% ou 12%, e HoT a 54% SKI nominal. O dano coletivo herdado foi substituído pelo HoT, não somado; marcação de alvo apenas ideia visual futura, sem mecânica aprovada. Reaplicação/concorrência de HoT, SKI entre ticks/derrota, C14/H20 e ordem de reações seguem pendentes. Call of Hope não gera energia no Farm nem durante o dano sofrido por aliado; Beacon of Hope não selecionada. Sacred Barrier não acumula com Salamon/Gatomon, prevalece maior intensidade elegível por PAS21; regra geral de Jogress/linhagens compostas permanece pendente.

**Evidência experimental (DMI_Alpha_Ultimates_Iniciais_Testes.zip).** 7.200 chamadas ao motor: 2.520 individuais, 1.680 Farm, 1.080 integradas, 1.440 sensibilidade e 480 Jogress; zero KO mútuo e zero censura. Vitórias individuais agregadas 461/840 herdadas, 465/840 ALN sem passiva, 479/840 completas; integradas 213/360, 210/360 e 242/360. Comparação Jogress 146/240 sem passiva e 147/240 com Relentless Momentum. Rapidmon: 106/160 com HoT 45% e cura 6–10%, contra 103/160 com cura 6–8%. Resultados não equivalem a homologação; amostras de Farm em M3 superdimensionadas para Ultimate; não há mapas de nível adequado nem teste de autonomia contínua. Monitorar poder natural de Paildramon (675 pontos vs 450 convencionais) e composições de sustentação. Nenhuma mudança de atributos ou ajuste adicional foi ratificado.

### 5.6 Ultimate — Mapas de Farm e Silphymon

**Status Alpha 1.9:** D63–D67 abaixo são controles herdados; §5.6.1 prevalece.

**D63** — **Aprovado.** Tentomon → Kabuterimon → MegaKabuterimon (AtlurKabuterimon); Vaccine / tanque controlador; 155/85/75/135; 310; 1,8 s / 12; Horn Buster; 1,6 / 1,0 s. Primeiro inimigo vivo: dano direto linear de 160% SKI (120 bruto ref.). Drenagem coletiva adversária de até 20 pontos fixos, sem transferir energia ao executor; ocorre mesmo se o alvo do dano morrer. Se alvo sobreviver, suprimir 50% fixos da sua geração individual de energia, duração ELN ref. 5 s, mínimo 1 s, teto assintótico 10 s, K0=75. Não afeta geração de outros aliados nem interrompe sequência iniciada.

**D64** — **Aprovado.** Palmon → Togemon → Lillymon; Data / suporte ofensivo antissustentação; 120/80/170/80; 240; 1,5 s / 16; Temptation; 1,5 / 0,9 s. Primeiro inimigo vivo: DoT de 8% do HP máximo do alvo por tick de 1 s, mitigado normalmente; +50% de efetividade exclusivamente sobre escudos (H19), não ignora escudos. Redução fixa de 50% da cura recebida e apropriação de 50% da cura efetivamente impedida. Duração compartilhada ELN ref. 5 s, mínimo 1 s, teto 10 s, K0=170. Cura apropriada ao aliado vivo de menor %HP da equipe de Lillymon, inclui a própria, exige Lillymon viva; sem overhealing artificial, sem reaplicar bônus do aplicador, sujeita à anticura do destinatário e sem apropriação recursiva.

**D65** — **Aprovado.** Betamon → Seadramon → MegaSeadramon; Data / DPS de alvo único; 125/90/180/55; 250; 1,9 s / 22; Thunder Javelin; 1,8 / 1,2 s. Primeiro inimigo vivo: dano direto linear de 300% SKI (540 bruto ref.), penetração de 10% da DEF efetiva apenas para Thunder Javelin (H18).

**D66** — **Aprovado.** Impmon → Devimon → Mephistomon; Virus / DPS periódico coletivo e pressão de backline; 125/90/180/55; 250; 1,6 s / 18; Death Cloud; 1,5 / 1,0 s. DoT de 10% do HP máximo de **cada inimigo vivo** no momento da aplicação, ticks a cada 1 s, duração ELN ref. 6 s, teto assintótico 12 s, K0=180. Somente o último inimigo vivo na aplicação recebe a marca que redireciona os próprios básicos de Mephistomon; outros recebem apenas DoT. A marca não muda os seletores das skills ou ataques dos aliados; exige Mephistomon e alvo vivos e seu DoT ativo. Provocar prevalece temporariamente; após expiração, a marca volta a valer se ainda válida. Se marca expirar/alvo morrer, retornar à seleção convencional, não remarcar automaticamente outro inimigo. Nenhum dano direto inicial. Contra alvo único ainda aplica o DoT de 10%; direcionamento é redundante.

**D67** — **Aprovado.** Goblimon → Ogremon → Etemon; Virus / tanque protetor; 180/110/55/105; 360; 2,0 s / 12; Love Serenade; 1,5 / 0,9 s. Todos os inimigos vivos: redução de ATK fixa de 25%, duração ELN ref. 5 s, teto assintótico 10 s, K0=55; Provocar coletivo de 3 s fixos, somente básicos. Nenhum dano direto. Provocar termina quando Etemon é derrotado; redução de ATK permanece até expiração.

### 5.6.1 Ultimate do Mapa 1 — Alpha 1.9 (aprovado)

M1U01–M1U05 substituem os efeitos herdados D63–D67 no Alpha; atributos, afinidades, tempos e energia dessas fichas permanecem. F=1, orçamento 450. SKI efetiva; intensidades abaixo em percentuais.

- **M1U01 — MegaKabuterimon (MKA-B, Electrostatic Armor):** Horn Buster: 160% SKI ao primeiro inimigo vivo; drena até 20 de energia coletiva mesmo se o alvo morrer, sem transferência ou cancelamento de sequência. Sobrevivente: supressão individual min(70;35 + 0,0519 × SKI)%, 5 s. Passiva: recebe 10% menos dano direto de inimigos sob supressão energética de qualquer origem.
- **M1U02 — Lillymon (LIL-A, Parasitic Vines):** Temptation: Poison no primeiro inimigo vivo, 5 s, ticks de 1 s, min(16;7 + 0,0057 × SKI)% do HP máximo original por tick; +50% efetividade exclusivamente contra escudos (H19), anticura 50% enquanto ativo, apropriação de 50% da cura efetivamente impedida conforme D64/H17 e TK1 revisada. Básico contra alvo sob Poison de qualquer origem cura 4% do HP máximo disponível do aliado vivo de menor H, inclui executora; TK1/PAS14/16/18/18.1 e H4. Condição anterior ao básico; sem reviver ou curar após fim da batalha.
- **M1U03 — MegaSeadramon (MSEA-A, Thunder Focus):** Thunder Javelin: 300% SKI primeiro inimigo vivo, penetração de 10% da DEF efetiva nesse impacto. Após pelo menos dois básicos consecutivos contra o alvo da skill desde a última aplicação de skill, +15% de dano da skill (345% SKI); consome condição na skill. Contador reinicia na troca de alvo ou aplicação de skill.
- **M1U04 — Mephistomon (MEP-A, Cruel Intent):** Death Cloud: todos os inimigos vivos na aplicação, DoT 6 s, ticks de 1 s, min(15;8 + 0,0043 × SKI)% do HP máximo original por alvo, sem dano inicial. Marca somente último inimigo vivo; redireciona exclusivamente próprios básicos enquanto marca e DoT ativos e ambos vivos; Provocar prevalece, marca retorna se válida; sem remarcação automática, sem afetar skills ou aliados. Passiva: +30% dano básico contra alvo com H≤0,50 antes do impacto.
- **M1U05 — Etemon (ETE-A revisada, Retribution):** Love Serenade: ATK↓ coletivo min(60;10 + 0,1062 × SKI)%, 5 s; Provocar coletivo 3 s somente básicos, sem dano direto; Provocar termina na derrota de Etemon, ATK↓ permanece. A cada três básicos recebidos, contra-ataca primeiro inimigo vivo (prioridade 1→2→3) com 40% do dano bruto de básico normal; intervalo mínimo 3 s. Contador satura em três durante cooldown; próximo impacto elegível após intervalo pode disparar reação. Sem energia, alteração do temporizador natural ou disparo de outros contra-ataques/passivas de básico; Etemon e alvo vivos; afinidade, mitigação e escudos normais. Processamento após lote de básicos é convenção aceita para teste; homologação geral C14/H20 permanece pendente.

**Evidência e ratificação:** PS15.1, 3.168 combates, pool 38, 5 KOs mútuos, zero timeouts conforme relatório experimental. Passivas bilaterais. M1U01–05 ratificadas em 16/12/2026; PS15.2 dispensada pela equipe. TK1 na apropriação foi corrigida após a bateria e não ressimulada. Não promover triagem a homologação integral. Pendências gerais de concorrência, C14/H20 e PAS21 preservadas.

**Status Alpha 1.12:** D77–D81 são controles MVP; §5.6.2 prevalece no Alpha.

**D77** — **Aprovado.** Gogmamon / Data / tanque protetor; 165/65/50/170; 2,0 / 12; Crystal Guard; 1,6/1,0. +40% DEF própria inicial, +10 pp por aplicação bem-sucedida, cap +80%, aliados vivos recebem metade da intensidade (20→40%), duração comum ELN ref. 6 s/teto 12, K0=50, H21. Sem dano.

**D78** — **Aprovado.** Garudamon / Free / DPS multihit; 100/135/145/70; 1,5 / 12; Wing Blade; 1,7/1,1. seis impactos aleatórios independentes; no n-ésimo sobre o mesmo inimigo, dano bruto=0,40 SKI×[1+0,10(n−1)]; contador por alvo por execução.

**D79** — **Aprovado.** Cyberdramon / Vaccine / DPS debuffer; 125/150/85/90; 1,8 / 10; Erase Claw; 1,7/1,1. 200% SKI primeiro inimigo vivo; sobrevivente recebe f=0,20 F_ELN(r) de Fragmentação cumulativa, K0=85, teto por aplicação 40%, cap agregado 75% conforme H28.

**D80** — **Aprovado.** Wingdramon / Vaccine / DPS acelerador; 110/100/165/75; 1,3 / 14; Blaze Sonic Breath; 1,6/1,0. 200% SKI primeiro inimigo vivo; frequência própria de básicos +35% fixa, duração ELN ref.6 s/teto12, K0=165.

**D81** — **Aprovado.** Groundramon / Virus / bruiser; 145/145/80/80; 2,0 / 11; Blaze Terra Breath; 1,7/1,1. 200% SKI + 180% SKI×(1−HP atual do executor/HP máximo disponível do executor), primeiro inimigo vivo, coeficiente 2→3,8, H26.

Vínculo Dracônico D80/D81: descrição de ambas skills inclui Vínculo Dracônico: enquanto ambos vivos na mesma equipe, cada um recebe 15% menos dano de básicos; terceiro não; não acumula, atua no farm, H27. Não estender automaticamente a pares entre estágios.

### 5.6.2. Configuração Alpha — Ultimate Mapa 2 (1.12)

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

**Evidência PS18 (seed 18192026):** 12.552 combates, 2.472 cenários, 20 KOs mútuos (derrotas), zero censuras; triagem separada de 1.296 combates. 17 Ultimate, passivas bilaterais; níveis 5/25/45/72/100 e tamanhos 100/160 nos confrontos PvP. Arquivo DMI_PS18_Implementacao_e_Testes.zip preservado.

| Focal PvP (240 cada) | OFF | BASE | STAT | NEW |
| --- | ---: | ---: | ---: | ---: |
| Gogmamon | 98 | 103 | 93 | 97 |
| Garudamon | 123 | 131 | 132 | 130 |
| Cyberdramon | 129 | 129 | 133 | 133 |
| Wingdramon | 140 | 136 | 137 | 136 |
| Groundramon | 109 | 105 | 106 | 106 |

NEW usa GOG-A e k=0,0573; ALT usa GOG-B e k=0,0573; BOOST usa GOG-A e k=0,0745. ALT 93/240, BOOST 98/240; não confundir nenhuma dessas variantes com a combinação ratificada GOG-B + 0,0745. NEW gerou 277 camadas aliadas, consumiu 228 e mitigou 4.203,39 de dano antes de escudos/clamp; ALT 201/42/499,91. GAR-B isolada: 131 ativações, 258 extras, 193 na frente, 755,34 energia efetiva; CYB-B isolada: 30 básicos no novo teto em 13/240 PvP; 22/96 casos de sustentação chegaram ao teto. Vínculo NEW 188/384 versus NOBOND 164/384; LEGACY 188/384, equivalência nos 384 casos, validação histórica separada restrita a básicos naturais. Fragmentação máxima amostral 74,8579%, cap 75% confirmado deterministicamente. Wingdramon aceleração ativa 48,42% do tempo vivo; Groundramon coeficiente médio 252,34% SKI em 282 casts PvP. 

**Verificação complementar 19/12/2026 (PS18-RATIFIED, separada da bateria histórica):** reexecução dos 456 cenários focais de Gogmamon de PS18 com GOG-B + k=0,0745, ATK50/SKI65, demais passivas novas bilaterais: 93/240 PvP, 46/48 Farm sintético, 19/72 estresse, 0/96 sustentação; zero KOs mútuos/censuras. PvP: 42 camadas aliadas consumidas, 496,95 dano nominal mitigado. Testes validate_ps18.py passaram. A ratificação permanece válida conforme decisão explícita; não implica superioridade de GOG-B sobre GOG-A. A combinação exata não foi reexecutada em todos os cenários focais dos demais Digimon. Farm sintético Ultimate×Ultimate não representa Farm real; sustentação 2×3 é teste de duração, não matchmaking. C14/H20/PAS21, autonomia, poções, estágios mistos e motor de produção continuam fora da homologação.

**D82** — **Aprovado.** Silphymon — Free / DPS protetor; VIT/ATK/SKI/DEF 100/175/330/70; HP 200; F=1,5; intervalo 1,8 s; energia 22; Dual Sonic Arrow, exec./aplic. 1,5/0,9 s.  seis impactos globais H29–H31, sorteio uniforme entre todos os vivos incluindo executor, independente por impacto. Contador por alvo e por execução. Inimigo: dano bruto = 0,55×SKI efetiva×[1+0,10(n−1)]. Aliado: escudo bruto = SKI efetiva×[0,25+0,06(n−1)], duração fixa 5 s, H11 (novo versus capacidade restante, sem soma). H22 para resolução sequencial. Aquilamon + Gatomon, ambos Champion Nv≥75, 180 chips, sem Bits ou material adicional; J7/J8. J13 permanece vigente.

**D90** — **Aprovado.** Zudomon — Vaccine / Bruiser retaliação; VIT/ATK/SKI/DEF 155/125/80/90; HP 310; intervalo 1,8 s; energia 12; Vulcan's Hammer, exec./aplic. 1,7/1,1 s.  primeiro inimigo vivo, dano bruto 160% SKI + retaliação armazenada; consumo na aplicação bem-sucedida; resistência própria 40% fixa, ELN ref.6 s/teto 12 s, K0=80. Acúmulo desde o início da batalha segundo H35, sem depender de resistência ativa.

**D91** — **Aprovado.** MachGaogamon — Data / DPS Bleed; VIT/ATK/SKI/DEF 110/140/120/80; HP 220; intervalo 1,3 s; energia 12; Winning Knuckle, exec./aplic. 1,6/1,0 s.  mesmo seletor de IC1; dano 125% SKI, sobrevivente recebe Bleed 100% SKI por ação básica concluída, duração fixa 8 s, aplicações independentes cumulativas H33.

**D92** — **Aprovado.** WereGarurumon (Black) — Virus / Cleanser; VIT/ATK/SKI/DEF 130/155/75/90; HP 260; intervalo 1,4 s; energia 10; Shadow Purification, exec./aplic. 1,5/0,9 s.  se algum aliado vivo tiver DEF↓ ativa, purificar integralmente DEF↓ de todos os aliados vivos afetados, incluindo executor. Caso nenhum tenha DEF↓, conceder imunidade temporária a novas aplicações de DEF↓ a todos os aliados vivos, incluindo executor, ELN ref.5 s/teto 10 s, K0=75. H36. Ramos mutuamente exclusivos; não concede buff DEF↑ nem imunidade após Cleanse; outras categorias intactas. Especialização deliberadamente situacional; MetalGarurumon (Black) futuro poderá ampliar utilidade, sem ficha Mega aprovada.

**D93** — **Aprovado.** Meteormon (Insekimon) — Data / DPS acelerador; VIT/ATK/SKI/DEF 120/185/70/75; HP 240; intervalo 3,0 s; energia 18; Galactic Flare, exec./aplic. 1,5/0,9 s.  Galactic Flare sem dano direto. Meteormon recebe +200% frequência própria fixa, demais aliados vivos +20% frequência fixa, duração ELN ref.8 s/teto 16 s, K0=70. Maior buff de frequência prevalece H25/H10. Durante aceleração própria de Galactic Flare, energia por ação de Meteormon cai de 18 para 6; na expiração retorna a 18 imediatamente. Não compensar Takato ou aceleração residual nos aliados, não aplicar regra global de compensação. Farm comum continua sem skill/energia. Intervalo natural 3 s, sob buff próprio 1 s antes de outros modificadores.

**D93.1** — **Aprovado.** Compensação específica: somente durante a aceleração própria de Galactic Flare, energia por ação de Meteormon 6 em lugar de 18; volta imediatamente a 18 ao expirar. Não compensar Takato ou aliados. H16 sobre contribuição vigente. Ver equações nas Fórmulas.

**D86–D89** — **Em aberto.** Numeração conceitual anterior não consolidada (GDD 0.51 §12.60); não atribuir esses IDs às fichas. Fichas aprovadas sob IK1, GG1, GB-C1, IC1; não atribuir IDs por inferência.

| Afinidade | Rookie | Champion | Ultimate | Total |
|---|---:|---:|---:|---:|
| Vaccine | 7 | 8 | 8 | 23 |
| Data | 5 | 6 | 6 | 17 |
| Virus | 5 | 5 | 5 | 15 |
| Free | 3 | 3 | 3 | 9 |
| **Total** | **20** | **22** | **22** | **64** |

## 6. Tamers

**T1** — **Aprovado.** Tamer escolhido entra no roster de Tamers; pode ser trocado posteriormente.

**T2** — **Aprovado.** Benefícios gerais, desenhados intencionalmente para sinergia com o parceiro canônico, sem exigência de espécie ou linha.

**T3** — **Aprovado.** Progressão individual do Tamer por nível; somente nível no escopo inicial.

**T5** — **Aprovado.** Um Tamer ativo por equipe; os demais permanecem no roster.

**T6** — **Aprovado.** Passivas no MVP exclusivamente de combate, conforme 0.31; efeitos econômicos/XP/poções não fazem parte das passivas vigentes.

**T7** — **Aprovado.** Uma passiva única fixa por Tamer, não escala com nível; nível é progressão e trilha de marcos.

**T8** — **Aprovado.** Somente o Tamer ativo recebe XP nas atividades elegíveis.

**T9** — **Aprovado.** Níveis de Tamer ilimitados.

**T11** — **Aprovado.** Troca somente fora de combate.

**T12** — **Aprovado.** Fontes de XP iguais às dos Digimon na baseline MVP; crédito único XP9/BAL2, não agregado. Impacto de XP-Alpha em Tamer não avaliado nesta rodada.

**T13** — **Aprovado.** Marcos únicos por Tamer/conta, resgate manual sem expiração, PROG3/5/6.

**T14** — **Aprovado.** Somente o Tamer ativo concede a passiva.

**T15** — **Aprovado.** Tai: +8% ATK (correção 0.31), não +10%.

**T20** — **Aprovado.** Henry: −10% dano recebido de básicos inimigos; não reduz skill/DoT.

**T23** — **Aprovado.** Takato +5% frequência, energia por básico inalterada.

**T24** — **Aprovado.** Matt +20% dano contra alvo com debuff de propriedade, não por quantidade; stun, Poison, Burn, Bleed e outros controles sem redução de propriedade não qualificam por si só.

**T25** — **Aprovado.** Ken −20% execução e instante relativo de aplicação de skills; duração do efeito não alterada.

**T26** — **Aprovado.** MVP 0.54: +20% cura exclusivamente de skills. Alpha/Beta: substituição de escopo por TK1 (Modelo B), +20% cura de skills e passivas em combate; não poções, Hub ou recuperação entre batalhas.

**T27** — **Aprovado.** Kari +20% capacidade inicial de absorção dos escudos aplicados.

**T28** — **Aprovado.** Davis +5% dano geral; Henry mantém redução de básicos. Valores fixos.

**TK1** — **Aprovado (Alpha, Modelo B).** T.K. multiplica por 1,20 toda cura produzida por skills e passivas durante combate (inclui Farm), antes de anticura e limite de HP faltante. Exclui poções, Hub e recuperação entre encontros. Gentle Breeze de Terriermon: 5% → 6%; de Gargomon: 6% → 7,2%; HoT de 15% SKI/tick → 18% SKI/tick. T27/Kari inalterada. Apropriação de cura D64: aplicar TK1 da equipe de Lillymon à nova aplicação de cura, antes da anticura e limite de HP faltante; não reaplicar bônus do aplicador original.

## 7. Evolução, qualidade, aquisição e Jogress

**Digi-E1** — **Aprovado.** Evolução ordinária permanente; nível e tamanho preservados.

**Digi-E2** — **Aprovado.** Ovo gera Rookie; Champion/Ultimate exigem nível/material; convergência de formas equivalente sob mesmas variáveis (E8–E11).

**E7** — **Aprovado (escopo MVP).** Silphymon usa os mesmos requisitos e custos de Paildramon, com receita Aquilamon + Gatomon (J7/J8). Detalhes de futuras fusões em aberto, fora do MVP.

**E8** — **Aprovado.** Evolução sempre exige nível e material.

**E9** — **Aprovado.** Chips genéricos no MVP (ECO21/22); arquitetura suporta chips específicos de elemento sem confundir afinidade.

**E10** — **Aprovado.** Arquitetura admite requisitos adicionais materiais ou não materiais por linha, não presumir implementação. Gotsumon possui dois caminhos evolutivos distintos e permanentes, escolhidos na evolução Champion (Digi-E1).

**E11** — **Aprovado (Alpha/Beta).** Rookie 1; starter 5; Champion 20; Ultimate 45; Mega 70. Cap de Digimon 100 (Digi-P1/XP3). Requisitos de material continuam E8/ECO21–22; Mega: nível aprovado, fichas, materiais e implementação em aberto. MVP 0.54 permanece 20/75/200 provisório.

Linhas Rookie → Champion → Ultimate: Agumon → Greymon → MetalGreymon; Gabumon → Garurumon → WereGarurumon; V-mon → ExVeemon, Wormmon → Stingmon, ExVeemon + Stingmon → Paildramon; Guilmon → Growlmon → WarGrowlmon; Terriermon → Gargomon → Rapidmon; Patamon → Angemon → MagnaAngemon; Salamon → Gatomon → Angewomon; Gomamon→Ikkakumon→Zudomon; Gaomon→Gaogamon→MachGaogamon; Gabumon (Black)→Garurumon (Black)→WereGarurumon (Black); Gotsumon→Icemon→Meteormon (Insekimon), em paralelo a Golemon→Gogmamon.

Linhas Mapa 1: Tentomon→Kabuterimon→MegaKabuterimon; Palmon→Togemon→Lillymon; Betamon→Seadramon→MegaSeadramon; Impmon→Devimon→Mephistomon; Goblimon→Ogremon→Etemon. Mapa 2: PVE18/PVE19. Silphymon Aquilamon+Gatomon, requisitos J7/J8. Ramificações permanentes de Gotsumon e Dracomon conforme E10/PVE19.

**Digi-Q1** — **Aprovado.** Qualidade = grade do ovo, aprimoramento e tamanho; não multiplicador de grade.

**Digi-Q2** — **Aprovado.** Aprimoramento eleva limite inferior da faixa, mantém superior.

**Digi-Q3** — **Aprovado.** Grade imutável, faixas sobrepostas, equivalência pelo tamanho final.

**Digi-Q4** — **Aprovado.** Falha e quebra no MVP; AQ-O4/ECO24/BAL4.

**Digi-Q5** — **Aprovado.** +10 garante tamanho máximo se alcançado.

**Digi-Q6** — **Aprovado.** Tamanho imutável pós-eclosão (ratificação AQ-O6).

**Digi-Q7** — **Aprovado.** Tamanho preservado na evolução.

**Digi-Q8** — **Aprovado.** Mesma forma/nível/tamanho/demais variáveis, equivalência independente do ovo/caminho.

**Digi-Q9** — **Aprovado.** Tamanho 80–180% multiplica uniformemente os atributos; sem lambda.

**Digi-Q10** — **Aprovado.** Representação visual do tamanho.

**Digi-Q12** — **Aprovado.** Sucesso +1, falha mantém, quebra destrói; proteção converte em regressão de um nível.

**Digi-Q13** — **Aprovado.** Sorteio uniforme na faixa disponível, precisão BAL3.

**Digi-Q14** — **Aprovado.** D–S 30 pp, 3 pp por upgrade, S teto160%; SS/SSS futuras, menores faixas.

**Digi-Q15** — **Aprovado.** Faixas na tabela AQ-O3; SS/SSS não disponíveis MVP.

**AQ-O1** — **Aprovado.** 100 DNA da espécie + 1.000 Bits por ovo dessa espécie, sorteio de grade uma vez na conversão, INV17.

**AQ-O2** — **Aprovado.** 1 DNA → 1 energia genérica de aprimoramento, sem Bits, válida para todos os ovos no MVP. Conversão alternativa à criação de ovo; não receber ambos. Famílias específicas fora do MVP.

**AQ-O3** — **Aprovado.** Distribuição e faixas abaixo. Sorteio uniforme dentro da faixa após aprimoramento; sem pity aprovado.

| Grade | Chance de conversão MVP | Faixa +0 | Faixa +5 | Tamanho +10 |
| --- | ---: | --- | --- | ---: |
| D | 49% | 80–110 | 95–110 | 110 |
| C | 30% | 92–122 | 107–122 | 122 |
| B | 15% | 105–135 | 120–135 | 135 |
| A | 5% | 118–148 | 133–148 | 148 |
| S | 1% | 130–160 | 145–160 | 160 |
| SS | 0% (futuro) | 150–170 | 160–170 | 170 |
| SSS | 0% (futuro) | 170–180 | 175–180 | 180 |

**AQ-O4** — **Aprovado.** Tabela de custos e chances por tentativa. +1 a +5 sem quebra. Custos não cumulativos; energia genérica consumida em cada tentativa. Probabilidades mutuamente exclusivas, sem distinção D–S. Ver Q12/ECO24/BAL4 e Fórmulas.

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

**AQ-O5** — **Aprovado.** Proteção disponível na Hunt; não exigir pagamento real. ECO24/BAL4 definem consumo e seleção.

**AQ-O6** — **Aprovado.** Eclosão gratuita +0..+10 via incubação INV10–12, não imediata. Sorteio uniforme e tamanho permanente; Rookie nível 1 (BAL1).

**AQ-O7** — **Aprovado.** Starters predeterminados nível 5, tamanho 100%, grade C (maior compatível), sem sorteio. Upgrade técnico inicial não inferido. Três slots desbloqueados desde início.

**BAL1** — **Aprovado.** Eclodidos Nv1 com HP cheio; starters Nv5 com HP cheio. Jogress segue J4 e nasce com HP cheio. Level up conserva percentual de HP atual; evolução recupera integralmente o HP (VIT1).

**BAL2** — **Aprovado.** Em vitória, cada integrante vivo ao início recebe integralmente a XP base aplicável, inclusive se derrotado durante a luta; desmaiados antes do início não recebem XP. Conta e Tamer ativo recebem uma vez cada, independentemente da quantidade de integrantes elegíveis (XP9). No MVP o valor x é idêntico entre progressões; a integração da nova XP de Digimon com conta/Tamer no Alpha permanece em aberto (XP10). KO mútuo integral PvE é derrota, sem recompensa de vitória.

**BAL3** — **Aprovado.** Tamanho individual persistido com duas casas decimais, arredondando sempre para cima qualquer fração além da segunda casa (teto decimal). Aplicar no resultado persistido da operação, não em etapas intermediárias. Mesma política para média de tamanho J5, XP média J4 e cura fracionária ECO37. Utilizar tamanho persistido nos atributos e INV13.

**BAL4** — **Aprovado.** checkbox de proteção antes da tentativa de aprimoramento. Se desmarcada, exigir pop-up de confirmação antes de tentar sem proteção. Se marcada e estoque insuficiente, mostrar pop-up de aviso; não executar tentativa desprotegida silenciosamente. Se o jogador optar por prosseguir sem proteção, aplicar confirmação de tentativa desprotegida. Proteção consumida somente se impedir quebra, com regressão de um nível conforme ECO24; energia paga em cada tentativa executada. Não consumir recursos ao cancelar. Fluxo de interface e atomicidade a homologar.

**J1** — **Aprovado.** Paildramon conserva ficha final D50 e F=1,5. Orçamento natural de referência 675 no nível 1, tamanho 100%; não aplicar F novamente ao dano. Multiplicador de outras formas excepcionais a definir.

**J2** — **Aprovado.** fusão permanente e irreversível, os dois componentes deixam de existir como unidades utilizáveis; preservar a proveniência da fusão (incluindo grades dos componentes), sem reutilizá-los. Não há separação no MVP. Se qualquer componente for favorito, pop-up de confirmação com aviso de consumo permanente; botão Confirmar indisponível por 5 s com contagem regressiva visível, Cancelar disponível.

**J3** — **Aprovado.** Paildramon ocupa uma única posição de combate. Ocupação configurável por forma para futuras Jogress, não generalizar uma posição para todas.

**J4** — **Aprovado.** XP acumulada individual do resultado = média aritmética das XP acumuladas dos componentes, incluindo progresso parcial. Determinar nível pela curva universal e conservar o resto de XP parcial; no Alpha aplicar cap XP3/XP5; destino da reserva excedente dos componentes em aberto; persistir a média com duas casas decimais, teto decimal BAL3. Não somar níveis. XP da conta e dos Tamers não diminui nem recebe novo crédito pela operação.

**J5** — **Aprovado.** tamanho resultante = média aritmética dos tamanhos individuais, arredondada a duas casas decimais para cima (BAL3); não há bônus de tamanho além da fórmula natural. Ex.: 100% + 160% → 130%.

**J6** — **Aprovado.** grade resultante = menor grade cujo intervalo natural inclusivo contém o tamanho resultante. Não herdar automaticamente o menor grade dos componentes. Guardar grades dos componentes como proveniência; grade do resultado usado em INV13. D 80–110%, C 110,01–122%, B 122,01–135%, A 135,01–148%, S 148,01–160% (faixas de classificação de Jogress, NÃO novas faixas de eclosão). SS 160,01–170% e SSS 170,01–180% somente quando disponíveis futuramente. Ex.: SSS 180% + D 110% → 145%, A, exemplo futuro. Grade não é multiplicador de poder.

**J7** — **Aprovado.** Paildramon: ExVeemon + Stingmon; Silphymon: Aquilamon + Gatomon. Ambos componentes Champion nível ≥75 na baseline MVP, fora de combate, sem boss específico ou materiais exclusivos no MVP. Requisito específico de Jogress para Alpha em aberto; não reduzir automaticamente a 45.

**J8** — **Aprovado.** custo mínimo universal em chips = custo convencional de evolução para o estágio de destino × número de componentes (pode haver requisitos adicionais em futuras fusões). Paildramon e Silphymon custam exatamente 180 chips (2 × 90), sem Bits nem outros materiais. Os 40 chips das duas evoluções anteriores são independentes; total de 220 chips desde os dois Rookie. Não generalizar a disponibilidade de fusões com mais de dois componentes.

**J9** — **Aprovado.** sucesso determinístico (100% se requisitos satisfeitos), prévia do resultado, materiais e aviso de irreversibilidade antes da confirmação.

**J10** — **Aprovado.** rejeitada a proposta de registro histórico adicional da XP descartada pela média. Não criar saldo ou contabilização extra dessa XP; a soma das XP dos Digimon atuais pode divergir da XP da conta/Tamers após Jogress. Preservar a XP destas duas progressões sem ajuste retroativo. Não confundir proveniência da fusão com contabilidade da XP não herdada.

**J11** — **Aprovado.** componentes retirados da formação, referências aos componentes nos presets invalidadas, Paildramon entregue à coleção e equipado manualmente. Não substituir automaticamente referências ou slots; validar a transação fora de combate.

**J12** — **Aprovado.** quantidade ilimitada de Jogress na coleção; INV7 permanece, formas idênticas não podem coexistir na mesma party. Sem limite de fusões por conta.

**J13** — **Aprovado.** Jogress distintas coexistem no limite três slots sem penalidade por quantidade; formas idênticas proibidas, exceção Dracomon. Paildramon/Silphymon F=1,5 e um slot; outras configuráveis, sem progressão obrigatória de F/slots. Sem novos Mega.

Fusão atômica: verificar requisitos, consumir componentes/chips e entregar uma instância com HP cheio. XP média e favoritos conforme J4/J2. Estado favorito do resultado a homologar; não inferir herança automática. Ver Fórmulas J4–J8.

## 8. Progressão e jornada

**XP1** — **Aprovado.** XP no MVP: Farm convencional e bosses intermitentes de Farm. Hunts por tickets não concedem XP (HUNT11). PvP sem XP no MVP.

**XP3** — **Aprovado (Alpha/Beta).** Digimon: nível inteiro 1–100, level up automático; XP excedente armazenada conforme XP5. Conta e Tamer fora desta revisão, sem novo cap.

**XP4** — **Aprovado.** Curva universal quadrática nas Fórmulas, ID XP4; mesmos custos para conta, Tamer e Digimon. Conta e cada Tamer começam Nv1; starters Nv5, eclodidos Nv1 (BAL1). XP acumulada inicial correspondente ao nível, sem parcial (XP5).

**XP8** — **Aprovado (meta Alpha/Beta).** Starter Nv5 → Nv20 em 1–2 dias e Nv5 → Nv100 em 14–21 dias. Perfil de referência: 6 h online/dia, 6 h offline/dia a 50% (hipótese, PROG12–14), 300 abates por hora equivalente, conteúdo apropriado. Meta de quatro níveis/h permanece exclusiva da baseline MVP; não é meta vigente para Digimon no Alpha. Tempos por nível não incluem materiais ou interrupções; validar com conteúdo real.

**XP9** — **Aprovado.** XP base integral a cada Digimon elegível, sem divisão por contribuição ou número de integrantes; conta e Tamer ativo recebem uma vez cada, não nx (BAL2). Alpha permite power leveling pelas regras normais, sem penalidade por diferença de nível. Valores de crédito de conta/Tamer não recalibrados nesta rodada (XP10).

**XP10** — **Aprovado (Alpha/Beta).** XP de Digimon por abate convencional depende exclusivamente do nível inimigo M: XP-Alpha (XP-B dividido por 2,7 + 8,9 × max(0,(M−5)/95)), conforme Fórmulas §5. Normalizador 95 fixo até revisão deliberada; precisão de duas casas decimais, ponto de arredondamento a homologar. Boss de Farm 3× por integrante (HUNT3); Hunt sem XP (HUNT11). Conta/Tamer: impacto e política de crédito na transição a avaliar separadamente; preservar regra de distribuição XP9/BAL2 e baseline XP-B para essas progressões até revisão explícita.

**XP5** — **Aprovado.** Preservar todo excedente após level up; múltiplos níveis por crédito até o cap. Inicialização sem parcial: conta/Tamer Nv1=0, starter Nv5=5.340, eclodido Nv1=0. Alpha: XP de progressão do Digimon limitada a C(100), todo excesso (inclusive último crédito) persistido integralmente em reserva ilimitada e sem expiração, sem efeito de poder; XP histórica total = progressão + reserva. Uso futuro da reserva (prestígio/aumento de cap) não aprovado; não converter automaticamente. J4/J10: regra de média preservada para XP de progressão; tratamento da reserva na fusão em aberto, não descartar nem converter por inferência. Precisão de crédito e persistência a homologar.

**XP7** — **Aprovado.** Elegibilidade resolvida por BAL2; XP de derrota não inferida.

Conta, cada Tamer e cada Digimon têm progressões distintas. Regra de crédito único preservada (XP9/BAL2); integração dos valores de XP-Alpha nas progressões de conta/Tamer em aberto. Ausência de Tamer ativo não gera crédito de Tamer. Jogress J4/J10 não ajusta retroativamente XP de conta/Tamers.

**PROG1** — **Aprovado.** Início hands-on, exploração, reorganização e otimização; sem cliques repetitivos ou penalizar idle; autonomia crescente.

**PROG2** — **Aprovado.** Trilha de conta a cada 10 níveis até 100 no MVP; níveis ilimitados.

**PROG3** — **Aprovado.** Trilha de cada Tamer a cada 25 níveis até 100 no MVP.

**PROG4** — **Aprovado.** Recompensas de conta da tabela aprovada abaixo.

**PROG5** — **Aprovado.** Resgate manual único por conta/marco ou conta/Tamer/marco, sem expiração; não reiniciar ao trocar Tamer.

**PROG6** — **Aprovado.** Recompensas Tamer da tabela abaixo, ovo A parceiro no nível 100; entrega +0 sem custo de DNA/Bits, resgate manual único sem expiração, respeitando INV17.

**PROG7** — **Aprovado.** Coleções temáticas com recompensas pós-MVP.

**PROG9** — **Aprovado.** Sem obrigações diárias ou sequência de login no MVP.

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

| Nível de cada Tamer | Recompensa |
| ---: | --- |
| 25 | 2.000 Bits |
| 50 | 10 chips evolutivos |
| 75 | 5.000 Bits |
| 100 | 1 ovo grade A do parceiro canônico |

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

Totais da conta até 100: 17.000 Bits, 60 chips, 60 poções (20 de cada Small/Medium/Large), uma proteção. Cada Tamer: 7.000 Bits, 10 chips, um ovo A. Caso os oito estejam disponíveis e completem as trilhas: 73.000 Bits, 140 chips, 60 poções, uma proteção e oito ovos A no total combinado. São créditos únicos, não drops recorrentes. Entrega do ovo A +0 sem custo de DNA/Bits, faixa 118–148, conforme PROG6/INV17. Não conceder ovo S, nem sortear novamente o grade garantido.

**PROG8** — **Adiado (pós-MVP).** Tutorial/jornada guiada fora do MVP; direção de referência na revisão 0.52 arquivada.

**PROG11** — **Adiado (pós-MVP).** Farm offline fora do MVP; direção para eventual Alpha.

**PROG12** — **Adiado (pós-MVP).** No eventual Alpha, somente farm convencional offline, sem bosses/combate avançado.

**PROG13** — **Adiado (pós-MVP).** Referência provisória Alpha: 50% das recompensas do farm efetivo.

**PROG14** — **Adiado (pós-MVP).** Referência provisória Alpha: 6 h/dia por conta.

**PROG15** — **Adiado (pós-MVP).** Benefício pago futuro fora do MVP; possibilidade de 100% das recompensas offline, sem preço ou cota adicional definidos.

**PROG16** — **Adiado (pós-MVP).** Referência provisória Alpha: poções consumidas integralmente.

**PROG17** — **Adiado (pós-MVP).** Referência provisória Alpha: derrota integral interrompe farm offline, recuperação no Hub e sem reinício automático.

**PROG18** — **Adiado (pós-MVP).** Referência provisória Alpha: renovação diária em horário fixo do servidor, sem acumular saldo; horário/fuso em aberto.

**PROG19** — **Adiado (pós-MVP).** Referência provisória Alpha: início automático ao desconectar durante farm; desconexão durante boss leva a farm automático sem bosses, detalhes a definir.

**PROG20** — **Adiado (pós-MVP).** Referência provisória Alpha: entrega automática ao reconectar, com relatório.

No MVP só há farm enquanto o jogo está aberto e conectado; desconexão não produz recompensas nem progresso de combate. Incubação continua em tempo real (INV12). HUNT6 rege desconexões e relógios de Farm; HUNT10 rege desconexão na Hunt. Regras offline provisórias não são requisitos de implementação do MVP.

## 9. Economia e recursos

**ECO1** — **Aprovado.** Bits é a moeda convencional.

**ECO2** — **Aprovado.** Bits no MVP: Farm convencional e bosses de Farm, além dos marcos de progressão aprovados. Hunts por tickets não concedem Bits (HUNT11).

**ECO3** — **Aprovado.** Consumo de Bits no MVP: compra de poções e conversão de DNA em ovos. Não incluir outros consumíveis de loja neste escopo inicial; tickets exclusivamente por bosses de Farm (HUNT8).

**ECO4** — **Aprovado.** Poções de cura absoluta e uma poção percentual final de 50% do HP máximo.

**ECO5** — **Aprovado.** Comércio entre jogadores fora do MVP.

**ECO6** — **Aprovado.** Moeda premium e Cash Shop fora do MVP.

**ECO7** — **Aprovado.** Cinco categorias de poções, valores vigentes ECO37.

**ECO8** — **Aprovado.** Preços de 30/75/180/375/600 Bits, parâmetros iniciais aprovados, revisáveis após validação integrada.

**ECO9** — **Aprovado.** Auto Potion global da party, com ativação e limiar de HP restante por slider em incrementos de 10 pontos percentuais, padrão 100%. MVP não permite escolher prioridade de poções (ECO10); configuração personalizada prevista para Alpha/Beta, fora do MVP.

**ECO10** — **Aprovado.** Somente entre combates, nunca durante luta. Priorizar aliados vivos em ordem de campo, recuperando cada um até atingir ou superar o limiar ECO9 ou acabar estoque, depois passar ao próximo. Consumir sempre maior categoria disponível: Ultimate → Superior → Large → Medium → Small, mesmo se outra categoria curar mais ou houver desperdício. Não reviver, não exceder HP disponível, não comprar automaticamente. Sem estoque, não interromper automaticamente farm. Consumo instantâneo, sem ampliar intervalo normal de 2 s (Digi-C11). Prioridade personalizável será revisada no Alpha.

**ECO11** — **Aprovado.** Converter 100 DNA de uma espécie em um ovo dessa espécie custa também 1.000 Bits, independentemente do grade sorteado.

**ECO12** — **Aprovado.** Converter DNA em energia genérica (1:1) sem custo em Bits. Eclosão gratuita, aprimoramento com energia e, quando aplicável, proteção.

**ECO13 / ECO13.1** — **Aprovado.** Metas brutas de farm comum: 3.000/9.000/24.000 Bits/h, respectivamente Rookie nível 5, Champion nível 20 e Ultimate nível 75. Solo, tamanho 100%, sem modificadores, conteúdo apropriado e otimizado para cada referência, não necessariamente mesmo mapa. Hunts adicionais separadas.

**ECO14** — **Aprovado.** Bits e DNA creditados à conta uma vez por inimigo abatido, sem multiplicação pelo número de Digimons da equipe; equipe ganha eficiência por abates. Não altera crédito integral de XP por Digimon.

**ECO15** — **Aprovado.** Meta de custo operacional de poções de 10–25% da receita bruta em farm apropriado, principalmente early game. Não é regra de cobrança, limite, imposto, nem obrigação. Equipes eficientes podem gastar menos, conteúdo difícil mais; custos tendem a ficar triviais em níveis altos. Sem indexação automática de preço por nível.

**ECO17** — **Substituído.** Metas temporais anteriores de chips por evolução (0.53) não são vigentes. Referências analíticas da nova produtividade nas Fórmulas §7; custos ECO21/22 e J8 preservados. Recalibrar no Alpha.

**ECO18** — **Aprovado.** DNA da espécie desejada: 150 unidades/h como referência central de aquisição inicial (100 em 40 min); faixa desejada 100–200/h, correspondente a 60–30 min, não garantia.

**ECO19** — **Aprovado.** DNA com drops frequentes e baixa variabilidade, evitando frustração antes da conversão de ovos. Probabilidade e quantidade por abate ECO34; produtividade efetiva a validar.

**ECO20** — **Substituído.** Metas anteriores de chips/h não vigentes; produtividade por ciclo completo de Farm e Hunt conforme HUNT8/HUNT11/HUNT13 e Fórmulas §7. Chips continuam genéricos.

**ECO21** — **Aprovado.** Evolução convencional para Champion: 20 chips, além do nível mínimo 20.

**ECO22** — **Aprovado.** Evolução convencional para Ultimate: 90 chips; nível mínimo segue E11 (45 Alpha, 75 na baseline MVP). Requisitos particulares e Jogress permanecem separados. Recalibração dos custos no Alpha pendente.

**ECO23** — **Substituído.** Metas anteriores de proteções/h não vigentes; produtividade deriva de tickets e rolagem de proteção HUNT11. Recalibrar no Alpha.

**ECO24** — **Aprovado.** Consumir uma proteção somente quando uma rolagem de quebra é efetivamente impedida; ovo preservado e aprimoramento atual −1 (piso zero). Sucesso/falha simples não consomem proteção. Energia gasta em toda tentativa, sem mudança de chances.

**ECO25** — **Aprovado.** Chips e proteções obtidos na mesma atividade de desafio evolutivo, sem necessidade de escolher um recurso em detrimento do outro.

**ECO26** — **Adiado.** Diferenciação econômica por dificuldade/atributo da Hunt somente no Alpha. No MVP as seis Hunts têm recompensas idênticas; aceitar ausência de vantagem econômica direta na dificuldade superior (HUNT11).

**ECO27** — **Aprovado.** A conta inicia com 1.000 Bits.

**ECO28** — **Aprovado.** A conta inicia com 20 Small HP Potions.

**ECO29** — **Aprovado.** Demais poções, DNA de todas as espécies, energia genérica, chips evolutivos, proteções de ovos e tickets de Hunt começam zerados.

**ECO30** — **Aprovado.** Bits e recursos econômicos são compartilhados pela conta, independentemente do Digimon ou Tamer equipado; não há saldos individuais desses recursos. A progressão individual de XP permanece inalterada.

**ECO31** — **Aprovado.** Sem limite de armazenamento definido pelo game design para Bits, DNA, energia genérica, chips evolutivos, proteções de ovos, poções e tickets de Hunt (HUNT8).

**ECO32** — **Aprovado (referência de validação).** 300 abates creditáveis/h em Farm convencional (12 s/abate equivalente), sujeito a homologação. A referência anterior de 180 abates/h em farm de desafio está substituída para a Hunt por tickets; produtividade será medida por entradas, vitórias e recompensas.

**ECO33** — **Aprovado.** Recompensas de Bits por nível inimigo: 8–11 no N1 e 950–1.050 no N200, duas retas sem teto; limites inteiros e sorteio uniforme inclusivo conforme Fórmulas §7. Metas ECO13 preservadas; validação integrada pendente.

**ECO34** — **Aprovado.** Inimigo convencional de Farm concede DNA próprio: rolagem única 60% de 1, 30% de 2, 10% de 3; sem zero. Pesos iguais PVE2/PVE5; produtividade efetiva a validar.

**ECO35** — **Substituído (aplicabilidade à Hunt).** Taxas por abate da antiga Hunt não são vigentes; ver HUNT11 para recompensas por vitória, ECO21/22 para custos. Histórico na 0.52.

**ECO36** — **Substituído (aplicabilidade à Hunt).** Taxas por abate da antiga Hunt não são vigentes; ver HUNT11 para proteção por vitória. Histórico na 0.52.

**ECO37** — **Aprovado.** Valores de cura e preços vigentes abaixo. Cura fracionária persistida com duas casas decimais, arredondando para cima conforme BAL3, limitada ao HP faltante. Ultimate cura 50% do HP máximo derivado.

| Poção | Cura vigente | Preço Bits |
|---|---:|---:|
| Small HP Potion | 100 HP | 30 |
| Medium HP Potion | 300 HP | 75 |
| Large HP Potion | 800 HP | 180 |
| Superior HP Potion | 2.000 HP | 375 |
| Ultimate HP Potion | 50% HP máximo derivado | 600 |

Hunt por tickets deve ser acessível antes da evolução-alvo, com dificuldade e produtividade a validar. Sustentabilidade: sem novas restrições econômicas no MVP; medir produtividade, custo de poções, energia/h e tempos de aquisição/aprimoramento. Não confundir metas/h com garantias.

## 10. Inventário, coleção e incubação

**INV1** — **Aprovado.** Recursos acumuláveis organizados por categoria, sem limite de quantidade ou pilha (ECO30–31); estoque compartilhado por conta.

**INV2** — **Aprovado.** Inventário de ovos com capacidade de 100 ovos simultâneos, excluindo ovos em incubadoras.

**INV3** — **Aprovado.** Reciclagem de ovos em energia genérica, por grade, inclusive seleção múltipla; tabela abaixo.

**INV4** — **Aprovado.** Retorno independente do aprimoramento; não devolver DNA, Bits ou energia investidos. Ex.: D +2 e D +0 retornam igualmente 10 energias.

**INV5** — **Aprovado.** Armazenamento de Digimon ilimitado, incluindo os equipados.

**INV6** — **Aprovado.** Duplicatas permitidas na coleção; cada Digimon tem identidade individual persistente.

**INV7** — **Aprovado.** Party de até três Digimon de formas atuais distintas. Mesma linhagem em formas diferentes é permitida; duas cópias da mesma forma são proibidas mesmo com tamanho/grade/nível distintos, salvo exceção explícita H24 (Dracomon até dois). Jogress distintas coexistem conforme J13.

**INV8** — **Aprovado.** Ovos e Digimon favoritos protegidos contra descarte acidental. Jogress de favorito exige confirmação reforçada J2 (5 s).

**INV9** — **Aprovado.** Dez presets de equipes por conta no MVP (desenvolvimento em paralelo com UI).

**INV10** — **Aprovado.** Incubação por grade conforme tabela abaixo; substitui eclosão imediata.

**INV11** — **Aprovado.** Uma incubadora disponível inicialmente por conta; incubadoras adicionais e forma de aquisição a definir futuramente.

**INV12** — **Aprovado.** Incubação gratuita, em tempo real, inclusive com jogo fechado, independente do Farm; ovo em incubação deixa de ocupar o inventário. Não pode ser retirado, aprimorado ou reciclado. Eclosão automática disponibiliza Digimon na coleção, sem equipá-lo automaticamente.

**INV13** — **Aprovado.** Após evolução que gere formas duplicadas na formação, resolver por nível, tamanho, grade original, nessa ordem; empate total remove ambas. Sem aviso prévio; pop-up de motivo após remoção exige fechamento manual. A retirada afeta somente a formação, sem remover o Digimon da coleção nem alterar XP, tamanho, grade ou evolução. Preserve os slots dos demais e a independência entre formação e ordem de skills (C16). Não use ordem de aquisição, slot ou identidade como desempate adicional.

**INV14** — **Aprovado.** Preset guarda identidades individuais, formação, ordem de skills, Tamer e auto potion (limiar global e ativação; prioridade fixa ECO10 no MVP). Aplicação fora de combate. Impedir duplicata de forma ao editar, salvo H24; se preset se tornar inválido por evolução/Jogress ou outra perda de elegibilidade, bloquear aplicação integral e permitir correção; não aplicar parcialmente. Informar conflito, preservar configuração até edição. Dez presets INV9.

**INV15** — **Aprovado.** ECO16 revisado: 30–60 min para obter o primeiro ovo (DNA e Bits), antes da incubação. Sem exceção de incubação para o primeiro ovo.

**INV16** — **Aprovado.** Liberação/eliminação de Digimon não implementada no MVP; ao tentar usar a função, apresentar notificação de funcionalidade ainda não implementada. Prever qualitativamente compensação futura pela eliminação, sem valor/material aprovado.

**INV17** — **Aprovado.** Inventário cheio impede conversão em ovo sem consumir DNA/Bits; recompensas de marcos aguardam resgate. Todos os ovos de boss entram em fila de resgate, mesmo havendo espaço; espécie, grade e +0 definidos no drop e persistidos sem novo sorteio. Sem expiração; ordem de aquisição (mais antigos primeiro). Tela acessível ao clicar no relógio do boss explica funcionamento do encontro e inclui botão Resgatar ovos. Resgate transfere até preencher capacidade disponível; restantes ficam na fila; se já cheio ao clicar, pop-up informa inventário cheio. Farm e acumulação continuam; atomicidade/idempotência a homologar. Escopo global/por mapa da fila na interface a definir.

| Grade | Energia retornada | Tempo de incubação (vigente) |
| --- | ---: | ---: |
| D | 10 | 30 min |
| C | 20 | 1 h 20 min |
| B | 30 | 3 h 30 min |
| A | 50 | 9 h |
| S | 100 | 24 h |

Tempos aprovados na tabela, não extrapolar para SS/SSS. Ovo +0..+10 pode entrar em incubadora livre, libera imediatamente vaga do inventário; uma incubadora permite 100 ovos na mochila mais um incubando. Incubação continua mesmo desconectado, eclode automaticamente para coleção ilimitada, sem equipar. Tamanho sorteado na faixa do grade/aprimoramento e persistido conforme BAL3; eclodido Nv1 HP cheio (BAL1); grade original preservado. Recompensa de ovo não é perdida nem marcada resgatada se não houver vaga. Favoritos não podem ser reciclados enquanto protegidos; descarte de Digimon fora do MVP.

Exemplos: Gabumon + Garurumon + WereGarurumon é permitido; Garurumon + Garurumon não. Evolução permanente não é bloqueada por colisão de forma. Após evoluir, comparar as duas identidades que agora compartilham a mesma forma atual: (1) remover a de menor nível; (2) se níveis iguais, remover a de menor tamanho; (3) se ambos iguais, remover a de menor grade original do ovo (D<C<B<A<S no MVP); (4) se todos iguais, retirar as duas. A retirada é somente da formação, nunca da coleção, sem perda de XP, tamanho, grade ou evolução. Não usar ordem de aquisição, slot ou identidade como desempate adicional. O pop-up posterior informa motivo da remoção por sobreposição e precisa ser fechado manualmente. Não há aviso prévio de conflito. Preservar slots dos demais integrantes e independência entre formação e ordem de habilidades (C16).

Presets referenciam ID do indivíduo, não espécie; validar INV14 na edição e aplicação. UI/UX e atomicidade de validação a homologar.

## 11. PvE — Farm, Hunt e bosses

**B1** — **Aprovado.** Bosses intermitentes usam combate avançado; energia inicial B6; Hunts por tickets também usam combate avançado.

**B2** — **Aprovado.** Gatilho por tempo ativo de farm, não por abates; HUNT5/HUNT6.

**B3** — **Aprovado.** Derrota exclusivamente por desistência ou equipe toda desmaiada; sem timeout automático. KO mútuo integral em PvE = derrota sem recompensa de vitória (C14/BAL2). Destino B7/B7.1.

**B4** — **Aprovado.** Vitória de boss intermitente retorna automaticamente ao farm anterior.

**B5** — **Aprovado (desmaio); Substituído (tamanho Hunt).** ID histórico homônimo: desmaiados indisponíveis até recuperação no Hub, exceto preparação inicial da Hunt HUNT10; vitória/poção comum não revive; item de ressurreição fora do MVP. O tamanho antigo de boss de Hunt não é vigente; 120% conforme HR1–HC3. Preservar distinção dos dois sentidos do ID.

**B6** — **Aprovado.** Regra universal: todo combate com energia começa bilateralmente em 60/100, salvo determinação explícita em contrário. Farm convencional não tem energia nem skills. Testes de balanceamento usam E60 bilateral; não testar E0 ou assimetria sem pedido explícito.

**B7** — **Aprovado.** Boss de Farm: derrota/desistência retorna ao Hub e recuperação B7.1; vitória retorna ao Farm B4. Hunt: regras específicas HUNT10/HUNT11, incluindo retorno ao Hub apenas ao encerrar sequência e ticket consumido somente na vitória.

**PVE18** — **Aprovado.** Mapa 2 montanhoso; Farm com Gotsumon, Hawkmon e Monodramon; boss com dois Dracomon idênticos Rookie Nv15, tamanho 100%, E60 bilateral; formação e ordem de skills indiferentes. Caminhos: Gotsumon→Golemon→Gogmamon; Hawkmon→Aquilamon→Garudamon; Monodramon→Strikedramon→Cyberdramon; Dracomon→Coredramon Azul→Wingdramon ou Coredramon Verde→Groundramon. Nenhuma Jogress além de Paildramon e Silphymon aprovada no MVP.

**PVE19** — **Aprovado.** DNA e ovo únicos de Dracomon, escolha irreversível entre os caminhos no momento da evolução Champion. Boss concede 10 DNA totais garantidos e duas rolagens independentes de ovo de 5% (9,75% de ao menos um, 0,25% de dois), conforme HUNT2. Diferenciação visual dos dois Rookie é proposta de arte, não alteração de stats/afinidade.

**PVE20** — **Aprovado.** Níveis inteiros por encontro de Farm convencional: M1 1–5, M2 10–15, M3 20–25, sorteio uniforme de um nível compartilhado por todos os inimigos do encontro. Tamanho 100%, todos Rookie. Acesso por nível mínimo da conta: 1/10/20 respectivamente. Pesos e quantidade PVE2/PVE5/PVE6/PVE14.

**B7.1** — **Aprovado.** Derrota/desistência contra boss de Farm: Hub, ressurreição de todos e cura integral gratuita, retomada manual, zerar relógio daquele boss. Vitória: retorno automático ao mapa, HP atual mantido, poções e descarte de efeitos Digi-C11/ECO10, novo ciclo HUNT5. Desistência equivale a derrota. Item de ressurreição em luta fora do MVP. Possível aumento de drops/chances em vitórias consecutivas: direção futura, não implementar agora.

**PVE1** — **Aprovado.** inimigos e jogadores compartilham a mesma definição por forma, orçamento, distribuição, atributos, nível, tamanho, afinidade, intervalos, energia, habilidades e fórmulas; no Alpha, também as passivas conforme PAS17. Não criar multiplicador oculto exclusivo de inimigos. Parâmetros do encontro (nível, tamanho, quantidade, passivas aplicáveis e configuração explícita) podem variar. Farm convencional permanece sem skills e sem barra, com básicos e, no Alpha, passivas aplicáveis; Hunts/bosses usam combate avançado; farm offline fora do MVP. Inimigos comuns dos três mapas têm tamanho 100% (PVE20).

**PVE2** — **Aprovado.** composição, formação e ordem de skills sorteadas independentemente por padrão; conteúdo explicitamente desenhado pode sobrescrever a geração. Espécies de cada mapa com pesos exatos iguais (1/3), sem reposição dentro do encontro convencional; nível compartilhado sorteado PVE20. A formação e a ordem de skills permanecem independentes, conforme C16.

**PVE3/PVE4** — **Aprovado.** Três espécies Rookie em cada um dos três mapas convencionais. M1 floresta: Tentomon Vaccine, Palmon Data, Betamon Virus; M2 PVE18; M3 PVE21. Nove espécies comuns; limite não imposto aos bosses/Hunts.

**PVE5** — **Aprovado.** encontros convencionais sem formas repetidas, exceto exceções explicitamente desenhadas. Para as três espécies, há 7 subconjuntos não vazios, 15 formações consecutivas distintas e 51 configurações com ordens de skills independentes. Pesos iguais sem reposição PVE2.

**PVE6/PVE14** — **Aprovado.** antes da primeira eclosão da conta, probabilidades do farm Mapa 1 de 1/2/3 inimigos = 80%/20%/0%; após a primeira eclosão, marco permanente, 35%/50%/15%. Médias de 1,2 e 1,8 inimigo por encontro. Não exigir equipar o Digimon para alterar a distribuição. Mapas 2 e 3: 0/2⁄3/1⁄3 para 1/2/3 inimigos respectivamente, média 7/3. A regra de primeira eclosão aplica-se exclusivamente ao M1.

**PVE7/PVE12/PVE13/PVE13.1/PVE13.2** — **Aprovado.** Boss M1 Goblimon posição 1, Impmon posição 2, ambos Rookie nível 5 tamanho 100%; skill Impmon→Goblimon; energia 60/100 bilateral. Não programar derrota obrigatória; drops HUNT2–4, frequência HUNT5.

**PVE8–PVE11** — **Aprovado (direção).** Linhas do Mapa 1 conforme fichas finais D52–D67; direção qualitativa de supressão coletiva/ignorar escudo substituída pelas fichas individuais (D57/D64). Betamon transição para maior dependência de SKI; Impmon backline por marca em Mephistomon; Goblimon ATK↓, Ogremon dano/ATK↓, Etemon coletivo/Provocar. Não reintroduzir candidatos superados.

**PVE21** — **Aprovado.** gelo/neve; farm convencional de Gomamon (Vaccine), Gaomon (Data) e Gabumon (Black) (Virus), todos Rookie no intervalo Nv20–25 conforme PVE20. Público-alvo: equipes Champion; acesso com Rookie permitido, assumindo risco, respeitado o nível mínimo de conta 20 (PVE20), sem exigir evolução Champion.

**PVE22** — **Aprovado.** Boss M3 Icemon Data + Garurumon convencional Data, Champion nível 25 (afinidade atualizada D44 na 0.53). PVE22.1/22.2 e B6. IceDevimon reservado para futuro via Impmon/DemiDevimon, sem receita aprovada.

**PVE22.1** — **Aprovado.** Ambos nível 25, tamanho 120%; Icemon posição 1, Garurumon posição 2.

**PVE22.2** — **Aprovado.** Ordem de skills Fox Fire (Garurumon) → Iceball Bomb (Icemon), energia inicial bilateral 60/100 (B6).

**PVE23** — **Aprovado.** No MVP, bosses evoluídos de Farm têm as mesmas regras de recompensas dos demais: 5 DNA e 5% ovo por integrante, vinculados ao Rookie de origem (Icemon→Gotsumon; Garurumon→Gabumon), grade universal; HUNT2–HUNT4, com chance de ticket por mapa HUNT8. Multiplicadores de XP/Bits iguais, valores absolutos dependem do nível. Para eventual Alpha, revisar drops pelo nível do mapa, não necessariamente pelo estágio do boss. Sem aumento especial no MVP.

**TERM1** — **Aprovado.** Farm = mapas convencionais de XP, Bits e DNA com bosses intermitentes. Hunt = dungeon/desafio de entrada limitada por ticket, voltada a recursos evolutivos, não farm irrestrito. Ver HUNT7/HR1–HC3. Não transferir automaticamente regras de boss de Farm às Hunts.

**HUNT1** — **Aprovado.** Espécies de boss de Farm têm aquisição inicialmente vinculada aos bosses no MVP; outras fontes de DNA podem surgir futuramente. Não impor exclusividade permanente.

**HUNT2** — **Aprovado.** Na vitória, cada integrante de boss de Farm concede 5 DNA próprios garantidos e rola independentemente 5% para um ovo da própria espécie. Possível drop de dois ovos na mesma vitória de boss duplo. Ovo direto destinado à fila de resgate, com distribuição universal D/C/B/A/S = 49/30/15/5/1%, aprimoramento +0, sem custo de conversão nem consumo de DNA; regras usuais de inventário, aprimoramento e incubação. Nenhum pity aprovado. 20 vitórias concedem 100 DNA por espécie quando há um integrante daquela espécie por boss (10 vitórias para os dois Dracomon), suficientes para converter um ovo mediante custo vigente de 1.000 Bits; não é garantia de ovo direto. Todos os ovos vão à fila de resgate INV17, inclusive com espaço disponível.

**HUNT3** — **Aprovado.** Na vitória de boss de Farm, cada integrante concede 5× os Bits convencionais correspondentes ao próprio nível e 3× sua XP base; regras de crédito universais preservadas. Valores de Bits conforme ECO33; XP base aplicável conforme XP10 (XP-B MVP; XP-Alpha para Digimon Alpha).

**HUNT4** — **Aprovado.** Bosses de Farm não concedem chips nem proteção; concedem ticket conforme HUNT8, além de HUNT2/3. Recompensas de Hunt em HUNT11; não aplicar por analogia recompensas de boss de Farm.

**HUNT5** — **Aprovado.** Aprovado para bosses de Farm: a cada 10 minutos completos de farm ativo online, rolagem independente de 66%; sem aparecimento garantido/pity. Em falha, iniciar novo ciclo; em sucesso, novo ciclo após o encontro. Não contar tempo durante combate de boss, offline ou fora de atividade elegível. Tutorial fora do MVP. Não aplicar este relógio automaticamente às Hunts por tickets.

**HUNT6** — **Aprovado.** Relógios próprios de cada mapa de Farm, não transferíveis. Pausar ao sair do mapa; não avançar durante boss ou desconexão. Ausência offline >60 s ou fora de qualquer zona de combate elegível >600 s zera TODOS os relógios da conta. Troca direta entre mapas elegíveis não transfere nem zera progresso. Durante desconexão, sem farm, recompensa ou progresso de combate no MVP. Desconexão durante boss ≤60 s preserva estado para retomada; >60 s = derrota, retorno ao Hub B7.1. Não acumular rolagens offline. Na reconexão após farm comum, permitir retomada da atividade. Fronteira exata da rolagem/desconexão e persistência transacional a homologar.

No eventual Alpha, desconexão poderá iniciar farm offline sem bosses (PROG11–20, adiados). Não implementar antecipadamente.

### 11.1 Hunts por tickets

**HUNT7** — **Aprovado.** Seis desafios de entrada limitada por ticket universal: três Rookie e três Champion, separados por afinidade Vaccine/Data/Virus. Uma única batalha avançada contra a dupla fixa do mesmo estágio, Nv20/Nv75 (baseline MVP; níveis das Hunts e acessos do Alpha a revisar, não alterar por analogia com E11), tamanho 120%, E60 bilateral (B6). Sem ondas preliminares no MVP. Preparação por counters de afinidade e mecânicos; não exigir trio integral de vantagem. Regras operacionais HUNT8–HUNT13; não aplicar relógio de Farm nem taxas antigas ECO35/36.

| ID | Estado | Dificuldade / atributo | Frente (slot 1) | Retaguarda (slot 2) | Ordem de skills | Identidade |
|---|---|---|---|---|---|---|
| **HR1** | Aprovado | Rookie Vaccine | Tentomon | Terriermon | 2→1 | Interrupção de Terriermon; Tentomon protege e causa dano (baseline MVP sem supressão). Alpha: TEN-A suprime energia; recalibragem da Hunt pendente. |
| **HR2** | Aprovado | Rookie Data | Gotsumon | Gaomon | 1→2 | DEF e Bleed |
| **HR3** | Aprovado | Rookie Virus | Guilmon | Betamon | 1→2 | Pressão ofensiva |
| **HC1** | Aprovado | Champion Vaccine | Greymon | Angemon | 1→2 | Dano coletivo e cura |
| **HC2** (HC2-A) | Aprovado | Champion Data | Golemon | Seadramon | 1→2 | Defesa progressiva e burst |
| **HC3** (CV2) | Aprovado | Champion Virus | Coredramon Verde | Garurumon (Black) | 2→1 | Proteção da frente e dano crescente com HP faltante do executor |

Fichas vigentes §5; nenhum bônus oculto de boss (PVE1). Composições aprovadas para design, não homologação definitiva de dificuldade. Validar em E60 bilateral conforme B6, incluindo HC2-A ainda não simulada na rodada de seleção.

**HUNT8** — **Aprovado.** Ticket universal, saldo inicial zero, compartilhado por conta, ilimitado e sem expiração. Única fonte no MVP: vitória contra boss de Farm, uma rolagem independente das rolagens de ovos/DNA por vitória da dupla (não por integrante), concedendo um ticket com chance M1 15%, M2 25%, M3 35%. Meta de referência de 1 ticket/h, não garantia; taxas por mapa aprovadas, cálculo nas Fórmulas §7. Exigir saldo ≥1 para iniciar. Cada vitória de Hunt consome exatamente um ticket; derrota, desistência, desconexão e falha técnica não consomem. Sem compra, recompensa periódica ou outras fontes no MVP.

**HUNT9** — **Aprovado.** Desbloqueio simultâneo das três Hunts Rookie com conta Nv15 e das três Champion com conta Nv60. Apenas nível de conta; sem requisito de vitória anterior, restrição de estágio, cooldown ou limite diário. Formação válida de um a três Digimon, conforme INV7/H24/J13, inclusive desfalcada.

**HUNT10** — **Aprovado.** Preparar formação, ordem de skills e Tamer antes da confirmação de entrada; bloquear alterações durante o desafio. Na primeira entrada, reviver Digimon desmaiados com 1 HP; utilizar poções disponíveis na prioridade ECO10 (maior categoria, ordem de campo) para tentar atingir 100% HP, independentemente do limiar normal; se estoque insuficiente, avisar e permitir entrada com HP restante. Poções efetivamente consumidas constituem custo de preparação; restituição por falha técnica a homologar. Selecionar número X de vitórias desejadas ou repetir até consumir todos os tickets. Contabilizar apenas vitórias; interromper na primeira derrota, desistência, desconexão, falha técnica, saldo insuficiente ou meta cumprida. Entre vitórias de uma sequência, não retornar ao Hub: manter HP atual, descartar efeitos, aplicar poções conforme transição aprovada (Digi-C11/ECO10; recuperação por poções), 2 s em condições normais; energia reinicia E60 em cada combate. Desmaiados não são revividos por poções; ressurreição com 1 HP na preparação inicial. Convenção do simulador: nas repetições, desmaiados permanecem indisponíveis até Hub (validar aplicação de B5 na homologação). Ao encerrar a sequência, retorno ao Hub com ressurreição e cura integral gratuita. Desconexão durante Hunt encerra imediatamente, sem tolerância de 60 s de HUNT6: sem progresso offline, ticket preservado e sem recompensa se tentativa não concluída; reconexão no Hub. Falha técnica comprovada preserva/restitui ticket. Vitória já consolidada não pode ser duplicada; consumo e entrega de recompensa devem integrar transação única, idempotência e casos de corrida a homologar por Desenvolvimento/QA. Não aplicar B4 (retorno automático ao Farm) a Hunts.

**HUNT11** — **Aprovado.** Toda vitória concede duas rolagens independentes: (a) quantidade TOTAL de chips genéricos, 1/2/3/4/5 com probabilidades 40/30/15/10/5%; (b) uma proteção de ovo com chance 33%, nenhuma com 67%. Mínimo 1 chip (não somar um chip extra à tabela); máximo 5 chips e 1 proteção simultaneamente. Mesma distribuição nas seis Hunts. Sem XP, Bits, DNA, ovos, tickets ou outras recompensas de Hunt; sem pity, sem recompensa parcial e sem recompensa na derrota/desistência. Nenhuma diferenciação de drops no MVP; revisão no Alpha (ECO26).

**HUNT12** — **Aprovado.** Interface própria de Hunts. Antes da confirmação, mostrar composição, formação, skills, nível, tamanho, custo, recompensas e probabilidades exatas; energia inicial pode ser omitida (B6 universal). Pop-up informa consumo somente após vitória e permite configurar X vitórias ou todos os tickets. Aviso de HP incompleto HUNT10. Relatório de conclusão: resultado, duração, recompensas, tickets restantes e opção de repetir.

**HUNT13** — **Aprovado (referência de validação).** Medir ciclo completo de obtenção de tickets, preparação e combate, não somente tempo em Hunt. Faixas preliminares de vitória (mesmo estágio/nível e condições comparáveis; não critérios rígidos): equipe em desvantagem 5–30%; trio aleatório 100% tamanho 35–65%; equipe preparada com counters 75–95%; equipe otimizada com tamanho elevado 95–100%. Prioridade de intervenção: formação/ordem, composição, nível/tamanho mediante aprovação, ficha individual somente por problema universal. Aceitar menor produtividade que metas antigas e ausência de incentivo econômico direto à dificuldade superior no MVP; revisão no Alpha. H5 (validação integrada) pendente para Desenvolvimento e QA, incluindo HC2-A e economia de tickets. Não confundir aprovação de parâmetros com homologação.

## 12. Pendências, conflitos e homologação

Escopo conceitual do MVP encerrado por decisão do responsável. Pendências de implementação, homologação, correção e balanceamento a cargo de Desenvolvimento e QA; novas funcionalidades pertencem ao Alpha, a definir. Regras aprovadas não equivalem a implementação homologada.

| Frente | Trabalho técnico pendente | Dependência/entrega |
|---|---|---|
| A. Farm e bosses | Homologar fronteira da rolagem HUNT6, desconexão, fila de ovos e persistência; validar níveis/quantidade/tamanho, acesso, dificuldade e produtividade dos três mapas | Parâmetros PVE20/PVE6/PVE18/PVE22, B7/B7.1 e HUNT2–6 aprovados. |
| B. Hunt | Implementar e homologar ticket, desbloqueio, preparação/poções, repetição, desconexão, transação de vitória e interface; validar dificuldade e produtividade do ciclo completo | HUNT7–13, HR1–3/HC1–3 aprovados; H5 pendente. |
| C. Economia e XP | Validar XP-B/ECO33 e metas com TTK e níveis reais; validar produtividade das recompensas de Hunt; revisão econômica no Alpha; medir XP/h, Bits/h, DNA/h, poções, tempo de ovos/chips/proteção e energia genérica; precisão de crédito XP-B (ponto de arredondamento) e representação numérica a homologar | Sem novas restrições econômicas no MVP; metas não são garantias. |
| D. Aquisição, evolução e inventário | Homologar arredondamento, transações atômicas/idempotentes, favoritos do resultado de Jogress, fila de resgate (escopo na UI), presets, Auto Potion (faixa inferior do slider e UI), HP após mudanças de atributos e combate | BAL1–4, J2/J4–8, INV9/14/17, ECO9/10/37 e C11 aprovados. |
| E. Jornada | Validar criação de conta, oito Tamers, trilhas de marcos e interface de acesso; notificações e conquistas não ratificadas | Tutorial e farm offline adiados; incubação em tempo real permanece. |
| F. Homologação de combate e simulador | Homologar motor experimental 0.54 e 64 fichas; testar simultaneidade C14, interrupções C15, H10–H12, H14–H17, H20 (provocadores/marcas/redirecionar), H23/H28, H27/H32/T20, H33–H36, D93.1, desempates H4 (incl. grade ausente), seletores/empates, H35 mudança de SKI e consumo concorrente, combinação de buff/debuff de sentidos opostos, demais eventos não decididos | Convenções aprovadas; regressão e testes reprodutíveis pendentes. Cleanse genérico: categorias a definir quando houver ficha (não bloqueia MVP). |
| G. Balanceamento integrado | Equipes mistas, duplas/trios, tamanhos/níveis, oito Tamers, duas Jogress, sustentação/impasses sem timeout, Bleed/Slow, linhagem Black, D93.1, Farm/poções/downtime e economia de tickets; HC2-A e demais Hunts validar E60 | Gates QA: jornada até Ultimate disponível para teste, ausência de deadlock/exploit crítico e integridade de recompensas. |
| H. Produção paralela e lançamento | UI/UX, câmera/layout, sprites/animações, implementação cliente/servidor, testes de carga, RNG, persistência, telemetria, critérios de aceite/teste fechado; verificar plataformas/PvP/multiplayer/licença antes de expansão | Estado de código/arte/QA não confirmado. |

**Encaminhamento** — Escopo conceitual do MVP congelado na 0.54; 1.x é desenvolvimento Alpha/Beta. Desenvolvimento/QA assumem implementação, regressão, homologação e balanceamento integrado (A–H); correções e ajustes necessários não são expansão de escopo. Não inferir cronograma, código em produção ou aceite. Alpha iniciado em 1.1; backlog próprio abaixo.

**SIM1** — **Aprovado (direção técnica).** Versionar e preservar simulador, roster, exportação de fichas e testes reproduzíveis. Entrega experimental 0.54 com 64 formas, configuração dos seis encontros e modelo econômico de Hunt; não equivale à homologação integral. Base do motor reproduzível 0.49; limitações e testes no README do pacote. Limite computacional é censura, não derrota. Desenvolvimento e QA responsáveis por homologação/regressão integrada.

**Conflitos/pendências de origem:** B5 é ID homônimo; tamanho Hunt antigo substituído por 120%, regra de desmaio preservada. D86–D89 numeração não consolidada; manter IK1/GG1/GB-C1/IC1. D74 ref.20%/teto40% na base 0.53 e preservado; histórico 0.47 registra 25%/50%. Divergência histórica resolvida para Alpha em 1.11 por M2C03; preservar baseline MVP. E7 resolvido para Silphymon, demais fusões futuras. ECO35/ECO36 não vigentes na nova arquitetura de Hunt; recompensas HUNT11 aprovadas. H20 continua pendente de homologação. Não aprovar por inferência.

**Fora do MVP ou escopo não confirmado:** Mega/estágios superiores, IceDevimon/DemiDevimon e outras linhas, SS/SSS, Jogress adicionais, tutorial, farm offline (Alpha provisório), item de ressurreição, famílias de energia, prioridade de poções configurável e outros sistemas herdados não ratificados, recompensas de coleções temáticas, aquisição de Tamers, incubadoras extras, descarte de Digimon, comércio/marketplace/RMT, Cash Shop/moeda premium e benefício pago de offline, PvP/multiplayer de produção e plataformas além do foco móvel. Sem obrigações diárias ou sequência de login. Não incluir como bloqueio do MVP sem mudança explícita de escopo. Situação da licença/ativos/plataformas a confirmar com a equipe, sem presunção de aprovação legal.

**Proposta — direções Mega pós-MVP:** MetalGarurumon continua redução de DEF; CresGarurumon possível amplificação ofensiva coletiva; MetalGarurumon (Black) poderá ampliar utilidade de Cleanse. Não fixar outras ramificações nem fichas Mega.

**Pendências Alpha/Beta (1.12):** validar XP-Alpha com mapas/produtividade reais, recalibrar Hunts/Jogress, economia de chips, conteúdo até Nv100, Mega, impacto de XP em Conta/Tamer, política de reserva XP/Jogress e farm offline. GC01–GC03, CH01–CH08, UT01–UT07, M1R01–M1R05, M1C01–M1C05, TK1, PAS14 revisada, PAS21 e PAS22 aprovados; GC04 não escolhido, GC05 ratificado em M1R02; GC06 ratificado em M1C01 (5 s); GC07–GC10 candidatos. Migrar as 12 formas restantes: onze do Mapa 3 (iniciar pelos Rookie D83–D85) e Silphymon D82, Jogress separada. Encerramento da etapa convencional do Mapa 2 não ratifica D82 no Alpha; reavaliar HR1 e dificuldade do boss M1 após migração do elenco; corrigir/verificar afinidade de Patamon (Vaccine) em outros motores; classificação elemental/subespécies já ratificada; linhagem Black permanece em estudo. Homologar C14/H20, reações passivas, HoT concorrente, efeitos em ambos os lados, PAS21 (inclui Jogress e auras distintas), interação Matt e homologação da implementação TK1/D64 revisada, economia de poções, autonomia e casos extremos. Classificação de elementos/subespécies ratificada em 1.5; vantagens elementais e de subespécies fora do escopo atual; possíveis requisitos de conteúdo a definir; DNA individualizado por espécie, sem mudança de custos/ovos.

## 13. Inventário de IDs e estados

Contagem de entradas agrupadas conforme convenção histórica (intervalos e IDs compostos não expandidos); HUNT7 e HR1–3/HC1–3 preservados da 0.53; HUNT8–13 novos IDs organizacionais para decisões A1–H5 e HT1–HT8/HT7.1. Contagem recalculada por entradas separadas por vírgula, mantendo agrupamentos. HC2-A e CV2 são variantes selecionadas, SK-N e Pn são identificadores auxiliares da discussão, não novos IDs de regra.

**Aprovado — GDD (299 entradas):** D1, D2, D3, D5, D6, PROG10, Digi-C1, Digi-C2, Digi-C3, Digi-C4, Digi-C5, Digi-C6, Digi-C7, Digi-C9, Digi-C10.1, Digi-C10.2, Digi-C11, Digi-C12, Digi-A1, Digi-A2, Digi-A3, D13, C13, C14, C15, C16, Digi-H2, Digi-H3, Digi-H4, Digi-H5, Digi-H6, Digi-H10, Digi-H11, Digi-H12, H14, H15, H16, H17, H18, H19, H20, H21, H22, H23, H24, H25, H26, H27, H28, H29, H30, H31, H32, H33, H35, H36, Digi-E4, Digi-E5, D11/D12, D15, D21, D22, D30–D32, D9, D10, D16, D17, D18, D19, D20, D25, D27, D29, D37, D40, D41, D42, D43, D52, D53, D54, D55.1–D55.3, D56, AL02, D68, D69, D70, D71, D83, D84, D85, D44, D45, D46, D47, D57, D58, D59, D60, D61, D62, D72, D73, D74, D75, D76, AZ1, VD3, IK1, GG1, GB-C1, IC1, D48, D50, D51, D63, D64, D65, D66, D67, D77, D78, D79, D80, D81, D82, D90, D91, D92, D93, D93.1, T1, T2, T3, T5, T6, T7, T8, T9, T11, T12, T13, T14, T15, T20, T23, T24, T25, T26, T27, T28, Digi-E1, Digi-E2, E8, E9, E10, E11, Digi-Q1, Digi-Q2, Digi-Q3, Digi-Q4, Digi-Q5, Digi-Q6, Digi-Q7, Digi-Q8, Digi-Q9, Digi-Q10, Digi-Q12, Digi-Q13, Digi-Q14, Digi-Q15, AQ-O1, AQ-O2, AQ-O3, AQ-O4, AQ-O5, AQ-O6, AQ-O7, BAL1, BAL2, BAL3, BAL4, J1, J2, J3, J4, J5, J6, J7, J8, J9, J10, J11, J12, J13, XP1, XP3, XP4, XP9, XP10, XP7, PROG1, PROG2, PROG3, PROG4, PROG5, PROG6, PROG7, PROG9, ECO1, ECO2, ECO3, ECO4, ECO5, ECO6, ECO7, ECO8, ECO9, ECO10, ECO11, ECO12, ECO13 / ECO13.1, ECO14, ECO15, ECO18, ECO19, ECO21, ECO22, ECO24, ECO25, ECO27, ECO28, ECO29, ECO30, ECO31, ECO34, ECO37, INV1, INV2, INV3, INV4, INV5, INV6, INV7, INV8, INV9, INV10, INV11, INV12, INV13, INV14, INV15, INV16, INV17, B1, B2, B3, B4, B6, B7, PVE18, PVE19, PVE1, PVE2, PVE3/PVE4, PVE5, PVE6/PVE14, PVE7/PVE12/PVE13/PVE13.1/PVE13.2, PVE21, PVE22, PVE22.1, PVE22.2, TERM1, HUNT1, HUNT2, HUNT3, HUNT4, HUNT5, HUNT6, PVE20, PVE23, H34, B7.1, XP5, ECO33, HR1, HR2, HR3, HC1, HC2, HC3, HUNT7, HUNT8, HUNT9, HUNT10, HUNT11, HUNT12, ALN6, ALN7.

**Aprovado (meta) — GDD (1 entrada):** XP8.

**Adiado (pós-MVP) — GDD (12 entradas):** PROG11, PROG12, PROG13, PROG14, PROG15, PROG16, PROG17, PROG18, PROG19, PROG20, PROG8, ECO26.

**Aprovado (referência de validação) — GDD (2 entradas):** ECO32, HUNT13.

**Substituído (aplicabilidade à Hunt) — GDD (2 entradas):** ECO35, ECO36.

**Aprovado (desmaio); Substituído (tamanho Hunt) — GDD (1 entrada):** B5.

**Aprovado — Fórmulas (26 entradas):** Digi-P1, Digi-P2, Digi-P3, Digi-O1, Digi-O2, Digi-O3, Digi-E3, Digi-E6, VIT1, Digi-M1, Digi-M2, Digi-AF1, Digi-AF2, Digi-AF3, Digi-AF4, Digi-AF5, Digi-AF6, Digi-AF7, Digi-AF8, Digi-H7, Digi-H9, ALN1, ALN2, ALN3, ALN4, ALN5.

**Aprovado (corrigido 0.22) — Fórmulas (1 entrada):** AF9.

**Aprovado (direção técnica) — GDD (1 entrada):** SIM1.

**Aprovado (direção) — GDD (1 entrada):** PVE8–PVE11.

**Aprovado (escopo específico) — GDD (1 entrada):** GB-R.

**Aprovado (meta) — Fórmulas (1 entrada):** Digi-M3.

**Aprovado (revisável) — GDD (1 entrada):** SIN3.

**Em aberto — GDD (2 entradas):** D4, D86–D89.

**Aprovado (escopo MVP) — GDD (1 entrada):** E7.

**Substituído — GDD (27 entradas):** D7, T4, T22, Digi-C8, Digi-H1, D8, D14, D23, D24, D26, D28, D33–D36, D38, D39, D49, T10, T16, T17, T18, T19, T21, Digi-Q11, XP2, ECO16, ECO17, ECO20, ECO23.

**Substituído — Fórmulas (2 entradas):** Digi-H8, H13 (somente Alpha; aprovado no MVP 0.54).

**Aprovado (direção experimental) — GDD (4 entradas):** PAS1, PAS2, PAS3, PAS4.

**Aprovado (Alpha) — GDD (16 entradas):** PAS10, PAS11, PAS12, PAS13, PAS14, PAS15, PAS16, PAS17, PAS18, PAS18.1, PAS19, PAS20, H14-A, PAS21, PAS22, TK1.

ALN1–ALN7 foram incorporados na 1.2. Seleções de ficha aprovadas na 1.3: AG-C, GA-C3 ajustada, VE-E, WO-B, GU-A, TE-B revisada, PA-B, SA-C, TT-A. Seleções ratificadas na 1.4: GC01–GC03, CH01–CH08 (GR-A, GAR-A, EX-A, ST-A, GRO-B, GARG-A, AN-A, GAT-A); não são novos IDs universais. GC04 não selecionado, GC05 ratificado em M1R02; GC06 ratificado em M1C01 (5 s); GC07–GC10 candidatos. PAS5–PAS9 permanecem recomendações históricas. Referências herdadas preservadas em §5.1.1 e §5.3; configurações Alpha ratificadas em §5.1.2–5.1.3 e §5.3.1. Seleções ratificadas na 1.6: UT01–UT07 (MG-B, WG-A, PD-B, WGR-B, RAP-B, MA-A, AW-A), §5.5.2; não são novos IDs universais. Seleções ratificadas na 1.7: M1R01–M1R05 (TEN-A, PAL-A, BET-B, IMP-B, GOB-B), incluindo GC05/Poison Ivy e curvas ALN de Night of Fire revisada e Goblin Strike, §5.2.1; IDs auxiliares, sem novos IDs universais. Na 1.8: M1C01–M1C05 (KAB-A, TOG-A, SEA-B, DEV-A, OGR-A), curvas ALN finais em §5.4.1, PAS14 revisada, PAS22 e M1R02-R/M1C02-R (Poison).



**Classificação — Aprovada (Alpha 1.5):** CLASS01–CLASS07 (sete decisões auxiliares de classificação) e substituição de Mutante por Celestial; cadastro ratificado das 64 formas na §4.2 e no anexo de classificação.

## 14. Histórico de revisões

| Data | Revisão | Mudanças |
|---|---|---|
| 25/11/2026 | Idle Piece 0.5 | Fundação anterior e fórmulas consolidadas; preservada nos arquivos históricos. |
| 01/12/2026 | 0.1 | Nova franquia, remoção de Raridade, uma skill por estágio e energia coletiva; atributos/SPD em aberto; inventário de decisões herdadas e prioridades. |
| 01/12/2026 | 0.2 | Respostas Digi-C1–C4, E1, P1, Q1; ciclo coletivo, posição, energia variável, evolução permanente e nível preservado, progressão ilimitada, Qualidade a reformular; novas pendências e propostas. |
| 01/12/2026 | 0.3 | Respostas C5–C10 e E2: farm só básicos, reinício dos timers, energia por ação, trindade, escaladores exclusivos, três estágios por ovo e evolução, convergência de formas; proposta de DEF única e conjunto mínimo de atributos. |
| 01/12/2026 | 0.4 | A1–A3, C11–C12 e Q2: quatro atributos, DEF única, sem SPD, composição livre, recuperação e farm sem energia; Qualidade reformulada como classificação de ovo, aprimoramento e tamanho. |
| 01/12/2026 | 0.5 | Q3–Q10: grade imutável, aprimoramento +10 com risco, tamanho direto e uniforme 80–180%, preservação na evolução e representação visual; imutabilidade pós-eclosão provisória; propostas de risco e faixas. |
| 01/12/2026 | 0.6 | Q11–Q13: amplitude 40 pp, passo 4 pp, sorteio uniforme, proteção com regressão; tabela de faixas candidata; início da revisão de orçamento e progressão. |
| 01/12/2026 | 0.7 | Q14, O1–O3, P2–P3, E3–E4: sete grades, largura 30 pp D–S, teto S 160; faixas SS/SSS candidatas; arquitetura de atributos aprovada; exceções futuras e nova validação de mitigação. |
| 01/12/2026 | 0.8 | Q15, E5–E6, M1–M3 aprovados; faixas, F e mitigação vigentes; arquitetura de skills v0.1 proposta. |
| 01/12/2026 | 0.9 | H1–H6: efeito único no MVP, inclusão de DoT, eixo único de escalonamento, nível via SKI, alvos e relógio aprovados; curvas e empilhamento candidatos. |
| 01/12/2026 | 0.10 | H7–H10: Scaling Mode, hipérbole comprimida, DoT por HP máximo mitigado, escudos e controle não cumulativos; renomeação para SKI. |
| 01/12/2026 | 0.11 | H11–H12 e AF1–AF5: escudos por absorção restante, controle por intensidade/duração, afinidades confirmadas, benchmark e multiplicadores pendentes. |
| 01/12/2026 | 0.12 | AF6–AF8: triângulo recíproco 1,20, sem bônus de composição; Free com vantagem 1,10 proposto, reciprocidade e Free × Free a validar. |
| 01/12/2026 | 0.13 | AF9 aprovado; elenco inicial indicado, verificação oficial de Shoutmon/Ballistamon e sugestões de dupla e novos protótipos. |
| 01/12/2026 | 0.14 | D1/D3 e filosofia dos iniciais: escolha de grupo e Tamer; propostas canônicas de Xros Wars, duplas/trios/solo e riscos de paridade inicial. |
| 01/12/2026 | 0.15 | D5/D6/D7 e T1–T4: cinco grupos de trabalho; Impmon solo e Patamon/Salamon; limitação de sprites; roster/troca de Tamer, benefícios gerais com sinergia, nível individual e compensação temporária candidata. |
| 01/12/2026 | 0.16 | T5–T10: um Tamer ativo, passiva única fixa, XP apenas ao ativo, nível ilimitado, obtenção por missões/progressão da conta; trilha de recompensas e Cash Shop em avaliação. |
| 01/12/2026 | 0.17 | T11–T14: troca fora de combate, fontes de XP iguais às dos Digimon, marcos únicos, passiva somente do ativo. Protótipo Adventure v0.1 candidato. |
| 01/12/2026 | 0.18 | D8–D10/T15–T16: revisão de SKI de Gabumon, identidades de skills e intervalo/energia aceitos; Tai +10% ATK, Matt +10% duração de debuffs; especialização sem benefício de farm aceita na interpretação de T16. Nova distribuição ainda candidata. |
| 01/12/2026 | 0.19 | D11–D13: distribuições Adventure e barra de 100 aprovadas; redução de DEF fixa por habilidade e duração escalável por SKI; Blue Blaster 20%, 4 s de referência a validar; nova calibração candidata. |
| 01/12/2026 | 0.20 | D14 ratifica curva de duração de Blue Blaster; protótipo candidato V-mon/Wormmon/Davis/Ken, comparação analítica de dano e energia. |
| 01/12/2026 | 0.21 | D15/D17 aprovados; Sticky Net revisada como lentidão candidata; esclarecimento de afinidades e auditoria Davis/Tai/Matt/Ken. |
| 01/12/2026 | 0.22 | Free unilateral substitui reciprocidade AF9; D18–D20 aprovados; T18 experimental; protótipo Tamers e auditoria comparativa corrigida. |
| 01/12/2026 | 0.23 | D21/D22 e Takato aprovados; Fire Ball rejeitado; comparação discreta A/B, Berserk, curva de controle e Henry candidatos. |
| 01/12/2026 | 0.24 | C13, D25–D27, T20; protocolo de balanceamento, protótipo Esperança e Luz e benchmark vigente. |
| 01/12/2026 | 0.25 | D28–D32, T21; bosses intermitentes confirmados; Impmon candidato e benchmark DoT. |
| 01/12/2026 | 0.26 | B1–B3; Impmon solo/Ai/Mako suspensos como iniciais, quatro duplas e oito Tamers; benchmark unilateral reproduzido e balanceamento bilateral planejado. |
| 01/12/2026 | 0.27 | Primeira bateria bilateral e economia experimental executadas, sem alterações de balanceamento; convenções pendentes documentadas. |
| 01/12/2026 | 0.28 | C14–C15, B4–B5; Terrier Tornado alvo único confirmado; regressão bilateral e econômica sem alteração material dos indicadores. |
| 01/12/2026 | 0.29 | Auditoria de Takato e testes de sensibilidade de Tamers; propostas de calibração sem alteração de passivas vigentes. |
| 01/12/2026 | 0.30 | T24–T28 aprovados (Matt/Ken/T.K./Kari atualizados; Tai/Davis/Henry mantidos); T23 em aberto após teste fatorial de Takato e intervalos. |
| 01/12/2026 | 0.31 | T23 +5% sem compensação, Tai +8%, T.K. sem bônus de poções; passivas de combate; investigação de calibração Rookie sem novas fichas aprovadas. |
| 01/12/2026 | 0.32 | D37/D40 aprovados, D38/D39 em investigação; comparação de expoente 0,20/0,50 e bosses reforçados, sem aprovar nova curva. |
| 01/12/2026 | 0.33 | Investigação analítica de sensibilidade de SKI, três alternativas candidatas; sem mudanças nas regras vigentes. |
| 01/12/2026 | 0.34 | Proposta ELN; validação analítica, bosses, multialvo e economia; sem novas aprovações. |
| 01/12/2026 | 0.35 | H13 aprovado; ELN vigente, comparação histórica AGI e calibração individual pendente. |
| 01/12/2026 | 0.36 | Calibração individual candidata D41–D43; 27.648 batalhas e 192 sessões. |
| 01/12/2026 | 0.37 | D41–D43 aprovados, oito Champion candidatos, regressão do motor Rookie. |
| 01/12/2026 | 0.38 | C16 ordens independentes; D44/D45 aprovados, Growlmon revisado, D47 híbrido candidato e teste bilateral Champion. |
| 01/12/2026 | 0.39 | C16, D46, D47 e H14 ratificados; Ultimate candidatos e DNA pendente. |
| 01/12/2026 | 0.40 | D48/D50/D51 aprovados; Paildramon final, Dinobeemon fora do elenco inicial, F=1,5 aprovado; balanceamento por composições completas e detalhes Jogress adiados. |
| 02/12/2026 | 0.41 | XP4 (1.000/10/2), XP8–XP10, três progressões e objetivo de equivalência aproximada; Rookie inicial nível 5, Champion 20, Ultimate 75, Mega 200 provisório; E8–E11, trilhas e coleção futuras. Revisão em andamento. |
| 02/12/2026 | 0.42 | Corrige equivalência por XP acumulada; AQ-O1–O7, DNA/energia, grades D–S, custos e probabilidades de aprimoramento, proteção e chips no quarto mapa, starters C 100% nível 5, slots livres, SS/SSS e Alpha futuros; cálculos analíticos e roadmap PvE.; ECO1–ECO17 e ECO13.1 aprovados; preços de poções e ovos, Bits, auto potion global, metas econômicas e exclusões MVP; PvE e arte em paralelo. |
| 02/12/2026 | 0.43 | ECO18–ECO26 aprovados; DNA 150/h, chips 30/45 por hora e custos 20/90, proteções 0,5 e 2/3 por hora consumidas somente na quebra; bosses duplos de desafio 130%, Greymon + Garurumon nv.20 e dupla Ultimate nv.75 a definir.; ECO27–ECO31 aprovados: 1.000 Bits, 20 Small HP Potions, demais recursos econômicos zerados, estoque compartilhado por conta e sem limite para os recursos acumuláveis listados. |
| 02/12/2026 | 0.44 | PROG1–PROG20: trilhas de conta/Tamer, ovos A canônicos, jornada ideal, aquisição de Tamers e coleção temática pós-MVP, farm offline 50%, sem bosses, cota 6h/dia e regras operacionais; ver 12.50. |
| 02/12/2026 | 0.45 | INV1–INV17: 100 ovos, incubação por grade e uma incubadora inicial, reciclagem por grade, coleção ilimitada, restrição por forma e resolução de conflitos, presets MVP, liberação futura, ECO16 revisado; ver 12.51. |
| 02/12/2026 | 0.46 | BAL1–BAL4, J1–J12, PVE1–PVE14 e cinco Rookie do Mapa 1; Impmon revisado, boss 100% e energia inicial 60 bilateral, proteção inicial do farm; H15 e homologação pendentes. |
| 03/12/2026 | 0.47 | VIT1, D57–D62, H15–H17, ECO32–ECO37 (ECO33 pendente): HP máximo derivado 2× VIT, cinco Champions, sustentação +50%, drops e poções revisados; ver 12.53.; TERM1 e HUNT1–HUNT6 aprovados; relógios independentes e reset por ausência; ECO33 nova proposta de retas por nível, pendente; drops bosses de Hunt em aberto; ver 12.54.; D63–D67 aprovados; D65 C 300%, D66 DoT coletivo 10%; H18–H20, distinção Provocar/Redirecionar; dados experimentais auditados por leitura; Hunt e ECO33 pendentes; ver 12.55.; D68–D76 aprovados (D74 ref.25%/teto50%), H21–H27 com H27 revisável; PVE18–PVE20, bosses 100% Hunt, energia 60 bilateral e retorno ao mapa após derrota. |
| 05/12/2026 | 0.48 | SIM1, H28–H31, J13; candidatos Ultimate Mapa 2, AL02. |
| 05/12/2026 | 0.49 | D77–D81 ratificados; recalibração D82 candidata. |
| 07/12/2026 | 0.50 | D82–D85 ratificados, H32–H34 escopo específico; Mapa 3. |
| 08/12/2026 | 0.51 | Champion/Ultimate Mapa 3, H35–H36, D93.1, PVE22.1/22.2; 64 formas, roadmap e pendências. |
| 08/12/2026 | 0.52 | DEV-29: reorganização editorial por tema, estados explícitos e referências cruzadas. Nome confirmado: Digital Masters Idle. |
| 08/12/2026 | 0.53 | Farm PVE1/2/5/6/14/18–23, B5–7/B7.1, HUNT2–7; HR1–3/HC1–3; XP4/5/8–10, BAL1–3, ECO9/10/12/32–37, AQ-O2/4/5, J2/4/5/7/8, E7/E10, INV3/8/9/12/14/17, PROG6/8/10–20; C11–16, D13/D29, H4/10–17/20/23/27/28/32–36, D93.1/T24; afinidades D30–32/D44/D48/D51 e nomes D56/D83/D85/D48/D51/GG1/GB-C1/IC1/D81/D92/D93. |
| 09/12/2026 | 0.54 | Fechamento do escopo conceitual MVP: HUNT7–13 (A1–H5, HT1–HT8/HT7.1), XP1/XP10, ECO2/3/17/20/23/26/29/31/35/36, B5/B7, PVE23, HUNT4; SIM1 atualização experimental, pendências Desenvolvimento/QA. |
| 09/12/2026 | 1.1 | Alpha/Beta: Digi-P1/P2, E11, XP3/5/8/9/10 (LC5–LC13), BAL2/T12, ECO22, J4/J7, HUNT3/7: cap 100, evolução 20/45/70, XP-Alpha, reserva de XP e metas; dependências em aberto; H13 inalterado. |
| 10/12/2026 | 1.2 | ALN1–ALN7, Digi-H3/H7/H9, H13 (substituído no Alpha), H14/H24/H27 e PAS1–PAS4: arquitetura SKI direta e duração fixa; passivas por forma como direção experimental; GC01–GC10 candidatos; 64 fichas herdadas preservadas para migração; Terriermon protetor/HoT e Black em estudo. |
| 13/12/2026 | 1.3 | PAS10–PAS20/PAS18.1, H14-A, H17 e T26/PAS16: oito passivas Rookie iniciais ratificadas; GA-C3 40%/10%/4 s, TE-B 5% HP máximo disponível, TT-A Stun + HoT. GC01–GC03 candidatos; TK1 e Champion pendentes; baseline MVP e fichas restantes preservadas. |
| 14/12/2026 | 1.4 | GC01–GC03, CH01–CH08, TK1 (B), PAS21 por linhagem; 16 formas iniciais ratificadas, demais 48 herdadas; classificação elemental/subespécies em estudo separado. |
| 14/12/2026 | 1.5 | CLASS01–CLASS07 ratificados; 64 classificações aprovadas, Celestial incluída, Mutante excluída; nenhuma alteração de ficha ou fórmula de combate. |
| 15/12/2026 | 1.6 | UT01–UT07 ratificados; 23/64 formas migradas; 41 referências herdadas. Sem vantagens elementais/subespécies no escopo atual; DNA por espécie preservado. |
| 15/12/2026 | 1.7 | M1R01–M1R05 ratificados; ALN de Poison Ivy, Night of Fire revisada e Goblin Strike; 28/64 formas Alpha, 36 herdadas; testes bilaterais; correção experimental de Patamon e revisão HR1 pendente. |
| 15/12/2026 | 1.8 | M1C01–M1C05 ratificados; PAS14 independente de origem; PAS22 status autoaplicados; PAL-A/TOG-A restritas a Poison. 33/64 formas Alpha, 31 herdadas. |

| 16/12/2026 | 1.9 | M1U01–M1U05 ratificados; TK1 na apropriação de cura; 38/64 formas Alpha; PS15.2 dispensada. |

**Registro 1.10:** M2R01–M2R04 aprovadas; 42/64 formas Alpha.


**Registro 1.11 (18/12/2026):** ALN8 e M2C01–M2C05 ratificados; 47/64 formas Alpha (17 Rookie, 18 Champion, 12 Ultimate). Próxima etapa à época D77–D81.

**Registro 1.12 (19/12/2026):** M2U01–M2U05 ratificados (GOG-B com ATK50/SKI65 e k=0,0745; GAR-B; CYB-B; DRU-A). 52/64 formas Alpha (17 Rookie, 18 Champion, 17 Ultimate). Mapa 2 convencional encerrado (14/14 convencionais; Silphymon D82 ainda pendente separadamente). Próxima etapa Rookie do Mapa 3.

**ALN8 — Aprovado (Alpha, 1.11).** Intensidades percentuais em pp: base I0 arredondada ao inteiro mais próximo (HALF_UP); coeficiente k em pp por ponto de SKI truncado para quatro casas decimais, k'=floor(10000k)/10000; teto inteiro preservado. Usar exatamente esses coeficientes no motor e na interface, dividindo a intensidade por 100 apenas para obter fração. Sem arredondamento intermediário obrigatório da intensidade calculada. Coeficientes diretos de dano/cura/escudo já padronizados não mudam. Âncoras antigas são referências de calibragem, não fórmulas operacionais. Aplicação retroativa a todas as fichas Alpha; baseline MVP 0.54 e resultados históricos preservados.

## Apêndice A — Cadastro de classificação das 64 formas

### Decisões CLASS01–CLASS07

| ID | Decisão aprovada |
| --- | --- |
| CLASS01 | WereGarurumon normal: Gelo; Gabumon (Black), Garurumon (Black) e WereGarurumon (Black): Escuridão. |
| CLASS02 | Angemon, MagnaAngemon e Angewomon: Celestial; Patamon, Salamon e Gatomon permanecem Besta. |
| CLASS03 | Rapidmon: Aço/Besta. |
| CLASS04 | MegaSeadramon: Raio/Aquático. |
| CLASS05 | Etemon: Escuridão/Besta. |
| CLASS06 | Gogmamon: Terra/Pedra. |
| CLASS07 | MetalGreymon e WarGrowlmon: Fogo/Dragão. |

## Critério e fontes

A classificação original foi inspirada nos 11 atributos naturais e nas categorias de DATA/ovos do DMO, complementada por outros jogos da franquia e pela Enciclopédia oficial. A taxonomia DMI agora diverge da lista de DATA do DMO: Celestial foi adicionada e Mutante foi removida. As decisões DMI prevalecem sobre as referências externas, que são mantidas para rastreabilidade da proposta anterior e não afirmam correspondência exata com a classificação aprovada. Não houve nova pesquisa externa nesta revisão. Referências históricas: [Elemental Attributes](https://dmowiki.com/Land), [Digimon Table](https://dmowiki.com/Digimon_Table), [DigiEgg](https://dmowiki.com/DigiEgg), [guia oficial GameKing de itens/DATA](https://dmo.gameking.com/Guide/Item.aspx), [Cyber Sleuth/Hacker's Memory — Digimon Lines](https://digimon-lines.com/games/dscs), [Enciclopédia oficial](https://digimon.net/reference_en/).

Fogo como subespécie identifica seres de natureza flamejante, não qualquer Digimon com elemento Fogo. Não há obrigação de preencher todas as categorias.

## Classificação por grupo e forma

### Iniciais

| Digimon | Estágio | Afinidade DMI | Elemento | Subespécie | Referência histórica |
| --- | --- | --- | --- | --- | --- |
| Agumon | Rookie | Vaccine | Fogo | Dragão | [Referência 1.4](https://dmowiki.com/Agumon_(Classic)) |
| Greymon | Champion | Vaccine | Fogo | Dragão | [Referência 1.4](https://dmowiki.com/Greymon) |
| MetalGreymon | Ultimate | Vaccine | Fogo | Dragão | [Referência 1.4; decisão DMI CLASS07](https://dmowiki.com/MetalGreymon) |
| Gabumon | Rookie | Data | Gelo | Besta | [Referência 1.4](https://dmowiki.com/Gabumon) |
| Garurumon | Champion | Data | Gelo | Besta | [Referência 1.4](https://dmowiki.com/Garurumon) |
| WereGarurumon | Ultimate | Data | Gelo | Besta | [Referência 1.4; decisão DMI CLASS01](https://dmowiki.com/WereGarurumon) |
| V-mon | Rookie | Free | Luz | Dragão | [Referência 1.4](https://dmowiki.com/Veemon) |
| ExVeemon | Champion | Free | Luz | Dragão | [Referência 1.4](https://dmowiki.com/ExV-mon) |
| Paildramon | Ultimate | Free | Luz | Dragão | [Referência 1.4](https://dmowiki.com/Paildramon) |
| Wormmon | Rookie | Free | Escuridão | Inseto | [Referência 1.4](https://dmowiki.com/Wormmon) |
| Stingmon | Champion | Free | Escuridão | Inseto | [Referência 1.4](https://dmowiki.com/Stingmon) |
| Guilmon | Rookie | Virus | Fogo | Dragão | [Referência 1.4](https://dmowiki.com/Guilmon) |
| Growlmon | Champion | Virus | Fogo | Dragão | [Referência 1.4](https://dmowiki.com/Growlmon) |
| WarGrowlmon | Ultimate | Virus | Fogo | Dragão | [Referência 1.4; decisão DMI CLASS07](https://dmowiki.com/WarGrowlmon) |
| Terriermon | Rookie | Vaccine | Vento | Besta | [Referência 1.4](https://dmowiki.com/Terriermon) |
| Gargomon | Champion | Vaccine | Vento | Besta | [Referência 1.4](https://dmowiki.com/Gargomon) |
| Rapidmon | Ultimate | Vaccine | Aço | Besta | [Referência 1.4; decisão DMI CLASS03](https://dmowiki.com/Rapidmon) |
| Patamon | Rookie | Vaccine | Vento | Besta | [Referência 1.4](https://dmowiki.com/Patamon) |
| Angemon | Champion | Vaccine | Luz | Celestial | [Referência 1.4; decisão DMI CLASS02](https://dmowiki.com/Angemon) |
| MagnaAngemon | Ultimate | Vaccine | Luz | Celestial | [Referência 1.4; decisão DMI CLASS02](https://dmowiki.com/MagnaAngemon) |
| Salamon | Rookie | Vaccine | Luz | Besta | [Referência 1.4](https://dmowiki.com/Salamon) |
| Gatomon | Champion | Vaccine | Luz | Besta | [Referência 1.4](https://dmowiki.com/Gatomon) |
| Angewomon | Ultimate | Vaccine | Luz | Celestial | [Referência 1.4; decisão DMI CLASS02](https://dmowiki.com/Angewomon) |

### Mapa 1

| Digimon | Estágio | Afinidade DMI | Elemento | Subespécie | Referência histórica |
| --- | --- | --- | --- | --- | --- |
| Tentomon | Rookie | Vaccine | Raio | Inseto | [Referência 1.4](https://dmowiki.com/Tentomon) |
| Kabuterimon | Champion | Vaccine | Raio | Inseto | [Referência 1.4](https://dmowiki.com/Kabuterimon) |
| MegaKabuterimon | Ultimate | Vaccine | Raio | Inseto | [Referência 1.4](https://dmowiki.com/MegaKabuterimon) |
| Palmon | Rookie | Data | Madeira | Planta | [Referência 1.4](https://dmowiki.com/Palmon) |
| Togemon | Champion | Data | Madeira | Planta | [Referência 1.4](https://dmowiki.com/Togemon) |
| Lillymon | Ultimate | Data | Madeira | Planta | [Referência 1.4](https://dmowiki.com/Lillymon) |
| Betamon | Rookie | Virus | Água | Aquático | [Referência 1.4](https://dmowiki.com/Betamon) |
| Seadramon | Champion | Data | Gelo | Aquático | [Referência 1.4](https://dmowiki.com/Seadramon) |
| MegaSeadramon | Ultimate | Data | Raio | Aquático | [Referência 1.4; decisão DMI CLASS04](https://dmowiki.com/MegaSeadramon_(Raid)) |
| Impmon | Rookie | Virus | Escuridão | Demônio | [Referência 1.4](https://dmowiki.com/Impmon) |
| Devimon | Champion | Virus | Escuridão | Demônio | [Referência 1.4](https://dmowiki.com/Devimon) |
| Mephistomon | Ultimate | Virus | Escuridão | Demônio | [Referência 1.4](https://dmowiki.com/Mephismon) |
| Goblimon | Rookie | Virus | Escuridão | Demônio | [Referência 1.4](https://dmowiki.com/Goblimon) |
| Ogremon | Champion | Virus | Escuridão | Demônio | [Referência 1.4](https://dmowiki.com/Ogremon) |
| Etemon | Ultimate | Virus | Escuridão | Besta | [Referência 1.4; decisão DMI CLASS05](https://dmowiki.com/Etemon) |

### Mapa 2

| Digimon | Estágio | Afinidade DMI | Elemento | Subespécie | Referência histórica |
| --- | --- | --- | --- | --- | --- |
| Gotsumon | Rookie | Data | Terra | Pedra | [Referência 1.4](https://dmowiki.com/Gotsumon) |
| Golemon | Champion | Data | Terra | Pedra | [Referência 1.4](https://dmowiki.com/Rockmon) |
| Gogmamon | Ultimate | Data | Terra | Pedra | [Referência 1.4; decisão DMI CLASS06](https://digimon.net/reference_en/detail.php?directory_name=gogmamon) |
| Hawkmon | Rookie | Free | Vento | Pássaro | [Referência 1.4](https://dmowiki.com/Hawkmon) |
| Aquilamon | Champion | Free | Vento | Pássaro | [Referência 1.4](https://dmowiki.com/Aquilamon) |
| Garudamon | Ultimate | Free | Fogo | Pássaro | [Referência 1.4](https://dmowiki.com/Garudamon) |
| Monodramon | Rookie | Vaccine | Vento | Dragão | [Referência 1.4](https://dmowiki.com/Monodramon) |
| Strikedramon | Champion | Vaccine | Fogo | Dragão | [Referência 1.4](https://dmowiki.com/Strikedramon) |
| Cyberdramon | Ultimate | Vaccine | Escuridão | Dragão | [Referência 1.4](https://dmowiki.com/Cyberdramon) |
| Dracomon | Rookie | Data | Fogo | Dragão | [Referência 1.4](https://dmowiki.com/Dracomon) |
| Coredramon Azul | Champion | Vaccine | Fogo | Dragão | [Referência 1.4](https://dmowiki.com/Coredramon_(Blue)) |
| Wingdramon | Ultimate | Vaccine | Vento | Dragão | [Referência 1.4](https://dmowiki.com/Wingdramon) |
| Coredramon Verde | Champion | Virus | Fogo | Dragão | [Referência 1.4](https://dmowiki.com/Coredramon_(Green)) |
| Groundramon | Ultimate | Virus | Terra | Dragão | [Referência 1.4](https://dmowiki.com/Groundramon) |
| Silphymon | Ultimate | Free | Vento | Pássaro | [Referência 1.4](https://dmowiki.com/Silphymon_(Jogress)) |

### Mapa 3

| Digimon | Estágio | Afinidade DMI | Elemento | Subespécie | Referência histórica |
| --- | --- | --- | --- | --- | --- |
| Gomamon | Rookie | Vaccine | Água | Aquático | [Referência 1.4](https://dmowiki.com/Gomamon) |
| Ikkakumon | Champion | Vaccine | Água | Aquático | [Referência 1.4](https://dmowiki.com/Ikkakumon) |
| Zudomon | Ultimate | Vaccine | Água | Aquático | [Referência 1.4](https://dmowiki.com/Zudomon) |
| Gaomon | Rookie | Data | Vento | Besta | [Referência 1.4](https://dmowiki.com/Gaomon) |
| Gaogamon | Champion | Data | Vento | Besta | [Referência 1.4](https://wiki.digitalmasters.world/wiki/index.php/Gaogamon) |
| MachGaogamon | Ultimate | Data | Vento | Besta | [Referência 1.4](https://dmowiki.com/MachGaogamon) |
| Gabumon (Black) | Rookie | Virus | Escuridão | Besta | [Referência 1.4; decisão DMI CLASS01](https://dmowiki.com/BlackGabumon) |
| Garurumon (Black) | Champion | Virus | Escuridão | Besta | [Referência 1.4; decisão DMI CLASS01](https://dmowiki.com/BlackGarurumon) |
| WereGarurumon (Black) | Ultimate | Virus | Escuridão | Besta | [Referência 1.4; decisão DMI CLASS01](https://dmowiki.com/BlackWereGarurumon) |
| Icemon | Champion | Data | Gelo | Pedra | [Referência 1.4](https://dmowiki.com/Icemon) |
| Meteormon (Insekimon) | Ultimate | Data | Terra | Pedra | [Referência 1.4](https://dmowiki.com/Meteormon) |

## Observações de continuidade

- **Jogress:** Paildramon permanece Luz/Dragão e Silphymon Vento/Pássaro. Uma forma por registro; a classificação não determina PAS21/Jogress.
- **Gogmamon:** Terra/Pedra, preservando sua natureza mineral e afinidade Data no DMI. A grafia das fichas existentes é mantida.
- **Gaogamon:** Vento/Besta preservados; a referência original é Digital Masters World, não confirmação direta de DMO original.
- **MegaSeadramon:** Raio é decisão de design DMI; a referência histórica à variante Raid de DMO não confirma esse novo elemento.
- **Linhagens Gabumon:** Gelo na convencional e Escuridão na Black; as afinidades Data e Virus, respectivamente, permanecem.

## Distribuição

| Elemento | Formas | Participação |
| --- | ---: | ---: |
| Fogo | 11 | 17,19% |
| Luz | 8 | 12,50% |
| Gelo | 5 | 7,81% |
| Vento | 11 | 17,19% |
| Raio | 4 | 6,25% |
| Terra | 5 | 7,81% |
| Água | 4 | 6,25% |
| Madeira | 3 | 4,69% |
| Aço | 1 | 1,56% |
| Neutro | 0 | 0,00% |
| Escuridão | 12 | 18,75% |
| **Total** | **64** | **100%** |

| Subespécie | Formas | Participação |
| --- | ---: | ---: |
| Aquático | 6 | 9,38% |
| Demônio | 5 | 7,81% |
| Inseto | 5 | 7,81% |
| Celestial | 3 | 4,69% |
| Besta | 16 | 25,00% |
| Dragão | 17 | 26,56% |
| Planta | 3 | 4,69% |
| Pedra | 5 | 7,81% |
| Pássaro | 4 | 6,25% |
| Fogo | 0 | 0,00% |
| **Total** | **64** | **100%** |

Contagens recalculadas a partir do CSV, incluindo categorias sem representantes. Nenhuma simulação de combate, nova mecânica ou alteração de fichas nesta revisão.
