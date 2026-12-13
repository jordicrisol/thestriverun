/**
 * Derived metrics (The Strive calculations). Pure functions, no I/O.
 * Each metric documents its method so the UI can show it.
 */

export interface ActivityRow {
  id: string;
  sport_type: number | null;
  sport_name: string | null;
  name: string | null;
  local_date: string;
  start_time: string;
  duration_s: number | null;
  moving_time_s: number | null;
  distance_m: number | null;
  elev_gain_m: number | null;
  elev_loss_m: number | null;
  avg_hr: number | null;
  max_hr: number | null;
  avg_pace_s_km: number | null;
  training_load: number | null;
  training_focus: string | null;
  strength_sets: number | null;
}

export interface DailyRow {
  day: string;
  resting_hr: number | null;
  hrv_avg_ms: number | null;
  hrv_baseline_ms: number | null;
  hrv_range_low: number | null;
  hrv_range_high: number | null;
  hrv_status: string | null;
  sleep_total_min: number | null;
  sleep_score: number | null;
  sleep_start: string | null;
  stress_avg: number | null;
  steps: number | null;
  active_kcal?: number | null;
  load_short: number | null;
  load_long: number | null;
  load_ratio: number | null;
  load_comment: string | null;
}

export const isRun = (a: Pick<ActivityRow, "sport_name">) => /run/i.test(a.sport_name ?? "");
export const isTrail = (a: Pick<ActivityRow, "sport_name">) => /trail/i.test(a.sport_name ?? "");
export const isStrength = (a: Pick<ActivityRow, "sport_name">) => /strength|força/i.test(a.sport_name ?? "");
export const isOnFoot = (a: Pick<ActivityRow, "sport_name">) => /run|hike|walk|trek/i.test(a.sport_name ?? "");

export function mondayOf(day: string): string {
  const d = new Date(`${day}T12:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dow);
  return d.toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export interface WeekSummary {
  week: string; // Monday
  run_km: number;
  elev_gain_m: number;
  hours: number;
  run_sessions: number;
  strength_sessions: number;
  long_run_km: number;
  load: number;
}

/** Weekly totals. Distance = running only; D+ = on-foot activities with detail. */
export function weeklySummary(acts: ActivityRow[], weeks: number, today: string): WeekSummary[] {
  const first = addDays(mondayOf(today), -7 * (weeks - 1));
  const map = new Map<string, WeekSummary>();
  for (let i = 0; i < weeks; i++) {
    const w = addDays(first, 7 * i);
    map.set(w, { week: w, run_km: 0, elev_gain_m: 0, hours: 0, run_sessions: 0, strength_sessions: 0, long_run_km: 0, load: 0 });
  }
  for (const a of acts) {
    const w = map.get(mondayOf(a.local_date));
    if (!w) continue;
    w.hours += (a.duration_s ?? 0) / 3600;
    w.load += a.training_load ?? 0;
    if (isRun(a)) {
      const km = (a.distance_m ?? 0) / 1000;
      w.run_km += km;
      w.run_sessions += 1;
      w.long_run_km = Math.max(w.long_run_km, km);
    }
    if (isOnFoot(a)) w.elev_gain_m += a.elev_gain_m ?? 0;
    if (isStrength(a)) w.strength_sessions += 1;
  }
  return [...map.values()].map((w) => ({
    ...w,
    run_km: Math.round(w.run_km * 10) / 10,
    hours: Math.round(w.hours * 10) / 10,
    long_run_km: Math.round(w.long_run_km * 10) / 10,
  }));
}

/** Mean of a field over the last `n` days ending at `today` (inclusive). */
export function windowMean(rows: DailyRow[], field: keyof DailyRow, n: number, today: string): number | null {
  const from = addDays(today, -(n - 1));
  const vals = rows
    .filter((r) => r.day >= from && r.day <= today)
    .map((r) => r[field])
    .filter((v): v is number => typeof v === "number");
  if (vals.length < Math.min(3, n)) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

/**
 * Share of running time in sessions whose average HR is at or below the
 * easy ceiling. Approximation per session (not second-by-second zones).
 */
export function easyShare(acts: ActivityRow[], ceiling: number, from: string): { share: number | null; sessions: number } {
  const runs = acts.filter((a) => isRun(a) && a.local_date >= from && a.avg_hr && a.duration_s);
  const total = runs.reduce((s, a) => s + (a.duration_s ?? 0), 0);
  if (!total) return { share: null, sessions: 0 };
  const easy = runs.filter((a) => (a.avg_hr ?? 999) <= ceiling).reduce((s, a) => s + (a.duration_s ?? 0), 0);
  return { share: easy / total, sessions: runs.length };
}

export type InsightLevel = "info" | "recommendation" | "caution" | "professional";

export interface Insight {
  level: InsightLevel;
  title: string;
  detail: string;
  evidence: string;
}

/**
 * Transparent rules over the athlete's own baselines. Not AI and not a
 * medical assessment: each insight states the data that triggered it.
 */
export function ruleInsights(daily: DailyRow[], acts: ActivityRow[], today: string, hrCeiling: number): Insight[] {
  const out: Insight[] = [];
  const sorted = [...daily].sort((a, b) => b.day.localeCompare(a.day));
  const lastHrv = sorted.filter((d) => d.hrv_avg_ms != null).slice(0, 3);
  const below = lastHrv.filter((d) => d.hrv_range_low != null && d.hrv_avg_ms! < d.hrv_range_low!);
  if (below.length >= 2) {
    out.push({
      level: "recommendation",
      title: "HRV per sota del teu rang",
      detail: "Prioritza sessions suaus i son fins que torni al rang habitual.",
      evidence: lastHrv.map((d) => `${d.day}: ${d.hrv_avg_ms} ms (rang ${d.hrv_range_low}-${d.hrv_range_high})`).join(" · "),
    });
  }

  const rhr7 = windowMean(daily, "resting_hr", 7, today);
  const rhr60 = windowMean(daily, "resting_hr", 60, addDays(today, -7));
  if (rhr7 != null && rhr60 != null && rhr7 - rhr60 >= 4) {
    out.push({
      level: "caution",
      title: "Freqüència en repòs elevada",
      detail: "La mitjana dels últims 7 dies està clarament per sobre de la teva base. Vigila fatiga, son o un inici de refredat.",
      evidence: `Mitjana 7 d: ${rhr7.toFixed(1)} ppm · base 60 d: ${rhr60.toFixed(1)} ppm`,
    });
  }

  const lastLoad = sorted.find((d) => d.load_ratio != null);
  if (lastLoad && lastLoad.load_ratio! > 1.3) {
    out.push({
      level: "caution",
      title: "Càrrega aguda alta",
      detail: "La càrrega recent supera clarament la crònica. Evita afegir volum i intensitat alhora.",
      evidence: `${lastLoad.day}: ràtio ${lastLoad.load_ratio} (curta ${lastLoad.load_short} / llarga ${lastLoad.load_long})`,
    });
  }

  const week = sorted.filter((d) => d.day > addDays(today, -7) && d.sleep_total_min != null);
  const short = week.filter((d) => d.sleep_total_min! < 390);
  if (short.length >= 3) {
    out.push({
      level: "recommendation",
      title: "Poc son aquesta setmana",
      detail: "Tres o més nits per sota de 6 h 30 min. El son és la principal eina de recuperació.",
      evidence: short.map((d) => `${d.day}: ${Math.floor(d.sleep_total_min! / 60)} h ${d.sleep_total_min! % 60} min`).join(" · "),
    });
  }

  const ez = easyShare(acts, hrCeiling, addDays(today, -13));
  if (ez.share != null && ez.sessions >= 3 && ez.share < 0.7) {
    out.push({
      level: "recommendation",
      title: "Massa intensitat als dies suaus",
      detail: `Només el ${Math.round(ez.share * 100)} % del temps de carrera de les 2 últimes setmanes és en sessions amb mitjana ≤ ${hrCeiling} ppm. L'objectiu és ≥ 80 %.`,
      evidence: `${ez.sessions} sortides analitzades (aproximació per sessió, no per zones)`,
    });
  }
  return out;
}

export function formatDuration(s: number | null | undefined): string {
  if (s == null) return "—";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
}

export function formatPace(s: number | null | undefined): string {
  if (!s) return "—";
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} /km`;
}

export function daysUntil(target: string, today: string): number {
  return Math.round((Date.parse(`${target}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86_400_000);
}

export function todayIn(tz: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date());
}
