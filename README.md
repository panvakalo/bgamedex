# Pick a Game

A board game collection manager. Track your games, log plays, and see your collection's value.

## Tech Stack

- **Backend:** Express.js, TypeScript, SQLite (better-sqlite3)
- **Frontend:** Vue 3, TypeScript, Vite, Tailwind CSS v4
- **Deployment:** Fly.io (Docker, persistent volume for SQLite)

## Project Structure

```
bgamedex/
├── backend/
│   ├── data/games.json          # Seed data
│   └── src/
│       ├── index.ts             # Express server (API + static file serving)
│       ├── database.ts          # SQLite schema + connection
│       ├── auth.ts              # JWT authentication
│       ├── seed.ts              # Populate DB from games.json
│       └── routes/              # API route handlers
├── frontend/
│   └── src/
│       ├── App.vue              # Main layout with sidebar navigation
│       ├── views/               # Page components
│       ├── composables/         # Vue composables
│       ├── components/          # Reusable UI components
│       └── types/               # TypeScript interfaces
├── Dockerfile                   # Multi-stage build (frontend + backend)
└── fly.toml                     # Fly.io deployment config
```

## Local Development

### Prerequisites

- Node.js 22+
- npm

### Setup

```bash
# Install all dependencies
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

# Seed the database (first time only)
npm run seed
```

### Run

```bash
npm run dev
```

This starts both servers concurrently:
- **Backend:** http://localhost:3000 (Express API)
- **Frontend:** http://localhost:4200 (Vite dev server, proxies `/api/*` to backend)

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start backend + frontend concurrently |
| `npm run seed` | Populate SQLite from `backend/data/games.json` |
| `npm run build` | Build frontend for production |

## Deployment (Fly.io)

The app is deployed on [Fly.io](https://fly.io) as a single Docker container. In production, Express serves both the API and the Vue frontend static files. SQLite is stored on a persistent volume.

### Deploy

```bash
fly deploy
```

The Dockerfile handles the multi-stage build:
1. Builds the Vue frontend (`npm run build`)
2. Installs backend production dependencies
3. Copies everything into a slim Node.js image
4. On first boot, auto-seeds the database if it doesn't exist

### Fly.io Configuration

- **App:** `pick-a-game` (`fly.toml`). The previous app is `fly.legacy.toml`.
- **Region:** Amsterdam (`ams`)
- **Volume:** `pick_a_game_data` mounted at `/data`, holding `pickagame.db` (set via `DB_PATH` in `fly.toml`)
- **Starter data:** none by default. Set `SEED_DB=1` as a secret/env before the first boot to load `backend/data/games.json` into a new DB.

### First-time Setup

```bash
fly apps create pick-a-game
fly volumes create pick_a_game_data --region ams --size 1 -a pick-a-game
fly secrets set -a pick-a-game \
  JWT_SECRET="$(openssl rand -hex 32)" \
  ALLOWED_ORIGINS="https://pick-a-game.fly.dev" \
  FRONTEND_URL="https://pick-a-game.fly.dev" \
  GOOGLE_CLIENT_ID="..." GOOGLE_CLIENT_SECRET="..." \
  GOOGLE_REDIRECT_URI="https://pick-a-game.fly.dev/api/auth/google/callback" \
  GOOGLE_ADMIN_REDIRECT_URI="https://pick-a-game.fly.dev/api/admin/auth/google/callback" \
  OPENAI_API_KEY="..." RESEND_API_KEY="..." \
  BBG_BEARER_TOKEN="..." EMAIL_FROM="Pick a Game <you@your-verified-domain>"
fly deploy
```

Add the two redirect URIs above to the Google OAuth client before the first login.

### Re-seed the Database in Production

```bash
fly ssh console -C "rm /data/pickagame.db"
fly secrets set SEED_DB=1 -a pick-a-game
```

### Useful Fly Commands

```bash
fly status                  # App status and machine info
fly logs                    # Stream live logs
fly ssh console             # SSH into the running machine
fly volumes list            # List persistent volumes
```

## API

### Swagger Documentation

Interactive API docs available at `/api/docs` (both locally and in production).
