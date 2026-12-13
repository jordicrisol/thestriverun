/** Small SVG charts: one measure each, grey bars, current item in lime. */

const W = 640;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  return Math.ceil(v / p / 2) * 2 * p;
}

export function bars(
  rows: { label: string; value: number | null; title?: string; tone?: "hi" | "bad" }[],
  opts: { unit: string; height?: number; target?: number; targetLabel?: string; labelEvery?: number } = { unit: "" },
): string {
  const H = opts.height ?? 170;
  const top = 14, bottom = 22, left = 34;
  const max = niceMax(Math.max(opts.target ?? 0, ...rows.map((r) => r.value ?? 0)));
  const bw = (W - left) / Math.max(rows.length, 1);
  const y = (v: number) => top + (H - top - bottom) * (1 - v / max);
  const every = opts.labelEvery ?? Math.ceil(rows.length / 8);
  const grid = [0, max / 2, max]
    .map((g) => `<line x1="${left}" x2="${W}" y1="${y(g)}" y2="${y(g)}" class="grid"/><text x="${left - 6}" y="${y(g) + 4}" class="ax" text-anchor="end">${Math.round(g)}</text>`)
    .join("");
  const target =
    opts.target != null
      ? `<line x1="${left}" x2="${W}" y1="${y(opts.target)}" y2="${y(opts.target)}" class="ref"/><text x="${left + 4}" y="${y(opts.target) - 4}" class="ax tl">${esc(opts.targetLabel ?? "")}</text>`
      : "";
  const body = rows
    .map((r, i) => {
      const v = r.value ?? 0;
      const x = left + i * bw + bw * 0.16;
      const h = Math.max(0, H - bottom - y(v));
      const cls = r.tone === "hi" ? "bar hi" : r.tone === "bad" ? "bar bad" : "bar";
      const lab = i % every === 0 || i === rows.length - 1 ? `<text x="${x + bw * 0.34}" y="${H - 6}" class="ax" text-anchor="middle">${esc(r.label)}</text>` : "";
      return `<rect x="${x}" y="${y(v)}" width="${bw * 0.68}" height="${h}" rx="2" class="${cls}"><title>${esc(r.title ?? `${r.label}: ${r.value ?? "—"} ${opts.unit}`)}</title></rect>${lab}`;
    })
    .join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${grid}${target}${body}</svg>`;
}

export function line(
  rows: { label: string; value: number | null; low?: number | null; high?: number | null }[],
  opts: { unit: string; height?: number },
): string {
  const H = opts.height ?? 180;
  const top = 12, bottom = 22, left = 34;
  const vals = rows.flatMap((r) => [r.value, r.low, r.high]).filter((v): v is number => typeof v === "number");
  if (!vals.length) return `<p class="empty">Sense dades en aquest període.</p>`;
  const lo = Math.floor(Math.min(...vals) - 2), hi = Math.ceil(Math.max(...vals) + 2);
  const x = (i: number) => left + (i / Math.max(rows.length - 1, 1)) * (W - left - 4);
  const y = (v: number) => top + (H - top - bottom) * (1 - (v - lo) / (hi - lo));
  let band = "";
  const withBand = rows.map((r, i) => ({ r, i })).filter(({ r }) => r.low != null && r.high != null);
  if (withBand.length > 1) {
    const upper = withBand.map(({ r, i }) => `${x(i)},${y(r.high!)}`).join(" ");
    const lower = withBand.reverse().map(({ r, i }) => `${x(i)},${y(r.low!)}`).join(" ");
    band = `<polygon points="${upper} ${lower}" class="band"/>`;
  }
  let path = "";
  let pen = false;
  rows.forEach((r, i) => {
    if (r.value == null) return void (pen = false);
    path += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(r.value).toFixed(1)}`;
    pen = true;
  });
  const every = Math.ceil(rows.length / 6);
  const labels = rows
    .map((r, i) => (i % every === 0 ? `<text x="${x(i)}" y="${H - 6}" class="ax" text-anchor="middle">${esc(r.label)}</text>` : ""))
    .join("");
  const grid = [lo, Math.round((lo + hi) / 2), hi]
    .map((g) => `<line x1="${left}" x2="${W}" y1="${y(g)}" y2="${y(g)}" class="grid"/><text x="${left - 6}" y="${y(g) + 4}" class="ax" text-anchor="end">${g}</text>`)
    .join("");
  const last = [...rows].reverse().find((r) => r.value != null);
  const li = last ? rows.lastIndexOf(last) : -1;
  const dot = last ? `<circle cx="${x(li)}" cy="${y(last.value!)}" r="3.5" class="dot"><title>${esc(last.label)}: ${last.value} ${opts.unit}</title></circle>` : "";
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${grid}${band}<path d="${path}" class="ln"/>${dot}${labels}</svg>`;
}
