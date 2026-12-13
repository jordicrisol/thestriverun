import type { ParsedLap, ParsedScheduled } from "../coros/parsers";
import type { ActivityRow, DailyRow } from "../metrics";
import type { FoodLog } from "../food";
import { CHALLENGE, PROFILE } from "../profile";
import type { Store, SyncLog } from "../store";

export type ViewActivity = ActivityRow & {
  avg_power_w: number | null;
  avg_cadence_spm: number | null;
  aerobic_te: number | null;
  anaerobic_te: number | null;
  has_laps: boolean;
};

export interface ViewData {
  generated_at: string;
  profile: typeof PROFILE;
  challenge: typeof CHALLENGE;
  coros: { connected_at: string | null; last_sync_at: string | null };
  syncs: SyncLog[];
  activities: ViewActivity[];
  daily: DailyRow[];
  fitness: ({ day: string } & Record<string, number | string | null>)[];
  planned: ParsedScheduled[];
  laps: Record<string, ParsedLap[]>;
  food: FoodLog | null;
}

const n = (v: unknown) => (typeof v === "number" ? v : null);
const s = (v: unknown) => (typeof v === "string" ? v : null);

/** What the page needs, and nothing more (no GPS, no raw payloads, no tokens). */
export function toView(store: Store): ViewData {
  const acts = Object.values(store.activities).sort((a, b) => b.start_time.localeCompare(a.start_time));
  const lapIds = acts.filter((a) => store.laps[a.source_id]).slice(0, 120).map((a) => a.source_id);
  return {
    generated_at: new Date().toISOString(),
    profile: PROFILE,
    challenge: CHALLENGE,
    coros: { connected_at: store.coros.connected_at, last_sync_at: store.coros.last_sync_at },
    syncs: store.syncs.slice(-10).reverse(),
    activities: acts.map((a) => ({
      id: a.source_id,
      sport_type: a.sport_type,
      sport_name: a.sport_name,
      name: a.name,
      local_date: a.local_date,
      start_time: a.start_time,
      duration_s: a.duration_s,
      moving_time_s: n(a.moving_time_s),
      distance_m: a.distance_m,
      elev_gain_m: n(a.elev_gain_m),
      elev_loss_m: n(a.elev_loss_m),
      avg_hr: a.avg_hr,
      max_hr: n(a.max_hr),
      avg_pace_s_km: a.avg_pace_s_km,
      training_load: n(a.training_load),
      training_focus: s(a.training_focus),
      strength_sets: a.strength_sets,
      avg_power_w: n(a.avg_power_w),
      avg_cadence_spm: n(a.avg_cadence_spm),
      aerobic_te: n(a.aerobic_te),
      anaerobic_te: n(a.anaerobic_te),
      has_laps: lapIds.includes(a.source_id),
    })),
    daily: Object.values(store.daily)
      .sort((a, b) => a.day.localeCompare(b.day))
      .map((d) => ({
        day: d.day,
        resting_hr: d.resting_hr ?? null,
        hrv_avg_ms: d.hrv_avg_ms ?? null,
        hrv_baseline_ms: d.hrv_baseline_ms ?? null,
        hrv_range_low: d.hrv_range_low ?? null,
        hrv_range_high: d.hrv_range_high ?? null,
        hrv_status: d.hrv_status ?? null,
        sleep_total_min: d.sleep_total_min ?? null,
        sleep_score: d.sleep_score ?? null,
        sleep_start: d.sleep_start ?? null,
        stress_avg: d.stress_avg ?? null,
        steps: d.steps ?? null,
        active_kcal: d.active_kcal ?? null,
        load_short: d.load_short ?? null,
        load_long: d.load_long ?? null,
        load_ratio: d.load_ratio ?? null,
        load_comment: d.load_comment ?? null,
      })),
    fitness: Object.entries(store.fitness)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, f]) => ({ day, ...f })),
    planned: store.planned,
    laps: Object.fromEntries(lapIds.map((id) => [id, store.laps[id].laps])),
    food: store.food ?? null,
  };
}
