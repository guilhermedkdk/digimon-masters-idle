# Digimon Masters Idle

Jogo idle de navegador no mundo de Digimon, projeto de fã. O que o jogo faz está em
[`docs/SPEC.md`](docs/SPEC.md) e como o código se organiza em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
Como o trabalho se divide entre desenvolvimento e game design, para pessoas e agentes, está no
[`AGENTS.md`](AGENTS.md).

## Requisitos

- Node 24 e pnpm 10 (`corepack enable` instala a versão do `package.json`)
- Docker, para o PostgreSQL de desenvolvimento e para subir o sistema inteiro

## Desenvolvimento

```powershell
pnpm install
pnpm db:up
pnpm dev
```

O site abre em http://localhost:5173 e encaminha `/api` para o servidor em http://localhost:3000.
`.env.example` lista as variáveis; copie para `.env` só se quiser mudar algum padrão.

| Comando                       | O que faz                                                       |
| ----------------------------- | --------------------------------------------------------------- |
| `pnpm check`                  | Biome, type-check de todos os pacotes e todos os testes         |
| `pnpm format`                 | Corrige formatação e organiza imports                           |
| `pnpm build`                  | Gera o site (`apps/web/dist`) e o servidor (`apps/server/dist`) |
| `pnpm db:up` / `pnpm db:down` | Sobe ou para só o PostgreSQL                                    |

## Convidados do alfa

Só quem está na lista de convidados cria conta com Discord. Para convidar alguém, use o ID do
Discord da pessoa:

```sql
INSERT INTO allowlist (discord_id, note) VALUES ('123456789012345678', 'nome do tester');
```

No desenvolvimento, `DEV_LOGIN=true` no `.env` libera `POST /api/auth/dev`, que entra sem Discord.

## Painel de admin

Com `ADMIN_TOOLS=true` no `.env`, o servidor abre `/api/admin`, e o site em `pnpm dev` mostra o
link **Admin** no topo. O painel muda a conta em que você está: bits, níveis, itens, DNA, Digimon de
qualquer espécie com nível e tamanho, ovos, chocar agora, chamar o chefe do mapa, marcar chefe vencido,
simular ausência e zerar a cota offline. Ele também cria uma conta de teste descartável e entra nela;
o apelido dela (`teste_…`) serve depois como usuário no login de desenvolvimento. As listas saem do
conteúdo, então espécie, linha, mapa ou chip novo aparece no painel sem mudar código. O servidor
recusa `ADMIN_TOOLS` com `NODE_ENV=production`.

## Só com Docker

```powershell
docker compose up --build
```

Abre em http://localhost:8080: nginx serve o site e encaminha `/api` para o servidor.

## Arte

A arte original fica em `assets/`, fora do git. O jogo usa só os sprites preparados a partir dela
(`docs/ARCHITECTURE.md`, seção Assets).
