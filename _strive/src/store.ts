/**
 * The Strive data hub, as one encrypted JSON file in the repository
 * (_strive/store.enc). Only the GitHub Action and the athlete, with the
 * password, can read it. Every record keeps its source.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { CorosTokenSet } from "./coros/client";
import type { DailyPatch, ParsedActivity, ParsedActivityDetail, ParsedLap, ParsedScheduled } from "./coros/parsers";
import { open, seal, type Sealed } from "./crypto";
import type { FoodLog } from "./food";

export type StoredActivity = ParsedActivity &
  Partial<ParsedActivityDetail> & {
    source: "coros";
    max_hr?: number | null;
    detail_fetched_at?: string | null;
  };

export interface SyncLog {
  started_at: string;
  finished_at: string;
  trigger: string;
  status: "ok" | "partial" | "error";
  counts: Record<string, number>;
  errors: { step: string; message: string }[];
}

export interface Store {
  version: 1;
  coros: { tokens: CorosTokenSet | null; connected_at: string | null; last_sync_at: string | null };
  activities: Record<string, StoredActivity>; // key: COROS labelId
  laps: Record<string, { lap_distance_m: number | null; laps: ParsedLap[] }>;
  daily: Record<string, DailyPatch>; // key: wake-up day
  fitness: Record<string, Record<string, number | string | null>>; // key: day
  planned: ParsedScheduled[];
  syncs: SyncLog[];
  inbox: { kid: string; private_jwk: JsonWebKey } | null;
  food: FoodLog | null;
}

export const STORE_PATH = new URL("../store.enc", import.meta.url).pathname;

export function emptyStore(): Store {
  return {
    version: 1,
    coros: { tokens: null, connected_at: null, last_sync_at: null },
    activities: {},
    laps: {},
    daily: {},
    fitness: {},
    planned: [],
    syncs: [],
    inbox: null,
    food: null,
  };
}

export function password(): string {
  const pw = process.env.STRIVE_PASSWORD;
  if (!pw) throw new Error("Falta STRIVE_PASSWORD (secret del repositori)");
  return pw;
}

export async function loadStore(path = STORE_PATH): Promise<Store> {
  if (!existsSync(path)) return emptyStore();
  const sealed = JSON.parse(readFileSync(path, "utf8")) as Sealed;
  try {
    return { ...emptyStore(), ...JSON.parse(await open(sealed, password())) };
  } catch {
    throw new Error("No es pot desxifrar store.enc: la contrasenya no coincideix");
  }
}

export async function saveStore(store: Store, path = STORE_PATH) {
  store.syncs = store.syncs.slice(-60);
  writeFileSync(path, JSON.stringify(await seal(JSON.stringify(store), password())));
}
