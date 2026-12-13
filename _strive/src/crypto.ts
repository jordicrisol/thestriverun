/**
 * Same scheme as thinkoclock.eu/infera: AES-256-GCM with a key derived from
 * the password (PBKDF2-SHA256, 600,000 iterations). Works in Node and browsers.
 */
export const ITERATIONS = 600_000;

export interface Sealed {
  v: 1;
  salt: string;
  iv: string;
  it: number;
  ct: string;
}

const b64 = (u: Uint8Array) => Buffer.from(u).toString("base64");
const unb64 = (s: string): Uint8Array<ArrayBuffer> => new Uint8Array(Buffer.from(s, "base64"));

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, it: number, usage: KeyUsage) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: it, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, [usage]);
}

export async function seal(text: string, password: string): Promise<Sealed> {
  if (!password || password.length < 12) throw new Error("La contrasenya ha de tenir com a mínim 12 caràcters");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(password, salt, ITERATIONS, "encrypt");
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text)));
  return { v: 1, salt: b64(salt), iv: b64(iv), it: ITERATIONS, ct: b64(ct) };
}

export async function open(s: Sealed, password: string): Promise<string> {
  const key = await derive(password, unb64(s.salt), s.it, "decrypt");
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(s.iv) }, key, unb64(s.ct));
  return new TextDecoder().decode(pt);
}
