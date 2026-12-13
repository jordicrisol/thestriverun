/** Food log exported from the Claude Sheet «Registre d'alimentació setmanal». */
export interface FoodMeal {
  day: string;
  meal: string;
  what: string;
  qty: string | null;
  prot: number | null;
  hc: number | null;
  kcal: number | null;
  time: string | null;
  training: string | null;
  notes: string | null;
}
export interface FoodDay {
  day: string;
  type: string | null; // Descans | Suau | Moderat | Llarg
  prot: number | null;
  hc: number | null;
  kcal: number | null;
  status: string | null; // Verd | Taronja | Vermell | En curs
}
export interface FoodLog {
  exported_at: string;
  weight_kg: number | null;
  targets: Record<string, { prot: number; hc: number; when?: string }>;
  days: FoodDay[];
  meals: FoodMeal[];
}

const num = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : v == null || v === "" ? null : isFinite(Number(v)) ? Number(v) : null);
const str = (v: unknown) => (v == null || v === "" ? null : String(v));
const isDay = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Validates and normalises an export, dropping anything malformed. */
export function normaliseFood(raw: any): FoodLog {
  const targets: FoodLog["targets"] = {};
  for (const [k, t] of Object.entries(raw?.targets ?? {})) {
    const p = num((t as any)?.prot), h = num((t as any)?.hc);
    if (p != null && h != null) targets[String(k)] = { prot: p, hc: h, when: str((t as any)?.when) ?? undefined };
  }
  return {
    exported_at: str(raw?.exported_at) ?? new Date().toISOString(),
    weight_kg: num(raw?.weight_kg),
    targets,
    days: (Array.isArray(raw?.days) ? raw.days : [])
      .filter((d: any) => isDay(d?.day))
      .map((d: any) => ({ day: d.day, type: str(d.type), prot: num(d.prot), hc: num(d.hc), kcal: num(d.kcal), status: str(d.status) })),
    meals: (Array.isArray(raw?.meals) ? raw.meals : [])
      .filter((m: any) => isDay(m?.day) && str(m?.what))
      .map((m: any) => ({
        day: m.day,
        meal: str(m.meal) ?? "Altres",
        what: String(m.what),
        qty: str(m.qty),
        prot: num(m.prot),
        hc: num(m.hc),
        kcal: num(m.kcal),
        time: str(m.time),
        training: str(m.training),
        notes: str(m.notes),
      })),
  };
}

/** Resting energy (Mifflin-St Jeor), kcal/day. An estimate, not a measurement. */
export function bmrMifflin(weightKg: number, heightCm: number, age: number, sex: "M" | "F") {
  return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "M" ? 5 : -161));
}
