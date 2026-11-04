# Mentorbees

Full-stack mentoring platform (Next.js + PostgreSQL + Redis) for mentees and mentors — public marketing site, auth, memberships, and a restrained admin console.

## Stack

- Next.js 15 (App Router) — frontend + API
- PostgreSQL 16 + Prisma
- Redis 7
- Auth.js (NextAuth v5) credentials
- Docker Compose for local/Ubuntu deploy

## Quick start (local)

```bash
# 1) Start database services
docker compose up -d postgres redis

# 2) Install & migrate
npm install
cp .env.example .env   # if needed
npx prisma migrate dev
npm run db:seed

# 3) Run the app
npm run dev
```

App: http://localhost:3000

### Seed logins

| Role   | Email                     | Password      |
|--------|---------------------------|---------------|
| Admin  | admin@mentorbees.com      | Password123!  |
| Mentee | mentee@mentorbees.com     | Password123!  |
| Mentor | steve.a@mentorbees.com    | Password123!  |

## Ubuntu production (Docker)

```bash
# On the server
git clone <repo> mentorbees && cd mentorbees
cp .env.example .env
# Set NEXTAUTH_URL, NEXTAUTH_SECRET / AUTH_SECRET to strong values

docker compose --profile full up -d --build
docker compose exec app npx prisma db seed
```

- App binds to port `3000`
- Postgres host port `5434`
- Redis host port `6381`

Put Nginx/Caddy in front with TLS and proxy to `127.0.0.1:3000`.

## Scripts

- `npm run dev` — development server
- `npm run build` / `npm start` — production
- `npm run db:migrate` — apply migrations
- `npm run db:seed` — seed taxonomies, plans, demo users
- `npm run db:studio` — Prisma Studio

## Brand

Logo lives at `public/brand/logo.png` (navy + honey yellow). Public UI uses Fraunces + Manrope with a cream/navy palette — premium, not generic SaaS purple.
