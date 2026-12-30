# DUHAHE.ONLINE — Project Progress

> Owner: Partner 2 (Backend, Database, Payments, Security, Deployment)
> Stack: Node.js + Express · Supabase PostgreSQL/Auth/Storage · Vue.js (Partner 1) · AfriPay Credits · Zod · Vitest · OpenAPI
> Repository: https://github.com/busi9970-hub/duhahe-online (public, default `main`) ✅

Last updated: 2026-12-30

---

## Status legend

| Mark | Meaning |
|------|---------|
| ✅ | Completed and verified |
| 🟡 | In progress |
| ⛔ | Blocked — needs Partner 2 manual action |
| ⬜ | Not started |

---

## Phase One — Environment inspection ✅ (2026-12-30)

| # | Check | Result |
|---|-------|--------|
| 1 | Current project directory | `C:\Users\Temoin` — no pre-existing project files; work created under `C:\Users\Temoin\duhahe-online` |
| 2 | Node.js / npm | `v24.14.1` / `11.11.0` ✅ |
| 3 | Git | `2.53.0.windows.2` ✅, credential helper = `store` |
| 4 | OpenCode skills | `browser`, `opencode`, `report` |
| 5 | Browser automation | ✅ available (in-app Chromium via `browser` skill) |
| 6 | MCP tools | `rune` (OpenCode UI) connected; no GitHub/Supabase MCP servers |
| 7 | GitHub CLI | ❌ not installed. GitHub REST API access verified with stored token (user `JirehFaith`) |
| 8 | Supabase CLI | `2.105.0` ✅ but **not authenticated** — requires `supabase login` |
| 9 | Existing project files | none related to duhahe.online |
| 10 | Missing dependencies | none installed yet (backend `package.json` not yet created) |

**Evidence:** `node --version`, `npm --version`, `git --version`, `supabase --version`, `supabase projects list` (auth error), `git credential fill` + `GET /api.github.com/user` → `LOGIN OK: JirehFaith`.

**Notes / limitations**
- `gh` CLI is absent; repository creation will use the browser skill (GitHub web UI) or the REST API with the stored token.
- The stored GitHub token returned an empty `X-OAuth-Scopes` header (likely a fine-grained token). Repository creation will be verified before claiming success.

---

## Phase Two — GitHub repository ✅ (2026-12-30)

**Repository:** https://github.com/busi9970-hub/duhahe-online — **public**, default branch `main`

| Item | Status | Evidence |
|------|--------|----------|
| Visibility confirmed with Partner 2 | ✅ | Public (chosen in UI) |
| Repository created | ✅ | `POST /user/repos` → `CREATED: busi9970-hub/duhahe-online [public] default=main` |
| README.md | ✅ | Tracked, 100+ lines |
| .gitignore | ✅ | Excludes `.env*` (except `.env.example`), `node_modules`, `coverage`, `secrets/` |
| Initial project structure | ✅ | `backend/src/{config,controllers,middleware,routes,services,validators,utils}`, `backend/tests/{unit,integration}`, `database/migrations`, `database/seeds`, `docs/` |
| Local → remote connected | ✅ | `origin` → `https://github.com/busi9970-hub/duhahe-online.git` |
| Branches `main`, `develop`, `backend`, `frontend` | ✅ | All 4 exist locally and remotely at `91b1713` |
| Default branch = `main` | ✅ | API: `default: main`; `refs/remotes/origin/HEAD` → `refs/remotes/origin/main` |
| Initial commit | ✅ | `91b1713 chore: initial project scaffolding` (4 files, 244 insertions) |
| Push | ✅ | `git ls-remote --heads origin` shows all 4 branches |

**Account resolution (important for future work)**
- Three GitHub identities were found on this machine:
  - `gifttemoin` — stored in `~/.git-credentials`, token **expired (401)**
  - `JirehFaith` — stored in Git Credential Manager (system `credential.helper`), token **valid**, but **no push access** to this repo
  - `busi9970-hub` — PAT provided by Partner 2 on 2026-12-30, token **valid**, `push: true` ✅ **← this is the working account**
- Git credential resolution: system-level GCM is consulted *first* and returns `JirehFaith`, which caused a `403 Permission denied`. Fixed by passing `-c credential.helper=` (reset) plus a repo-local store file **outside the repo**: `C:\Users\Temoin\.git-credentials-duhahe`.
  - Working push invocation (both overrides are required on this machine):
    ```powershell
    git -c http.postBuffer=1048576 `
        -c credential.helper= `
        -c "credential.helper=store --file=C:/Users/Temoin/.git-credentials-duhahe" `
        push -u origin main develop backend frontend
    ```
    - `http.postBuffer=1048576` — neutralises the global `http.postBuffer=524288000`,
      which otherwise fails with `Out of memory, malloc failed (tried to allocate 524288000 bytes)`
      and `send-pack: unexpected disconnect while reading sideband packet`.
    - `credential.helper=` — resets the helper list so system-level Git Credential Manager
      (which returns `JirehFaith`, no push access) is not consulted.
- The token is stored only in the OS filesystem credential file (not tracked by git) and in `.gitignore`-protected paths. It was never written into a committed file.

**Leftovers / follow-ups**
- ⛔ `https://github.com/gift-temoin/duhahe-online` was created earlier in the browser before the account conflict was resolved. It is an empty public repo. **Deletion requires Partner 2 approval** (destructive).
- ⚠️ Global git config has `http.postBuffer = 524288000`, which produced `Out of memory, malloc failed` during `git remote set-head -a`. Not fatal (push succeeded), but should be reset to the default `1m` — **needs Partner 2 approval** to change global config.

## Phase Three — Supabase database ⬜

- [ ] Supabase CLI login / project creation (manual auth required)
- [ ] 18 tables, FKs, indexes, constraints, timestamps
- [ ] RLS policies + permissions
- [ ] Migrations in `database/migrations/`
- [ ] Dev seed data
- [ ] `docs/DATABASE.md`

## Phase Four — Backend architecture ⬜
## Phase Five — Auth & authorization ⬜
## Phase Six — REST API modules ⬜
## Phase Seven — AfriPay Credits integration ⬜ (blocked on official docs + merchant credentials)
## Phase Eight — Supabase Storage ⬜
## Phase Nine — Security review ⬜
## Phase Ten — Frontend API contract (`docs/API.md`) ⬜
## Phase Eleven — Automated tests ⬜
## Phase Twelve — Deployment ⬜
## Phase Thirteen — Documentation set ⬜

---

## Outstanding manual tasks for Partner 2

1. ~~GitHub repository visibility confirmation~~ — ✅ resolved: **public**, repo `busi9970-hub/duhahe-online`.
2. ~~GitHub authentication~~ — ✅ resolved with a PAT for `busi9970-hub`.
3. Supabase account login (browser) and project creation approval. ⬜ **NEXT**
4. Supabase CLI login (`supabase login`) or access token. ⬜
5. AfriPay Credits merchant credentials + official documentation access. ⬜
6. Deployment platform account (Vercel or alternative) and Namecheap DNS access. ⬜
7. **Approve or reject deletion** of the abandoned empty repo `gift-temoin/duhahe-online` (created before the account conflict was found). 🆕
8. **Approve or reject** resetting global `http.postBuffer` from `524288000` back to default — it causes `malloc failed` errors on some git network operations. 🆕
9. **Choose hosting platform** (Vercel has commercial-use and free-tier limits for a Node.js backend — analysis pending in Phase Twelve).
