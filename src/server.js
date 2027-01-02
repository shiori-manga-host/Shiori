import path from "node:path";
import { openDb } from "./db.js";
import { createHandler } from "./api.js";
import { importFolder } from "./import.js";
import { serve } from "./media.js";
import { startWorkers } from "./worker.js";
import { startDiscordBot } from "./discord.js";

const file = process.env.DATABASE_PATH || "/data/manga.sqlite";
const db = openDb(file);
serve(createHandler(db), Number(process.env.PORT || 3000));
startWorkers(db);
startDiscordBot(db);

const folder = process.env.IMPORT_DIR || path.join(path.dirname(file), "import");
for (;;) {
  try { await importFolder(db, folder); }
  catch (error) { console.error("Import failed:", error.message); }
  await new Promise(resolve => setTimeout(resolve, 30_000));
}
