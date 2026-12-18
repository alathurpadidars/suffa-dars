# SUFFA dev server

One computer that holds the **development** database and file storage for the whole team ([ADR 0010](../../docs/decisions/0010-local-first-development.md)). Developers run the web app and API on their own machines and connect to this computer over **Tailscale**.

| Service | Port | Used for |
|---|---|---|
| PostgreSQL 18 | 5432, or `POSTGRES_PORT` | One database per developer (`suffa_<name>`) plus `suffa_shared` |
| MinIO | 9000 (API), 9001 (console) | S3-compatible storage: notes PDFs, images, voice notes, video masters |
| Mailpit | 1025 (SMTP), 8025 (inbox) | Catches every email the apps send, so nothing reaches real people |
| Shared dev app | 443, 8443, 10000 (HTTPS) | The website, API and sign-in emulator from `main`, always running for the whole team: [`shared-app/`](shared-app/README.md) (D-31) |

Recorded video is not stored here. It lives in the **development** Cloudflare Stream account ([ADR 0011](../../docs/decisions/0011-cloudflare-stream.md)).

## Rules

1. **Seed and test data only.** No real student names, phone numbers or payments, ever.
2. **Reachable through Tailscale only.** Services listen on `127.0.0.1`; nothing is opened on the Wi-Fi or the internet.
3. **One Tailscale account per person.** Never share a login. Remove a developer from the tailnet the day they leave the team.
4. **`.env`, `developers/` and `backups/` never leave this computer** except a developer's own settings file, sent privately.
5. Not for production. Production runs in the cloud with Amazon S3.

## 1. Set up the server (once, by the dev server admin)

Needs Docker (Docker Desktop, OrbStack or Docker Engine) and Tailscale.

```bash
git clone https://github.com/NavarMP/suffa-dars.git
cd suffa-dars/infra/dev-server
cp .env.example .env
# edit .env: set POSTGRES_ADMIN_PASSWORD and MINIO_ROOT_PASSWORD,
#            each to the output of `openssl rand -hex 24`
# if this computer already runs a PostgreSQL on port 5432, also set POSTGRES_PORT=5433
docker compose up -d
docker compose ps          # postgres should become "healthy"
```

The server refuses to start while either password is empty. That is on purpose: there are no default passwords.

**MinIO image.** MinIO stopped publishing its own community images in October 2025, so the compose file uses Chainguard's free build of the same server (`cgr.dev/chainguard/minio`, no login needed). Once it runs, pin it in `.env` so that every restart uses the same build:

```bash
docker image inspect cgr.dev/chainguard/minio:latest --format '{{index .RepoDigests 0}}'
# put the printed value in .env as MINIO_IMAGE=...
```

Known to work with this setup, checked on 11 Dec 2026:

| Image | Digest |
|---|---|
| `cgr.dev/chainguard/minio` (MinIO `RELEASE.2026-12-10T19-06-49Z`) | `sha256:1d62b9f15204c202bb495aab15a1ab9e07b436cb14a9b31fc2934efe36166bfe` |
| `cgr.dev/chainguard/minio-client` | `sha256:f48b84840a72e5adb4b3ef050b6c6401a2cb8575af3e69bff6aac388a8e658c4` |

> MinIO's community edition is no longer maintained upstream. It is fine for development data behind Tailscale. Do not expose it to the internet and do not use it in production.

### On Windows

The current dev server is a Windows PC.

- Install Docker Desktop and Git for Windows, and run every command on this page in **Git Bash**, not PowerShell. The scripts are stored with Unix line endings on purpose (`.gitattributes`); do not re-save them with an editor that changes that.
- **After a restart or a power cut, someone must sign in to Windows** before the services come back, because Docker Desktop starts with the user, not with the computer. Turn on Docker Desktop → Settings → General → **Start Docker Desktop when you sign in**. Tailscale itself can keep running without a sign-in ("Run unattended" in its menu).
- **Disk space.** All data lives inside Docker's disk image, which is on `C:` by default. If `C:` is small, move it: Docker Desktop → Settings → Resources → Advanced → **Disk image location**.
- Keep this checkout inside your own user folder (`C:\Users\<you>\…`). The settings files in `developers/` are protected by that folder's Windows permissions; the scripts cannot restrict them further on a Windows disk.
- Turn off sleep while the computer is plugged in.

## 2. Publish it to the team with Tailscale

### 2.1 Name

The docs and the generated settings files call this machine **`suffa-dev`**. In the Tailscale admin console, turn on **MagicDNS**, then open Machines → this machine → **Edit machine name** and set `suffa-dev`. A name that was set in the admin console cannot be changed from the command line.

In the same menu, turn on **Disable key expiry** for this machine. Otherwise its Tailscale login runs out after about six months and every developer loses the server until someone signs in again.

If the machine keeps another name for now, put that name in `.env` as `DEV_SERVER_HOST` **before** adding developers. After a later rename, run `add-developer.sh` again for each developer and send the new files.

### 2.2 Forward the ports

These settings survive a restart. Use `127.0.0.1`, not `localhost`: on Windows `localhost` can mean the IPv6 address, where a different program may be listening.

```bash
tailscale serve --bg --tcp=5432 tcp://127.0.0.1:5432   # PostgreSQL: write your POSTGRES_PORT on both sides if it is not 5432
tailscale serve --bg --tcp=9000 tcp://127.0.0.1:9000   # MinIO API
tailscale serve --bg --tcp=9001 tcp://127.0.0.1:9001   # MinIO console
tailscale serve --bg --tcp=1025 tcp://127.0.0.1:1025   # Mailpit SMTP
tailscale serve --bg --tcp=8025 tcp://127.0.0.1:8025   # Mailpit inbox
tailscale serve status
```

On a Mac, if the `tailscale` command is not found, use `/Applications/Tailscale.app/Contents/MacOS/Tailscale`. `tailscale serve` shares inside the tailnet only. To stop sharing a port, repeat its command with `off` at the end. Never run `tailscale serve reset` on this computer: it removes all five.

### 2.3 Limit what members can reach (do this before you invite anyone)

Unless you have changed it, a tailnet's access policy lets **every member reach every device on every port**. An invited developer could then reach your other computers and every other program on this one, and the Mailpit inbox has no password.

In the Tailscale admin console open **Access controls** and replace the allow-everything rule with rules like these. Keep any other sections that are already in your policy file.

```jsonc
{
  "groups": {
    // every developer's Tailscale login
    "group:suffa-devs": ["first.developer@example.com", "second.developer@example.com"]
  },
  "hosts": {
    // this computer's Tailscale address: run `tailscale ip -4` on it
    "suffa-dev": "100.x.y.z"
  },
  "grants": [
    // The owner and admins keep full access.
    { "src": ["autogroup:owner", "autogroup:admin"], "dst": ["*"], "ip": ["*"] },
    // Each member reaches their own devices, for example phone to laptop.
    { "src": ["autogroup:member"], "dst": ["autogroup:self"], "ip": ["*"] },
    // Developers reach the dev server on the development ports only.
    {
      "src": ["group:suffa-devs"],
      "dst": ["suffa-dev"],
      "ip": ["tcp:5432", "tcp:9000", "tcp:9001", "tcp:1025", "tcp:8025"]
    }
  ]
}
```

Write your `POSTGRES_PORT` in place of `5432` if it is different. Access is denied unless a rule allows it, so anything not listed here is closed. After saving, check from a developer's laptop that the database answers and that another port on this computer does not.

### 2.4 Invite the developers

Invite each developer to the tailnet by email (free plan: up to 6 users), and add their login to `group:suffa-devs`.

## 3. Add a developer

```bash
./scripts/add-developer.sh ahmad
```

This creates the role and database `suffa_ahmad` and the storage bucket `suffa-ahmad`, and writes `developers/ahmad.env`. The password is not printed. Send that file to the developer privately. Running the script again for the same name gives them a new password and keeps their data. The name `admin` is reserved.

Run it once with the name `shared` for the demo environment.

Developers share one storage key that can read and write buckets but cannot administer MinIO. Create it once:

```bash
./scripts/add-storage-key.sh
```

It writes `developers/minio-shared-key.env`. Send it privately together with each developer's own file, and keep a copy in the password manager.

For any other MinIO job, use the client container. No `mc` program is needed on this computer, and it signs in from `.env`:

```bash
docker compose run --rm mc ls suffa            # list the buckets
```

## 4. On each developer's machine

1. Install Tailscale and sign in with **your own** account (accept the invitation first).
2. Check the connection: `ping suffa-dev`.
3. Put the lines from your settings file and from the shared storage key file into `.env` at the root of your `suffa-dars` checkout.
4. `pnpm db:migrate && pnpm db:seed`, then `pnpm dev`.

Test emails appear at `http://suffa-dev:8025`. The MinIO console is at `http://suffa-dev:9001`.

Your database is yours: reset it whenever you like. Never point your `.env` at another developer's database.

## 5. Webhooks and phones

Razorpay, Cloudflare Stream and WhatsApp send webhooks to a public HTTPS address. While you test one, open your local API to the internet with **Tailscale Funnel** on **your own machine**, never on the dev server, and close it when you finish:

```bash
tailscale funnel 4000      # prints https://<your-machine>.<tailnet>.ts.net ; Ctrl+C stops it
```

While it runs, **your whole local API is reachable from the internet**. Run it only for the minutes of the test, only with seed data in your database, and use the address only in the provider's **test** settings.

Better, publish only the webhook path ([13](../../docs/13-backend-api.md) puts webhooks under `/v1/webhooks`):

```bash
tailscale funnel --set-path=/v1/webhooks http://127.0.0.1:4000/v1/webhooks
```

The first time you use this form, send a test webhook from the provider and check in your API log that it arrives with its full path. If it does not, fall back to the plain command for that test and tell the tech lead.

To test the Android app on a real phone, install Tailscale on the phone with your own account and share your API inside the tailnet over HTTPS:

```bash
tailscale serve --bg 4000        # https://<your-machine>.<tailnet>.ts.net, tailnet only
tailscale serve --bg 4000 off    # when you finish
```

## 6. Backups

```bash
./scripts/backup.sh        # dumps every database to backups/, keeps 7 days
```

Schedule it nightly.

- **Linux or macOS:** cron at 02:00, `0 2 * * * /full/path/to/infra/dev-server/scripts/backup.sh`.
- **Windows:** there is no cron. In Task Scheduler create a daily task with the program `C:\Program Files\Git\bin\bash.exe` and the arguments `-lc "/c/Users/<you>/<checkout>/infra/dev-server/scripts/backup.sh"`, set to run when you are signed in (Docker is not running otherwise).

A failed run leaves no file behind, so every file in `backups/` is a complete dump.

Restore on a fresh server:

```bash
gunzip -c backups/suffa-dev-YYYYMMDD-HHMM.sql.gz | docker compose exec -T postgres psql -U suffa_admin -d postgres
```

It prints two errors that are harmless: the role `suffa_admin` and the database `suffa_shared` already exist on a fresh server.

## 7. Moving the dev server to another computer

1. Run a backup and copy `backups/`, `.env` and `developers/` to the new computer (USB drive or `scp` over Tailscale, not chat).
2. Follow sections 1 and 2 there, then restore the backup.
3. In the Tailscale admin console, rename the old machine and give the name `suffa-dev` to the new one, and put the new machine's address in the access rules (section 2.3). Nobody has to change their `.env`.

## Troubleshooting

| Problem | Fix |
|---|---|
| `ping suffa-dev` fails | Is Tailscale connected on both machines? Is MagicDNS on? Is the server awake (disable sleep while plugged in)? Is the machine really named `suffa-dev` (section 2.1)? |
| Nothing answers after the server was restarted | On Windows someone must sign in first, then Docker Desktop starts the services (section 1, "On Windows") |
| The name answers to `ping` but the database port does not | The access rules (section 2.3) do not list your login or the port, or the `tailscale serve` line for that port is missing: `tailscale serve status` on the server |
| `required variable … is missing a value` | A password in `.env` is still empty (section 1) |
| `password authentication failed` | Ask the admin to run `add-developer.sh <you>` again and send the new file |
| `port is already allocated` on the server | Another PostgreSQL is using 5432: set `POSTGRES_PORT=5433` in `.env`, run `docker compose up -d` again, use 5433 in the `tailscale serve` command and the access rules, and re-run `add-developer.sh` for each developer so their settings files carry the new port |
| Migrations fail after pulling `main` | Your database is behind or has old experiments: `pnpm db:reset` (drops and rebuilds **your** database) |
| Uploads fail with `SignatureDoesNotMatch` | `S3_FORCE_PATH_STYLE=true` and `S3_REGION=us-east-1` must be set for MinIO |
