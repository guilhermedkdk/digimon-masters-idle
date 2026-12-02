# Instruções para agentes

Digimon Masters Idle (DMI): jogo idle de navegador no mundo de Digimon, projeto de fã, celular primeiro
e leve em memória. Uma equipe de até três Digimon farma sozinha, online ou offline; as vitórias rendem
Data, o Data vira ovos, e os ovos chocam Digimon que evoluem e se fundem. Monorepo pnpm em TypeScript:
`apps/web` (React, Vite, PixiJS), `apps/server` (Fastify, PostgreSQL, Drizzle), `packages/game`
(regras), `packages/content` (o mundo de Digimon), `packages/protocol` (contrato HTTP) e `tools/assets`
(preparo dos sprites).

## Frente de game design

Leia o `README.md` e os documentos pertinentes antes de trabalhar. Compare o design com a
documentação e a implementação do repositório quando isso ajudar a identificar divergências.

As decisões de design são tomadas no chat de game design. Confirme diretamente com o responsável
as lacunas, ambiguidades e propostas antes de registrá-las como regras. Preserve a distinção entre
decisões aprovadas, propostas, resultados experimentais e regras substituídas. Simulações ajudam a
avaliar propostas. A aprovação vem do responsável.

Registre as decisões aprovadas no Markdown vigente em `docs/game-design/`. Nesta frente, o trabalho
é de documentação. A frente de desenvolvimento usa a revisão vigente do GDD e das fórmulas como
fonte para atualizar o código, a SPEC e os dados derivados. Para regras e números de design, os
documentos vigentes prevalecem sobre a SPEC e os dados de `assets/shared/`.

## Versionamento do design

- Ao alterar uma regra ou acrescentar informação ao GDD, renomeie o Markdown vigente para arquivar
  a revisão anterior com o sufixo `_vX.md`. Crie um novo Markdown com o nome vigente e atualize no
  cabeçalho a revisão e a data. Por exemplo, arquive a revisão 0.39 como
  `Digimon_Game_Design_Consolidado_v39.md` e publique a revisão 0.40 em
  `Digimon_Game_Design_Consolidado.md`.
- Aplique o mesmo processo a `Digimon_Formulas_Universais_Transicao.md` quando a mudança for nas
  fórmulas universais. Cada documento avança sua própria revisão. Versione somente o documento
  afetado, ou ambos quando cada um tiver mudanças próprias.
- Preserve o conteúdo das revisões arquivadas e os materiais originais. No mesmo conjunto de
  mudanças, registre no histórico de alterações o que mudou, por quê, o estado da decisão, o ID,
  a revisão e a referência à mensagem de aprovação, quando disponíveis. Inclua os impactos
  conhecidos nos dados e nos testes.

## Limites de arquitetura e produto

- O servidor decide; o cliente só envia escolhas e encena. Resultado de batalha, experiência, Data,
  grade, aprimoramento e tamanho saem sempre do servidor.
- `packages/game` é puro: recebe semente, instante e conteúdo por parâmetro. Mesma entrada, mesma saída.
  Todo sorteio usa a semente recebida, e nada lê relógio, banco ou rede.
- O acerto do farm roda no começo de toda requisição autenticada, numa transação que trava a linha do
  farm. Não há processo em segundo plano.
- O motor só conhece ids. Nome, texto e sprite moram em `packages/content`.
- O navegador recebe só a saída de `pnpm assets`; `assets/` é matéria-prima, fora do git. Cada Digimon
  na tela cabe na meta de memória da SPEC.
- O MVP não vende nada, e sorte paga não existe em versão nenhuma.
- Migration que já rodou fica como está; mudança de esquema é migration nova.

Os motivos estão em `docs/DECISIONS.md`.

## Pronto quer dizer

- `pnpm check` verde na raiz: Biome, `tsc` em cada pacote e Vitest. `pnpm format` corrige a formatação.
- Mudança de tela ou de encenação: conferir também no navegador, na largura de um celular.

## Código

- Nomes de domínio seguem `docs/GLOSSARY.md`. Código em inglês; interface e documentação em pt-BR,
  com os textos de interface em `packages/content`.
- Vite, React 19, PixiJS 8, Fastify 5 e Drizzle mudaram APIs recentes. Consulte a documentação atual
  (context7) antes de escrever configuração ou usar uma API que você não viu neste repositório.

## Docs

- `docs/SPEC.md`: o que o jogo faz, o checklist, as lacunas provisórias, as fases e o roteiro pós-MVP.
  Leia antes de mudar comportamento e marque o checklist quando o teste que prova um item passar.
- `docs/ARCHITECTURE.md`: pacotes, interfaces, assets, servidor, cliente e testes. Leia antes de criar
  ou mover código.
- `docs/GLOSSARY.md`: o vocabulário. Termo novo ou renomeado passa pela skill `domain-modeling`.
- `docs/DECISIONS.md`: armadilhas e escolhas não óbvias. Leia antes de "consertar" algo que parece
  estranho. Aprendizado novo entra no topo, com data.
- `docs/game-design/`: versões vigentes e histórico do GDD e das fórmulas universais. A frente de
  desenvolvimento consulta os arquivos vigentes e alinha a SPEC ao implementar decisões aprovadas.

## Git

Uma branch por fase (`feat/phase-0` a `feat/phase-7`), um commit por passo da fase e um PR para `main`
com merge commit, que preserva os commits no histórico.

Merge só com os checks do CI verdes no último commit do PR, conferidos antes. Faça o merge à mão, com
`gh pr merge --merge`: sem proteção de branch, o `--auto` faz o merge na hora.

## Skills

Use as skills globais na fase em que elas se aplicam: `codebase-design` ao desenhar pacote ou
interface, `tdd` ao implementar regra, `diagnosing-bugs` quando algo quebrar e `code-review` no PR de
cada fase, antes do merge.
