/**
 * COROS → encrypted store → private page. Used by the daily GitHub Action.
 * The store is saved even if some steps fail, so rotated tokens are never lost.
 */
import { collect } from "../src/collect";
import { corosClient } from "../src/session";
import { existsSync, readFileSync } from "node:fs";
import { normaliseFood } from "../src/food";
import { INBOX_DIR, newKeyPair, openBox, readPub, writePub } from "../src/inbox";
import { loadStore, saveStore } from "../src/store";
import { buildPage } from "./build";

const store = await loadStore();

// Inbox key: created once; the public half is committed for senders.
if (!store.inbox || readPub()?.kid !== store.inbox.kid) {
  if (!store.inbox) {
    const kp = await newKeyPair();
    store.inbox = { kid: kp.kid, private_jwk: kp.privateJwk };
    writePub(kp.kid, kp.publicJwk);
    console.log("Clau de la bústia creada:", kp.kid);
  } else {
    const { kty, n, e, alg } = store.inbox.private_jwk;
    writePub(store.inbox.kid, { kty, n, e, alg, ext: true, key_ops: ["encrypt"] });
    console.log("Clau pública de la bústia restaurada.");
  }
}

// Food log from the Claude Sheet.
const foodPath = INBOX_DIR + "food.enc";
if (store.inbox && existsSync(foodPath)) {
  try {
    const box = JSON.parse(readFileSync(foodPath, "utf8"));
    if (box.kid === store.inbox.kid) {
      const food = normaliseFood(JSON.parse(await openBox(store.inbox.private_jwk, box)));
      if (!store.food || food.exported_at >= store.food.exported_at) store.food = food;
      console.log(`Alimentació: ${food.meals.length} àpats (${food.exported_at})`);
    }
  } catch (e) {
    console.error("No s'ha pogut llegir la bústia d'alimentació:", e instanceof Error ? e.message : e);
  }
}
const client = corosClient(store);
let status = "error";
try {
  const r = await collect(client, store, {
    trigger: process.env.STRIVE_TRIGGER ?? "manual",
    since: process.env.STRIVE_SINCE || undefined,
    detailLimit: 150,
    log: (m) => console.log(m),
  });
  status = r.status;
  console.log(`Sincronització: ${r.status}`, r.counts);
} finally {
  await saveStore(store);
}
console.log("Pàgina:", await buildPage(store));
if (status === "error") process.exit(1);
