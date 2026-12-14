# The Strive · jordicrisol

Private, encrypted page with the COROS data and the Ultra Pirineu 2027 challenge.
Cost: €0 (GitHub Actions + GitHub Pages). Same approach as thinkoclock.eu/infera.

## How it works

1. Every day a GitHub Action (`Strive · Sincronitzar`) reads COROS through its **official OAuth access**. The COROS password never passes through here.
2. Data and access tokens are stored **encrypted** in `_strive/store.enc` (AES-256-GCM, key derived from the password with PBKDF2-SHA256, 600,000 iterations).
3. The page is generated and encrypted with the same password in `jordicrisol/index.html`. The browser decrypts it locally. The page is marked `noindex`.

Nothing is stored in plain text in the repository. `_strive/` is ignored by Jekyll, so it is not published as a web page.

## Setup (once)

1. **Settings → Secrets and variables → Actions → New repository secret**
   - Name: `STRIVE_PASSWORD`
   - Value: a long password (at least 12 characters). It is the password for the page.
2. **Actions → «Strive · Connectar COROS» → Run workflow.** Open the run, go to the «Inicia sessió a COROS» step, click the link and authorise it with your COROS account. You have 10 minutes. It runs the first sync automatically.
3. Open `https://thestrive.run/jordicrisol/` (or `https://jordicrisol.github.io/thestriverun/jordicrisol/` if the domain does not point to GitHub Pages).

If you change `STRIVE_PASSWORD`, delete `_strive/store.enc` and repeat step 2.

## Day to day

- Automatic sync: the food export task (8:30, 12:30, 14:30, 17:30 and 21:00, Barcelona time) pushes data and triggers a full sync; GitHub also runs a backup sync at 23:00.
- Force it now: Actions → «Strive · Sincronitzar» → Run workflow (optionally with a date to re-read from).
- Profile and challenge (phases, Montsec date, readiness criteria): `src/profile.ts`.

## Development

```bash
cd _strive && npm ci
npm test && npm run typecheck
STRIVE_PASSWORD=… DEV=1 npm run build   # unencrypted page in _strive/dist (git-ignored)
```
