# Glossário

Digimon Masters Idle: idle de navegador no mundo de Digimon. O jogador monta uma equipe de até três
Digimon que farma sozinha nos mapas, junta Data para trocar por ovos e faz os Digimon evoluírem e se
fundirem. Os termos estão em português, como aparecem na interface; o nome entre crases é o usado no
código.

## Jogador

**Conta** (`Account`):
O registro de uma pessoa no jogo: apelido, Tamers, coleção, ovos, itens e progresso. Existe
independente de como a pessoa entra.
_Evite_: usuário, perfil, login

**Forma de entrar** (`Identity`):
Um jeito de autenticar numa conta: Discord ou Google. Uma conta pode ter várias.
_Evite_: login, provedor, método de login

**Lista de convidados** (`allowlist`):
Os IDs do Discord que podem criar conta no Alfa.
_Evite_: whitelist, convite

**Apelido** (`nickname`):
O nome público da conta, único e fixo.
_Evite_: nick, username, nome do Tamer

## Tamers

**Tamer** (`Tamer`):
Um personagem do anime que acompanha a equipe e dá uma passiva. Não luta. Pertence à conta, com nível
próprio.
_Evite_: domador, jogador (é a pessoa), treinador, capitão

**Tamer ativo** (`activeTamer`):
O único Tamer que vale para a equipe: só ele dá a passiva e ganha experiência.
_Evite_: Tamer equipado, Tamer principal

**Passiva** (`passive`):
O efeito único e fixo de um Tamer, que não cresce com o nível dele.
_Evite_: bônus, perk, habilidade

**Grupo inicial** (`StarterGroup`):
Um ou dois Digimon com os seus Tamers associados, entre os quais uma conta nova escolhe.
_Evite_: starter, kit inicial

**Marco** (`milestone`):
Uma recompensa única que um Tamer libera ao chegar a um nível.
_Evite_: conquista, achievement

## Digimon

**Espécie** (`Species`):
Um Digimon como o jogo o define, como Agumon ou Greymon: estágio, afinidade, ficha e evoluções. É o
molde, não algo que alguém possui.
_Evite_: forma (o game design usa com o mesmo sentido), raça, tipo

**Ficha** (`sheet`):
A parte da espécie que o combate usa: distribuição dos atributos, intervalo do básico, energia por
básico e skill.
_Evite_: stats, card

**Digimon** (`Digimon`):
Uma cópia de uma espécie que pertence a uma conta, com nível, experiência e tamanho próprios.
_Evite_: unidade, monstro, pet, parceiro (é o par canônico de um Tamer)

**Linha** (`Line`):
A família de evolução que começa num Rookie e leva o nome dele. Ovos e Data são de uma linha.
_Evite_: árvore, família, cadeia

**Estágio** (`Stage`):
Rookie, Champion ou Ultimate.
_Evite_: nível (é outro), forma, tier

**Coleção** (`Collection`):
Todos os Digimon de uma conta.
_Evite_: inventário, box, roster

**Equipe** (`Team`):
Até três Digimon, em slots, que lutam e ganham experiência.
_Evite_: formação, party, time

**Slot** (`slot`):
Uma das três posições da equipe. O slot 1 é a linha de frente.
_Evite_: posição, vaga

## Atributos

**Atributo** (`Stat`):
HP, ATK, SKI ou DEF (no código, `hp`, `atk`, `ski` e `def`).
_Evite_: característica, status, e nunca para Vaccine, Data ou Virus (isso é afinidade)

**SKI**:
A potência das skills, o atributo que escala todos os efeitos delas.
_Evite_: SKP, spAtk, magia

**Afinidade** (`Affinity`):
Vaccine, Data, Virus ou Free. Muda só o dano entre um atacante e um alvo.
_Evite_: atributo (é o nome na franquia e nos dados), tipo, elemento

**Valor natural** (`natural`):
O atributo que vem só do Digimon: orçamento, nível, estágio e tamanho.
_Evite_: base, puro

**Valor efetivo** (`effective`):
O atributo depois da passiva do Tamer e dos efeitos de combate.
_Evite_: final, total, modificado

**Orçamento** (`Budget`):
O total de pontos de atributo de um Digimon, repartido pela distribuição da ficha.
_Evite_: pool, total de stats

**Tamanho** (`size`):
De 80 a 180, sorteado na chocagem e fixo depois. Multiplica os quatro atributos e a escala do sprite.
_Evite_: qualidade, porcentagem, IV

**Qualidade**:
O sistema formado por grade, aprimoramento e tamanho. Não é um valor guardado.
_Evite_: usar como sinônimo de grade ou de tamanho

## Ovos

**Ovo** (`Egg`):
O que choca um Rookie. Tem linha, grade e aprimoramento.
_Evite_: digiovo, digitama

**Grade** (`grade`):
A letra de um ovo, de D a SSS, que define a faixa de tamanho. Fixa e visível.
_Evite_: raridade, qualidade, tier, classe

**Faixa** (`sizeRange`):
Os tamanhos que um ovo ainda pode dar: do limite inferior atual ao teto da grade.
_Evite_: intervalo, range

**Aprimoramento** (`upgrade`):
O nível de um ovo, de +0 a +10, que eleva o limite inferior da faixa. Também a tentativa de subir esse
nível.
_Evite_: refino, melhoria, nível (é do Digimon)

**Destruição** (`destroyed`):
O resultado de aprimoramento que perde o ovo.
_Evite_: quebra

**Proteção** (`protection`):
O item que troca uma destruição por uma descida de um nível de aprimoramento.
_Evite_: seguro, amuleto

**Item de aprimoramento** (`upgradeItem`):
O item gasto em cada tentativa de aprimoramento. Serve só para ovos da sua linha.
_Evite_: material, pedra

**Data** (`lineData`):
Pontos de uma linha, ganhos ao vencer Digimon dela. Presos à conta.
_Evite_: dados (são os JSON de referência), energia de ovo, pontos

**Troca de Data** (`exchange`):
Gastar Data de uma linha por um ovo ou um item de aprimoramento dela.
_Evite_: compra (é com bits), resgate, troca sozinha (parece troca entre jogadores)

**Incubadora** (`Incubator`):
O lugar onde um ovo choca. Uma conta começa com uma.
_Evite_: chocadeira, ninho

**Chocagem** (`hatching`):
O tempo de um ovo na incubadora. Termina com o sorteio do tamanho e o nascimento do Digimon.
_Evite_: incubação, eclosão

## Evolução e fusão

**Evolução** (`evolve`):
A troca permanente da espécie de um Digimon pela seguinte da linha, mantendo nível e tamanho.
_Evite_: digievolução, digivolve, upgrade

**Chip** (`chip`):
O item exigido e gasto numa evolução.
_Evite_: evoluter, cartão

**Fusão** (`fuse`):
Dois Digimon Champion de uma receita viram um Ultimate.
_Evite_: jogress, DNA, DigiXros (a de três ou mais Digimon)

**Receita** (`FusionRecipe`):
Os dois Champions de uma fusão e o Ultimate que ela dá.
_Evite_: fórmula, combinação

## Mundo e combate

**Área** (`Area`):
Um conjunto de mapas com um Hub, como a Ilha File.
_Evite_: região (nos dados, é um conjunto de áreas), zona

**Hub** (`hub`):
O lugar sem combate de uma área, onde a equipe se cura e o jogador compra poções.
_Evite_: cidade, base, área inicial

**Mapa** (`Map`):
Um lugar de farm de uma área, com os seus inimigos e, nos três primeiros, um chefe.
_Evite_: fase, zona, bioma (é o cenário)

**Farm** (`Farm`):
A equipe lutando sem parar num mapa, com o jogador presente ou não.
_Evite_: expedição, caça, hunt, grind

**Batalha** (`Battle`):
Um confronto da equipe contra os inimigos, do início até um lado cair.
_Evite_: luta, combate (é o sistema), round

**Chefe** (`Boss`):
O Champion de um mapa, que aparece no meio do farm numa batalha com skills.
_Evite_: boss, chefão

**Acerto** (`Settlement`):
O cálculo, feito pelo servidor, de tudo o que o farm rendeu desde o último acerto.
_Evite_: coleta, claim, sincronização, tick

**Limite offline** (`offlineCap`):
O máximo de tempo de farm que um acerto conta.
_Evite_: teto AFK, limite de idle

**Registro de batalha** (`BattleLog`):
A sequência de acontecimentos de uma batalha no tempo.
_Evite_: replay, histórico, log de combate

**Encenação**:
A batalha desenhada na tela a partir do registro de batalha. Não decide nada.
_Evite_: simulação (essa é a do servidor), animação de combate

**Ataque básico** (`basicAttack`):
A ação automática que cada Digimon repete no intervalo da sua ficha.
_Evite_: auto-ataque, golpe normal

**Skill** (`Skill`):
A ação especial de uma espécie: um efeito no Rookie, um ou mais a partir de Champion. Só nas
batalhas de chefe; o farm comum usa só básicos.
_Evite_: habilidade, golpe, técnica

**Efeito** (`Effect`):
O que uma skill faz, numa de sete categorias: dano, cura, escudo, buff, debuff, controle ou DoT.
_Evite_: status, condição

**Seletor** (`target`):
Quem um efeito atinge: o primeiro inimigo vivo, todos, a prioridade de campo, o menor EHP, o inimigo
em cast, ou, entre aliados, o primeiro, todos, o executor e o de menor % de HP.
_Evite_: mira, foco

**EHP** (`effectiveHp`):
O dano bruto que um executor precisa para derrubar um alvo: HP e escudo restantes, divididos pelo que
DEF, afinidade e modificadores deixam passar.
_Evite_: vida efetiva, HP real

**ELN** (`eln`, `Scaled`):
Como o SKI escala um efeito limitado (duração ou intensidade de buff, debuff, controle e DoT): o
valor de referência no SKI de referência (K0) da forma, linear até 1,8 vez a referência e com teto
suave abaixo do dobro. Dano, cura e escudo não usam ELN: são lineares no SKI.
_Evite_: curva, hipérbole

**Barra de energia** (`energy`):
A barra da equipe que enche com os básicos e, cheia, dispara a sequência de skills.
_Evite_: mana, fúria, gauge

**Sequência de skills** (`skillSequence`):
As skills da equipe, uma depois da outra, na ordem de skills, quando a barra enche.
_Evite_: combo, rotação

**Ordem de skills** (`skillOrder`):
A ordem em que as skills da equipe saem, outra permutação dos mesmos Digimon, independente dos slots.
_Evite_: ordem de ataque, prioridade

**Poção** (`potion`):
O item que cura um Digimon entre as batalhas do farm.
_Evite_: cura, recover

**Bits** (`bits`):
A moeda do jogo.
_Evite_: ouro, gold, moeda

**Drop** (`Drop`):
Um item que cai numa vitória do mapa de recursos: chip ou proteção.
_Evite_: loot, recompensa

## Alfa 2

**Mercado** (`Market`):
O único lugar onde jogadores trocam coisas entre si, sempre por bits.
_Evite_: leilão, loja (a do Hub vende do jogo), troca direta

**Anúncio** (`Listing`):
Uma oferta no mercado, com preço e prazo.
_Evite_: postagem, item à venda

**Guilda** (`Guild`):
Um grupo de contas com nome, líder e chat.
_Evite_: clã, time

## Game design

**Aprovado** (`approved`):
Um valor ou regra que o game design aprovou.
_Evite_: confirmado, final

**Candidato** (`candidate`):
Um valor proposto pelo game design e ainda não aprovado, usado como está.
_Evite_: sugerido, beta

**Provisório** (`provisional`):
Um valor colocado pelo desenvolvimento enquanto o game design não decide. Sempre marcado assim no
código e listado nas Lacunas do `docs/SPEC.md`.
_Evite_: placeholder (é para arte), temporário, mock
