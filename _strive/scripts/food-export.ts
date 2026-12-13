/**
 * Encrypts a food-log JSON for the Action and writes _strive/inbox/food.enc.
 * Usage: npx tsx scripts/food-export.ts /path/to/food.json
 * Needs no password: it uses the public key in _strive/inbox.pub.json.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { normaliseFood } from "../src/food";
import { INBOX_DIR, readPub, sealFor } from "../src/inbox";

const file = process.argv[2];
if (!file) throw new Error("Ús: npx tsx scripts/food-export.ts food.json");
const pub = readPub();
if (!pub) throw new Error("Encara no hi ha _strive/inbox.pub.json: cal que la Action s'executi un cop.");
const log = normaliseFood(JSON.parse(readFileSync(file, "utf8")));
mkdirSync(INBOX_DIR, { recursive: true });
writeFileSync(INBOX_DIR + "food.enc", JSON.stringify(await sealFor(pub.jwk, pub.kid, JSON.stringify(log))));
console.log(`food.enc: ${log.meals.length} àpats, ${log.days.length} dies (clau ${pub.kid})`);
