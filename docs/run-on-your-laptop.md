# Run SUFFA on your laptop

**For every developer, in plain words.** Follow this once, from top to bottom. It takes under an hour. At the end, your laptop runs:

- the **website** at <http://localhost:3000>. Its home, course and fee pages always show the courses and plans from the API below; the other screens (sign-in, the student area, admin) use the API when `NEXT_PUBLIC_API_MODE=http`, and sample data otherwise.
- the **API** at <http://127.0.0.1:4000>, with the real courses and plans from the team's shared database,
- the **sign-in emulator**, a stand-in for Firebase, so you can sign in with a made-up phone number. No SMS and no cost.

The team's shared database, the file storage and the test mailbox live on the **dev server**. Everyone sees the same data, so `pnpm db:reset` is refused there; never delete data someone else may be using. That's Ramshad's computer, `ramshad-pc`, which your laptop reaches over **Tailscale**, a private network for the team. Nothing on your laptop touches real students or real money.

> **Using Claude or another AI agent?** It can do steps 1, 2, 3, 5, 6 and 7 for you: say "Set up my laptop with docs/run-on-your-laptop.md". **Do step 4 yourself.** Your settings file holds your passwords, and an agent must never read it, and you must never paste it into a chat.

## Before you start: what you need from the project lead

- [ ] **Tailscale** signed in with the team's shared Tailscale account (the project lead signs you in).
- [ ] The team's **settings file** `shared.env` (everyone uses the same database, decision log D-24), and the **storage key file** `minio-shared-key.env`. The project lead sends both privately, never in a group chat.
- [ ] Access to the **`alathurpadidars` organisation on GitHub**.

## 1. Install the programs (once)

| Program | What it is for | Windows | Mac |
|---|---|---|---|
| **Git** | Gets the code and saves your changes | <https://git-scm.com/download/win>. It also installs **Git Bash**, a terminal you can use for every command on this page | Open Terminal and type `git --version`; the Mac offers to install it |
| **Node.js 26** | Runs the website and the API | <https://nodejs.org>: download the installer for **version 26** | The same, the macOS installer |
| **pnpm** | Installs the project's building blocks and runs its commands | After Node.js, in a new terminal: `npm install -g pnpm@12` | The same |
| **Tailscale** | Reaches the dev server | <https://tailscale.com/download> | The same |
| **VS Code** (optional) | Reading and editing files | <https://code.visualstudio.com> | The same |

Check that it worked. Close the terminal, open a new one, and type:

```bash
node --version    # v26.something
pnpm --version    # 12.something
```

pnpm switches itself to the exact version the project uses. You don't need to match it by hand.

You do **not** need Java, Docker or a Firebase account on your laptop.

## 2. Join the team network

1. Open Tailscale and sign in with the account the invitation was sent to.
2. In a terminal: `ping ramshad-pc` (on a Mac: `ping -c 3 ramshad-pc`). You should see replies.

No replies? Check that Tailscale says "Connected", and ask Ramshad whether his computer is switched on.

## 3. Get the code

Pick a folder for your projects. In a terminal, go into that folder and run:

```bash
git clone https://github.com/alathurpadidars/suffa-dars.git
cd suffa-dars
pnpm install
```

`pnpm install` takes a few minutes the first time. GitHub Desktop works too: "Clone a repository", then open a terminal in the folder and run `pnpm install`.

## 4. Your settings (do this yourself)

1. Copy the template to your own settings file:
   - Mac or Git Bash: `cp .env.example .env`
   - Windows Command Prompt: `copy .env.example .env`
2. Open `.env` in VS Code or Notepad. It is in the `suffa-dars` folder. On a Mac, press Cmd+Shift+. to see files that start with a dot.
3. In the part **"Your lines from the dev server"**, replace each line with the line of the same name from your settings file: `DATABASE_URL`, `S3_ENDPOINT`, `S3_BUCKET` and so on. Also replace `SMTP_URL` further down.
4. Fill in `S3_ACCESS_KEY_ID=` and `S3_SECRET_ACCESS_KEY=` from `minio-shared-key.env`.
5. Save. Leave the other lines as they are.

`.env` stays on your laptop. Git ignores it, so it is never uploaded. Never send it to anyone or paste it into a chat. If you think someone saw it, tell the project lead and they will make you a new one.

## 5. Check the connections

```bash
pnpm services:check
```

You should see:

```
✓ Database: suffa_yourname on ramshad-pc
✓ Storage: bucket suffa-yourname: upload, download and delete work
✓ Email: sent a test email; open http://ramshad-pc:8025 to see it
✗ Sign-in emulator: …
```

Sign-in shows ✗ until you start it in step 7. That's expected. Any other ✗ line says what to fix; the common ones are in "When something goes wrong" below. These lines never show your passwords, so you can share them when asking for help.

Open <http://ramshad-pc:8025> to see the test email. That's **Mailpit**, the team's test mailbox: emails from your laptop land there and never reach a real inbox.

## 6. Fill your database

```bash
pnpm db:migrate   # creates the tables
pnpm db:seed      # adds the courses, plans, lessons, roles, demo staff and demo students
```

They refuse any database that is not on the dev server or your laptop. Running them again is safe: they only add what is missing. The demo people and their made-up numbers are listed in [packages/db/README.md](../packages/db/README.md#demo-people).

## 7. Start everything

You need two terminal windows, both in the `suffa-dars` folder.

**Window 1, the sign-in emulator.** Leave it running:

```bash
pnpm dev:auth
```

Wait for "All emulators ready".

**Window 2, the website and the API:**

```bash
pnpm dev
```

Now open:

- <http://127.0.0.1:4000/v1/courses>: the four courses as data, from your database
- <http://127.0.0.1:4000/docs>: every API address, and you can try each one
- <http://127.0.0.1:4000/readyz>: should say the database, storage and email are ready
- <http://localhost:3000>: the website

Run `pnpm services:check` again: all four lines are ✓ now.

**Try signing in.** In a third window:

```bash
pnpm auth:token +919999000001
```

It signs in that made-up number on the emulator and prints a command. Run that command: it shows the new account the API made for that number.

To be one of the demo people instead, use their number, for example `pnpm auth:token +910000000107` for the demo admin or `pnpm auth:token +910000000203` for a student who has paid.

**Try a test payment** (once the Razorpay test keys are in your `.env`). Pay on the website with one of [Razorpay's test cards](https://razorpay.com/docs/payments/payments/test-card-details/). The payment stays "waiting", because Razorpay's confirmation (its webhook) goes to the internet, not to your laptop. Send it to your laptop yourself:

```bash
pnpm pay:confirm          # lists the payments waiting, newest first
pnpm pay:confirm <id>     # confirms one: it turns paid, the course opens, the emails go to Mailpit
```

The database is shared by the whole team, so confirm only your own payment.

**Check the whole admission in one minute.** With both windows running:

```bash
pnpm check:admissions
```

It makes a new made-up student ("Check student 1234") and takes them through everything: signing in by phone and by email code, the form, the privacy policy, enrolling, paying with Razorpay test mode and confirming it, the receipt email in Mailpit, and what the staff pages show (including that staff without women's-track permission can't see her). You see one line per step: ✓ means it works, ✗ says what to fix, ○ means it was skipped (for example, payment steps until the Razorpay test keys are in `.env`). It needs the demo staff from `pnpm db:seed`. Each run makes a new check student, so you can run it as often as you like.

To stop everything, press **Ctrl+C** in each window.

## Every day

```bash
pnpm sync         # the newest code, and new building blocks if any (your agent does this for you)
pnpm db:migrate   # new tables, if any (pnpm sync tells you when)
```

Then start the two windows as in step 7. The database is shared by the whole team (decision log D-24), so `pnpm db:reset` is refused on it: if something looks wrong, ask the project lead before deleting anything.

## When something goes wrong

| What you see | What to do |
|---|---|
| `ping ramshad-pc` gets no reply, or services:check says "Cannot reach … Is Tailscale on?" | Turn on Tailscale. Ask Ramshad whether his computer and Docker are running |
| `pnpm` or `node` is "not found" | Close the terminal and open a new one. On Windows, restart once after installing |
| `node --version` is not v26 | Install Node.js 26 from <https://nodejs.org> |
| "The bucket … does not exist" | `S3_BUCKET` in `.env` must match your settings file exactly |
| "The storage keys were refused" | Copy the two lines from `minio-shared-key.env` again, with no spaces around `=` |
| "Email is not set up" | `SMTP_URL` is missing from `.env` |
| A `db:` command says it refuses the database | `DATABASE_URL` must point at `ramshad-pc`. Copy the line from your settings file again |
| "Port 3000 (or 4000, 9099) is already in use" | Something is still running in another window. Close it, or press Ctrl+C there |
| `pnpm install` mentions "minimumReleaseAge" | A building block is too new to trust yet. Don't switch the safety setting off: ask your agent to choose an older version |
| Anything else | Ask your agent and paste the error (never your `.env`). Or ask the project lead |

More detail for the curious: [`apps/api/README.md`](../apps/api/README.md) (the API), [`packages/db/README.md`](../packages/db/README.md) (the database) and [working with AI](working-with-ai.md) (how to work on a task).
