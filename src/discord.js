import { state as workerState } from "./worker.js";

const API = "https://discord.com/api/v10";
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const commands = [
  { name: "status", description: "Show overall Shiori system status" },
  { name: "import", description: "Show CSV importer progress and recent imports" },
  { name: "images", description: "Show ImgDB artwork migration progress" },
  { name: "chapters", description: "Show chapter verification progress" },
  { name: "errors", description: "Show recent import and worker errors" },
  { name: "help", description: "Show available Shiori bot commands" },
];

const number = value => Number(value || 0).toLocaleString("en-US");
const bar = percent => {
  const filled = Math.max(0, Math.min(10, Math.round(percent / 10)));
  return "▰".repeat(filled) + "▱".repeat(10 - filled);
};
const getImport = db => db.prepare("SELECT * FROM import_progress WHERE id=1").get() ||
  { status: "idle", imported: 0, skipped: 0, bytes_read: 0, total_bytes: 0 };
const imageCounts = db => db.prepare(`SELECT kind,
  SUM(CASE WHEN imgdb_id IS NOT NULL THEN 1 ELSE 0 END) done,
  SUM(CASE WHEN imgdb_id IS NULL AND attempts < 5 THEN 1 ELSE 0 END) waiting,
  SUM(CASE WHEN imgdb_id IS NULL AND attempts >= 5 THEN 1 ELSE 0 END) failed,
  COUNT(*) total FROM image GROUP BY kind ORDER BY kind`).all();
const chapterCounts = db => db.prepare(
  "SELECT source,state,COUNT(*) total FROM chapter GROUP BY source,state ORDER BY source,state"
).all();

function workerText(value) {
  const text = String(value || "unknown");
  if (text === "idle") return "Idle";
  if (text === "running") return "Running";
  if (text.startsWith("off:")) return text;
  return text.length > 180 ? text.slice(0, 177) + "..." : text;
}
function embed(title, description, fields = []) {
  return { embeds: [{ title, description, color: 0x5865f2, fields,
    timestamp: new Date().toISOString(), footer: { text: "Shiori Host • Maintenance" } }] };
}
function statusReply(db) {
  const manga = db.prepare("SELECT COUNT(*) n FROM manga").get().n;
  const chapters = db.prepare("SELECT COUNT(*) n FROM chapter").get().n;
  const images = db.prepare("SELECT COUNT(*) n FROM image").get().n;
  const current = getImport(db);
  return embed("Shiori system status", "Live snapshot of the catalogue backend.", [
    { name: "Catalogue", value: `**${number(manga)}** manga\n**${number(chapters)}** chapter records\n**${number(images)}** artwork jobs`, inline: true },
    { name: "CSV importer", value: `**${current.status || "idle"}**\n${current.file || "No import recorded"}`, inline: true },
    { name: "Background workers", value: `**MangaDex:** ${workerText(workerState.verify)}\n**ImgDB:** ${workerText(workerState.images)}` },
  ]);
}
function importReply(db) {
  const p = getImport(db);
  const percent = p.total_bytes ? Math.min(100, p.bytes_read / p.total_bytes * 100) : 0;
  const description = p.status === "running"
    ? `${bar(percent)} **${percent.toFixed(1)}%** by file size\n${number(p.bytes_read)} / ${number(p.total_bytes)} bytes`
    : p.status === "complete" ? "Most recent CSV import completed."
    : p.status === "failed" ? "Most recent CSV import failed." : "No CSV import has started yet.";
  const recent = db.prepare("SELECT name,imported,skipped FROM imported_file ORDER BY rowid DESC LIMIT 5").all();
  const files = recent.length ? recent.map(f => `• ${f.name} — ${number(f.imported)} imported, ${number(f.skipped)} skipped`).join("\n") : "No completed CSV files.";
  return embed("CSV importer", description, [
    { name: "Current / latest file", value: p.file || "—" },
    { name: "Rows processed", value: `**${number(p.imported)}** imported · **${number(p.skipped)}** skipped`, inline: true },
    { name: "State", value: workerText(p.status), inline: true },
    { name: "Recent completed files", value: files },
    ...(p.error ? [{ name: "Last error", value: String(p.error).slice(0, 900) }] : []),
  ]);
}
function imagesReply(db) {
  const rows = imageCounts(db);
  const lines = rows.length ? rows.map(r =>
    `**${r.kind}** — ${number(r.done)} done · ${number(r.waiting)} waiting · ${number(r.failed)} failed · ${number(r.total)} total`
  ) : ["No artwork jobs found."];
  return embed("ImgDB migration", lines.join("\n"), [
    { name: "Worker", value: workerText(workerState.images) },
    { name: "Configured rate", value: `${process.env.IMAGES_PER_SECOND || 3} uploads/second`, inline: true },
  ]);
}
function chaptersReply(db) {
  const rows = chapterCounts(db);
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const lines = rows.length ? rows.map(r => `**${r.source} / ${r.state}** — ${number(r.total)}`) : ["No chapter records found."];
  return embed("Chapter verification", `**${number(total)}** chapter records\n\n${lines.join("\n")}`, [
    { name: "MangaDex verifier", value: workerText(workerState.verify) },
    { name: "Important", value: "Only MangaDex chapters are checked against MangaDex. Other sources remain unverified by that worker." },
  ]);
}
function errorsReply(db) {
  const p = getImport(db);
  const images = db.prepare(
    "SELECT manga_id,kind,error,attempts FROM image WHERE error IS NOT NULL ORDER BY attempts DESC LIMIT 8"
  ).all();
  const lines = [];
  if (p.status === "failed" && p.error) lines.push(`**CSV import — ${p.file || "unknown file"}**\n${p.error}`);
  if (workerState.verify !== "idle" && workerState.verify !== "running")
    lines.push(`**MangaDex verifier**\n${String(workerState.verify)}`);
  if (workerState.images && workerState.images !== "idle" && workerState.images !== "running" &&
      !String(workerState.images).startsWith("off:"))
    lines.push(`**ImgDB worker**\n${String(workerState.images)}`);
  for (const row of images) lines.push(
    `**${row.kind} · ${row.manga_id}** (attempt ${row.attempts})\n${row.error}`
  );
  return embed("Recent errors", lines.length ? lines.join("\n\n").slice(0, 3900) : "No recorded errors. Everything looks clean.");
}
function helpReply() {
  return embed("Shiori bot commands", [
    "`/status` — overall system health and catalogue totals",
    "`/import` — active CSV progress and recent completed imports",
    "`/images` — poster/banner migration progress",
    "`/chapters` — chapter verification totals by source and state",
    "`/errors` — recent importer and worker errors",
    "`/help` — this command list",
  ].join("\n"));
}
function commandFor(db, name) {
  switch (name) {
    case "status": return statusReply(db);
    case "import": return importReply(db);
    case "images": return imagesReply(db);
    case "chapters": return chaptersReply(db);
    case "errors": return errorsReply(db);
    default: return helpReply();
  }
}

async function registerCommands(token, clientId) {
  const response = await fetch(`${API}/applications/${clientId}/commands`, {
    method: "PUT",
    headers: { authorization: `Bot ${token}`, "content-type": "application/json" },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Discord command registration failed: HTTP ${response.status} ${(await response.text()).slice(0, 300)}`);
}
async function respond(interaction, data) {
  const response = await fetch(`${API}/interactions/${interaction.id}/${interaction.token}/callback`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type: 4, data }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Interaction response failed: HTTP ${response.status}`);
}

function connectGateway(token, initialUrl, db, session) {
  return new Promise(resolve => {
    const url = new URL(initialUrl);
    url.searchParams.set("v", "10");
    url.searchParams.set("encoding", "json");
    const socket = new WebSocket(url);
    let heartbeatTimer;
    let heartbeatAck = true;
    let closed = false;
    const send = payload => {
      if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(payload));
    };
    const finish = () => {
      if (closed) return;
      closed = true;
      clearInterval(heartbeatTimer);
      resolve();
    };
    socket.addEventListener("error", () => {});
    socket.addEventListener("close", finish);
    socket.addEventListener("message", event => {
      let packet;
      try { packet = JSON.parse(event.data); } catch { return; }
      if (packet.s !== null && packet.s !== undefined) session.sequence = packet.s;
      if (packet.op === 10) {
        heartbeatTimer = setInterval(() => {
          if (!heartbeatAck) { socket.close(4000, "Heartbeat timeout"); return; }
          heartbeatAck = false;
          send({ op: 1, d: session.sequence });
        }, packet.d.heartbeat_interval);
        if (session.id && session.resumeUrl) {
          send({ op: 6, d: { token, session_id: session.id, seq: session.sequence } });
        } else {
          send({ op: 2, d: {
            token, intents: 1,
            properties: { os: process.platform, browser: "shiori-maintenance-bot", device: "shiori-maintenance-bot" },
          } });
        }
        return;
      }
      if (packet.op === 11) { heartbeatAck = true; return; }
      if (packet.op === 1) { send({ op: 1, d: session.sequence }); return; }
      if (packet.op === 7) { socket.close(4000, "Reconnect requested"); return; }
      if (packet.op === 9) {
        if (!packet.d) { session.id = null; session.resumeUrl = null; session.sequence = null; }
        socket.close(4000, "Invalid session");
        return;
      }
      if (packet.op !== 0) return;
      if (packet.t === "READY") {
        session.id = packet.d.session_id;
        session.resumeUrl = packet.d.resume_gateway_url || initialUrl;
        console.log(`[discord] Connected as ${packet.d.user?.username || "bot"}`);
      }
      if (packet.t === "INTERACTION_CREATE" && packet.d.type === 2) {
        try {
          void respond(packet.d, commandFor(db, packet.d.data?.name)).catch(error =>
            console.error("[discord] Interaction response error:", error.message));
        } catch (error) {
          console.error("[discord] Command error:", error.message);
          void respond(packet.d, embed("Command error", "Couldn't read Shiori status. Check the bot logs.")).catch(() => {});
        }
      }
    });
  });
}

export function startDiscordBot(db) {
  const token = process.env.DISCORD_BOT_TOKEN;
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!token || !clientId) {
    console.log("[discord] Bot disabled: DISCORD_BOT_TOKEN or DISCORD_CLIENT_ID is missing.");
    return;
  }
  (async () => {
    let gatewayUrl;
    let commandsRegistered = false;
    const session = { id: null, resumeUrl: null, sequence: null };
    for (;;) {
      try {
        if (!commandsRegistered) {
          await registerCommands(token, clientId);
          commandsRegistered = true;
          console.log("[discord] Slash commands registered.");
        }
        const response = await fetch(`${API}/gateway/bot`, {
          headers: { authorization: `Bot ${token}` },
          signal: AbortSignal.timeout(15_000),
        });
        if (!response.ok) throw new Error(`Discord gateway lookup failed: HTTP ${response.status}`);
        const gateway = await response.json();
        gatewayUrl = session.resumeUrl || gateway.url;
        console.log("[discord] Connecting to Discord gateway...");
        await connectGateway(token, gatewayUrl, db, session);
      } catch (error) {
        console.error("[discord] Connection error:", error.message);
      }
      await sleep(5_000);
    }
  })();
}
