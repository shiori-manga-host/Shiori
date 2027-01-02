# Manga API

A backend that imports your catalogue CSV by itself. No web page has to stay open.

## Move it to the VPS

1. Push this folder to your GitHub repo (replace the old files).
2. In Coolify: Dockerfile build, port 3000, persistent volume mounted at `/data`.
   The old app's database is not reused; this one is `/data/manga.sqlite`.
3. Set `ADMIN_TOKEN` and `IMGDB_API_KEY` (see `.env.example`).
4. Ask the ImgDB admin what your storage quota is.
5. Upload from your own computer (needs Python, no VPS access):

       python upload.py https://your-api YOUR_ADMIN_TOKEN test_20.csv

   Check the results, then run it again with `manga_PASSED.csv`.

That's all. About a minute later it starts:

1. Loads titles and chapters into the database.
2. Asks MangaDex which manga each chapter belongs to. Wrong ones are hidden.
3. Copies posters and banners to ImgDB, most popular first.
4. Copies chapter pages supplied in each chapter's `image_urls`, `page_urls`, `pages`, or `images` array to ImgDB for every source. Page order is preserved and uploads resume after restarts.

The worker queues direct image URLs from CSV records. A `chapter_url` by itself is not crawled to discover pages; each source needs a suitable page-list adapter. Only submit images you have permission to store.

Restarts are safe: it carries on where it stopped.

Check progress:

    curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" https://your-api/admin/status

Try about 20 titles in the app before you announce it.

## API

- `GET /api/manga?q=&type=&status=&genre=&page=&limit=`
- `GET /api/manga/:slug?lang=en` : details, plus chapters in reading order.
  `releases` are the different uploads of one chapter. Use one with a `pagesUrl`.
  `missingChapters` lists gaps, so show them instead of jumping from 3 to 5.
- `GET /chapter/:chapterId` : MangaDex page list (legacy proxy)
- `GET /chapter-source/:source/:chapterId` : uploaded page list for any catalogue source
- `GET /stored-page/:imgdbId`, `/poster/:id`, `/banner/:id` : images

## Separate media domain

The proxy needs no database. Deploy the same repo again with the start command
`node src/media.js`, point your media domain at it, and set `MEDIA_URL` on the API
to that domain. No domain is stored in the database or the code.

## Chapter pages

Supplied chapter image URLs are stored for all catalogue sources and copied to ImgDB by the background worker. MangaDex chapters without supplied image URLs continue to use the existing MangaDex proxy. The worker checks image MIME type and enforces a 7 MB per-image limit. Set `CHAPTER_PAGES_PER_SECOND` to tune upload speed (default 2).
