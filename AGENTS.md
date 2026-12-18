# digimon-masters-idle

Digimon Masters Idle (DMI): jogo idle de navegador no mundo de Digimon, projeto de fã, para PC e
celular e leve em memória. Uma equipe de até três Digimon farma sozinha, online ou offline; as vitórias
rendem bits e DNA, que viram ovos, e os ovos chocam Digimon que evoluem e se fundem. Monorepo pnpm em
TypeScript: `apps/web` (React, Vite, PixiJS), `apps/server` (Fastify, PostgreSQL, Drizzle),
`packages/game` (regras), `packages/content` (o mundo de Digimon), `packages/protocol` (contrato HTTP)
e `tools/assets` (preparo dos sprites).

## Duas frentes

O trabalho corre em duas frentes paralelas, cada uma com seu responsável e seu agente:

- **Game design** decide regras e números e escreve só os documentos vigentes de
  `docs/game-design/`. Para publicar uma revisão, siga `.agents/skills/game-design-revision/SKILL.md`.
- **Desenvolvimento** escreve todo o resto. Para conferir um PR de game design e levar a revisão ao
  jogo, siga `.agents/skills/game-design-review/SKILL.md`.

O game design fala com o desenvolvimento pela revisão publicada. O desenvolvimento fala com o game
design pelo `docs/GAME-DESIGN-FEEDBACK.md`: furo, ambiguidade ou valor que falta, achado durante o
desenvolvimento, entra lá no PR que o achou, e toda revisão começa pelos itens abertos dele.

## Limites que nenhuma mudança quebra

- O servidor decide; o cliente só envia escolhas e encena. Resultado de batalha, experiência, DNA,
  grade, aprimoramento e tamanho saem sempre do servidor.
- `packages/game` é puro: recebe semente, instante e conteúdo por parâmetro. Mesma entrada, mesma saída.
  Todo sorteio usa a semente recebida, e nada lê relógio, banco ou rede.
- O acerto do farm roda no começo de toda requisição autenticada, numa transação que trava a linha do
  farm. Não há processo em segundo plano.
- O motor só conhece ids. Nome, texto e sprite moram em `packages/content`.
- Regras e números vêm de `docs/game-design/`, cuja revisão mais recente vence a SPEC e os dados de
  `assets/shared/`. O que o game design não define é **provisório**, marcado no código e listado nas
  Lacunas do `docs/SPEC.md`. Valor aprovado só muda com o game design.
- O navegador recebe só a saída de `pnpm assets`; `assets/` é matéria-prima, fora do git. Cada Digimon
  na tela cabe na meta de memória da SPEC.
- O MVP não vende nada, e sorte paga não existe em versão nenhuma.
- Migration que já rodou fica como está; mudança de esquema é migration nova.

Os motivos estão em `docs/DECISIONS.md`.

## Pronto quer dizer

- `pnpm check` verde na raiz: Biome, `tsc` em cada pacote e Vitest. `pnpm format` corrige a formatação.
- Mudança de tela ou de encenação: conferir também no navegador, no PC (1440×900) e na largura de um
  celular (390).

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
- `docs/DEPLOY.md`: o servidor de produção, a Cloudflare, o backup e como atualizar.
- `docs/GLOSSARY.md`: o vocabulário. Termo novo ou renomeado passa pela skill `domain-modeling`.
- `docs/DECISIONS.md`: armadilhas e escolhas não óbvias. Leia antes de "consertar" algo que parece
  estranho. Aprendizado novo entra no topo, com data.
- `docs/game-design/`: o GDD (`Digimon_Game_Design_Consolidado.md`), as fórmulas
  (`Digimon_Formulas_Universais_Transicao.md`) e o cadastro de classificação das formas
  (`DMI_Classificacao_Digimon.md`). O cabeçalho de cada um diz a revisão e a seção
  vigente; seção marcada como histórica ou substituída não vale como regra. `archive/` guarda uma
  cópia congelada de cada revisão substituída (`..._rev_X.YY.md`), fora da busca padrão (`.ignore`);
  o que vale é só o vigente.
- `docs/GAME-DESIGN-FEEDBACK.md`: o que o desenvolvimento precisa do game design, item a item.

## Git

- Branches: `feat/phase-N` para cada fase da SPEC; `feat/`, `fix/` ou `docs/` com o tema para o resto
  do desenvolvimento; `game-design/X.YY` para cada revisão de game design.
- Commits em Conventional Commits, em português: `tipo(escopo): resumo direto` e, abaixo, poucos
  tópicos com o que mudou. Um commit por passo coerente.
- PR para `main` com o corpo no modelo da frente, em `.github/PULL_REQUEST_TEMPLATE/`
  (`desenvolvimento.md` ou `game-design.md`). Título: `Fase N: tema`, `Game design X.YY: tema` ou o
  resumo do commit.
- Merge commit, que preserva os commits no histórico. Quem mescla na `main` é a frente de
  desenvolvimento, por ordem do responsável dela: PR de fase depois do code-review, PR de game design
  depois da conferência. Antes, confira os checks do CI verdes no último commit do PR. Faça o merge à
  mão, com `gh pr merge --merge`: sem proteção de branch, o `--auto` faz o merge na hora.
