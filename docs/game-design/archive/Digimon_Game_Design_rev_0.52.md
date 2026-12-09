# Digital Masters Idle — Game Design Consolidado

**Revisão 0.52 | 08/12/2026 | DEV-29 — revisão editorial**

Base editorial: [GDD 0.51](archive/Digimon_Game_Design_rev_0.51.md) e [Fórmulas 0.51](archive/Digimon_Formulas_Universais_rev_0.51.md). As revisões anteriores permanecem em `archive/`. Documento complementar: [Fórmulas Universais 0.52](Digimon_Formulas_Universais_Transicao.md).

## 1. Convenções e autoridade

Aprovado = decisão explícita vigente, inclusive parâmetros iniciais revisáveis; Candidato = solução em avaliação; Proposta = recomendação não ratificada; Em aberto = decisão pendente; Substituído = não implementar, consultar histórico somente se necessário. Em entradas aprovadas, condições marcadas como pendentes ou propostas não são aprovação. Os prefixos históricos Digi- são mantidos nos IDs das rodadas iniciais (C1 etc. são abreviações do mesmo ID). IDs de aquisição AQ-O1–AQ-O7 distinguem-se dos O1–O3 de orçamento. Referências às seções 12.xx e 3.xx da 0.51 são referências de origem, não numeração vigente. A regra explícita mais recente prevalece, não a proposta mais recente. Fichas de referência não equivalem a homologação do motor.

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

**PROG10** — **Aprovado.** Aquisição/desbloqueio de Tamers fora do MVP. Disponibilidade dos oito desde a criação versus somente escolhido permanece em aberto. Suportar ambas é recomendação de teste, não decisão de produção.

## 3. Combate e efeitos

**Digi-C1** — **Aprovado.** Básicos automáticos independentes, temporizador individual.

**Digi-C2** — **Aprovado.** Todos os básicos aliados suspendem durante toda a sequência de skills; inimigos continuam salvo controle impeditivo.

**Digi-C3** — **Aprovado.** Energia por básico varia conforme ficha; barra coletiva (D13).

**Digi-C4** — **Aprovado.** Ordem livre; formação e sequência são independentes (C16).

**Digi-C5** — **Aprovado.** Slot 1 é frente; alvo padrão primeiro inimigo vivo, salvo exceções de skill/Provocar.

**Digi-C6** — **Aprovado.** Sobreviventes continuam; derrotado não gera energia nem executa skill; ignorar slots derrotados.

**Digi-C7** — **Aprovado.** Farm convencional apenas básicos, sem energia/skills; bosses intermitentes usam avançado. Skills reduzidas no farm não aprovadas.

**Digi-C9** — **Aprovado.** Energia por ação concluída, não por hit/alvo; passivas futuras podem alterar.

**Digi-C10.1** — **Aprovado.** ATK para básicos, SKI para skills, DEF única; ver M1/M2/H7/H14 nas Fórmulas.

**Digi-C10.2** — **Aprovado.** Tanque/DPS/Suporte funções, composição livre.

**Digi-C11** — **Aprovado.** Intervalo entre lutas permite auto potion; saída voluntária retorna à área inicial com cura completa, salvo destino de derrota contra boss (B7/B7.1).

**Digi-C12** — **Aprovado.** Farm comum sem energia; combate avançado começa com barra vazia, exceto bosses B6.

**Digi-A1** — **Aprovado.** Quatro atributos VIT/ATK/SKI/DEF após VIT1; HP derivado.

**Digi-A2** — **Aprovado.** Sem SPD; intervalo próprio da ficha, não cooldown/AGI.

**Digi-A3** — **Aprovado.** Composição de até três livre quanto a funções, sujeita a INV7/J13/H24.

**D13** — **Aprovado.** Capacidade inicial compartilhada de 100 pontos. Ao encher, consumir toda energia acumulada uma vez, executar fila configurada, sem recarga entre skills; voltar a gerar por básicos só após término. Excedentes/frações e gatilho simultâneo a homologar.

**C13** — **Aprovado.** Pausa/retomada do progresso normalizado dos básicos (q); não avançar durante sequência; efeitos continuam em tempo real.

**C14** — **Aprovado.** básicos prontos no mesmo instante em lados opostos são válidos mesmo se o executor for derrotado pelo impacto adversário simultâneo. Dentro de uma mesma equipe, ações simultâneas contra o mesmo alvo são ordenadas; cada básico atualiza seu alvo para o próximo inimigo vivo quando o anterior é derrotado. Não aplicar overkill nem redirecionar excedente de um único golpe. Critério candidato de implementação: maior frequência efetiva de ataque (considera modificadores vigentes), depois menor slot em empate. Se não houver mais alvo válido, demais ataques não são aplicados no protótipo; energia desses casos ainda a formalizar. Morte mútua é possível; no teste PvE, derrota se toda equipe do jogador desmaia, conforme B3; adjudicação PvP pendente. Prioridade entre tipos de eventos exatamente simultâneos (skill, expiração, básico etc.) continua hipótese do simulador.

**C15** — **Aprovado.** ao interromper a skill em execução, cancelar o efeito ainda não aplicado, mantendo reservada a janela temporal original daquele slot; a próxima skill só inicia no instante originalmente previsto de término. Não cancelar toda a fila de skills em razão de um stun em área: somente o executor atualmente em animação é candidato à interrupção da skill. Efeitos já aplicados não são revertidos (convenção operacional). D29 preserva progresso dos básicos. Se um aliado ainda estiver atordoado quando chegar sua própria vez de executar, comportamento exato continua pendente; protótipo pula o slot, não como decisão de produção. Animação de básico permanece aproximada (impacto instantâneo q=1 e proxy de interrupção), sem validação completa de cancelamento de animação.

**C16** — **Aprovado.** Formação e ordem de skills são permutações independentes, ambos os lados e todos os estágios. Slots fixos não renumerados após morte; ignorar derrotados. Dupla 4 configurações, trio 36. Default de ordem de campo somente hipótese de protótipo; UI/persistência a homologar.

**Digi-H2** — **Aprovado.** Dano direto, cura, escudo, buff, debuff, controle, dano contínuo; Bleed reativo separado do DoT por H33; categorias adicionais H18–H36.

**Digi-H3** — **Aprovado.** Preferência eixo único por efeito, intensidade OU duração; ELN H13 revê dependência exclusiva de SKI para efeitos limitados; H14 permite efeitos múltiplos.

**Digi-H4** — **Aprovado.** Seletores próprios por efeito; exceções ao alvo padrão declaradas por skill. Seleção no instante de aplicação nos casos especificados; empates/retarget não definidos a homologar.

**Digi-H5** — **Aprovado.** Instante de aplicação relativo ao cast; efeitos em tempo real; cancelar efeitos ainda não aplicados após derrota do executor. Não reverter efeitos já aplicados.

**Digi-H6** — **Aprovado.** Empilhamento pela natureza do efeito; ver H9–H12, H15, H28, H33.

**Digi-H10** — **Aprovado.** Escudos e controle não cumulativos; buff/debuff sobre mesma propriedade e direção: maior efeito ativo, sem soma (regra mantida por interpretação registrada na 0.51); propriedades distintas coexistem. Retomada de menor efeito latente, combinação buff/debuff e empates a homologar.

**Digi-H11** — **Aprovado.** Comparar capacidade inicial do novo escudo com absorção restante do vigente; maior prevalece, menor descartado definitivamente, independentemente da duração. Empate mantém vigente como proposta; nunca somar. Absorção pós-modificadores de dano.

**Digi-H12** — **Aprovado.** Controle não soma duração. Intensidade primeiro; duração como desempate. Comparar duração restante com nova duração como interpretação operacional; empate exato, hierarquia, retomada, proteção contra permalock pendentes.

**H14** — **Aprovado.** Uma skill por forma; a partir de Champion, múltiplos efeitos permitidos. Rookie de efeito único por execução, inclusive bifurcação D85. Cada efeito tem seletor, escalonamento, instante de aplicação e empilhamento próprios; intensidade OU duração por efeito (H7). Cancelamento por interrupção/derrota continua. Dano antes de suporte no mesmo instante e suporte após último inimigo morrer: convenção experimental a homologar, não decisão.

**H15** — **Aprovado.** DoT: cada aplicação tem temporizador independente, acumulando independentemente; primeiro tick após intervalo configurado, último tick inclusive na expiração quando coincidente; recalcular mitigação a cada tick; efeito aplicado permanece após derrota do aplicador; inicialmente sem limite artificial de aplicações simultâneas, sujeito a homologação. H9/H13 e efeitos percentuais vigentes; DoT não ignora escudo salvo exceção explícita. Não presumir regra de snapshot de modificadores ou desempate concorrente que não foi aprovada. Duração contínua; não inventar tick parcial.

**H16** — **Aprovado.** supressão: redução da contribuição de energia individual para barra coletiva. $e_{gerada}=e_{base}(1-r_{supressao})$ (D57: r=0,50). Preservar frações internamente; não remover energia acumulada, não mudar frequência básica, não cancelar sequência já iniciada. Não somar intensidades simultâneas; usar a mais forte, conforme política geral de efeitos. Testar retomada de efeito inferior ainda ativo após expiração do maior.

**H17** — **Aprovado.** anticura: $H_{efetiva}=\min(HP_{faltante}, H_{apos\ modificadores\ do\ aplicador}(1-r_{anticura}))$. Atua sobre cura recebida por habilidade em combate, não poções entre lutas nem escudos. Efeitos simultâneos não somam intensidades, prevalece o mais forte; não altera curas passadas. Togemon vincula anticura de 50% ao veneno aplicado; aplicações independentes de DoT não implicam acumular anticura. Ver D64 para apropriação de Lillymon.

**H18** — **Aprovado.** Penetração de DEF: aplicar somente ao cálculo de dano do efeito que possui penetração, sobre a DEF efetiva após modificadores de DEF, antes da mitigação universal M2. Não é debuff, não altera a DEF persistente nem beneficia outros atacantes. Ex.: Thunder Javelin considera 90% da DEF efetiva; sua penetração não se aplica aos básicos de MegaSeadramon.

**H19** — **Aprovado.** Dano adicional contra escudos: aplicar o multiplicador exclusivamente ao dano absorvido pelo escudo após mitigação, afinidade e demais modificadores de dano pertinentes. O excedente que alcança HP não recebe o bônus. Escudo continua sendo absorção normal não cumulativa, segundo H11. Não equivale a ignorar escudo.

**H20** — **Aprovado.** Dois tipos de manipulação de alvo: nomes provisórios **Provocar** (somente ataques básicos) e **Redirecionar** (seleção de alvo de skills). Para básicos, prioridade: Provocar válido de provocador vivo > redirecionamento especial próprio de Mephistomon válido > primeiro inimigo vivo pela formação. Provocar não muda seletores de skill nem DoTs já aplicados, não cancela a marca de Death Cloud, e termina na morte do provocador. A forma Redirecionar está aprovada como categoria, não como efeito de Etemon. Ainda não há skill com Redirecionar ratificada nesta seção; tratamento de AoE, suporte, múltiplos seletores, empates entre provocadores e múltiplas marcas não está homologado. Não assumir que uma convenção experimental do motor seja regra final.

**H21** — **Aprovado.** Contador individual de aplicações bem-sucedidas por habilidade e combate; crescimento limitado na ficha; expirar buff não zera contador; interromper antes do efeito não incrementa; fim do combate zera. Buff ativo segue regra de maior intensidade.

**H22** — **Aprovado.** Multihit sequencial no instante de aplicação, sem janelas adicionais de interrupção; dano, mitigação, afinidade e escudo por impacto; sem energia adicional. Alvo fixo: descartar restante se morrer. Alvo aleatório: novo sorteio independente entre vivos a cada hit.

**H23** — **Aprovado.** Fragmentação reduz HP máximo disponível, não VIT. Limita HP atual ao novo máximo; cura respeita limite; não altera escudo. Aplicações convencionais não somam, prevalece maior intensidade; fim do combate restaura máximo original sem cura automática. DoT usa HP máximo anterior à Fragmentação. Perda por clamp não é dano direto nem absorvida pelo escudo.

**H24** — **Aprovado.** Exceções de duplicidade e sinergia declaradas na descrição da skill, sem campo separado de passiva. Dracomon até dois, bônus de Baby Breath condicionado ao outro vivo.

**H25** — **Aprovado.** Aceleração multiplica frequência natural, preservando progresso do básico; não altera energia por ataque. Buffs de frequência prevalecem pelo mais forte; Takato e lentidão são fatores multiplicativos distintos.

**H26** — **Aprovado.** Multiplicador de dano por HP atual/faltante avaliado na aplicação; usar máximo efetivamente disponível inclusive após Fragmentação.

**H27** — **Aprovado.** Efeito condicional contínuo incorporado à descrição da skill, não depende da execução; condição reavaliada conforme combate. SIN3 conforme texto acima; não duplicar efeito. Aprovado com ressalva de possível mudança futura.

**H28** — **Aprovado.** estado convencional F_c=max(aplicações convencionais) e cumulativo F_a'=min(0,75,F_a+f), por alvo e combate; F_ef=max(F_c,F_a), HP disponível=HP original×(1−F_ef), HP atual limitado ao disponível; sem alteração de VIT/escudo, DoT sobre HP original; cura limitada ao disponível; fim do combate restaura máximo sem cura automática. Piso 25% do HP original para Cyberdramon (cap 75% fragmentado) aprovado. Não soma com convencional.

**H29** — **Aprovado.** Multihit global de Silphymon: sorteio uniforme independente entre todos os vivos por hit; inimigo recebe dano, aliado escudo. H22; não intercalar ações inimigas; encerrar impactos quando batalha termina.

**H30** — **Aprovado.** Contador por alvo e por execução, reinicia a cada cast; dano/escudo crescem linearmente por repetição, coeficientes na ficha D82; escudos não cumulativos, H11.

**H31** — **Aprovado.** Executor incluído entre os possíveis alvos aliados do multihit global.

**H32** — **Aprovado.** fator multiplicativo (1−r_res) sobre dano direto após DEF, afinidade e demais modificadores convencionais, antes de escudo. Não altera DEF ou HP máximo, não soma intensidade de reaplicações, não atua em DoT/Bleed. D83 escala somente duração pelo ELN. A interação entre fontes distintas de mitigação direta (incluindo H27 e Henry) deve ser homologada sem reabrir as fichas por presunção.

**H33** — **Aprovado.** regra geral de gatilho por ação básica concluída do alvo afetado, não por ticks de tempo fixo. Uma ativação de cada aplicação ativa por ação básica, não por hit; nenhuma ativação por skills, interrupções ou ações não concluídas. O básico resolve primeiro, incluindo sua energia; não cancelar retroativamente a ação. Aplicações independentes acumulam, relógio de duração corre em tempo real inclusive durante pausas de básicos; efeitos persistem após derrota do aplicador. D84 escala intensidade linear por SKI e tem duração fixa; não impor esses parâmetros a todos os futuros Bleeds. Recalcular mitigação em cada ativação, sem geração extra de energia. Convenção experimental anterior: ação exatamente na expiração não aciona Bleed; resolução simultânea, snapshot versus leitura dinâmica de SKI/modificadores e ordem de múltiplas ativações ainda sujeitos à homologação. H15 (DoTs temporizados) permanece inalterado.

**H34** — **Aprovado (escopo específico).** Cleanse por habilidade; D85, GB-C1 e D92 exclusivamente DEF↓. Não ratificar remoção de outras categorias. Remover todas aplicações elegíveis latentes é interpretação operacional a homologar. Não alterar DEF↑; sem restauração retroativa.

**GB-R** — **Aprovado (escopo específico).** D85 seleção e bifurcação conforme ficha; nenhuma política universal ampla aprovada. Remoção de múltiplas aplicações latentes: proposta operacional, não regra ratificada.

**H35** — **Aprovado.** armazenar 50% do dano direto efetivamente perdido em HP por Zudomon desde o início da luta, após mitigação e escudo, excluindo DoT, Bleed e Fragmentação. Não acumular dano absorvido pelo escudo nem dano evitado; cura não reduz a reserva. Teto 150% SKI efetiva. Para SKI constante, R' = min(1,5 SKI, R + 0,5 D_HP); dano bruto da skill = 1,6 SKI + R, máximo 3,1 SKI. Resolver dano de saída normalmente contra DEF/afinidade/escudo do alvo. Consumo integral na aplicação bem-sucedida (não no início do cast), reset ao fim do combate. Homologar overkill, mudança de SKI durante acúmulo, simultaneidade, morte/interrupção, persistência de estado e ordem de consumo/renovação; não permitir transferência de reserva entre batalhas.

**H36** — **Aprovado.** enquanto vigente, bloquear novas aplicações da categoria indicada pela skill (D92: DEF↓), sem impedir dano direto nem outras categorias da mesma skill. Não restaurar dano passado ou remover efeitos retroativamente. Homologar reaplicação, efeitos latentes, expiração simultânea e interação com H10/H34; não presumir imunidade global a debuffs.

## 4. Afinidades, atributos e parâmetros universais

As equações de atributos, VIT1, mitigação, afinidades, energia e ELN estão nas Fórmulas Universais, pelos IDs Digi-O1–O3, Digi-P1–P3, Digi-E3/E6, Digi-M1–M3, Digi-AF1–AF8, AF9, Digi-H7–H9 e H13. Não há Raridade nem SPD; o poder não depende diretamente da letra do ovo nem de multiplicador oculto de conteúdo.

**Digi-E4** — **Aprovado.** Sobreposição de orçamento entre estágios por tamanho é desejada.

**Digi-E5** — **Aprovado.** Evolução pode reduzir atributos individuais desde que aumente orçamento total.

## 5. Elenco e fichas vigentes

Referência N1, 100% de tamanho. VIT/ATK/SKI/DEF naturais, HP=2×VIT efetiva (VIT1). F=1 e um slot para formas convencionais; Paildramon e Silphymon F=1,5, um slot cada (J1/J13); orçamento 200/300/450 ou 675. Básico de referência 100% ATK; os tempos são execução/aplicação em segundos. Parâmetros de prototipagem são mantidos como referência, não promovidos a homologação; onde a origem distingue candidato de aprovação, anotado abaixo. SKI em efeitos absolutos = SKI efetiva; ELN em efeitos limitados conforme H13; tetos assintóticos, salvo cap explícito. Seletores e condições são parte da ficha.

### 5.1 Rookie — iniciais

**D11/D12** — **Aprovado.** Agumon — Vaccine / DPS bruiser. 65/65/35/35; HP 130; intervalo 2 s, energia 10. Pepper Breath: 250% SKI ao primeiro inimigo vivo, execução/aplicação 1,5/1 s. D8–D10 e D40; coeficiente/tempos de prototipagem.

Gabumon — Data / Suporte debuffer. 60/45/65/30; HP 120; intervalo 1,5 s, energia 15. Blue Blaster: DEF−30% fixa ao primeiro inimigo vivo; ELN duração ref. 4 s/teto 8 s, K0=65 (D42); execução/aplicação 1,2/0,8 s. D8–D10, D14, D40.

**D15** — **Aprovado.** V-mon — Free / Generalista: 55/55/50/40; HP 110; intervalo 1,8 s, energia 12; Veemon Headbutt 180% SKI primeiro inimigo vivo, execução/aplicação 1,4/0,9 s. Wormmon — Free / Suporte: 50/40/75/35; HP 100; intervalo 1,5 s, energia 14; Sticky Net todos inimigos vivos, Slow intensidade ELN ref.30%/teto60%, K0=75, duração fixa 4 s, sem dano; execução/aplicação 1,2/0,7 s. D17–D20/D41.

**D21** — **Aprovado.** Guilmon — Virus / DPS básicos: 55/85/30/30; HP 110; intervalo 2,2 s (D37), energia 8. Digital Hazard: converter temporariamente 50% DEF natural em ATK próprio; ELN duração ref.6 s/teto12 s, K0=30; sem dano, não acumula, nova aplicação renova sem converter DEF já reduzida. Exec./aplic. 1,3/0,9 s. Conversão antes de Tai foi convenção de teste; outros modificadores a homologar.

**D22** — **Aprovado.** Terriermon — Vaccine / controle: 55/40/55/50; HP 110; intervalo 1,2 s, energia 12. Terrier Tornado: stun primeiro inimigo vivo; ELN duração ref.1 s/teto2 s, K0=55; execução/aplicação 1,2/0,7 s. D27–D29/C15, sem dano.

**D30–D32** — **Aprovado.** Patamon — Data / healer: 50/35/80/35; HP 100; intervalo 1,4 s, energia 16. Hidden Power: cura 90% SKI (D62), aliado vivo de menor %HP, inclui executor, limitada HP faltante, não revive. Exec./aplic. 1,3/0,9 s.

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

### 5.2 Rookie — Mapas de Farm

**D52** — **Aprovado.** Tentomon (D52); Vaccine; 75/35/35/55; 1,8 / 12; Super Shocker; Dano linear 180% SKI (63 brutos ref.), primeiro inimigo vivo; 1,3 / 0,8

**D53** — **Aprovado.** Palmon (D53); Data; 55/45/65/35; 1,4 / 16; Poison Ivy; DoT 5% HP máximo do primeiro inimigo vivo por tick de 1 s; duração ELN ref. 5 s, teto assintótico 10 s, K0=65; 1,2 / 0,8

**D54** — **Aprovado.** Betamon (D54); Virus; 50/60/50/40; 1,4 / 10; Electric Shock; Dano linear 170% SKI (85 brutos ref.), primeiro inimigo vivo; 1,4 / 0,9

**D55.1–D55.3** — **Aprovado.** Impmon (D55.1–D55.3); Virus; 50/55/70/25; 1,5 / 15; Night of Fire; DoT 8% HP máximo do primeiro inimigo vivo por tick de 1 s; duração ELN ref. 6 s, teto assintótico 12 s, K0=70; 1,2 / 0,8

**D56** — **Aprovado.** Goblimon (D56); Virus; 70/65/30/35; 2,0 / 10; Goburi Intimidation (nome de trabalho); Redução ATK efetivo primeiro inimigo vivo, ELN intensidade ref. 35%, teto assintótico 70%, K0=30, duração fixa 5 s; sem dano direto; 1,3 / 0,8

**AL02** — **Aprovado.** D52/D53/D54/D56 ratificados na 0.48.

**D68** — **Aprovado.** Gotsumon — Data; VIT/ATK/SKI/DEF 80/30/25/65; intervalo 2,0 s; energia 12; Stone Guard, exec./aplic. 1,2/0,7 s. buff próprio de DEF +30% fixos, duração ELN ref. 5 s, teto assintótico 10 s, K0=25. Sem dano direto.

**D69** — **Aprovado.** Hawkmon — Free; VIT/ATK/SKI/DEF 45/65/55/35; intervalo 1,4 s; energia 12; Feather Slash, exec./aplic. 1,3/0,8 s. dois impactos de 85% SKI cada, alvo primeiro inimigo vivo fixado na aplicação; descartar impactos restantes se esse alvo morrer. H22.

**D70** — **Aprovado.** Monodramon — Vaccine; VIT/ATK/SKI/DEF 55/70/40/35; intervalo 1,8 s; energia 10; Crack Bite, exec./aplic. 1,4/0,9 s. 120% SKI ao primeiro inimigo vivo; após o dano, se sobreviver, Fragmentação ELN ref. 10%, teto 20%, K0=40, até o fim da batalha. H23.

**D71** — **Aprovado.** Dracomon — Data; VIT/ATK/SKI/DEF 55/55/50/40; intervalo 1,7 s; energia 12; Baby Breath, exec./aplic. 1,4/0,9 s. 180% SKI ao primeiro inimigo vivo, ×1,30 se outro Dracomon aliado estiver vivo na aplicação (234% SKI total). A própria descrição de Baby Breath declara que permite dois Dracomon na equipe, não três. Limite avaliado na montagem de equipe, bônus avaliado na aplicação; sem campo separado de passiva. A sinergia Rookie não é ativada por Coredramon ou outras formas.

**D83** — **Aprovado.** Gomamon — Vaccine / bruiser defensivo; VIT/ATK/SKI/DEF 70/60/30/40; HP 140; F=1; intervalo 1,8 s; energia 12; Arctic Guard, exec./aplic. 1,2/0,7 s.  Arctic Guard reduz em 40% fixos o dano de básicos e skills de dano direto recebido pelo próprio Gomamon, após modificadores convencionais e antes do escudo; não reduz dano periódico, incluindo Bleed. Duração ELN ref.5 s/teto assintótico 10 s, K0=30. Sem cura, escudo, dano ou DEF adicional.

**D84** — **Aprovado.** Gaomon — Data / DPS Bleed; VIT/ATK/SKI/DEF 50/65/50/35; HP 100; F=1; intervalo 1,3 s; energia 12; Double Backhand, exec./aplic. 1,3/0,8 s.  Double Backhand aplica Bleed no primeiro inimigo vivo, sem dano imediato; duração fixa de 8 s, dano bruto por ativação = 0,95×SKI efetiva do aplicador. Aplicações independentes cumulativas; cada básico concluído pelo alvo aciona as aplicações ativas, após dano e energia desse básico. H33. Dano sujeito a DEF, afinidade e escudos; não gera energia e permanece após derrota do aplicador.

**D85** — **Aprovado.** Gabumon (Black) — Virus / suporte defensivo, Cleanser; VIT/ATK/SKI/DEF 55/60/40/45; HP 110; F=1; intervalo 1,5 s; energia 10; Black Purge, exec./aplic. 1,2/0,7 s.  Black Purge avalia a situação no instante da aplicação. Se algum aliado vivo (incluindo executor) tiver redução de DEF ativa, seleciona o afetado de menor HP atual absoluto e remove integralmente sua redução de DEF. Não remove ATK↓, Slow, supressão, anticura, DoT/Bleed, stun ou Fragmentação. Não concede buff nessa ramificação. Se nenhum aliado vivo tiver redução de DEF, concede +30% DEF fixa ao aliado vivo com menor HP atual absoluto (inclui executor), duração ELN ref.5 s/teto 10 s, K0=40. Empate por ordem de campo. Buff não soma com buffs da mesma propriedade/direção: maior efeito ativo prevalece (H10). Um único resultado por aplicação; não acumula Cleanse e buff no mesmo cast. Sem dano direto; não restaura HP, energia ou dano passado. A quantidade discreta de 1–2 efeitos por SKI e políticas amplas de Cleanse das propostas anteriores foram descartadas para esta ficha.

### 5.3 Champion — iniciais

- Agumon → Greymon; Vaccine; 100/95/55/50; 2.1 s / 10; Mega Flame; Dano em área, 180% SKI por inimigo vivo; Linear / —; 1.7 / 1.1 s

- Gabumon → Garurumon; Vaccine; 85/70/100/45; 1.4 s / 15; Fox Fire; DEF -25% fixa, todos os inimigos vivos, duração ref. 4,5 s, teto 9 s; ELN duração / 100; 1.3 / 0.8 s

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

### 5.4 Champion — Mapas de Farm

**D57** — **Aprovado.** Kabuterimon; Vaccine; 110/60/50/80; 1,8 / 12; Electro Shocker: dano 160% SKI ao primeiro inimigo vivo; suprime 50% da geração individual de energia desse mesmo alvo, duração ELN ref. 5 s, mínimo 1 s, teto assintótico 10 s, K0=50; 1,5 / 1,0

**D58** — **Aprovado.** Togemon; Data; 80/65/105/50; 1,6 / 15; Needle Spray: DoT 8% HP máximo/tick de 1 s, primeiro inimigo vivo, redução fixa de 50% da cura recebida pelo mesmo alvo enquanto veneno ativo; duração comum ELN ref. 5 s, mínimo 1 s, teto 10 s, K0=105; sem dano inicial nem redução de escudo; 1,4 / 0,9

**D59** — **Aprovado.** Seadramon; Data; 80/75/95/50; 1,6 / 20; Ice Arrow: dano linear 200% SKI ao primeiro inimigo vivo; sem efeito adicional; 1,5 / 1,0

**D60** — **Aprovado.** Devimon; Virus; 75/80/110/35; 1,6 / 15; Death Claw: DoT 8% HP máximo de cada inimigo vivo/tick de 1 s, todos os inimigos vivos na aplicação, duração ELN ref. 6 s, teto assintótico 12 s, K0=110; sem dano direto inicial; 1,5 / 1,0

**D61** — **Aprovado.** Ogremon; Virus; 105/100/50/45; 2,1 / 10; Pummel Whack: dano linear 140% SKI ao primeiro inimigo vivo; se sobreviver, ATK reduzido (ELN intensidade ref. 30%, teto 60%, K0=50), duração fixa 5 s; 1,5 / 0,9

**D62** — **Aprovado.** Sustentação Esperança e Luz: Patamon Hidden Power 90% SKI, Angemon Heaven’s Knuckle cura 52,5% SKI por aliado (dano 100% SKI inalterado), Salamon Sacred Protection 105% SKI, Gatomon Lightning Paw escudo 52,5% SKI por aliado (dano 120% SKI inalterado); ambos escudos 5 s. Seletores nas respectivas fichas. T.K./Kari inalterados.

**D72** — **Aprovado.** Golemon — Data; VIT/ATK/SKI/DEF 115/45/35/105; intervalo 2,0 s; energia 12; Rock Guard, exec./aplic. 1,4/0,9 s. DEF própria +30% na primeira aplicação bem-sucedida, +10 pontos percentuais por aplicação posterior, máximo +70%; duração ELN ref. 5 s, teto 10 s, K0=35; contador H21. A intensidade não escala com SKI.

**D73** — **Aprovado.** Aquilamon — Free; VIT/ATK/SKI/DEF 65/95/90/50; intervalo 1,5 s; energia 12; Blast Rings, exec./aplic. 1,5/1,0 s. 4 impactos independentes de 50% SKI; cada hit sorteia uniformemente entre inimigos ainda vivos, com repetição possível. H22.

**D74** — **Aprovado.** Strikedramon — Vaccine; VIT/ATK/SKI/DEF 85/105/55/55; intervalo 1,8 s; energia 10; Strike Fang, exec./aplic. 1,5/0,9 s. 160% SKI ao primeiro inimigo vivo; se sobreviver, Fragmentação ELN ref. 20%, teto assintótico 40%, K0=55, até o fim da batalha. Outros parâmetros preservados.

**D75** — **Aprovado.** Coredramon Azul — Vaccine; VIT/ATK/SKI/DEF 75/70/105/50; intervalo 1,3 s; energia 14; Blue Flare Breath, exec./aplic. 1,4/0,9 s. 180% SKI ao primeiro inimigo vivo, aceleração própria de básicos +25% fixos, duração ELN ref. 5 s, teto 10 s, K0=105. A descrição da habilidade também inclui o texto de Vínculo Dracônico abaixo.

**D76** — **Aprovado.** Coredramon Verde — Virus; VIT/ATK/SKI/DEF 100/105/55/40; intervalo 2,0 s; energia 11; Green Flare Breath, exec./aplic. 1,5/1,0 s. ao primeiro inimigo vivo, dano bruto = SKI efetivo × [1,6 + 1,6 × (1 − HP atual/HP máximo efetivamente disponível)]. 160% em HP cheio, 320% limite teórico em HP zero. Avaliar na aplicação. Nome Green Flare Breath por escolha do responsável. A descrição da habilidade também inclui exatamente o mesmo texto de Vínculo Dracônico abaixo.

**AZ1** — **Aprovado.** Coredramon Azul, ver D75.

**VD3** — **Aprovado.** Coredramon Verde, ver D76.

**SIN3** — **Aprovado (revisável).** Enquanto Coredramon Azul e Coredramon Verde estiverem vivos na mesma equipe, ambos recebem 15% menos dano de ataques básicos. O terceiro integrante não recebe a redução. O efeito opera independentemente de ativar a skill, inclusive no farm, não acumula pela presença nas duas descrições e cessa quando um é derrotado. Não incluir um campo separado de passiva. Multiplicador após mitigação/afinidade e demais modificadores convencionais, antes de escudos. **H27 aprovado, mas sujeito a revisão futura por decisão explícita do responsável.**

**IK1** — **Aprovado.** Ikkakumon — Vaccine / Bruiser; VIT/ATK/SKI/DEF 105/85/50/60; HP 210; intervalo 1,8 s; energia 12; Harpoon Torpedo, exec./aplic. 1,5/0,9 s.  dano direto 160% SKI no primeiro inimigo vivo; resistência própria de 40% fixa (H32), duração ELN ref.5 s/teto 10 s, K0=50. Não transfere resistência a aliados.

**GG1** — **Aprovado.** Gaogamon — Data / DPS Bleed; VIT/ATK/SKI/DEF 75/95/75/55; HP 150; intervalo 1,3 s; energia 12; Spiral Blow, exec./aplic. 1,5/0,9 s.  dano direto 120% SKI no primeiro inimigo vivo; se sobreviver, aplicar Bleed de 95% SKI por ação básica concluída, duração fixa 8 s, H33. Substitui candidato 160%/70% por escolha de identidade, sem nova bateria.

**GB-C1** — **Aprovado.** Garurumon (Black) — Virus / Cleanser; VIT/ATK/SKI/DEF 85/90/60/65; HP 170; intervalo 1,4 s; energia 10; Black Purge, exec./aplic. 1,3/0,8 s.  se houver DEF↓ em aliados vivos, remover integralmente DEF↓ de até dois afetados, prioridade menor HP atual absoluto, empate por ordem de campo, incluindo executor. Se nenhum afetado, +30% DEF fixa ao primeiro aliado vivo da formação, incluindo executor, ELN ref.5 s/teto 10 s, K0=60. Não usar capacidade sobrante para buff quando houver Cleanse. Não limpar outras categorias. A mudança de alvo do buff (frente, não menor HP) foi aprovada; a regra D85 Rookie permanece distinta.

**IC1** — **Aprovado.** Icemon — Data / Tanque controlador; VIT/ATK/SKI/DEF 110/55/55/80; HP 220; intervalo 1,8 s; energia 12; Glacial Strike, exec./aplic. 1,5/0,9 s.  selecionar inimigo vivo de maior frequência efetiva de básicos no instante da aplicação, considerando haste/Slow/Takato sem zerar por pausas de skills/stun; empate ordem de campo. Dano 160% SKI, sobrevivente recebe Slow de 35% fixo (redução de frequência, não acréscimo de intervalo), ELN ref.5 s/teto 10 s, K0=55, H25.

### 5.5 Ultimate — iniciais e Jogress

- MetalGreymon / Greymon; Vaccine; 150/140/80/80; 2,0 s / 10; Giga Destroyer; Dano 200% SKI a todos os inimigos vivos, depois 100% SKI adicional em um alvo vivo, prioridade de campo 2→1→3. Sem escudo.; Linear; 1,8 / 1,2

- WereGarurumon / Garurumon; Vaccine; 130/105/140/75; 1,5 s / 15; Kaiser Nail; DEF −20% fixa em todos os inimigos vivos; alvo prioritário 2→1→3 recebe −30% total (10 pontos percentuais adicionais). Duração ref. 5,5 s, teto assintótico 11 s; sem dano direto.; ELN duração / 140; 1,5 / 0,9

- Paildramon / ExVeemon + Stingmon; Free; 175/190/190/120; 1,8 s / 25; Sting Strike; Dano inicial 180% SKI no menor EHP restante; se o golpe eliminar o alvo, repete contra o sobrevivente de menor EHP, com 20% de perda multiplicativa por repetição. Sem debuff.; Linear; 1,6 / 1,0

- WarGrowlmon / Growlmon; Virus; 145/155/65/85; 2,4 s / 8; Controlled Power (nome de trabalho); Buff próprio ATK +25% ref. e DEF +7,5% ref., ambos por 6 s fixos; tetos assintóticos +50% e +15%, respectivamente. Sem dano direto.; ELN intensidade (cada efeito) / 65; 1,6 / 1,0

- Rapidmon (verde) / Gargomon; Vaccine; 120/90/130/110; 1,2 s / 12; Golden Triangle; Dano 80% SKI a todos os inimigos vivos, stun único em inimigo vivo com skill em cast cujo efeito ainda não foi aplicado no instante da aplicação; se nenhum, primeiro inimigo vivo. Duração ref. 1,5 s, teto 3 s.; Linear dano; ELN duração stun / 130; 1,5 / 0,9

- MagnaAngemon / Angemon; Vaccine; 140/95/125/90; 1,4 s / 16; Heaven’s Gate; Dano 120% SKI ao primeiro inimigo vivo + cura 40% SKI por aliado vivo, inclusive executor.; Linear ambos; 1,7 / 1,1

- Angewomon / Gatomon; Vaccine; 125/105/140/80; 1,6 s / 12; Heaven’s Charm; Dano 140% SKI ao primeiro inimigo vivo + escudo 40% SKI por aliado vivo, inclusive executor, 5 s fixos.; Linear ambos; 1,5 / 1,0

**D48** — **Aprovado.** Ultimate convencionais e seletores conforme fichas acima, com D50/D51.

**D50** — **Aprovado.** Paildramon: ficha final Sting Strike, F=1,5; J1–J13.

**D51** — **Aprovado.** Ultimate consolidados acima. Não impor igualdade isolada de DPS; avaliar composições completas. Dinobeemon permanece fora do elenco inicial (D49).

C16 permanece: formação em campo e sequência de skills independentes. A prioridade 2→1→3 usa slots fixos; nunca renumerar após derrota. MetalGreymon resolve dano em área antes de selecionar sobrevivente para o adicional; WereGarurumon aplica um único debuff por alvo (−20% ou −30%), respeitando não cumulatividade. Rapidmon seleciona o stun na aplicação, após o dano coletivo, sem aguardar cast futuro; desempate entre vários casts elegíveis e prioridade de eventos simultâneos ainda precisam de decisão operacional. Para Paildramon, reavaliar alvos vivos a cada aplicação, encerrar cadeia no primeiro golpe não letal ou na ausência de sobreviventes. Não tratar cada repetição como nova skill independente; sem recarga ou energia adicional. Resolver a cadeia na mesma aplicação, sem ampliar o cast reservado, como convenção de implementação proposta coerente com a ficha final; sincronização visual e casos de efeitos simultâneos permanecem a validar. Não restaurar o debuff de ATK descartado. Empate de EHP e detalhes de modificadores dependentes de estado permanecem pendentes.

### 5.6 Ultimate — Mapas de Farm e Silphymon

**D63** — **Aprovado.** Tentomon → Kabuterimon → MegaKabuterimon (AtlurKabuterimon); Vaccine / tanque controlador; 155/85/75/135; 310; 1,8 s / 12; Horn Buster; 1,6 / 1,0 s. Primeiro inimigo vivo: dano direto linear de 160% SKI (120 bruto ref.). Drenagem coletiva adversária de até 20 pontos fixos, sem transferir energia ao executor; ocorre mesmo se o alvo do dano morrer. Se alvo sobreviver, suprimir 50% fixos da sua geração individual de energia, duração ELN ref. 5 s, mínimo 1 s, teto assintótico 10 s, K0=75. Não afeta geração de outros aliados nem interrompe sequência iniciada.

**D64** — **Aprovado.** Palmon → Togemon → Lillymon; Data / suporte ofensivo antissustentação; 120/80/170/80; 240; 1,5 s / 16; Temptation; 1,5 / 0,9 s. Primeiro inimigo vivo: DoT de 8% do HP máximo do alvo por tick de 1 s, mitigado normalmente; +50% de efetividade exclusivamente sobre escudos (H19), não ignora escudos. Redução fixa de 50% da cura recebida e apropriação de 50% da cura efetivamente impedida. Duração compartilhada ELN ref. 5 s, mínimo 1 s, teto 10 s, K0=170. Cura apropriada ao aliado vivo de menor %HP da equipe de Lillymon, inclui a própria, exige Lillymon viva; sem overhealing artificial, sem reaplicar bônus do aplicador, sujeita à anticura do destinatário e sem apropriação recursiva.

**D65** — **Aprovado.** Betamon → Seadramon → MegaSeadramon; Data / DPS de alvo único; 125/90/180/55; 250; 1,9 s / 22; Thunder Javelin; 1,8 / 1,2 s. Primeiro inimigo vivo: dano direto linear de 300% SKI (540 bruto ref.), penetração de 10% da DEF efetiva apenas para Thunder Javelin (H18). Variante C revisada aprovada; não usar variante D (285%) nem C antiga (260%).

**D66** — **Aprovado.** Impmon → Devimon → Mephistomon; Virus / DPS periódico coletivo e pressão de backline; 125/90/180/55; 250; 1,6 s / 18; Death Cloud; 1,5 / 1,0 s. DoT de 10% do HP máximo de **cada inimigo vivo** no momento da aplicação, ticks a cada 1 s, duração ELN ref. 6 s, teto assintótico 12 s, K0=180. Somente o último inimigo vivo na aplicação recebe a marca que redireciona os próprios básicos de Mephistomon; outros recebem apenas DoT. A marca não muda os seletores das skills ou ataques dos aliados; exige Mephistomon e alvo vivos e seu DoT ativo. Provocar prevalece temporariamente; após expiração, a marca volta a valer se ainda válida. Se marca expirar/alvo morrer, retornar à seleção convencional, não remarcar automaticamente outro inimigo. Nenhum dano direto inicial, bônus de +50% de básicos ou DoT individual. Contra alvo único ainda aplica o DoT de 10%; direcionamento é redundante.

**D67** — **Aprovado.** Goblimon → Ogremon → Etemon; Virus / tanque protetor; 180/110/55/105; 360; 2,0 s / 12; Love Serenade; 1,5 / 0,9 s. Todos os inimigos vivos: redução de ATK fixa de 25%, duração ELN ref. 5 s, teto assintótico 10 s, K0=55; Provocar coletivo de 3 s fixos, somente básicos. Nenhum dano direto. Provocar termina quando Etemon é derrotado; redução de ATK permanece até expiração.

**D77** — **Aprovado.** Gogmamon / Data / tanque protetor; 165/65/50/170; 2,0 / 12; Crystal Guard; 1,6/1,0. +40% DEF própria inicial, +10 pp por aplicação bem-sucedida, cap +80%, aliados vivos recebem metade da intensidade (20→40%), duração comum ELN ref. 6 s/teto 12, K0=50, H21. Sem dano.

**D78** — **Aprovado.** Garudamon / Free / DPS multihit; 100/135/145/70; 1,5 / 12; Wing Blade; 1,7/1,1. seis impactos aleatórios independentes; no n-ésimo sobre o mesmo inimigo, dano bruto=0,40 SKI×[1+0,10(n−1)]; contador por alvo por execução.

**D79** — **Aprovado.** Cyberdramon / Vaccine / DPS debuffer; 125/150/85/90; 1,8 / 10; Erase Claw; 1,7/1,1. 200% SKI primeiro inimigo vivo; sobrevivente recebe f=0,20 F_ELN(r) de Fragmentação cumulativa, K0=85, teto por aplicação 40%, cap agregado 75% conforme H28.

**D80** — **Aprovado.** Wingdramon / Vaccine / DPS acelerador; 110/100/165/75; 1,3 / 14; Blaze Sonic Breath; 1,6/1,0. 200% SKI primeiro inimigo vivo; frequência própria de básicos +35% fixa, duração ELN ref.6 s/teto12, K0=165.

**D81** — **Aprovado.** Groundramon / Virus / bruiser; 145/145/80/80; 2,0 / 11; Scrapless Claw; 1,7/1,1. 200% SKI + 180% SKI×(1−HP atual/HP máximo disponível), primeiro inimigo vivo, coeficiente 2→3,8, H26.

Vínculo Dracônico D80/D81: descrição de ambas skills inclui Vínculo Dracônico: enquanto ambos vivos na mesma equipe, cada um recebe 15% menos dano de básicos; terceiro não; não acumula, atua no farm, H27. Não estender automaticamente a pares entre estágios.

**D82** — **Aprovado.** Silphymon — Free / DPS protetor; VIT/ATK/SKI/DEF 100/175/330/70; HP 200; F=1,5; intervalo 1,8 s; energia 22; Dual Sonic Arrow, exec./aplic. 1,5/0,9 s.  seis impactos globais H29–H31, sorteio uniforme entre todos os vivos incluindo executor, independente por impacto. Contador por alvo e por execução. Inimigo: dano bruto = 0,55×SKI efetiva×[1+0,10(n−1)]. Aliado: escudo bruto = SKI efetiva×[0,25+0,06(n−1)], duração fixa 5 s, H11 (novo versus capacidade restante, sem soma). H22 para resolução sequencial. Aquilamon + Gatomon é receita conceitual da Jogress; requisitos específicos de obtenção de Silphymon ainda não formalizados. J13 permanece vigente.

**D90** — **Aprovado.** Zudomon — Vaccine / Bruiser retaliação; VIT/ATK/SKI/DEF 155/125/80/90; HP 310; intervalo 1,8 s; energia 12; Vulcan's Hammer, exec./aplic. 1,7/1,1 s.  primeiro inimigo vivo, dano bruto 160% SKI + retaliação armazenada; consumo na aplicação bem-sucedida; resistência própria 40% fixa, ELN ref.6 s/teto 12 s, K0=80. Acúmulo desde o início da batalha segundo H35, sem depender de resistência ativa.

**D91** — **Aprovado.** MachGaogamon — Data / DPS Bleed; VIT/ATK/SKI/DEF 110/140/120/80; HP 220; intervalo 1,3 s; energia 12; Winning Knuckle, exec./aplic. 1,6/1,0 s.  mesmo seletor de IC1; dano 125% SKI, sobrevivente recebe Bleed 100% SKI por ação básica concluída, duração fixa 8 s, aplicações independentes cumulativas H33.

**D92** — **Aprovado.** WereGarurumon (Black) — Virus / Cleanser; VIT/ATK/SKI/DEF 130/155/75/90; HP 260; intervalo 1,4 s; energia 10; Black Purge, exec./aplic. 1,5/0,9 s.  se algum aliado vivo tiver DEF↓ ativa, purificar integralmente DEF↓ de todos os aliados vivos afetados, incluindo executor. Caso nenhum tenha DEF↓, conceder imunidade temporária a novas aplicações de DEF↓ a todos os aliados vivos, incluindo executor, ELN ref.5 s/teto 10 s, K0=75. H36. Ramos mutuamente exclusivos; não concede buff DEF↑ nem imunidade após Cleanse; outras categorias intactas. Especialização deliberadamente situacional; MetalGarurumon (Black) futuro poderá ampliar utilidade, sem ficha Mega aprovada.

**D93** — **Aprovado.** Meteormon (Insekimon) — Data / DPS acelerador; VIT/ATK/SKI/DEF 120/185/70/75; HP 240; intervalo 3,0 s; energia 18; Orbital Resonance, exec./aplic. 1,5/0,9 s.  Orbital Resonance sem dano direto. Meteormon recebe +200% frequência própria fixa, demais aliados vivos +20% frequência fixa, duração ELN ref.8 s/teto 16 s, K0=70. Maior buff de frequência prevalece H25/H10. Durante aceleração própria de Orbital Resonance, energia por ação de Meteormon cai de 18 para 6; na expiração retorna a 18 imediatamente. Não compensar Takato ou aceleração residual nos aliados, não aplicar regra global de compensação. Farm comum continua sem skill/energia. Intervalo natural 3 s, sob buff próprio 1 s antes de outros modificadores.

**D93.1** — **Aprovado.** Compensação específica: somente durante a aceleração própria de Orbital Resonance, energia por ação de Meteormon 6 em lugar de 18; volta imediatamente a 18 ao expirar. Não compensar Takato ou aliados. H16 sobre contribuição vigente. Ver equações nas Fórmulas.

**D86–D89** — **Em aberto.** Numeração conceitual anterior não consolidada (GDD 0.51 §12.60); não atribuir esses IDs às fichas. Fichas aprovadas sob IK1, GG1, GB-C1, IC1; não atribuir IDs por inferência.

| Afinidade | Rookie | Champion | Ultimate | Total |
|---|---:|---:|---:|---:|
| Vaccine | 6 | 9 | 9 | 24 |
| Data | 6 | 5 | 5 | 16 |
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

**T12** — **Aprovado.** Fontes de XP iguais às dos Digimon; crédito agregado XP9/BAL2.

**T13** — **Aprovado.** Marcos únicos por Tamer/conta, resgate manual sem expiração, PROG3/5/6.

**T14** — **Aprovado.** Somente o Tamer ativo concede a passiva.

**T15** — **Aprovado.** Tai: +8% ATK (correção 0.31), não +10%.

**T20** — **Aprovado.** Henry: −10% dano recebido de básicos inimigos; não reduz skill/DoT.

**T23** — **Aprovado.** Takato +5% frequência, energia por básico inalterada.

**T24** — **Aprovado.** Matt +20% dano contra alvo com debuff de propriedade, não por quantidade; stun sozinho não qualifica.

**T25** — **Aprovado.** Ken −20% execução e instante relativo de aplicação de skills; duração do efeito não alterada.

**T26** — **Aprovado.** T.K. +20% cura exclusivamente de skills, não poções.

**T27** — **Aprovado.** Kari +20% capacidade inicial de absorção dos escudos aplicados.

**T28** — **Aprovado.** Davis +5% dano geral; Henry mantém redução de básicos. Valores fixos.

## 7. Evolução, qualidade, aquisição e Jogress

**Digi-E1** — **Aprovado.** Evolução ordinária permanente; nível e tamanho preservados.

**Digi-E2** — **Aprovado.** Ovo gera Rookie; Champion/Ultimate exigem nível/material; convergência de formas equivalente sob mesmas variáveis (E8–E11).

**E7** — **Em aberto.** Detalhes específicos de fusão não cobertos por J1–J13; receita Silphymon e parâmetros de outras fusões.

**E8** — **Aprovado.** Evolução sempre exige nível e material.

**E9** — **Aprovado.** Chips genéricos no MVP (ECO21/22); arquitetura suporta chips específicos de elemento sem confundir afinidade.

**E10** — **Aprovado.** Arquitetura admite requisitos adicionais materiais ou não materiais por linha, não presumir implementação.

**E11** — **Aprovado.** Rookie 1; starter 5; Champion 20; Ultimate 75; Mega 200 provisório, fora do MVP.

Linhas Rookie → Champion → Ultimate: Agumon → Greymon → MetalGreymon; Gabumon → Garurumon → WereGarurumon; V-mon → ExVeemon, Wormmon → Stingmon, ExVeemon + Stingmon → Paildramon; Guilmon → Growlmon → WarGrowlmon; Terriermon → Gargomon → Rapidmon; Patamon → Angemon → MagnaAngemon; Salamon → Gatomon → Angewomon; Gomamon→Ikkakumon→Zudomon; Gaomon→Gaogamon→MachGaogamon; Gabumon (Black)→Garurumon (Black)→WereGarurumon (Black); Gotsumon→Icemon→Meteormon (Insekimon), em paralelo a Golemon→Gogmamon.

Linhas Mapa 1: Tentomon→Kabuterimon→MegaKabuterimon; Palmon→Togemon→Lillymon; Betamon→Seadramon→MegaSeadramon; Impmon→Devimon→Mephistomon; Goblimon→Ogremon→Etemon. Mapa 2: PVE18/PVE19. Silphymon Aquilamon+Gatomon, receita específica em aberto. Ramificação Gotsumon não herda automaticamente regras de Dracomon.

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

**AQ-O2** — **Aprovado.** 1 DNA → 1 energia da família, sem Bits. Alternativo a conversão em ovo; consumir recurso, não receber ambos. Família/espécie/afinidade distintas; mapeamento pendente.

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

**AQ-O4** — **Aprovado.** Tabela de custos e chances por tentativa. +1 a +5 sem quebra. Custos não cumulativos; energia da família consumida em cada tentativa. Probabilidades mutuamente exclusivas, sem distinção D–S. Ver Q12/ECO24/BAL4 e Fórmulas.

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

**BAL1** — **Aprovado.** todos os Digimon eclodidos começam no nível 1; starters continuam nível 5. Jogress segue sua regra própria de herança, não eclosão.

**BAL2** — **Aprovado.** em combate vencido, cada integrante que começou o combate vivo recebe integralmente a XP base, mesmo que seja derrotado durante a luta. Quem já estava derrotado no início não recebe XP desse combate. Conta e Tamer ativo recebem a soma dos créditos efetivos conforme XP9/XP10 e regras de offline. Não inferir XP de derrota.

**BAL3** — **Aprovado.** tamanho individual persistido com duas casas decimais, utilizado nos atributos e no desempate INV13. Convenção exata de arredondamento de empates de meia unidade da última casa a homologar.

**BAL4** — **Aprovado.** checkbox de proteção antes da tentativa de aprimoramento. Se desmarcada, exigir pop-up de confirmação antes de tentar sem proteção. Se marcada e estoque insuficiente, mostrar pop-up de aviso; não executar tentativa desprotegida silenciosamente. Se o jogador optar por prosseguir sem proteção, aplicar confirmação de tentativa desprotegida. Proteção consumida somente se impedir quebra, com regressão de um nível conforme ECO24; energia paga em cada tentativa executada. Não consumir recursos ao cancelar. Fluxo de interface e atomicidade a homologar.

**J1** — **Aprovado.** Paildramon conserva ficha final D50 e F=1,5. Orçamento natural de referência 675 no nível 1, tamanho 100%; não aplicar F novamente ao dano. Multiplicador de outras formas excepcionais a definir.

**J2** — **Aprovado.** fusão permanente e irreversível, os dois componentes deixam de existir como unidades utilizáveis; preservar a proveniência da fusão (incluindo grades dos componentes), sem reutilizá-los. Não há separação no MVP.

**J3** — **Aprovado.** Paildramon ocupa uma única posição de combate. Ocupação configurável por forma para futuras Jogress, não generalizar uma posição para todas.

**J4** — **Aprovado.** XP acumulada individual do resultado = média aritmética das XP acumuladas dos componentes, incluindo progresso parcial. Determinar nível pela curva universal e conservar o resto de XP parcial. Não somar níveis. XP da conta e dos Tamers não diminui nem recebe novo crédito pela operação.

**J5** — **Aprovado.** tamanho resultante = média aritmética dos tamanhos individuais, arredondada a duas casas decimais; não há bônus de tamanho além da fórmula natural. Ex.: 100% + 160% → 130%.

**J6** — **Aprovado.** grade resultante = menor grade cujo intervalo natural inclusivo contém o tamanho resultante. Não herdar automaticamente o menor grade dos componentes. Guardar grades dos componentes como proveniência; grade do resultado usado em INV13. D 80–110%, C 110,01–122%, B 122,01–135%, A 135,01–148%, S 148,01–160% (faixas de classificação de Jogress, NÃO novas faixas de eclosão). SS 160,01–170% e SSS 170,01–180% somente quando disponíveis futuramente. Ex.: SSS 180% + D 110% → 145%, A, exemplo futuro. Grade não é multiplicador de poder.

**J7** — **Aprovado.** ExVeemon e Stingmon, ambos Champion nível >=75, fora de combate; sem boss específico ou materiais exclusivos no MVP.

**J8** — **Aprovado.** custo mínimo universal em chips = custo convencional de evolução para o estágio de destino × número de componentes (pode haver requisitos adicionais em futuras fusões). Paildramon custa exatamente 180 chips (2 × 90), sem Bits nem outros materiais. Os 40 chips das duas evoluções anteriores são independentes; total de 220 chips desde os dois Rookie. Não generalizar a disponibilidade de fusões com mais de dois componentes.

**J9** — **Aprovado.** sucesso determinístico (100% se requisitos satisfeitos), prévia do resultado, materiais e aviso de irreversibilidade antes da confirmação.

**J10** — **Aprovado.** rejeitada a proposta de registro histórico adicional da XP descartada pela média. Não criar saldo ou contabilização extra dessa XP; a soma das XP dos Digimon atuais pode divergir da XP da conta/Tamers após Jogress. Preservar a XP destas duas progressões sem ajuste retroativo. Não confundir proveniência da fusão com contabilidade da XP não herdada.

**J11** — **Aprovado.** componentes retirados da formação, referências aos componentes nos presets invalidadas, Paildramon entregue à coleção e equipado manualmente. Não substituir automaticamente referências ou slots; validar a transação fora de combate.

**J12** — **Aprovado.** quantidade ilimitada de Jogress na coleção; INV7 permanece, formas idênticas não podem coexistir na mesma party. Sem limite de fusões por conta.

**J13** — **Aprovado.** Jogress distintas coexistem no limite três slots sem penalidade por quantidade; formas idênticas proibidas, exceção Dracomon. Paildramon/Silphymon F=1,5 e um slot; outras configuráveis, sem progressão obrigatória de F/slots. Sem novos Mega.

Fusão atômica: verificar requisitos, consumir componentes/chips e entregar uma instância. Precisão da XP média, favoritos e HP pós-fusão a homologar. Ver fórmulas J4–J8.

## 8. Progressão e jornada

**XP1** — **Aprovado.** Fontes de XP no MVP: farm convencional e Hunt (bosses intermitentes do farm). Outras fontes não aprovadas; PvP sem XP no MVP.

**XP3** — **Aprovado.** Nível ilimitado, level up automático.

**XP4** — **Aprovado.** Curva universal quadrática nas Fórmulas, ID XP4; mesmos custos para conta, Tamer e Digimon.

**XP8** — **Aprovado.** Meta média solo, sem bônus/modificadores, no mapa mais apropriado e otimizado: três níveis por hora (20 minutos por nível). Referência de calibragem do loop farm/Hunt; não garantia para todas as contas, níveis, mapas ou composições.

**XP9** — **Aprovado.** XP base integral para cada Digimon elegível, independentemente de nível, tamanho, estágio ou contribuição ofensiva. A equipe gera n vezes a XP base para n integrantes elegíveis; sem penalidade por divisão.

**XP10** — **Aprovado.** Recompensas de XP determinadas pelo inimigo/conteúdo; não escalonadas dinamicamente pelo nível do jogador. Valores e curva de recompensas em aberto.

**XP5** — **Proposta.** Conservar excedentes de level up; precisão e múltiplos level ups a homologar.

**XP7** — **Aprovado.** Elegibilidade resolvida por BAL2; XP de derrota não inferida.

Conta, cada Tamer e cada Digimon têm progressões distintas. Equivalência aproximada de XP acumulada, não de níveis. Creditar x a cada elegível, nx à conta e nx ao Tamer ativo separadamente. Inicialização, precisão, ausência de Tamer e consequências da retirada a homologar. Jogress J4/J10 não ajusta retroativamente XP da conta/Tamers.

**PROG1** — **Aprovado.** Início hands-on, exploração, reorganização e otimização; sem cliques repetitivos ou penalizar idle; autonomia crescente.

**PROG2** — **Aprovado.** Trilha de conta a cada 10 níveis até 100 no MVP; níveis ilimitados.

**PROG3** — **Aprovado.** Trilha de cada Tamer a cada 25 níveis até 100 no MVP.

**PROG4** — **Aprovado.** Recompensas de conta da tabela aprovada abaixo.

**PROG5** — **Aprovado.** Resgate manual único por conta/marco ou conta/Tamer/marco, sem expiração; não reiniciar ao trocar Tamer.

**PROG6** — **Aprovado.** Recompensas Tamer da tabela abaixo, ovo A parceiro no nível 100; entrega +0 sem custo é proposta a homologar.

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

Totais da conta até 100: 17.000 Bits, 60 chips, 60 poções (20 de cada Small/Medium/Large), uma proteção. Cada Tamer: 7.000 Bits, 10 chips, um ovo A. Caso os oito estejam disponíveis e completem as trilhas: 73.000 Bits, 140 chips, 60 poções, uma proteção e oito ovos A no total combinado. São créditos únicos, não drops recorrentes. Entrega direta de ovo +0 sem custo de DNA/Bits, respeitando faixa A 118–148, é proposta operacional coerente com a recompensa; confirmar detalhes de entrega; capacidade e resgate com inventário cheio definidos em INV17. Não conceder ovo S, nem sortear novamente o grade garantido.

**PROG8** — **Proposta (direção ideal).** Não é requisito de implementação integral no MVP. Sequência de referência, sem presumir bloqueios rígidos:

1. Escolha da dupla inicial e de um dos dois Tamers associados; starters preservam nível 5, grade C, tamanho 100%.
2. Primeiro combate convencional e apresentação de ataques básicos, XP, Bits e drops.
3. Recuperação da equipe, poções e configuração global de auto potion.
4. Spawn introdutório de um boss/Hunt online para apresentar energia, skills e combate avançado.
5. Provável derrota, retorno à área inicial e recuperação, orientação sobre formação e ordem de skills; se vencer, manter orientação disponível. Exemplo de configuração inicial deliberadamente não otimizada: Gabumon na frente, Agumon executa skill antes de Gabumon. A alternativa Agumon na frente e debuff antes do dano ilustra otimização; não impor derrota programada. Outras formações iniciais e dificuldade do encontro ainda não calibradas.
6. Primeira conversão de DNA e Bits em ovo.
7. Conversão de DNA em energia e primeiro aprimoramento.
8. Eclosão e expansão da equipe para três.
9. Direcionamento ao mapa de desafio em marco apropriado (Tamer nível 15 é exemplo, não requisito de acesso aprovado), para buscar chips e proteções.
10. Notificação de possibilidade de evolução ao Rookie atingir nível 20; materiais e demais requisitos continuam necessários. A implementação da notificação ainda deve ser homologada.

**PROG11** — **Aprovado.** Farm offline disponível no MVP.

**PROG12** — **Aprovado.** Hunts, bosses e combate avançado desabilitados offline; somente farm convencional de ataques básicos, sem energia ou skills.

**PROG13** — **Aprovado.** 50% das recompensas do farm efetivamente realizado offline (XP, Bits, DNA e demais drops aplicáveis, incluindo chips e proteções quando provenientes de combate convencional). Não incluir recompensas de bosses ausentes.

**PROG14** — **Aprovado.** Cota de seis horas de farm offline por dia, compartilhada pela conta e não por sessão.

**PROG15** — **Aprovado.** Pós-MVP: possibilidade de benefício pago com cash para receber 100% das recompensas do farm offline; sem preço, duração, alteração de cota ou habilitação de Hunts/bosses definidos. Cash Shop e moeda premium continuam fora do MVP.

**PROG16** — **Aprovado.** Poções consumidas integralmente conforme regras online; auto potion global, somente entre combates; não reduzir consumo em 50%.

**PROG17** — **Aprovado.** Derrota da equipe inteira interrompe o farm offline; preservar retorno/recuperação da área inicial, sem reinício automático de farm.

**PROG18** — **Aprovado.** Renovação diária em horário fixo do servidor, sem acumular cota não utilizada. Horário e fuso exatos pendentes.

**PROG19** — **Aprovado.** Início automático ao desconectar se o jogador estava farmando.

**PROG20** — **Aprovado.** Entrega automática de recompensas ao reconectar, com relatório de retorno.

Cota diária por conta, não por sessão; tempo efetivo é mínimo entre desconexão, saldo da cota e tempo até derrota. Contabilizar por dia se atravessar renovação. Redução sobre recompensas, não tempo/dano/poções. Fórmulas PROG11–20; frações/itens discretos e relatório a homologar.

## 9. Economia e recursos

**ECO1** — **Aprovado.** Bits é a moeda convencional.

**ECO2** — **Aprovado.** Fontes de Bits: farm e Hunt.

**ECO3** — **Aprovado.** Consumo de Bits no MVP: compra de poções e conversão de DNA em ovos. Não incluir outros consumíveis de loja neste escopo inicial.

**ECO4** — **Aprovado.** Poções de cura absoluta e uma poção percentual final de 50% do HP máximo.

**ECO5** — **Aprovado.** Comércio entre jogadores fora do MVP.

**ECO6** — **Aprovado.** Moeda premium e Cash Shop fora do MVP.

**ECO7** — **Aprovado.** Cinco categorias de poções, valores vigentes ECO37.

**ECO8** — **Aprovado.** Preços de 30/75/180/375/600 Bits, parâmetros iniciais aprovados, revisáveis após validação integrada.

**ECO9** — **Aprovado.** Auto Potion com configuração global da party: limiar percentual de HP restante ajustável por slider. Poção selecionada para a equipe, aplicada a cada aliado vivo abaixo do limiar.

**ECO10** — **Aprovado.** Consumo de poções exclusivamente entre combates, nunca durante farm ou Hunt em curso. Uma poção por aliado vivo elegível por intervalo; sem ressurreição por poção. Sem estoque não há consumo; não interromper automaticamente o farm por essa razão.

**ECO11** — **Aprovado.** Converter 100 DNA de uma espécie em um ovo dessa espécie custa também 1.000 Bits, independentemente do grade sorteado.

**ECO12** — **Aprovado.** Converter DNA em energia da família (1:1) sem custo em Bits. Eclosão gratuita, aprimoramento com energia e, quando aplicável, proteção.

**ECO13 / ECO13.1** — **Aprovado.** Metas brutas de farm comum: 3.000/9.000/24.000 Bits/h, respectivamente Rookie nível 5, Champion nível 20 e Ultimate nível 75. Solo, tamanho 100%, sem modificadores, conteúdo apropriado e otimizado para cada referência, não necessariamente mesmo mapa. Hunts adicionais separadas.

**ECO14** — **Aprovado.** Bits e DNA creditados à conta uma vez por inimigo abatido, sem multiplicação pelo número de Digimons da equipe; equipe ganha eficiência por abates. Não altera crédito integral de XP por Digimon.

**ECO15** — **Aprovado.** Meta de custo operacional de poções de 10–25% da receita bruta em farm apropriado, principalmente early game. Não é regra de cobrança, limite, imposto, nem obrigação. Equipes eficientes podem gastar menos, conteúdo difícil mais; custos tendem a ficar triviais em níveis altos. Sem indexação automática de preço por nível.

**ECO17** — **Aprovado.** Metas iniciais de obtenção de chips para uma evolução: Champion 30–60 min; Ultimate 2–4 h. Referências, não garantia; quantidades e metas de produtividade em 12.48; taxas por abate pendentes.

**ECO18** — **Aprovado.** DNA da espécie desejada: 150 unidades/h como referência central de aquisição inicial (100 em 40 min); faixa desejada 100–200/h, correspondente a 60–30 min, não garantia.

**ECO19** — **Aprovado.** DNA com drops frequentes e baixa variabilidade, evitando frustração antes da conversão de ovos. Probabilidade e quantidade por abate a calibrar com PvE.

**ECO20** — **Aprovado.** Chips genéricos: meta de 30/h no desafio Rookie e 45/h no desafio Champion (+50%).

**ECO21** — **Aprovado.** Evolução convencional para Champion: 20 chips, além do nível mínimo 20.

**ECO22** — **Aprovado.** Evolução convencional para Ultimate: 90 chips, além do nível mínimo 75. Requisitos particulares e Jogress permanecem separados.

**ECO23** — **Aprovado.** Proteção: média de uma a cada 2 h no desafio Rookie (0,5/h); uma a cada 1 h 30 min no desafio Champion (2/3 por hora). Substitui propostas anteriores de 30/60/48 min.

**ECO24** — **Aprovado.** Consumir uma proteção somente quando uma rolagem de quebra é efetivamente impedida; ovo preservado e aprimoramento atual −1 (piso zero). Sucesso/falha simples não consomem proteção. Energia gasta em toda tentativa, sem mudança de chances.

**ECO25** — **Aprovado.** Chips e proteções obtidos na mesma atividade de desafio evolutivo, sem necessidade de escolher um recurso em detrimento do outro.

**ECO26** — **Aprovado.** Desafios de dificuldade superior devem recompensar com produtividade superior de recursos; calibrar cada recurso separadamente. Não fixar multiplicador universal para demais drops.

**ECO27** — **Aprovado.** A conta inicia com 1.000 Bits.

**ECO28** — **Aprovado.** A conta inicia com 20 Small HP Potions.

**ECO29** — **Aprovado.** Demais poções, DNA de todas as espécies, energia de todas as famílias, chips evolutivos e proteções de ovos começam zerados.

**ECO30** — **Aprovado.** Bits e recursos econômicos são compartilhados pela conta, independentemente do Digimon ou Tamer equipado; não há saldos individuais desses recursos. A progressão individual de XP permanece inalterada.

**ECO31** — **Aprovado.** Sem limite de armazenamento definido pelo game design para Bits, DNA, energia de família, chips evolutivos, proteções de ovos e poções.

**ECO32** — **Aprovado.** referências iniciais de 300 abates creditáveis/h em farm convencional (12 s/abate equivalente) e 180/h em farm de desafio (20 s/abate equivalente), sujeitas à homologação.

**ECO33** — **Proposta.** Recompensas de Bits por nível inimigo: âncoras aprovadas 8–11 no N1 e 950–1.050 no N200, duas retas sem teto; equação e sorteio nas Fórmulas (ECO33). Ratificação matemática pendente; metas ECO13 não alteradas.

**ECO34** — **Aprovado.** Inimigo convencional de Farm concede DNA próprio: rolagem única 60% de 1, 30% de 2, 10% de 3; sem zero. Pesos das espécies e frequência efetiva pendentes.

**ECO35** — **Aprovado.** um chip por abate elegível com 15% no desafio Rookie (correção final do responsável, não 17%) e 25% no desafio Champion.

**ECO36** — **Aprovado.** uma proteção de ovo por abate elegível com 0,3% no desafio Rookie e 0,4% no Champion. Sorteios independentes dos chips; sem pity/garantia inicial.

**ECO37** — **Aprovado.** duplicar cura absoluta das quatro poções, manter Ultimate Potion 50% do HP máximo e preservar preços.

| Poção | Cura vigente | Preço Bits |
|---|---:|---:|
| Small HP Potion | 100 HP | 30 |
| Medium HP Potion | 300 HP | 75 |
| Large HP Potion | 800 HP | 180 |
| Superior HP Potion | 2.000 HP | 375 |
| Ultimate HP Potion | 50% HP máximo derivado | 600 |

Hunt deve ser acessível antes da evolução-alvo, conteúdo mais exigente e produtividade superior; sem aplicar multiplicador universal aos outros drops. Não confundir metas/h com garantias.

## 10. Inventário, coleção e incubação

**INV1** — **Aprovado.** Recursos acumuláveis organizados por categoria, sem limite de quantidade ou pilha (ECO30–31); estoque compartilhado por conta.

**INV2** — **Aprovado.** Inventário de ovos com capacidade de 100 ovos simultâneos, excluindo ovos em incubadoras.

**INV3** — **Aprovado.** Reciclagem de ovos em energia da família correspondente, por grade, inclusive seleção múltipla; tabela abaixo.

**INV4** — **Aprovado.** Retorno independente do aprimoramento; não devolver DNA, Bits ou energia investidos. Ex.: D +2 e D +0 retornam igualmente 10 energias.

**INV5** — **Aprovado.** Armazenamento de Digimon ilimitado, incluindo os equipados.

**INV6** — **Aprovado.** Duplicatas permitidas na coleção; cada Digimon tem identidade individual persistente.

**INV7** — **Aprovado.** Party de até três Digimon de formas atuais distintas. Mesma linhagem em formas diferentes é permitida; duas cópias da mesma forma são proibidas mesmo com tamanho/grade/nível distintos, salvo exceção explícita H24 (Dracomon até dois). Jogress distintas coexistem conforme J13.

**INV8** — **Aprovado.** Ovos e Digimon favoritos protegidos contra descarte acidental.

**INV9** — **Aprovado.** Presets de equipes no MVP (desenvolvimento em paralelo com UI).

**INV10** — **Aprovado.** Incubação por grade conforme tabela abaixo; substitui eclosão imediata.

**INV11** — **Aprovado.** Uma incubadora disponível inicialmente por conta; incubadoras adicionais e forma de aquisição a definir futuramente.

**INV12** — **Aprovado.** Incubação gratuita, em tempo real inclusive offline e independente da cota de farm; ovo em incubação deixa de ocupar o inventário. Não pode ser retirado, aprimorado ou reciclado. Eclosão automática disponibiliza Digimon na coleção, sem equipá-lo automaticamente.

**INV13** — **Aprovado.** Após evolução que gere formas duplicadas na formação, resolver por nível, tamanho, grade original, nessa ordem; empate total remove ambas. Sem aviso prévio; pop-up de motivo após remoção exige fechamento manual. A retirada afeta somente a formação, sem remover o Digimon da coleção nem alterar XP, tamanho, grade ou evolução. Preserve os slots dos demais e a independência entre formação e ordem de skills (C16). Não use ordem de aquisição, slot ou identidade como desempate adicional.

**INV14** — **Aprovado.** Preset guarda identidades individuais, formação, ordem de skills, Tamer e auto potion (tipo, limiar global e ativação); aplicação fora de combate.

**INV15** — **Aprovado.** ECO16 revisado: 30–60 min para obter o primeiro ovo (DNA e Bits), antes da incubação. Sem exceção de incubação para o primeiro ovo.

**INV16** — **Aprovado.** Liberação/eliminação de Digimon não implementada no MVP; ao tentar usar a função, apresentar notificação de funcionalidade ainda não implementada. Prever qualitativamente compensação futura pela eliminação, sem valor/material aprovado.

**INV17** — **Aprovado.** Inventário cheio impede conversão em ovo sem consumir DNA/Bits; recompensas de ovos ficam disponíveis para resgate posterior; farm e acumulação de recursos continuam.

| Grade | Energia retornada | Tempo de incubação (vigente) |
| --- | ---: | ---: |
| D | 10 | 30 min |
| C | 20 | 1 h 20 min |
| B | 30 | 3 h 30 min |
| A | 50 | 9 h |
| S | 100 | 24 h |

A escala de tempo foi inspirada em 30 × 48^(g/4) minutos, g=0..4; os valores arredondados acima são os efetivamente aprovados, não arredondar novamente em runtime. Não extrapolar para SS/SSS. Ovo pode entrar na incubadora em qualquer aprimoramento +0..+10, se houver incubadora livre. A transferência libera imediatamente uma vaga do inventário de ovos; com uma incubadora inicial, é possível manter 100 ovos na mochila e um incubando. Incubação continua mesmo após esgotar as seis horas de farm offline (PROG14). Após o prazo, entregar automaticamente um Rookie à coleção ilimitada, preservando a regra de sorteio de tamanho no intervalo do grade/aprimoramento e a permanência do tamanho; nível inicial 1 e tamanho com duas casas decimais (BAL1/BAL3); arredondamento a homologar. O grade original deve persistir no Digimon após eclosão e evolução. Não confundir grade com multiplicador de poder independente. Recompensas de ovo não devem ser perdidas nem marcadas como resgatadas se não houver vaga; detalhes de entrega +0 permanecem sujeitos a homologação. Favoritos não podem ser reciclados enquanto protegidos. Não há compensação de eliminação de Digimon no MVP.

Exemplos: Gabumon + Garurumon + WereGarurumon é permitido; Garurumon + Garurumon não. Evolução permanente não é bloqueada por colisão de forma. Após evoluir, comparar as duas identidades que agora compartilham a mesma forma atual: (1) remover a de menor nível; (2) se níveis iguais, remover a de menor tamanho; (3) se ambos iguais, remover a de menor grade original do ovo (D<C<B<A<S no MVP); (4) se todos iguais, retirar as duas. A retirada é somente da formação, nunca da coleção, sem perda de XP, tamanho, grade ou evolução. Não usar ordem de aquisição, slot ou identidade como desempate adicional. O pop-up posterior informa motivo da remoção por sobreposição e precisa ser fechado manualmente. Não há aviso prévio de conflito. Preservar slots dos demais integrantes e independência entre formação e ordem de habilidades (C16).

Presets referenciam o ID do indivíduo, não a espécie, e guardam as configurações listadas em INV14. Quantidade de presets e apresentação ficam com a vertical UI; validar disponibilidade dos indivíduos e formas no momento de aplicar preset, inclusive após evolução; comportamento de preset inválido ainda a homologar, não aplicar formação que viole INV7. Proibição de mudanças durante combate permanece. A restrição por forma é uma decisão de design a validar futuramente; não foi realizada análise de balanceamento nesta rodada por solicitação do responsável.

## 11. PvE — Farm, Hunt e bosses

**B1** — **Aprovado.** Bosses intermitentes usam combate avançado; energia inicial B6.

**B2** — **Aprovado.** Gatilho por tempo ativo de farm, não por abates; HUNT5/HUNT6.

**B3** — **Aprovado.** Derrota exclusivamente por desistência ou equipe toda desmaiada; sem timeout automático. Destino atualizado B7 para bosses, área inicial para derrotas comuns.

**B4** — **Aprovado.** Vitória de boss intermitente retorna automaticamente ao farm anterior.

**B5** — **Aprovado.** ID histórico desmaio: desmaiados indisponíveis em batalhas subsequentes até recuperação na área inicial ou recurso específico de ressurreição; não revivem automaticamente por vitória/poção comum. Existência/obtenção/custo do recurso pendentes. ID homônimo da rodada de Hunt: tamanho de bosses Hunt 100% (substitui 130%). Não confundir as duas decisões; ver B6/B7.

**B6** — **Aprovado.** energia inicial bilateral de 60/100 para bosses de Farm e Hunt. Farm comum continua exclusivamente básicos.

**B7** — **Aprovado.** derrota contra qualquer boss retorna ao mapa de origem, não ao hub. Recuperação integral, ressurreição, retomada automática, desistência e reinício do ciclo como pacote B7.1 aguardam ratificação explícita; não inferir aprovação. Derrotas em encontros comuns não foram alteradas.

**PVE18** — **Aprovado.** Mapa 2 montanhoso; Farm com Gotsumon, Hawkmon e Monodramon; boss com dois Dracomon (mesma forma Rookie, antecipando as linhagens azul e verde). Caminhos: Gotsumon→Golemon→Gogmamon; Hawkmon→Aquilamon→Garudamon; Monodramon→Strikedramon→Cyberdramon; Dracomon→Coredramon Azul→Wingdramon ou Coredramon Verde→Groundramon. Não há Jogress adicional aprovada.

**PVE19** — **Aprovado.** DNA e ovo únicos de Dracomon, escolha irreversível entre os caminhos no momento da evolução Champion. Boss concede 10 DNA totais garantidos e duas rolagens independentes de ovo de 5% (9,75% de ao menos um, 0,25% de dois), conforme HUNT2. Diferenciação visual dos dois Rookie é proposta de arte, não alteração de stats/afinidade.

**PVE20** — **Aprovado como referência de validação.** Inimigos comuns Rookie de nível 5 no Mapa 1 e nível 15 no Mapa 2 são referências para validação futura. O nível 25 dos inimigos comuns do Mapa 3 foi ratificado em PVE21. Para o boss do Mapa 3, ver PVE22.1.

**B7.1** — **Em aberto.** Recuperação integral, ressurreição, retomada automática/manual, desistência, reinício do ciclo após boss; B7 aprovado apenas destino. Não inferir aprovação do pacote.

**PVE1** — **Aprovado.** inimigos e jogadores compartilham a mesma definição por forma, orçamento, distribuição, atributos, nível, tamanho, afinidade, intervalos, energia, habilidades e fórmulas. Não criar multiplicador oculto exclusivo de inimigos. Parâmetros do encontro (nível, tamanho, quantidade, passivas aplicáveis e configuração explícita) podem variar. Farm convencional permanece só com básicos e sem barra; Hunts/bosses usam combate avançado; offline mantém exclusão de bosses.

**PVE2** — **Aprovado.** composição, formação e ordem de skills sorteadas independentemente por padrão; conteúdo explicitamente desenhado pode sobrescrever a geração. A formação e a ordem de skills permanecem independentes, conforme C16.

**PVE3/PVE4** — **Aprovado.** Três espécies Rookie em cada um dos três mapas convencionais. M1 floresta: Tentomon Vaccine, Palmon Data, Betamon Virus; M2 PVE18; M3 PVE21. Nove espécies comuns; limite não imposto aos bosses/Hunts.

**PVE5** — **Aprovado.** encontros convencionais sem formas repetidas, exceto exceções explicitamente desenhadas. Para as três espécies, há 7 subconjuntos não vazios, 15 formações consecutivas distintas e 51 configurações com ordens de skills independentes. Pesos das espécies dentro de cada tamanho de encontro ainda a definir/homologar.

**PVE6/PVE14** — **Aprovado.** antes da primeira eclosão da conta, probabilidades do farm Mapa 1 de 1/2/3 inimigos = 80%/20%/0%; após a primeira eclosão, marco permanente, 35%/50%/15%. Médias de 1,2 e 1,8 inimigo por encontro. Não exigir equipar o Digimon para alterar a distribuição. Não extrapolar a outros mapas sem aprovação.

**PVE7/PVE12/PVE13/PVE13.1/PVE13.2** — **Aprovado.** Boss M1 Goblimon posição 1, Impmon posição 2, ambos Rookie nível 5 tamanho 100%; skill Impmon→Goblimon; energia 60/100 bilateral. Não programar derrota obrigatória; drops HUNT2–4, frequência HUNT5.

**PVE8–PVE11** — **Aprovado (direção).** Linhas do Mapa 1 conforme fichas finais D52–D67; direção qualitativa de supressão coletiva/ignorar escudo substituída pelas fichas individuais (D57/D64). Betamon transição para maior dependência de SKI; Impmon backline por marca em Mephistomon; Goblimon ATK↓, Ogremon dano/ATK↓, Etemon coletivo/Provocar. Não reintroduzir candidatos superados.

**PVE21** — **Aprovado.** gelo/neve; farm convencional de Gomamon (Vaccine), Gaomon (Data) e Gabumon (Black) (Virus), todos Rookie Nv.25. Público-alvo: equipes Champion; acesso antecipado com Rookie permitido, assumindo risco, sem novo bloqueio artificial.

**PVE22** — **Aprovado.** Boss M3 Icemon Data + Garurumon convencional Vaccine, Champion nível 25. PVE22.1/22.2 e B6. IceDevimon reservado para futuro via Impmon/DemiDevimon, sem receita aprovada.

**PVE22.1** — **Aprovado.** Ambos nível 25, tamanho 120%; Icemon posição 1, Garurumon posição 2.

**PVE22.2** — **Aprovado.** Ordem de skills Fox Fire (Garurumon) → Glacial Strike (Icemon), energia inicial bilateral 60/100 (B6).

**PVE23** — **Aprovado (direção); valor em aberto.** bosses evoluídos de Farm entregam os mesmos tipos de recompensa dos demais bosses, DNA e ovos vinculados ao Rookie de origem (Icemon→Gotsumon; Garurumon→Gabumon), com pequeno aumento de drop rate. Não dropam ovos que eclodam diretamente como Champion. HUNT2–HUNT4 preservados como referência de tipos de recompensa, rolagens independentes, grade universal, multiplicadores e ausência de chips/proteções. O percentual elevado exato ainda não foi ratificado (6% foi apenas sugestão); a quantidade de DNA e demais detalhes de implementação não foram alterados nesta revisão.

**TERM1** — **Aprovado.** Farm = mapas convencionais de XP, Bits e DNA; Hunt = mapas especializados em recursos evolutivos (chips e proteção de ovos). Ambos podem ter bosses. Referências históricas a Hunt como sinônimo de boss convencional passam a significar boss de Farm conforme o contexto; não renomear a atividade especializada nem alterar regras de combate por essa razão.

**HUNT1** — **Aprovado.** Espécies de boss de Farm têm aquisição inicialmente vinculada aos bosses no MVP; outras fontes de DNA podem surgir futuramente. Não impor exclusividade permanente.

**HUNT2** — **Aprovado.** Na vitória, cada integrante de boss de Farm concede 5 DNA próprios garantidos e rola independentemente 5% para um ovo da própria espécie. Possível drop de dois ovos na mesma vitória de boss duplo. Ovo direto com distribuição universal D/C/B/A/S = 49/30/15/5/1%, aprimoramento +0, sem custo de conversão nem consumo de DNA; regras usuais de inventário, aprimoramento e incubação. Nenhum pity aprovado. 20 vitórias concedem 100 DNA por espécie, suficientes para converter um ovo mediante custo vigente de 1.000 Bits; não é garantia de ovo direto. Tratamento de drop direto com bolsa cheia ainda pendente.

**HUNT3** — **Aprovado.** Na vitória de boss de Farm, cada integrante concede 5× os Bits convencionais correspondentes ao próprio nível e 3× sua XP base; regras de crédito universais preservadas. Valores de Bits dependem da ratificação de ECO33. XP base por inimigo ainda não calibrada.

**HUNT4** — **Aprovado.** Bosses de Farm não concedem chips nem proteção de ovos; esses recursos permanecem associados às Hunts. Drops específicos de bosses de Hunt continuam em aberto. Não aplicar por analogia as recompensas de boss de Farm aos bosses de Hunt.

**HUNT5** — **Aprovado.** Aprovado para bosses de Farm: a cada 10 minutos completos de farm ativo online, rolagem independente de 66%; sem aparecimento garantido/pity. Em falha, iniciar novo ciclo; em sucesso, novo ciclo após o encontro. Não contar tempo durante combate de boss, offline ou fora de atividade elegível. Tutorial introdutório continua exceção. Frequência de boss de Hunt não ratificada separadamente.

**HUNT6** — **Aprovado.** Cada mapa tem relógio próprio, não transferível; Farm e Hunt nunca compartilham progresso. Ao sair temporariamente de mapa/atividade, pausa o relógio daquele mapa. Offline por mais de 1 minuto (tolerância a desconexão breve) ou permanência fora de qualquer zona de combate Farm/Hunt por mais de 10 minutos, mesmo online, zera o progresso do relógio. Não acumular progresso ou aparições fora de atividade. Não somar 9 minutos em Farm com 1 minuto em Hunt, nem transferir uma rolagem entre mapas.

**Operação a homologar:** interpretar o reset por ausência global acima como zerar todos os relógios da conta, proposta técnica coerente com o limite de ausência; escopo exato ainda não ratificado expressamente. Usar tempo de servidor, preservar relógios durante desconexões de até 60 s sem avançar offline, não executar rolagens acumuladas; limites estritos >60 s e >600 s conforme texto do responsável. Se o jogador muda diretamente de mapa elegível, não se transfere progresso; cada relógio fica separado. Tratamento de troca no exato instante da rolagem, desconexão durante boss, bolsa de ovos cheia e persistência transacional ainda pendentes. O boss de Farm não é atividade offline.

Bosses de Hunt: Rookie = Greymon + Garurumon, Champion nível 20; Champion = dois Ultimate convencionais, nível 75, espécies em aberto; ambos tamanho 100% (B5 da rodada Hunt), energia inicial bilateral 60 (B6). Formação/ordem, frequência, recompensas e acesso pendentes. Não aplicar drops HUNT2–HUNT5 automaticamente.

## 12. Pendências, conflitos e homologação

Todos os itens da tabela abaixo permanecem **em aberto** ou são trabalho técnico de homologação; nenhuma alteração de estado nesta revisão. Origem: GDD 0.51 §12.60. As pendências são as da 0.51, sem incorporar decisões posteriores a ela.

| Frente | Decisões em aberto antes do MVP | Dependência/entrega |
|---|---|---|
| A. Farm e bosses | Nível/tamanho e formação/ordem do boss Dracomon do Mapa 2; tamanhos dos inimigos comuns por mapa; pesos das espécies, quantidade de inimigos M2/M3, distribuição de tamanhos e acesso/desbloqueio de áreas; PVE23 valor do aumento de drop de ovo/DNA (confirmar qual taxa varia, demais recompensas mantidas); B7.1 recuperação, ressurreição, retomada, desistência e reset; HUNT6 alcance global do reset, fronteiras do relógio e desconexão; HP/efeitos/poções nas transições; bolsa cheia em drop direto | Mapa 1 já tem pesos por tamanho de encontro antes/depois da primeira eclosão, boss Nv5/100%; M3 boss Nv25/120% aprovado. Não repetir decisões de elenco. |
| B. Hunt | Espécies dos encontros convencionais, estágios/níveis/tamanhos, composição/ordens e pesos, duas faixas de dificuldade, acesso antes da evolução-alvo; formação e ordem do boss Greymon+Garurumon Nv20/100%; dupla Ultimate Nv75/100% e suas ordens; frequência/relógios de bosses de Hunt e recompensas completas por encontro e boss (XP, Bits, chips, proteção, eventual DNA/ovo somente se aprovado), vitória e derrota; validar acessibilidade e produtividade | ECO35/36 já fixam chances comuns de chip/proteção (15/25%, 0,3/0,4%); não copiar HUNT2–5 automaticamente. |
| C. Economia e XP | ECO33 ratificar ou revisar retas de Bits e sorteio inteiro; XP base por abate (nível/estágio/conteúdo), multiplicadores e crédito em derrota parcial/total se pertinente, XP inicial conta/Tamers/starter, excedentes/precisão; catálogo DNA→famílias de energia, escolha da família quando aplicável; calibrar XP/h, Bits/h, DNA/h, chips/h, proteção/h, poções e tempos de evolução com TTK real, variação e risco de aprimoramento; revisar metas incompatíveis e oportunidades de abuso de farm fácil | Curva XP, XP integral BAL2, custos de ovo/chips, chances comuns e poções aprovados; não reajustar por presunção. |
| D. Aquisição, evolução e inventário | Formalizar receita Silphymon (Aquilamon+Gatomon, requisitos/custo específicos), ramificação Gotsumon→Icemon e eventual fluxo de escolha de caminho; precisão/arredondamento de tamanho e XP médio de Jogress, HP pós-evolução/fusão/eclosão, favoritos em fusão, bolsa cheia em drops/conversões/resgates; entrega ovo +0 de Tamer; presets (quantidade, inválidos e UI), limites de slots/desbloqueios se aplicável; auto potion (limiar padrão/faixa/precisão, ordem com estoque insuficiente, arredondamento de cura, compra/estoque/intervalo entre lutas) | INV/BAL/J conceitualmente aprovados; atomicidade/idempotência de consumo, proteção, fusão, incubação, reciclagem, resgate e presets a testar. |
| E. Jornada e offline | Disponibilidade dos oito Tamers no perfil MVP/teste (todos ou só escolhido); tutorial (escolha, orientação de formação/skills, primeiro boss sem derrota roteirizada, ovo/energia/incubação, Hunt/evolução), notificações, escopo de conquistas; horário/fuso reset diário offline, redução de recompensas fracionárias/itens discretos, saldo residual, transição de dia/desconexão durante boss, relatório e método de simulação persistente | PROG11–20: 6h/dia, 50% recompensas comuns, poções integrais, sem bosses; sem farm automático após derrota offline. PROG8 direção ideal, sem impor todos os passos. |
| F. Homologação de combate e simulador | Atualizar simulador e roster completo 64; resolver prioridade de eventos simultâneos (básicos bilaterais, skills/DoT/Bleed/expiração/mortes), interrupção/slot e fim de luta, KO mútuo e recompensas, energia (excesso, frações, hit inválido), snapshot/dinâmica de SKI e modificadores após morte, reaplicações H10/11/12 e efeito latente, combinação de resistências H27/H32/Henry, Cleanse/Imunidade H34/H36, H35 reserva, D93.1/haste/Slow, HP disponível/Fragmentação, alvos/empates/retarget; validar regressão de todas fichas e regras | Regressões parciais relatadas não substituem testes reprodutíveis. Limite computacional não é derrota nem tempo limite do jogo. |
| G. Balanceamento integrado | Simular equipes mistas, duplas/trios, tamanhos/níveis variados, oito Tamers, duas Jogress coexistindo, cura/escudos/mitigação e possíveis impasses sem timeout, Bleed x frequência/Slow, D85/GB-C1/D92 situacionais, D93 renovação, farm repetido/poções/downtime/offline, recursos por hora e caudas de distribuição; reavaliar somente com evidência | Gates de QA: jornada viável da criação até Ultimate, ausência de deadlock/exploit crítico e integridade das recompensas. |
| H. Produção paralela e lançamento | UI/UX (formação, ordem, inventário, presets, poções, tutorial, indicadores, escala visual, acessibilidade e relatório offline), câmera/layout, auditoria real de sprites/animações/nomes, implementação cliente/servidor, testes de carga, integridade de RNG e persistência, telemetria e métricas, critérios de aceite e teste fechado; verificar escopo plataformas/PvP/multiplayer e licença antes de expansão comercial | Status de arte, código de produção e QA não confirmado nesta documentação. Não presumir entrega/cronograma. |

**Proposta** — A (fechar PvE Farm e regras transversais B7.1/HUNT6) → B (Hunt completa) → C (XP/Bits e economia) → D/E (aquisição, jornada e offline) → G (balanceamento integrado) → H (aceite/lançamento). F inicia em paralelo antes de novas simulações que dependam de regras inéditas; UI/arte/produção também paralelas, sem aguardar o encerramento econômico. A homologação é contínua e não apenas a etapa final. Não aprovar backlog por inferência.

**SIM1** — **Aprovado (direção técnica).** Versionar e preservar simulador, roster, exportação de fichas e testes reprodutíveis. Em aberto: atualizar para 64 formas antes da validação integrada. Último arquivo reproduzível arquivado 0.49; não certificar testes históricos sem código/log. Limite computacional é censura, não derrota.

**Conflitos/pendências de origem para decisão (seções da revisão 0.51):** B5 (GDD 12.32 e 12.56) é ID homônimo, preservar ambas regras; B7.1 (12.56/12.60) não ratificado; H34/GB-R (12.59–12.60) elegibilidade específica, remoção latente ainda a validar; ECO33 (12.54/12.60) proposta e metas antigas não equivalentes; PVE23 (12.59–12.60) aumento sem valor; D86–D89 (12.60) numeração não consolidada, manter exclusivamente IK1/GG1/GB-C1/IC1 como IDs de fichas. D74: valor de 12.56 substituído explicitamente em 12.57 e reafirmado em 12.59; 20%/40% vigente. Não aprovar por inferência.

**Fora do MVP ou escopo não confirmado:** Mega/estágios superiores, IceDevimon/DemiDevimon e outras linhas, SS/SSS, Jogress adicionais, Alpha e outros sistemas herdados não ratificados, recompensas de coleções temáticas, aquisição de Tamers, incubadoras extras, descarte de Digimon, comércio/marketplace/RMT, Cash Shop/moeda premium e benefício pago de offline, PvP/multiplayer de produção e plataformas além do foco móvel. Sem obrigações diárias ou sequência de login. Não incluir como bloqueio do MVP sem mudança explícita de escopo. Situação da licença/ativos/plataformas a confirmar com a equipe, sem presunção de aprovação legal.

**Proposta — direções Mega pós-MVP:** MetalGarurumon continua redução de DEF; CresGarurumon possível amplificação ofensiva coletiva; MetalGarurumon (Black) poderá ampliar utilidade de Cleanse. Não fixar outras ramificações nem fichas Mega.

## 13. Inventário de IDs e estados

**Aprovado — GDD (298 entradas):** D1, D2, D3, D5, D6, PROG10, Digi-C1, Digi-C2, Digi-C3, Digi-C4, Digi-C5, Digi-C6, Digi-C7, Digi-C9, Digi-C10.1, Digi-C10.2, Digi-C11, Digi-C12, Digi-A1, Digi-A2, Digi-A3, D13, C13, C14, C15, C16, Digi-H2, Digi-H3, Digi-H4, Digi-H5, Digi-H6, Digi-H10, Digi-H11, Digi-H12, H14, H15, H16, H17, H18, H19, H20, H21, H22, H23, H24, H25, H26, H27, H28, H29, H30, H31, H32, H33, H35, H36, Digi-E4, Digi-E5, D11/D12, D15, D21, D22, D30–D32, D9, D10, D16, D17, D18, D19, D20, D25, D27, D29, D37, D40, D41, D42, D43, D52, D53, D54, D55.1–D55.3, D56, AL02, D68, D69, D70, D71, D83, D84, D85, D44, D45, D46, D47, D57, D58, D59, D60, D61, D62, D72, D73, D74, D75, D76, AZ1, VD3, IK1, GG1, GB-C1, IC1, D48, D50, D51, D63, D64, D65, D66, D67, D77, D78, D79, D80, D81, D82, D90, D91, D92, D93, D93.1, T1, T2, T3, T5, T6, T7, T8, T9, T11, T12, T13, T14, T15, T20, T23, T24, T25, T26, T27, T28, Digi-E1, Digi-E2, E8, E9, E10, E11, Digi-Q1, Digi-Q2, Digi-Q3, Digi-Q4, Digi-Q5, Digi-Q6, Digi-Q7, Digi-Q8, Digi-Q9, Digi-Q10, Digi-Q12, Digi-Q13, Digi-Q14, Digi-Q15, AQ-O1, AQ-O2, AQ-O3, AQ-O4, AQ-O5, AQ-O6, AQ-O7, BAL1, BAL2, BAL3, BAL4, J1, J2, J3, J4, J5, J6, J7, J8, J9, J10, J11, J12, J13, XP1, XP3, XP4, XP8, XP9, XP10, XP7, PROG1, PROG2, PROG3, PROG4, PROG5, PROG6, PROG7, PROG9, PROG11, PROG12, PROG13, PROG14, PROG15, PROG16, PROG17, PROG18, PROG19, PROG20, ECO1, ECO2, ECO3, ECO4, ECO5, ECO6, ECO7, ECO8, ECO9, ECO10, ECO11, ECO12, ECO13 / ECO13.1, ECO14, ECO15, ECO17, ECO18, ECO19, ECO20, ECO21, ECO22, ECO23, ECO24, ECO25, ECO26, ECO27, ECO28, ECO29, ECO30, ECO31, ECO32, ECO34, ECO35, ECO36, ECO37, INV1, INV2, INV3, INV4, INV5, INV6, INV7, INV8, INV9, INV10, INV11, INV12, INV13, INV14, INV15, INV16, INV17, B1, B2, B3, B4, B5, B6, B7, PVE18, PVE19, PVE1, PVE2, PVE3/PVE4, PVE5, PVE6/PVE14, PVE7/PVE12/PVE13/PVE13.1/PVE13.2, PVE21, PVE22, PVE22.1, PVE22.2, TERM1, HUNT1, HUNT2, HUNT3, HUNT4, HUNT5, HUNT6.

**Aprovado — Fórmulas (22 entradas):** Digi-P1, Digi-P2, Digi-P3, Digi-O1, Digi-O2, Digi-O3, Digi-E3, Digi-E6, VIT1, Digi-M1, Digi-M2, Digi-AF1, Digi-AF2, Digi-AF3, Digi-AF4, Digi-AF5, Digi-AF6, Digi-AF7, Digi-AF8, Digi-H7, H13, Digi-H9.

**Aprovado (corrigido 0.22) — Fórmulas (1 entradas):** AF9.

**Aprovado (direção técnica) — GDD (1 entradas):** SIM1.

**Aprovado (direção) — GDD (1 entradas):** PVE8–PVE11.

**Aprovado (referência de validação) — GDD (1 entrada):** PVE20.

**Aprovado (direção); valor em aberto — GDD (1 entradas):** PVE23.

**Aprovado (escopo específico) — GDD (2 entradas):** H34, GB-R.

**Aprovado (meta) — Fórmulas (1 entradas):** Digi-M3.

**Aprovado (revisável) — GDD (1 entradas):** SIN3.

**Em aberto — GDD (4 entradas):** D4, D86–D89, E7, B7.1.

**Proposta — GDD (2 entradas):** XP5, ECO33.

**Proposta (direção ideal) — GDD (1 entradas):** PROG8.

**Substituído — GDD (24 entradas):** D7, T4, T22, Digi-C8, Digi-H1, D8, D14, D23, D24, D26, D28, D33–D36, D38, D39, D49, T10, T16, T17, T18, T19, T21, Digi-Q11, XP2, ECO16.

**Substituído — Fórmulas (1 entradas):** Digi-H8.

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
