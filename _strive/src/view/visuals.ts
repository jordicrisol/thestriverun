/** Rich visuals: rings, sparklines, heatmap, zone bar, stacked weeks, timeline. */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Progress ring. pct 0-1. */
export function ring(pct: number, size: number, stroke: number, color = "var(--lime)", inner = "") {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, pct));
  return `<svg viewBox="0 0 ${size} ${size}" class="ring" style="width:${size}px;height:${size}px"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#1f1f1f" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>${inner}</svg>`;
}

/** Concentric rings (outer first). */
export function rings(items: { pct: number; color: string }[], size = 180, stroke = 14, gap = 4) {
  let out = "";
  items.forEach((it, i) => {
    const r = size / 2 - stroke / 2 - i * (stroke + gap);
    if (r <= 0) return;
    const c = 2 * Math.PI * r;
    const p = Math.max(0.005, Math.min(1, it.pct));
    out += `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#1c1c1c" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${it.color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})" class="grow"/>`;
  });
  return `<svg viewBox="0 0 ${size} ${size}" class="rings">${out}</svg>`;
}

/** Sparkline with optional band and last-point dot. */
export function spark(values: (number | null)[], opts: { w?: number; h?: number; color?: string; low?: number | null; high?: number | null; fill?: boolean } = {}) {
  const w = opts.w ?? 160, h = opts.h ?? 44;
  const vals = values.filter((v): v is number => v != null);
  if (vals.length < 2) return "";
  const lo = Math.min(...vals, opts.low ?? Infinity), hi = Math.max(...vals, opts.high ?? -Infinity);
  const pad = (hi - lo) * 0.15 || 1;
  const y = (v: number) => h - 3 - ((v - (lo - pad)) / (hi - lo + 2 * pad)) * (h - 6);
  const x = (i: number) => (i / (values.length - 1)) * (w - 6) + 3;
  let d = "", pen = false, lastI = 0;
  values.forEach((v, i) => {
    if (v == null) return void (pen = false);
    d += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
    pen = true;
    lastI = i;
  });
  const color = opts.color ?? "var(--lime)";
  const band = opts.low != null && opts.high != null ? `<rect x="0" y="${y(opts.high)}" width="${w}" height="${Math.max(1, y(opts.low) - y(opts.high))}" fill="#fff" opacity=".06"/>` : "";
  const area = opts.fill ? `<path d="${d}L${x(lastI)},${h}L${x(values.findIndex((v) => v != null))},${h}Z" fill="${color}" opacity=".12"/>` : "";
  return `<svg viewBox="0 0 ${w} ${h}" class="spark" preserveAspectRatio="none">${band}${area}<path d="${d}" fill="none" stroke="${color}" stroke-width="1.8" vector-effect="non-scaling-stroke"/><circle cx="${x(lastI)}" cy="${y(values[lastI]!)}" r="3" fill="${color}"/></svg>`;
}

/** GitHub-style calendar of training: one cell per day, colour by hours. */
export function heatmap(days: { day: string; hours: number; label: string; kind: "run" | "trail" | "strength" | "other" | ""; gym?: boolean }[], weeks: number) {
  const cell = 13, gap = 3, top = 16, left = 22;
  const W = left + weeks * (cell + gap), H = top + 7 * (cell + gap);
  const lv = (h: number) => (h <= 0 ? 0 : h < 0.75 ? 1 : h < 1.25 ? 2 : h < 2 ? 3 : 4);
  const colors = ["#1a1a1a", "#3d4410", "#6b7a0a", "#a9c400", "#E8FF00"];
  let out = "", lastMonth = "";
  days.forEach((d, i) => {
    const col = Math.floor(i / 7), row = i % 7;
    const x = left + col * (cell + gap), y = top + row * (cell + gap);
    const m = d.day.slice(5, 7);
    if (row === 0 && m !== lastMonth) {
      out += `<text x="${x}" y="10" class="ax">${["", "gen", "feb", "mar", "abr", "mai", "jun", "jul", "ago", "set", "oct", "nov", "des"][Number(m)]}</text>`;
      lastMonth = m;
    }
    out += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${colors[lv(d.hours)]}"><title>${esc(d.label)}</title></rect>`;
    if (d.gym) out += `<circle cx="${x + cell - 3}" cy="${y + 3}" r="2.2" fill="#7bd88f"/>`;
  });
  const dl = ["dl", "", "dc", "", "dv", "", "dg"].map((t, r) => (t ? `<text x="0" y="${top + r * (cell + gap) + 10}" class="ax">${t}</text>` : "")).join("");
  return `<div class="hmw"><svg viewBox="0 0 ${W} ${H}" class="heat" style="width:${W}px;max-width:none">${dl}${out}</svg></div>
  <div class="legend"><span>Menys</span>${colors.map((c) => `<i style="background:${c}"></i>`).join("")}<span>Més hores</span><i style="background:#7bd88f;border-radius:50%;width:6px;height:6px"></i><span>Gimnàs</span></div>`;
}

/** Horizontal 100 % bar split by zone. */
export function zoneBar(parts: { label: string; value: number; color: string }[]) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const seg = parts
    .filter((p) => p.value > 0)
    .map((p) => `<i style="width:${(p.value / total) * 100}%;background:${p.color}" title="${esc(p.label)}: ${Math.round((p.value / total) * 100)} %"></i>`)
    .join("");
  const leg = parts
    .map((p) => `<li><b style="background:${p.color}"></b>${esc(p.label)}<span class="num">${Math.round((p.value / total) * 100)} %</span></li>`)
    .join("");
  return `<div class="zbar">${seg}</div><ul class="zleg">${leg}</ul>`;
}

/** Weekly stacked columns: hours split by type. */
export function stackedWeeks(rows: { label: string; parts: { v: number; c: string; n: string }[]; current?: boolean; note?: string }[], unit: string) {
  const W = 640, H = 200, top = 18, bottom = 24, left = 30;
  const max = Math.max(1, ...rows.map((r) => r.parts.reduce((s, p) => s + p.v, 0)));
  const nice = Math.ceil(max / 2) * 2;
  const bw = (W - left) / rows.length;
  const y = (v: number) => top + (H - top - bottom) * (1 - v / nice);
  let out = [0, nice / 2, nice].map((g) => `<line x1="${left}" x2="${W}" y1="${y(g)}" y2="${y(g)}" class="grid"/><text x="${left - 6}" y="${y(g) + 4}" class="ax" text-anchor="end">${g}</text>`).join("");
  rows.forEach((r, i) => {
    let acc = 0;
    const x = left + i * bw + bw * 0.14;
    r.parts.forEach((p) => {
      if (p.v <= 0) return;
      out += `<rect x="${x}" y="${y(acc + p.v)}" width="${bw * 0.72}" height="${y(acc) - y(acc + p.v)}" fill="${p.c}" ${r.current ? "" : 'opacity=".75"'}><title>${esc(r.label)} · ${esc(p.n)}: ${p.v.toFixed(1)} ${unit}</title></rect>`;
      acc += p.v;
    });
    if (r.current) out += `<rect x="${x - 2}" y="${y(acc) - 2}" width="${bw * 0.72 + 4}" height="${y(0) - y(acc) + 2}" fill="none" stroke="#f0f0f0" stroke-width="1" rx="2"/>`;
    if (r.note) out += `<text x="${x + bw * 0.36}" y="${y(acc) - 5}" class="ax" text-anchor="middle">${esc(r.note)}</text>`;
    if (i % 2 === 0 || r.current) out += `<text x="${x + bw * 0.36}" y="${H - 6}" class="ax" text-anchor="middle">${esc(r.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">${out}</svg>`;
}

/** Season timeline with phases, milestones and "today". */
export function timeline(start: string, end: string, today: string, phases: { name: string; start: string; end: string }[], marks: { name: string; date: string }[]) {
  const W = 1000, H = 120, l = 10, r = 990;
  const t = (d: string) => l + ((Date.parse(d) - Date.parse(start)) / (Date.parse(end) - Date.parse(start))) * (r - l);
  const shades = ["#2b2f0c", "#3d4410", "#55600c", "#2b2f0c", "#6b7a0a", "#a9c400"];
  let out = phases
    .map((p, i) => `<rect x="${t(p.start)}" y="44" width="${Math.max(2, t(p.end) - t(p.start) - 2)}" height="26" rx="4" fill="${shades[i % shades.length]}"><title>${esc(p.name)}</title></rect><text x="${t(p.start) + 6}" y="62" class="tln">${i + 1}</text>`)
    .join("");
  const months = ["gen", "feb", "mar", "abr", "mai", "jun", "jul", "ago", "set", "oct", "nov", "des"];
  for (let d = new Date(start.slice(0, 8) + "01"); d <= new Date(end); d.setMonth(d.getMonth() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    if (iso < start) continue;
    out += `<text x="${t(iso)}" y="88" class="ax">${months[d.getMonth()]}</text>`;
  }
  marks.forEach((m) => {
    out += `<line x1="${t(m.date)}" x2="${t(m.date)}" y1="30" y2="74" stroke="#f0f0f0" stroke-width="2"/><circle cx="${t(m.date)}" cy="30" r="5" fill="#f0f0f0"/><text x="${t(m.date)}" y="18" class="tlm" text-anchor="middle">${esc(m.name)}</text>`;
  });
  out += `<rect x="${r - 8}" y="40" width="16" height="34" rx="3" fill="var(--lime)"/><text x="${r}" y="18" class="tlm lime" text-anchor="end">ULTRA PIRINEU</text>`;
  if (today >= start && today <= end) {
    const x = t(today);
    out += `<line x1="${x}" x2="${x}" y1="38" y2="104" stroke="var(--lime)" stroke-width="2" stroke-dasharray="3 3"/><text x="${x}" y="116" class="tlm lime" text-anchor="middle">AVUI</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="tl">${out}</svg>`;
}
