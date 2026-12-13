import {
  addDays,
  daysUntil,
  easyShare,
  formatDuration,
  formatPace,
  isOnFoot,
  isRun,
  mondayOf,
  ruleInsights,
  weeklySummary,
  windowMean,
  type Insight,
} from "../metrics";
import { bars, line } from "./charts";
import { ADJUST_RULES, GYM, GYM_DAYS, PLAN_WEEKS, PRIORITIES, type PlanWeek } from "../plan";
import { heatmap, ring, rings, spark, stackedWeeks, timeline, zoneBar } from "./visuals";
import type { ViewActivity, ViewData } from "./model";

declare global {
  interface Window {
    STRIVE: ViewData;
  }
}

const D = window.STRIVE;
const P = D.profile;
const C = D.challenge;
const today = new Intl.DateTimeFormat("en-CA", { timeZone: P.timezone }).format(new Date());
const $ = (sel: string) => document.querySelector(sel) as HTMLElement;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const dm = (d: string) => `${Number(d.slice(8, 10))}/${Number(d.slice(5, 7))}`;
const dt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("ca", { dateStyle: "short", timeStyle: "short", timeZone: P.timezone }) : "—";
const hm = (min: number | null | undefined) => (min == null ? "—" : `${Math.floor(min / 60)} h ${Math.round(min % 60)} min`);

// ── building blocks ───────────────────────────────────────────────────────

const metric = (label: string, value: unknown, unit = "", sub = "", tone = "") =>
  `<div class="m"><p class="ml">${esc(label)}</p><p class="mv num">${value == null || value === "" ? "—" : esc(value)}${
    value != null && unit ? `<small>${esc(unit)}</small>` : ""
  }</p>${sub ? `<p class="ms ${tone}">${esc(sub)}</p>` : ""}</div>`;

const section = (title: string, body: string, note = "") =>
  `<section><div class="sh"><h2>${esc(title)}</h2>${note ? `<span>${esc(note)}</span>` : ""}</div>${body}</section>`;

const empty = (t: string) => `<p class="empty">${esc(t)}</p>`;

const LEVEL: Record<Insight["level"], [string, string]> = {
  info: ["Informatiu", ""],
  recommendation: ["Recomanació", "lime"],
  caution: ["Precaució", "warn"],
  professional: ["Valoració professional", "bad"],
};

const insightList = (items: Insight[]) =>
  items.length
    ? `<ul class="ins">${items
        .map(
          (i) =>
            `<li><p class="lvl ${LEVEL[i.level][1]}">${LEVEL[i.level][0]}</p><p class="it">${esc(i.title)}</p><p>${esc(i.detail)}</p><p class="ev">Dades: ${esc(i.evidence)}</p></li>`,
        )
        .join("")}</ul>`
    : empty("Cap senyal destacable segons les teves dades recents.");

// ── shared visual helpers ──────────────────────────────────────────────────

const Z = [
  { n: "Z1 recuperació", max: 127, c: "#5a5a5a" },
  { n: "Z2 suau", max: 145, c: "#E8FF00" },
  { n: "Z3 tempo", max: 158, c: "#f5a623" },
  { n: "Z4 llindar", max: 168, c: "#ff7a45" },
  { n: "Z5 màxim", max: 999, c: "#ff3b3b" },
];
const zoneOf = (hr: number) => Z.findIndex((z) => hr <= z.max);
const KIND = { run: "#E8FF00", trail: "#a9c400", strength: "#7bd88f", other: "#4a90d9" } as const;
const kindOf = (a: ViewActivity): keyof typeof KIND =>
  /trail/i.test(a.sport_name ?? "") ? "trail" : isRun(a) ? "run" : /strength/i.test(a.sport_name ?? "") ? "strength" : "other";
const KIND_LABEL = { run: "Carrera", trail: "Trail", strength: "Força", other: "Altres" };

function heatDays(weeks: number) {
  const start = addDays(mondayOf(today), -7 * (weeks - 1));
  const byDay = new Map<string, ViewActivity[]>();
  for (const a of D.activities) if (a.local_date >= start) (byDay.get(a.local_date) ?? byDay.set(a.local_date, []).get(a.local_date)!).push(a);
  const out = [];
  for (let i = 0; i < weeks * 7; i++) {
    const day = addDays(start, i);
    const acts = day > today ? [] : byDay.get(day) ?? [];
    const hours = acts.reduce((s, a) => s + (a.duration_s ?? 0) / 3600, 0);
    const kinds = acts.map(kindOf);
    const kind = kinds.includes("trail") ? "trail" : kinds.includes("run") ? "run" : kinds.includes("strength") ? "strength" : kinds.length ? "other" : "";
    const label = `${day}: ${acts.length ? acts.map((a) => `${a.name ?? a.sport_name} (${formatDuration(a.duration_s)})`).join(" · ") : "descans"}`;
    out.push({ day, hours, label, kind: kind as "run" | "trail" | "strength" | "other" | "", gym: kinds.includes("strength") });
  }
  return out;
}

function zoneSplit(from: string) {
  const t = [0, 0, 0, 0, 0];
  for (const a of D.activities) if (isRun(a) && a.local_date >= from && a.avg_hr) t[zoneOf(a.avg_hr)] += (a.duration_s ?? 0) / 3600;
  return Z.map((z, i) => ({ label: z.n, value: t[i], color: z.c }));
}

function weeksByKind(n: number) {
  const first = addDays(mondayOf(today), -7 * (n - 1));
  const rows = Array.from({ length: n }, (_, i) => ({ week: addDays(first, 7 * i), h: { run: 0, trail: 0, strength: 0, other: 0 }, km: 0 }));
  for (const a of D.activities) {
    const r = rows.find((w) => w.week === mondayOf(a.local_date));
    if (!r) continue;
    r.h[kindOf(a)] += (a.duration_s ?? 0) / 3600;
    if (isRun(a)) r.km += (a.distance_m ?? 0) / 1000;
  }
  return rows.map((r, i) => ({
    label: dm(r.week),
    current: i === n - 1,
    note: r.km ? `${Math.round(r.km)}` : "",
    parts: (Object.keys(KIND) as (keyof typeof KIND)[]).map((k) => ({ v: r.h[k], c: KIND[k], n: KIND_LABEL[k] })),
  }));
}
const kindLegend = () =>
  `<ul class="zleg">${(Object.keys(KIND) as (keyof typeof KIND)[]).map((k) => `<li><b style="background:${KIND[k]}"></b>${KIND_LABEL[k]}</li>`).join("")}</ul>`;

/** Readiness = best values proven in the last 120 days (current capacity). */
const READY_DAYS = 120;
function readinessValues() {
  const start = C.phases[0].start;
  const from = addDays(today, -(READY_DAYS - 1));
  const acts = D.activities.filter((a) => a.local_date >= from);
  const weeks = weeklySummary(acts, Math.ceil(READY_DAYS / 7), today);
  const values: Record<string, number> = {
    longestOnFootH: acts.filter(isOnFoot).reduce((m, a) => Math.max(m, a.duration_s ?? 0), 0) / 3600,
    longestRunKm: acts.filter(isRun).reduce((m, a) => Math.max(m, a.distance_m ?? 0), 0) / 1000,
    maxWeekDplus: weeks.reduce((m, w) => Math.max(m, w.elev_gain_m), 0),
    maxWeekHours: weeks.reduce((m, w) => Math.max(m, w.hours), 0),
  };
  return { values, weeks, acts, start };
}
const RCOL = ["#E8FF00", "#a9c400", "#7bd88f", "#4a90d9"];

function bodyCard(label: string, field: keyof (typeof D.daily)[number], unit: string, fmt: (v: number) => string, opts: { better: "up" | "down"; band?: boolean } ) {
  const rows = D.daily.filter((d) => d.day >= addDays(today, -29));
  const vals = rows.map((d) => (typeof d[field] === "number" ? (d[field] as number) : null));
  const last = [...rows].reverse().find((d) => d[field] != null);
  const v = last ? (last[field] as number) : null;
  const base = windowMean(D.daily, field as never, 28, today);
  let tone = "", arrow = "";
  if (v != null && base != null) {
    const diff = (v - base) / base;
    const good = opts.better === "up" ? diff > 0.03 : diff < -0.03;
    const bad = opts.better === "up" ? diff < -0.05 : diff > 0.05;
    tone = good ? "good" : bad ? "warn" : "";
    arrow = diff > 0.02 ? "▲" : diff < -0.02 ? "▼" : "●";
  }
  const band = opts.band && last?.hrv_range_low != null ? { low: last.hrv_range_low, high: last.hrv_range_high } : {};
  return `<div class="bc"><p class="ml">${esc(label)}</p><div class="bcv"><span class="mv num">${v == null ? "—" : fmt(v)}<small>${unit}</small></span><span class="ms ${tone}">${arrow} ${base != null ? `mitjana 28 d: ${fmt(base)}` : ""}</span></div>${spark(vals, { w: 220, h: 48, fill: true, ...band })}<p class="ms">Últims 30 dies${last ? ` · ${dm(last.day)}` : ""}</p></div>`;
}

// ── views ─────────────────────────────────────────────────────────────────

function viewToday() {
  const acts = D.activities;
  const daily = D.daily;
  const weeks = weeklySummary(acts, 12, today);
  const w = weeks[weeks.length - 1];
  const fit = D.fitness[D.fitness.length - 1];
  const todays = D.planned.filter((p) => p.day === today);
  const next = D.planned.filter((p) => p.day > today).slice(0, 3);
  const phase = C.phases.find((p) => p.start <= today && p.end >= today);
  const seasonStart = C.phases[0].start;
  const elapsed = Math.max(0, Math.min(1, (Date.parse(today) - Date.parse(seasonStart)) / (Date.parse(C.date) - Date.parse(seasonStart))));
  const { values } = readinessValues();
  const rr = C.readiness.map((r, i) => ({ ...r, v: values[r.key] ?? 0, color: RCOL[i] }));
  const montsec = C.milestones[0];
  const z = zoneSplit(addDays(today, -27));
  const zTot = z.reduce((s, p) => s + p.value, 0);
  const easyPct = zTot ? Math.round(((z[0].value + z[1].value) / zTot) * 100) : null;

  const plan = (list: typeof D.planned) =>
    list
      .map(
        (p) =>
          `<li class="${p.day === today ? "today" : ""}"><span class="pd">${p.day === today ? "AVUI" : new Date(p.day + "T12:00").toLocaleDateString("ca", { weekday: "short" }).toUpperCase() + " " + dm(p.day)}</span><span>${esc(p.title)}</span><span class="pm">${[
            p.distance_km && `${p.distance_km} km`,
            p.duration_min && `≈ ${p.duration_min} min`,
          ]
            .filter(Boolean)
            .join(" · ")}</span></li>`,
      )
      .join("");

  return `
  <div class="hero">
    <div class="hl">
      <p class="eb">${esc(C.label)}${phase ? ` · Fase ${C.phases.indexOf(phase) + 1}: ${esc(phase.name)}` : ""}</p>
      <h1 class="ht">${esc(C.name)}</h1>
      <p class="hs">${C.distanceKm} km · ${C.elevationGainM.toLocaleString("ca")} m D+ · ${esc(C.date.split("-").reverse().join("/"))}</p>
      <div class="hn"><div><b class="num">${daysUntil(C.date, today)}</b><span>dies per a la cursa</span></div>
      <div><b class="num">${daysUntil(montsec.date, today)}</b><span>dies per al ${esc(montsec.name.replace("Marató del ", ""))}</span></div>
      <div><b class="num">${Math.round(elapsed * 100)}<small>%</small></b><span>temporada feta</span></div></div>
      <div class="pb big"><i style="width:${Math.max(1, elapsed * 100)}%"></i></div>
    </div>
    <a class="hr" href="#repte"><p class="eb hrt">Capacitat actual vs. el que demana la cursa · 120 dies</p>${rings(rr.map((r) => ({ pct: r.v / r.target, color: r.color })), 190, 15, 5)}
      <ul class="rlg">${rr.map((r) => `<li><b style="background:${r.color}"></b><span>${esc(r.label)}</span><em class="num">${r.v.toFixed(r.unit === "m" ? 0 : 1)}/${r.target} ${r.unit}</em></li>`).join("")}</ul>
    </a>
  </div>

  ${section("Pla d'aquests dies", (todays.length || next.length ? `<ul class="plan">${plan(todays)}${plan(next)}</ul>` : empty("Cap sessió al calendari del COROS.")) + `<a class="more" href="#pla">Pla setmanal i sessions de força →</a>`, "Calendari del COROS")}

  ${section(
    "El teu cos",
    `<div class="bgrid">${bodyCard("HRV nocturna", "hrv_avg_ms", "ms", (v) => v.toFixed(0), { better: "up", band: true })}${bodyCard("FC en repòs", "resting_hr", "ppm", (v) => v.toFixed(0), { better: "down" })}${bodyCard("Son", "sleep_total_min", "", (v) => `${Math.floor(v / 60)}h${String(Math.round(v % 60)).padStart(2, "0")}`, { better: "up" })}${bodyCard("Estrès mitjà", "stress_avg", "", (v) => v.toFixed(0), { better: "down" })}</div>`,
    "Font: COROS · ▲▼ respecte la teva mitjana",
  )}

  ${section("Coach insight", insightList(ruleInsights(daily, acts, today, P.easyCeiling)), "Regles sobre les teves dades · no és consell mèdic")}

  ${section(
    "Intensitat · últimes 4 setmanes",
    `<div class="zwrap"><div class="zbig">${ring((easyPct ?? 0) / 100, 120, 12, (easyPct ?? 0) >= 80 ? "#7bd88f" : (easyPct ?? 0) >= 60 ? "#E8FF00" : "#ff6b5b", `<text x="60" y="64" text-anchor="middle" class="rv">${easyPct ?? "—"}%</text><text x="60" y="82" text-anchor="middle" class="rl2">suau</text>`)}<p class="ms">Objectiu ≥ 80 % en Z1-Z2</p></div><div class="zr">${zoneBar(z)}<p class="note">Temps de carrera segons la FC mitjana de cada sortida (aproximació per sessió). Z2 acaba a ${P.easyCeiling} ppm.</p></div></div>`,
  )}

  ${section(
    "Forma",
    fit
      ? `<div class="grid">${metric("VO2max", fit.vo2max)}${metric("Ritme llindar", formatPace(fit.threshold_pace_s_km as number))}${metric("Predicció marató", formatDuration(fit.pred_marathon_s as number))}${metric("Càrrega curta/llarga", [...daily].reverse().find((d) => d.load_ratio != null)?.load_ratio ?? null, "", "1,0-1,3 = progressió segura")}</div>`
      : empty("Encara no hi ha mètriques d'EvoLab."),
    fit ? `COROS EvoLab · ${dm(fit.day)}` : "",
  )}

  ${section(
    "Calendari d'entrenament",
    heatDays(26).length ? heatmap(heatDays(26), 26) : "",
    "Últimes 26 setmanes · passa el dit per veure el detall",
  )}

  ${section(
    "Hores per setmana",
    `<div class="grid">${metric("Km aquesta setmana", w.run_km, "km")}${metric("Desnivell", w.elev_gain_m, "m D+")}${metric("Hores", w.hours, "h")}${metric("Sessions", `${w.run_sessions} + ${w.strength_sessions}`, "", "carrera + força")}</div>
    ${stackedWeeks(weeksByKind(12), "h")}${kindLegend()}<p class="note">Número sobre cada columna: km de carrera. Setmana actual emmarcada.</p>`,
    "Últimes 12 setmanes",
  )}`;
}
let healthRange = 90;
function viewHealth() {
  const all = D.daily;
  if (!all.length) return empty("Sense dades fisiològiques.");
  const shown = all.filter((d) => d.day >= addDays(today, -(healthRange - 1)));
  const f = (v: number | null, dgt = 0) => (v == null ? null : v.toFixed(dgt));
  const rhr7 = windowMean(all, "resting_hr", 7, today), rhr28 = windowMean(all, "resting_hr", 28, today), rhr365 = windowMean(all, "resting_hr", 365, today);
  const hrv7 = windowMean(all, "hrv_avg_ms", 7, today), hrv28 = windowMean(all, "hrv_avg_ms", 28, today);
  const sl7 = windowMean(all, "sleep_total_min", 7, today), sl28 = windowMean(all, "sleep_total_min", 28, today);
  const st28 = windowMean(all, "stress_avg", 28, today);
  const withStart = shown.filter((d) => d.sleep_start);
  const late = withStart.filter((d) => Number(d.sleep_start!.slice(11, 13)) < 12).length;
  const tabs = [30, 90, 180, 365]
    .map((r) => `<button data-range="${r}" class="${r === healthRange ? "on" : ""}">${r} d</button>`)
    .join("");
  return `
  <div class="tabs">${tabs}</div>
  ${section(
    "Salut cardiovascular",
    `<div class="grid">${metric("FC repòs · 7 d", f(rhr7, 1), "ppm", rhr28 != null ? `28 d: ${rhr28.toFixed(1)} · 365 d: ${f(rhr365, 1) ?? "—"}` : "")}${metric(
      "HRV · 7 d",
      f(hrv7),
      "ms",
      hrv28 != null ? `28 d: ${hrv28.toFixed(0)} ms` : "",
      hrv7 != null && hrv28 != null && hrv7 < hrv28 * 0.92 ? "warn" : "",
    )}${metric("Son · 7 d", sl7 != null ? hm(sl7) : null, "", sl28 != null ? `28 d: ${hm(sl28)}` : "")}${metric("Estrès mitjà · 28 d", f(st28), "", "Escala COROS 0-100")}</div>
    <div class="g2"><div><p class="cap">Freqüència cardíaca en repòs (ppm)</p>${line(
      shown.map((d) => ({ label: dm(d.day), value: d.resting_hr })),
      { unit: "ppm" },
    )}</div><div><p class="cap">HRV nocturna (ms) · banda: rang normal segons COROS</p>${line(
      shown.map((d) => ({ label: dm(d.day), value: d.hrv_avg_ms, low: d.hrv_range_low, high: d.hrv_range_high })),
      { unit: "ms" },
    )}</div></div>`,
    "Font: COROS · línies de base de The Strive",
  )}
  ${section(
    "Son",
    `${bars(
      shown.slice(-60).map((d) => ({
        label: dm(d.day),
        value: d.sleep_total_min != null ? Math.round((d.sleep_total_min / 60) * 10) / 10 : null,
        tone: d.sleep_total_min != null && d.sleep_total_min < 390 ? ("bad" as const) : undefined,
      })),
      { unit: "h", target: 7, targetLabel: "7 h" },
    )}${withStart.length ? `<p class="note">Nits que t'has adormit després de mitjanit: <b>${late}</b> de ${withStart.length} (${Math.round((late / withStart.length) * 100)} %). En vermell, nits de menys de 6 h 30 min.</p>` : ""}`,
    "Últims 60 dies · dia = dia de despertar",
  )}
  ${section("Composició corporal i salut preventiva", empty("Pendent: pes, perímetre abdominal i proves mèdiques (registre manual). No s'estima el greix a partir del pes."))}`;
}

let actFilter = "all";
function viewActivities() {
  const f = (a: ViewActivity) => {
    const n = a.sport_name ?? "";
    if (actFilter === "run") return isRun(a) && !/trail/i.test(n);
    if (actFilter === "trail") return /trail/i.test(n);
    if (actFilter === "strength") return /strength/i.test(n);
    if (actFilter === "other") return !/run|strength/i.test(n);
    return true;
  };
  const list = D.activities.filter(f).slice(0, 300);
  const tabs = [
    ["all", "Totes"],
    ["run", "Carrera"],
    ["trail", "Trail"],
    ["strength", "Força"],
    ["other", "Altres"],
  ]
    .map(([k, l]) => `<button data-filter="${k}" class="${k === actFilter ? "on" : ""}">${l}</button>`)
    .join("");
  const rows = list
    .map((a) => {
      const hot = isRun(a) && (a.avg_hr ?? 0) > P.easyCeiling;
      const zc = a.avg_hr ? Z[zoneOf(a.avg_hr)].c : "#2a2a2a";
      return `<a class="row" href="#activitat/${a.id}" style="--k:${KIND[kindOf(a)]}"><span class="rd">${dm(a.local_date)}</span><span class="rn"><i class="kd"></i>${esc(a.name ?? a.sport_name)}<small>${esc(a.sport_name)}${a.avg_hr ? ` · <b style="color:${zc}">${Z[zoneOf(a.avg_hr)].n}</b>` : ""}</small></span><span class="num">${
        a.distance_m ? (a.distance_m / 1000).toFixed(1) + " km" : a.strength_sets ? a.strength_sets + " sèries" : ""
      }</span><span class="num">${formatDuration(a.duration_s)}</span><span class="num">${a.elev_gain_m != null ? "+" + a.elev_gain_m : ""}</span><span class="num ${hot ? "warn" : ""}">${a.avg_hr ?? "—"}</span></a>`;
    })
    .join("");
  return `${section("Últim any", heatmap(heatDays(52), 52))}<div class="tabs" style="margin-top:22px">${tabs}</div>
  <div class="rows"><div class="row hd"><span>Data</span><span>Activitat</span><span>Dist.</span><span>Temps</span><span>D+</span><span>FC</span></div>${rows || ""}</div>
  ${list.length ? "" : empty("Cap activitat.")}
  <p class="note">FC en groc: carrera amb mitjana per sobre de ${P.easyCeiling} ppm. Es mostren les ${list.length} més recents.</p>`;
}

function viewActivity(id: string) {
  const a = D.activities.find((x) => x.id === id);
  if (!a) return empty("Activitat no trobada.");
  const laps = D.laps[id] ?? [];
  const down = laps.filter((l) => (l.elev_loss_m ?? 0) > 40 && (l.elev_gain_m ?? 0) < 10);
  const up = laps.filter((l) => (l.elev_gain_m ?? 0) > 40 && (l.elev_loss_m ?? 0) < 10);
  const avg = (xs: typeof laps, k: "avg_hr" | "avg_power_w") => (xs.length ? Math.round(xs.reduce((s, x) => s + (x[k] ?? 0), 0) / xs.length) : 0);
  const suspect = down.length >= 2 && up.length >= 2 && avg(down, "avg_hr") > avg(up, "avg_hr") + 8 && avg(down, "avg_power_w") < avg(up, "avg_power_w") * 0.75;
  const lapTable = laps
    .map(
      (l) =>
        `<tr><td>${l.index}</td><td>${formatPace(l.pace_s_km).replace(" /km", "")}</td><td>${l.avg_hr ?? "—"}</td><td>${l.avg_power_w ?? "—"}</td><td>+${l.elev_gain_m ?? 0} / −${l.elev_loss_m ?? 0}</td><td>${l.avg_cadence_spm ?? "—"}</td></tr>`,
    )
    .join("");
  return `<a class="back" href="#activitats">← Activitats</a>
  <p class="eb">${esc(a.sport_name)} · ${esc(a.local_date)}</p><h1 class="h1">${esc(a.name ?? a.sport_name)}</h1>
  <div class="grid">${metric("Distància", a.distance_m ? (a.distance_m / 1000).toFixed(2) : null, "km")}${metric(
    "Temps",
    formatDuration(a.duration_s),
    "",
    a.moving_time_s ? `En moviment ${formatDuration(a.moving_time_s)}` : "",
  )}${metric("Desnivell", a.elev_gain_m != null ? `+${a.elev_gain_m} / −${a.elev_loss_m}` : null, "m")}${metric("Ritme mitjà", formatPace(a.avg_pace_s_km))}${metric(
    "FC mitjana / màx.",
    a.avg_hr ? `${a.avg_hr}${a.max_hr ? ` / ${a.max_hr}` : ""}` : null,
    "ppm",
  )}${metric("Potència", a.avg_power_w, "W", a.avg_cadence_spm ? `Cadència ${a.avg_cadence_spm} passos/min` : "")}${metric(
    "Càrrega COROS",
    a.training_load,
    "",
    a.training_focus ? `Focus: ${a.training_focus}` : "",
  )}${metric("Efecte aeròbic / anaeròbic", a.aerobic_te != null ? `${a.aerobic_te} / ${a.anaerobic_te}` : null)}</div>
  ${
    laps.length
      ? section(
          "Parcials per km",
          `<p class="cap">FC mitjana per km</p>${bars(
            laps.map((l) => ({ label: String(l.index), value: l.avg_hr, tone: (l.elev_loss_m ?? 0) > 40 && (l.elev_gain_m ?? 0) < 10 ? ("bad" as const) : undefined, title: `Km ${l.index}: ${l.avg_hr} ppm · +${l.elev_gain_m}/−${l.elev_loss_m} m` })),
            { unit: "ppm", target: P.easyCeiling, targetLabel: `${P.easyCeiling} ppm`, labelEvery: 1 },
          )}<p class="note">En vermell, quilòmetres de baixada.</p>
          ${suspect ? `<p class="alert">A les baixades la FC mitjana (${avg(down, "avg_hr")} ppm) supera la de les pujades (${avg(up, "avg_hr")} ppm) amb molta menys potència. És un patró típic d'error del sensor òptic de canell, que s'enganxa a la cadència. Interpreta aquests trams amb prudència.</p>` : ""}
          <div class="tw"><table><thead><tr><th>Km</th><th>Ritme</th><th>FC</th><th>W</th><th>D+ / D−</th><th>Cad.</th></tr></thead><tbody>${lapTable}</tbody></table></div>`,
        )
      : ""
  }
  <p class="note">Font: COROS · ${esc(a.id)}</p>`;
}

function viewChallenge() {
  const { values, start } = readinessValues();
  const nWs = Math.max(1, Math.round((Date.parse(mondayOf(today)) - Date.parse(mondayOf(start))) / (7 * 86_400_000)) + 1);
  const weeks = start <= today ? weeklySummary(D.activities.filter((a) => a.local_date >= start), Math.min(nWs, 60), today) : [];
  const tot = weeks.reduce((t, w) => ({ km: t.km + w.run_km, d: t.d + w.elev_gain_m, h: t.h + w.hours }), { km: 0, d: 0, h: 0 });
  const phase = C.phases.find((p) => p.start <= today && p.end >= today);
  const rr = C.readiness.map((r, i) => ({ ...r, v: values[r.key] ?? 0, color: RCOL[i] }));
  const nW = Math.min(weeks.length || 1, 44);
  const ready = rr
    .map(
      (r) =>
        `<div class="rc">${ring(r.v / r.target, 92, 9, r.color, `<text x="46" y="51" text-anchor="middle" class="rv sm">${Math.round(Math.min(1, r.v / r.target) * 100)}%</text>`)}<div><p class="ml">${esc(r.dim)}</p><p class="it">${esc(r.label)}</p><p class="num big2">${r.v.toFixed(r.unit === "m" ? 0 : 1)} <small>/ ${r.target} ${r.unit}</small></p></div></div>`,
    )
    .join("");
  return `<p class="eb">${esc(C.label)}</p><h1 class="h1">${esc(C.name)}</h1>
  <div class="grid">${metric("Compte enrere", daysUntil(C.date, today), "dies", C.date.split("-").reverse().join("/") + (C.confirmed ? "" : " · per confirmar"), C.confirmed ? "" : "warn")}${metric("Distància", C.distanceKm, "km", `${C.elevationGainM.toLocaleString("ca")} m D+`)}${metric(
    "Fase actual",
    phase ? C.phases.indexOf(phase) + 1 : "—",
    "/ 6",
    phase?.name ?? (start > today ? `Comença el ${dm(start)}` : ""),
  )}${metric("Lloc", "Bagà", "", "Cadí-Moixeró")}</div>
  <p class="note"><a href="${esc(C.planUrl)}" target="_blank" rel="noopener">Obre el pla complet →</a></p>
  ${section("Road to Ultra Pirineu", `${timeline(start, C.date, today, C.phases, C.milestones.map((m) => ({ name: m.name.replace("Marató del ", "").toUpperCase(), date: m.date })))}
    <ol class="phases">${C.phases
      .map(
        (p, i) =>
          `<li class="${p === phase ? "on" : p.end < today ? "done" : ""}"><p class="pd">${i + 1} · ${dm(p.start)} – ${dm(p.end)}</p><p class="pn">${esc(p.name)}</p><p class="pg">${esc(p.goals.join(" · "))}</p></li>`,
      )
      .join("")}</ol>`)}
  ${section("Ultra readiness", `<div class="rgrid">${ready}</div><p class="note">El millor que has demostrat els últims 120 dies, comparat amb el que caldrà per als 100 km. No és una probabilitat d'acabar. Pendents de registre: tolerància digestiva (70-80 g/h), sortida nocturna, material obligatori i reconeixement del recorregut.</p>`)}
  ${section(
    "Fites intermèdies",
    `<ul class="plan">${C.milestones
      .map(
        (m) =>
          `<li><span class="pd">${dm(m.date)}</span><span>${esc(m.name)}<small>${m.distanceKm} km · ${m.elevationGainM} m D+ · ${esc(m.note)}</small></span><span class="pm ${m.confirmed ? "" : "warn"}">${daysUntil(m.date, today)} dies${m.confirmed ? "" : " · provisional"}</span></li>`,
      )
      .join("")}</ul>`,
  )}
  ${section(
    "Volum acumulat",
    start > today
      ? empty(`La preparació comença el ${dm(start)}.`)
      : `<div class="grid g3">${metric("Km de carrera", tot.km.toFixed(0), "km")}${metric("Desnivell", tot.d.toFixed(0), "m")}${metric("Hores", tot.h.toFixed(1), "h")}</div>${stackedWeeks(weeksByKind(nW), "h")}${kindLegend()}`,
    `Des del ${dm(start)}`,
  )}`;
}
// ── Pla i força ───────────────────────────────────────────────────────────

const DOW = ["DL", "DT", "DC", "DJ", "DV", "DS", "DG"];
const PHASE_C: Record<string, string> = { Base: "#6b7a0a", Descàrrega: "#3a3a3a", Específica: "#a9c400", Pic: "#E8FF00", Afinament: "#4a90d9", Cursa: "#ff6b5b" };

function currentPlanWeek() {
  const mon = mondayOf(today);
  return PLAN_WEEKS.find((w) => w.monday === mon) ?? (today < PLAN_WEEKS[0].monday ? PLAN_WEEKS[0] : null);
}

function weekActual(monday: string) {
  const end = addDays(monday, 6);
  const acts = D.activities.filter((a) => a.local_date >= monday && a.local_date <= end);
  return {
    acts,
    km: acts.filter(isRun).reduce((s, a) => s + (a.distance_m ?? 0) / 1000, 0),
    dplus: acts.filter(isOnFoot).reduce((s, a) => s + (a.elev_gain_m ?? 0), 0),
    hours: acts.filter(isOnFoot).reduce((s, a) => s + (a.duration_s ?? 0) / 3600, 0),
    gym: acts.filter((a) => /strength/i.test(a.sport_name ?? "")).sort((a, b) => a.start_time.localeCompare(b.start_time)),
  };
}
const parseH = (s: string) => {
  const m = s.match(/(\d+)\s*h(?:\s*(\d+))?/);
  return m ? Number(m[1]) + (m[2] ? Number(m[2]) / 60 : 0) : null;
};

function gymDays(monday: string) {
  const planned = D.planned.filter((p) => p.day >= monday && p.day <= addDays(monday, 6));
  const weekend = planned.filter((p) => p.day >= addDays(monday, 5)).sort((a, b) => (b.duration_min ?? 0) - (a.duration_min ?? 0))[0];
  const longIdx = weekend ? (Date.parse(weekend.day) - Date.parse(monday)) / 86_400_000 : 5;
  const out: Record<string, number> = { ...GYM_DAYS };
  for (const k of ["A", "B"] as const) if (out[k] === longIdx - 1) out[k] = Math.max(0, out[k] - 1);
  return out;
}

function progressBar(label: string, done: number, target: number | null, unit: string, color = "var(--lime)") {
  const pct = target ? Math.min(100, (done / target) * 100) : 0;
  return `<div class="pbx"><div class="rl"><span>${esc(label)}</span><span class="num"><b>${done.toFixed(unit === "m" || unit === "sessions" ? 0 : 1)}</b> / ${target ?? "—"} ${unit}</span></div><div class="pb"><i style="width:${pct}%;background:${color}"></i></div></div>`;
}

function seasonChart(cur: PlanWeek | null) {
  const W = 640, H = 210, top = 20, bottom = 34, left = 30;
  const max = 70;
  const bw = (W - left) / PLAN_WEEKS.length;
  const y = (v: number) => top + (H - top - bottom) * (1 - v / max);
  let out = [0, 35, 70].map((g) => `<line x1="${left}" x2="${W}" y1="${y(g)}" y2="${y(g)}" class="grid"/><text x="${left - 6}" y="${y(g) + 4}" class="ax" text-anchor="end">${g}</text>`).join("");
  PLAN_WEEKS.forEach((w, i) => {
    const km = parseFloat(w.km) || 0;
    const x = left + i * bw + bw * 0.12;
    const bwid = bw * 0.76;
    const isCur = cur?.n === w.n;
    out += `<rect x="${x}" y="${y(km)}" width="${bwid}" height="${y(0) - y(km)}" rx="2" fill="${PHASE_C[w.phase]}" opacity="${isCur ? 1 : 0.55}"><title>Setmana ${w.n} (${dm(w.monday)}) · ${w.phase} · ${w.km} km · ${w.dplus ?? "—"} m D+ · tirada ${w.long}</title></rect>`;
    if (w.monday <= today) {
      const act = weekActual(w.monday).km;
      out += `<line x1="${x - 1}" x2="${x + bwid + 1}" y1="${y(Math.min(act, max))}" y2="${y(Math.min(act, max))}" stroke="#f0f0f0" stroke-width="2.5"><title>Fet: ${act.toFixed(1)} km</title></line>`;
    }
    if (isCur) out += `<text x="${x + bwid / 2}" y="${y(km) - 6}" class="ax" text-anchor="middle" style="fill:var(--lime);font-weight:700">ARA</text>`;
    out += `<text x="${x + bwid / 2}" y="${H - 18}" class="ax" text-anchor="middle">${w.n}</text>`;
    if (i % 2 === 0) out += `<text x="${x + bwid / 2}" y="${H - 5}" class="ax" text-anchor="middle" style="font-size:8px">${dm(w.monday)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" style="max-width:900px">${out}</svg>
  <ul class="zleg">${Object.entries(PHASE_C).map(([k, c]) => `<li><b style="background:${c}"></b>${k}</li>`).join("")}<li><b style="background:#f0f0f0;height:3px"></b>Km fets</li></ul>`;
}

function viewPlan() {
  const cur = currentPlanWeek();
  const monday = cur?.monday ?? mondayOf(today);
  const act = weekActual(monday);
  const gd = gymDays(monday);
  const gymDone = act.gym;
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(monday, i);
    const planned = D.planned.filter((p) => p.day === day);
    const done = act.acts.filter((a) => a.local_date === day && !/strength/i.test(a.sport_name ?? ""));
    const gymHere = (Object.keys(gd) as ("A" | "B" | "C")[]).filter((k) => gd[k] === i);
    const gymActs = gymDone.filter((a) => a.local_date === day);
    const isToday = day === today, past = day < today;
    const items =
      planned
        .map((p) => {
          const ok = done.length > 0;
          return `<div class="it run ${ok ? "ok" : past ? "miss" : ""}"><span class="ic">${ok ? "✓" : "🏃"}</span><span>${esc(p.title.replace(/^S\d+\s*·\s*/, ""))}<small>${[p.distance_km && `${p.distance_km} km`, p.duration_min && `≈ ${p.duration_min} min`].filter(Boolean).join(" · ")}</small></span></div>`;
        })
        .join("") +
      (planned.length ? "" : done.map((a) => `<div class="it run ok"><span class="ic">✓</span><span>${esc(a.name ?? a.sport_name)}<small>${a.distance_m ? (a.distance_m / 1000).toFixed(1) + " km · " : ""}${formatDuration(a.duration_s)}</small></span></div>`).join("")) +
      gymHere
        .map((k) => {
          const s = GYM.find((g) => g.key === k)!;
          const order = (Object.keys(gd) as ("A" | "B" | "C")[]).sort((a, b) => gd[a] - gd[b] || a.localeCompare(b));
          const ok = order.indexOf(k) < gymDone.length;
          return `<a class="it gym ${ok ? "ok" : ""}" href="#forca/${k}" style="--g:${s.color}"><span class="gl">${k}</span><span>${esc(s.name)}${s.optional ? " (opcional)" : ""}<small>${s.minutes} min · ${s.exercises.length} exercicis</small></span></a>`;
        })
        .join("") +
      (gymActs.length && !gymHere.length ? `<div class="it gym ok" style="--g:#7bd88f"><span class="gl">✓</span><span>Força<small>${formatDuration(gymActs[0].duration_s)}</small></span></div>` : "");
    return `<div class="day ${isToday ? "today" : ""} ${past ? "past" : ""}"><p class="dh"><b>${DOW[i]}</b><span>${dm(day)}</span>${isToday ? '<em>AVUI</em>' : ""}</p>${items || '<p class="rest">Descans</p>'}</div>`;
  }).join("");

  const tH = cur ? parseH(cur.time) : null;
  return `<p class="eb">Pla fins al Montsec · 17 setmanes</p>
  <h1 class="h1">${cur ? `Setmana ${cur.n} <span class="ph" style="background:${PHASE_C[cur.phase]}">${cur.phase}</span>` : "Pla setmanal"}</h1>
  ${cur ? `<div class="focus"><span>Focus de la setmana</span><b>${esc(cur.focus)}</b><em>Tirada llarga: ${esc(cur.long)}</em></div>` : ""}
  ${cur ? `<div class="pbg">${progressBar("Km de carrera", act.km, parseFloat(cur.km) || null, "km")}${progressBar("Desnivell", act.dplus, cur.dplus, "m", "#a9c400")}${progressBar("Hores a peu", act.hours, tH, "h", "#7bd88f")}${progressBar("Força", gymDone.length, 2, "sessions", "#4a90d9")}</div>` : ""}
  ${section("Aquesta setmana", `<div class="week">${days}</div><p class="note">Curses: calendari del COROS. Força: dia proposat (cap sessió de cames el dia abans de la tirada llarga). Toca una sessió A, B o C per veure els exercicis. ✓ = fet segons el COROS.</p>`, `Setmana del ${dm(monday)}`)}
  ${section(
    "Sessions de força",
    `<div class="gcards">${GYM.map((s) => `<a class="gcard" href="#forca/${s.key}" style="--g:${s.color}"><span class="gbig">${s.key}</span><div><p class="gn">${esc(s.name)}</p><p class="ms">${s.minutes} min · ${s.exercises.length} exercicis${s.optional ? " · opcional" : ""}</p><p class="gx">${s.exercises.map((e) => esc(e.name.split(" (")[0])).join(" · ")}</p></div><span class="go">→</span></a>`).join("")}</div>`,
  )}
  ${section("Si la setmana es complica", `<ol class="prio">${PRIORITIES.map((p) => `<li><b>${esc(p.t)}</b><span>${esc(p.d)}</span></li>`).join("")}</ol><ul class="rules">${ADJUST_RULES.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`, "Ordre d'importància")}
  ${section("Les 17 setmanes", seasonChart(cur) + `<div class="tw"><table class="pt"><thead><tr><th>#</th><th>Setmana</th><th>Fase</th><th>Km</th><th>D+</th><th>Temps</th><th>Tirada llarga</th><th>Focus</th></tr></thead><tbody>${PLAN_WEEKS.map(
    (w) => `<tr class="${cur?.n === w.n ? "on" : w.monday < mondayOf(today) ? "done" : ""}"><td>${w.n}</td><td>${dm(w.monday)}</td><td><i class="pdot" style="background:${PHASE_C[w.phase]}"></i>${w.phase}</td><td>${w.km}</td><td>${w.dplus?.toLocaleString("ca") ?? "—"}</td><td>${w.time}</td><td>${esc(w.long)}</td><td>${esc(w.focus)}</td></tr>`,
  ).join("")}</tbody></table></div>`, "Barres: previst · línia blanca: fet")}`;
}

function viewGym(key: string) {
  const s = GYM.find((g) => g.key === key.toUpperCase());
  if (!s) return empty("Sessió no trobada.");
  return `<a class="back" href="#pla">← Pla</a>
  <div class="ghero" style="--g:${s.color}"><span class="gbig">${s.key}</span><div><p class="eb" style="color:var(--g)">Sessió de força${s.optional ? " · opcional" : ""}</p><h1 class="h1" style="margin:4px 0 6px">${esc(s.name)}</h1><p class="ms">${s.minutes} min · ${s.exercises.length} exercicis</p></div></div>
  <p class="lead">${esc(s.when)}</p>
  <div class="tips"><div><span>🔥 Escalfament</span><p>${esc(s.warmup)}</p></div><div><span>💪 Duresa</span><p>${esc(s.effort)}</p></div><div><span>🔢 Com llegir-ho</span><p>«3 × 8» vol dir 3 tandes de 8 repeticions, amb el descans indicat entre tanda i tanda.</p></div></div>
  <ol class="exs">${s.exercises
    .map(
      (e, i) => `<li style="--g:${s.color}"><div class="exh"><span class="exn">${i + 1}</span><div><p class="exi">${esc(e.id)}</p><p class="ext">${esc(e.name)}</p></div></div>
      <div class="chips"><span>${esc(e.sets)}</span><span>⏱ ${esc(e.rest)}</span></div>
      <p class="exhow">${esc(e.how)}</p>
      <a class="vid" href="${esc(e.video)}" target="_blank" rel="noopener noreferrer">▶ Veure el vídeo</a></li>`,
    )
    .join("")}</ol>
  <p class="note">Els vídeos són de webs externes en anglès; s'entenen sense so. Apunta els pesos a la fitxa de la sessió per pujar-los quan totes les tandes et surtin amb marge.</p>
  <div class="gnav">${GYM.filter((g) => g.key !== s.key).map((g) => `<a href="#forca/${g.key}" style="--g:${g.color}">Sessió ${g.key} · ${esc(g.name)} →</a>`).join("")}</div>`;
}

function viewData() {
  const syncs = D.syncs
    .map(
      (s) =>
        `<li><span class="pd">${dt(s.started_at)}</span><span>${esc(s.trigger)} · <b class="${s.status === "ok" ? "good" : s.status === "error" ? "bad" : "warn"}">${s.status}</b><small>${esc(
          Object.entries(s.counts)
            .map(([k, v]) => `${k}: ${v}`)
            .join(" · "),
        )}${s.errors.length ? " · " + esc(s.errors.map((e) => `${e.step}: ${e.message}`).join(" · ")) : ""}</small></span></li>`,
    )
    .join("");
  return `<p class="eb">Data &amp; Integrations</p><h1 class="h1">Dades</h1>
  ${section(
    "COROS",
    `<div class="grid">${metric("Estat", D.coros.connected_at ? "Connectat" : "No connectat", "", D.coros.connected_at ? `Des del ${dt(D.coros.connected_at)}` : "", D.coros.connected_at ? "good" : "bad")}${metric(
      "Última sincronització",
      dt(D.coros.last_sync_at),
    )}${metric("Activitats", D.activities.length)}${metric("Dies amb dades", D.daily.length, "", D.daily[0] ? `Des del ${D.daily[0].day}` : "")}</div>
    <p class="note">Accés oficial OAuth de COROS: la contrasenya no passa mai per The Strive. Sincronització automàtica cada dia. Per forçar-la ara: GitHub → Actions → «Strive · Sincronitzar» → Run workflow.</p>`,
    "Pàgina generada " + dt(D.generated_at),
  )}
  ${section("Historial de sincronitzacions", syncs ? `<ul class="plan">${syncs}</ul>` : empty("Encara no hi ha sincronitzacions."))}
  ${section("Les teves dades", `<button class="btn" id="export">Exporta-ho tot (JSON)</button><p class="note">Activitats, salut, forma i calendari. Mai inclou tokens d'accés.</p>`)}`;
}

// ── router ────────────────────────────────────────────────────────────────

const ROUTES: [string, string, () => string][] = [
  ["avui", "Avui", viewToday],
  ["pla", "Pla", viewPlan],
  ["salut", "Salut", viewHealth],
  ["activitats", "Activitats", viewActivities],
  ["repte", "Repte", viewChallenge],
  ["dades", "Dades", viewData],
];

function render() {
  const hash = location.hash.slice(1) || "avui";
  const [route, arg] = hash.split("/");
  const html = route === "activitat" ? viewActivity(arg) : route === "forca" ? viewGym(arg ?? "A") : (ROUTES.find((r) => r[0] === route) ?? ROUTES[0])[2]();
  const active = route === "activitat" ? "activitats" : route === "forca" ? "pla" : route;
  document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", (a as HTMLElement).dataset.nav === active));
  $("#view").innerHTML = html;
  window.scrollTo(0, 0);
}

function shell() {
  const nav = ROUTES.map(([k, l]) => `<a data-nav="${k}" href="#${k}">${l}</a>`).join("");
  document.body.innerHTML = `
  <header class="top"><a href="#avui" class="brand"><small>THE</small><span>STRIVE<i>.</i></span></a>
  <div class="meta"><b>${esc(P.name)}</b><span>${new Date().toLocaleDateString("ca", { weekday: "long", day: "numeric", month: "long", timeZone: P.timezone })}</span><span>COROS · ${dt(D.coros.last_sync_at)}</span></div></header>
  <nav class="side">${nav}</nav><main id="view"></main><nav class="bottom">${nav}</nav>`;
}

shell();
render();
addEventListener("hashchange", render);
document.addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  if (t.dataset.range) {
    healthRange = Number(t.dataset.range);
    render();
  } else if (t.dataset.filter) {
    actFilter = t.dataset.filter;
    render();
  } else if (t.id === "export") {
    const blob = new Blob([JSON.stringify(D, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `thestrive-${P.slug}-${today}.json`;
    a.click();
  }
});
