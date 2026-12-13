import { describe, expect, it } from "vitest";
import { open, seal } from "./crypto";

describe("crypto", () => {
  it("round-trips and rejects a wrong password", async () => {
    const s = await seal("hola món", "contrasenya-de-prova");
    expect(s.it).toBe(600000);
    expect(await open(s, "contrasenya-de-prova")).toBe("hola món");
    await expect(open(s, "una-altra-contrasenya")).rejects.toThrow();
  });
  it("refuses short passwords", async () => {
    await expect(seal("x", "curta")).rejects.toThrow();
  });
});
