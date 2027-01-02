// Background jobs: check chapters against MangaDex, then copy posters and banners to ImgDB.
import { transaction } from "./db.js";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const MANGADEX = () => process.env.MANGADEX_API || "https://api.mangadex.org";
const IMGDB = () => process.env.IMGDB_URL || "https://imgdb.xyz";
const UA = () => process.env.USER_AGENT || "manga-api/2.0";
export const state = { verify: "starting", images: "starting" };

export async function verifyBatch(db) {
  const rows = db.prepare(`SELECT c.chapter_id, c.manga_id, m.mangadex_id FROM chapter c JOIN manga m ON m.id = c.manga_id
    WHERE c.state = 'unverified' AND c.source = 'mangadex' LIMIT 100`).all();
  if (!rows.length) return 0;
  const query = new URLSearchParams({ limit: "100" });
  for (const r of rows) query.append("ids[]", r.chapter_id);
  for (const rating of ["safe", "suggestive", "erotica", "pornographic"]) query.append("contentRating[]", rating);
  query.append("includes[]", "scanlation_group");
  const res = await fetch(`${MANGADEX()}/chapter?${query}`, { headers: { "user-agent": UA() }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`MangaDex HTTP ${res.status}`);
  const found = new Map((await res.json()).data.map(d => [d.id, d]));
  const update = db.prepare("UPDATE chapter SET state=?, pages=?, group_name=? WHERE manga_id=? AND source='mangadex' AND chapter_id=?");
  transaction(db, () => {
    for (const r of rows) {
      const hit = found.get(r.chapter_id);
      const parent = hit?.relationships.find(x => x.type === "manga")?.id;
      const ok = parent && parent === r.mangadex_id;
      const groups = hit?.relationships.filter(x => x.type === "scanlation_group").map(x => x.attributes?.name).filter(Boolean);
      const pages = ok && !hit.attributes.externalUrl ? hit.attributes.pages || 0 : 0;
      update.run(ok ? "ok" : "bad", pages, groups?.join(", ") || null, r.manga_id, r.chapter_id);
    }
  });
  return rows.length;
}

function imageType(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 4).toString("hex") === "89504e47") return "image/png";
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp";
  if (b.subarray(4, 8).toString() === "ftyp" && /avif|avis/.test(b.subarray(8, 32).toString())) return "image/avif";
  return null;
}

async function download(url) {
  const { protocol, hostname } = new URL(url);
  if (!process.env.ALLOW_HTTP_SOURCES && (protocol !== "https:" || /^[\d.]+$|:|^localhost$|\.local$|\.internal$/.test(hostname)))
    throw new Error("Source URL not allowed");
  const res = await fetch(url, { headers: { "user-agent": UA() }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`Source HTTP ${res.status}`);
  const chunks = []; let size = 0;
  for await (const chunk of res.body) {
    if ((size += chunk.length) > 7_000_000) throw new Error("Image over 7 MB");
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  const type = imageType(bytes);
  if (!type) throw new Error("Source did not return an image");
  return { bytes, type };
}

export async function uploadOne(db, job) {
  const where = [job.manga_id, job.kind];
  const failed = (error, attempts) => db.prepare(
    "UPDATE image SET attempts=?, next_try=?, error=? WHERE manga_id=? AND kind=?"
  ).run(attempts, Date.now() + attempts * 10 * 60_000, String(error).slice(0, 300), ...where);
  let image;
  try { image = await download(job.source_url); }
  catch (error) { failed(error.message, job.attempts + 1); return; }

  const res = await fetch(`${IMGDB()}/i`, {
    method: "POST", body: image.bytes, signal: AbortSignal.timeout(60_000),
    headers: { authorization: `Bearer ${process.env.IMGDB_API_KEY}`, "content-type": image.type },
  });
  if (res.status === 201) {
    const { url } = await res.json();
    const id = new URL(url).pathname.split("/").pop(); // only the id is stored, never a domain
    db.prepare("UPDATE image SET imgdb_id=?, error=NULL WHERE manga_id=? AND kind=?").run(id, ...where);
    return;
  }
  const text = (await res.text()).slice(0, 200);
  // Account-wide problems pause the worker without using up this image's retries.
  if ([401, 403, 429, 507].includes(res.status) || (res.status === 413 && /quota/i.test(text))) {
    const error = new Error(`ImgDB HTTP ${res.status}: ${text}`);
    error.wait = res.status === 429 ? Number(res.headers.get("retry-after") || 30) * 1000 : 10 * 60_000;
    throw error;
  }
  failed(`ImgDB HTTP ${res.status}: ${text}`, job.attempts + 1);
}

export async function uploadChapterPage(db, job) {
  const key = [job.manga_id, job.source, job.chapter_id, job.page_index];
  const failed = error => db.prepare(
    "UPDATE chapter_page SET attempts=attempts+1, next_try=?, error=? WHERE manga_id=? AND source=? AND chapter_id=? AND page_index=?"
  ).run(Date.now() + Math.min(6 * 60 * 60_000, Math.max(10 * 60_000, (job.attempts + 1) * 10 * 60_000)), String(error).slice(0, 300), ...key);
  try {
    const image = await download(job.source_url);
    const res = await fetch(`${IMGDB()}/i`, { method: "POST", body: image.bytes, signal: AbortSignal.timeout(60_000),
      headers: { authorization: `Bearer ${process.env.IMGDB_API_KEY}`, "content-type": image.type } });
    if (res.status !== 201) throw new Error(`ImgDB HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const body = await res.json();
    const id = new URL(body.url).pathname.split("/").pop();
    db.prepare("UPDATE chapter_page SET imgdb_id=?, error=NULL WHERE manga_id=? AND source=? AND chapter_id=? AND page_index=?")
      .run(id, ...key);
  } catch (error) {
    failed(error.message);
    throw error;
  }
}

export async function startWorkers(db) {
  (async () => {
    for (;;) {
      try {
        const count = await verifyBatch(db);
        state.verify = count ? "running" : "idle";
        await sleep(count ? 400 : 15_000);
      } catch (error) { state.verify = error.message; await sleep(60_000); }
    }
  })();

  if (!process.env.IMGDB_API_KEY) { state.images = "off: IMGDB_API_KEY is not set"; state.chapterPages = state.images; return; }
  (async () => {
    const gap = 1000 / Math.max(0.1, Number(process.env.CHAPTER_PAGES_PER_SECOND || process.env.IMAGES_PER_SECOND || 2));
    const nextPage = db.prepare(`SELECT * FROM chapter_page WHERE imgdb_id IS NULL AND attempts < 5 AND next_try <= ?
      ORDER BY manga_id, source, chapter_id, page_index LIMIT 1`);
    for (;;) {
      try {
        const job = nextPage.get(Date.now());
        if (!job) { state.chapterPages = "idle"; await sleep(15_000); continue; }
        state.chapterPages = "running";
        const started = Date.now();
        await uploadChapterPage(db, job);
        await sleep(Math.max(0, gap - (Date.now() - started)));
      } catch (error) { state.chapterPages = error.message; await sleep(5_000); }
    }
  })();
  const gap = 1000 / Number(process.env.IMAGES_PER_SECOND || 3);
  const next = db.prepare(`SELECT i.* FROM image i JOIN manga m ON m.id = i.manga_id
    WHERE i.imgdb_id IS NULL AND i.attempts < 5 AND i.next_try <= ?
    ORDER BY i.kind = 'banner', m.rank IS NULL, m.rank LIMIT 1`);
  for (;;) {
    try {
      const job = next.get(Date.now());
      if (!job) { state.images = "idle"; await sleep(15_000); continue; }
      state.images = "running";
      const started = Date.now();
      await uploadOne(db, job);
      await sleep(Math.max(0, gap - (Date.now() - started)));
    } catch (error) { state.images = error.message; await sleep(error.wait || 30_000); }
  }
}
