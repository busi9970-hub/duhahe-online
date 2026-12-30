# DUHAHE.ONLINE

Commercial e-commerce marketplace backend and infrastructure.

| | |
|---|---|
| **Frontend** | Vue.js (Partner 1) |
| **Backend** | Node.js + Express.js |
| **Database** | Supabase PostgreSQL |
| **Auth** | Supabase Auth (JWT) |
| **Storage** | Supabase Storage |
| **Validation** | Zod |
| **Testing** | Vitest |
| **API docs** | OpenAPI / Swagger |
| **Payments** | AfriPay Credits |
| **Domain** | duhahe.online (Namecheap) |

## Repository layout

```
duhahe-online/
├── backend/               Express API (src/config, controllers, middleware, routes,
│                          services, validators, utils; tests/; server.js)
├── database/
│   └── migrations/        SQL migrations (idempotent, reviewed before apply)
├── docs/                  DATABASE.md, API.md, SECURITY.md, PAYMENTS.md,
│                          DEPLOYMENT.md, ARCHITECTURE.md
├── PROJECT_PROGRESS.md    Milestone status and outstanding manual tasks
└── CHANGELOG.md
```

## Branches

| Branch | Purpose |
|--------|---------|
| `main` | Default branch, production-ready state |
| `develop` | Integration branch for the next release |
| `backend` | Backend / API work |
| `frontend` | Vue.js work (Partner 1) |

## Quick start

```bash
# 1. Install
cd backend && npm install

# 2. Configure environment
copy .env.example .env    # then fill in real values (never commit .env)

# 3. Run
npm run dev

# 4. Test
npm test
```

API base URL (local): `http://localhost:4000/api/v1`

## Documentation

- [Project progress](PROJECT_PROGRESS.md)
- [Database schema](docs/DATABASE.md)
- [API contract](docs/API.md)
- [Security](docs/SECURITY.md)
- [Payments (AfriPay)](docs/PAYMENTS.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Changelog](CHANGELOG.md)

## Security

Never commit secrets. `.env` is gitignored; only `.env.example` is tracked.
See [docs/SECURITY.md](docs/SECURITY.md).

## License

Private — all rights reserved.
