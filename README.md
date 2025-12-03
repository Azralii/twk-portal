# TWK React + Node rewrite

This is a minimal monorepo with:

- `apps/api`: Node + Express + Prisma backend
- `apps/web`: React + Vite frontend
- `docker-compose.yml`: MySQL for local dev

## 1. Start MySQL (Docker)

```bash
docker compose up -d
```

DB credentials:

- host: `127.0.0.1`
- port: `3306`
- user: `twk`
- password: `twk`
- database: `twk`

## 2. Import your existing .sql

In the same folder as your `.sql`:

```bash
docker cp your-dump.sql twk-db:/your-dump.sql  # or use local mysql client
docker exec -it twk-db mysql -u twk -ptwk twk < /your-dump.sql
```

(or just use `mysql` locally pointing at `127.0.0.1:3306`.)

## 3. Backend setup

```bash
cd apps/api
npm install
cp .env.example .env
# edit .env if needed
npx prisma generate
npm run dev
```

The API runs on http://localhost:4000

Health check: `GET /health`

## 4. Frontend setup

```bash
cd ../../apps/web
npm install
npm run dev
```

Frontend runs on http://localhost:5173

Login at `/login`, then open `/explorer` to poke the API.

## Notes

- Prisma schema is based on your ER diagram; if your dump differs, run:

```bash
cd apps/api
npx prisma db pull
npx prisma generate
```

to sync Prisma with the actual DB.