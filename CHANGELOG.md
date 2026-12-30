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

### Changed

### Fixed

### Security
- Secrets excluded via `.gitignore` (`.env*`, `*.pem`, `*.key`, `secrets/`).
- GitHub PAT stored outside the repository in the OS credential file only;
  never written to a tracked file.
