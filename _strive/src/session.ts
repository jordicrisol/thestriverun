import { CorosClient } from "./coros/client";
import type { Store } from "./store";

/** Client bound to the store: refreshed tokens are written back to it. */
export function corosClient(store: Store): CorosClient {
  const t = store.coros.tokens;
  if (!t) throw new Error("COROS no està connectat. Executa el workflow «Strive · Connectar COROS».");
  return new CorosClient(t, async (next) => {
    store.coros.tokens = next;
  });
}
