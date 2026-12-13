import { describe, expect, it } from "vitest";
import { easyShare, mondayOf, ruleInsights, weeklySummary, type ActivityRow, type DailyRow } from "./metrics";

const act = (p: Partial<ActivityRow>): ActivityRow => ({
  id: Math.random().toString(),
  sport_type: 100,
  sport_name: "Outdoor Run",
  name: null,
  local_date: "2026-01-05",
  start_time: "2026-01-05T08:00:00Z",
  duration_s: 3600,
  moving_time_s: null,
  distance_m: 10000,
  elev_gain_m: 100,
  elev_loss_m: 100,
  avg_hr: 140,
  max_hr: null,
  avg_pace_s_km: 360,
  training_load: 80,
  training_focus: null,
  strength_sets: null,
  ...p,
});

const day = (p: Partial<DailyRow>): DailyRow => ({
  day: "2026-01-05",
  resting_hr: null,
  hrv_avg_ms: null,
  hrv_baseline_ms: null,
  hrv_range_low: null,
  hrv_range_high: null,
  hrv_status: null,
  sleep_total_min: null,
  sleep_score: null,
  sleep_start: null,
  stress_avg: null,
  steps: null,
  load_short: null,
  load_long: null,
  load_ratio: null,
  load_comment: null,
  ...p,
});

describe("weeks", () => {
  it("monday", () => {
    expect(mondayOf("2026-01-11")).toBe("2026-01-05"); // Sunday
    expect(mondayOf("2026-01-05")).toBe("2026-01-05");
  });
  it("weekly totals split by sport", () => {
    const w = weeklySummary(
      [
        act({ local_date: "2026-01-06", distance_m: 12000 }),
        act({ local_date: "2026-01-10", sport_name: "Trail Run", distance_m: 20000, elev_gain_m: 900 }),
        act({ local_date: "2026-01-07", sport_name: "Strength", distance_m: null, elev_gain_m: null }),
      ],
      2,
      "2026-01-11",
    );
    expect(w).toHaveLength(2);
    expect(w[1]).toMatchObject({ week: "2026-01-05", run_km: 32, elev_gain_m: 1000, run_sessions: 2, strength_sessions: 1, long_run_km: 20, hours: 3 });
  });
});

describe("intensity", () => {
  it("easy share by session", () => {
    const r = easyShare([act({ avg_hr: 140 }), act({ avg_hr: 160 })], 145, "2026-01-01");
    expect(r.share).toBe(0.5);
  });
});

describe("rules", () => {
  it("flags two HRV nights below range with evidence", () => {
    const i = ruleInsights(
      [
        day({ day: "2026-01-05", hrv_avg_ms: 49, hrv_range_low: 53, hrv_range_high: 65 }),
        day({ day: "2026-01-04", hrv_avg_ms: 50, hrv_range_low: 53, hrv_range_high: 65 }),
      ],
      [],
      "2026-01-05",
      145,
    );
    expect(i[0].title).toMatch(/HRV/);
    expect(i[0].evidence).toContain("49 ms");
  });
  it("stays silent without data", () => {
    expect(ruleInsights([], [], "2026-01-05", 145)).toEqual([]);
  });
});
