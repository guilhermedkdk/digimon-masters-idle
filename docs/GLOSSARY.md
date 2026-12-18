# Glossário

Digimon Masters Idle: idle de navegador no mundo de Digimon. O jogador monta uma equipe de até três
Digimon que farma sozinha nos mapas, junta DNA e bits para converter em ovos e faz os Digimon evoluírem
e se fundirem. Os termos estão em português, como aparecem na interface; o nome entre crases é o usado no
código.

## Jogador

**Conta** (`Account`):
O registro de uma pessoa no jogo: apelido, nível, Tamers, coleção, ovos, recursos e progresso. Existe
independente de como a pessoa entra.
_Evite_: usuário, perfil, login

**Nível da conta** (`account.level`):
A progressão própria da conta, que cresce com a experiência de todos os Digimon que lutam.
_Evite_: nível do jogador, rank

**Forma de entrar** (`Identity`):
Um jeito de autenticar numa conta: Discord ou Google. Uma conta pode ter várias.
_Evite_: login, provedor, método de login

**Lista de convidados** (`allowlist`):
Os IDs do Discord que podem criar conta no Alfa.
_Evite_: whitelist, convite

**Apelido** (`nickname`):
O nome público da conta, único e fixo.
_Evite_: nick, username, nome do Tamer

**Retrato** (`portrait`):
A imagem que representa a conta, escolhida entre os Tamers e os Digimon que ela tem. Sem escolha, é
o Tamer ativo.
_Evite_: foto de perfil, avatar, ícone

## Tamers

**Tamer** (`Tamer`):
Um personagem do anime que acompanha a equipe e dá uma passiva. Não luta: em campo, o ativo fica
atrás da equipe, só como encenação. Pertence à conta, com nível próprio.
_Evite_: domador, jogador (é a pessoa), treinador, capitão

**Tamer ativo** (`activeTamer`):
O único Tamer que vale para a equipe: só ele dá a passiva e ganha experiência.
_Evite_: Tamer equipado, Tamer principal

**Passiva** (`passive`):
O efeito único e fixo de um Tamer, que não cresce com o nível dele. A de uma forma de Digimon é a
passiva da forma.
_Evite_: bônus, perk, habilidade

**Grupo inicial** (`StarterGroup`):
Um ou dois Digimon com os seus Tamers associados, entre os quais uma conta nova escolhe.
_Evite_: starter, kit inicial

**Parceiro** (`partner`):
O Rookie canônico de um Tamer, como o Agumon do Tai.
_Evite_: digimon do Tamer, companheiro

**Marco** (`Milestone`):
Uma recompensa única que a conta ou um Tamer libera ao chegar a um nível, resgatada à mão.
_Evite_: conquista, achievement, prêmio

**Trilha** (`track`):
A sequência de marcos da conta, ou a de um Tamer.
_Evite_: passe, battle pass, caminho

## Digimon

**Espécie** (`Species`):
Um Digimon como o jogo o define, como Agumon ou Greymon: estágio, afinidade, ficha e evoluções. É o
molde, não algo que alguém possui.
_Evite_: forma (o game design usa com o mesmo sentido), raça, tipo

**Ficha** (`sheet`):
A parte da espécie que o combate usa: distribuição dos atributos, intervalo do básico, energia por
básico, skill e passiva da forma.
_Evite_: stats, card

**Passiva da forma** (`trait`):
O efeito sempre ativo de uma espécie, num campo próprio, separado da skill: vale no farm e contra
chefe, e também no inimigo da mesma forma. Por ora só os oito Rookie iniciais têm. O GDD chama de
passiva.
_Evite_: talento, traço, habilidade passiva, passiva do Tamer

**Digimon** (`Digimon`):
Uma cópia de uma espécie que pertence a uma conta, com nível, experiência e tamanho próprios.
_Evite_: unidade, monstro, pet, parceiro (é o par canônico de um Tamer)

**Reserva de XP** (`reserve`):
A experiência que um Digimon ganha depois do nível 100, o máximo dele. Fica guardada inteira, sem
efeito no poder e sem virar nível (XP5).
_Evite_: excedente, overflow, XP extra

**Linha** (`Line`):
A família de evolução que começa num Rookie e leva o nome dele. Ovos e DNA são de uma linha.
_Evite_: árvore, cadeia, linhagem (o GDD usa as duas), família (no GDD, família é a da energia)

**Estágio** (`Stage`):
Rookie, Champion ou Ultimate.
_Evite_: nível (é outro), forma, tier

**Classificação** (`Classification`):
O elemento e a subespécie de uma espécie, à parte da afinidade. Diz o que ela é e pode mudar na
evolução; não muda combate, ficha nem economia.
_Evite_: tipo, categoria, classe

**Elemento** (`Element`):
Do que a espécie é feita: Fogo, Luz, Gelo, Vento, Raio, Terra, Água, Madeira, Aço, Neutro ou
Escuridão.
_Evite_: afinidade (é outra), atributo, natureza, tipo

**Subespécie** (`Subspecies`):
A criatura que a espécie é: Aquático, Demônio, Inseto, Celestial, Besta, Dragão, Planta, Pedra,
Pássaro ou Fogo. Fogo é também um elemento; os dois não se confundem.
_Evite_: sub-raça, raça, família, tipo

**Gabumon Black** (`gabumonblack`):
A linha Virus de Gabumon Black, Garurumon Black e WereGarurumon Black, à parte da do Gabumon, com DNA
e ovo próprios.
_Evite_: BlackGabumon, Gabumon Negro, Gabumon (Black)

**Coredramon Azul e Coredramon Verde** (`coredramonblue`, `coredramongreen`):
Os dois Champions do Dracomon, Vaccine e Virus, que levam ao Wingdramon e ao Groundramon.
_Evite_: Blue Coredramon, Coredramon (Blue), Coredramon (Green)

**Coleção** (`Collection`):
Todos os Digimon de uma conta.
_Evite_: inventário, box, roster

**Favorito** (`favorite`):
A marca que protege um Digimon ou um ovo de ser descartado.
_Evite_: fixado, travado

**Equipe** (`Team`):
Até três Digimon, em slots, que lutam e ganham experiência. Cada forma entra até o seu limite na
equipe.
_Evite_: formação, party, time

**Limite na equipe** (`teamLimit`):
Quantos Digimon da mesma espécie a equipe leva: um, menos o Dracomon, que vai até dois.
_Evite_: cota, máximo por time

**Equipe salva** (`Preset`):
Uma equipe guardada com a ordem de skills, o Tamer e a poção automática, para pôr em jogo de uma vez.
O GDD a chama de preset.
_Evite_: loadout, deck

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
_Evite_: atributo (é o nome na franquia e nos dados), tipo, elemento (é outro termo)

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
De 80 a 180, sorteado na eclosão e fixo depois. Multiplica os quatro atributos e a escala do sprite.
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

**Quebra** (`destroyed`):
O resultado de aprimoramento que perde o ovo.
_Evite_: destruição

**Proteção** (`protection`):
O item que troca uma quebra por uma descida de um nível de aprimoramento.
_Evite_: seguro, amuleto

**DNA** (`dna`):
O recurso de uma linha, ganho ao vencer Digimon dela. Vira ovo ou energia.
_Evite_: Data (o nome até a 0.40), dados (são os JSON de referência), pontos

**Energia** (`energy`):
O recurso feito de DNA que paga cada tentativa de aprimoramento.
_Evite_: material, item de aprimoramento, mana (é da batalha)

**Conversão** (`convertDna`):
Gastar DNA de uma linha num ovo dela, com bits, ou em energia.
_Evite_: troca (parece troca entre jogadores), compra (é com bits), resgate

**Reciclagem** (`recycle`):
Desfazer ovos em energia, pela grade.
_Evite_: venda, descarte, sacrifício

**Fila de resgate** (`bossEggs`):
Os ovos de chefe que esperam para entrar nos ovos da conta, do mais antigo ao mais novo, sem prazo. O
**resgate** (`claimBossEggs`) leva os mais antigos até o limite de 100 ovos fora da incubadora.
_Evite_: fila de ovos, caixa de entrada, correio, coleta

**Incubadora** (`Incubator`):
O lugar onde um ovo choca. Uma conta começa com uma.
_Evite_: chocadeira, ninho

**Incubação** (`hatch`):
O tempo de um ovo na incubadora. Termina na eclosão, com o sorteio do tamanho e o nascimento do
Digimon.
_Evite_: chocagem

## Evolução e fusão

**Evolução** (`evolve`):
A troca permanente da espécie de um Digimon pela seguinte da linha, mantendo nível e tamanho.
_Evite_: digievolução, digivolve, upgrade

**Chip evolutivo** (`chip`):
O item exigido e gasto numa evolução, por enquanto um só para todas.
_Evite_: evoluter, cartão, chip de elemento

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
O lugar sem combate de uma área, onde a equipe se cura.
_Evite_: cidade, base, área inicial

**Mapa** (`MapDef`):
Um lugar de uma área onde a equipe farma, com os seus inimigos e o seu chefe. A Hunt não é mapa.
_Evite_: fase, zona, bioma (é o cenário)

**Mapa de Farm**:
O nome do GDD para o mapa (TERM1): rende experiência, bits e DNA, e o chefe dele rende tickets.
_Evite_: mapa convencional, mapa de DNA, mapa de recursos

**Montanha** (`mountain`):
O Mapa 2, de Gotsumon, Hawkmon e Monodramon, com o chefe de dois Dracomon.
_Evite_: Vento (o mapa provisório que ela substituiu), mapa montanhoso

**Geleira** (`glacier`):
O Mapa 3, de Gomamon, Gaomon e Gabumon Black, com o chefe Icemon e Garurumon.
_Evite_: Terra (o mapa provisório que ela substituiu), mapa glacial

**Hunt** (`HuntDef`; a sequência em curso, `Hunt`):
O desafio de entrada por ticket: uma batalha com skills contra uma dupla fixa, repetida até a meta de
vitórias, o último ticket, a derrota ou a desistência. Cada vitória rende chips e talvez uma proteção.
_Evite_: desafio, dungeon, raid, caverna, mapa de recursos

**Ticket** (`ticket`):
O item da conta que paga a Hunt: sai da vitória sobre um chefe de Farm, e cada vitória na Hunt gasta
um. Derrota e desistência não gastam.
_Evite_: chave, passe, entrada

**Farm** (`Farm`):
A equipe lutando sem parar num mapa, com o jogador presente ou não. A Hunt não é farm.
_Evite_: expedição, caça, grind

**Farm offline** (`offline`):
O farm de quando o jogador não está: rende metade, não tem chefe e gasta a cota offline.
_Evite_: AFK, idle (é o gênero)

**Cota offline** (`OFFLINE_QUOTA_MS`):
As horas de farm offline que uma conta tem por dia do servidor.
_Evite_: limite offline, energia, stamina

**Batalha** (`Battle`):
Um confronto da equipe contra os inimigos, do início até um lado cair.
_Evite_: luta, combate (é o sistema), round

**Reviver**:
Voltar com o HP cheio depois de uma batalha em que caiu e que a equipe não perdeu. A queda da equipe
inteira num encontro comum não revive ninguém: a manda ao Hub. Contra um chefe, a equipe inteira
revive e fica no mapa. Na Hunt, quem cai fica fora até o fim da sequência.
_Evite_: ressuscitar, renascer (é a Eclosão)

**Chefe** (`Boss`):
O encontro de um mapa de Farm que aparece a cada 10 minutos de farm online no mapa, numa batalha com
skills. A dupla da Hunt não é chefe: não tem relógio nem as recompensas dele.
_Evite_: boss (o GDD diz "boss de Farm"), chefão

**Chefe evoluído**:
Chefe de Farm com integrante Champion ou acima. Rende DNA e ovo da linha do Rookie de origem.
_Evite_: boss evoluído, chefe Champion

**Acerto** (`Settlement`):
O cálculo, feito pelo servidor, de tudo o que o farm rendeu desde o último acerto.
_Evite_: coleta, claim, sincronização, tick

**Rendimento do mapa** (`MapEarnings`):
O que o farm rendeu no mapa atual desde que a equipe chegou nele: vitórias, bits, DNA, tickets e
ovos. Ir ao Hub e voltar ao mesmo mapa continua somando; trocar de mapa zera.
_Evite_: sessão, registro do farm, saldo

**Caminho do mapa** (`MapWalk`):
O que a equipe percorre entre batalhas num mapa: os trechos dele, um depois do outro e de novo do
primeiro, com uma parada por batalha.
_Evite_: loop, scroll, rota

**Trecho** (`MapStretch`):
Um pedaço contínuo do mapa pintado do bioma, com as paradas em linha. No fim de um trecho o seguinte
surge por cima dele enquanto a equipe caminha.
_Evite_: cena, sala, fase, tela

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

**Cura contínua** (`hot`):
A cura que um efeito dá em ticks depois da aplicação, sempre no mesmo aliado, escolhido na
aplicação. A Terrier Tornado, a Dumdum Uppercut e a Golden Triangle têm. O GDD chama de HoT.
_Evite_: regeneração, cura ao longo do tempo

**Seletor** (`target`):
Quem um efeito atinge: o primeiro inimigo vivo, o último, todos, um sorteado, a prioridade de campo,
o menor EHP, o inimigo em cast, o de básicos mais frequentes, ou, entre aliados, o primeiro, todos,
os outros, o executor, o de menor % de HP e o de menos pontos de HP.
_Evite_: mira, foco

**Golpes** (`hits`):
Vários impactos de um mesmo dano no instante de aplicação, num alvo fixo ou sorteado a cada um. O GDD
chama de multihit.
_Evite_: combo, hit múltiplo

**Barragem** (`barrage`):
Golpes sorteados entre todos os lutadores vivos dos dois lados: o inimigo leva dano e o aliado ganha
escudo, os dois crescendo a cada repetição. Só a Silphymon tem.
_Evite_: chuva, rajada

**Penetração** (`penetration`):
A parte da DEF do alvo que um dano ignora. Não é debuff e não vale para outros golpes.
_Evite_: perfuração, armor pen

**Provocar** (`taunt`):
Puxar os básicos dos inimigos para o executor por um tempo fixo. Não muda o alvo das skills.
_Evite_: taunt, aggro, redirecionar (é outra categoria do GDD, que nenhuma skill usa)

**Marca** (`mark`):
O alvo para onde vão os básicos da Mephistomon enquanto o DoT dela roda nele.
_Evite_: foco, alvo fixo

**Fragmentação** (`fragmentation`):
O corte do HP máximo de quem sobrevive a um dano, até o fim da batalha. A cumulativa soma até um teto.
_Evite_: redução de vida, HP máximo baixo

**Veneno** (`poison`):
A categoria de DoT que algumas passivas procuram, como a Parasitic Vines. Poison Ivy, Needle Spray
e Temptation são Veneno; os outros DoT não. O GDD chama de Poison.
_Evite_: toxina, DoT (é qualquer dano por tempo)

**Sangramento** (`bleed`):
O efeito que fere o inimigo depois de cada básico que ele completa. O GDD chama de Bleed.
_Evite_: hemorragia, DoT (esse é por tempo)

**Purificação** (`cleanse`):
Tirar os debuffs de uma propriedade dos aliados com menos HP; sem nada para tirar, a skill aplica o
efeito alternativo da ficha. O GDD chama de Cleanse.
_Evite_: limpeza, dispel

**Imunidade** (`immunity`):
O efeito que impede debuffs novos de uma propriedade no aliado. Os que já estão ficam.
_Evite_: resistência (é a de dano direto), escudo

**Resistência a dano direto** (`directResistance`):
O corte no dano de básicos e skills que um Digimon recebe, antes do escudo. Não vale para o DoT.
_Evite_: defesa, redução de dano (é a passiva do Henry)

**Retaliação** (`retaliation`):
A parte do HP que o executor perde para básicos e skills, guardada e somada ao dano da próxima skill
dele.
_Evite_: revide, espinhos, contra-ataque (é o da Etemon)

**Contra-ataque** (`counter`):
O golpe da Etemon depois de cada três básicos recebidos: parte de um básico dela no primeiro inimigo
vivo, com um intervalo mínimo. Não é básico nem skill.
_Evite_: revide, retaliação (é a que soma na skill), espinhos

**Carga** (`grudge`):
O que três básicos recebidos guardam no Goblimon e no Ogremon: o próximo básico deles sai mais
forte e a gasta. Uma por vez.
_Evite_: acúmulo, stack, fúria

**Vínculo Dracônico** (`bond`):
Com o par vivo na equipe, cada um leva menos dano dos básicos inimigos: Coredramon Azul com
Coredramon Verde e Wingdramon com Groundramon.
_Evite_: sinergia (é o bônus do Dracomon com outro Dracomon), link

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
O item que cura um Digimon entre as batalhas do farm: pequena, média, grande, superior ou suprema.
_Evite_: cura, recover

**Poção automática** (`autoPotion`):
A poção que a equipe inteira bebe sozinha abaixo do limiar escolhido.
_Evite_: auto pot, cura automática

**Bits** (`bits`):
A moeda do jogo.
_Evite_: ouro, gold, moeda

**Drop** (`Drop`):
O que pode cair numa vitória: DNA nos mapas de Farm, ovo e ticket do chefe de Farm (o ovo vai para a
fila de resgate), e chip ou proteção na Hunt.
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
