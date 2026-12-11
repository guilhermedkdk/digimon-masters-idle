# Deploy

Como o jogo roda na internet. Um VPS sobe o `deploy/compose.yml` com quatro containers:

```
jogador ──HTTPS──► Cloudflare ──túnel──► cloudflared ──► web (nginx) ──► api (Fastify) ──► postgres
                                                       site e sprites
```

- **Nenhuma porta fica aberta no servidor.** O tráfego entra só pelo Cloudflare Tunnel, que o
  `cloudflared` abre de dentro para fora. O IP do servidor fica escondido e o HTTPS é da Cloudflare.
- **Uma máquina só:** Hostinger VPS KVM 1 em São Paulo (1 vCPU, 4 GB, Ubuntu 24.04 LTS).
- **Backup diário** do banco no Cloudflare R2, guardado por 7 dias.
- As migrations rodam sozinhas quando a API sobe.

## 1. O que contratar

| O quê                | Onde                         | Observação                                              |
| -------------------- | ---------------------------- | ------------------------------------------------------- |
| VPS KVM 1, São Paulo | hostinger.com.br             | Ubuntu 24.04 LTS, sem painel extra                      |
| Domínio `.com.br`    | registro.br                  | depois aponte os nameservers para a Cloudflare          |
| Conta Cloudflare     | cloudflare.com, plano grátis | DNS, HTTPS, túnel e R2 (o R2 pede cartão, 10 GB grátis) |

## 2. Servidor

Entre como root com a senha da Hostinger uma vez e crie o usuário do dia a dia:

```bash
adduser dmi
usermod -aG sudo dmi
```

No seu PC (PowerShell), crie a chave se ainda não tiver (`ssh-keygen -t ed25519`), mande para o
servidor e confira que `ssh dmi@IP-DO-VPS` entra sem senha:

```powershell
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh dmi@IP-DO-VPS "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"
```

Depois, no servidor, feche a senha e o root em `/etc/ssh/sshd_config`:

```
PasswordAuthentication no
PermitRootLogin no
```

```bash
sudo systemctl restart ssh
sudo ufw allow OpenSSH
sudo ufw enable
sudo apt update && sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
# Docker, pelo script oficial
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker dmi
# 2 GB de swap: folga para o build das imagens, que roda no próprio servidor
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile
sudo swapon /swapfile && echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Saia e entre de novo para o grupo `docker` valer.

> O Docker abre as portas publicadas por fora do `ufw`. Por isso o `deploy/compose.yml` não publica
> nenhuma: se um dia publicar, o `nginx-realip.conf` passa a aceitar IP forjado.

## 3. Cloudflare

1. **Site:** adicione o domínio e troque os nameservers no registro.br pelos que a Cloudflare mostrar.
2. **SSL/TLS:** modo _Full_; ligue _Always Use HTTPS_ e TLS mínimo 1.2.
3. **Túnel:** Zero Trust › Networks › Tunnels › _Create a tunnel_ (cloudflared). Copie o token para o
   `TUNNEL_TOKEN`. Em _Public hostname_: o domínio, serviço `HTTP`, URL `web:8080`.
4. **Desligue** o que injeta script na página, porque a CSP do site bloqueia: _Rocket Loader_,
   _Email Address Obfuscation_ e a injeção automática do _Web Analytics_. Deixe o _Bot Fight Mode_
   desligado: ele desafia os pedidos que o jogo faz sozinho e trava a tela.
5. **Ligue** _Scrape Shield › Hotlink Protection_: outros sites não exibem nossas imagens.
6. **Teto contra enxurrada** (Security › WAF › Rate limiting rules, uma regra grátis): URI começa com
   `/api/`, 300 pedidos em 10 s por IP, bloquear por 10 s. É alto de propósito: operadoras de celular
   põem muita gente num IP só, e o limite fino fica na API, por sessão.
7. **R2:** crie o bucket `dmi-backups` e um token de API _Object Read & Write_ só nele. Anote o
   Account ID, o Access Key ID e o Secret.

## 4. Discord

No [portal de desenvolvedores](https://discord.com/developers/applications), na aplicação do jogo,
aba OAuth2: adicione o redirect `https://SEU-DOMINIO/api/auth/discord/callback` e copie o Client ID e
o Client Secret.

## 5. Primeira subida

```bash
git clone https://github.com/guilhermedkdk/digimon-masters-idle.git ~/dmi
cd ~/dmi
cp deploy/.env.example deploy/.env
chmod 600 deploy/.env
nano deploy/.env          # preencha tudo; senha do banco: openssl rand -hex 32
docker compose -f deploy/compose.yml up -d --build
docker compose -f deploy/compose.yml ps
docker compose -f deploy/compose.yml logs -f api
```

Se o repositório for privado, gere uma chave só para o servidor (`ssh-keygen -t ed25519`), cadastre a
pública em GitHub › Settings › Deploy keys, só leitura, e clone por `git@github.com:...`.

## 6. Convidados do alfa

```bash
docker compose -f deploy/compose.yml exec api node dist/allowlist.mjs add 123456789012345678 nome
docker compose -f deploy/compose.yml exec api node dist/allowlist.mjs list
```

## 7. Backup

Rode uma vez à mão (`~/dmi/deploy/backup.sh`) e confira o arquivo no bucket. Depois agende com
`crontab -e`, às 3h30 de Brasília (o cron do servidor está em UTC):

```
30 6 * * * /home/dmi/dmi/deploy/backup.sh >> /home/dmi/backup.log 2>&1
```

Para restaurar, baixe o `.dump` pelo painel do R2, mande para o servidor (`scp`) e:

```bash
docker compose -f deploy/compose.yml exec -T postgres \
  pg_restore -U dmi -d dmi --clean --if-exists < dmi-AAAA-MM-DDTHHMMSSZ.dump
```

## 8. Atualizar

```bash
~/dmi/deploy/update.sh
```

Puxa a `main`, refaz só as imagens que mudaram e reinicia. A API fica alguns segundos fora enquanto
reinicia.

## 9. Antes de abrir ao público

- Preencher na página de privacidade (`packages/content/src/texts.ts`, `privacy`) o responsável, o
  contato e o prazo dos registros. Os logs dos containers giram por tamanho: até 5 arquivos de 20 MB.
- Decidir se o repositório fica privado. Público, qualquer um lê o código e baixa as sprites pelo
  GitHub.

## Quando crescer

1. Plano maior na Hostinger (KVM 2 ou 4), sem mudar nada no compose.
2. Postgres numa máquina ou serviço próprio; a API passa a apontar o `DATABASE_URL` para lá.
3. Mais de uma API: o limite de pedidos sai da memória do processo (Redis no `@fastify/rate-limit`).
