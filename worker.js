const DASHBOARD_HTML = "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n  <meta name=\"theme-color\" content=\"#090909\">\n  <meta name=\"description\" content=\"Private manga catalogue import and operations dashboard\">\n  <title>Manga Control</title>\n  <style>\n    :root{color-scheme:dark;--bg:#090909;--panel:#111;--panel2:#151515;--line:#262626;--muted:#858585;--text:#f5f5f5;--soft:#bcbcbc;--white:#fff;--radius:16px}\n    *{box-sizing:border-box}html{background:var(--bg);scroll-behavior:smooth}body{margin:0;background:radial-gradient(ellipse at 50% -30%,#202020 0,transparent 55%),var(--bg);color:var(--text);font:14px/1.5 Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;min-height:100vh}\n    button,input,select{font:inherit}button{cursor:pointer}button:disabled{cursor:not-allowed;opacity:.45}\n    .shell{max-width:1180px;margin:auto;padding:24px 24px 72px}.top{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:5px 0 28px;border-bottom:1px solid var(--line)}\n    .brand{display:flex;align-items:center;gap:12px;font-size:13px;font-weight:800;letter-spacing:.15em}.mark{width:34px;height:34px;border:1px solid #555;border-radius:10px;display:grid;place-items:center;font-size:13px;letter-spacing:0;background:linear-gradient(145deg,#222,#0b0b0b)}\n    .brand small{display:block;color:var(--muted);font-size:9px;letter-spacing:.2em;font-weight:600;margin-top:2px}\n    .topright{display:flex;align-items:center;gap:12px}.status{display:inline-flex;align-items:center;gap:8px;color:var(--muted);font-size:12px}.dot{width:7px;height:7px;border-radius:50%;background:#666}.status.on .dot{background:#eee;box-shadow:0 0 12px #fff7}\n    .nav{display:flex;gap:7px;margin:24px 0 30px}.nav a{color:var(--muted);text-decoration:none;padding:8px 12px;border-radius:9px;font-size:12px}.nav a.active{color:var(--white);background:#202020}\n    .hero{display:flex;justify-content:space-between;align-items:end;gap:20px;margin:0 0 22px}.eyebrow{font-size:10px;color:var(--muted);letter-spacing:.2em;text-transform:uppercase}.hero h1{font-size:clamp(25px,4vw,36px);letter-spacing:-.045em;line-height:1.1;margin:8px 0}.hero p{color:var(--muted);margin:0;max-width:600px;font-size:13px}\n    .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:20px 0}.stat,.panel{border:1px solid var(--line);background:linear-gradient(145deg,#151515,#101010);border-radius:var(--radius)}.stat{padding:17px 18px;min-height:105px}.stat .label{color:var(--muted);font-size:11px}.stat .value{font-size:27px;font-weight:700;letter-spacing:-.04em;margin-top:7px;font-variant-numeric:tabular-nums}.stat .sub{color:#777;font-size:10px;margin-top:1px}\n    .layout{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(270px,.85fr);gap:14px;align-items:start}.panel{padding:20px;margin-bottom:14px}.panelhead{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}.panel h2{font-size:15px;margin:0;letter-spacing:-.02em}.panel .hint{color:var(--muted);font-size:11px;margin:4px 0 0}\n    .field{display:flex;flex-direction:column;gap:7px;margin:12px 0}.field label{color:#aaa;font-size:11px}.field input,.field select{width:100%;min-height:43px;background:#0b0b0b;border:1px solid #303030;color:#eee;border-radius:10px;padding:10px 12px;outline:none}.field input:focus,.field select:focus{border-color:#888}.field input[type=file]{padding:8px;color:#aaa}.row{display:flex;gap:10px;align-items:end}.row>*{flex:1;min-width:0}\n    .btn{border:1px solid #444;background:#eee;color:#090909;border-radius:10px;padding:10px 14px;font-weight:700;font-size:12px;min-height:40px}.btn.secondary{background:#171717;color:#ddd;border-color:#333}.btn.ghost{background:transparent;color:#aaa;border-color:#333}.btn.danger{background:#1c1515;color:#ddd;border-color:#493232}.btn.full{width:100%}\n    .note{border:1px solid #2d2d2d;background:#141414;border-radius:10px;padding:12px;color:#aaa;font-size:11px;margin-top:14px}.note strong{color:#eee}.note.warning{border-color:#494949}\n    .connection{display:flex;gap:8px}.connection input{flex:1;min-width:0}.connected{color:#ddd;font-size:11px}\n    .progress{height:8px;background:#262626;border-radius:20px;overflow:hidden;margin:14px 0 8px}.progress span{display:block;height:100%;width:0;background:#e8e8e8;border-radius:20px;transition:width .15s}\n    .progressmeta{display:flex;justify-content:space-between;gap:8px;color:var(--muted);font-size:10px;font-variant-numeric:tabular-nums}.import-actions{display:flex;gap:8px;margin-top:14px}.import-actions button{flex:1}\n    .dataset-list{display:flex;flex-direction:column;gap:8px}.dataset-item,.batch-item{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #242424}.dataset-item:last-child,.batch-item:last-child{border-bottom:0}.dataset-item strong,.batch-item strong{font-size:12px;font-weight:600}.dataset-item span,.batch-item span{color:var(--muted);font-size:10px}.count{font-variant-numeric:tabular-nums;color:#ddd!important}\n    .empty{color:#777;font-size:12px;padding:14px 0}.badge{font-size:9px;border:1px solid #333;border-radius:20px;padding:3px 7px;color:#aaa;white-space:nowrap}.badge.done{color:#eee;border-color:#555}.batch-left{min-width:0}.batch-left strong{display:block;max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.batch-right{text-align:right;flex-shrink:0}\n    .small{font-size:10px;color:#777}.hidden{display:none!important}.footer{color:#555;text-align:center;font-size:10px;margin-top:25px}\n    @media(max-width:800px){.shell{padding:17px 15px 55px}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.layout{grid-template-columns:1fr}.hero{align-items:start;flex-direction:column}.panel{padding:16px}.stat{padding:14px;min-height:92px}.stat .value{font-size:24px}}\n    @media(max-width:420px){.top{align-items:flex-start}.topright{align-items:flex-end;flex-direction:column;gap:6px}.nav{margin:17px 0 24px}.row{flex-direction:column;align-items:stretch;gap:0}.connection{flex-direction:column}.connection .btn{width:100%}.import-actions{flex-direction:column}.stat .value{font-size:22px}}\n  </style>\n</head>\n<body>\n  <main class=\"shell\">\n    <header class=\"top\">\n      <div class=\"brand\"><div class=\"mark\">M</div><div>MANGA CONTROL<small>CATALOGUE OPERATIONS</small></div></div>\n      <div class=\"topright\"><div id=\"connectionStatus\" class=\"status\"><i class=\"dot\"></i><span>Not connected</span></div><button id=\"logout\" class=\"btn ghost hidden\" type=\"button\">Disconnect</button></div>\n    </header>\n    <nav class=\"nav\"><a class=\"active\" href=\"#overview\">Overview</a><a href=\"#imports\">Imports</a><a href=\"#storage\">Storage</a></nav>\n    <section class=\"hero\" id=\"overview\">\n      <div><div class=\"eyebrow\">Private workspace / 01</div><h1>Catalogue operations</h1><p>Import your CSV snapshots directly from this browser. Progress is saved to SQLite after every small batch, so you can resume after a refresh.</p></div>\n      <div class=\"small\">SQLite staging · foreground processing</div>\n    </section>\n    <section class=\"grid\">\n      <article class=\"stat\"><div class=\"label\">Staged rows</div><div class=\"value\" id=\"totalRows\">—</div><div class=\"sub\">Across combined catalogue imports</div></article>\n      <article class=\"stat\"><div class=\"label\">Import batches</div><div class=\"value\" id=\"batchCount\">—</div><div class=\"sub\">Recent saved sessions</div></article>\n      <article class=\"stat\"><div class=\"label\">Completed</div><div class=\"value\" id=\"completedCount\">—</div><div class=\"sub\">Finished CSV imports</div></article>\n      <article class=\"stat\"><div class=\"label\">Storage uploads</div><div class=\"value\">0</div><div class=\"sub\">Disabled pending verification</div></article>\n    </section>\n    <section class=\"layout\">\n      <div>\n        <section class=\"panel\" id=\"imports\">\n          <div class=\"panelhead\"><div><h2>Import complete catalogue</h2><p class=\"hint\">Choose all parts of the same catalogue export. Manga records, metadata, external IDs, chapters, page URLs, posters and banners are imported together.</p></div><span class=\"badge\">BROWSER-DRIVEN</span></div>\n          <div class=\"field\"><label for=\"csvFile\">Complete catalogue CSV files</label><input id=\"csvFile\" type=\"file\" accept=\".csv,text/csv\" multiple></div>\n          <div id=\"fileInfo\" class=\"small\">Select every part of the same catalogue export. Matching CSV parts are processed together in filename order.</div>\n          <div class=\"note\"><strong>How this import works:</strong> All selected CSV parts must have the same columns. Each row is treated as a complete manga record: metadata and external IDs are saved to SQLite, chapters and page URLs are expanded from chapters_json, and posters, banners and chapter images are uploaded to ImgDB with readback verification. Original source URLs stay in SQLite. Atsu-hosted images are skipped without removing their manga records. Any upload failure pauses the run and remains retryable.</div>\n          <div class=\"progress\"><span id=\"progressBar\"></span></div>\n          <div class=\"progressmeta\"><span id=\"progressText\">Waiting for a file</span><span id=\"progressPercent\">0%</span></div>\n          <div class=\"import-actions\"><button id=\"startImport\" class=\"btn\" type=\"button\" disabled>Start import</button><button id=\"pauseImport\" class=\"btn secondary hidden\" type=\"button\">Pause</button></div>\n          <div id=\"importMessage\" class=\"small\" style=\"margin-top:10px\" aria-live=\"polite\"></div>\n        </section>\n        <section class=\"panel\">\n          <div class=\"panelhead\"><div><h2>Recent import sessions</h2><p class=\"hint\">Saved in SQLite, not just in this browser.</p></div><button id=\"refresh\" class=\"btn ghost\" type=\"button\">Refresh</button></div>\n          <div id=\"recentBatches\" class=\"dataset-list\"><div class=\"empty\">Connect to load import history.</div></div>\n        </section>\n      </div>\n      <aside>\n        <section class=\"panel\">\n          <div class=\"panelhead\"><div><h2>Admin connection</h2><p class=\"hint\">Your token is kept in this tab's session only.</p></div></div>\n          <div class=\"field\"><label for=\"adminToken\">Admin access token</label><div class=\"connection\"><input id=\"adminToken\" type=\"password\" autocomplete=\"off\" placeholder=\"Paste admin access token\"><button id=\"connect\" class=\"btn\" type=\"button\">Connect</button></div></div>\n          <div id=\"authMessage\" class=\"small\" aria-live=\"polite\">Not connected. Admin routes require the server ADMIN_TOKEN environment variable.</div>\n        </section>\n        <section class=\"panel\">\n          <div class=\"panelhead\"><div><h2>Catalogue staging</h2><p class=\"hint\">Rows saved by the combined importer.</p></div></div>\n          <div id=\"datasetCounts\" class=\"dataset-list\"><div class=\"empty\">Connect to view staged datasets.</div></div>\n        </section>\n        <section class=\"panel\" id=\"storage\">\n          <div class=\"panelhead\"><div><h2>ImgDB storage</h2><p class=\"hint\">Private server-side key · account and quota status</p></div><span id=\"imgdbBadge\" class=\"badge\">NOT VERIFIED</span></div>\n          <p class=\"hint\">The API key never enters this page. The server calls ImgDB directly and stores upload receipts in SQLite.</p>\n          <button id=\"checkImgdb\" class=\"btn secondary full\" type=\"button\" disabled>Verify ImgDB account & quota</button>\n          <pre id=\"imgdbAccount\" class=\"note\" style=\"white-space:pre-wrap;overflow-wrap:anywhere;max-height:220px;overflow:auto\">Connect the admin dashboard, then verify ImgDB.</pre>\n          <div id=\"imgdbRecent\" class=\"dataset-list\" style=\"margin-top:12px\"><div class=\"empty\">No storage receipts loaded.</div></div>\n        \n          <div class=\"panelhead\" style=\"margin-top:18px\"><div><h2>VPS outbound IP</h2><p class=\"hint\">The public IP this server uses when connecting to ImgDB.</p></div></div>\n          <button id=\"checkServerIp\" class=\"btn secondary full\" type=\"button\">Detect VPS IP</button>\n          <pre id=\"serverIpResult\" class=\"note\" style=\"white-space:pre-wrap;overflow-wrap:anywhere\">Connect the admin dashboard, then detect the VPS outbound IP.</pre>\n          <div class=\"small\">Use the detected address when asking ImgDB to allowlist your VPS. This is the server's outbound IP, not your phone's IP.</div>\n\n          <div class=\"field\">\n            <label for=\"sourceImageUrl\">Test an image URL (HTTPS)</label>\n            <input id=\"sourceImageUrl\" type=\"url\" placeholder=\"https://example.com/image.jpg\" autocomplete=\"url\">\n          </div>\n          <button id=\"testImageUrl\" class=\"btn secondary full\" type=\"button\">Fetch, upload &amp; verify readback</button>\n          <pre id=\"sourceImageResult\" class=\"note\" style=\"white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto\">Enter a public image URL to test the complete source-fetch, ImgDB upload and readback flow.</pre>\n</section>\n      </aside>\n    </section>\n    <div class=\"footer\">MANGA CONTROL · PRIVATE ADMIN TOOL · STAGING ONLY</div>\n  </main>\n  <script>\n    const $ = (id) => document.getElementById(id);\n    const state = { token: sessionStorage.getItem(\"mangaAdminToken\") || \"\", files: [], running: false, paused: false, batchId: null, imgdbAccountVerified: false };\n    const DATASET_LABELS = {combined_catalogue:\"Combined catalogue\"};\n    const fmt = (n) => Number(n || 0).toLocaleString();\n    function isAtsuImageUrl(value) {\n      try {\n        const host = new URL(value).hostname.toLowerCase();\n        return host === \"atsu.moe\" || host.endsWith(\".atsu.moe\");\n      } catch { return false; }\n    }\n    const setMessage = (message, error=false) => { $(\"importMessage\").textContent = message; $(\"importMessage\").style.color = error ? \"#d0b0b0\" : \"#888\"; };\n    function updateImgdbImportButton() {\n      const partError = state.files.length ? validateParts(state.files) : \"\";\n      const ready = Boolean(state.token && state.files.length && state.imgdbAccountVerified && !state.running && !partError);\n      $(\"startImport\").disabled = !ready;\n      $(\"startImport\").title = !state.token ? \"Connect the admin dashboard first.\" : !state.files.length ? \"Select all CSV parts first.\" : !state.imgdbAccountVerified ? \"Verify the ImgDB account and quota first.\" : partError || \"\";\n    }\n    function setConnected(value) {\n      $(\"connectionStatus\").classList.toggle(\"on\", value);\n      $(\"connectionStatus\").lastElementChild.textContent = value ? \"Connected\" : \"Not connected\";\n      $(\"logout\").classList.toggle(\"hidden\", !value);\n    }\n    async function api(path, options={}) {\n      const response = await fetch(path, { ...options, headers: { ...(options.headers || {}), \"authorization\": \"Bearer \" + state.token, ...(options.body ? {\"content-type\":\"application/json\"} : {}) } });\n      let data;\n      try { data = await response.json(); } catch { throw new Error(\"Server returned an unreadable response (\" + response.status + \").\"); }\n      if (!response.ok || data.success === false) throw new Error(data.error?.message || \"Request failed (\" + response.status + \").\");\n      return data;\n    }\n    async function connect() {\n      const entered = $(\"adminToken\").value.trim() || state.token;\n      if (!entered) { $(\"authMessage\").textContent = \"Paste the admin token first.\"; return; }\n      state.token = entered;\n      try {\n        await api(\"/api/admin/status\");\n        sessionStorage.setItem(\"mangaAdminToken\", state.token);\n        $(\"adminToken\").value = \"\";\n        $(\"authMessage\").textContent = \"Secure connection established.\";\n        setConnected(true);\n        await refreshStatus();\n        $(\"checkImgdb\").disabled = false;\n        await checkImgdbAccount();\n        await loadImgdbRecent();\n      } catch (error) {\n        state.token = \"\";\n        sessionStorage.removeItem(\"mangaAdminToken\");\n        setConnected(false);\n        $(\"authMessage\").textContent = error.message;\n      }\n    }\n    async function refreshStatus() {\n      const data = await api(\"/api/admin/status\");\n      $(\"totalRows\").textContent = fmt(data.totals.staged_rows);\n      $(\"batchCount\").textContent = fmt(data.batches.length);\n      $(\"completedCount\").textContent = fmt(data.batches.filter(x => x.status === \"completed\").length);\n      $(\"datasetCounts\").innerHTML = data.datasets.length ? data.datasets.map(x => '<div class=\"dataset-item\"><strong>' + escapeHtml(DATASET_LABELS[x.dataset] || x.dataset) + '</strong><span class=\"count\">' + fmt(x.rows) + '</span></div>').join(\"\") : '<div class=\"empty\">No CSV rows staged yet.</div>';\n      $(\"recentBatches\").innerHTML = data.batches.length ? data.batches.map(x => {\n        const meta = parseJson(x.metadata_json);\n        return '<div class=\"batch-item\"><div class=\"batch-left\"><strong>' + escapeHtml(x.snapshot_name || x.id) + '</strong><span>' + escapeHtml(DATASET_LABELS[meta.dataset] || x.source_name || \"CSV\") + ' · ' + fmt(x.records_imported) + ' rows</span></div><div class=\"batch-right\"><span class=\"badge ' + (x.status === \"completed\" ? \"done\" : \"\") + '\">' + escapeHtml(x.status) + '</span></div></div>';\n      }).join(\"\") : '<div class=\"empty\">No import sessions yet.</div>';\n    }\n    function parseJson(value) { try { return JSON.parse(value || \"{}\"); } catch { return {}; } }\n    function escapeHtml(value) { return String(value ?? \"\").replace(/[&<>\"']/g, c => ({\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\"':\"&quot;\",\"'\":\"&#39;\"}[c])); }\n    function validateParts(files) {\n      const markers = files.map(file => {\n        const match = file.name.match(/part[_\\s-]*(\\d+)[_\\s-]*of[_\\s-]*(\\d+)/i);\n        return match ? {part:Number(match[1]),total:Number(match[2])} : null;\n      });\n      if (!markers.some(Boolean)) return \"\";\n      if (markers.some(item => !item)) return \"Some selected files look like numbered CSV parts and others do not. Select only the matching parts.\";\n      const total = markers[0].total;\n      if (markers.some(item => item.total !== total)) return \"The selected CSV parts belong to different exports.\";\n      const parts = markers.map(item => item.part);\n      if (parts.length !== total || new Set(parts).size !== total || Array.from({length:total},(_,i)=>i+1).some(part=>!parts.includes(part))) return \"Select every part of this CSV export (part 1 through part \" + total + \").\";\n      return \"\";\n    }\n    function handleCsvSelection() {\n      const input = $(\"csvFile\");\n      state.files = Array.from(input.files || []).sort((a,b) => a.name.localeCompare(b.name, undefined, {numeric:true,sensitivity:\"base\"}));\n      if (!state.files.length) {\n        $(\"fileInfo\").textContent = \"No files selected.\";\n        $(\"progressText\").textContent = \"Waiting for a file\";\n        $(\"startImport\").disabled = true;\n        return;\n      }\n      const partError = validateParts(state.files);\n      const totalBytes = state.files.reduce((sum,file) => sum + file.size,0);\n      $(\"fileInfo\").textContent = state.files.length + \" file(s) selected · \" + (totalBytes / 1024 / 1024).toFixed(1) + \" MB total · \" + state.files.map(file => file.name).join(\" · \");\n      $(\"progressText\").textContent = fmt(state.files.length) + \" CSV file(s) selected · ready to import\";\n      updateImgdbImportButton();\n      if (partError) { setMessage(partError,true); return; }\n      setMessage(\"Files selected. All parts will be imported as one combined catalogue.\");\n    }\n    $(\"csvFile\").addEventListener(\"change\", handleCsvSelection);\n    $(\"csvFile\").addEventListener(\"input\", handleCsvSelection);\n    $(\"connect\").addEventListener(\"click\", connect);\n    $(\"adminToken\").addEventListener(\"keydown\", event => { if (event.key === \"Enter\") connect(); });\n    $(\"logout\").addEventListener(\"click\", () => { state.token = \"\"; sessionStorage.removeItem(\"mangaAdminToken\"); setConnected(false); $(\"authMessage\").textContent = \"Disconnected.\"; $(\"startImport\").disabled = true; state.imgdbAccountVerified = false; updateImgdbImportButton(); $(\"checkImgdb\").disabled = true;  });\n    $(\"refresh\").addEventListener(\"click\", () => refreshStatus().catch(e => setMessage(e.message, true)));\n    $(\"pauseImport\").addEventListener(\"click\", () => {\n      state.paused = !state.paused;\n      $(\"pauseImport\").textContent = state.paused ? \"Resume\" : \"Pause\";\n      setMessage(state.paused ? \"Paused. Your completed batches are safe in SQLite.\" : \"Resuming import…\");\n    });\n    function waitIfPaused() { return new Promise(resolve => { const check = () => state.paused && state.running ? setTimeout(check, 250) : resolve(); check(); }); }\n    function readArrayBuffer(blob) {\n      return new Promise((resolve, reject) => {\n        const reader = new FileReader();\n        reader.onload = () => resolve(reader.result);\n        reader.onerror = () => reject(new Error(\"Could not read the selected file.\"));\n        reader.readAsArrayBuffer(blob);\n      });\n    }\n    class CSVParser {\n      constructor() { this.field = \"\"; this.row = []; this.inQuotes = false; this.pendingQuote = false; this.skipLF = false; }\n      emit(rows) { this.row.push(this.field); rows.push(this.row); this.field = \"\"; this.row = []; }\n      push(text, final=false) {\n        const rows = [];\n        for (let i=0;i<text.length;i++) {\n          const ch = text[i];\n          if (this.pendingQuote) {\n            this.pendingQuote = false;\n            if (ch === '\"') { this.field += '\"'; continue; }\n            this.inQuotes = false;\n          }\n          if (this.inQuotes) {\n            if (ch === '\"') {\n              if (i + 1 < text.length) {\n                if (text[i+1] === '\"') { this.field += '\"'; i++; }\n                else this.inQuotes = false;\n              } else if (final) this.inQuotes = false;\n              else this.pendingQuote = true;\n            } else this.field += ch;\n            continue;\n          }\n          if (this.skipLF) { this.skipLF = false; if (ch === \"\\n\") continue; }\n          if (ch === '\"' && this.field.length === 0) this.inQuotes = true;\n          else if (ch === \",\") { this.row.push(this.field); this.field = \"\"; }\n          else if (ch === \"\\r\") { this.emit(rows); this.skipLF = true; }\n          else if (ch === \"\\n\") this.emit(rows);\n          else this.field += ch;\n        }\n        if (final) {\n          if (this.pendingQuote) { this.pendingQuote = false; this.inQuotes = false; }\n          if (this.field.length || this.row.length) this.emit(rows);\n        }\n        return rows;\n      }\n    }\n    function rowObject(headers, values) {\n      const object = {};\n      headers.forEach((header, index) => {\n        const key = String(header || (\"column_\" + (index+1))).trim();\n        object[key] = values[index] ?? \"\";\n      });\n      return object;\n    }\n    async function sendRows(batchId, rows) {\n      if (!rows.length) return;\n      let offset = 0;\n      while (offset < rows.length) {\n        let count = Math.min(10, rows.length - offset);\n        while (count > 1 && JSON.stringify({rows:rows.slice(offset,offset+count)}).length > 650000) count = Math.max(1,Math.floor(count/2));\n        const part = rows.slice(offset,offset+count);\n        const normalized = await api(\"/api/admin/catalogue/rows\",{method:\"POST\",body:JSON.stringify({batchId,rows:part})});\n        const raw = await api(\"/api/admin/batches/\" + encodeURIComponent(batchId) + \"/rows\",{method:\"POST\",body:JSON.stringify({rows:part})});\n        const stats = normalized.stats || {};\n        $(\"progressText\").textContent = fmt(raw.batch.records_imported) + \" manga rows saved · \" + fmt(stats.titles) + \" titles · \" + fmt(stats.chapters) + \" chapters · \" + fmt(stats.pages) + \" pages\";\n        offset += count;\n      }\n    }\n    async function runImport() {\n      if (!state.files.length || !state.token || state.running) return;\n      const files = state.files.slice();\n      const partError = validateParts(files);\n      if (partError) { setMessage(partError,true); return; }\n      const totalSize = files.reduce((sum,file) => sum + file.size,0);\n      const lastModified = Math.max.apply(null,files.map(file => file.lastModified));\n      const fileName = files.map(file => file.name).join(\" + \").slice(0,240);\n      const fingerprint = [\"combined_catalogue\"].concat(files.map(file => [file.name,file.size,file.lastModified].join(\":\"))).join(\"|\");\n      const storageKey = \"mangaImport:\" + fingerprint;\n      let batchId = localStorage.getItem(storageKey);\n      state.running = true; state.paused = false; $(\"startImport\").disabled = true; $(\"pauseImport\").classList.remove(\"hidden\"); $(\"pauseImport\").textContent = \"Pause\";\n      $(\"progressBar\").style.width = \"0%\"; $(\"progressPercent\").textContent = \"0%\";\n      try {\n        if (batchId) {\n          const old = await api(\"/api/admin/batches/\" + encodeURIComponent(batchId));\n          if (old.batch.status === \"completed\") {\n            if (!confirm(\"These exact catalogue files already have a completed import. Start a new batch?\")) throw new Error(\"Existing completed import kept unchanged.\");\n            batchId = null; localStorage.removeItem(storageKey);\n          }\n        }\n        if (!batchId) {\n          batchId = crypto.randomUUID ? crypto.randomUUID() : \"batch_\" + Date.now() + \"_\" + Math.random().toString(36).slice(2);\n          await api(\"/api/admin/batches\",{method:\"POST\",body:JSON.stringify({id:batchId,dataset:\"combined_catalogue\",fileName:fileName,fileSize:totalSize,lastModified:lastModified})});\n          localStorage.setItem(storageKey,batchId);\n        }\n        state.batchId = batchId;\n        const existing = await api(\"/api/admin/batches/\" + encodeURIComponent(batchId));\n        const savedMeta = parseJson(existing.batch.metadata_json);\n        if (savedMeta.dataset !== \"combined_catalogue\" || savedMeta.fileName !== fileName || Number(savedMeta.fileSize) !== totalSize || Number(savedMeta.lastModified) !== lastModified) throw new Error(\"The selected CSV parts do not match the saved combined import. Select the exact same files.\");\n        const resumeAt = Number(existing.batch.staged_rows || 0), importedCount = Number(existing.batch.records_imported || 0);\n        const firstRow = existing.batch.first_row, lastRow = existing.batch.last_row;\n        if (resumeAt !== importedCount || (resumeAt > 0 && (Number(firstRow) !== 0 || Number(lastRow) !== resumeAt - 1))) throw new Error(\"Saved import rows are not a continuous sequence. Import paused safely; do not restart this batch.\");\n        let rowIndex=0,importedThisRun=0,headerSignature=null,pending=[],bytesScanned=0,sawData=false;\n        const chunkSize=512*1024;\n        for(let fileIndex=0;fileIndex<files.length;fileIndex++) {\n          const file=files[fileIndex],parser=new CSVParser(),decoder=new TextDecoder(\"utf-8\");\n          let header=null;\n          const consume=(values)=>{\n            if(!header) {\n              header=values;\n              if(header.length) header[0]=String(header[0]).replace(/^\\uFEFF/,\"\");\n              const signature=JSON.stringify(header);\n              if(headerSignature===null) headerSignature=signature;\n              else if(signature!==headerSignature) throw new Error(\"CSV part \"+file.name+\" has different columns or column order. Every part must use the same header.\");\n              return;\n            }\n            if(values.every(value=>String(value??\"\").trim()===\"\")) return;\n            sawData=true;\n            const currentIndex=rowIndex++;\n            if(currentIndex<resumeAt) return;\n            const payload=rowObject(header,values);\n            const isNumberedMultiPartExport = files.length > 1 && files.every(selected => /part[_\\\\s-]*\\\\d+[_\\\\s-]*of[_\\\\s-]*\\\\d+/i.test(selected.name));\n            if (isNumberedMultiPartExport && payload.rank != null && String(payload.rank).trim() !== \"\" && Number(payload.rank) !== currentIndex + 1) throw new Error(\"CSV rank sequence breaks at \" + file.name + \" row \" + (currentIndex + 2) + \". Make sure every numbered part is selected in order with no missing rows.\");\n            pending.push({rowIndex:currentIndex,payload});\n          };\n          for(let offset=0;offset<file.size;offset+=chunkSize) {\n            await waitIfPaused();\n            const end=Math.min(file.size,offset+chunkSize),bytes=await readArrayBuffer(file.slice(offset,end));\n            for(const values of parser.push(decoder.decode(bytes,{stream:end<file.size}),false)) {\n              consume(values);\n              if(pending.length>=10) { await waitIfPaused();await sendRows(batchId,pending);importedThisRun+=pending.length;pending=[];setMessage(\"Importing combined catalogue · \"+fmt(resumeAt+importedThisRun)+\" rows saved.\"); }\n            }\n            bytesScanned+=bytes.byteLength;\n            const percent=Math.min(99,Math.floor(bytesScanned/Math.max(totalSize,1)*100));\n            $(\"progressBar\").style.width=percent+\"%\";$(\"progressPercent\").textContent=percent+\"%\";\n            $(\"progressText\").textContent=\"Reading part \"+(fileIndex+1)+\"/\"+files.length+\" · \"+fmt(bytesScanned)+\" / \"+fmt(totalSize)+\" bytes\";\n          }\n          for(const values of parser.push(decoder.decode(),true)) {\n            consume(values);\n            if(pending.length>=10) { await waitIfPaused();await sendRows(batchId,pending);importedThisRun+=pending.length;pending=[]; }\n          }\n          if(!header) throw new Error(\"CSV file \"+file.name+\" is empty.\");\n        }\n        if(!sawData) throw new Error(\"The selected CSV files contain headers but no manga rows.\");\n        if(pending.length) { await waitIfPaused();await sendRows(batchId,pending);importedThisRun+=pending.length;pending=[]; }\n        if(rowIndex<resumeAt) throw new Error(\"The selected files contain fewer rows than the saved import cursor.\");\n        let rebuildOffset=0,rebuildRows=0,rebuildChapters=0,rebuildPages=0;\n        while(true) {\n          const rebuilt=await api(\"/api/admin/catalogue/rebuild-chapters\",{method:\"POST\",body:JSON.stringify({batchId,offset:rebuildOffset})});\n          rebuildRows+=rebuilt.processed||0;rebuildChapters+=rebuilt.stats?.chapters||0;rebuildPages+=rebuilt.stats?.pages||0;\n          rebuildOffset=rebuilt.nextOffset||rebuildOffset;\n          $(\"progressText\").textContent=\"Restoring chapter data · \"+fmt(rebuildRows)+\" rows checked · \"+fmt(rebuildPages)+\" page URLs found\";\n          if(rebuilt.done) break;\n        }\n        let pageVerified=0,pageSkipped=0,artVerified=0,artSkipped=0,processed=0;\n        // ImgDB bulk uploads preserve page identity by the explicit per-file name, never response timing.\n        while(true) {\n          await waitIfPaused();\n          const result=await api(\"/api/admin/catalogue/process-bulk\",{method:\"POST\",body:JSON.stringify({batchId})});\n          pageVerified+=result.verified||0;\n          pageSkipped+=result.skipped||0;\n          processed+=(result.verified||0)+(result.skipped||0)+(result.failed||0);\n          $(\"progressText\").textContent=fmt(pageVerified)+\" chapter pages verified · \"+fmt(artVerified)+\" artwork verified · \"+fmt(pageSkipped+artSkipped)+\" Atsu assets skipped · ImgDB bulk\";\n          if(result.uploaded) await new Promise(resolve=>setTimeout(resolve,Math.ceil(result.uploaded/4*1000)));\n          if(result.failed) throw new Error(result.unknown ? \"A bulk upload response was lost. Some uploads may have reached ImgDB; check storage receipts before retrying to avoid duplicates.\" : result.retryAfter ? \"ImgDB rate limit reached. Retry after \"+result.retryAfter+\" seconds; failed pages remain retryable.\" : result.failed+\" page(s) failed during this bulk. Completed pages are saved; reselect the same CSV parts to retry.\");\n          if(result.busy) { await new Promise(resolve=>setTimeout(resolve,1000)); continue; }\n          if(result.done) break;\n        }\n        // Artwork stays serial until its own safe claim/lease path is added.\n        while(true) {\n          await waitIfPaused();\n          const result=await api(\"/api/admin/catalogue/process-next\",{method:\"POST\",body:JSON.stringify({batchId})});\n          if(result.done) break;\n          if(result.artworkVerified) artVerified++;\n          if(result.artworkSkipped) artSkipped++;\n          processed++;\n          if(processed%10===0||result.artworkVerified||result.artworkSkipped) $(\"progressText\").textContent=fmt(pageVerified)+\" chapter pages · \"+fmt(artVerified)+\" artwork verified · \"+fmt(pageSkipped+artSkipped)+\" Atsu assets skipped\";\n        }\n        const finished=await api(\"/api/admin/batches/\"+encodeURIComponent(batchId)+\"/finish\",{method:\"POST\",body:\"{}\"});\n        $(\"progressBar\").style.width=\"100%\";$(\"progressPercent\").textContent=\"100%\";\n        $(\"progressText\").textContent=fmt(finished.batch.records_imported)+\" manga rows staged\";\n        setMessage(\"Combined catalogue import complete. \"+fmt(finished.batch.records_imported)+\" manga rows saved; \"+fmt(pageVerified+artVerified)+\" images verified and \"+fmt(pageSkipped+artSkipped)+\" Atsu images skipped.\");\n        await refreshStatus();\n      } catch(error) { setMessage(error.message+(state.batchId?\" Reselect the exact same CSV parts to resume.\":\"\"),true); }\n      finally { state.running=false;state.paused=false;$(\"pauseImport\").classList.add(\"hidden\");updateImgdbImportButton(); }\n    }\n\n\n    async function testImageUrlReadback() {\n      const sourceUrl = $(\"sourceImageUrl\").value.trim();\n      if (!state.token) {\n        $(\"sourceImageResult\").textContent = \"Connect the admin dashboard first.\";\n        return;\n      }\n      if (!sourceUrl) {\n        $(\"sourceImageResult\").textContent = \"Enter an HTTPS image URL first.\";\n        return;\n      }\n      const button = $(\"testImageUrl\");\n      button.disabled = true;\n      $(\"sourceImageResult\").textContent = \"Fetching source image, uploading to ImgDB, then reading it back…\";\n      try {\n        const assetKey = \"url-readback-test:\" + Date.now() + \"_\" + Math.random().toString(36).slice(2);\n        const data = await api(\"/api/admin/storage/import-url\", {\n          method: \"POST\",\n          body: JSON.stringify({ assetKey, sourceUrl, assetKind: \"poster\" })\n        });\n        $(\"sourceImageResult\").textContent = JSON.stringify({\n          success: data.success,\n          verificationMode: data.verificationMode || \"not reported\",\n          checksum: data.checksum || null,\n          sourceByteSize: data.sourceByteSize ?? null,\n          storedByteSize: data.byteSize ?? null,\n          transformed: Boolean(data.transformed),\n          alreadyVerified: Boolean(data.alreadyVerified),\n          fileId: data.fileId || null,\n          imageUrl: data.url || null\n        }, null, 2);\n        await loadImgdbRecent();\n      } catch (error) {\n        $(\"sourceImageResult\").textContent = error.message || \"Image URL readback test failed.\";\n      } finally {\n        button.disabled = false;\n      }\n    }\n    $(\"testImageUrl\").addEventListener(\"click\", testImageUrlReadback);\n\n    async function detectServerIp() {
      const button = $("checkServerIp");
      const output = $("serverIpResult");
      button.disabled = true;
      output.textContent = "Detecting outbound IP from the VPS…";
      try {
        const data = await api("/api/admin/server-ip");
        output.textContent = data.ip + (data.family ? " · IPv" + data.family : "") + "\\nDetected by the Manga-Host backend.";
        if (navigator.clipboard?.writeText) {
          try { await navigator.clipboard.writeText(data.ip); output.textContent += "\\nCopied to clipboard."; } catch {}
        }
      } catch (error) {
        output.textContent = error.message || "Could not detect the VPS IP.";
      } finally {
        button.disabled = false;
      }
    }
    $("checkServerIp").addEventListener("click", detectServerIp);

    async function checkImgdbAccount() {\n      $(\"checkImgdb\").disabled = true;\n      $(\"imgdbAccount\").textContent = \"Checking ImgDB account…\";\n      try {\n        const data = await api(\"/api/admin/storage/account\");\n        state.imgdbAccountVerified = true;\n        updateImgdbImportButton();\n        $(\"imgdbAccount\").textContent = JSON.stringify(data.account, null, 2);\n        $(\"imgdbBadge\").textContent = \"CONNECTED\";\n        $(\"imgdbBadge\").classList.add(\"done\");\n        $(\"imgdbAccount\").textContent = JSON.stringify(data.account, null, 2);\n      } catch (error) {\n        state.imgdbAccountVerified = false; updateImgdbImportButton();\n        $(\"imgdbBadge\").textContent = \"NOT VERIFIED\";\n        $(\"imgdbAccount\").textContent = error.message;\n      } finally {\n        $(\"checkImgdb\").disabled = !state.token;\n        updateImgdbImportButton();\n      }\n    }\n    async function loadImgdbRecent() {\n      try {\n        const data = await api(\"/api/admin/storage/recent\");\n        $(\"imgdbRecent\").innerHTML = data.uploads.length ? data.uploads.map(x => {\n          const host = (() => { try { return new URL(x.source_url).hostname; } catch { return \"source unknown\"; } })();\n          const status = x.upload_state === \"verified\" && x.verification_mode === \"imgdb-receipt-matched-transformed\" ? \"verified · transformed\" : x.upload_state;\n          return '<div class=\"batch-item\"><div class=\"batch-left\"><strong>' + escapeHtml(x.asset_kind) + ' · ' + escapeHtml(host) + '</strong><span>' + escapeHtml(x.storage_file_id || x.asset_key) + ' · ' + fmt(x.byte_size) + ' bytes' + (x.verification_mode === \"imgdb-receipt-matched-transformed\" ? ' · ImgDB returned transformed bytes' : '') + (x.last_error ? ' · ' + escapeHtml(x.last_error) : '') + '</span></div><div class=\"batch-right\"><span class=\"badge ' + (x.upload_state === \"verified\" ? \"done\" : \"\") + '\">' + escapeHtml(status) + '</span></div></div>';\n        }).join(\"\") : '<div class=\"empty\">No ImgDB uploads yet.</div>';\n      } catch (error) { $(\"imgdbRecent\").textContent = error.message; }\n    }\n\n    $(\"checkImgdb\").addEventListener(\"click\", checkImgdbAccount);\n\n    $(\"startImport\").addEventListener(\"click\", runImport);\n    if (state.token) { $(\"adminToken\").value = \"\"; connect(); }\n  </script>\n</body>\n</html>\n";

async function writeAppLog(env, {level="info",method=null,path=null,statusCode=null,durationMs=null,message="",details=null}={}) {
  try {
    await env.DB.prepare("INSERT INTO app_logs (level,method,path,status_code,duration_ms,message,details_json) VALUES (?,?,?,?,?,?,?)")
      .bind(level,method,path,statusCode,durationMs,String(message).slice(0,2000),JSON.stringify(details||{})).run();
  } catch(error) { console.error("Failed to persist application log:",error); }
}

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff"
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });

const fail = (message, status = 400) =>
  json({ success: false, error: { message } }, status);

const MAX_BODY_BYTES = 850_000;
const MAX_ROWS_PER_REQUEST = 50;
const BATCH_ID_PATTERN = /^[a-zA-Z0-9_-]{16,80}$/;

function safeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) return false;
  let difference = 0;
  for (let i = 0; i < left.length; i++) difference |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return difference === 0;
}

function authorized(request, env) {
  const expected = env.ADMIN_TOKEN;
  const header = request.headers.get("authorization") || "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  return safeEqual(header.slice(7), expected);
}

async function readJson(request) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BODY_BYTES) throw new Error("Request body is too large.");
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) throw new Error("Request body is too large.");
  try { return JSON.parse(raw); }
  catch { throw new Error("Request body must be valid JSON."); }
}

async function batchStatus(env, id) {
  const batch = await env.DB.prepare(
    "SELECT id, source_name, snapshot_name, status, records_total, records_imported, records_skipped, records_failed, started_at, completed_at, error_summary, metadata_json, created_at FROM import_batches WHERE id = ?"
  ).bind(id).first();
  if (!batch) return null;
  const counts = await env.DB.prepare(
    "SELECT COUNT(*) AS staged_rows, MIN(row_index) AS first_row, MAX(row_index) AS last_row FROM import_rows WHERE batch_id = ?"
  ).bind(id).first();
  return { ...batch, staged_rows: counts?.staged_rows || 0, first_row: counts?.first_row ?? null, last_row: counts?.last_row ?? null };
}


const IMGDB_MAX_IMAGE_BYTES = 10_000_000;
const IMGDB_ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);


function isAllowedImageHost(hostname) {
  const host = String(hostname || "").toLowerCase().replace(/\.$/, "");
  if (!host || host.length > 253 || host === "localhost" || host.endsWith(".localhost") ||
      host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".test") ||
      host.endsWith(".invalid") || host.endsWith(".example") || !host.includes(".")) return false;
  // Only public DNS hostnames are accepted; literal IPs and local network names are rejected.
  if (/^[0-9.]+$/.test(host) || host.includes(":")) return false;
  return host.split(".").every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label));
}
function validateSourceImageUrl(value) {
  let url;
  try { url = new URL(value); } catch { throw new Error("Invalid source image URL."); }
  if (url.protocol !== "https:" || url.username || url.password || url.port || !isAllowedImageHost(url.hostname)) {
    throw new Error("This image host is not on the approved source-host allowlist.");
  }
  return url;
}
function sniffImageType(bytes) {
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71) return "image/png";
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0,4)) === "RIFF" && String.fromCharCode(...bytes.slice(8,12)) === "WEBP") return "image/webp";
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(4,8)) === "ftyp" &&
      ["avif","avis","mif1","msf1"].includes(String.fromCharCode(...bytes.slice(8,12)))) return "image/avif";
  return "";
}
function mangahostProxyEndpoint(env, path) {
  const raw = String(env.MANGA_HOST_PROXY_BASE_URL || "").trim();
  if (!raw) throw new Error("MANGA_HOST_PROXY_BASE_URL is not configured.");
  let base;
  try { base = new URL(raw); } catch { throw new Error("MANGA_HOST_PROXY_BASE_URL must be a valid HTTPS origin."); }
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash || (base.pathname && base.pathname !== "/")) {
    throw new Error("MANGA_HOST_PROXY_BASE_URL must be an HTTPS origin without a path, query or credentials.");
  }
  if (path !== "/bridge/source-image" && !/^\/bridge\/imgdb\/[A-Za-z0-9_-]{1,160}$/.test(path)) {
    throw new Error("Invalid Mangahost-Proxy endpoint.");
  }
  return base.origin + path;
}

async function fetchSourceImage(sourceUrl, env) {
  const source = validateSourceImageUrl(sourceUrl);
  const response = await fetch(source.href, {
    method: "GET",
    headers: { "accept": "image/avif,image/webp,image/png,image/jpeg" },
    redirect: "follow",
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) {
    const detail = (await response.clone().text()).slice(0, 180).replace(/[\\r\\n\\t]+/g, " ");
    await response.body?.cancel();
    throw new Error("Mangahost-Proxy source bridge returned HTTP " + response.status + (detail ? ": " + detail : "."));
  }
  const declaredType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  const lengthHeader = response.headers.get("content-length");
  if (lengthHeader !== null) {
    const length = Number(lengthHeader);
    if (!Number.isSafeInteger(length) || length < 1 || length > IMGDB_MAX_IMAGE_BYTES) {
      await response.body?.cancel();
      throw new Error("Source image exceeds the 10 MB per-image limit.");
    }
  }
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Source bridge returned an empty image.");
  const chunks = []; let total = 0;
  try {
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > IMGDB_MAX_IMAGE_BYTES) {
        await reader.cancel();
        throw new Error("Source image exceeds the 10 MB per-image limit.");
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  if (!total) throw new Error("Source server returned an empty image.");
  const bytes = new Uint8Array(total); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk,offset); offset += chunk.byteLength; }
  const mimeType = sniffImageType(bytes);
  if (!mimeType || !IMGDB_ALLOWED_TYPES.has(mimeType)) throw new Error("Source response is not a supported JPEG, PNG, WebP or AVIF image.");
  if (declaredType && declaredType !== "application/octet-stream" && declaredType !== mimeType) {
    throw new Error("Source image MIME type does not match its file signature.");
  }
  return {bytes,mimeType,finalUrl:sourceUrl};
}

const IMGDB_PROXY_SEGMENTS = { poster: "poster", banner: "banner", chapter_page: "chapter", other: "other" };
function validImgdbFileId(value) { return /^[A-Za-z0-9_-]{1,160}$/.test(String(value || "")); }
function imgdbOriginUrl(fileId) {
  if (!validImgdbFileId(fileId)) throw new Error("Invalid ImgDB file identifier.");
  return "https://imgdb.xyz/i/" + encodeURIComponent(fileId);
}
function imgdbProxyPath(assetKind, fileId) {
  const segment = IMGDB_PROXY_SEGMENTS[assetKind];
  if (!segment || !validImgdbFileId(fileId)) throw new Error("Invalid image asset reference.");
  return "/" + segment + "/" + encodeURIComponent(fileId);
}
function imgdbProxyUrl(env, relativePath, fallbackOrigin = "") {
  const raw = String(env.IMGDB_PROXY_BASE_URL || fallbackOrigin || "").trim();
  if (!raw) throw new Error("IMGDB_PROXY_BASE_URL is not configured.");
  let base;
  try { base = new URL(raw); } catch { throw new Error("IMGDB_PROXY_BASE_URL must be a valid HTTPS origin."); }
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash || (base.pathname && base.pathname !== "/")) {
    throw new Error("IMGDB_PROXY_BASE_URL must be an HTTPS origin without a path, query or credentials.");
  }
  if (!/^\/(poster|banner|chapter|other)\/[A-Za-z0-9_-]{1,160}$/.test(relativePath)) throw new Error("Invalid stored image path.");
  return base.origin + relativePath;
}

async function sha256Hex(bytes) {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, "0")).join("");
}

function stripSecrets(value) {
  if (Array.isArray(value)) return value.map(stripSecrets);
  if (!value || typeof value !== "object") return value;
  const output = {};
  for (const [key, child] of Object.entries(value)) {
    if (/token|secret|api.?key|authorization|password|credential/i.test(key)) continue;
    output[key] = stripSecrets(child);
  }
  return output;
}

async function imgdbReadback(env, publicUrl, expectedHash, expectedReceipt = null) {
  const url = new URL(publicUrl);
  const pathParts = url.pathname.split("/").filter(Boolean);
  const imageId = pathParts.length === 2 && pathParts[0] === "i" ? pathParts[1] : "";
  if (url.protocol !== "https:" || url.hostname !== "imgdb.xyz" || url.port || url.username || url.password || url.search || url.hash || !/^[A-Za-z0-9_-]{1,160}$/.test(imageId)) throw new Error("ImgDB returned an unsafe public URL.");
  if (!env.IMGDB_API_KEY) throw new Error("ImgDB is not configured. Add the IMGDB_API_KEY Worker secret first.");

  const response = await fetch(url.href, {
    method: "GET",
    headers: {
      "authorization": "Bearer " + env.IMGDB_API_KEY,
      "accept": "image/*"
    },
    redirect: "manual",
    signal: AbortSignal.timeout(25000)
  });
  if (!response.ok) {
    const detail = (await response.clone().text()).slice(0, 240).replace(/[\\r\\n\\t]+/g, " ");
    throw new Error("Direct ImgDB readback returned HTTP " + response.status + (detail ? ": " + detail : "."));
  }
  if (response.status >= 300 && response.status < 400) throw new Error("Direct ImgDB readback unexpectedly returned a redirect.");
  const type = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!IMGDB_ALLOWED_TYPES.has(type)) throw new Error("Direct ImgDB readback returned an unsupported image type.");
  const lengthHeader = response.headers.get("content-length");
  if (lengthHeader !== null) { const length = Number(lengthHeader); if (!Number.isSafeInteger(length) || length < 1 || length > IMGDB_MAX_IMAGE_BYTES) throw new Error("ImgDB readback exceeded the image size limit."); }
  const reader = response.body?.getReader();
  if (!reader) throw new Error("ImgDB readback returned an empty response.");
  const chunks = []; let total = 0;
  try { while (true) { const { done, value } = await reader.read(); if (done) break; total += value.byteLength; if (total > IMGDB_MAX_IMAGE_BYTES) { await reader.cancel(); throw new Error("ImgDB readback exceeded the image size limit."); } chunks.push(value); } } finally { reader.releaseLock(); }
  if (total < 1) throw new Error("ImgDB readback returned an empty image.");
  const bytes = new Uint8Array(total); let offset = 0; for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const actualHash = await sha256Hex(bytes);
  const checksumMatches = actualHash === expectedHash;
  const receiptSize = Number(expectedReceipt?.size);
  const receiptType = String(expectedReceipt?.contentType || "").split(";")[0].trim().toLowerCase();
  const receiptMatches = Number.isSafeInteger(receiptSize) && receiptSize > 0 && receiptSize === bytes.byteLength && receiptType === type;
  if (!checksumMatches && !receiptMatches) {
    throw new Error("ImgDB readback differs from the source and does not match its upload receipt (readback " + bytes.byteLength + " bytes, " + type + "; receipt " + (Number.isSafeInteger(receiptSize) ? receiptSize : "unknown") + " bytes, " + (receiptType || "unknown") + ").");
  }
  return { byteSize: bytes.byteLength, mimeType: type, checksum: actualHash, checksumMatches, transformed: !checksumMatches && receiptMatches };
}
async function uploadImgdbBytes(env, { assetKey, assetKind, bytes, mimeType, proxyBaseUrl = "" }) {
  if (!env.IMGDB_API_KEY) throw new Error("ImgDB is not configured. Add the IMGDB_API_KEY Worker secret first.");
  if (!assetKey || assetKey.length > 300) throw new Error("A valid asset key is required.");
  if (!["other", "chapter_page", "poster", "banner"].includes(assetKind)) throw new Error("Unsupported image asset type.");
  if (!IMGDB_ALLOWED_TYPES.has(mimeType)) throw new Error("Only JPEG, PNG, WebP and AVIF images are supported.");
  if (!(bytes instanceof Uint8Array) || bytes.byteLength < 1 || bytes.byteLength > IMGDB_MAX_IMAGE_BYTES) {
    throw new Error("Image must be between 1 byte and 10 MB.");
  }

  const checksum = await sha256Hex(bytes);
  const id = "imgdb_" + (await sha256Hex(new TextEncoder().encode(assetKey))).slice(0, 48);
  let prior = await env.DB.prepare(
    "SELECT id, storage_file_id, source_checksum_sha256, upload_state, mime_type, byte_size, asset_kind, receipt_json FROM storage_uploads WHERE asset_key = ? AND storage_provider = 'imgdb' ORDER BY created_at DESC LIMIT 1"
  ).bind(assetKey).first();

  if (prior?.storage_file_id && prior.source_checksum_sha256 === checksum && prior.upload_state === "verified") {
    const relativePath = imgdbProxyPath(prior.asset_kind || assetKind, prior.storage_file_id);
    const priorReceipt = (() => { try { return JSON.parse(prior.receipt_json || "{}"); } catch { return {}; } })();
    await env.DB.prepare(
      "UPDATE storage_uploads SET public_url = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?"
    ).bind(relativePath, prior.id).run();
    return { success: true, alreadyVerified: true, transformed: priorReceipt.verificationMode === "imgdb-receipt-matched-transformed", verificationMode: priorReceipt.verificationMode || "sha256-exact", assetKey, fileId: prior.storage_file_id, url: imgdbProxyUrl(env, relativePath, proxyBaseUrl), path: relativePath, mimeType: prior.mime_type, byteSize: prior.byte_size, sourceByteSize: priorReceipt.sourceSize || prior.byte_size };
  }
  if (prior?.storage_file_id) {
    if (prior.source_checksum_sha256 !== checksum) throw new Error("This asset key already points to a different image. Use a new asset key; the previous ImgDB object was not overwritten.");
    const priorReceipt = (() => { try { return JSON.parse(prior.receipt_json || "{}"); } catch { return {}; } })();
    const check = await imgdbReadback(env, imgdbOriginUrl(prior.storage_file_id), checksum, priorReceipt);
    const relativePath = imgdbProxyPath(prior.asset_kind || assetKind, prior.storage_file_id);
    const receipt = { ...priorReceipt, id: prior.storage_file_id, contentType: check.mimeType, size: check.byteSize, verificationMode: check.transformed ? "imgdb-receipt-matched-transformed" : "sha256-exact", sourceChecksumSha256: checksum, storedChecksumSha256: check.checksum, sourceByteSize: bytes.byteLength, storedByteSize: check.byteSize };
    await env.DB.prepare(
      "UPDATE storage_uploads SET public_url = ?, receipt_json = ?, upload_state = 'verified', verified_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'), last_error = NULL, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?"
    ).bind(relativePath, JSON.stringify(receipt), prior.id).run();
    return { success: true, alreadyVerified: true, transformed: check.transformed, verificationMode: receipt.verificationMode, assetKey, fileId: prior.storage_file_id, url: imgdbProxyUrl(env, relativePath, proxyBaseUrl), path: relativePath, mimeType: check.mimeType, byteSize: check.byteSize, sourceByteSize: bytes.byteLength };
  }

  await env.DB.prepare(
    "INSERT OR IGNORE INTO storage_uploads (id, asset_key, asset_kind, storage_provider, source_checksum_sha256, mime_type, byte_size, upload_state, attempts, receipt_json) VALUES (?, ?, ?, 'imgdb', ?, ?, ?, 'uploading', 1, '{}')"
  ).bind(id, assetKey, assetKind, checksum, mimeType, bytes.byteLength).run();

  try {
    const response = await fetch("https://imgdb.xyz/i", {
      method: "POST",
      headers: { "authorization": "Bearer " + env.IMGDB_API_KEY, "content-type": mimeType },
      body: bytes
    });
    const raw = await response.text();
    let payload;
    try { payload = JSON.parse(raw); } catch { payload = { message: raw.slice(0, 500) }; }
    if (!response.ok) throw new Error("ImgDB upload failed (HTTP " + response.status + "): " + String(payload.message || payload.error || "Unknown ImgDB error").slice(0, 300));
    const data = payload.data || payload.result || payload;
    const fileId = String(data.id || data.fileId || "");
    const publicUrl = String(data.url || data.publicUrl || "");
    if (!fileId || !validImgdbFileId(fileId) || !publicUrl) throw new Error("ImgDB upload response did not include a valid file identifier and URL.");
    const returnedUrl = new URL(publicUrl);
    if (returnedUrl.protocol !== "https:" || returnedUrl.hostname !== "imgdb.xyz" || returnedUrl.port || returnedUrl.username || returnedUrl.password || returnedUrl.search || returnedUrl.hash || returnedUrl.pathname !== "/i/" + fileId) {
      throw new Error("ImgDB returned an unexpected image URL.");
    }
    const relativePath = imgdbProxyPath(assetKind, fileId);
    const receipt = { id: fileId, contentType: data.contentType || mimeType, size: data.size || bytes.byteLength, sourceContentType: mimeType, sourceSize: bytes.byteLength, sourceChecksumSha256: checksum };
    await env.DB.prepare(
      "UPDATE storage_uploads SET storage_file_id = ?, public_url = ?, mime_type = ?, byte_size = ?, upload_state = 'uploaded', uploaded_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'), receipt_json = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?"
    ).bind(fileId, relativePath, mimeType, bytes.byteLength, JSON.stringify(receipt), id).run();
    const verified = await imgdbReadback(env, imgdbOriginUrl(fileId), checksum, receipt);
    const verificationMode = verified.transformed ? "imgdb-receipt-matched-transformed" : "sha256-exact";
    const verifiedReceipt = { ...receipt, verificationMode, storedChecksumSha256: verified.checksum, storedByteSize: verified.byteSize };
    await env.DB.prepare(
      "UPDATE storage_uploads SET upload_state = 'verified', receipt_json = ?, verified_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'), last_error = NULL, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?"
    ).bind(JSON.stringify(verifiedReceipt), id).run();
    return { success: true, alreadyVerified: false, transformed: verified.transformed, verificationMode, assetKey, fileId, url: imgdbProxyUrl(env, relativePath, proxyBaseUrl), path: relativePath, mimeType: verified.mimeType, byteSize: verified.byteSize, sourceByteSize: bytes.byteLength, checksum: verified.checksum };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Image upload failed.";
    const safeMessage = message.replace(/https?:\/\/[^\s"'<>]*imgdb\.xyz[^\s"'<>]*/gi, "[upstream storage]").replace(/imgdb\.xyz/gi, "upstream storage");
    await env.DB.prepare(
      "UPDATE storage_uploads SET upload_state = CASE WHEN storage_file_id IS NULL THEN 'failed' ELSE 'uploaded' END, attempts = attempts + 1, last_error = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?"
    ).bind(safeMessage.slice(0, 1000), id).run();
    throw error;
  }
}


async function processBulkChapterPages(env, batchId, proxyBaseUrl) {
  await env.DB.prepare("UPDATE source_chapter_pages SET validation_state='pending' WHERE validation_state='checking' AND (last_checked_at IS NULL OR last_checked_at < strftime('%Y-%m-%dT%H:%M:%fZ','now','-15 minutes')) AND source_chapter_id IN (SELECT id FROM source_chapters WHERE batch_id=?)").bind(batchId).run();
  const claimedResult = await env.DB.prepare(
    "UPDATE source_chapter_pages SET validation_state='checking',last_checked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id IN (SELECT p.id FROM source_chapter_pages p JOIN source_chapters c ON c.id=p.source_chapter_id WHERE c.batch_id=? AND p.validation_state='pending' ORDER BY c.id,p.page_index LIMIT 15) AND validation_state='pending' RETURNING id,image_url,page_index"
  ).bind(batchId).all();
  const claimed = claimedResult.results || [];
  if (!claimed.length) {
    const active = await env.DB.prepare("SELECT COUNT(*) AS n FROM source_chapter_pages p JOIN source_chapters c ON c.id=p.source_chapter_id WHERE c.batch_id=? AND p.validation_state='checking'").bind(batchId).first();
    return { success:true, done:Number(active?.n || 0) === 0, busy:Number(active?.n || 0) > 0, verified:0, skipped:0, failed:0, uploaded:0 };
  }

  let verifiedCount = 0, skippedCount = 0, failedCount = 0, uploadedCount = 0;
  const prepared = [];
  const failPage = async (page, message, code = "upload_failed") => {
    const safe = String(message || "Image processing failed.").slice(0,900);
    await env.DB.prepare("UPDATE source_chapter_pages SET validation_state='pending',error_code=?,error_message=?,last_checked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(code,safe,page.id).run();
    failedCount++;
  };

  const processOne = async page => {
    try {
      const sourceUrl = String(page.image_url || "");
      const host = new URL(sourceUrl).hostname.toLowerCase();
      if (host === "atsu.moe" || host.endsWith(".atsu.moe")) {
        await env.DB.prepare("UPDATE source_chapter_pages SET validation_state='excluded',error_code='atsu_source_skipped',error_message='Atsu-hosted image intentionally excluded; original URL retained.',last_checked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(page.id).run();
        skippedCount++;
        return;
      }
      const fetched = await fetchSourceImage(sourceUrl,env);
      const assetKey = "chapter-page:" + page.id;
      const checksum = await sha256Hex(fetched.bytes);
      const storageId = "imgdb_" + (await sha256Hex(new TextEncoder().encode(assetKey))).slice(0,48);
      const prior = await env.DB.prepare("SELECT id,storage_file_id,source_checksum_sha256,upload_state,mime_type,byte_size,asset_kind,receipt_json FROM storage_uploads WHERE asset_key=? AND storage_provider='imgdb' ORDER BY created_at DESC LIMIT 1").bind(assetKey).first();

      if (prior?.storage_file_id) {
        if (prior.source_checksum_sha256 !== checksum) throw new Error("This page's existing ImgDB record has a different source checksum; refusing to replace it.");
        const priorReceipt = (() => { try { return JSON.parse(prior.receipt_json || "{}"); } catch { return {}; } })();
        const check = await imgdbReadback(env,imgdbOriginUrl(prior.storage_file_id),checksum,priorReceipt);
        const receipt = {...priorReceipt,id:prior.storage_file_id,contentType:check.mimeType,size:check.byteSize,verificationMode:check.transformed?"imgdb-receipt-matched-transformed":"sha256-exact",sourceChecksumSha256:checksum,storedChecksumSha256:check.checksum,sourceByteSize:fetched.bytes.byteLength,storedByteSize:check.byteSize};
        const relativePath = imgdbProxyPath("chapter_page",prior.storage_file_id);
        await env.DB.prepare("UPDATE storage_uploads SET public_url=?,receipt_json=?,upload_state='verified',verified_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),last_error=NULL,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),source_chapter_page_id=? WHERE id=?").bind(relativePath,JSON.stringify(receipt),page.id,prior.id).run();
        await env.DB.prepare("UPDATE source_chapter_pages SET validation_state='valid',http_status=200,mime_type=?,byte_size=?,checksum_sha256=?,last_checked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),error_code=NULL,error_message=NULL WHERE id=?").bind(check.mimeType,check.byteSize,check.checksum,page.id).run();
        verifiedCount++;
        return;
      }

      await env.DB.prepare("INSERT OR IGNORE INTO storage_uploads (id,asset_key,asset_kind,source_url,storage_provider,source_checksum_sha256,mime_type,byte_size,upload_state,attempts,receipt_json,source_chapter_page_id) VALUES (?,?,'chapter_page',?,'imgdb',?,?,?,'uploading',1,'{}',?)").bind(storageId,assetKey,sourceUrl,checksum,fetched.mimeType,fetched.bytes.byteLength,page.id).run();
      await env.DB.prepare("UPDATE storage_uploads SET source_url=?,source_checksum_sha256=?,mime_type=?,byte_size=?,upload_state='uploading',attempts=attempts+1,last_error=NULL,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),source_chapter_page_id=? WHERE asset_key=? AND storage_provider='imgdb'").bind(sourceUrl,checksum,fetched.mimeType,fetched.bytes.byteLength,page.id,assetKey).run();
      prepared.push({page,assetKey,storageId,sourceUrl,bytes:fetched.bytes,mimeType:fetched.mimeType,checksum,name:page.id});
    } catch (error) {
      await failPage(page,error instanceof Error?error.message:"Source image fetch failed.");
    }
  };

  // Keep source fetching bounded so one bulk batch does not overwhelm the source bridge.
  for (let i=0;i<claimed.length;i+=5) await Promise.all(claimed.slice(i,i+5).map(processOne));

  if (!prepared.length) return {success:true,done:false,verified:verifiedCount,skipped:skippedCount,failed:failedCount,uploaded:0};

  const typeCode = {"image/jpeg":1,"image/png":2,"image/webp":3,"image/avif":4};
  const parts = [];
  let bodyBytes = 0;
  for (const item of prepared) {
    const code = typeCode[item.mimeType];
    if (!code) {
      await failPage(item.page,"Unsupported image MIME type returned by source bridge.");
      continue;
    }
    const nameBytes = new TextEncoder().encode(item.name);
    const header = new ArrayBuffer(1+4+nameBytes.byteLength+4);
    const view = new DataView(header);
    view.setUint8(0,code);
    view.setUint32(1,nameBytes.byteLength,true);
    new Uint8Array(header,5,nameBytes.byteLength).set(nameBytes);
    view.setUint32(5+nameBytes.byteLength,item.bytes.byteLength,true);
    parts.push(header,item.bytes);
    bodyBytes += header.byteLength+item.bytes.byteLength;
    item.bulkIndex = parts.length/2-1;
  }
  const ready = prepared.filter(item=>Number.isInteger(item.bulkIndex));
  if (!ready.length) return {success:true,done:false,verified:verifiedCount,skipped:skippedCount,failed:failedCount,uploaded:0};
  if (bodyBytes > 95_000_000) {
    for (const item of ready) await failPage(item.page,"Bulk upload exceeds ImgDB's 95 MB request limit.");
    return {success:true,done:false,verified:verifiedCount,skipped:skippedCount,failed:failedCount,uploaded:0};
  }

  let response;
  try {
    response = await fetch("https://imgdb.xyz/i/bulk",{
      method:"POST",
      headers:{"authorization":"Bearer "+env.IMGDB_API_KEY,"content-type":"application/x-bulk-raw","accept":"application/json"},
      body:new Blob(parts),
      signal:AbortSignal.timeout(90000)
    });
  } catch (error) {
    const message = "Bulk upload connection failed; response may be unknown. Check ImgDB before retrying to avoid duplicate uploads. " + (error instanceof Error?error.message:"Network error.");
    for (const item of ready) {
      await env.DB.prepare("UPDATE storage_uploads SET upload_state=CASE WHEN storage_file_id IS NULL THEN 'failed' ELSE 'uploaded' END,last_error=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(message.slice(0,900),item.storageId).run();
      await failPage(item.page,message,"bulk_response_unknown");
    }
    return {success:true,done:false,verified:verifiedCount,skipped:skippedCount,failed:failedCount,uploaded:0,unknown:true};
  }

  const raw = await response.text();
  let payload;
  try { payload=JSON.parse(raw); } catch { payload={error:raw.slice(0,500)}; }
  if (!response.ok) {
    const message = "ImgDB bulk upload failed (HTTP "+response.status+"): "+String(payload.error||"Unknown ImgDB error").slice(0,300);
    for (const item of ready) {
      await env.DB.prepare("UPDATE storage_uploads SET upload_state=CASE WHEN storage_file_id IS NULL THEN 'failed' ELSE 'uploaded' END,last_error=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(message.slice(0,900),item.storageId).run();
      await failPage(item.page,message,"bulk_upload_failed");
    }
    return {success:true,done:false,verified:verifiedCount,skipped:skippedCount,failed:failedCount,uploaded:0,retryAfter:response.headers.get("retry-after")||null};
  }

  const results = Array.isArray(payload.results)?payload.results:[];
  const resultByName = new Map(results.filter(item=>item&&typeof item.name==="string").map(item=>[item.name,item]));
  const verifyQueue = [];
  for (const item of ready) {
    const result = resultByName.get(item.name);
    if (!result || Number(result.index)!==item.bulkIndex || result.name!==item.name) {
      const message = "ImgDB bulk response did not contain the matching page name and index.";
      await env.DB.prepare("UPDATE storage_uploads SET upload_state='failed',last_error=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(message,item.storageId).run();
      await failPage(item.page,message,"bulk_mapping_failed");
      continue;
    }
    if (result.ok !== true) {
      const message = "ImgDB rejected this image (HTTP "+Number(result.status||0)+"): "+String(result.error||"Upload failed.").slice(0,300);
      await env.DB.prepare("UPDATE storage_uploads SET upload_state='failed',last_error=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(message,item.storageId).run();
      await failPage(item.page,message,"bulk_item_failed");
      continue;
    }
    const fileId=String(result.id||"");
    let returned;
    try { returned=new URL(String(result.url||"")); } catch {}
    if (!validImgdbFileId(fileId)||!returned||returned.protocol!=="https:"||returned.hostname!=="imgdb.xyz"||returned.port||returned.username||returned.password||returned.search||returned.hash||returned.pathname!=="/i/"+fileId) {
      const message="ImgDB returned an invalid image identifier or URL for this page.";
      await env.DB.prepare("UPDATE storage_uploads SET upload_state='failed',last_error=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(message,item.storageId).run();
      await failPage(item.page,message,"bulk_receipt_invalid");
      continue;
    }
    const contentType=String(result.contentType||item.mimeType).split(";")[0].trim().toLowerCase();
    const size=Number(result.size);
    if (!IMGDB_ALLOWED_TYPES.has(contentType)||!Number.isSafeInteger(size)||size<1||size>IMGDB_MAX_IMAGE_BYTES) {
      const message="ImgDB returned an invalid content type or size for this page.";
      await env.DB.prepare("UPDATE storage_uploads SET storage_file_id=?,upload_state='uploaded',last_error=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(fileId,message,item.storageId).run();
      await failPage(item.page,message,"bulk_receipt_invalid");
      continue;
    }
    const relativePath=imgdbProxyPath("chapter_page",fileId);
    const receipt={id:fileId,contentType,size,sourceContentType:item.mimeType,sourceSize:item.bytes.byteLength,sourceChecksumSha256:item.checksum};
    await env.DB.prepare("UPDATE storage_uploads SET storage_file_id=?,public_url=?,mime_type=?,byte_size=?,source_checksum_sha256=?,upload_state='uploaded',uploaded_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),receipt_json=?,last_error=NULL,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),source_chapter_page_id=? WHERE id=?").bind(fileId,relativePath,item.mimeType,item.bytes.byteLength,item.checksum,JSON.stringify(receipt),item.page.id,item.storageId).run();
    verifyQueue.push({...item,fileId,relativePath,receipt});
    uploadedCount++;
  }

  for (let i=0;i<verifyQueue.length;i+=4) {
    await Promise.all(verifyQueue.slice(i,i+4).map(async item=>{
      try {
        const check=await imgdbReadback(env,imgdbOriginUrl(item.fileId),item.checksum,item.receipt);
        const verificationMode=check.transformed?"imgdb-receipt-matched-transformed":"sha256-exact";
        const verifiedReceipt={...item.receipt,verificationMode,storedChecksumSha256:check.checksum,storedByteSize:check.byteSize};
        await env.DB.prepare("UPDATE storage_uploads SET upload_state='verified',receipt_json=?,verified_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),last_error=NULL,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(JSON.stringify(verifiedReceipt),item.storageId).run();
        await env.DB.prepare("UPDATE source_chapter_pages SET validation_state='valid',http_status=200,mime_type=?,byte_size=?,checksum_sha256=?,last_checked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),error_code=NULL,error_message=NULL WHERE id=?").bind(check.mimeType,check.byteSize,check.checksum,item.page.id).run();
        verifiedCount++;
      } catch(error) {
        const message=error instanceof Error?error.message:"ImgDB readback verification failed.";
        await env.DB.prepare("UPDATE storage_uploads SET upload_state='uploaded',last_error=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(message.slice(0,900),item.storageId).run();
        await failPage(item.page,message,"readback_failed");
      }
    }));
  }

  return {success:true,done:false,verified:verifiedCount,skipped:skippedCount,failed:failedCount,uploaded:uploadedCount};
}

async function serveImgdbMedia(request, env, pathname) {
  const match = pathname.match(/^\/(poster|banner|chapter|other)\/([A-Za-z0-9_-]{1,160})$/);
  if (!match) return fail("Image not found.", 404);
  if (request.method !== "GET" && request.method !== "HEAD") return fail("Method not allowed.", 405);
  if (!env.IMGDB_API_KEY) return fail("Image storage is temporarily unavailable.", 503);

  const segment = match[1];
  const fileId = match[2];
  const assetKind = segment === "chapter" ? "chapter_page" : segment;
  const record = await env.DB.prepare(
    "SELECT asset_kind FROM storage_uploads WHERE storage_file_id = ? AND storage_provider = 'imgdb' AND upload_state IN ('uploaded','verified') LIMIT 1"
  ).bind(fileId).first();
  if (!record || record.asset_kind !== assetKind) return fail("Image not found.", 404);

  const cacheKey = new Request(new URL(request.url).origin + pathname, { method: "GET" });
  const cache = globalThis.caches?.default;
  if (cache && request.method === "GET") {
    const cached = await cache.match(cacheKey);
    if (cached) return request.method === "HEAD" ? new Response(null, { status: cached.status, headers: cached.headers }) : cached;
  }

  const bridgeUrl = mangahostProxyEndpoint(env, "/bridge/imgdb/" + encodeURIComponent(fileId));
  const upstream = await fetch(bridgeUrl, {
    method: "GET",
    headers: { "x-imgdb-api-key": env.IMGDB_API_KEY, "accept": "image/*" },
    redirect: "manual",
    signal: AbortSignal.timeout(25000)
  });
  if (upstream.status >= 300 && upstream.status < 400) {
    await upstream.body?.cancel();
    return fail("Image source returned an unexpected redirect.", 502);
  }
  if (!upstream.ok) {
    await upstream.body?.cancel();
    return fail(upstream.status === 404 ? "Image not found." : "Image storage is temporarily unavailable.", upstream.status === 404 ? 404 : 502);
  }

  const declaredType = (upstream.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!IMGDB_ALLOWED_TYPES.has(declaredType)) {
    await upstream.body?.cancel();
    return fail("Image storage returned an unsupported image type.", 502);
  }
  const reader = upstream.body?.getReader();
  if (!reader) return fail("Image storage returned an empty response.", 502);
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > IMGDB_MAX_IMAGE_BYTES) {
        await reader.cancel();
        return fail("Image exceeds the allowed size.", 502);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  if (!total) return fail("Image storage returned an empty response.", 502);
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const actualType = sniffImageType(bytes);
  if (!actualType || actualType !== declaredType) return fail("Image storage returned invalid image data.", 502);

  const etag = '"' + await sha256Hex(bytes) + '"';
  const headers = new Headers({
    "content-type": actualType,
    "content-length": String(bytes.byteLength),
    "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
    "etag": etag,
    "x-content-type-options": "nosniff",
    "cross-origin-resource-policy": "cross-origin",
    "access-control-allow-origin": "*"
  });
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  const response = new Response(request.method === "HEAD" ? null : bytes, { status: 200, headers });
  if (cache && request.method === "GET") await cache.put(cacheKey, response.clone());
  return response;
}


async function stableId(prefix, value) { return prefix + "_" + (await sha256Hex(new TextEncoder().encode(String(value)))).slice(0,40); }
function jsonValue(value, fallback) { if(value==null||value==="") return fallback; if(typeof value==="object") return value; try{return JSON.parse(value);}catch{return fallback;} }
function firstValue(object,keys,fallback="") { for(const key of keys) if(object[key]!=null&&object[key]!=="") return object[key]; return fallback; }
function normalizeChapterPages(chapter) {
 const raw=firstValue(chapter,["image_urls","pages","page_urls","images"],[]);
 const values=Array.isArray(raw)?raw:(typeof raw==="string"?jsonValue(raw,[]):[]);
 return values.map((item,index)=>{if(typeof item==="string")return{index,url:item};if(!item||typeof item!=="object")return null;const n=item.page_index??item.page??item.index;return{index:Number.isInteger(Number(n))?Number(n):index,url:firstValue(item,["image_url","url","src","original_url"])};}).filter(x=>x&&x.url);
}
async function stageCatalogueRows(env,batchId,rows) {
 let titles=0,chapters=0,pages=0,atsu=0,statements=[];
 const flush=async()=>{if(statements.length){await env.DB.batch(statements);statements=[];}};
 const queue=async(statement)=>{statements.push(statement);if(statements.length>=100)await flush();};
 for(const item of rows) {
  const row=item?.payload;if(!row||typeof row!=="object"||Array.isArray(row))throw new Error("Every catalogue row must be an object.");
  const mangaId=String(firstValue(row,["manga_id","id","source_manga_id"])).trim(),title=String(firstValue(row,["title","name"])).trim();
  if(!mangaId||!title)throw new Error("Catalogue row is missing manga_id or title (row "+(Number(item.rowIndex)+1)+").");
  const mangaPk=mangaId.slice(0,180),slug=(String(firstValue(row,["slug"],title)).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,150)||"manga")+"-"+(await stableId("s",mangaPk)).slice(-8);
  const genres=jsonValue(row.genres,[]),authors=jsonValue(row.authors??row.author,[]),description=String(firstValue(row,["description","synopsis"]));
  await queue(env.DB.prepare("INSERT INTO manga (id,slug,title,description,manga_type,status,release_year,authors_json,genres_json,metadata_json,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,strftime('%Y-%m-%dT%H:%M:%fZ','now')) ON CONFLICT(id) DO UPDATE SET title=excluded.title,description=excluded.description,manga_type=excluded.manga_type,status=excluded.status,release_year=excluded.release_year,authors_json=excluded.authors_json,genres_json=excluded.genres_json,metadata_json=excluded.metadata_json,updated_at=excluded.updated_at")
   .bind(mangaPk,slug,title,description,String(firstValue(row,["type","manga_type"]))||null,String(row.status||"")||null,Number(row.year)||null,JSON.stringify(Array.isArray(authors)?authors:String(authors).split(/,\s*/).filter(Boolean)),JSON.stringify(Array.isArray(genres)?genres:String(genres).split(/,\s*/).filter(Boolean)),JSON.stringify(row)));
  titles++;
  for(const [kind,sourceUrl] of [["poster",row.poster_url],["banner",row.banner_url]]) if(typeof sourceUrl==="string"&&sourceUrl.startsWith("https://")) {
   const artId=await stableId("art",mangaPk+":"+kind+":"+sourceUrl);
   await queue(env.DB.prepare("INSERT OR IGNORE INTO manga_artwork (id,manga_id,kind,provider,source_url,verification_status,metadata_json) VALUES (?,?,?,'source-csv',?,'pending',?)").bind(artId,mangaPk,kind,sourceUrl,JSON.stringify({source:"catalogue-csv"})));
  }
  const externalProviders={mal_id:"mal",anilist_id:"anilist",mangadex_id:"mangadex",kitsu_id:"kitsu",comick_id:"comick",mangabaka_id:"mangabaka",mangadot_id:"mangadot",aniworks_id:"aniworks",mangaupdates_id:"mangaupdates",anime_planet_id:"animeplanet",shikimori_id:"shikimori",ann_id:"ann",anidb_id:"anidb"};
  for(const [field,provider] of Object.entries(externalProviders)) {
   const providerId=String(row[field]||"").trim();
   if(providerId) await queue(env.DB.prepare("INSERT OR IGNORE INTO manga_external_ids (manga_id,provider,provider_id,provenance) VALUES (?,?,?,'catalogue-csv')").bind(mangaPk,provider,providerId));
  }
  await queue(env.DB.prepare("INSERT INTO manga_source_records (id,batch_id,source_name,source_manga_id,source_title,mal_id,source_type,source_status,source_year,source_author,source_genres_json,source_description,source_score,reported_chapters,indexed_chapters,origin,review_state,raw_record_json) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(source_name,source_manga_id) DO UPDATE SET batch_id=excluded.batch_id,source_title=excluded.source_title,mal_id=excluded.mal_id,source_type=excluded.source_type,source_status=excluded.source_status,source_year=excluded.source_year,source_author=excluded.source_author,source_genres_json=excluded.source_genres_json,source_description=excluded.source_description,source_score=excluded.source_score,reported_chapters=excluded.reported_chapters,indexed_chapters=excluded.indexed_chapters,origin=excluded.origin,raw_record_json=excluded.raw_record_json,last_seen_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')")
   .bind(await stableId("src","catalogue:"+mangaPk),batchId,"catalogue",mangaPk,title,String(row.mal_id||"")||null,String(row.type||"")||null,String(row.status||"")||null,Number(row.year)||null,String(row.author||"")||null,JSON.stringify(String(row.genres||"").split(/,\s*/).filter(Boolean)),description,Number(row.rating)||null,Number(row.total_chapters)||null,Number(row.saved_chapters)||null,String(row.sources||"")||null,"staging",JSON.stringify(row)));
  let chapterList=jsonValue(row.chapters_json,[]);
  if(!Array.isArray(chapterList))throw new Error("chapters_json must be a JSON array for manga "+mangaId+".");
  // Support flattened catalogue exports where each CSV row represents one chapter.
  if(chapterList.length===0 && row.chapter_id!=null && String(row.chapter_id).trim()!=="") {
   const rawPages=firstValue(row,["image_urls","page_urls","pages"],[]);
   let imageUrls=Array.isArray(rawPages)?rawPages:(typeof rawPages==="string"?(Array.isArray(jsonValue(rawPages,null))?jsonValue(rawPages,[]):rawPages.split(/\s*\|\s*|\r?\n/)):[]);
   imageUrls=imageUrls.map(value=>String(value||"").trim()).filter(value=>/^https:\/\//i.test(value));
   chapterList.push({
    source:firstValue(row,["source","source_name","provider"],"catalogue"),
    series_id:mangaId,
    chapter_id:String(row.chapter_id),
    title:firstValue(row,["chapter_title","title"],""),
    chapter_number:firstValue(row,["chapter_number","number"],""),
    volume:firstValue(row,["volume","volume_label"],""),
    language:firstValue(row,["language"],""),
    url:firstValue(row,["chapter_url","url"],""),
    image_urls:imageUrls,
    page_state:firstValue(row,["page_state","source_page_state"],"unreviewed")
   });
  }
  for(let ci=0;ci<chapterList.length;ci++) {
   const chapter=chapterList[ci];if(!chapter||typeof chapter!=="object")continue;
   const sourceName=String(firstValue(chapter,["source","source_name","provider"],"catalogue")).toLowerCase().slice(0,80),seriesId=String(firstValue(chapter,["series_id","source_series_id","manga_id"],mangaId)),chapterId=String(firstValue(chapter,["chapter_id","source_chapter_id","id"],String(ci))),pageList=normalizeChapterPages(chapter);
   const chapterPk=await stableId("sch",sourceName+":"+seriesId+":"+chapterId);
   await queue(env.DB.prepare("INSERT INTO source_chapters (id,batch_id,manga_id,source_name,source_series_id,source_chapter_id,source_title,chapter_number,volume_label,language,chapter_label,chapter_url,listed_pages,indexed_pages,source_page_state,ingestion_state,raw_record_json) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'staged',?) ON CONFLICT(source_name,source_series_id,source_chapter_id) DO UPDATE SET batch_id=excluded.batch_id,manga_id=excluded.manga_id,source_title=excluded.source_title,chapter_number=excluded.chapter_number,volume_label=excluded.volume_label,language=excluded.language,chapter_label=excluded.chapter_label,chapter_url=excluded.chapter_url,listed_pages=excluded.listed_pages,indexed_pages=excluded.indexed_pages,source_page_state=excluded.source_page_state,raw_record_json=excluded.raw_record_json")
    .bind(chapterPk,batchId,mangaPk,sourceName,seriesId,chapterId,String(chapter.title||"")||null,Number(chapter.chapter_number??chapter.number)||null,String(chapter.volume||chapter.volume_label||"")||null,String(chapter.language||"")||null,String(chapter.chapter_label||"")||null,String(chapter.url||chapter.chapter_url||"")||null,pageList.length,pageList.length,String(chapter.page_state||chapter.source_page_state||"")||null,JSON.stringify(chapter)));
   for(const page of pageList) {
    const pageUrl=String(page.url).trim();if(!/^https:\/\//i.test(pageUrl))throw new Error("Invalid page URL in chapter "+chapterId+".");
    const pagePk=await stableId("page",sourceName+":"+seriesId+":"+chapterId+":"+page.index);
    const host=(()=>{try{return new URL(pageUrl).hostname.toLowerCase();}catch{return "";}})(),skip=host==="atsu.moe"||host.endsWith(".atsu.moe");
    await queue(env.DB.prepare("INSERT INTO source_chapter_pages (id,source_chapter_id,page_index,image_url,source_page_state,validation_state,raw_record_json) VALUES (?,?,?,?,?,?,?) ON CONFLICT(source_chapter_id,page_index) DO UPDATE SET image_url=excluded.image_url,source_page_state=excluded.source_page_state,raw_record_json=excluded.raw_record_json")
     .bind(pagePk,chapterPk,page.index,pageUrl,String(chapter.page_state||"unreviewed"),skip?"excluded":"pending",JSON.stringify({sourceUrl:pageUrl,sourceIndex:page.index})));
    pages++;if(skip)atsu++;
   }
   chapters++;
  }
 }
 await flush();
 return {titles,chapters,pages,atsuSkipped:atsu};
}

async function handleAdmin(request, env, url) {
  if (!env.ADMIN_TOKEN) return fail("Admin access is not configured yet.", 503);
  if (!authorized(request, env)) return fail("Unauthorised.", 401);

  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method;


  if (method === "GET" && path === "/api/admin/logs") {
    const limit=Math.min(500,Math.max(1,Number(url.searchParams.get("limit"))||200));
    const level=String(url.searchParams.get("level")||"").toLowerCase();
    const search=String(url.searchParams.get("q")||"").trim().slice(0,200);
    const clauses=[],params=[];
    if(["info","warn","error"].includes(level)){clauses.push("level = ?");params.push(level);}
    if(search){clauses.push("(message LIKE ? OR path LIKE ? OR details_json LIKE ?)");params.push("%"+search+"%","%"+search+"%","%"+search+"%");}
    const where=clauses.length?" WHERE "+clauses.join(" AND "):"";
    const rows=await env.DB.prepare("SELECT id,created_at,level,method,path,status_code,duration_ms,message,details_json FROM app_logs"+where+" ORDER BY id DESC LIMIT ?").bind(...params,limit).all();
    return json({success:true,logs:rows.results||[]});
  }

  if (method === "GET" && path === "/api/admin/server-ip") {
    const providers = [
      { url: "https://api.ipify.org?format=json", parse: async response => (await response.json()).ip },
      { url: "https://checkip.amazonaws.com", parse: async response => (await response.text()).trim() },
      { url: "https://icanhazip.com", parse: async response => (await response.text()).trim() }
    ];
    const errors = [];
    for (const provider of providers) {
      try {
        const response = await fetch(provider.url, { headers: { "accept": "application/json,text/plain" }, signal: AbortSignal.timeout(8000) });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const ip = String(await provider.parse(response)).trim();
        const ipv4 = /^(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)$/.test(ip);
        const ipv6 = ip.includes(":") && /^[0-9a-f:]+$/i.test(ip) && ip.length <= 45;
        if (!ipv4 && !ipv6) throw new Error("Provider returned an invalid IP address.");
        return json({ success: true, ip, family: ipv4 ? 4 : 6, source: new URL(provider.url).hostname });
      } catch (error) {
        errors.push(new URL(provider.url).hostname + ": " + (error instanceof Error ? error.message : "request failed"));
      }
    }
    return fail("Could not detect the VPS outbound IP. " + errors.join("; "), 502);
  }

  if (method === "GET" && path === "/api/admin/storage/account") {
    if (!env.IMGDB_API_KEY) return fail("ImgDB is not configured. Add the IMGDB_API_KEY Worker secret first.", 503);
    const response = await fetch("https://imgdb.xyz/account", { headers: { "authorization": "Bearer " + env.IMGDB_API_KEY, "accept": "application/json" } });
    const raw = await response.text();
    let account;
    try { account = JSON.parse(raw); } catch { account = { response: raw.slice(0, 2000) }; }
    if (!response.ok) return fail("ImgDB account check failed (HTTP " + response.status + "). Verify the API key and partner access.", response.status === 401 || response.status === 403 ? 502 : 502);
    return json({ success: true, account: stripSecrets(account) });
  }


  if (method === "POST" && path === "/api/admin/storage/import-url") {
    if (!env.IMGDB_API_KEY) return fail("ImgDB is not configured. Add the IMGDB_API_KEY Worker secret first.", 503);
    const body = await readJson(request);
    const assetKey = String(body.assetKey || "").trim();
    const sourceUrl = String(body.sourceUrl || "").trim();
    const assetKind = String(body.assetKind || "chapter_page");
    if (!assetKey || assetKey.length > 300) return fail("A valid stable asset key is required.");
    if (!["poster", "banner", "chapter_page"].includes(assetKind)) return fail("Asset type must be poster, banner or chapter_page.");
    let parsed;
    try { parsed = validateSourceImageUrl(sourceUrl); }
    catch (error) { return fail(error.message, 400); }
    const safeSourceUrl = parsed.origin + "/[redacted]";
    const prior = await env.DB.prepare(
      "SELECT id, storage_file_id, asset_kind, public_url, source_checksum_sha256, upload_state, mime_type, byte_size FROM storage_uploads WHERE asset_key = ? AND storage_provider = 'imgdb' ORDER BY created_at DESC LIMIT 1"
    ).bind(assetKey).first();
    if (prior?.upload_state === "verified" && prior.storage_file_id) {
      const relativePath = imgdbProxyPath(prior.asset_kind || assetKind, prior.storage_file_id);
      await env.DB.prepare(
        "UPDATE storage_uploads SET public_url = ?, receipt_json = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?"
      ).bind(relativePath, JSON.stringify({id:prior.storage_file_id,contentType:prior.mime_type || "application/octet-stream",size:prior.byte_size || 0}), prior.id).run();
      return json({success:true,alreadyVerified:true,assetKey,fileId:prior.storage_file_id,url:imgdbProxyUrl(env,relativePath,url.origin),path:relativePath,mimeType:prior.mime_type,byteSize:prior.byte_size});
    }
    const rowId = "imgdb_" + (await sha256Hex(new TextEncoder().encode(assetKey))).slice(0,48);
    await env.DB.prepare(
      "INSERT OR IGNORE INTO storage_uploads (id, asset_key, asset_kind, source_url, storage_provider, upload_state, attempts, receipt_json) VALUES (?, ?, ?, ?, 'imgdb', 'queued', 0, '{}')"
    ).bind(rowId,assetKey,assetKind,safeSourceUrl).run();
    await env.DB.prepare(
      "UPDATE storage_uploads SET source_url = ?, upload_state = 'uploading', attempts = attempts + 1, last_error = NULL, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE asset_key = ? AND storage_provider = 'imgdb'"
    ).bind(safeSourceUrl,assetKey).run();
    try {
      const fetched = await fetchSourceImage(sourceUrl, env);
      const result = await uploadImgdbBytes(env,{assetKey,assetKind,bytes:fetched.bytes,mimeType:fetched.mimeType,proxyBaseUrl:url.origin});
      await env.DB.prepare(
        "UPDATE storage_uploads SET source_url = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE asset_key = ? AND storage_provider = 'imgdb'"
      ).bind(safeSourceUrl,assetKey).run();
      return json({...result,sourceHost:parsed.hostname});
    } catch (error) {
      const message = error instanceof Error ? error.message : "Source image import failed.";
      const safeMessage = message.replace(/https?:\/\/[^\s"'<>]*imgdb\.xyz[^\s"'<>]*/gi, "[upstream storage]").replace(/imgdb\.xyz/gi, "upstream storage");
      await writeAppLog(env,{level:"error",method,path,statusCode:502,message:"Image URL import failed: "+safeMessage,details:{assetKey,assetKind,sourceHost:parsed.hostname,stack:error instanceof Error?String(error.stack||"").slice(0,5000):""}});
      await env.DB.prepare(
        "UPDATE storage_uploads SET upload_state = CASE WHEN storage_file_id IS NULL THEN 'failed' ELSE upload_state END, last_error = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE asset_key = ? AND storage_provider = 'imgdb'"
      ).bind(safeMessage.slice(0,1000),assetKey).run();
      return fail(safeMessage,502);
    }
  }

  if (method === "GET" && path === "/api/admin/storage/recent") {
    const result = await env.DB.prepare(
      "SELECT asset_key, asset_kind, source_url, storage_file_id, public_url, mime_type, byte_size, upload_state, attempts, last_error, receipt_json, uploaded_at, verified_at, created_at FROM storage_uploads ORDER BY created_at DESC LIMIT 20"
    ).all();
    const uploads = (result.results || []).map(row => ({
      ...row,
      verification_mode: (() => { try { return JSON.parse(row.receipt_json || "{}").verificationMode || null; } catch { return null; } })(),
      url: row.public_url ? imgdbProxyUrl(env, row.public_url, url.origin) : null
    }));
    return json({ success: true, uploads });
  }

  if (method === "POST" && path === "/api/admin/storage/test-upload") {
    if (!env.IMGDB_API_KEY) return fail("ImgDB is not configured. Add the IMGDB_API_KEY Worker secret first.", 503);
    const length = Number(request.headers.get("content-length") || 0);
    if (length > IMGDB_MAX_IMAGE_BYTES) return fail("Test image must be 10 MB or smaller.");
    const mimeType = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (bytes.byteLength > IMGDB_MAX_IMAGE_BYTES) return fail("Test image must be 10 MB or smaller.");
    const assetKey = String(request.headers.get("x-asset-key") || "").trim();
    try {
      const result = await uploadImgdbBytes(env, { assetKey, assetKind: "other", bytes, mimeType, proxyBaseUrl: url.origin });
      return json(result);
    } catch (error) {
      return fail(error instanceof Error ? error.message : "ImgDB test upload failed.", 502);
    }
  }


  if (method === "POST" && path === "/api/admin/catalogue/rows") {
    const body=await readJson(request),batchId=String(body.batchId||"");
    if(!BATCH_ID_PATTERN.test(batchId)||!Array.isArray(body.rows)||!body.rows.length||body.rows.length>10)return fail("Send a batch ID and 1–10 catalogue rows.");
    const batch=await env.DB.prepare("SELECT id,status FROM import_batches WHERE id=?").bind(batchId).first();
    if(!batch||batch.status!=="running")return fail("Catalogue import batch is not active.",409);
    return json({success:true,stats:await stageCatalogueRows(env,batchId,body.rows)});
  }
  if (method === "POST" && path === "/api/admin/catalogue/rebuild-chapters") {
    const body=await readJson(request),batchId=String(body.batchId||""),offset=Math.max(0,Number(body.offset)||0);
    if(!BATCH_ID_PATTERN.test(batchId)) return fail("Invalid catalogue batch ID.");
    const batch=await env.DB.prepare("SELECT id FROM import_batches WHERE id=?").bind(batchId).first();
    if(!batch) return fail("Catalogue import batch not found.",404);
    const rows=await env.DB.prepare("SELECT row_index,payload_json FROM import_rows WHERE batch_id=? ORDER BY row_index LIMIT 25 OFFSET ?").bind(batchId,offset).all();
    const items=(rows.results||[]).map(row=>({rowIndex:row.row_index,payload:jsonValue(row.payload_json,{})}));
    const stats=items.length?await stageCatalogueRows(env,batchId,items):{titles:0,chapters:0,pages:0,atsuSkipped:0};
    return json({success:true,offset,nextOffset:offset+items.length,done:items.length<25,processed:items.length,stats});
  }

  if (method === "POST" && path === "/api/admin/catalogue/process-bulk") {
    if (!env.IMGDB_API_KEY) return fail("ImgDB account is not configured.",503);
    const body=await readJson(request),batchId=String(body.batchId||"");
    if(!BATCH_ID_PATTERN.test(batchId)) return fail("Invalid catalogue batch ID.");
    const batch=await env.DB.prepare("SELECT id,status FROM import_batches WHERE id=?").bind(batchId).first();
    if(!batch) return fail("Catalogue import batch not found.",404);
    return json(await processBulkChapterPages(env,batchId,url.origin));
  }

  if (method === "POST" && path === "/api/admin/catalogue/process-next") {
    if (!env.IMGDB_API_KEY) return fail("ImgDB account is not configured.",503);
    const body=await readJson(request),batchId=String(body.batchId||"");
    if(!BATCH_ID_PATTERN.test(batchId)) return fail("Invalid catalogue batch ID.");
    const batch=await env.DB.prepare("SELECT id,status FROM import_batches WHERE id=?").bind(batchId).first();
    if(!batch) return fail("Catalogue import batch not found.",404);

    // Recover abandoned claims, then atomically claim one page so parallel workers never upload the same page.
    await env.DB.prepare("UPDATE source_chapter_pages SET validation_state='pending' WHERE validation_state='checking' AND (last_checked_at IS NULL OR last_checked_at < strftime('%Y-%m-%dT%H:%M:%fZ','now','-15 minutes')) AND source_chapter_id IN (SELECT id FROM source_chapters WHERE batch_id=?)").bind(batchId).run();
    const page=await env.DB.prepare("UPDATE source_chapter_pages SET validation_state='checking',last_checked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=(SELECT p.id FROM source_chapter_pages p JOIN source_chapters c ON c.id=p.source_chapter_id WHERE c.batch_id=? AND p.validation_state='pending' ORDER BY c.id,p.page_index LIMIT 1) AND validation_state='pending' RETURNING id,image_url").bind(batchId).first();
    if(!page && body.pagesOnly) {
      const active=await env.DB.prepare("SELECT COUNT(*) AS n FROM source_chapter_pages p JOIN source_chapters c ON c.id=p.source_chapter_id WHERE c.batch_id=? AND p.validation_state='checking'").bind(batchId).first();
      return json({success:true,done:Number(active?.n||0)===0,busy:Number(active?.n||0)>0});
    }
    if(page) {
      const sourceUrl=page.image_url,host=new URL(sourceUrl).hostname.toLowerCase();
      if(host==="atsu.moe"||host.endsWith(".atsu.moe")) {
        await env.DB.prepare("UPDATE source_chapter_pages SET validation_state='excluded',error_code='atsu_source_skipped',error_message='Atsu-hosted image intentionally excluded; original URL retained.' WHERE id=?").bind(page.id).run();
        return json({success:true,skipped:true,pageId:page.id});
      }
      const assetKey="chapter-page:"+page.id;
      try {
        const fetched=await fetchSourceImage(sourceUrl,env);
        const result=await uploadImgdbBytes(env,{assetKey,assetKind:"chapter_page",bytes:fetched.bytes,mimeType:fetched.mimeType,proxyBaseUrl:url.origin});
        await env.DB.prepare("UPDATE storage_uploads SET source_url=?,source_chapter_page_id=? WHERE asset_key=?").bind(sourceUrl,page.id,assetKey).run();
        await env.DB.prepare("UPDATE source_chapter_pages SET validation_state='valid',http_status=200,mime_type=?,byte_size=?,checksum_sha256=?,last_checked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),error_code=NULL,error_message=NULL WHERE id=?").bind(result.mimeType,result.byteSize,result.checksum||null,page.id).run();
        return json({success:true,verified:true,pageId:page.id});
      } catch(error) {
        const msg=(error instanceof Error?error.message:"Image upload failed.").slice(0,900);
        await env.DB.prepare("UPDATE source_chapter_pages SET validation_state='pending',error_code='upload_failed',error_message=?,last_checked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(msg,page.id).run();
        return fail("Page "+page.id+" failed and remains pending for retry: "+msg,502);
      }
    }

    const artwork=await env.DB.prepare("SELECT a.id,a.manga_id,a.kind,a.source_url,a.metadata_json FROM manga_artwork a JOIN manga_source_records r ON r.source_manga_id=a.manga_id WHERE r.batch_id=? AND a.provider='source-csv' AND a.verification_status='pending' AND a.source_url IS NOT NULL ORDER BY a.created_at,a.id LIMIT 1").bind(batchId).first();
    if(artwork) {
      const sourceUrl=String(artwork.source_url),host=new URL(sourceUrl).hostname.toLowerCase();
      if(host==="atsu.moe"||host.endsWith(".atsu.moe")) {
        let metadata={};try{metadata=JSON.parse(artwork.metadata_json||"{}");}catch{}
        metadata.skipReason="Atsu-hosted image intentionally skipped; original URL retained.";
        await env.DB.prepare("UPDATE manga_artwork SET provider='source-csv-atsu-skipped',metadata_json=? WHERE id=?").bind(JSON.stringify(metadata),artwork.id).run();
        return json({success:true,artworkSkipped:true,artworkId:artwork.id});
      }
      const assetKey="manga-artwork:"+artwork.id,assetKind=artwork.kind==="banner"?"banner":"poster";
      try {
        const fetched=await fetchSourceImage(sourceUrl,env);
        const result=await uploadImgdbBytes(env,{assetKey,assetKind,bytes:fetched.bytes,mimeType:fetched.mimeType,proxyBaseUrl:url.origin});
        await env.DB.prepare("UPDATE storage_uploads SET source_url=? WHERE asset_key=?").bind(sourceUrl,assetKey).run();
        await env.DB.prepare("UPDATE manga_artwork SET storage_provider='imgdb',storage_file_id=?,public_url=?,mime_type=?,byte_size=?,checksum_sha256=?,verification_status='verified' WHERE id=?").bind(result.fileId,result.url,result.mimeType,result.byteSize,result.checksum||null,artwork.id).run();
        return json({success:true,artworkVerified:true,artworkId:artwork.id});
      } catch(error) {
        const msg=(error instanceof Error?error.message:"Artwork upload failed.").slice(0,900);
        let metadata={};try{metadata=JSON.parse(artwork.metadata_json||"{}");}catch{}
        metadata.lastUploadError=msg;
        await env.DB.prepare("UPDATE manga_artwork SET verification_status='pending',metadata_json=? WHERE id=?").bind(JSON.stringify(metadata),artwork.id).run();
        return fail("Artwork "+artwork.id+" failed and remains pending for retry: "+msg,502);
      }
    }
    return json({success:true,done:true});
  }

  if (method === "GET" && path === "/api/admin/status") {
    const [totals, datasets, batches] = await Promise.all([
      env.DB.prepare("SELECT COUNT(*) AS total FROM import_rows").first(),
      env.DB.prepare("SELECT dataset, COUNT(*) AS rows FROM import_rows GROUP BY dataset ORDER BY rows DESC").all(),
      env.DB.prepare("SELECT id, source_name, snapshot_name, status, records_total, records_imported, records_failed, created_at, completed_at FROM import_batches ORDER BY created_at DESC LIMIT 12").all()
    ]);
    return json({
      success: true,
      totals: { staged_rows: totals?.total || 0 },
      datasets: datasets.results || [],
      batches: batches.results || []
    });
  }

  if (method === "POST" && path === "/api/admin/batches") {
    const body = await readJson(request);
    const id = String(body.id || "");
    const dataset = String(body.dataset || "").trim().slice(0, 64);
    const fileName = String(body.fileName || "").trim().slice(0, 240);
    if (!BATCH_ID_PATTERN.test(id)) return fail("Invalid import batch ID.");
    if (!/^[a-z0-9_-]+$/i.test(dataset)) return fail("Invalid dataset name.");
    if (!fileName) return fail("A CSV filename is required.");
    const fileSize = Number(body.fileSize);
    const lastModified = Number(body.lastModified);
    if (!Number.isSafeInteger(fileSize) || fileSize < 0 || !Number.isSafeInteger(lastModified) || lastModified < 0) {
      return fail("Invalid file size or modification timestamp.");
    }
    const metadata = JSON.stringify({
      dataset,
      fileName,
      fileSize,
      lastModified,
      mode: "raw-staging"
    });
    await env.DB.prepare(
      "INSERT OR IGNORE INTO import_batches (id, source_name, snapshot_name, status, started_at, metadata_json) VALUES (?, ?, ?, 'running', strftime('%Y-%m-%dT%H:%M:%fZ','now'), ?)"
    ).bind(id, dataset, fileName, metadata).run();
    const result = await batchStatus(env, id);
    if (!result) return fail("Could not create import batch.", 500);
    let storedMetadata = {};
    try { storedMetadata = JSON.parse(result.metadata_json || "{}"); } catch {}
    if (
      storedMetadata.dataset !== dataset ||
      storedMetadata.fileName !== fileName ||
      storedMetadata.fileSize !== fileSize ||
      storedMetadata.lastModified !== lastModified
    ) {
      return fail("This batch ID is already associated with a different file snapshot.", 409);
    }
    return json({ success: true, batch: result });
  }

  const match = path.match(/^\/api\/admin\/batches\/([a-zA-Z0-9_-]{16,80})(?:\/(rows|finish))?$/);
  if (!match) return fail("Admin route not found.", 404);
  const id = match[1];
  const action = match[2] || "";

  if (method === "GET" && !action) {
    const result = await batchStatus(env, id);
    return result ? json({ success: true, batch: result }) : fail("Import batch not found.", 404);
  }

  if (method === "POST" && action === "rows") {
    const body = await readJson(request);
    if (!Array.isArray(body.rows) || body.rows.length < 1 || body.rows.length > MAX_ROWS_PER_REQUEST) {
      return fail("Send between 1 and 50 rows per request.");
    }
    const batch = await env.DB.prepare("SELECT id, source_name, status, metadata_json FROM import_batches WHERE id = ?").bind(id).first();
    if (!batch) return fail("Import batch not found.", 404);
    if (batch.status !== "running") return fail("This import batch is not accepting more rows.", 409);
    let metadata = {};
    try { metadata = JSON.parse(batch.metadata_json || "{}"); } catch {}
    const dataset = String(metadata.dataset || batch.source_name || "unknown");
    const statements = [];
    for (const row of body.rows) {
      const rowIndex = Number(row?.rowIndex);
      if (!Number.isSafeInteger(rowIndex) || rowIndex < 0 || !row.payload || typeof row.payload !== "object" || Array.isArray(row.payload)) {
        return fail("Each row needs a non-negative rowIndex and an object payload.");
      }
      const payload = JSON.stringify(row.payload);
      if (payload.length > 800_000) return fail("A single CSV row exceeds the 800 KB staging limit.");
      const rowKey = dataset + ":" + rowIndex;
      statements.push(env.DB.prepare(
        "INSERT OR IGNORE INTO import_rows (id, batch_id, dataset, source_name, row_index, row_key, payload_json) VALUES (?, ?, ?, ?, ?, ?, ?)"
      ).bind(id + ":" + rowIndex, id, dataset, batch.source_name, rowIndex, rowKey, payload));
    }
    statements.push(env.DB.prepare(
      "UPDATE import_batches SET records_imported = (SELECT COUNT(*) FROM import_rows WHERE batch_id = ?), status = 'running', error_summary = NULL WHERE id = ?"
    ).bind(id, id));
    await env.DB.batch(statements);
    const result = await batchStatus(env, id);
    return json({ success: true, batch: result });
  }

  if (method === "POST" && action === "finish") {
    const batch = await env.DB.prepare("SELECT id, status FROM import_batches WHERE id = ?").bind(id).first();
    if (!batch) return fail("Import batch not found.", 404);
    if (batch.status === "completed") return json({ success: true, batch: await batchStatus(env, id) });
    const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM import_rows WHERE batch_id = ?").bind(id).first();
    await env.DB.prepare(
      "UPDATE import_batches SET status = 'completed', records_total = ?, records_imported = ?, completed_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?"
    ).bind(count?.total || 0, count?.total || 0, id).run();
    return json({ success: true, batch: await batchStatus(env, id) });
  }

  return fail("Method not allowed.", 405);
}

async function handlePublicManga(request, env, url) {
  if (request.method !== "GET") return fail("Method not allowed.", 405);
  const match = url.pathname.match(/^\/api\/manga\/([^/]+)$/);
  if (!match) return fail("Manga not found.", 404);
  let identifier;
  try { identifier = decodeURIComponent(match[1]).trim(); }
  catch { return fail("Invalid manga identifier.", 400); }
  if (!identifier || identifier.length > 200) return fail("Invalid manga identifier.", 400);

  const manga = await env.DB.prepare(
    "SELECT id,slug,title,alt_titles_json,description,manga_type,status,release_year,content_rating,authors_json,artists_json,genres_json,themes_json,serialization,original_language,country_of_origin,source_created_at,source_updated_at,metadata_json,visibility,created_at,updated_at FROM manga WHERE slug=? OR id=? LIMIT 1"
  ).bind(identifier, identifier).first();
  if (!manga) return fail("Manga not found.", 404);

  const [artworkResult, externalResult, chapterResult] = await Promise.all([
    env.DB.prepare("SELECT id,kind,provider,source_url,storage_provider,storage_file_id,public_url,mime_type,width,height,byte_size,checksum_sha256,verification_status,is_primary,metadata_json FROM manga_artwork WHERE manga_id=? ORDER BY is_primary DESC,kind,created_at").bind(manga.id).all(),
    env.DB.prepare("SELECT provider,provider_id,is_primary,confidence,provenance FROM manga_external_ids WHERE manga_id=? ORDER BY is_primary DESC,provider").bind(manga.id).all(),
    env.DB.prepare("SELECT id,source_name,source_series_id,source_chapter_id,mal_id,source_title,chapter_number,volume_label,language,chapter_label,chapter_url,listed_pages,indexed_pages,source_page_state,ingestion_state,created_at,updated_at FROM source_chapters WHERE manga_id=? ORDER BY CASE WHEN chapter_number IS NULL THEN 1 ELSE 0 END,CAST(chapter_number AS REAL),source_name,source_chapter_id").bind(manga.id).all()
  ]);

  const chapters = chapterResult.results || [];
  const chapterIds = chapters.map(chapter => chapter.id);
  let pageRows = [];
  for (let offset = 0; offset < chapterIds.length; offset += 80) {
    const ids = chapterIds.slice(offset, offset + 80);
    if (!ids.length) continue;
    const placeholders = ids.map(() => "?").join(",");
    const result = await env.DB.prepare(
      "SELECT p.id,p.source_chapter_id,p.page_index,p.image_url,p.source_page_state,p.validation_state,p.http_status,p.mime_type,p.width,p.height,p.byte_size,p.checksum_sha256,p.error_code,u.storage_file_id,u.upload_state FROM source_chapter_pages p LEFT JOIN storage_uploads u ON u.source_chapter_page_id=p.id AND u.storage_provider='imgdb' WHERE p.source_chapter_id IN (" + placeholders + ") ORDER BY p.source_chapter_id,p.page_index"
    ).bind(...ids).all();
    pageRows.push(...(result.results || []));
  }

  const pageMap = new Map();
  for (const page of pageRows) {
    const verified = page.validation_state === "valid" && page.upload_state === "verified" && page.storage_file_id;
    const excluded = page.validation_state === "excluded";
    const item = {
      id: page.id,
      index: page.page_index,
      status: page.validation_state,
      mimeType: page.mime_type || null,
      width: page.width || null,
      height: page.height || null,
      byteSize: page.byte_size || null,
      checksum: page.checksum_sha256 || null,
      url: verified ? url.origin + "/chapter/" + encodeURIComponent(page.storage_file_id) : (excluded ? page.image_url : null),
      sourceUrl: page.image_url,
      storageStatus: verified ? "verified" : (excluded ? "intentionally_skipped" : (page.upload_state || page.validation_state))
    };
    if (page.error_code) item.errorCode = page.error_code;
    if (!pageMap.has(page.source_chapter_id)) pageMap.set(page.source_chapter_id, []);
    pageMap.get(page.source_chapter_id).push(item);
  }

  const artwork = (artworkResult.results || []).map(item => {
    const verified = item.verification_status === "verified" && item.storage_provider === "imgdb" && item.storage_file_id;
    const skipped = String(item.provider || "").endsWith("-atsu-skipped");
    const kind = item.kind === "cover" || item.kind === "thumbnail" ? "poster" : item.kind;
    return {
      id: item.id,
      kind: item.kind,
      primary: Boolean(item.is_primary),
      status: verified ? "verified" : (skipped ? "intentionally_skipped" : item.verification_status),
      url: verified ? url.origin + "/" + (kind === "banner" ? "banner" : "poster") + "/" + encodeURIComponent(item.storage_file_id) : (skipped ? item.source_url : null),
      sourceUrl: item.source_url || null,
      mimeType: item.mime_type || null,
      width: item.width || null,
      height: item.height || null,
      byteSize: item.byte_size || null,
      checksum: item.checksum_sha256 || null
    };
  });

  const mangaData = {
    id: manga.id,
    slug: manga.slug,
    title: manga.title,
    altTitles: jsonValue(manga.alt_titles_json, []),
    description: manga.description || "",
    type: manga.manga_type || null,
    status: manga.status || null,
    releaseYear: manga.release_year || null,
    contentRating: manga.content_rating || null,
    authors: jsonValue(manga.authors_json, []),
    artists: jsonValue(manga.artists_json, []),
    genres: jsonValue(manga.genres_json, []),
    themes: jsonValue(manga.themes_json, []),
    serialization: manga.serialization || null,
    originalLanguage: manga.original_language || null,
    countryOfOrigin: manga.country_of_origin || null,
    sourceCreatedAt: manga.source_created_at || null,
    sourceUpdatedAt: manga.source_updated_at || null,
    visibility: manga.visibility,
    metadata: jsonValue(manga.metadata_json, {}),
    artwork,
    poster: artwork.find(item => item.kind === "poster" && item.primary)?.url || artwork.find(item => item.kind === "poster")?.url || artwork.find(item => item.kind === "cover")?.url || null,
    banner: artwork.find(item => item.kind === "banner" && item.primary)?.url || artwork.find(item => item.kind === "banner")?.url || null,
    externalIds: (externalResult.results || []).map(item => ({
      provider: item.provider,
      id: item.provider_id,
      primary: Boolean(item.is_primary),
      confidence: item.confidence,
      provenance: item.provenance || null
    })),
    chapters: chapters.map(chapter => {
      const pages = (pageMap.get(chapter.id) || []).slice().sort((a,b) => Number(a.index)-Number(b.index));
      return {
        id: chapter.id,
        source: chapter.source_name,
        sourceSeriesId: chapter.source_series_id,
        sourceChapterId: chapter.source_chapter_id,
        malId: chapter.mal_id || null,
        title: chapter.source_title || chapter.chapter_label || null,
        number: chapter.chapter_number,
        volume: chapter.volume_label || null,
        language: chapter.language || null,
        label: chapter.chapter_label || null,
        sourceUrl: chapter.chapter_url || null,
        listedPages: chapter.listed_pages || 0,
        indexedPages: chapter.indexed_pages || 0,
        pageState: chapter.source_page_state || null,
        ingestionState: chapter.ingestion_state,
        pages
      };
    }),
    counts: {
      chapters: chapters.length,
      pages: pageRows.length,
      verifiedPages: pageRows.filter(page => page.validation_state === "valid" && page.upload_state === "verified" && page.storage_file_id).length,
      skippedPages: pageRows.filter(page => page.validation_state === "excluded").length
    },
    createdAt: manga.created_at,
    updatedAt: manga.updated_at
  };

  return json({ success: true, manga: mangaData });
}


async function routeRequest(request,env,url) {
    if (url.pathname === "/api/health") {
      return json({ success: true, service: "manga-host", status: "online", version: "0.1.0", proxyBaseConfigured: Boolean(env.IMGDB_PROXY_BASE_URL) });
    }

    if (url.pathname.startsWith("/api/manga/")) {
      try { return await handlePublicManga(request, env, url); }
      catch (error) {
        const message = error instanceof Error ? error.message : "Could not load manga.";
        return fail(message, 500);
      }
    }

    if (url.pathname.startsWith("/api/admin/")) {
      if (request.method !== "GET" && request.method !== "POST") return fail("Method not allowed.", 405);
      try {
        return await handleAdmin(request, env, url);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unexpected server error.";
        const safeMessage = message.replace(/https?:\/\/[^\s"'<>]*imgdb\.xyz[^\s"'<>]*/gi, "[upstream storage]").replace(/imgdb\.xyz/gi, "upstream storage");
        return fail(safeMessage, 500);
      }
    }

    if (/^\/(poster|banner|chapter|other)\//.test(url.pathname)) {
      try { return await serveImgdbMedia(request, env, url.pathname); }
      catch { return fail("Image storage is temporarily unavailable.", 502); }
    }

    if (url.pathname === "/logs" || url.pathname === "/logs/") {
      return new Response(LOGS_HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return new Response(DASHBOARD_HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Not found.", { status: 404 });
}

const LOGS_HTML = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Shiori · Logs</title><style>\n:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#090909;color:#eee;font:13px/1.5 system-ui,sans-serif}.shell{max-width:1300px;margin:auto;padding:22px}.top{display:flex;justify-content:space-between;border-bottom:1px solid #292929;padding-bottom:18px}.muted{color:#888}.nav{display:flex;gap:12px;margin:18px 0}.nav a{color:#999;text-decoration:none;padding:8px}.nav a.active{background:#222;color:white;border-radius:8px}h1{font-size:30px;margin:18px 0 4px}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:18px 0}.stat,.panel{background:#111;border:1px solid #292929;border-radius:12px;padding:15px}.stat small{display:block;color:#888}.stat b{font-size:25px}.tools{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}input,select{background:#090909;color:#eee;border:1px solid #333;border-radius:8px;padding:10px;min-height:38px}input{flex:1;min-width:180px}button{padding:10px 14px;border:1px solid #444;border-radius:8px;background:#eee;color:#090909;font-weight:700;cursor:pointer}button.alt{background:#191919;color:#ddd}.table{overflow:auto}table{width:100%;min-width:780px;border-collapse:collapse}th,td{text-align:left;padding:10px;border-bottom:1px solid #252525;vertical-align:top}th{font-size:10px;color:#888}.time{white-space:nowrap;color:#999}.level{border:1px solid #444;border-radius:20px;padding:3px 7px;font-size:10px}.error{color:#ffbaba;border-color:#744}.warn{color:#f0d49b;border-color:#665}.details{white-space:pre-wrap;overflow-wrap:anywhere;color:#888;font-size:11px;margin-top:4px}.hidden{display:none}.auth{max-width:420px;margin:10vh auto}.auth input{width:100%;margin:8px 0}.empty{text-align:center;color:#888;padding:25px}@media(max-width:650px){.shell{padding:14px}.stats{grid-template-columns:repeat(2,1fr)}}\n</style></head><body><main class=\"shell\"><header class=\"top\"><b>SHIORI <small class=\"muted\">APPLICATION OBSERVABILITY</small></b><span id=\"status\" class=\"muted\">Disconnected</span></header><nav class=\"nav\"><a href=\"/\">Dashboard</a><a class=\"active\" href=\"/logs\">Logs</a></nav><section id=\"auth\" class=\"panel auth\"><h2>Admin authentication</h2><p class=\"muted\">Use your Shiori admin token.</p><input id=\"token\" type=\"password\" placeholder=\"Admin token\"><button id=\"connect\">Connect</button><p id=\"authError\" class=\"muted\"></p></section><section id=\"app\" class=\"hidden\"><h1>Runtime logs</h1><p class=\"muted\">Persistent request logs and server-side failures stored in SQLite.</p><div class=\"stats\"><div class=\"stat\"><small>Events loaded</small><b id=\"total\">0</b></div><div class=\"stat\"><small>Errors</small><b id=\"errors\">0</b></div><div class=\"stat\"><small>Warnings</small><b id=\"warnings\">0</b></div><div class=\"stat\"><small>Latest event</small><b id=\"latest\" style=\"font-size:14px\">—</b></div></div><section class=\"panel\"><div class=\"tools\"><select id=\"level\"><option value=\"\">All levels</option><option value=\"error\">Errors</option><option value=\"warn\">Warnings</option><option value=\"info\">Info</option></select><input id=\"search\" placeholder=\"Search route or message\"><button class=\"alt\" id=\"refresh\">Refresh</button><button class=\"alt\" id=\"copyAll\">Copy visible logs</button><button id=\"pause\">Pause live</button></div><div class=\"table\"><table><thead><tr><th>Time</th><th>Level</th><th>Request</th><th>Status</th><th>Duration</th><th>Message / details</th></tr></thead><tbody id=\"rows\"><tr><td colspan=\"6\" class=\"empty\">Loading…</td></tr></tbody></table></div><p id=\"foot\" class=\"muted\">Latest 500 events · Auto-refresh every 3 seconds</p></section></section></main><script>\nconst $=id=>document.getElementById(id);let token=sessionStorage.getItem(\"mangaAdminToken\")||\"\",timer=null,paused=false,all=[];\nfunction esc(v){return String(v??\"\").replace(/[&<>\"']/g,c=>({\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\"':\"&quot;\",\"'\":\"&#39;\"}[c]));}\nasync function load(){try{const r=await fetch(\"/api/admin/logs?limit=500\",{headers:{authorization:\"Bearer \"+token}});let d;try{d=await r.json()}catch{throw Error(\"Logs API returned unreadable HTTP \"+r.status)}if(!r.ok)throw Error(d.error?.message||\"Request failed: \"+r.status);all=d.logs||[];render();$(\"status\").textContent=\"Live · \"+new Date().toLocaleTimeString();$(\"status\").style.color=\"#aaa\"}catch(e){$(\"status\").textContent=e.message;$(\"status\").style.color=\"#d99\"}}\nfunction filtered(){const level=$(\"level\").value,q=$(\"search\").value.toLowerCase();return all.filter(x=>(!level||x.level===level)&&(!q||[x.message,x.path,x.method,x.details_json].join(\" \").toLowerCase().includes(q)));}\nfunction render(){const a=filtered();$(\"rows\").innerHTML=a.length?a.map(x=>'<tr><td class=\"time\">'+esc(new Date(x.created_at).toLocaleString())+'</td><td><span class=\"level '+esc(x.level)+'\">'+esc(x.level.toUpperCase())+'</span></td><td>'+esc((x.method||\"\")+\" \"+(x.path||\"\"))+'</td><td>'+esc(x.status_code??\"—\")+'</td><td>'+esc(x.duration_ms??\"—\")+' ms</td><td>'+esc(x.message||\"\")+(x.details_json&&x.details_json!==\"{}\"?'<div class=\"details\">'+esc(x.details_json)+'</div>':\"\")+'<div style=\"margin-top:7px\"><button class=\"alt copy-one\" data-id=\"'+esc(x.id)+'\" type=\"button\">Copy log</button></div></td></tr>').join(\"\"):'<tr><td colspan=\"6\" class=\"empty\">No matching events.</td></tr>';$(\"total\").textContent=all.length;$(\"errors\").textContent=all.filter(x=>x.level===\"error\").length;$(\"warnings\").textContent=all.filter(x=>x.level===\"warn\").length;$(\"latest\").textContent=all[0]?new Date(all[0].created_at).toLocaleTimeString():\"—\";$(\"foot\").textContent=\"Showing \"+a.length+\" of \"+all.length+\" · Auto-refresh every 3 seconds\";}\nfunction logText(x){return [\"Time: \"+new Date(x.created_at).toISOString(),\"Level: \"+x.level,\"Request: \"+(x.method||\"\")+\" \"+(x.path||\"\"),\"Status: \"+(x.status_code??\"—\"),\"Duration: \"+(x.duration_ms??\"—\")+\" ms\",\"Message: \"+(x.message||\"\"),\"Details: \"+(x.details_json||\"{}\")].join(\"\\n\");}\nasync function copyText(value,button){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value)}else{const area=document.createElement(\"textarea\");area.value=value;area.style.position=\"fixed\";area.style.opacity=\"0\";document.body.appendChild(area);area.select();const ok=document.execCommand(\"copy\");area.remove();if(!ok)throw Error(\"Clipboard unavailable\")}if(button){const before=button.textContent;button.textContent=\"Copied!\";setTimeout(()=>button.textContent=before,1300)}}catch(e){$(\"status\").textContent=\"Copy failed: \"+e.message;$(\"status\").style.color=\"#d99\"}}\nfunction connect(){token=$(\"token\").value.trim()||token;if(!token){$(\"authError\").textContent=\"Enter the admin token.\";return}sessionStorage.setItem(\"mangaAdminToken\",token);load().then(()=>{if($(\"status\").textContent.startsWith(\"Unauthorised\")||$(\"status\").textContent.includes(\"401\")){$(\"authError\").textContent=$(\"status\").textContent;return}$(\"auth\").classList.add(\"hidden\");$(\"app\").classList.remove(\"hidden\");if(timer)clearInterval(timer);timer=setInterval(()=>{if(!paused)load()},3000)})}\n$(\"connect\").onclick=connect;$(\"refresh\").onclick=load;$(\"copyAll\").onclick=()=>copyText(filtered().map(logText).join(\"\\n\\n\"),$(\"copyAll\"));$(\"rows\").addEventListener(\"click\",event=>{const button=event.target.closest(\".copy-one\");if(!button)return;const entry=all.find(x=>String(x.id)===button.dataset.id);if(entry)copyText(logText(entry),button)});$(\"level\").onchange=render;$(\"search\").oninput=render;$(\"pause\").onclick=()=>{paused=!paused;$(\"pause\").textContent=paused?\"Resume live\":\"Pause live\"};if(token)connect();\n</script></body></html>";

export default {
  async fetch(request,env) {
    const url=new URL(request.url),started=Date.now();
    let response;
    try { response=await routeRequest(request,env,url); }
    catch(error) {
      await writeAppLog(env,{level:"error",method:request.method,path:url.pathname,statusCode:500,durationMs:Date.now()-started,message:error instanceof Error?error.message:"Unhandled request exception",details:{stack:error instanceof Error?String(error.stack||"").slice(0,5000):""}});
      throw error;
    }
    const statusCode=response.status;
    let message=statusCode>=500?"Request failed":statusCode>=400?"Request returned client error":"Request completed";
    if(statusCode>=400&&url.pathname.startsWith("/api/")){try{const p=await response.clone().json();message=p?.error?.message||p?.message||message;}catch{}}
    if(url.pathname!=="/api/admin/logs") await writeAppLog(env,{level:statusCode>=500?"error":statusCode>=400?"warn":"info",method:request.method,path:url.pathname,statusCode,durationMs:Date.now()-started,message});
    return response;
  }
};