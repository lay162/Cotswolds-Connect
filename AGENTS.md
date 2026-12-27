# Agent instructions — Cotswolds Connect

## Source of truth

- **Repository:** [lay162/Cotswolds-Connect](https://github.com/lay162/Cotswolds-Connect)
- **Work directory:** `/agent/repos/Cotswolds-Connect` only. Do not commit project code in other workspace folders (for example temporary New Project repos).
- **One remote:** push only to `origin` (GitHub). Do not add second remotes or mirror the same commits to Cursor temporary repos.

## No duplications

- **One copy of the project:** never scaffold or copy the app into both this repo and another workspace folder. If this repo already has a file or feature, extend it — do not recreate it elsewhere.
- **Read before adding:** search the repo for existing components, routes, and utilities before creating new ones with similar names or behaviour.
- **Git history:** one logical change → one commit when practical; avoid back-to-back commits that repeat the same fix. Pull (`git pull origin main`) before starting work if GitHub may have moved ahead (for example after local edits).
- **Dependencies:** do not commit duplicate lockfiles or nested copies of the same project inside subfolders unless the user explicitly asked for a monorepo layout.

## Git — do not lose progress

After any meaningful change (features, config, docs, fixes):

1. `git status` — confirm you are in this repo and on `main` (unless the user asked for a branch).
2. Stage and commit with a clear message.
3. **`git push -u origin main`** (or push the branch you are on). Retries on network failure: up to 4 times with backoff (4s, 8s, 16s, 32s).

Before ending a turn where files changed:

- Working tree must be **committed and pushed**, or explicitly blocked by the user (for example WIP they asked to keep local).
- If push fails, diagnose (auth, conflicts, network), fix, and push — do not leave the user thinking work is saved on GitHub when it is not.

## Pull requests

Open PRs only when the user asks. Default workflow is commit and push directly to `main`.