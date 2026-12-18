---
name: game-design-revision
description: Publica no repositório, por PR, uma revisão do GDD ou das fórmulas de game design. Use quando a frente de game design tiver uma revisão nova, decisões aprovadas a registrar ou respostas aos itens de docs/GAME-DESIGN-FEEDBACK.md.
---

# Publicar uma revisão de game design

As decisões nascem no chat de game design e só chegam ao jogo pela `main`. A frente de
desenvolvimento lê o diff do PR para saber o que mudar no código, então a revisão diz, além das
regras, o que mudou e a que ela responde.

## Antes de escrever

- Confirme com o responsável pelo game design toda lacuna, ambiguidade ou proposta antes de
  registrá-la como regra. Simulação ajuda a avaliar uma proposta; a aprovação vem do responsável.
- Mantenha os estados que o GDD já usa (seção 1): confirmado, proposta, candidato, em aberto e
  substituído. Só o confirmado vira regra no jogo.

## Passos

1. **Itens abertos.** Leia os itens abertos de `docs/GAME-DESIGN-FEEDBACK.md`. Cada um sai deste passo
   com uma marca: respondido nesta revisão, adiado com motivo ou fora desta revisão.
2. **Branch.** Crie `game-design/X.YY` a partir da `main` atualizada.
3. **Documentos.** Escreva a revisão por cima dos dois arquivos vigentes de `docs/game-design/`,
   `Digimon_Game_Design_Consolidado.md` e `Digimon_Formulas_Universais_Transicao.md`. Cada um avança a
   própria revisão. O cadastro `DMI_Classificacao_Digimon.md` muda no mesmo lugar e com o mesmo nome
   quando a revisão mexe na classificação. No mesmo conjunto de mudanças:
   - o cabeçalho com a revisão, a data e a atualização vigente;
   - uma linha na seção 14 (Histórico de revisões) com os ids decididos e os `DEV-NN` respondidos;
   - para cada decisão, o que mudou, por quê, o estado, o id e o impacto conhecido nos dados e nos
     testes.

   A revisão substituída vai para `archive/` como `Digimon_Game_Design_rev_X.YY.md` e
   `Digimon_Formulas_Universais_rev_X.YY.md`, nunca ao lado dos vigentes, onde entraria na busca.
   O passo termina quando o diff mostra tudo isso e só esses arquivos (e o cadastro, se mudou) mudaram.
4. **Commit.** `docs(game-design): revisão X.YY` e, abaixo, um tópico por decisão.
5. **PR.** Para `main`, com o título `Game design X.YY: tema` e o corpo no modelo
   `.github/PULL_REQUEST_TEMPLATE/game-design.md`, citando cada `DEV-NN` respondido.
6. **Conferência.** A frente de desenvolvimento confere e comenta no PR. Um pedido de ajuste vira
   commit novo na mesma branch. O merge fica com ela.
