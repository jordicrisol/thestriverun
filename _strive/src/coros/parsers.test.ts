// Format samples mirror the layout returned by the COROS MCP tools.
// Values are synthetic: no personal data is stored in this public repository.
import { describe, expect, it } from "vitest";
import {
  clockToSeconds,
  distanceToMeters,
  hmToMinutes,
  mergeDaily,
  parseActivityDetail,
  parseDailyHealth,
  parseFitness,
  parseLaps,
  parseRecovery,
  parseRestingHr,
  parseSchedule,
  parseSleepHrv,
  parseSleepOverview,
  parseSportRecords,
  parseStress,
  parseTrainingLoad,
} from "./parsers";

const RECORDS = `Sport Records — 2026-01-01 to 2026-01-03 (3 records)
========================

1. Trail Run — 2026-01-03
   Location: Example Hills Run
   Start Coordinates: 41.000000, 2.000000
   Time Window: startTimestamp=1767430800 | endTimestamp=1767436800
   Duration: 1:40:00 | Distance: 14.00 km
   Average Pace: 7:09 /km | Avg HR: 140 bpm | Calories: 800 kcal
   LabelId: 100000000000000001 | SportType: 102

2. Strength — 2026-01-02
   Location: Strength
   Time Window: startTimestamp=1767344400 | endTimestamp=1767348000
   Duration: 1:00:00 | Sets: 30
 | Avg HR: 100 bpm | Calories: 300 kcal
   LabelId: 100000000000000002 | SportType: 402

3. Walk — 2026-01-01
   Location: Example Walk
   Time Window: startTimestamp=1767258000 | endTimestamp=1767258316
   Duration: 5:16 | Distance: 505 m
   Average Pace: 10:25 /km | Avg HR: 110 bpm | Calories: 23 kcal
   LabelId: 100000000000000003 | SportType: 900`;

describe("primitives", () => {
  it("parses clocks", () => {
    expect(clockToSeconds("1:38:14")).toBe(5894);
    expect(clockToSeconds("5:16")).toBe(316);
    expect(clockToSeconds(undefined)).toBeNull();
  });
  it("parses h/min durations", () => {
    expect(hmToMinutes("7h 29min")).toBe(449);
    expect(hmToMinutes("48 min")).toBe(48);
    expect(hmToMinutes("No data")).toBeNull();
  });
  it("parses distances", () => {
    expect(distanceToMeters("13.72 km")).toBe(13720);
    expect(distanceToMeters("505 m")).toBe(505);
  });
});

describe("sport records", () => {
  const acts = parseSportRecords(RECORDS);
  it("finds every record", () => expect(acts).toHaveLength(3));
  it("parses a run", () => {
    expect(acts[0]).toMatchObject({
      source_id: "100000000000000001",
      sport_type: 102,
      sport_name: "Trail Run",
      name: "Example Hills Run",
      local_date: "2026-01-03",
      duration_s: 6000,
      distance_m: 14000,
      avg_pace_s_km: 429,
      avg_hr: 140,
      calories_kcal: 800,
      start_lat: 41,
    });
  });
  it("parses strength without distance", () => {
    expect(acts[1]).toMatchObject({ distance_m: null, strength_sets: 30, avg_hr: 100, start_lat: null });
  });
  it("parses metre distances", () => expect(acts[2].distance_m).toBe(505));
});

describe("activity detail", () => {
  const d = parseActivityDetail(`🏃 Trail Run Activity Details
========================================

Workout Time: 1:38:14
Distance: 13.72 km
Average Heart Rate: 150 bpm
Average Cadence: 160 spm
Average Stride Length: 0.86 m
Average Power: 160 W
Elevation Gain / Loss: 400 m / 410 m
Calories: 800 kcal
Training Load: 150
Aerobic TE: 3.0
Anaerobic TE: 1.0
Training Focus: Base
Perceived Effort: Easy`);
  it("extracts the key fields", () =>
    expect(d).toMatchObject({
      moving_time_s: 5894,
      avg_cadence_spm: 160,
      avg_power_w: 160,
      elev_gain_m: 400,
      elev_loss_m: 410,
      training_load: 150,
      aerobic_te: 3,
      training_focus: "Base",
    }));
});

describe("laps", () => {
  it("converts centimetres and keeps HR", () => {
    const r = parseLaps({
      lapGroups: [{ lapDistance: 100000, laps: [{ lapIndex: 1, distance: 100000, time: 351.4, avgPace: 351.4, avgHr: 124, maxHr: 142, avgPower: 200, avgCadence: 170, elevGain: 23, totalDescent: 0, adjustedPace: 333 }] }],
    });
    expect(r.lap_distance_m).toBe(1000);
    expect(r.laps[0]).toMatchObject({ distance_m: 1000, time_s: 351, avg_hr: 124, elev_gain_m: 23 });
  });
});

describe("daily physiology", () => {
  it("resting HR", () =>
    expect(parseRestingHr("Resting Heart Rate — Last 2 days\n====\n\n2026-01-02: 50 bpm\n2026-01-01: 52 bpm")).toEqual([
      { day: "2026-01-02", resting_hr: 50 },
      { day: "2026-01-01", resting_hr: 52 },
    ]));

  it("HRV assessment, ignoring the time series", () => {
    const r = parseSleepHrv(`Sleep HRV — 2026-01-01 to 2026-01-02
========================

HRV Assessment — Last 2 days
========================

2026-01-02:
  HRV Avg: 51 ms — Below normal
  Normal Range: 53 - 65 ms
  Baseline: 59 ms
2026-01-01:
  HRV Avg: 64 ms — Normal
  Normal Range: 54 - 66 ms
  Baseline: 60 ms

Sleep HRV Time Series — Last 2 days
========================

2026-01-01:
  timestamp=1, timezone=4, hrv=36 ms, status=4, confidence=100000`);
    expect(r).toEqual([
      { day: "2026-01-02", hrv_avg_ms: 51, hrv_status: "Below normal", hrv_range_low: 53, hrv_range_high: 65, hrv_baseline_ms: 59 },
      { day: "2026-01-01", hrv_avg_ms: 64, hrv_status: "Normal", hrv_range_low: 54, hrv_range_high: 66, hrv_baseline_ms: 60 },
    ]);
  });

  it("daily health", () => {
    const r = parseDailyHealth(`Daily Health Data — Last 1 days | Resting HR: 47 bpm
Note: sleep entries are dated by their wake-up day.

--- 20260102 ---
Steps: 9,516 | Calories: 368 kcal | Exercise: 1h 19min
Stress: Avg 27
Sleep Summary:
  Total: 7h 29min | Deep: 48 min | Light: 4h 23min | REM: 2h 4min | Awake: 14 min
  Sleep HR: Avg 51 bpm | Min 47 bpm | Max 63 bpm`);
    expect(r[0]).toEqual({
      day: "2026-01-02",
      steps: 9516,
      active_kcal: 368,
      exercise_min: 79,
      stress_avg: 27,
      sleep_total_min: 449,
      sleep_deep_min: 48,
      sleep_light_min: 263,
      sleep_rem_min: 124,
      sleep_awake_min: 14,
      sleep_hr_avg: 51,
      sleep_hr_min: 47,
    });
  });

  it("sleep overview", () => {
    const r = parseSleepOverview(`Sleep Overview
========================
Note: each record below is dated by its wake-up day.

2026-01-02
Sleep Score: 87
Main Sleep (asleep): 7h 15min
Main Sleep Period (incl. awake): 7h 29min
Awake Time: 14 min
Main Sleep Window: 2026-01-01 23:54 - 2026-01-02 07:23
Naps Total: 0 min
`);
    expect(r[0]).toEqual({
      day: "2026-01-02",
      sleep_score: 87,
      sleep_total_min: 435,
      sleep_awake_min: 14,
      naps_min: 0,
      sleep_start: "2026-01-01 23:54:00",
      sleep_end: "2026-01-02 07:23:00",
    });
  });

  it("training load and stress", () => {
    expect(parseTrainingLoad("Training Load Assessment\n=====\n\n2026-01-02\nComment: Optimized\nShort-Term Load: 112\nLong-Term Load: 100\nLoad Ratio: 1.12\n")[0]).toEqual({
      day: "2026-01-02",
      load_comment: "Optimized",
      load_short: 112,
      load_long: 100,
      load_ratio: 1.12,
    });
    expect(parseStress("Stress Level\n====\n\n2026-01-02:\nAverage Stress: 32\nRelaxed: No data")).toEqual([{ day: "2026-01-02", stress_avg: 32 }]);
  });

  it("merges patches per day", () => {
    const m = mergeDaily([{ day: "2026-01-01", resting_hr: 50 }], [{ day: "2026-01-01", hrv_avg_ms: 60 }]);
    expect(m).toEqual([{ day: "2026-01-01", resting_hr: 50, hrv_avg_ms: 60 }]);
  });
});

describe("calendar", () => {
  it("reads scheduled workouts", () => {
    const r = parseSchedule(`Training Schedule
========================

2026-01-05
Easy run 10 km
Standalone workout (scheduled from the workout library)
idInPlan: 3
Distance: 10.00 km
Estimated Time: 1:07:26
Load: 90 TL
`);
    expect(r).toEqual([
      { day: "2026-01-05", external_ref: "2026-01-05#3", title: "Easy run 10 km", distance_km: 10, duration_min: 67 },
    ]);
  });
});

describe("fitness", () => {
  it("overview and recovery", () => {
    expect(parseFitness("VO2max: 53\nRunning Level: 80\nThreshold Pace: 4:43 /km\n5 km Prediction: 22:41\nHalf Marathon Prediction: 1:46:17\nMarathon Prediction: 3:46:36")).toMatchObject({
      vo2max: 53,
      running_level: 80,
      threshold_pace_s_km: 283,
      pred_5k_s: 1361,
      pred_half_s: 6377,
      pred_marathon_s: 13596,
    });
    expect(parseRecovery("Recovery: 85%\nLevel: Normal\nEstimated Full Recovery: 22h")).toEqual({ recovery_pct: 85, recovery_level: "Normal" });
  });
});
