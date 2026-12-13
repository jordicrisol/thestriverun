import { describe, expect, it } from "vitest";
import { newKeyPair, openBox, sealFor } from "./inbox";
import { normaliseFood } from "./food";

describe("inbox", () => {
  it("round-trips with the key pair and fails with another", async () => {
    const a = await newKeyPair();
    const b = await newKeyPair();
    const box = await sealFor(a.publicJwk, a.kid, "dades de prova");
    expect(await openBox(a.privateJwk, box)).toBe("dades de prova");
    await expect(openBox(b.privateJwk, box)).rejects.toThrow();
  }, 30000);
  it("normalises food exports", () => {
    const f = normaliseFood({
      targets: { Moderat: { prot: 108, hc: 300 } },
      days: [{ day: "2026-01-02", type: "Moderat", prot: "50", hc: 100 }, { day: "x" }],
      meals: [{ day: "2026-01-02", meal: "Dinar", what: "Arròs", prot: 5, hc: "" }, { day: "2026-01-02", what: "" }],
    });
    expect(f.days).toHaveLength(1);
    expect(f.days[0].prot).toBe(50);
    expect(f.meals).toHaveLength(1);
    expect(f.meals[0].hc).toBeNull();
  });
});
