# Da Vinci SAÚDE

pnpm monorepo for the DaVinci Medical platform.

## Stack

- **`apps/web`** — Next.js 16 frontend
- **`apps/api`** — NestJS 11 API (Prisma 7 + PostgreSQL, JWT auth)
- **Postgres 16** + **Redis 7** — via `docker-compose.yml`

## Prerequisites

- Node.js >= 24
- pnpm 11 (`corepack enable` or see `devEngines` in `package.json`)
- Docker

## Setup

```bash
cp .env.example .env   # fill in real secrets locally
pnpm install
pnpm docker:up          # start Postgres + Redis
pnpm db:migrate          # apply Prisma migrations
pnpm dev                 # run web + api together
```

## Scripts

| Script              | Description                                  |
| -------------------- | --------------------------------------------- |
| `pnpm dev`            | Run `web` and `api` dev servers together      |
| `pnpm dev:web`        | Run only the Next.js dev server                |
| `pnpm dev:api`        | Run only the NestJS dev server                 |
| `pnpm db:generate`    | Regenerate the Prisma client                   |
| `pnpm db:migrate`     | Apply Prisma migrations (dev)                  |
| `pnpm db:studio`      | Open Prisma Studio                             |
| `pnpm docker:up`      | Start Postgres + Redis containers              |
| `pnpm docker:down`    | Stop Postgres + Redis containers               |
| `pnpm format`         | Format `web`/`api` source with Prettier        |
| `pnpm format:check`   | Check formatting without writing               |

All scripts that touch the API or the database inject the root `.env` via `dotenv-cli`, so `.env` is the single source of truth for both apps — no per-app `.env` files.

## Environment variables

See `.env.example` for the full list (ports, `DATABASE_URL`, `REDIS_URL`, JWT secrets, CORS origin). Copy it to `.env` and replace the `change-me` placeholders before running anything against real data.
