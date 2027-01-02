# Manga-Host

Private manga catalogue and ImgDB ingestion dashboard.

## Coolify deployment

1. Create an application from this GitHub repository and select branch `main`.
2. Use the repository Dockerfile.
3. Expose container port `3000`.
4. Attach a persistent volume mounted at `/data`. It must survive container replacement and redeployment.
5. Configure the environment variables in `.env.example`.
6. Deploy and verify `/healthz`.

The database is created automatically at `/data/manga-host.sqlite` on first startup. Do not mount a volume over `/app`.

### Public API and media gateway

The app domain is the single public base URL for manga data and stored media:

- `GET /api/manga/:slug`: manga metadata, artwork, external IDs, chapters and page URLs.
- `GET /poster/:id`: verified poster image.
- `GET /banner/:id`: verified banner image.
- `GET /chapter/:id`: verified chapter page image.
- `GET /other/:id`: other stored image.

Public image URLs returned by the API use the current app request origin (or `PUBLIC_URL` when configured). ImgDB credentials remain server-side; no separate Mangahost-Proxy or media-base environment variable is required.

### Environment

Required:
- `ADMIN_TOKEN`: long random admin dashboard token.
- `IMGDB_API_KEY`: server-side ImgDB API key.

Optional:
- `DATABASE_PATH`: defaults to `/data/manga-host.sqlite`.
- `PUBLIC_URL`: public HTTPS origin used behind the reverse proxy.

Never commit real secrets.

## Local development

Requires Node.js 22+.

```bash
npm install
mkdir -p data
DATABASE_PATH=./data/manga-host.sqlite npm run dev
```

Open `http://localhost:3000`.

## Health checks

- `GET /healthz`: Node process and SQLite quick-check.
- `GET /api/health`: application status.

## Database

`migrations/0001_initial.sql` recreates the 17 existing D1 tables and their explicit indexes. Existing records are intentionally not copied. A clean SQLite database is initialized automatically at startup.

SQLite runs in WAL mode with foreign keys enabled and a busy timeout. ImgDB continues to store image bytes; SQLite stores catalogue metadata, source URLs, mappings and upload receipts.

Cloudflare Workers and D1 are not runtime dependencies on this branch.
