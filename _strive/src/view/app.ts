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

function weeklyCharts(weeks: ReturnType<typeof weeklySummary>) {
  const rows = (k: "run_km" | "elev_gain_m") =>
    weeks.map((w, i) => ({ label: dm(w.week), value: w[k], tone: i === weeks.length - 1 ? ("hi" as const) : undefined, title: `Setmana del ${dm(w.week)}: ${w[k]}` }));
  return `<div class="g2"><div><p class="cap">Km de carrera per setmana</p>${bars(rows("run_km"), { unit: "km" })}</div><div><p class="cap">Desnivell positiu per setmana (m)</p>${bars(rows("elev_gain_m"), { unit: "m" })}</div></div>`;
}

// ── views ─────────────────────────────────────────────────────────────────

function viewToday() {
  const acts = D.activities;
  const daily = D.daily;
  const weeks = weeklySummary(acts, 12, today);
  const w = weeks[weeks.length - 1];
  const rev = [...daily].reverse();
  const rhr = rev.find((d) => d.resting_hr != null);
  const hrv = rev.find((d) => d.hrv_avg_ms != null);
  const sleep = rev.find((d) => d.sleep_total_min != null);
  const load = rev.find((d) => d.load_ratio != null);
  const fit = D.fitness[D.fitness.length - 1];
  const ez = easyShare(acts, P.easyCeiling, addDays(today, -13));
  const todays = D.planned.filter((p) => p.day === today);
  const next = D.planned.filter((p) => p.day > today).slice(0, 3);
  const phase = C.phases.find((p) => p.start <= today && p.end >= today);
  const hrvTone = hrv?.hrv_range_low != null ? (hrv.hrv_avg_ms! < hrv.hrv_range_low ? "warn" : hrv.hrv_avg_ms! > hrv.hrv_range_high! ? "good" : "") : "";
  const ezTone = ez.share == null ? "" : ez.share >= 0.8 ? "good" : ez.share < 0.6 ? "bad" : "warn";

  const plan = (list: typeof D.planned) =>
    list
      .map(
        (p) =>
          `<li><span class="pd">${p.day === today ? "Avui" : dm(p.day)}</span><span>${esc(p.title)}</span><span class="pm">${[
            p.distance_km && `${p.distance_km} km`,
            p.duration_min && `≈ ${p.duration_min} min`,
          ]
            .filter(Boolean)
            .join(" · ")}</span></li>`,
      )
      .join("");

  return `
  <a class="card" href="#repte"><div><p class="eb">${esc(C.label)}${phase ? ` · ${esc(phase.name)}` : ""}</p><p class="ct">${esc(C.name)}</p></div><div class="cd"><b class="num">${daysUntil(C.date, today)}</b><span>dies</span></div></a>
  ${section("Avui", todays.length || next.length ? `<ul class="plan">${plan(todays)}${plan(next)}</ul>` : empty("Cap sessió al calendari del COROS."), "Calendari del COROS")}
  ${section("Coach insight", insightList(ruleInsights(daily, acts, today, P.easyCeiling)), "Regles sobre les teves línies de base · no és IA ni consell mèdic")}
  ${section(
    "Your body",
    `<div class="grid">${metric("FC en repòs", rhr?.resting_hr, "ppm", rhr ? dm(rhr.day) : "")}${metric(
      "HRV nocturna",
      hrv?.hrv_avg_ms,
      "ms",
      hrv?.hrv_range_low != null ? `Rang ${hrv.hrv_range_low}–${hrv.hrv_range_high} ms` : "",
      hrvTone,
    )}${metric("Son", sleep ? hm(sleep.sleep_total_min) : null, "", sleep?.sleep_score != null ? `Puntuació ${sleep.sleep_score}` : "")}${metric(
      "Càrrega curta / llarga",
      load?.load_ratio,
      "",
      load ? `${load.load_short} / ${load.load_long} · ${load.load_comment ?? ""}` : "",
      load && load.load_ratio! > 1.3 ? "warn" : "",
    )}</div>`,
    "Font: COROS",
  )}
  ${section(
    "Your performance",
    fit
      ? `<div class="grid">${metric("VO2max estimat", fit.vo2max)}${metric("Ritme llindar", formatPace(fit.threshold_pace_s_km as number))}${metric(
          "Predicció marató",
          formatDuration(fit.pred_marathon_s as number),
        )}${metric("Temps suau (≤" + P.easyCeiling + " ppm)", ez.share != null ? Math.round(ez.share * 100) : null, "%", `${ez.sessions} sortides, 2 setmanes · objectiu ≥ 80 %`, ezTone)}</div>`
      : empty("Encara no hi ha mètriques d'EvoLab."),
    fit ? `COROS EvoLab · ${dm(fit.day)}` : "",
  )}
  ${section(
    "Training status",
    `<div class="grid">${metric("Km aquesta setmana", w.run_km, "km")}${metric("Desnivell", w.elev_gain_m, "m D+")}${metric("Temps total", w.hours, "h")}${metric(
      "Sessions",
      `${w.run_sessions} + ${w.strength_sessions}`,
      "",
      "carrera + força",
    )}</div>${weeklyCharts(weeks)}`,
    "Últimes 12 setmanes · setmana actual en groc",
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
      return `<a class="row" href="#activitat/${a.id}"><span class="rd">${dm(a.local_date)}</span><span class="rn">${esc(a.name ?? a.sport_name)}<small>${esc(a.sport_name)}</small></span><span class="num">${
        a.distance_m ? (a.distance_m / 1000).toFixed(1) + " km" : a.strength_sets ? a.strength_sets + " sèries" : ""
      }</span><span class="num">${formatDuration(a.duration_s)}</span><span class="num">${a.elev_gain_m != null ? "+" + a.elev_gain_m : ""}</span><span class="num ${hot ? "warn" : ""}">${a.avg_hr ?? "—"}</span></a>`;
    })
    .join("");
  return `<div class="tabs">${tabs}</div>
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
  const start = C.phases[0].start;
  const acts = D.activities.filter((a) => a.local_date >= start);
  const nW = Math.max(1, Math.round((Date.parse(mondayOf(today)) - Date.parse(mondayOf(start))) / (7 * 86_400_000)) + 1);
  const weeks = start <= today ? weeklySummary(acts, Math.min(nW, 60), today) : [];
  const tot = weeks.reduce((t, w) => ({ km: t.km + w.run_km, d: t.d + w.elev_gain_m, h: t.h + w.hours }), { km: 0, d: 0, h: 0 });
  const phase = C.phases.find((p) => p.start <= today && p.end >= today);
  const span = Date.parse(C.date) - Date.parse(start);
  const pct = Math.min(100, Math.max(0, ((Date.parse(today) - Date.parse(start)) / span) * 100));
  const values: Record<string, number> = {
    longestOnFootH: acts.filter(isOnFoot).reduce((m, a) => Math.max(m, a.duration_s ?? 0), 0) / 3600,
    longestRunKm: acts.filter(isRun).reduce((m, a) => Math.max(m, a.distance_m ?? 0), 0) / 1000,
    maxWeekDplus: weeks.reduce((m, w) => Math.max(m, w.elev_gain_m), 0),
    maxWeekHours: weeks.reduce((m, w) => Math.max(m, w.hours), 0),
  };
  const ready = C.readiness
    .map((r) => {
      const v = values[r.key] ?? 0;
      return `<li><div class="rl"><span><small>${esc(r.dim)}</small>${esc(r.label)}</span><span class="num">${v.toFixed(r.unit === "m" ? 0 : 1)} / ${r.target} ${r.unit}</span></div><div class="pb"><i style="width:${Math.min(100, (v / r.target) * 100)}%"></i></div></li>`;
    })
    .join("");
  return `<p class="eb">${esc(C.label)}</p><h1 class="h1">${esc(C.name)}</h1>
  <div class="grid">${metric("Compte enrere", daysUntil(C.date, today), "dies", C.date + (C.confirmed ? "" : " · data per confirmar"), C.confirmed ? "" : "warn")}${metric(
    "Distància / desnivell",
    `${C.distanceKm} km`,
    "",
    `${C.elevationGainM} m D+ · ${C.location}`,
  )}${metric("Fase actual", phase ? C.phases.indexOf(phase) + 1 : "—", "", phase?.name ?? (start > today ? `Comença el ${dm(start)}` : ""))}${metric("Pla", "Document", "", "Avaluació i pla fins al Montsec")}</div>
  <p class="note"><a href="${esc(C.planUrl)}" target="_blank" rel="noopener">Obre el pla complet →</a></p>
  ${section(
    "Road to Ultra Pirineu",
    `<div class="pb big"><i style="width:${pct}%"></i></div><ol class="phases">${C.phases
      .map(
        (p, i) =>
          `<li class="${p === phase ? "on" : ""}"><p class="pd">${i + 1}. ${dm(p.start)} – ${dm(p.end)}</p><p class="pn">${esc(p.name)}</p><p class="pg">${esc(p.goals.join(" · "))}</p></li>`,
      )
      .join("")}</ol>`,
  )}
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
      : `<div class="grid g3">${metric("Km de carrera", tot.km.toFixed(0), "km")}${metric("Desnivell", tot.d.toFixed(0), "m")}${metric("Hores", tot.h.toFixed(1), "h")}</div>${weeklyCharts(weeks)}`,
    `Des del ${dm(start)}`,
  )}
  ${section("Ultra readiness", `<ul class="ready">${ready}</ul><p class="note">Criteris mesurats durant la preparació. No és una probabilitat d'acabar. Pendents de registre: tolerància digestiva (70-80 g/h), sortida nocturna, material obligatori i reconeixement del recorregut.</p>`, "Des de l'inici de la preparació")}`;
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
  ["salut", "Salut", viewHealth],
  ["activitats", "Activitats", viewActivities],
  ["repte", "Repte", viewChallenge],
  ["dades", "Dades", viewData],
];

function render() {
  const hash = location.hash.slice(1) || "avui";
  const [route, arg] = hash.split("/");
  const html = route === "activitat" ? viewActivity(arg) : (ROUTES.find((r) => r[0] === route) ?? ROUTES[0])[2]();
  const active = route === "activitat" ? "activitats" : route;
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
