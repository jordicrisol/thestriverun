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
import { bmrMifflin } from "../food";
import { ADJUST_RULES, GYM, GYM_DAYS, PLAN_WEEKS, PRIORITIES, restSeconds, setCount, versionsOf, type GymSession, type GymVersion, type PlanWeek } from "../plan";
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

// ── Resum (pàgina d'inici) ────────────────────────────────────────────────

type Tone = "good" | "ok" | "warn" | "bad" | "none";
const TONE_C: Record<Tone, string> = { good: "#7bd88f", ok: "#E8FF00", warn: "#f5a623", bad: "#ff6b5b", none: "#555" };
const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));

interface StateCard { key: string; title: string; label: string; tone: Tone; score: number | null; summary: string; facts: string[]; href?: string }

function weekState() {
  const from7 = addDays(today, -6);
  const daily = D.daily;
  const last = (f: keyof (typeof daily)[number]) => [...daily].reverse().find((d) => d[f] != null);

  // Recovery
  const hrv7 = windowMean(daily, "hrv_avg_ms", 7, today), hrv28 = windowMean(daily, "hrv_avg_ms", 28, today);
  const rhr7 = windowMean(daily, "resting_hr", 7, today), rhr60 = windowMean(daily, "resting_hr", 60, addDays(today, -7));
  const sl7 = windowMean(daily, "sleep_total_min", 7, today);
  const hrvLast = last("hrv_avg_ms");
  const lowNights = daily.filter((d) => d.day >= from7 && d.hrv_avg_ms != null && d.hrv_range_low != null && d.hrv_avg_ms < d.hrv_range_low).length;
  const pHrv = hrv7 != null && hrv28 ? Math.min(clamp(100 + (hrv7 / hrv28 - 1) * 400), 100 - lowNights * 15) : null;
  const pRhr = rhr7 != null && rhr60 != null ? clamp(100 - Math.max(0, rhr7 - rhr60) * 12) : null;
  const pSl = sl7 != null ? clamp(((sl7 - 360) / 90) * 100) : null;
  const parts = [[pHrv, 0.4], [pRhr, 0.3], [pSl, 0.3]].filter(([v]) => v != null) as [number, number][];
  const rec = parts.length ? Math.round(parts.reduce((s, [v, w]) => s + v * w, 0) / parts.reduce((s, [, w]) => s + w, 0)) : null;
  const recTone: Tone = rec == null ? "none" : rec >= 75 ? "good" : rec >= 55 ? "ok" : rec >= 40 ? "warn" : "bad";
  const recovery: StateCard = {
    key: "rec", title: "Recuperació", score: rec, tone: recTone, href: "#salut",
    label: rec == null ? "Sense dades" : rec >= 75 ? "Bona" : rec >= 55 ? "Correcta" : rec >= 40 ? "Justa" : "Baixa",
    summary: rec == null ? "Falten dades de son o HRV." : lowNights >= 2 ? `L'HRV ha estat per sota del teu rang ${lowNights} nits aquesta setmana.` : sl7 != null && sl7 < 420 ? "El son és el punt fluix de la setmana." : "Els indicadors nocturns estan dins del teu habitual.",
    facts: [
      hrv7 != null ? `HRV ${hrv7.toFixed(0)} ms (mitjana 28 d: ${hrv28?.toFixed(0) ?? "—"})${hrvLast?.hrv_range_low != null ? ` · rang ${hrvLast.hrv_range_low}-${hrvLast.hrv_range_high}` : ""}` : "",
      rhr7 != null ? `FC repòs ${rhr7.toFixed(1)} ppm (base ${rhr60?.toFixed(1) ?? "—"})` : "",
      sl7 != null ? `Son ${hm(sl7)} de mitjana` : "",
    ].filter(Boolean),
  };

  // Effort / load
  const acts7 = D.activities.filter((a) => a.local_date >= from7 && a.local_date <= today);
  const foot = acts7.filter(isOnFoot);
  const hours = foot.reduce((s, a) => s + (a.duration_s ?? 0) / 3600, 0);
  const km = acts7.filter(isRun).reduce((s, a) => s + (a.distance_m ?? 0) / 1000, 0);
  const dplus = foot.reduce((s, a) => s + (a.elev_gain_m ?? 0), 0);
  const ratio = last("load_ratio")?.load_ratio ?? null;
  const ez = easyShare(D.activities, P.easyCeiling, from7);
  const highInt = ez.share != null && ez.share < 0.6;
  const effTone: Tone = ratio == null ? "none" : ratio > 1.5 ? "bad" : ratio > 1.3 || highInt ? "warn" : ratio < 0.8 ? "ok" : "good";
  const effort: StateCard = {
    key: "eff", title: "Esforç", tone: effTone, href: "#activitats",
    score: ratio != null ? Math.round(clamp(((ratio - 0.5) / 1.1) * 100)) : null,
    label: ratio == null ? "Sense dades" : ratio > 1.3 ? "Alt" : ratio < 0.8 ? "Baix" : highInt ? "Adequat, però intens" : "Adequat",
    summary: ratio == null ? "Sense càrrega del COROS." : highInt ? `Volum bé, però només el ${Math.round(ez.share! * 100)} % del temps de carrera ha estat suau.` : ratio > 1.3 ? "Has pujat la càrrega més ràpid del que el cos acostuma a assimilar." : ratio < 0.8 ? "Setmana lleugera respecte al teu habitual." : "Càrrega en zona de progressió segura.",
    facts: [`${km.toFixed(1)} km · ${Math.round(dplus)} m D+ · ${hours.toFixed(1)} h a peu`, ratio != null ? `Càrrega curta/llarga ${ratio.toFixed(2)} (segura: 0,8-1,3)` : "", ez.share != null ? `Temps suau ${Math.round(ez.share * 100)} % (objectiu ≥ 80 %)` : ""].filter(Boolean),
  };

  // Strength
  const gym = acts7.filter((a) => /strength/i.test(a.sport_name ?? ""));
  const gymMin = gym.reduce((s, a) => s + (a.duration_s ?? 0) / 60, 0);
  const strength: StateCard = {
    key: "gym", title: "Força", href: "#pla",
    tone: gym.length > 3 || (gym.length && gymMin / gym.length > 75) ? "warn" : gym.length >= 2 ? "good" : gym.length === 1 ? "ok" : "bad",
    score: Math.round(clamp((gym.length / 2) * 100)),
    label: `${gym.length} ${gym.length === 1 ? "sessió" : "sessions"}`,
    summary: gym.length > 3 ? "Més gimnàs del previst: pot restar frescor a la carrera." : gym.length && gymMin / gym.length > 75 ? "Sessions massa llargues: el pla les vol de 50-60 min per no restar frescor a la carrera." : gym.length >= 2 ? "Dins del pla (A + B, i C si hi cap)." : "Per sota de les 2 sessions previstes.",
    facts: [gym.length ? `${Math.round(gymMin)} min en total · ${Math.round(gymMin / gym.length)} min per sessió` : "Cap sessió als últims 7 dies", "Pla: 2 sessions de 50-60 min"],
  };

  // Nutrition
  const F = D.food;
  const fdays = (F?.days ?? []).filter((d) => d.day >= from7 && d.day <= today && (d.prot ?? 0) + (d.hc ?? 0) > 0);
  const pcts = fdays.map((d) => {
    const t = d.type && F!.targets[d.type];
    return t ? { p: (d.prot ?? 0) / t.prot, h: (d.hc ?? 0) / t.hc, cur: d.day === today } : null;
  }).filter((x): x is { p: number; h: number; cur: boolean } => !!x && !x.cur);
  const pAvg = pcts.length ? pcts.reduce((s, x) => s + x.p, 0) / pcts.length : null;
  const hAvg = pcts.length ? pcts.reduce((s, x) => s + x.h, 0) / pcts.length : null;
  const eAvg = energyAvg();
  const nutTone: Tone = !fdays.length ? "none" : pAvg == null ? "ok" : pAvg >= 0.95 && hAvg! >= 0.85 && hAvg! <= 1.15 ? "good" : pAvg < 0.85 || hAvg! < 0.75 ? "bad" : "warn";
  const nutrition: StateCard = {
    key: "food", title: "Alimentació", tone: nutTone, href: "#menjar",
    score: pAvg != null ? Math.round(clamp(((pAvg + Math.min(hAvg!, 2 - hAvg!)) / 2) * 100)) : null,
    label: !fdays.length ? "Sense registre" : pAvg == null ? "Primer dia" : nutTone === "good" ? "Bona" : nutTone === "bad" ? "Insuficient" : "Millorable",
    summary: !fdays.length ? "Apunta els àpats al full per creuar-los amb l'entrenament." : pAvg == null ? "Només hi ha el dia d'avui, encara en curs." : hAvg! < 0.85 ? "Falten hidrats per a la càrrega que fas." : pAvg < 0.95 ? "Falta proteïna per recuperar bé." : "Proteïna i hidrats ajustats a la càrrega.",
    facts: [`${fdays.length} dies registrats`, pAvg != null ? `Proteïna ${Math.round(pAvg * 100)} % · hidrats ${Math.round(hAvg! * 100)} % de l'objectiu` : "", eAvg ? `Balanç mitjà ${signed(eAvg.bal)} kcal/dia (${eAvg.n} d)` : ""].filter(Boolean),
  };
  if (eAvg && eAvg.bal < -500) {
    nutrition.tone = nutrition.tone === "bad" ? "bad" : "warn";
    nutrition.summary = `Dèficit mitjà de ${Math.abs(Math.round(eAvg.bal))} kcal/dia: massa per a una fase de càrrega.`;
  }

  // Global reading
  let verdict = "";
  if (recTone === "bad" || recTone === "warn") verdict = "El cos demana marge: setmana per prioritzar el son i les sessions suaus.";
  else if (effTone === "bad" || effTone === "warn") verdict = highInt ? `${recTone === "good" ? "Bona recuperació" : "Recuperació correcta"}, però massa intensitat: baixa el ritme dels dies suaus.` : "Càrrega alta: no hi afegeixis més aquesta setmana.";
  else if (nutTone === "bad") verdict = "Entrenes bé però menges curt: la recuperació en sortirà perjudicada.";
  else if (recTone === "good") verdict = "Bon estat per assimilar la càrrega: segueix el pla.";
  else verdict = "Setmana correcta. Mantén el pla i vigila el son.";
  const tones = [recovery, effort, strength, nutrition].map((c) => c.tone);
  const overall: Tone = tones.includes("bad") ? "bad" : tones.filter((t) => t === "warn").length >= 1 ? "warn" : tones.every((t) => t === "good" || t === "none") ? "good" : "ok";
  return { cards: [recovery, effort, strength, nutrition], verdict, overall, rec: recTone, highInt, sl7 };
}

function stateCard(c: StateCard) {
  const col = TONE_C[c.tone];
  return `<a class="sc" href="${c.href ?? "#"}" style="--t:${col}">${ring((c.score ?? 0) / 100, 64, 7, col, `<text x="32" y="37" text-anchor="middle" class="rv xs">${c.score ?? "—"}</text>`)}
  <div><p class="ml">${esc(c.title)}</p><p class="sl">${esc(c.label)}</p><p class="ss">${esc(c.summary)}</p><ul class="sf">${c.facts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div></a>`;
}

interface Upcoming { day: string; kind: "run" | "gym"; title: string; sub: string; href?: string; color: string }
function upcoming(n: number): Upcoming[] {
  const doneToday = D.activities.some((a) => a.local_date === today && isOnFoot(a));
  const runs: Upcoming[] = D.planned
    .filter((p) => p.day > today || (p.day === today && !doneToday))
    .map((p) => ({ day: p.day, kind: "run", title: p.title.replace(/^S\d+\s*·\s*/, ""), sub: [p.distance_km && `${p.distance_km} km`, p.duration_min && `≈ ${p.duration_min} min`].filter(Boolean).join(" · "), color: "#E8FF00" }));
  const gyms: Upcoming[] = [];
  for (const mon of [mondayOf(today), addDays(mondayOf(today), 7)]) {
    if (mon < PLAN_WEEKS[0].monday && addDays(mon, 7) <= PLAN_WEEKS[0].monday) continue;
    const gd = gymDays(mon);
    const doneN = weekActual(mon).gym.length;
    const order = (Object.keys(gd) as ("A" | "B" | "C")[]).sort((a, b) => gd[a] - gd[b]);
    order.forEach((k, i) => {
      const day = addDays(mon, gd[k]);
      if (i < doneN || day < today || day < PLAN_WEEKS[0].monday) return;
      const s = GYM.find((g) => g.key === k)!;
      gyms.push({ day, kind: "gym", title: `Força ${k} · ${s.name}${s.optional ? " (opcional)" : ""}`, sub: `${s.minutes} min · ${s.exercises.length} exercicis`, href: `#forca/${k}`, color: s.color });
    });
  }
  return [...runs, ...gyms].sort((a, b) => a.day.localeCompare(b.day) || (a.kind === "gym" ? 1 : -1)).slice(0, n);
}

const dayName = (d: string) => (d === today ? "Avui" : d === addDays(today, 1) ? "Demà" : new Date(d + "T12:00").toLocaleDateString("ca", { weekday: "long" }).replace(/^./, (c) => c.toUpperCase()) + " " + dm(d));

function todayRecs(st: ReturnType<typeof weekState>) {
  const recs: { icon: string; title: string; text: string; tone: Tone; href?: string }[] = [];
  const plannedToday = D.planned.filter((p) => p.day === today);
  const doneToday = D.activities.filter((a) => a.local_date === today);
  const runDone = doneToday.filter(isOnFoot);
  const gymToday = upcoming(8).filter((u) => u.kind === "gym" && u.day === today);
  const tomorrow = D.planned.filter((p) => p.day === addDays(today, 1)).sort((a, b) => (b.duration_min ?? 0) - (a.duration_min ?? 0))[0];
  const hard = (t: string) => /sèrie|series|llindar|tempo|qualitat|interval|test/i.test(t);

  // 1. Session
  if (runDone.length) {
    const a = runDone[0];
    recs.push({ icon: "✓", tone: "good", title: "Sortida feta", text: `${a.name ?? a.sport_name}: ${a.distance_m ? (a.distance_m / 1000).toFixed(1) + " km, " : ""}${formatDuration(a.duration_s)}${a.avg_hr ? `, ${a.avg_hr} ppm de mitjana` : ""}. Ara toca recuperar: 25-30 g de proteïna i hidrats en la primera hora, i estirar bessons.`, href: `#activitat/${a.id}` });
  } else if (plannedToday.length) {
    const p = plannedToday[0];
    if (hard(p.title) && (st.rec === "bad" || st.rec === "warn"))
      recs.push({ icon: "⚠", tone: "warn", title: "Canvia la qualitat per suau", text: `Toca «${p.title}», però la recuperació és baixa. Fes-la com a rodatge suau sota ${P.easyCeiling} ppm i deixa les sèries per quan l'HRV torni al rang.` });
    else
      recs.push({ icon: "🏃", tone: "ok", title: p.title.replace(/^S\d+\s*·\s*/, ""), text: hard(p.title) ? "Escalfa 15 min suau abans de les sèries i fes la tornada a la calma caminant." : `Tot sota ${P.easyCeiling} ppm: si en pujada el superes, camina. ${p.duration_min && p.duration_min >= 90 ? "Porta un gel cada 30-40 min a partir de l'hora." : ""}` });
  } else if (!gymToday.length) {
    recs.push({ icon: "🛋", tone: "good", title: "Dia de descans", text: "Descans real: com a molt caminar o mobilitat suau. És part del pla." });
  }
  // 2. Gym
  for (const g of gymToday) recs.push({ icon: "💪", tone: "ok", title: g.title, text: `${g.sub}. Toca per obrir la fitxa amb els exercicis i els vídeos.${g.title.includes("A ") || g.title.includes(" B") ? " Si avui també corres, millor després de la sortida." : ""}`, href: g.href });
  // 3. Tomorrow long run
  if (tomorrow && (tomorrow.duration_min ?? 0) >= 100)
    recs.push({ icon: "⛰", tone: "ok", title: "Demà, tirada llarga", text: `«${tomorrow.title.replace(/^S\d+\s*·\s*/, "")}». Avui res de cames al gimnàs, sopar amb hidrats (arròs, pasta o patata) i prepara gels i aigua.` });
  // 4. Nutrition today
  const F = D.food;
  const fd = F?.days.find((d) => d.day === today);
  const footMin = runDone.reduce((s, a) => s + (a.duration_s ?? 0) / 60, 0) || plannedToday.reduce((s, p) => s + (p.duration_min ?? 0), 0);
  const suggested = fd?.type ?? (footMin === 0 ? "Descans" : footMin < 60 ? "Suau" : footMin <= 90 ? "Moderat" : "Llarg");
  const tgt = F?.targets[suggested];
  if (tgt) {
    const p = fd?.prot ?? 0, h = fd?.hc ?? 0;
    recs.push({ icon: "🍽", tone: p >= tgt.prot * 0.95 ? "good" : "ok", title: `Menjar: dia ${suggested.toLowerCase()}`, href: "#menjar", text: `${fd ? `Portes ${Math.round(p)} g de proteïna i ${Math.round(h)} g d'hidrats. ` : ""}Objectiu: ${Math.round(tgt.prot)} g de proteïna i ${Math.round(tgt.hc)} g d'hidrats${fd ? ` (falten ${Math.max(0, Math.round(tgt.prot - p))} g i ${Math.max(0, Math.round(tgt.hc - h))} g)` : ""}.${fd?.type ? "" : " Marca el tipus de dia al full."}` });
  }
  // 4b. Energy balance
  const eAvg = energyAvg();
  const eT = energyOf(today);
  if (eAvg && eAvg.bal < -500) recs.push({ icon: "⚡", tone: "warn", title: "Menges menys del que gastes", href: "#menjar", text: `Balanç mitjà de ${signed(eAvg.bal)} kcal/dia els últims ${eAvg.n} dies. En fase de càrrega, afegeix uns ${Math.round(Math.min(600, -eAvg.bal - 200) / 50) * 50} kcal al dia, sobretot d'hidrats al voltant dels entrenaments.` });
  else if (eT.balance != null && eT.active != null && eT.active > 600 && eT.balance < -900) recs.push({ icon: "⚡", tone: "ok", title: "Avui has gastat molt", href: "#menjar", text: `De moment el balanç és de ${signed(eT.balance)} kcal (${kc(eT.active)} kcal d'activitat). Que el sopar sigui complet: hidrats, proteïna i greix bo.` });
  // 5. Sleep
  if (st.sl7 != null && st.sl7 < 420) recs.push({ icon: "🌙", tone: "warn", title: "Dorm més aquesta nit", text: `Aquesta setmana dorms ${hm(st.sl7)} de mitjana. Intenta ser al llit abans de les 23:30: és la millor eina de recuperació que tens.` });
  // 6. Intensity
  if (st.highInt) recs.push({ icon: "❤", tone: "warn", title: `Sostre de ${P.easyCeiling} ppm`, text: "Massa sortides intenses aquests dies. Les sessions suaus han de ser suaus de veritat: activa l'alerta de FC al COROS." });
  // 7. Rule-based signals not already covered
  for (const i of ruleInsights(D.daily, D.activities, today, P.easyCeiling))
    if (!/intensitat|suau/i.test(i.title) && !/son/i.test(i.title)) recs.push({ icon: i.level === "professional" ? "⚕" : "📈", tone: i.level === "caution" || i.level === "professional" ? "warn" : "ok", title: i.title, text: i.detail });
  return recs;
}

function viewToday() {
  const acts = D.activities;
  const daily = D.daily;
  const weeks = weeklySummary(acts, 12, today);
  const fit = D.fitness[D.fitness.length - 1];
  const phase = C.phases.find((p) => p.start <= today && p.end >= today);
  const montsec = C.milestones[0];
  const st = weekState();
  const pw = currentPlanWeek();
  const z = zoneSplit(addDays(today, -27));
  const zTot = z.reduce((s, p) => s + p.value, 0);
  const easyPct = zTot ? Math.round(((z[0].value + z[1].value) / zTot) * 100) : null;

  // Food today
  const F = D.food;
  const fd = F?.days.find((d) => d.day === today);
  const ft = fd?.type ? F!.targets[fd.type] : null;
  const fMeals = F?.meals.filter((m) => m.day === today) ?? [];
  const bar = (label: string, v: number, t: number | null, col: string) =>
    `<div class="fbar"><div class="rl"><span>${label}</span><span class="num"><b>${Math.round(v)}</b>${t ? ` / ${Math.round(t)} g` : " g"}</span></div><div class="pb"><i style="width:${t ? Math.min(100, (v / t) * 100) : 0}%;background:${col}"></i></div></div>`;
  const foodBox = F
    ? `<a class="tbox" href="#menjar"><p class="tbt">🍽 Alimentació ${fd?.type ? `<span class="tag">Dia ${esc(fd.type.toLowerCase())}</span>` : ""}</p>${fd || fMeals.length ? bar("Proteïna", fd?.prot ?? fMeals.reduce((s, m) => s + (m.prot ?? 0), 0), ft?.prot ?? null, "#E8FF00") + bar("Hidrats", fd?.hc ?? fMeals.reduce((s, m) => s + (m.hc ?? 0), 0), ft?.hc ?? null, "#4a90d9") + (() => { const e = energyOf(today); return `<div class="kbal" style="--t:${TONE_C[balTone(e.balance, true)]}"><div><span>Ingerides</span><b class="num">${kc(e.intake)}</b></div><div><span>Basal + activitat</span><b class="num">${kc(e.out)}</b></div><div><span>Balanç</span><b class="num">${signed(e.balance)}</b></div></div>`; })() + `<p class="ms">${fMeals.length} registres · ${[...new Set(fMeals.map((m) => m.meal))].join(", ")} · kcal, balanç provisional</p>` : `<p class="ms">Encara no hi ha res apuntat avui.</p>`}</a>`
    : `<div class="tbox"><p class="tbt">🍽 Alimentació</p><p class="ms">Sense dades del full encara.</p></div>`;

  const last4 = acts.slice(0, 4)
    .map((a) => `<a class="act" href="#activitat/${a.id}" style="--k:${KIND[kindOf(a)]}"><span class="ad">${dayName(a.local_date)}</span><b>${esc(/^strength$/i.test(a.name ?? "") ? "Força" : a.name ?? a.sport_name)}</b><span class="ms">${[a.distance_m ? (a.distance_m / 1000).toFixed(1) + " km" : "", a.elev_gain_m ? "+" + a.elev_gain_m + " m" : "", formatDuration(a.duration_s), a.avg_hr ? a.avg_hr + " ppm" : ""].filter(Boolean).join(" · ")}</span>${a.avg_hr && isRun(a) ? `<i class="zt" style="background:${Z[zoneOf(a.avg_hr)].c}">${Z[zoneOf(a.avg_hr)].n.split(" ")[0]}</i>` : ""}</a>`)
    .join("");
  const next4 = upcoming(4)
    .map((u) => `<a class="act" ${u.href ? `href="${u.href}"` : `href="#pla"`} style="--k:${u.color}"><span class="ad">${dayName(u.day)}</span><b>${u.kind === "gym" ? "💪 " : "🏃 "}${esc(u.title)}</b><span class="ms">${esc(u.sub)}</span></a>`)
    .join("");

  const recs = todayRecs(st);

  return `
  <div class="topline">
    <div><p class="eb">${esc(C.label)}${phase ? ` · Fase ${C.phases.indexOf(phase) + 1}` : ""}${pw ? ` · Setmana ${pw.n} de 17` : ""}</p><h1 class="h1" style="margin:4px 0 0">${new Date(today + "T12:00").toLocaleDateString("ca", { weekday: "long", day: "numeric", month: "long" }).replace(/^./, (c) => c.toUpperCase())}</h1></div>
    <div class="cds"><a href="#repte"><b class="num">${daysUntil(C.date, today)}</b><span>dies · Ultra Pirineu${C.registered ? " ✓" : ""}</span></a><a href="#repte"><b class="num">${daysUntil(montsec.date, today)}</b><span>dies · Montsec</span></a></div>
  </div>

  <section class="state" style="--t:${TONE_C[st.overall]}">
    <div class="sh"><h2>1 · Estat de la setmana</h2><span>Últims 7 dies · COROS + força + alimentació</span></div>
    <p class="verdict"><i></i>${esc(st.verdict)}</p>
    <div class="scs">${st.cards.map(stateCard).join("")}</div>
    <p class="note">Puntuacions de The Strive calculades amb regles simples sobre les teves dades (no és un diagnòstic). Recuperació = HRV 40 % + FC en repòs 30 % + son 30 %.</p>
  </section>

  ${section(
    "2 · Avui",
    `<div class="today3">${foodBox}
      <div class="tbox"><p class="tbt">⏮ Últimes activitats</p><div class="acts">${last4 || empty("Cap activitat.")}</div><a class="more" href="#activitats">Totes →</a></div>
      <div class="tbox"><p class="tbt">⏭ Properes sessions</p><div class="acts">${next4 || empty("Res programat.")}</div><a class="more" href="#pla">Pla de la setmana →</a></div>
    </div>`,
  )}

  ${section(
    "3 · Recomanacions per avui",
    `<ul class="recs">${recs.map((r) => `<li style="--t:${TONE_C[r.tone]}">${r.href ? `<a href="${r.href}">` : "<div>"}<span class="ri">${r.icon}</span><div><b>${esc(r.title)}</b><p>${esc(r.text)}</p></div>${r.href ? "</a>" : "</div>"}</li>`).join("")}</ul>`,
  )}

  ${section(
    "4 · El teu cos",
    `<div class="bgrid">${bodyCard("HRV nocturna", "hrv_avg_ms", "ms", (v) => v.toFixed(0), { better: "up", band: true })}${bodyCard("FC en repòs", "resting_hr", "ppm", (v) => v.toFixed(0), { better: "down" })}${bodyCard("Son", "sleep_total_min", "", (v) => `${Math.floor(v / 60)}h${String(Math.round(v % 60)).padStart(2, "0")}`, { better: "up" })}${bodyCard("Estrès mitjà", "stress_avg", "", (v) => v.toFixed(0), { better: "down" })}</div>`,
    "Font: COROS · ▲▼ respecte la teva mitjana",
  )}

  ${section(
    "Intensitat · 4 setmanes",
    `<div class="zwrap"><div class="zbig">${ring((easyPct ?? 0) / 100, 120, 12, (easyPct ?? 0) >= 80 ? "#7bd88f" : (easyPct ?? 0) >= 60 ? "#E8FF00" : "#ff6b5b", `<text x="60" y="64" text-anchor="middle" class="rv">${easyPct ?? "—"}%</text><text x="60" y="82" text-anchor="middle" class="rl2">suau</text>`)}<p class="ms">Objectiu ≥ 80 % en Z1-Z2</p></div><div class="zr">${zoneBar(z)}<p class="note">Temps de carrera segons la FC mitjana de cada sortida. Z2 acaba a ${P.easyCeiling} ppm.</p></div></div>`,
  )}

  ${section(
    "Forma",
    fit
      ? `<div class="grid">${metric("VO2max", fit.vo2max)}${metric("Ritme llindar", formatPace(fit.threshold_pace_s_km as number))}${metric("Predicció marató", formatDuration(fit.pred_marathon_s as number))}${metric("Càrrega curta/llarga", [...daily].reverse().find((d) => d.load_ratio != null)?.load_ratio ?? null, "", "0,8-1,3 = progressió segura")}</div>`
      : empty("Encara no hi ha mètriques d'EvoLab."),
    fit ? `COROS EvoLab · ${dm(fit.day)}` : "",
  )}

  ${section("Hores per setmana", `${stackedWeeks(weeksByKind(12), "h")}${kindLegend()}<p class="note">Número sobre cada columna: km de carrera. Setmana actual emmarcada.</p>`, "Últimes 12 setmanes")}

  ${section("Calendari d'entrenament", heatmap(heatDays(26), 26), "Últimes 26 setmanes")}`;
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
        `<div class="rc">${ring(r.v / r.target, 92, 9, r.color, `<text x="46" y="51" text-anchor="middle" class="rv sm">${Math.round(Math.min(1, r.v / r.target) * 100)}%</text>`)}<div><p class="ml">${esc(r.dim)}</p><p class="rit">${esc(r.label)}</p><p class="num big2">${r.v.toFixed(r.unit === "m" ? 0 : 1)} <small>/ ${r.target} ${r.unit}</small></p></div></div>`,
    )
    .join("");
  return `<p class="eb">${esc(C.label)}</p><h1 class="h1">${esc(C.name)}${C.registered ? ` <span class="ph" style="background:#7bd88f">Inscrit ✓</span>` : ""}</h1>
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

function findVersion(key: string, ver?: string): { s: GymSession; v: GymVersion; vs: GymVersion[] } | null {
  const s = GYM.find((g) => g.key === (key ?? "").toUpperCase());
  if (!s) return null;
  const vs = versionsOf(s);
  return { s, v: vs.find((x) => x.key === ver) ?? vs[0], vs };
}

function viewGym(key: string, ver?: string) {
  const f = findVersion(key, ver);
  if (!f) return empty("Sessió no trobada.");
  const { s, v, vs } = f;
  const tabs = `<div class="vtabs">${vs.map((x) => `<a href="#forca/${s.key}/${x.key}" class="${x.key === v.key ? "on" : ""}">${esc(x.label)}</a>`).join("")}</div>`;
  return `<a class="back" href="#pla">← Pla</a>
  <div class="ghero" style="--g:${s.color}"><span class="gbig">${s.key}</span><div><p class="eb" style="color:var(--g)">Sessió de força${s.optional ? " · opcional" : ""}</p><h1 class="h1" style="margin:4px 0 6px">${esc(s.name)}</h1><p class="ms">${v.minutes} min · ${v.exercises.length} exercicis</p></div></div>
  ${tabs}
  <a class="gostart" href="#entrena/${s.key}/${v.key}" style="--g:${s.color}">▶ Comença l'entrenament</a>
  <p class="lead">${esc(s.when)}</p>
  <div class="tips"><div><span>🧰 Material</span><p>${esc(v.material)}</p></div><div><span>🔥 Escalfament</span><p>${esc(v.warmup)}</p></div><div><span>💪 Duresa</span><p>${esc(s.effort)}</p></div></div>
  <ol class="exs">${v.exercises
    .map(
      (e, i) => `<li style="--g:${s.color}"><div class="exh"><span class="exn">${i + 1}</span><div><p class="exi">${esc(e.id)}</p><p class="ext">${esc(e.name)}</p></div></div>
      <div class="chips"><span>${esc(e.sets)}</span><span>⏱ ${esc(e.rest)}</span></div>
      <p class="exhow">${esc(e.how)}</p>
      <a class="vid" href="${esc(e.video)}" target="_blank" rel="noopener noreferrer">▶ Veure el vídeo</a></li>`,
    )
    .join("")}</ol>
  <p class="note">«3 × 8» vol dir 3 sèries de 8 repeticions, amb el descans indicat entre sèries. Els vídeos s'obren en una pestanya nova; quan tornis, l'entrenament continua on el vas deixar.</p>
  <div class="gnav">${GYM.filter((g) => g.key !== s.key).map((g) => `<a href="#forca/${g.key}/${v.key}" style="--g:${g.color}">Sessió ${g.key} · ${esc(g.name)} →</a>`).join("")}</div>`;
}

// ── Mode entrenament ──────────────────────────────────────────────────────

interface Workout {
  id: string; // "A/casa"
  date: string;
  started: number;
  idx: number; // 0 = warm-up, 1..n = exercises, n+1 = summary
  done: Record<string, number>;
  notes: Record<string, string>;
  restEnd: number | null;
}
const WK = `strive-workout-${P.slug}`;
let wo: Workout | null = (() => {
  try {
    const w = JSON.parse(localStorage.getItem(WK) ?? "null") as Workout | null;
    return w && w.date === today ? w : null;
  } catch {
    return null;
  }
})();
const saveWo = () => {
  try {
    wo ? localStorage.setItem(WK, JSON.stringify(wo)) : localStorage.removeItem(WK);
  } catch {
    /* storage not available: the workout lives in memory */
  }
};
let tick: number | undefined;

function ensureWorkout(id: string) {
  if (!wo || wo.id !== id) {
    wo = { id, date: today, started: Date.now(), idx: 0, done: {}, notes: {}, restEnd: null };
    saveWo();
  }
  return wo;
}

const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

function summaryText(s: GymSession, v: GymVersion, w: Workout) {
  const mins = Math.round((Date.now() - w.started) / 60000);
  const lines = v.exercises.map((e) => {
    const n = setCount(e.sets);
    const d = w.done[e.id] ?? 0;
    const note = w.notes[e.id] ? ` · ${w.notes[e.id]}` : "";
    return `${d >= n ? "✓" : d ? "½" : "✗"} ${e.name}: ${d}/${n} sèries (${e.sets})${note}`;
  });
  return `Força ${s.key} · ${v.label} · ${dm(today)} · ${mins} min\n${lines.join("\n")}`;
}

function viewTrain(key: string, ver?: string) {
  const f = findVersion(key, ver);
  if (!f) return empty("Sessió no trobada.");
  const { s, v } = f;
  const w = ensureWorkout(`${s.key}/${v.key}`);
  const n = v.exercises.length;
  const bar = `<div class="tbar"><a href="#forca/${s.key}/${v.key}">✕</a><span>${s.key} · ${esc(v.label)}</span><span class="num">${Math.min(w.idx, n)}/${n}</span></div><div class="tprog"><i style="width:${(Math.min(w.idx, n) / n) * 100}%;background:${s.color}"></i></div>`;
  const nav = (prev: boolean, nextLabel: string) => `<div class="tnav">${prev ? '<button data-tnav="-1" class="tb2">← Enrere</button>' : "<span></span>"}<button data-tnav="1" class="tb1" style="--g:${s.color}">${nextLabel}</button></div>`;

  if (w.idx === 0)
    return `${bar}<div class="tcard" style="--g:${s.color}"><p class="eb" style="color:var(--g)">Escalfament</p><h1 class="h1">Abans de començar</h1><p class="tbig">${esc(v.warmup)}</p><p class="ms">Material: ${esc(v.material)}</p><p class="ms">${esc(s.effort)}</p></div>${nav(false, "Comença →")}`;

  if (w.idx > n) {
    const txt = summaryText(s, v, w);
    return `${bar}<div class="tcard" style="--g:${s.color}"><p class="eb" style="color:var(--g)">Fet!</p><h1 class="h1">Resum de la sessió</h1><pre class="tsum">${esc(txt)}</pre>
    <button class="tb1" data-copy style="--g:${s.color}">Copia el resum</button><p class="ms" id="copied">Enganxa'l al xat del projecte i l'afegeixo a la revisió setmanal.</p></div>
    <div class="tnav"><button data-tnav="-1" class="tb2">← Enrere</button><button data-reset class="tb2">Tanca i esborra</button></div>`;
  }

  const e = v.exercises[w.idx - 1];
  const sets = setCount(e.sets);
  const d = w.done[e.id] ?? 0;
  const left = w.restEnd ? Math.max(0, Math.ceil((w.restEnd - Date.now()) / 1000)) : 0;
  const dots = Array.from({ length: sets }, (_, i) => `<button class="sdot ${i < d ? "on" : ""}" data-set="${i}">${i < d ? "✓" : i + 1}</button>`).join("");
  return `${bar}<div class="tcard" style="--g:${s.color}">
    <p class="eb" style="color:var(--g)">Exercici ${w.idx} de ${n}</p><h1 class="h1">${esc(e.name)}</h1>
    <div class="chips"><span>${esc(e.sets)}</span><span>⏱ ${esc(e.rest)}</span></div>
    <a class="tvid" href="${esc(e.video)}" target="_blank" rel="noopener noreferrer">▶ Mira el vídeo</a>
    <p class="tbig">${esc(e.how)}</p>
    <p class="ml">Toca cada sèrie quan l'acabis</p><div class="sdots">${dots}</div>
    <div class="trest ${left ? "" : "off"}" id="rest"><span>Descans</span><b class="num" id="restv">${mmss(left)}</b><button data-skip class="tb2">Salta</button></div>
    <label class="ml" for="wnote">Pes o repeticions (opcional)</label><input id="wnote" class="tin" data-note="${esc(e.id)}" value="${esc(w.notes[e.id] ?? "")}" placeholder="Ex.: 10 kg + motxilla, 10-10-8">
  </div>${nav(true, w.idx === n ? "Acaba →" : "Següent →")}`;
}

function beep() {
  try {
    navigator.vibrate?.([300, 120, 300]);
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const o = ctx.createOscillator();
    o.frequency.value = 880;
    o.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.35);
  } catch {
    /* no sound available */
  }
}

function startTicker() {
  clearInterval(tick);
  tick = window.setInterval(() => {
    const el = document.getElementById("restv");
    if (!wo?.restEnd || !el) return;
    const left = Math.max(0, Math.ceil((wo.restEnd - Date.now()) / 1000));
    el.textContent = mmss(left);
    if (left === 0) {
      wo.restEnd = null;
      saveWo();
      document.getElementById("rest")?.classList.add("off");
      beep();
    }
  }, 250);
}

function trainClick(t: HTMLElement): boolean {
  if (!wo || !location.hash.startsWith("#entrena/")) return false;
  const [, key, ver] = location.hash.slice(1).split("/");
  const f = findVersion(key, ver);
  if (!f) return false;
  const btn = t.closest("button") as HTMLElement | null;
  if (!btn) return false;
  const { v } = f;
  if (btn.dataset.tnav) {
    wo.idx = Math.max(0, Math.min(v.exercises.length + 1, wo.idx + Number(btn.dataset.tnav)));
    wo.restEnd = null;
  } else if (btn.dataset.set != null) {
    const e = v.exercises[wo.idx - 1];
    const i = Number(btn.dataset.set);
    const d = wo.done[e.id] ?? 0;
    wo.done[e.id] = i < d ? i : i + 1;
    const sets = setCount(e.sets);
    wo.restEnd = i >= d && wo.done[e.id] < sets ? Date.now() + restSeconds(e.rest) * 1000 : null;
  } else if (btn.dataset.skip != null) {
    wo.restEnd = null;
  } else if (btn.dataset.copy != null) {
    const txt = summaryText(f.s, v, wo);
    navigator.clipboard?.writeText(txt).then(
      () => ($("#copied").textContent = "Copiat. Enganxa'l al xat del projecte."),
      () => ($("#copied").textContent = "No s'ha pogut copiar: selecciona el text i copia'l."),
    );
    return true;
  } else if (btn.dataset.reset != null) {
    wo = null;
    saveWo();
    location.hash = `#forca/${f.s.key}/${v.key}`;
    return true;
  } else return false;
  saveWo();
  render(true);
  return true;
}

// ── Alimentació ───────────────────────────────────────────────────────────

const MEAL_ORDER = ["Esmorzar", "Pre-entreno", "Durant entreno", "Post-entreno", "Mig matí", "Dinar", "Berenar", "Sopar", "Pica-pica", "Suplement", "Altres"];
const MEAL_C: Record<string, string> = {
  Esmorzar: "#E8FF00", "Mig matí": "#f5a623", Dinar: "#7bd88f", Berenar: "#2ec4b6", Sopar: "#4a90d9",
  "Pica-pica": "#777", "Pre-entreno": "#a78bfa", "Durant entreno": "#e879f9", "Post-entreno": "#ff6b5b", Suplement: "#999", Altres: "#555",
};
const ST_C: Record<string, string> = { Verd: "#7bd88f", Taronja: "#f5a623", Vermell: "#ff6b5b", "En curs": "#E8FF00" };
const TYPE_C: Record<string, string> = { Descans: "#555", Suau: "#2ec4b6", Moderat: "#4a90d9", Llarg: "#a78bfa" };

function foodBars(days: { day: string; v: number | null; t: number | null; st: string | null }[], unit: string, color: string, overOk = false) {
  const W = 640, H = 190, top = 14, bottom = 24, left = 34;
  const max = Math.max(1, ...days.map((d) => Math.max(d.v ?? 0, d.t ?? 0))) * 1.1;
  const nice = Math.ceil(max / 50) * 50;
  const bw = (W - left) / Math.max(days.length, 1);
  const y = (v: number) => top + (H - top - bottom) * (1 - v / nice);
  let out = [0, nice / 2, nice].map((g) => `<line x1="${left}" x2="${W}" y1="${y(g)}" y2="${y(g)}" class="grid"/><text x="${left - 6}" y="${y(g) + 4}" class="ax" text-anchor="end">${g}</text>`).join("");
  days.forEach((d, i) => {
    const x = left + i * bw + bw * 0.15, w = bw * 0.7;
    if (d.v != null) {
      const ok = d.t ? d.v / d.t : null;
      const fill = ok == null || d.st === "En curs" ? color : overOk && ok >= 0.95 ? "#7bd88f" : ok >= 0.95 && ok <= 1.1 ? "#7bd88f" : ok >= 0.85 && ok <= 1.2 ? color : "#ff6b5b";
      out += `<rect x="${x}" y="${y(d.v)}" width="${w}" height="${y(0) - y(d.v)}" rx="3" fill="${fill}"><title>${dm(d.day)}: ${Math.round(d.v)} ${unit}${d.t ? ` de ${Math.round(d.t)} (${Math.round((d.v / d.t) * 100)} %)` : ""}</title></rect>`;
    }
    if (d.t != null) out += `<line x1="${x - 3}" x2="${x + w + 3}" y1="${y(d.t)}" y2="${y(d.t)}" stroke="#f0f0f0" stroke-width="2" stroke-dasharray="3 2"/>`;
    if (d.st) out += `<circle cx="${x + w / 2}" cy="${H - 17}" r="3.5" fill="${ST_C[d.st] ?? "#555"}"/>`;
    if (i % Math.ceil(days.length / 10) === 0 || i === days.length - 1) out += `<text x="${x + w / 2}" y="${H - 3}" class="ax" text-anchor="middle">${dm(d.day)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">${out}</svg>`;
}

function macroRing(label: string, v: number, t: number | null, color: string) {
  const pct = t ? v / t : 0;
  const isProt = label.startsWith("Prot");
  const c = !t ? color : isProt ? (pct >= 0.95 ? "#7bd88f" : color) : pct >= 0.9 && pct <= 1.1 ? "#7bd88f" : pct > 1.2 ? "#f5a623" : color;
  const falta = t != null ? Math.round(t - v) : null;
  return `<div class="mring">${ring(Math.min(1, pct), 150, 14, c, `<text x="75" y="72" text-anchor="middle" class="rv">${Math.round(v)}<tspan class="rl2" dx="2">g</tspan></text><text x="75" y="94" text-anchor="middle" class="rl2">${t ? `de ${Math.round(t)} g` : ""}</text>`)}
    <p class="mrl">${esc(label)}</p><p class="ms ${falta != null && falta < 0 ? "warn" : ""}">${falta == null ? "" : falta > 0 ? `Falten ${falta} g` : falta === 0 ? "Objectiu fet" : `${-falta} g per sobre`}</p></div>`;
}

function viewFood(pick?: string) {
  const F = D.food;
  if (!F || (!F.meals.length && !F.days.length))
    return `<p class="eb">Alimentació</p><h1 class="h1">Alimentació</h1>${empty("Encara no han arribat dades del full «Registre d'alimentació setmanal». Arribaran amb la propera exportació automàtica.")}`;
  const lastDay = [...F.days].filter((d) => (d.prot ?? 0) + (d.hc ?? 0) > 0).map((d) => d.day).sort().pop() ?? F.meals.map((m) => m.day).sort().pop()!;
  const logDays = [...new Set([...F.days.filter((d) => (d.prot ?? 0) + (d.hc ?? 0) + (d.kcal ?? 0) > 0).map((d) => d.day), ...F.meals.map((m) => m.day)])].sort();
  const focus = pick && /^\d{4}-\d{2}-\d{2}$/.test(pick) ? pick : F.days.some((d) => d.day === today && (d.prot ?? 0) + (d.hc ?? 0) > 0) || F.meals.some((m) => m.day === today) ? today : lastDay;
  const prevDay = [...logDays].reverse().find((d) => d < focus);
  const nextDay = logDays.find((d) => d > focus);
  const dayRow = F.days.find((d) => d.day === focus);
  const meals = F.meals.filter((m) => m.day === focus);
  const prot = dayRow?.prot ?? meals.reduce((s, m) => s + (m.prot ?? 0), 0);
  const hc = dayRow?.hc ?? meals.reduce((s, m) => s + (m.hc ?? 0), 0);
  const tgt = dayRow?.type ? F.targets[dayRow.type] : null;
  const acts = D.activities.filter((a) => a.local_date === focus);

  // Same order as the sheet (the order things were eaten); a time, when written, wins.
  const ordered = meals.map((m, i) => ({ m, i })).sort((a, b) => (a.m.time && b.m.time ? a.m.time.localeCompare(b.m.time) : 0) || a.i - b.i).map((x) => x.m);
  const byMeal: { k: string; items: typeof meals }[] = [];
  for (const m of ordered) {
    const k = MEAL_ORDER.includes(m.meal) ? m.meal : "Altres";
    const last = byMeal[byMeal.length - 1];
    if (last && last.k === k) last.items.push(m);
    else byMeal.push({ k, items: [m] });
  }
  const mealCards = byMeal
    .map((g) => {
      const p = g.items.reduce((s, m) => s + (m.prot ?? 0), 0), h = g.items.reduce((s, m) => s + (m.hc ?? 0), 0);
      return `<li style="--m:${MEAL_C[g.k] ?? "#555"}"><div class="mh"><b>${esc(g.k)}</b><span class="num">${Math.round(p)} g prot · ${Math.round(h)} g HC${g.items.some((m) => m.kcal != null) ? ` · ${Math.round(g.items.reduce((s2, m) => s2 + (m.kcal ?? 0), 0))} kcal` : ""}</span></div>
      <ul>${g.items.map((m) => `<li><span>${esc(m.what)}${m.qty ? `<small>${esc(m.qty)}</small>` : ""}${m.notes ? `<small class="nt">${esc(m.notes)}</small>` : ""}</span><span class="num mm">${m.prot != null ? Math.round(m.prot) : "—"} / ${m.hc != null ? Math.round(m.hc) : "—"}${m.kcal != null ? `<small>${Math.round(m.kcal)} kcal</small>` : ""}</span></li>`).join("")}</ul></li>`;
    })
    .join("");

  // Source of protein / carbs by meal (whole log, last 14 days)
  const from = addDays(focus, -13);
  const recent = F.meals.filter((m) => m.day >= from && m.day <= focus);
  const share = (k: "prot" | "hc") =>
    MEAL_ORDER.map((name) => ({ label: name, value: recent.filter((m) => (MEAL_ORDER.includes(m.meal) ? m.meal : "Altres") === name).reduce((s, m) => s + (m[k] ?? 0), 0), color: MEAL_C[name] ?? "#555" })).filter((p) => p.value > 0);

  const span = Array.from({ length: 14 }, (_, i) => addDays(focus, i - 13));
  const dayOf = (d: string) => F.days.find((x) => x.day === d);
  const series = (k: "prot" | "hc") =>
    span.map((d) => {
      const r = dayOf(d);
      const v = r?.[k] ?? (F.meals.some((m) => m.day === d) ? F.meals.filter((m) => m.day === d).reduce((s, m) => s + (m[k] ?? 0), 0) : null);
      const t = r?.type && F.targets[r.type] ? F.targets[r.type][k] : null;
      return { day: d, v: v || v === 0 ? v : null, t, st: r?.status ?? null };
    });
  const logged = F.days.filter((d) => (d.prot ?? 0) + (d.hc ?? 0) > 0);
  const rated = logged.filter((d) => d.status && d.status !== "En curs");
  const avg = (k: "prot" | "hc", rows: typeof logged) => (rows.length ? rows.reduce((s, d) => s + (d[k] ?? 0), 0) / rows.length : null);
  const last7 = logged.filter((d) => d.day > addDays(focus, -7));
  const count = (st: string) => rated.filter((d) => d.status === st).length;
  const perKg = F.weight_kg ? (v: number | null) => (v == null ? "" : `${(v / F.weight_kg!).toFixed(1)} g/kg`) : () => "";

  const cal = Array.from({ length: 28 }, (_, i) => addDays(mondayOf(focus), i - 21))
    .map((d) => {
      const r = dayOf(d);
      const has = r && (r.prot ?? 0) + (r.hc ?? 0) > 0;
      return `<a href="#menjar/${d}" class="fc ${d === focus ? "on" : ""} ${d > today ? "fut" : ""} ${has ? "" : "no"}" style="background:${has ? ST_C[r!.status ?? ""] ?? "#333" : "#1a1a1a"}" title="${d}${r?.type ? " · " + r.type : ""}${has ? ` · ${Math.round(r!.prot ?? 0)} g prot · ${Math.round(r!.hc ?? 0)} g HC` : " · sense registre"}${r?.status ? " · " + r.status : ""}">${Number(d.slice(8))}</a>`;
    })
    .join("");

  return `<div class="dnav"><p class="eb">Alimentació · ${focus === today ? "avui" : "historial"}</p><div>${prevDay ? `<a href="#menjar/${prevDay}">← ${dm(prevDay)}</a>` : "<span>←</span>"}${focus !== today ? `<a href="#menjar/${today}">Avui</a>` : ""}${nextDay ? `<a href="#menjar/${nextDay}">${dm(nextDay)} →</a>` : "<span>→</span>"}</div></div>
  <h1 class="h1">${new Date(focus + "T12:00").toLocaleDateString("ca", { weekday: "long", day: "numeric", month: "long" })}
   ${dayRow?.type ? `<span class="ph" style="background:${TYPE_C[dayRow.type] ?? "#555"};color:#fff">Dia ${esc(dayRow.type.toLowerCase())}</span>` : ""}
   ${dayRow?.status ? `<span class="ph" style="background:${ST_C[dayRow.status] ?? "#555"}">${esc(dayRow.status)}</span>` : ""}</h1>
  ${balanceHero(focus)}
  <div class="fhero">
    ${macroRing("Proteïna", prot, tgt?.prot ?? null, "#E8FF00")}
    ${macroRing("Hidrats", hc, tgt?.hc ?? null, "#4a90d9")}
    <div class="fside">
      <p class="ml">Entrenament del dia</p>
      ${acts.length ? acts.map((a) => `<p class="fa"><i class="kd" style="--k:${KIND[kindOf(a)]}"></i>${esc(/^strength$/i.test(a.name ?? "") ? "Força" : a.name ?? a.sport_name)}<small>${a.distance_m ? (a.distance_m / 1000).toFixed(1) + " km · " : ""}${a.elev_gain_m ? "+" + a.elev_gain_m + " m · " : ""}${formatDuration(a.duration_s)}</small></p>`).join("") : `<p class="ms">Cap activitat al COROS.</p>`}
      ${tgt ? `<p class="ml" style="margin-top:12px">Objectiu (${esc(dayRow!.type!)})</p><p class="ms">${Math.round(tgt.prot)} g proteïna · ${Math.round(tgt.hc)} g hidrats${F.weight_kg ? ` · ${F.weight_kg} kg` : ""}</p>` : `<p class="ms" style="margin-top:12px">Tria el tipus de dia al full (pestanya Diari) per veure l'objectiu.</p>`}
    </div>
  </div>
  ${energySection(focus)}
  ${section("Què has menjat", byMeal.length ? `<ul class="meals">${mealCards}</ul><p class="note">Xifres: proteïna / hidrats en grams, i kcal.</p>` : empty("Cap àpat registrat aquest dia."), `${meals.length} registres`)}
  ${section(
    "Últimes 2 setmanes",
    `<div class="grid">${metric("Proteïna mitjana · 7 d", avg("prot", last7) != null ? Math.round(avg("prot", last7)!) : null, "g", perKg(avg("prot", last7)))}${metric("Hidrats mitjans · 7 d", avg("hc", last7) != null ? Math.round(avg("hc", last7)!) : null, "g", perKg(avg("hc", last7)))}${metric("Dies registrats", logged.length, "", `des del ${logged[0] ? dm(logged[0].day) : "—"}`)}${metric("Dies valorats", rated.length, "", `${count("Verd")} verds · ${count("Taronja")} taronja · ${count("Vermell")} vermells`)}</div>
    <div class="g2"><div><p class="cap">Proteïna per dia (g) · ratlla: objectiu</p>${foodBars(series("prot"), "g", "#E8FF00", true)}</div><div><p class="cap">Hidrats per dia (g) · ratlla: objectiu segons el tipus de dia</p>${foodBars(series("hc"), "g", "#4a90d9")}</div></div>
    <p class="note">Verd: dins de l'objectiu (95-110 %). Groc o blau: a prop. Vermell: lluny. El punt de sota és la valoració del full.</p>`,
  )}
  ${section(
    "D'on ve cada macro",
    share("prot").length ? `<div class="g2"><div><p class="cap">Proteïna per àpat · 14 dies</p>${zoneBar(share("prot"))}</div><div><p class="cap">Hidrats per àpat · 14 dies</p>${zoneBar(share("hc"))}</div></div>` : empty("Sense dades."),
  )}
  ${section("Calendari", `<div class="fcal">${DOW.map((d) => `<b>${d}</b>`).join("")}${cal}</div><ul class="zleg">${Object.entries(ST_C).map(([k, c]) => `<li><b style="background:${c}"></b>${k}</li>`).join("")}<li><b style="background:#1a1a1a"></b>Sense registre</li></ul>`, "4 setmanes")}
  ${section("Historial d'àpats", historyTable(logDays, focus), "Toca un dia per veure què vas menjar")}
  ${section("Objectius per tipus de dia", `<div class="tw"><table class="pt"><thead><tr><th>Tipus de dia</th><th>Proteïna</th><th>Hidrats</th><th>Quan</th></tr></thead><tbody>${Object.entries(F.targets).map(([k, t]) => `<tr class="${dayRow?.type === k ? "on" : ""}"><td><i class="pdot" style="background:${TYPE_C[k] ?? "#555"}"></i>${esc(k)}</td><td>${Math.round(t.prot)} g</td><td>${Math.round(t.hc)} g</td><td>${esc(t.when ?? "")}</td></tr>`).join("")}</tbody></table></div>`)}
  <p class="note">Font: full «Registre d'alimentació setmanal» · exportat ${dt(F.exported_at)}. Les dades s'editen al full; aquí només es mostren.</p>`;
}

// ── Balanç energètic ──────────────────────────────────────────────────────

function ageOn(day: string) {
  const [y, m, d] = P.birthDate.split("-").map(Number);
  const [Y, M, Dd] = day.split("-").map(Number);
  return Y - y - (M < m || (M === m && Dd < d) ? 1 : 0);
}
interface Energy { day: string; intake: number | null; bmr: number; active: number | null; out: number | null; balance: number | null; partial: boolean }
function energyOf(day: string): Energy {
  const F = D.food;
  const fd = F?.days.find((d) => d.day === day);
  const meals = F?.meals.filter((m) => m.day === day && m.kcal != null) ?? [];
  const intake = fd?.kcal ?? (meals.length ? meals.reduce((s, m) => s + (m.kcal ?? 0), 0) : null);
  const bmr = bmrMifflin(F?.weight_kg ?? P.refWeightKg, P.heightCm, ageOn(day), P.sex);
  const active = D.daily.find((d) => d.day === day)?.active_kcal ?? null;
  const out = active != null ? bmr + active : null;
  return { day, intake, bmr, active, out, balance: intake != null && out != null ? intake - out : null, partial: day >= today };
}
const kc = (v: number | null) => (v == null ? "—" : Math.round(v).toLocaleString("ca"));
const signed = (v: number | null) => (v == null ? "—" : (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(Math.round(v)).toLocaleString("ca"));
const balTone = (b: number | null, partial = false): Tone => (b == null ? "none" : partial ? "ok" : b < -750 ? "bad" : b < -400 ? "warn" : b > 400 ? "warn" : "good");

function energyWaterfall(e: Energy) {
  const max = Math.max(e.intake ?? 0, e.out ?? e.bmr, 1);
  const w = (v: number) => `${Math.max(0.5, (v / max) * 100)}%`;
  return `<div class="wf">
    <div class="wr"><span>Ingerides</span><div class="wt"><i style="width:${w(e.intake ?? 0)};background:#7bd88f"></i></div><b class="num">${kc(e.intake)}</b></div>
    <div class="wr"><span>Basal <small>(estimat)</small></span><div class="wt"><i style="width:${w(e.bmr)};background:#555"></i></div><b class="num">−${kc(e.bmr)}</b></div>
    <div class="wr"><span>Activitat <small>(COROS)</small></span><div class="wt"><i style="margin-left:${w(e.bmr)};width:${w(e.active ?? 0)};background:#ff7a45"></i></div><b class="num">−${kc(e.active)}</b></div>
    <div class="wr tot" style="--t:${TONE_C[balTone(e.balance, e.partial)]}"><span>Balanç${e.partial ? " <small>(provisional)</small>" : ""}</span><div></div><b class="num">${signed(e.balance)} kcal</b></div>
  </div>`;
}

function energyChart(days: Energy[]) {
  const W = 640, H = 210, top = 16, bottom = 24, left = 40;
  const max = Math.max(1000, ...days.map((e) => Math.max(e.intake ?? 0, e.out ?? 0)));
  const nice = Math.ceil(max / 500) * 500;
  const bw = (W - left) / days.length;
  const y = (v: number) => top + (H - top - bottom) * (1 - v / nice);
  let out = [0, nice / 2, nice].map((g) => `<line x1="${left}" x2="${W}" y1="${y(g)}" y2="${y(g)}" class="grid"/><text x="${left - 6}" y="${y(g) + 4}" class="ax" text-anchor="end">${g}</text>`).join("");
  days.forEach((e, i) => {
    const x = left + i * bw + bw * 0.1, w = bw * 0.38;
    if (e.intake != null) out += `<rect x="${x}" y="${y(e.intake)}" width="${w}" height="${y(0) - y(e.intake)}" rx="2" fill="#7bd88f"><title>${dm(e.day)} · ingerides ${kc(e.intake)} kcal</title></rect>`;
    out += `<rect x="${x + w + 1}" y="${y(e.bmr)}" width="${w}" height="${y(0) - y(e.bmr)}" fill="#444"><title>Basal ${kc(e.bmr)}</title></rect>`;
    if (e.active != null) out += `<rect x="${x + w + 1}" y="${y(e.bmr + e.active)}" width="${w}" height="${y(e.bmr) - y(e.bmr + e.active)}" fill="#ff7a45"><title>${dm(e.day)} · activitat ${kc(e.active)} kcal</title></rect>`;
    if (e.balance != null) out += `<text x="${x + w}" y="${y(Math.max(e.intake ?? 0, e.out ?? 0)) - 4}" class="ax" text-anchor="middle" style="fill:${TONE_C[balTone(e.balance, e.partial)]};font-weight:700">${signed(e.balance)}</text>`;
    if (i % Math.ceil(days.length / 10) === 0 || i === days.length - 1) out += `<text x="${x + w}" y="${H - 6}" class="ax" text-anchor="middle">${dm(e.day)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">${out}</svg><ul class="zleg"><li><b style="background:#7bd88f"></b>Ingerides</li><li><b style="background:#444"></b>Basal (estimat)</li><li><b style="background:#ff7a45"></b>Activitat (COROS)</li><li>Número: balanç del dia</li></ul>`;
}

function energyAvg(days = 7) {
  const rows = Array.from({ length: days }, (_, i) => energyOf(addDays(today, -1 - i))).filter((e) => e.balance != null);
  return rows.length ? { n: rows.length, bal: rows.reduce((s, e) => s + e.balance!, 0) / rows.length, intake: rows.reduce((s, e) => s + e.intake!, 0) / rows.length, out: rows.reduce((s, e) => s + e.out!, 0) / rows.length } : null;
}

function energySection(focus: string) {
  const e = energyOf(focus);
  const firstLog = (D.food?.days.filter((d) => d.kcal != null).map((d) => d.day).sort()[0]) ?? focus;
  const startD = [addDays(focus, -20), addDays(firstLog, -1), addDays(focus, -6)].sort()[1] > addDays(focus, -6) ? addDays(focus, -6) : [addDays(focus, -20), addDays(firstLog, -1)].sort()[1];
  const nSpan = Math.round((Date.parse(focus) - Date.parse(startD)) / 86_400_000) + 1;
  const span30 = Array.from({ length: nSpan }, (_, i) => energyOf(addDays(startD, i)));
  const span = Array.from({ length: 14 }, (_, i) => energyOf(addDays(focus, i - 13)));
  const avg = energyAvg();
  const done = span30.filter((d) => d.balance != null && !d.partial);
  const cum = done.reduce((s2, d) => s2 + d.balance!, 0);
  return section(
    "Balanç energètic",
    `<div class="grid">${metric("Balanç mitjà · 7 d", avg ? signed(avg.bal) : null, "kcal/dia", avg ? `${avg.n} dies complets` : "Calen dies complets amb kcal", avg ? (balTone(avg.bal) === "good" ? "good" : "warn") : "")}${metric(`Acumulat · ${nSpan} dies`, done.length ? signed(cum) : null, "kcal", done.length ? `≈ ${(cum / 7700).toFixed(2).replace(".", ",")} kg de massa corporal · ${done.length} dies` : "")}${metric("Ingesta mitjana · 7 d", avg ? kc(avg.intake) : null, "kcal")}${metric("Despesa mitjana · 7 d", avg ? kc(avg.out) : null, "kcal", `basal ${kc(e.bmr)} + activitat`)}</div>
    <p class="cap" style="margin-top:16px">Balanç diari · ${nSpan} dies (toca una barra per obrir el dia)</p>${balanceChart(span30)}
    <p class="cap" style="margin-top:18px">Ingesta vs despesa · 14 dies</p>${energyChart(span)}
    <p class="note">Balanç = kcal ingerides − metabolisme basal (Mifflin-St Jeor, ${D.food?.weight_kg ?? P.refWeightKg} kg, ${P.heightCm} cm, ${ageOn(focus)} anys) − kcal d'activitat del rellotge. En fases de càrrega, l'ideal és entre −400 i +400 kcal; dèficits de més de 500 kcal/dia continuats frenen la recuperació. 7.700 kcal ≈ 1 kg (aproximació).</p>`,
    "Estimació",
  );
}

function balanceHero(day: string) {
  const e = energyOf(day);
  const t = balTone(e.balance, e.partial);
  const col = TONE_C[t];
  const lo = -1500, hi = 1000;
  const pos = (v: number) => ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * 100;
  const verdict = e.balance == null ? (e.intake == null ? "Sense kcal registrades aquest dia." : "Falten les dades d'activitat del COROS.")
    : e.partial ? "Provisional: el dia encara no s'ha acabat."
    : e.balance < -750 ? "Dèficit massa gran per a una fase de càrrega."
    : e.balance < -400 ? "Dèficit moderat: vigila que no es repeteixi gaires dies."
    : e.balance > 400 ? "Superàvit: bé en dies de càrrega, no com a norma."
    : "Balanç equilibrat: zona ideal per entrenar i recuperar.";
  return `<div class="bhero" style="--t:${col}">
    <div class="bh1"><p class="ml">Balanç de kcal del dia</p><p class="bnum num">${e.balance == null ? "—" : signed(e.balance)}<small> kcal</small></p><p class="ms">${esc(verdict)}</p></div>
    <div class="bh2">
      <div class="gauge"><span class="gz" style="left:${pos(-400)}%;width:${pos(400) - pos(-400)}%"></span><span class="g0" style="left:${pos(0)}%"></span>${e.balance != null ? `<i style="left:${pos(e.balance)}%"></i>` : ""}</div>
      <div class="gl"><span>−1.500</span><span>dèficit</span><span>0</span><span>superàvit</span><span>+1.000</span></div>
      <div class="beq num"><span><b style="color:#7bd88f">${kc(e.intake)}</b><small>ingerides</small></span><em>−</em><span><b style="color:#aaa">${kc(e.bmr)}</b><small>basal (estimat)</small></span><em>−</em><span><b style="color:#ff7a45">${kc(e.active)}</b><small>activitat COROS</small></span><em>=</em><span><b style="color:${col}">${signed(e.balance)}</b><small>balanç</small></span></div>
    </div>
  </div>`;
}

function balanceChart(days: Energy[]) {
  const W = 640, H = 230, top = 18, bottom = 26, left = 44;
  const vals = days.map((e) => e.balance ?? 0);
  const ext = Math.max(800, ...vals.map(Math.abs));
  const lim = Math.ceil(ext / 500) * 500;
  const bw = (W - left) / days.length;
  const y = (v: number) => top + (H - top - bottom) * (1 - (v + lim) / (2 * lim));
  let out = `<rect x="${left}" y="${y(400)}" width="${W - left}" height="${y(-400) - y(400)}" fill="#7bd88f" opacity=".07"/>`;
  out += [-lim, -lim / 2, 0, lim / 2, lim].map((g) => `<line x1="${left}" x2="${W}" y1="${y(g)}" y2="${y(g)}" class="grid" ${g === 0 ? 'style="stroke:#555"' : ""}/><text x="${left - 6}" y="${y(g) + 4}" class="ax" text-anchor="end">${g > 0 ? "+" : ""}${g}</text>`).join("");
  // 7-day rolling mean line
  let path = "", pen = false;
  days.forEach((e, i) => {
    const win = days.slice(Math.max(0, i - 6), i + 1).filter((d) => d.balance != null && !d.partial);
    if (win.length < 2) return void (pen = false);
    const m = win.reduce((s2, d) => s2 + d.balance!, 0) / win.length;
    path += `${pen ? "L" : "M"}${(left + i * bw + bw / 2).toFixed(1)},${y(m).toFixed(1)}`;
    pen = true;
  });
  days.forEach((e, i) => {
    const x = left + i * bw + bw * 0.15, w = bw * 0.7;
    if (e.balance != null) {
      const c = TONE_C[balTone(e.balance, e.partial)];
      const y0 = y(0), y1 = y(e.balance);
      out += `<a href="#menjar/${e.day}"><rect x="${x}" y="${Math.min(y0, y1)}" width="${w}" height="${Math.max(1, Math.abs(y1 - y0))}" rx="2" fill="${c}" ${e.partial ? 'opacity=".45"' : ""}><title>${dm(e.day)}: ${signed(e.balance)} kcal (${kc(e.intake)} − ${kc(e.bmr)} − ${kc(e.active)})${e.partial ? " · provisional" : ""}</title></rect></a>`;
      if (days.length <= 21) out += `<text x="${x + w / 2}" y="${e.balance < 0 ? y1 + 12 : y1 - 4}" class="ax" text-anchor="middle" style="fill:${c};font-size:9px">${signed(e.balance)}</text>`;
    }
    if (i % Math.ceil(days.length / 10) === 0 || i === days.length - 1) out += `<text x="${x + w / 2}" y="${H - 6}" class="ax" text-anchor="middle">${dm(e.day)}</text>`;
  });
  out += `<path d="${path}" fill="none" stroke="#f0f0f0" stroke-width="2" stroke-dasharray="4 3"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" style="max-width:900px">${out}</svg>
  <ul class="zleg"><li><b style="background:#7bd88f"></b>Equilibrat (−400 a +400)</li><li><b style="background:#f5a623"></b>Dèficit moderat o superàvit</li><li><b style="background:#ff6b5b"></b>Dèficit &gt; 750</li><li><b style="background:#f0f0f0;height:2px"></b>Mitjana de 7 dies</li></ul>`;
}

function historyTable(days: string[], focus: string) {
  if (!days.length) return empty("Encara no hi ha cap dia registrat.");
  const F = D.food!;
  const rows = [...days].reverse().map((d) => {
    const r = F.days.find((x) => x.day === d);
    const ms = F.meals.filter((m) => m.day === d);
    const e = energyOf(d);
    const prot = r?.prot ?? ms.reduce((s2, m) => s2 + (m.prot ?? 0), 0);
    const hc = r?.hc ?? ms.reduce((s2, m) => s2 + (m.hc ?? 0), 0);
    return `<a class="hrow ${d === focus ? "on" : ""}" href="#menjar/${d}" style="--t:${TONE_C[balTone(e.balance, e.partial)]}">
      <span class="hd1"><b>${new Date(d + "T12:00").toLocaleDateString("ca", { weekday: "short", day: "numeric", month: "short" })}</b>${r?.type ? `<small style="color:${TYPE_C[r.type] ?? "#888"}">${esc(r.type)}</small>` : ""}</span>
      <span class="num"><b>${kc(e.intake)}</b><small>kcal</small></span>
      <span class="num hb"><b>${signed(e.balance)}</b><small>balanç</small></span>
      <span class="num hx"><b>${Math.round(prot)}</b><small>g prot</small></span>
      <span class="num hx"><b>${Math.round(hc)}</b><small>g HC</small></span>
      <span class="hs">${r?.status ? `<i style="background:${ST_C[r.status] ?? "#555"}"></i>` : ""}${ms.length} àpats →</span></a>`;
  }).join("");
  return `<div class="hist">${rows}</div>`;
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
  ["avui", "Resum", viewToday],
  ["pla", "Pla", viewPlan],
  ["menjar", "Alimentació", () => viewFood()],
  ["salut", "Salut", viewHealth],
  ["activitats", "Activitats", viewActivities],
  ["repte", "Repte", viewChallenge],
  ["dades", "Dades", viewData],
];

function render(keepScroll = false) {
  const hash = location.hash.slice(1) || "avui";
  const [route, arg] = hash.split("/");
  const html = route === "activitat" ? viewActivity(arg) : route === "forca" ? viewGym(arg ?? "A", hash.split("/")[2]) : route === "entrena" ? viewTrain(arg ?? "A", hash.split("/")[2]) : route === "menjar" ? viewFood(arg) : (ROUTES.find((r) => r[0] === route) ?? ROUTES[0])[2]();
  const active = route === "activitat" ? "activitats" : route === "forca" || route === "entrena" ? "pla" : route;
  document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", (a as HTMLElement).dataset.nav === active));
  $("#view").innerHTML = html;
  document.body.classList.toggle("training", route === "entrena");
  if (!keepScroll) window.scrollTo(0, 0);
}

function readyWidget() {
  const { values } = readinessValues();
  const rr = C.readiness.map((r, i) => ({ ...r, v: values[r.key] ?? 0, color: RCOL[i] }));
  return `<a class="rw" href="#repte" title="Capacitat actual (millor dels últims 120 dies) vs. el que demana la cursa">
    <p class="rwt">Capacitat vs. cursa</p>${rings(rr.map((r) => ({ pct: r.v / r.target, color: r.color })), 130, 10, 4)}
    <ul>${rr.map((r) => `<li><b style="background:${r.color}"></b><span>${esc(r.label.replace("Setmana amb més ", "Setmana: ").replace("Sortida més llarga a peu", "Sortida més llarga"))}</span><em class="num">${Math.round(Math.min(1, r.v / r.target) * 100)}%</em></li>`).join("")}</ul></a>`;
}

function shell() {
  const nav = ROUTES.map(([k, l]) => `<a data-nav="${k}" href="#${k}">${l}</a>`).join("");
  document.body.innerHTML = `
  <header class="top"><a href="#avui" class="brand"><small>THE</small><span>STRIVE<i>.</i></span></a>
  <div class="meta"><b>${esc(P.name)}</b><span>${new Date().toLocaleDateString("ca", { weekday: "long", day: "numeric", month: "long", timeZone: P.timezone })}</span><span>COROS · ${dt(D.coros.last_sync_at)}</span></div></header>
  <aside class="side">${readyWidget()}<nav class="sidenav">${nav}</nav></aside><main id="view"></main><nav class="bottom">${nav}</nav>`;
}

shell();
render();
addEventListener("hashchange", () => render());
startTicker();
document.addEventListener("input", (e) => {
  const t = e.target as HTMLInputElement;
  if (t.dataset.note && wo) {
    wo.notes[t.dataset.note] = t.value;
    saveWo();
  }
});
document.addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  if (trainClick(t)) return;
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
