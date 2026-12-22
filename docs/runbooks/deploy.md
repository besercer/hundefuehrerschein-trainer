# Deployment-Runbook — Hundeführerschein-Trainer

> Beispiel für einen eigenen Linux-Server: Docker-Container an `127.0.0.1:3007`,
> davor Host-nginx als Reverse-Proxy + Let's Encrypt.
> `hundefuehrerschein.example.com` überall durch die eigene Domain ersetzen.

## Architektur

```
Browser ──HTTPS──> Host-nginx (:443, hundefuehrerschein.example.com)
                      └─ proxy_pass ─> 127.0.0.1:3007  (Docker-Container, nginx:alpine, statische PWA)
```

- App-Container: `Dockerfile` (multi-stage: Vite-Build → nginx serviert `dist/`), intern Port 80.
- `docker-compose.prod.yml`: bindet `127.0.0.1:3007:80`, `restart: unless-stopped`.
- Container-internes nginx: `nginx.conf` (SPA-Fallback, Asset-Caching).
- Host-nginx-Vhost: `deploy/nginx-hundefuehrerschein.conf`.

## Voraussetzungen (einmalig)

1. **DNS:** A-Record (und ggf. AAAA) der Domain auf den Server.
2. **SSH-Zugang** als User mit sudo (für nginx/certbot).
3. Docker mit Compose-Plugin, nginx und certbot.

## Erst-Setup (einmalig, auf dem Server)

```bash
# 1. App-Verzeichnis + Repo
sudo mkdir -p /opt/apps/hundefuehrerschein
sudo chown "$USER":"$USER" /opt/apps/hundefuehrerschein
cd /opt/apps/hundefuehrerschein
git clone https://github.com/besercer/hundefuehrerschein-trainer.git repo
cd repo

# 2. Container bauen + starten (localhost:3007)
docker compose -f docker-compose.prod.yml up -d --build
curl -fsS http://127.0.0.1:3007/ >/dev/null && echo "Container OK"

# 3. nginx-Vhost installieren (HTTP-only)
sudo cp deploy/nginx-hundefuehrerschein.conf /etc/nginx/sites-available/hundefuehrerschein.conf
sudo ln -sf /etc/nginx/sites-available/hundefuehrerschein.conf /etc/nginx/sites-enabled/hundefuehrerschein.conf
sudo nginx -t && sudo systemctl reload nginx

# 4. TLS-Zertifikat (ergänzt automatisch den 443-Block + Redirect, reloadet nginx)
sudo certbot --nginx -d hundefuehrerschein.example.com --non-interactive --agree-tos -m you@example.com --redirect

# 5. Verifikation
curl -I https://hundefuehrerschein.example.com
```

## Update-Deploy (bei jeder neuen Version)

```bash
cd /opt/apps/hundefuehrerschein/repo
./deploy/deploy.sh
```
Das Skript macht `git pull` → `docker compose up -d --build` → Healthcheck.

## Rollback

```bash
cd /opt/apps/hundefuehrerschein/repo
git log --oneline -5            # gewünschten Commit finden
git checkout <commit>
docker compose -f docker-compose.prod.yml up -d --build
```

> Falls 3007 belegt ist: Port in `docker-compose.prod.yml` **und** im nginx-Vhost (`proxy_pass`) gemeinsam ändern.

## Optional: Auto-Deploy via GitHub Actions (Push-to-Deploy)

Muster wie `growshop`: Workflow (`workflow_dispatch` + push auf `main`) verbindet sich per SSH
und ruft `deploy/deploy.sh` über `sudo -n` auf. Voraussetzung: eigener Deploy-Key auf dem Server
(in `authorized_keys` mit `command=`-Restriction) + Repo-Secrets `DEPLOY_HOST`, `DEPLOY_USER`,
`DEPLOY_PORT`, `DEPLOY_SSH_KEY_B64`. Bewusst noch nicht aktiviert (aktuell manueller Deploy durch Betreiber).

## TLS-Renewal

certbot installiert einen systemd-Timer (`certbot.timer`) → automatische Erneuerung. Prüfen:
```bash
sudo certbot renew --dry-run
systemctl list-timers | grep certbot
```
