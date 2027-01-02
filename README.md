# Manga API

A backend that imports your catalogue CSV by itself. No web page has to stay open.

## Move it to the VPS

1. Push this folder to your GitHub repo (replace the old files).
2. In Coolify: Dockerfile build, port 3000, persistent volume mounted at `/data`.
   The old app's database is not reused; this one is `/data/manga.sqlite`.
3. Set `ADMIN_TOKEN` and `IMGDB_API_KEY` (see `.env.example`).
4. To enable the Discord maintenance bot, set `DISCORD_BOT_TOKEN` and `DISCORD_CLIENT_ID`.
   Invite the bot to your server with the `bot` and `applications.commands` scopes.
   It runs inside the same Shiori process and uses the existing database connection; no
   extra service, database volume, channel ID, or role ID is needed.
5. Ask the ImgDB admin what your storage quota is.
6. Copy `manga_PASSED.csv` into the volume's `import` folder:

       scp manga_PASSED.csv root@YOUR_VPS_IP:/tmp/
       ssh root@YOUR_VPS_IP
       docker cp /tmp/manga_PASSED.csv CONTAINER_NAME:/data/import/

   (`docker ps` shows the container name.)

That's all. About a minute later it starts:

1. Loads titles and chapters into the database.
2. Asks MangaDex which manga each chapter belongs to. Wrong ones are hidden.
3. Copies posters and banners to ImgDB, most popular first.

Restarts are safe: it carries on where it stopped.

Check progress with the Discord bot:

- `/status` — catalogue totals and worker states
- `/import` — current CSV progress and recent completed files
- `/images` — ImgDB migration totals
- `/chapters` — chapter verification totals
- `/errors` — recent import and worker errors

The CSV progress percentage is based on bytes read from the active file.

The HTTP status endpoint is also available:

    curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" https://your-api/admin/status

Try about 20 titles in the app before you announce it.

## API

- `GET /api/manga?q=&type=&status=&genre=&page=&limit=`
- `GET /api/manga/:slug?lang=en` : details, plus chapters in reading order.
  `releases` are the different uploads of one chapter. Use one with a `pagesUrl`.
  `missingChapters` lists gaps, so show them instead of jumping from 3 to 5.
- `GET /chapter/:chapterId` : list of page image URLs (always fresh)
- `GET /chapter/:chapterId/:page`, `/poster/:id`, `/banner/:id` : images

## Separate media domain

The proxy needs no database. Deploy the same repo again with the start command
`node src/media.js`, point your media domain at it, and set `MEDIA_URL` on the API
to that domain. No domain is stored in the database or the code.

## Chapter pages

Pages are not copied to ImgDB. The proxy fetches them from MangaDex when someone reads.
MangaDex's terms require crediting MangaDex and the scanlation group (`group` in the API),
no ads or paid access, and they only allow lawful services. Make sure you have the right
to show what you publish. Chapters from other sources are listed without pages.
