# ihateit

The internet's complaint box. People submit websites they hate and why — stored in Cloudflare D1, served via Cloudflare Pages + Workers.

## Stack

- **Frontend** — Static HTML/JS SPA, hosted on Cloudflare Pages
- **API** — Cloudflare Pages Functions (Workers)
- **Database** — Cloudflare D1 (SQLite)

## Local development

The HTML file alone won't work opened directly in a browser — the `/api/*` routes require a Cloudflare Worker running. Always use Wrangler to develop locally.

### 1. Install Wrangler

```bash
npm install -g wrangler
```

### 2. Login to Cloudflare

```bash
wrangler login
```

### 3. Apply the schema locally

```bash
wrangler d1 execute my-db-name --file=schema.sql --local
```

### 4. Start the dev server

```bash
wrangler pages dev . --port 8788
```

The site is available at `http://localhost:8788`.

## Deploy

### 1. Apply the schema to the remote database (first time only)

```bash
wrangler d1 execute my-db-name --file=schema.sql --remote
```

### 2. Deploy to Cloudflare Pages

```bash
wrangler pages deploy . --project-name=ihateit
```

Subsequent updates:

```bash
wrangler pages deploy . --project-name=ihateit
```

Or connect the repo to Cloudflare Pages in the dashboard for automatic Git-based deploys on every push.

## Project structure

```
ihateit/
├── wrangler.toml              Cloudflare config + D1 binding
├── schema.sql                 Database schema (run once on deploy)
├── index.html                 SPA frontend
└── functions/
    └── api/
        ├── websites.js        GET /api/websites  — list + search sites
        ├── comments.js        GET /api/comments  — comments for a site
        └── submit.js          POST /api/submit   — add a hate
```

## API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/websites?q=&sort=hate_count&page=1` | List / search websites |
| `GET` | `/api/comments?website_id=&page=1` | Comments for a website |
| `POST` | `/api/submit` | Submit a hate `{ website_url, reason }` |
