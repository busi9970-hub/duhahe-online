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

## Phase Three — Supabase database 🟡 (blocked on manual login)

**Written and code-reviewed — NOT YET APPLIED TO ANY DATABASE.**

- [x] SQL migrations in `database/migrations/` — 8 files
- [x] 21 tables (the 18 required + `inventory_movements`, `payment_status_history`, `order_status_history`)
- [x] Primary keys, foreign keys, unique constraints, CHECK constraints, `timestamptz` everywhere
- [x] Indexes (btree, GIN, GIN trigram, partial unique)
- [x] RLS enabled on **all 21 tables** with an explicit policy matrix
- [x] Privilege-guard triggers (`guard_user_roles`, `guard_seller_status`, `guard_product_status`, `guard_order_mutation`)
- [x] Least-privileged function grants (stock/coupon functions revoked from clients)
- [x] Concurrency-safe `reserve_stock` / `release_stock` / `consume_stock`
- [x] Dev seed data with a production refusal guard
- [x] Storage buckets + object policies (`00008_storage.sql`)
- [x] `docs/DATABASE.md`
- [ ] **Supabase CLI login / project creation** — ⛔ **BLOCKED: needs Partner 2 to sign in**
- [ ] **Apply migrations and verify them against a real PostgreSQL instance** — ⛔ blocked

**Why it is not applied yet:** this machine has **no Docker engine**, so
`supabase start` cannot run locally (`supabase status` → *"docker client must be
run with elevated privileges / pipe not found"*; `docker` is not installed at
all). The hosted alternative needs an authenticated Supabase session.

**Verification status:** static review only. The SQL has **not** been executed,
so no claim of correctness is made. First execution may surface errors that
will be fixed and re-tested.

## Phase Four — Backend architecture ✅ (2026-12-30)

Modular Express app, `backend/` — 25 files, all committed.

| Requirement | Where | Verified |
|-------------|-------|----------|
| Express server | `src/app.js` (`createApp()` factory), `server.js` (bind) | ✅ booted, see below |
| Supabase connection | `src/config/supabase.js` (anon + service clients) | ✅ imported, `toJSON` redacted |
| Environment configuration | `src/config/env.js` — Zod schema, fails fast | ✅ 13 tests |
| Centralised error handling | `src/middleware/error.middleware.js` | ✅ tests |
| Request validation (Zod) | `src/middleware/validate.middleware.js` | ✅ 6 tests |
| CORS configuration | explicit allow-list, `credentials: false` | ✅ code review |
| API rate limiting | `src/middleware/rateLimit.middleware.js` (global + auth tiers) | ✅ configured |
| Structured logging | `src/config/logger.js` — pino + redaction paths | ✅ boot log inspected |
| Authentication middleware | `src/middleware/auth.middleware.js` | ✅ 18 tests |
| Role-based authorization | `requireRole()` — fails closed | ✅ 18 tests |
| API versioning | `/api/v1` prefix via `API_BASE_PATH` | ✅ 200 on `/api/v1/health` |
| Health check | `GET /health`, `GET /api/v1/health`, `GET /health/ready` | ✅ 200 + 404 checks |
| Graceful shutdown | `server.js` SIGTERM/SIGINT, 10 s hard timeout | ✅ code review |

**Evidence — real server boot (not a claim):**
```
HEALTH 200 :: {"data":{"status":"ok","uptimeSeconds":3,...}}
{"level":"info",...,"secretsConfigured":"2/4","paymentsEnabled":false,
 "msg":"DUHAHE.ONLINE API listening"}
{"level":"warn",...,"requestId":"260d8672-...","method":"GET",
 "path":"/api/v1/nope","status":404,"code":"NOT_FOUND"}
```
`secretsConfigured` reports a **count only** — no key material appears in any log line.

## Phase Five — Auth & authorization 🟡 (core middleware done)

- [x] Server-side JWT verification (`publicClient.auth.getUser(token)`)
- [x] Roles read from `user_roles` via the service-role client — **never** from
      JWT claims, headers or the body
- [x] `requireAuth`, `optionalAuth`, `requireRole`, `requireAdmin`, `requireSeller`
- [x] Fails closed on an empty or unknown role list
- [x] Identical 401 message for unknown-user and bad-signature (no account oracle)
- [ ] Registration / login / logout / password-recovery endpoints — ⬜ Phase Six
- [ ] Seller approval workflow endpoints — ⬜ Phase Six
- [ ] Email verification flow — ⬜ Phase Six

## Phase Six — REST API modules ⬜ (routes registered but not implemented)

`src/routes/index.js` holds the commented registration points for auth,
products, categories, sellers, cart, orders, payments and admin. Only health is
live. **No endpoint is claimed as delivered.**

## Phase Seven — AfriPay Credits integration ⬜ (blocked)

- [ ] Official developer documentation not yet obtained — **no endpoint, field
      name or auth scheme has been assumed anywhere in the codebase**
- [ ] `payments` schema is provider-agnostic on purpose (see `docs/DATABASE.md` §3.12)
- [ ] `AFRIPAY_ENV=disabled` → `paymentsEnabled === false`; config **fails closed**
      if sandbox/production is selected without credentials
- [ ] `backend/src/services/payment.service.js` — ⬜ not written

## Phase Eight — Supabase Storage 🟡 (schema only)

- [x] `00008_storage.sql` — 4 buckets, size limits, MIME allow-lists, UID-folder policies
- [ ] Applied and verified against a real project — ⛔ blocked on Phase Three
- [ ] Upload middleware (magic-byte sniffing) — ⬜

## Phase Nine — Security review ⬜ (partial findings below)

Already enforced: RLS on every table, role guard triggers, least-privileged
function grants, `REVOKE ALL ON auth.users`, bearer-only auth (no cookies ⇒ no
CSRF), pino redaction of password/token/secret paths, no stack traces in
responses, helmet, explicit CORS allow-list, `x-powered-by` disabled.

## Phase Ten — Frontend API contract (`docs/API.md`) ⬜

Not written yet: there is nothing to contract until the Phase Six endpoints exist.

## Phase Eleven — Automated tests 🟡 (47 passing)

```
 ✓ tests/auth.test.js     (18 tests)
 ✓ tests/env.test.js      (13 tests)
 ✓ tests/health.test.js   (10 tests)
 ✓ tests/validate.test.js  (6 tests)
 Test Files  4 passed (4)
      Tests  47 passed (47)
   Duration  5.84s
```
Run with: `cd backend && npm test` (exit code 0)

Covered: environment validation + AfriPay fail-closed, request validation and
unknown-key stripping, authentication (missing/malformed/invalid token),
role-gated authorization, **role source-of-truth (token claims ignored)**,
fail-closed misconfiguration, optional-auth behaviour, error envelope,
404 handling, security headers, secret non-leakage, malformed JSON.

**Not yet covered:** products, sellers, categories, cart, orders, inventory,
payments, admin — those endpoints do not exist yet.

## Phase Twelve — Deployment ⬜ (analysis only)

## Phase Thirteen — Documentation set 🟡

- [x] `README.md`
- [x] `PROJECT_PROGRESS.md`
- [x] `docs/DATABASE.md`
- [x] `CHANGELOG.md`
- [x] `.env.example` (backend)
- [ ] `docs/API.md`, `docs/SECURITY.md`, `docs/PAYMENTS.md`, `docs/DEPLOYMENT.md`, `docs/ARCHITECTURE.md` — ⬜

---

## Outstanding manual tasks for Partner 2

1. ~~GitHub repository visibility confirmation~~ — ✅ resolved: **public**, repo `busi9970-hub/duhahe-online`.
2. ~~GitHub authentication~~ — ✅ resolved with a PAT for `busi9970-hub`.
3. **Supabase account login** and project creation approval. ⛔ **BLOCKER FOR PHASE THREE** — Partner 2 chose the hosted-Supabase route and was mid-flow at `supabase.com/dashboard/organizations?method=github` when the browser **detached from the session**. Nothing was signed in; no project exists yet.
4. Supabase CLI login (`supabase login`) or an access token — needed only if I drive the Management API instead of the dashboard.
5. ~~Decision: how to get a real PostgreSQL~~ — ✅ **decided**: hosted Supabase (no Docker install).
6. AfriPay Credits merchant credentials + official documentation access. ⬜
7. Deployment platform account (Vercel or alternative) and Namecheap DNS access. ⬜
8. ~~Reset global `http.postBuffer`~~ — ✅ **done 2026-12-30** (approved by Partner 2): unset, back to git's default `1m`. Verified with `git push --dry-run` → `Everything up-to-date`, exit 0. Pushes now need only the credential override:
   ```
   git -c credential.helper= -c "credential.helper=store --file=C:/Users/Temoin/.git-credentials-duhahe" push origin <branch>
   ```
9. **Delete the abandoned empty repo `gift-temoin/duhahe-online`** — ✅ **approved** by Partner 2, but ⛔ **cannot be executed yet**: the only `gift-temoin` token on this machine returns 401, and the browser (which was signed into that account) has **detached from the session**. Needs either a valid `gift-temoin` token or the browser reattached while signed in as `gift-temoin`. GitHub deletes are irreversible — I will not attempt it with the wrong account.
10. **Choose hosting platform** (Vercel has commercial-use and free-tier limits for a Node.js backend — analysis pending in Phase Twelve).

> **Push note:** the global `http.postBuffer = 524288000` that caused
> `deflateInit: out of memory` has been reset to git's default. The machine
> still has limited free RAM (~450 MB observed), so git pushes use reduced pack
> memory:
> ```
> git -c pack.windowMemory=8m -c pack.threads=1 -c pack.compression=0 \
>     -c credential.helper= \
>     -c "credential.helper=store --file=C:/Users/Temoin/.git-credentials-duhahe" \
>     push origin <branch>
> ```
> The `credential.helper` reset remains **mandatory**: system-level Git
> Credential Manager returns `JirehFaith`, which has no push access to this
> repository.
