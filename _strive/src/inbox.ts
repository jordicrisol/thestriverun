/**
 * Inbox: data that arrives from outside GitHub (the food log kept in a
 * Claude Sheet). The sender encrypts with the public key committed in the
 * repo; only the Action, which keeps the private key inside the encrypted
 * store, can read it. RSA-OAEP-256 wraps a random AES-256-GCM key.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";

export const PUB_PATH = new URL("../inbox.pub.json", import.meta.url).pathname;
export const INBOX_DIR = new URL("../inbox/", import.meta.url).pathname;

const b64 = (u: ArrayBuffer | Uint8Array) => Buffer.from(u instanceof Uint8Array ? u : new Uint8Array(u)).toString("base64");
const unb64 = (s: string): Uint8Array<ArrayBuffer> => new Uint8Array(Buffer.from(s, "base64"));
const RSA = { name: "RSA-OAEP", hash: "SHA-256" } as const;

export interface InboxBox {
  v: 1;
  kid: string;
  key: string;
  iv: string;
  ct: string;
}

export async function newKeyPair(): Promise<{ publicJwk: JsonWebKey; privateJwk: JsonWebKey; kid: string }> {
  const kp = await crypto.subtle.generateKey({ ...RSA, modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]) }, true, ["encrypt", "decrypt"]);
  const publicJwk = await crypto.subtle.exportKey("jwk", kp.publicKey);
  const privateJwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
  const kid = Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(publicJwk.n!))).toString("hex").slice(0, 16);
  return { publicJwk, privateJwk, kid };
}

export async function sealFor(publicJwk: JsonWebKey, kid: string, text: string): Promise<InboxBox> {
  const pub = await crypto.subtle.importKey("jwk", publicJwk, RSA, false, ["encrypt"]);
  const aes = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, aes, new TextEncoder().encode(text));
  const raw = await crypto.subtle.exportKey("raw", aes);
  const key = await crypto.subtle.encrypt(RSA, pub, raw);
  return { v: 1, kid, key: b64(key), iv: b64(iv), ct: b64(ct) };
}

export async function openBox(privateJwk: JsonWebKey, box: InboxBox): Promise<string> {
  const priv = await crypto.subtle.importKey("jwk", privateJwk, RSA, false, ["decrypt"]);
  const raw = await crypto.subtle.decrypt(RSA, priv, unb64(box.key));
  const aes = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(box.iv) }, aes, unb64(box.ct)));
}

export function readPub(): { kid: string; jwk: JsonWebKey } | null {
  return existsSync(PUB_PATH) ? JSON.parse(readFileSync(PUB_PATH, "utf8")) : null;
}

export function writePub(kid: string, jwk: JsonWebKey) {
  writeFileSync(PUB_PATH, JSON.stringify({ kid, jwk, note: "Clau pública de The Strive: xifra dades per a la Action. No és secreta." }, null, 2) + "\n");
}
