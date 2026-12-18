/**
 * COROS → store. Idempotent: records are keyed by their COROS identifiers,
 * so re-running never duplicates. Values COROS does not return stay empty.
 */
import type { CorosClient } from "./coros/client";
import {
  mergeDaily,
  parseActivityDetail,
  parseDailyHealth,
  parseFitness,
  parseLaps,
  parseRecovery,
  parseSchedule,
  parseSleepHrv,
  parseSleepOverview,
  parseSportRecords,
  parseTrainingLoad,
  type DailyPatch,
} from "./coros/parsers";
import type { Store, SyncLog } from "./store";

export interface CollectOptions {
  since?: string;
  detailLimit?: number;
  budgetMs?: number;
  trigger?: string;
  log?: (m: string) => void;
}

const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const compact = (d: string) => d.replace(/-/g, "");

export async function collect(client: CorosClient, store: Store, o: CollectOptions = {}): Promise<SyncLog> {
  const started = new Date();
  const log = o.log ?? (() => {});
  const budget = o.budgetMs ?? 20 * 60_000;
  const today = iso(new Date());
  // COROS completes sleep/HRV after the fact: re-read 5 days before the last sync.
  const since =
    o.since ??
    (store.coros.last_sync_at ? iso(new Date(Date.parse(store.coros.last_sync_at) - 5 * DAY)) : iso(new Date(Date.now() - 540 * DAY)));
  const days = Math.max(1, Math.round((Date.parse(today) - Date.parse(since)) / DAY) + 1);
  const counts: Record<string, number> = {};
  const errors: SyncLog["errors"] = [];
  const timeLeft = () => Date.now() - started.getTime() < budget;

  /** COROS renames tools from time to time: try the current name first, then older ones. */
  async function callAny(names: string[], args: Record<string, unknown> = {}) {
    let last: unknown;
    for (const n of names) {
      try {
        return await client.callText(n, args);
      } catch (e) {
        last = e;
        if (!/Unknown tool|Tool not found|invalid_tool_name/i.test(String(e instanceof Error ? e.message : e))) throw e;
      }
    }
    throw last;
  }

  async function step(name: string, fn: () => Promise<void>) {
    if (!timeLeft()) return void errors.push({ step: name, message: "temps esgotat" });
    try {
      await fn();
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      errors.push({ step: name, message });
      log(`✗ ${name}: ${message}`);
    }
  }

  await step("activitats", async () => {
    const acts = parseSportRecords(
      await client.callText("querySportRecords", { startDate: compact(since), endDate: compact(today), limit: 2000 }),
    );
    for (const a of acts) store.activities[a.source_id] = { ...store.activities[a.source_id], ...a, source: "coros" };
    counts.activitats = acts.length;
    log(`activitats: ${acts.length}`);
  });

  await step("detall", async () => {
    const pending = Object.values(store.activities)
      .filter((a) => !a.detail_fetched_at)
      .sort((a, b) => b.start_time.localeCompare(a.start_time))
      .slice(0, o.detailLimit ?? 40);
    let n = 0;
    for (const a of pending) {
      if (!timeLeft()) break;
      const args = { labelId: a.source_id, sportType: a.sport_type ?? 100 };
      const detail = parseActivityDetail(await callAny(["queryActivitySummary", "getActivityDetail"], args));
      let maxHr: number | null = null;
      try {
        const laps = parseLaps(await client.callJson("queryActivityLapData", args));
        if (laps.laps.length) {
          store.laps[a.source_id] = laps;
          maxHr = laps.laps.reduce<number | null>((m, l) => (l.max_hr != null && (m == null || l.max_hr > m) ? l.max_hr : m), null);
        }
      } catch {
        /* sports without laps */
      }
      const clean = Object.fromEntries(Object.entries(detail).filter(([, v]) => v != null));
      store.activities[a.source_id] = { ...a, ...clean, max_hr: maxHr ?? a.max_hr ?? null, detail_fetched_at: new Date().toISOString() };
      n++;
    }
    counts.detalls = n;
    log(`detalls: ${n}/${pending.length}`);
  });

  const patches: DailyPatch[][] = [];
  const range = { startDate: compact(since), endDate: compact(today) };
  // Daily health (now also carries resting HR and average stress), in 30-day windows.
  await step("salut_diaria", async () => {
    let cursor = since;
    while (cursor <= today && timeLeft()) {
      const end = iso(new Date(Math.min(Date.parse(cursor) + 29 * DAY, Date.parse(today))));
      patches.push(parseDailyHealth(await client.callText("queryDailyHealthData", { startDate: compact(cursor), endDate: compact(end) })));
      cursor = iso(new Date(Date.parse(end) + DAY));
    }
  });
  await step("son", async () => void patches.push(parseSleepOverview(await client.callText("querySleepOverview", range))));
  await step("hrv", async () => {
    let cursor = since;
    while (cursor <= today && timeLeft()) {
      const end = iso(new Date(Math.min(Date.parse(cursor) + 29 * DAY, Date.parse(today))));
      patches.push(parseSleepHrv(await client.callText("querySleepHrv", { startDate: compact(cursor), endDate: compact(end) })));
      cursor = iso(new Date(Date.parse(end) + DAY));
    }
  });
  await step("carrega", async () =>
    void patches.push(parseTrainingLoad(await client.callText("queryEvoLab", { section: "trainingLoad", days: Math.min(days, 366) }))),
  );

  let nDaily = 0;
  for (const p of mergeDaily(...patches)) {
    if (p.day < since || p.day > today) continue;
    store.daily[p.day] = { ...store.daily[p.day], ...p };
    nDaily++;
  }
  counts.dies = nDaily;

  await step("forma", async () => {
    const f = parseFitness(await client.callText("queryEvoLab", {}));
    const r = parseRecovery(await client.callText("queryEvoLab", { section: "recovery" }));
    store.fitness[today] = Object.fromEntries(Object.entries({ ...f, ...r }).filter(([, v]) => v != null));
    counts.forma = 1;
  });

  await step("calendari", async () => {
    const from = iso(new Date(Date.now() - 7 * DAY));
    const to = iso(new Date(Date.now() + 21 * DAY));
    const rows = parseSchedule(await client.callText("queryTrainingSchedule", { startDate: compact(from), endDate: compact(to) }));
    store.planned = [...store.planned.filter((p) => p.day < from), ...rows];
    counts.calendari = rows.length;
  });

  const ok = errors.length === 0;
  const result: SyncLog = {
    started_at: started.toISOString(),
    finished_at: new Date().toISOString(),
    trigger: o.trigger ?? "manual",
    status: ok ? "ok" : Object.keys(counts).length ? "partial" : "error",
    counts,
    errors,
  };
  if (result.status !== "error") store.coros.last_sync_at = result.finished_at;
  store.syncs.push(result);
  return result;
}
