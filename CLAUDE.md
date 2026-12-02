# digimon-masters-idle

Digimon Masters Idle (DMI): jogo idle de navegador no mundo de Digimon, projeto de fã, para PC e
celular e leve em memória. Uma equipe de até três Digimon farma sozinha, online ou offline; as vitórias rendem
Data, o Data vira ovos, e os ovos chocam Digimon que evoluem e se fundem. Monorepo pnpm em TypeScript:
`apps/web` (React, Vite, PixiJS), `apps/server` (Fastify, PostgreSQL, Drizzle), `packages/game`
(regras), `packages/content` (o mundo de Digimon), `packages/protocol` (contrato HTTP) e `tools/assets`
(preparo dos sprites).

## Limites que nenhuma mudança quebra

- O servidor decide; o cliente só envia escolhas e encena. Resultado de batalha, experiência, Data,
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
- `docs/GLOSSARY.md`: o vocabulário. Termo novo ou renomeado passa pela skill `domain-modeling`.
- `docs/DECISIONS.md`: armadilhas e escolhas não óbvias. Leia antes de "consertar" algo que parece
  estranho. Aprendizado novo entra no topo, com data.
- `docs/game-design/`: o GDD e as fórmulas, da frente de game design. Fonte, editada só por ela; quando
  chegar uma revisão, substitua os arquivos e corrija a SPEC onde ela divergir.

## Git

Uma branch por fase (`feat/phase-0` a `feat/phase-7`), um commit por passo da fase e um PR para `main`
com merge commit, que preserva os commits no histórico.

Merge só com os checks do CI verdes no último commit do PR, conferidos antes. Faça o merge à mão, com
`gh pr merge --merge`: sem proteção de branch, o `--auto` faz o merge na hora.

## Skills

Use as skills globais na fase em que elas se aplicam: `codebase-design` ao desenhar pacote ou
interface, `tdd` ao implementar regra, `diagnosing-bugs` quando algo quebrar e `code-review` no PR de
cada fase, antes do merge.
