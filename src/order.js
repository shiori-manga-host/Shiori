// Decides reading order. Every release of the same chapter gets the same position.
const numeric = value => /^\d+(\.\d+)?$/.test(String(value ?? "").trim());

export function assignPositions(chapters) {
  // Some series restart numbering in every volume. Detect that and sort by volume first.
  const volumes = new Map();
  for (const c of chapters) {
    if (!numeric(c.number) || !numeric(c.volume)) continue;
    const key = `${c.source}|${c.language}|${Number(c.number)}`;
    if (!volumes.has(key)) volumes.set(key, new Set());
    volumes.get(key).add(Number(c.volume));
  }
  const restarts = [...volumes.values()].filter(set => set.size > 1).length >= 3;

  // "7.10" after "7.9" means part numbering; otherwise 10.25 < 10.5 as ordinary decimals.
  const partNumbered = new Set();
  for (const c of chapters) {
    const [major, minor] = String(c.number ?? "").trim().split(".");
    if (minor === "10") partNumbered.add(Number(major));
  }

  const key = c => {
    if (!numeric(c.number)) return [1, 0, 0, 0, `${c.published_at || ""}|${c.number || ""}|${c.title || ""}`];
    const text = String(c.number).trim();
    const [major, minor = ""] = text.split(".");
    const sub = partNumbered.has(Number(major)) ? Number(minor || 0) : Number(`0.${minor || 0}`);
    const volume = restarts ? (numeric(c.volume) ? Number(c.volume) : 1e9) : 0;
    return [0, volume, Number(major), sub, ""];
  };
  const compare = (a, b) => {
    for (let i = 0; i < 4; i++) if (a[i] !== b[i]) return a[i] - b[i];
    return a[4] < b[4] ? -1 : a[4] > b[4] ? 1 : 0;
  };

  const sorted = chapters.map(c => ({ c, k: key(c) })).sort((a, b) => compare(a.k, b.k));
  let position = 0, previous = null;
  for (const item of sorted) {
    if (!previous || compare(previous, item.k) !== 0) position++;
    item.c.position = position;
    previous = item.k;
  }
  return sorted.map(item => item.c);
}
