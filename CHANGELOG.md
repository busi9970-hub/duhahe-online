# Changelog

All notable changes to this project are documented in this file.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Dates use `YYYY-MM-DD` (UTC).

## [Unreleased]

### Added
- Project scaffolding: `.gitignore`, `README.md`, `PROJECT_PROGRESS.md`.
- Directory skeleton: `backend/`, `database/migrations/`, `docs/`.
- Phase One environment inspection record.
- Phase Two: GitHub repository `busi9970-hub/duhahe-online` (public), branches
  `main` / `develop` / `backend` / `frontend`, initial commit `91b1713` pushed.
- Phase Three (part 1): 8 SQL migrations covering 21 tables, RLS on every table,
  privilege-guard triggers, concurrency-safe stock functions, storage policies,
  plus `docs/DATABASE.md`. **Written but not yet applied to a database.**
- Phase Four: modular Express backend — Zod env validation, centralised error
  handling, pino logging with redaction, CORS allow-list, rate limiting,
  server-side JWT auth, fail-closed RBAC, versioned routing, health/readiness
  endpoints, graceful shutdown.
- Phase Eleven (part 1): 47 passing Vitest tests across env, validation, auth
  and health.

### Changed

### Fixed

### Security
- Secrets excluded via `.gitignore` (`.env*`, `*.pem`, `*.key`, `secrets/`).
- GitHub PAT stored outside the repository in the OS credential file only;
  never written to a tracked file.
