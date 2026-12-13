/**
 * COROS → encrypted store → private page. Used by the daily GitHub Action.
 * The store is saved even if some steps fail, so rotated tokens are never lost.
 */
import { collect } from "../src/collect";
import { corosClient } from "../src/session";
import { loadStore, saveStore } from "../src/store";
import { buildPage } from "./build";

const store = await loadStore();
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
