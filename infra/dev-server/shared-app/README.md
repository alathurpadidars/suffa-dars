# Shared dev app

One always-running copy of the SUFFA website and API for the whole team, on the dev server, over Tailscale only (decision log D-31, issue #111). It runs `main` against the shared database (D-24). Developers still run their own branch on their laptop with `pnpm dev`; this copy is for trying `main` without running anything. It is not staging or production (D-25).

| What | Address (tailnet only) | On the dev server |
|---|---|---|
| Website | `https://<SHARED_APP_HOST>` | `127.0.0.1:3100` |
| API | `https://<SHARED_APP_HOST>:8443` | `127.0.0.1:4100` |
| Sign-in emulator | `https://<SHARED_APP_HOST>:10000` | `127.0.0.1:9199` |

`<SHARED_APP_HOST>` is the dev server's full Tailscale name (`<machine>.<tailnet>.ts.net`). Everything is HTTPS because the sign-in cookie is `Secure` and an `https` page may not call an `http` address; `tailscale serve` provides the certificate. Test emails still arrive in Mailpit (port 8025), and test payments are confirmed with `pnpm pay:confirm` against this API.

## How it works
- **Images:** GitHub Actions builds three images from `main` ([`shared-app-images.yml`](../../../.github/workflows/shared-app-images.yml), [`Dockerfile`](Dockerfile)) and publishes them as `ghcr.io/alathurpadidars/suffa-dars/shared-{api,web,auth}`, tagged `main` and `sha-<commit>`. The dev server never builds: it has too little free memory.
- **No secrets in images.** The API reads `.env` in this folder (copied from `.env.example`). The website's build holds placeholder addresses that [`web-start.sh`](web-start.sh) replaces with `SHARED_APP_HOST` when it starts.
- **Same settings as a laptop.** Inside the API container, `ramshad-pc` points back at the dev server (`host-gateway`), so `DATABASE_URL`, `S3_*` and `SMTP_URL` are the same lines as in `developers/shared.env`.
- **Always on:** `restart: unless-stopped`, so a crash or a Windows sign-in brings it back. Memory caps (384 + 256 + 320 MB) keep it inside Docker's limit next to PostgreSQL, MinIO and Mailpit.
- **Test accounts survive restarts:** the emulator saves them to the `authdata` volume when it stops ([`auth-start.sh`](auth-start.sh)).

## Set up (once, on the dev server, in Git Bash)
1. The database, storage and email must be running (`../README.md`).
2. HTTPS certificates: in the Tailscale admin console, **DNS** → turn on **MagicDNS** and **HTTPS Certificates**.
3. Settings: `cp .env.example .env`, then fill it in. `SHARED_APP_HOST` is `tailscale status --json` → `Self.DNSName` without the final dot. Copy `DATABASE_URL`, `S3_*` and `SMTP_URL` from `../developers/shared.env` and `../developers/minio-shared-key.env`. Never paste these in a chat.
4. Images: the first time a package is published it is private. On GitHub, signed in as `alathurpadidars`: **Packages** → each `shared-…` package → **Package settings** → **Change visibility** → Public (it holds only code that is already public). Or sign in once with `docker login ghcr.io`.
5. Start: `docker compose pull && docker compose up -d`, then `docker compose ps` shows three services `Up`.
6. Share it on the tailnet:
   ```bash
   tailscale serve --bg --https=443   http://127.0.0.1:3100    # website
   tailscale serve --bg --https=8443  http://127.0.0.1:4100    # API
   tailscale serve --bg --https=10000 http://127.0.0.1:9199    # sign-in emulator
   tailscale serve status
   ```
   Never Funnel. These survive a restart.
7. Apply `main`'s migrations to the shared database once: `docker compose run --rm api tsx node_modules/@suffa/db/src/cli/migrate.ts`.

## Everyday
| To… | Run in this folder |
|---|---|
| See if it runs | `docker compose ps` |
| Read its logs | `docker compose logs --tail 100 api` (or `web`, `auth`) |
| Restart it | `docker compose restart` |
| Update to the newest `main` | `docker compose pull && docker compose run --rm api tsx node_modules/@suffa/db/src/cli/migrate.ts && docker compose up -d` |
| Go back to an older build | set `IMAGE_TAG=sha-<commit>` in `.env`, then `docker compose up -d` |

From a laptop, `pnpm shared:status`, `shared:restart`, `shared:update` and `shared:logs` do the same over SSH (issue #112).

## Limits
- If the PC is off, or nobody has signed in to Windows, the app is down; it comes back by itself after sign-in. Nobody can switch the PC on from outside.
- File uploads (MinIO) still use `http://ramshad-pc:9000`, which an `https` page may refuse. Lesson uploads are not part of the admission; fix them with the media work.
