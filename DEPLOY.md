# Deploy on AWS EC2 (Docker + Nginx)

Single-host deployment: Nginx (SPA + reverse proxy) → Spring Boot backend → MySQL. All three run as containers on one EC2 instance via `docker compose`.

```
              ┌────────── EC2 (one host) ──────────┐
 Browser ──▶  │ frontend (nginx :80)               │
              │   ├── /         → React SPA        │
              │   ├── /api/     → backend:8080     │
              │   └── /ws/      → backend:8080     │
              │ backend (Spring Boot :8080)        │
              │ db (mysql:8.0)                     │
              └────────────────────────────────────┘
```

---

## 1. Recommended EC2 instance

| Item | Value | Note |
|------|-------|------|
| AMI | **Amazon Linux 2023** | Free-tier eligible |
| Instance type | **t3.micro** (2 vCPU, 1 GiB RAM) | Free-tier eligible (750 h/mo for 12 months). Same RAM as `t2.micro` but better burst CPU. |
| Architecture | x86_64 | Match the images we build below |
| Storage | **20 GB gp3** EBS | 8 GB is too tight once MySQL data + Docker images land. Free-tier allows up to 30 GB. |
| Key pair | RSA `.pem` | Required for SSH |
| VPC / Subnet | default VPC, any public subnet | |
| Auto-assign public IP | Enabled | |

> **RAM warning:** 1 GiB is *barely* enough for MySQL + JVM + Nginx. Step 3 adds a 2 GiB swap file to absorb spikes. If you can afford it, **t3.small** (2 GiB RAM) — not free-tier — is a much smoother fit.

### Security Group (`sg-icesi-activa`)

| Type | Port | Source | Purpose |
|------|------|--------|---------|
| SSH | 22 | your IP `/32` | shell access |
| HTTP | 80 | `0.0.0.0/0` | Nginx (the app) |
| HTTPS | 443 | `0.0.0.0/0` | reserve for TLS (step 7) |

MySQL (3306) and the backend (8080) stay **inside Docker's bridge network** — do not expose them to the SG.

---

## 2. Prepare locally first (do this before touching EC2)

From the repo root:

```bash
cp .env.example .env
chmod 600 .env

# Generate a real JWT secret and paste it into .env as APP_JWT_SECRET
openssl rand -base64 64 | tr -d '\n'

# Build & run the full stack locally to verify it works end-to-end
docker compose build
docker compose up -d

# App should respond on http://localhost
# Tail logs to confirm the backend started cleanly
docker compose logs -f backend
```

The first backend boot creates the schema (Hibernate `ddl-auto=update`) and seeds `data-mysql.sql`. Log in at `http://localhost` with `admin@icesi.edu.co` / `password123`.

Tear down before moving on:

```bash
docker compose down            # keeps the db volume
docker compose down -v         # also wipes db_data (use if you want a fresh seed)
```

---

## 3. Bootstrap the EC2 host

SSH in:

```bash
ssh -i icesi-activa-key.pem ec2-user@<PUBLIC_IP>
```

Install Docker + compose plugin + git, and add a swap file:

```bash
sudo dnf update -y
sudo dnf install -y docker git
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user

# Compose v2 plugin
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

# 2 GiB swap (critical on 1 GiB instances)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Re-login so the docker group takes effect
exit
ssh -i icesi-activa-key.pem ec2-user@<PUBLIC_IP>
docker version && docker compose version
```

---

## 4. Get the code onto the host

Two options — pick one.

**A. git clone** (cleanest if the repo is reachable from the host)

```bash
git clone <repo-url> ~/app
# The backend lives in a separate repo (proyecto-final-printline/) — clone it
# next to the frontend so docker-compose's build contexts resolve.
```

**B. scp from your laptop** (works for any layout)

```bash
# From your laptop, repo root:
rsync -avz --exclude node_modules --exclude target --exclude .git \
  ./ ec2-user@<PUBLIC_IP>:/home/ec2-user/app/
```

Either way, the layout on the host should look like:

```
~/app/
├── docker-compose.yml
├── .env                                  ← copied from .env.example, filled in
├── icesi-activa-frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── ...
└── proyecto-final-printline/activity/
    ├── Dockerfile
    └── ...
```

---

## 5. Configure secrets on the host

```bash
cd ~/app
cp .env.example .env
chmod 600 .env

# Generate a JWT secret directly into .env
JWT=$(openssl rand -base64 64 | tr -d '\n')
sed -i "s|^APP_JWT_SECRET=.*|APP_JWT_SECRET=${JWT}|" .env

# Edit the MySQL passwords (don't ship the defaults from .env.example)
nano .env
```

---

## 6. Build and start

```bash
cd ~/app
docker compose build         # ~5–8 min on t3.micro — Maven + npm both run
docker compose up -d
docker compose ps
docker compose logs -f backend   # wait for "Started ActivityApplication"
```

The site is live at `http://<PUBLIC_IP>/`. Test users (password `password123`):
`admin@icesi.edu.co`, `trainer1@icesi.edu.co`, `student1@icesi.edu.co`, `employee1@icesi.edu.co`.

### Operations cheatsheet

```bash
docker compose ps                  # status
docker compose logs -f             # tail all
docker compose logs -f backend     # tail one
docker compose restart backend     # restart a service
docker compose pull && \
  docker compose up -d --build     # redeploy after git pull
docker compose down                # stop everything, keep DB volume
docker compose down -v             # stop AND wipe DB (re-seeds on next up)
docker system prune -f             # reclaim disk if EBS fills up
```

---

## 7. (Optional but recommended) TLS with Let's Encrypt

When you have a domain pointed at the EC2 public IP, swap port 443 in and add a certbot sidecar. Quickest path:

1. Add an `A` record `app.example.com → <EC2_PUBLIC_IP>`.
2. On the host: `sudo dnf install -y certbot`, then `sudo certbot certonly --standalone -d app.example.com` (temporarily stop `frontend` so certbot can bind :80).
3. Mount `/etc/letsencrypt` into the frontend container and add a `server { listen 443 ssl; ... }` block in `nginx.conf` that reuses the same `/api` and `/ws` proxy rules.
4. Open port 443 in the security group.

---

## 8. Cost / free-tier notes

| Resource | Free-tier limit (12 months) | What this deploy uses |
|----------|------------------------------|------------------------|
| EC2 t3.micro | 750 h/month | one instance = ~720 h |
| EBS gp3 | 30 GB | 20 GB |
| Outbound data | 100 GB/month | well under for a class project |

After 12 months (or if you go over) you'll pay roughly **$8–10/month** for the instance + storage. Set a billing alert in *AWS Billing → Budgets* to avoid surprises.

---

## 9. Troubleshooting

| Symptom | Cause / fix |
|---------|-------------|
| `docker compose build` OOMs on the frontend stage | Add more swap (step 3) or build locally and `docker save \| ssh \| docker load`. |
| Backend exits with `Communications link failure` | DB hasn't finished initializing on first boot. `docker compose logs db` — usually self-heals once the healthcheck passes. |
| `data-mysql.sql` errors on second boot | Expected — seeds use `INSERT IGNORE` and `spring.sql.init.continue-on-error=true` handles the rest. Only worry if the log says `BadSqlGrammarException`. |
| 502 from Nginx | Backend not up yet. `docker compose ps`, then `docker compose logs backend`. |
| WebSocket notifications don't arrive | Check the browser's network tab for `/ws/info` — should be 200. The Nginx config in `icesi-activa-frontend/nginx.conf` already sets `Upgrade`/`Connection` headers. |
| Build is slow every time | Layer cache is intact — only `pom.xml` / `package*.json` changes re-download deps. If you edited those, the first rebuild *will* be slow. |
