---
name: game-design-review
description: Confere um PR de game design e leva a revisão ao jogo. Use quando houver PR de game design aberto, quando uma revisão nova do GDD ou das fórmulas chegar à main, ou para alinhar a SPEC e o código a uma revisão.
---

# Conferir e aplicar uma revisão de game design

São duas etapas, em PRs separados. A **conferência** acontece no PR do game design, antes do merge. A
**conformidade** vem depois, num PR do desenvolvimento. A revisão vence a SPEC e o código, então a
conferência não julga o design: ela mede o que muda no jogo e o que impede implementar.

## Conferência

1. **Escopo.** Leia `gh pr view N` e `gh pr diff N`. O PR muda só os documentos vigentes de
   `docs/game-design/` e as cópias em `archive/`, avança a revisão no cabeçalho e registra a revisão
   na seção 14. Se não for assim, ajuste no PR.
2. **Inventário.** Dê a cada decisão confirmada da revisão um destino: regra da SPEC, linha das
   Lacunas, dado de `packages/content`, código de `packages/game` ou "sem efeito no jogo". Confira o
   destino no código, não só na SPEC. O passo termina quando toda decisão nova tem destino.
3. **Bloqueios.** Ache o que impede implementar: regra aprovada ambígua, GDD e fórmulas em
   desacordo, ponto em aberto de que o código precisa. Cada bloqueio vira um item `DEV-NN` novo,
   registrado em `docs/GAME-DESIGN-FEEDBACK.md` no primeiro commit da conformidade.
4. **Comentário.** Escreva um comentário no PR (`gh pr comment N`) com o que muda no jogo, por área e
   com tamanho P, M ou G, os `DEV-NN` respondidos e os bloqueios novos.
5. **Merge.** Só com a ordem do responsável pelo desenvolvimento e o CI verde no último commit:
   `gh pr merge N --merge`.

## Conformidade

6. **Plano.** O ponto de partida é a revisão seguida, na seção Precedência da SPEC, e o ponto de
   chegada é a vigente. Uma mudança pequena vai num PR `fix/game-design-X.YY`. Uma que mexe em várias
   áreas vira fase na seção Fases de construção da SPEC, com branch própria.
7. **SPEC primeiro.** Corrija a SPEC onde ela diverge da revisão, tire das Lacunas o que a revisão
   definiu, atualize a revisão seguida na seção Precedência e troque no código a marca de provisório
   pelo valor aprovado.
8. **Código.** Cada regra entra com a skill `tdd`; nome novo passa pela `domain-modeling`.
9. **Fechamento.** No mesmo PR, cada `DEV-NN` aplicado sai de Abertos e vira uma linha em Encerrados,
   com a revisão e o PR. O corpo do PR diz a revisão seguida e os itens encerrados.
