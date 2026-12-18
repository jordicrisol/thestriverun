/**
 * Parsers for the text payloads returned by the COROS MCP tools.
 *
 * COROS formats its answers for humans, so each parser is defensive: a field
 * that is missing or reads "No data" becomes null. Nothing is invented.
 */

// ── primitives ────────────────────────────────────────────────────────────

/** "1:38:14" → 5894, "5:16" → 316 (h:m:s or m:s) */
export function clockToSeconds(v: string | undefined | null): number | null {
  if (!v) return null;
  const parts = v.trim().split(":").map(Number);
  if (parts.some((n) => Number.isNaN(n))) return null;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

/** "7h 29min" | "48 min" | "1h" | "0 min" → minutes */
export function hmToMinutes(v: string | undefined | null): number | null {
  if (!v) return null;
  const h = /(\d+)\s*h/.exec(v);
  const m = /(\d+)\s*min/.exec(v);
  if (!h && !m) return null;
  return (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : 0);
}

/** "13.72 km" → 13720, "505 m" → 505 */
export function distanceToMeters(v: string | undefined | null): number | null {
  if (!v) return null;
  const km = /([\d.,]+)\s*km/i.exec(v);
  if (km) return Math.round(Number(km[1].replace(",", "")) * 1000);
  const m = /([\d.,]+)\s*m\b/i.exec(v);
  if (m) return Math.round(Number(m[1].replace(",", "")));
  return null;
}

const num = (v: string | undefined | null): number | null => {
  if (v == null) return null;
  const n = Number(String(v).replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
};

function field(text: string, label: string): string | undefined {
  const re = new RegExp(`${label.replace(/[()]/g, "\\$&")}:\\s*([^|\\n]+)`);
  const v = re.exec(text)?.[1]?.trim();
  if (!v || /^no data$/i.test(v)) return undefined;
  return v;
}

const ymd = (s: string) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;

// ── activities ────────────────────────────────────────────────────────────

export interface ParsedActivity {
  source_id: string;
  sport_type: number | null;
  sport_name: string;
  name: string | null;
  local_date: string;
  start_time: string;
  end_time: string | null;
  duration_s: number | null;
  distance_m: number | null;
  avg_pace_s_km: number | null;
  avg_speed_kmh: number | null;
  avg_hr: number | null;
  calories_kcal: number | null;
  strength_sets: number | null;
  start_lat: number | null;
  start_lng: number | null;
  raw_summary: string;
}

/** querySportRecords */
export function parseSportRecords(text: string): ParsedActivity[] {
  const blocks = text.split(/\n(?=\d+\. )/).filter((b) => /^\d+\. /.test(b));
  const out: ParsedActivity[] = [];
  for (const raw of blocks) {
    const head = /^\d+\.\s+(.+?)\s+—\s+(\d{4}-\d{2}-\d{2})/.exec(raw);
    const label = /LabelId:\s*(\d+)/.exec(raw)?.[1];
    const start = /startTimestamp=(\d+)/.exec(raw)?.[1];
    if (!head || !label || !start) continue;
    const end = /endTimestamp=(\d+)/.exec(raw)?.[1];
    const coords = /Start Coordinates:\s*(-?[\d.]+),\s*(-?[\d.]+)/.exec(raw);
    out.push({
      source_id: label,
      sport_type: num(/SportType:\s*(\d+)/.exec(raw)?.[1]),
      sport_name: head[1].trim(),
      name: field(raw, "Location") ?? null,
      local_date: head[2],
      start_time: new Date(Number(start) * 1000).toISOString(),
      end_time: end ? new Date(Number(end) * 1000).toISOString() : null,
      duration_s: clockToSeconds(field(raw, "Duration")),
      distance_m: distanceToMeters(field(raw, "Distance")),
      avg_pace_s_km: clockToSeconds(field(raw, "Average Pace")?.replace(/\s*\/km/, "")),
      avg_speed_kmh: num(/Average Speed:\s*([\d.]+)/.exec(raw)?.[1]),
      avg_hr: num(/Avg HR:\s*(\d+)/.exec(raw)?.[1]),
      calories_kcal: num(/Calories:\s*([\d,]+)/.exec(raw)?.[1]),
      strength_sets: num(/Sets:\s*(\d+)/.exec(raw)?.[1]),
      start_lat: coords ? Number(coords[1]) : null,
      start_lng: coords ? Number(coords[2]) : null,
      raw_summary: raw.trim(),
    });
  }
  return out;
}

export interface ParsedActivityDetail {
  moving_time_s: number | null;
  avg_cadence_spm: number | null;
  avg_stride_m: number | null;
  avg_power_w: number | null;
  avg_hr: number | null;
  max_hr: number | null;
  elev_gain_m: number | null;
  elev_loss_m: number | null;
  training_load: number | null;
  aerobic_te: number | null;
  anaerobic_te: number | null;
  training_focus: string | null;
  perceived_effort: string | null;
  calories_kcal: number | null;
}

/** getActivityDetail */
export function parseActivityDetail(text: string): ParsedActivityDetail {
  const elev = /Elevation Gain \/ Loss:\s*(\d+)\s*m\s*\/\s*(\d+)\s*m/.exec(text);
  return {
    moving_time_s: clockToSeconds(field(text, "Workout Time")),
    avg_cadence_spm: num(/Average Cadence:\s*(\d+)/.exec(text)?.[1]),
    avg_stride_m: num(/Average Stride Length:\s*([\d.]+)/.exec(text)?.[1]),
    avg_power_w: num(/Average Power:\s*(\d+)/.exec(text)?.[1]),
    avg_hr: num(/Average Heart Rate:\s*(\d+)/.exec(text)?.[1]),
    max_hr: num(/Max(?:imum)? Heart Rate:\s*(\d+)/.exec(text)?.[1]),
    elev_gain_m: elev ? Number(elev[1]) : null,
    elev_loss_m: elev ? Number(elev[2]) : null,
    training_load: num(/Training Load:\s*(\d+)/.exec(text)?.[1]),
    aerobic_te: num(/Aerobic TE:\s*([\d.]+)/.exec(text)?.[1]),
    anaerobic_te: num(/Anaerobic TE:\s*([\d.]+)/.exec(text)?.[1]),
    training_focus: field(text, "Training Focus") ?? null,
    perceived_effort: field(text, "Perceived Effort") ?? null,
    calories_kcal: num(/Calories:\s*([\d,]+)/.exec(text)?.[1]),
  };
}

export interface ParsedLap {
  index: number;
  distance_m: number;
  time_s: number;
  pace_s_km: number | null;
  avg_hr: number | null;
  max_hr: number | null;
  avg_power_w: number | null;
  avg_cadence_spm: number | null;
  elev_gain_m: number | null;
  elev_loss_m: number | null;
  adjusted_pace_s_km: number | null;
}

/** queryActivityLapData (JSON). COROS distances are in centimetres. */
export function parseLaps(payload: any): { lap_distance_m: number | null; laps: ParsedLap[] } {
  const group = payload?.lapGroups?.[0];
  if (!group?.laps) return { lap_distance_m: null, laps: [] };
  const laps: ParsedLap[] = group.laps.map((l: any) => ({
    index: l.lapIndex,
    distance_m: Math.round((l.distance ?? 0) / 100),
    time_s: Math.round(l.time ?? 0),
    pace_s_km: l.avgPace ? Math.round(l.avgPace) : null,
    avg_hr: l.avgHr || null,
    max_hr: l.maxHr || null,
    avg_power_w: l.avgPower || null,
    avg_cadence_spm: l.avgCadence || null,
    elev_gain_m: l.elevGain ?? null,
    elev_loss_m: l.totalDescent ?? null,
    adjusted_pace_s_km: l.adjustedPace || null,
  }));
  return { lap_distance_m: group.lapDistance ? Math.round(group.lapDistance / 100) : null, laps };
}

// ── daily physiology ──────────────────────────────────────────────────────

export type DailyPatch = { day: string } & Partial<{
  resting_hr: number;
  hrv_avg_ms: number;
  hrv_baseline_ms: number;
  hrv_range_low: number;
  hrv_range_high: number;
  hrv_status: string;
  steps: number;
  active_kcal: number;
  exercise_min: number;
  stress_avg: number;
  sleep_score: number;
  sleep_total_min: number;
  sleep_deep_min: number;
  sleep_light_min: number;
  sleep_rem_min: number;
  sleep_awake_min: number;
  sleep_hr_avg: number;
  sleep_hr_min: number;
  sleep_start: string;
  sleep_end: string;
  naps_min: number;
  load_short: number;
  load_long: number;
  load_ratio: number;
  load_comment: string;
}>;

function compact<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v != null)) as T;
}

/** queryRestingHeartRate */
export function parseRestingHr(text: string): DailyPatch[] {
  return [...text.matchAll(/(\d{4}-\d{2}-\d{2}):\s*(\d+)\s*bpm/g)].map((m) => ({
    day: m[1],
    resting_hr: Number(m[2]),
  }));
}

/** querySleepHrv — only the daily assessment, not the 10-minute series */
export function parseSleepHrv(text: string): DailyPatch[] {
  const section = text.split(/Sleep HRV Time Series/)[0];
  const out: DailyPatch[] = [];
  const re = /(\d{4}-\d{2}-\d{2}):\s*\n([\s\S]*?)(?=\n\d{4}-\d{2}-\d{2}:|\n*$)/g;
  for (const m of section.matchAll(re)) {
    const b = m[2];
    const avg = /HRV Avg:\s*(\d+)\s*ms(?:\s*—\s*([^\n]+))?/.exec(b);
    const range = /Normal Range:\s*(\d+)\s*-\s*(\d+)/.exec(b);
    out.push(
      compact({
        day: m[1],
        hrv_avg_ms: avg ? Number(avg[1]) : undefined,
        hrv_status: avg?.[2]?.trim(),
        hrv_range_low: range ? Number(range[1]) : undefined,
        hrv_range_high: range ? Number(range[2]) : undefined,
        hrv_baseline_ms: num(/Baseline:\s*(\d+)/.exec(b)?.[1]) ?? undefined,
      }),
    );
  }
  return out.filter((d) => d.hrv_avg_ms != null);
}

/** queryDailyHealthData */
export function parseDailyHealth(text: string): DailyPatch[] {
  const out: DailyPatch[] = [];
  for (const m of text.matchAll(/---\s*(\d{8})\s*---\n([\s\S]*?)(?=\n---\s*\d{8}|$)/g)) {
    const b = m[2];
    const hr = /Sleep HR:\s*Avg\s*(\d+)\s*bpm\s*\|\s*Min\s*(\d+)/.exec(b);
    out.push(
      compact({
        day: ymd(m[1]),
        steps: num(/Steps:\s*([\d,]+)/.exec(b)?.[1]) ?? undefined,
        active_kcal: num(/Calories:\s*([\d,]+)/.exec(b)?.[1]) ?? undefined,
        exercise_min: hmToMinutes(field(b, "Exercise")) ?? undefined,
        stress_avg: num(/Stress:\s*Avg\s*(\d+)/.exec(b)?.[1] ?? /Average Stress:\s*(\d+)/.exec(b)?.[1]) ?? undefined,
        resting_hr: num(/Test RHR:\s*(\d+)/.exec(b)?.[1]) ?? undefined,
        sleep_total_min: hmToMinutes(/Total:\s*([^|\n]+)/.exec(b)?.[1]) ?? undefined,
        sleep_deep_min: hmToMinutes(/Deep:\s*([^|\n]+)/.exec(b)?.[1]) ?? undefined,
        sleep_light_min: hmToMinutes(/Light:\s*([^|\n]+)/.exec(b)?.[1]) ?? undefined,
        sleep_rem_min: hmToMinutes(/REM:\s*([^|\n]+)/.exec(b)?.[1]) ?? undefined,
        sleep_awake_min: hmToMinutes(/Awake:\s*([^|\n]+)/.exec(b)?.[1]) ?? undefined,
        sleep_hr_avg: hr ? Number(hr[1]) : undefined,
        sleep_hr_min: hr ? Number(hr[2]) : undefined,
      }),
    );
  }
  return out;
}

/** querySleepOverview */
export function parseSleepOverview(text: string): DailyPatch[] {
  const out: DailyPatch[] = [];
  for (const m of text.matchAll(/\n(\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=\n\d{4}-\d{2}-\d{2}\n|$)/g)) {
    const b = m[2];
    const win = /Main Sleep Window:\s*(\d{4}-\d{2}-\d{2} \d{2}:\d{2})\s*-\s*(\d{4}-\d{2}-\d{2} \d{2}:\d{2})/.exec(b);
    const main = /Main Sleep(?: \(asleep\))?:\s*([^\n]+)/.exec(b)?.[1];
    out.push(
      compact({
        day: m[1],
        sleep_score: num(/Sleep Score:\s*(\d+)/.exec(b)?.[1]) ?? undefined,
        sleep_total_min: hmToMinutes(main) ?? undefined,
        sleep_awake_min: hmToMinutes(field(b, "Awake Time")) ?? undefined,
        naps_min: hmToMinutes(field(b, "Naps Total")) ?? undefined,
        sleep_start: win ? `${win[1]}:00` : undefined,
        sleep_end: win ? `${win[2]}:00` : undefined,
      }),
    );
  }
  return out;
}

/** queryTrainingLoadAssessment */
export function parseTrainingLoad(text: string): DailyPatch[] {
  const out: DailyPatch[] = [];
  for (const m of text.matchAll(/\n(\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=\n\d{4}-\d{2}-\d{2}\n|$)/g)) {
    const b = m[2];
    out.push(
      compact({
        day: m[1],
        load_comment: field(b, "Comment"),
        load_short: num(/Short-Term Load:\s*(\d+)/.exec(b)?.[1]) ?? undefined,
        load_long: num(/Long-Term Load:\s*(\d+)/.exec(b)?.[1]) ?? undefined,
        load_ratio: num(/Load Ratio:\s*([\d.]+)/.exec(b)?.[1]) ?? undefined,
      }),
    );
  }
  return out;
}

/** queryStressLevel */
export function parseStress(text: string): DailyPatch[] {
  return [...text.matchAll(/(\d{4}-\d{2}-\d{2}):\s*\nAverage Stress:\s*(\d+)/g)].map((m) => ({
    day: m[1],
    stress_avg: Number(m[2]),
  }));
}

// ── fitness ───────────────────────────────────────────────────────────────

export interface ParsedFitness {
  vo2max: number | null;
  running_level: number | null;
  threshold_pace_s_km: number | null;
  pred_5k_s: number | null;
  pred_10k_s: number | null;
  pred_half_s: number | null;
  pred_marathon_s: number | null;
}

/** queryFitnessAssessmentOverview */
export function parseFitness(text: string): ParsedFitness {
  return {
    vo2max: num(/VO2max:\s*([\d.]+)/.exec(text)?.[1]),
    running_level: num(/Running Level:\s*(\d+)/.exec(text)?.[1]),
    threshold_pace_s_km: clockToSeconds(/Threshold Pace:\s*([\d:]+)/.exec(text)?.[1]),
    pred_5k_s: clockToSeconds(/5 km Prediction:\s*([\d:]+)/.exec(text)?.[1]),
    pred_10k_s: clockToSeconds(/10 km Prediction:\s*([\d:]+)/.exec(text)?.[1]),
    pred_half_s: clockToSeconds(/Half Marathon Prediction:\s*([\d:]+)/.exec(text)?.[1]),
    pred_marathon_s: clockToSeconds(/\nMarathon Prediction:\s*([\d:]+)/.exec(text)?.[1]),
  };
}

/** queryRecoveryStatus */
export function parseRecovery(text: string): { recovery_pct: number | null; recovery_level: string | null } {
  return {
    recovery_pct: num(/Recovery:\s*(\d+)%/.exec(text)?.[1]),
    recovery_level: field(text, "Level") ?? null,
  };
}

// ── calendar ──────────────────────────────────────────────────────────────

export interface ParsedScheduled {
  day: string;
  external_ref: string;
  title: string;
  distance_km: number | null;
  duration_min: number | null;
}

/** queryTrainingSchedule (standalone workouts on the COROS calendar) */
export function parseSchedule(text: string): ParsedScheduled[] {
  const out: ParsedScheduled[] = [];
  for (const m of text.matchAll(/\n(\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=\n\d{4}-\d{2}-\d{2}\n|$)/g)) {
    const lines = m[2].split("\n").map((l) => l.trim()).filter(Boolean);
    const id = /idInPlan:\s*(\d+)/.exec(m[2])?.[1];
    if (!lines.length || !id) continue;
    const secs = clockToSeconds(/Estimated Time:\s*([\d:]+)/.exec(m[2])?.[1]);
    out.push({
      day: m[1],
      external_ref: `${m[1]}#${id}`,
      title: lines[0],
      distance_km: num(/Distance:\s*([\d.]+)\s*km/.exec(m[2])?.[1]),
      duration_min: secs != null ? Math.round(secs / 60) : null,
    });
  }
  return out;
}

/** Merge several patch lists into one patch per day (later lists win). */
export function mergeDaily(...lists: DailyPatch[][]): DailyPatch[] {
  const map = new Map<string, DailyPatch>();
  for (const list of lists) {
    for (const p of list) map.set(p.day, { ...(map.get(p.day) ?? { day: p.day }), ...p });
  }
  return [...map.values()].sort((a, b) => a.day.localeCompare(b.day));
}
