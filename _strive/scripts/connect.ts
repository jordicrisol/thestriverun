/**
 * Connects COROS with its official OAuth login. Runs in GitHub Actions:
 * prints a COROS link in the log, waits until the athlete authorises it,
 * and keeps the tokens only inside the encrypted store.
 */
import { pollLogin, startLogin } from "../src/coros/client";
import { loadStore, saveStore } from "../src/store";

const store = await loadStore();
const login = await startLogin(process.env.COROS_ISSUER || undefined);

console.log("\n==============================================================");
console.log(" Obre aquest enllaç, entra al teu compte COROS i autoritza:");
console.log(`\n   ${login.login_url}\n`);
console.log(` Caduca: ${login.expires_at}. Aquesta finestra esperarà fins a 10 minuts.`);
console.log("==============================================================\n");

const deadline = Date.now() + 10 * 60_000;
while (Date.now() < deadline) {
  await new Promise((r) => setTimeout(r, 4000));
  const r = await pollLogin(login);
  if (r.status === "pending") continue;
  if (r.status === "failed") {
    console.error("No s'ha pogut connectar:", r.reason);
    process.exit(1);
  }
  store.coros.tokens = r.tokens;
  store.coros.connected_at = new Date().toISOString();
  await saveStore(store);
  console.log(`✓ COROS connectat (${r.tokens.issuer}).`);
  process.exit(0);
}
console.error("Temps esgotat. Torna a executar el workflow.");
process.exit(1);
