/**
 * Builds the private page.
 *  - Default: jordicrisol/index.html, fully encrypted (Infera-style lock page).
 *  - DEV=1:   _strive/dist/index.html, unencrypted, for local preview only.
 */
import { build } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { seal } from "../src/crypto";
import { PROFILE } from "../src/profile";
import { loadStore, password, type Store } from "../src/store";
import { toView } from "../src/view/model";
import { CSS } from "../src/view/styles";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = join(ROOT, "..");

const safeJson = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");

async function bundle() {
  const r = await build({ entryPoints: [join(ROOT, "src/view/app.ts")], bundle: true, minify: true, format: "iife", target: "es2020", write: false });
  return r.outputFiles[0].text;
}

const HEAD = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#0e0e0e"><title>The Strive · ${PROFILE.name}</title>`;

export function appHtml(store: Store, js: string) {
  return `<!doctype html><html lang="ca"><head>${HEAD}<style>${CSS}</style></head><body><script>window.STRIVE=${safeJson(toView(store))}</script><script>${js}</script></body></html>`;
}

/** Lock page: the whole app is inside `ct`; it is decrypted in the browser. */
export function lockHtml(sealed: Awaited<ReturnType<typeof seal>>) {
  return `<!doctype html><html lang="ca"><head>${HEAD}<style>
*{box-sizing:border-box;margin:0;padding:0}body{background:#0e0e0e;color:#f0f0f0;font:15px Arial,sans-serif;min-height:100dvh;display:grid;place-items:center;padding:24px}
form{width:min(360px,100%);display:flex;flex-direction:column;gap:14px}.b{font-weight:900;font-size:34px;letter-spacing:-.02em;line-height:.9}.b small{display:block;font-size:12px;letter-spacing:.3em;color:#8a8a8a}.b i{color:#E8FF00;font-style:normal}
p{color:#8a8a8a;font-size:13px}input{background:#111;border:1px solid #2a2a2a;border-radius:8px;color:#f0f0f0;padding:12px 14px;font:inherit}input:focus{outline:2px solid #E8FF00;border-color:transparent}
button{background:#E8FF00;color:#0e0e0e;border:0;border-radius:8px;padding:12px;font:700 15px Arial,sans-serif;cursor:pointer}button:disabled{opacity:.5}#e{color:#ff6b5b;min-height:18px}label{font-size:13px;color:#8a8a8a;display:flex;gap:8px;align-items:center}
</style></head><body><form id="f" autocomplete="on"><div class="b"><small>THE</small>STRIVE<i>.</i></div><p>Espai privat de ${PROFILE.name}.</p>
<input type="text" name="username" value="${PROFILE.slug}" autocomplete="username" hidden><input id="p" type="password" autocomplete="current-password" placeholder="Contrasenya" required autofocus>
<label><input id="r" type="checkbox"> Recorda'm en aquest dispositiu</label><button id="b">Entra</button><p id="e"></p></form>
<script>
const S=${JSON.stringify(sealed)};const K="strive-pw-${PROFILE.slug}";
const u=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function op(pw){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:u(S.salt),iterations:S.it,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["decrypt"]);
return new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:u(S.iv)},key,u(S.ct)));}
function show(html){document.open();document.write(html);document.close();}
async function go(pw,remember){const b=document.getElementById("b");b.disabled=true;b.textContent="Obrint…";
try{const h=await op(pw);try{remember?localStorage.setItem(K,pw):null}catch(e){}show(h);}
catch(e){try{localStorage.removeItem(K)}catch(_){}document.getElementById("e").textContent="Contrasenya incorrecta.";b.disabled=false;b.textContent="Entra";}}
document.getElementById("f").addEventListener("submit",e=>{e.preventDefault();go(document.getElementById("p").value,document.getElementById("r").checked);});
try{const s=localStorage.getItem(K);if(s)go(s,true);}catch(e){}
</script></body></html>`;
}

export async function buildPage(store: Store) {
  const html = appHtml(store, await bundle());
  if (process.env.DEV === "1") {
    const out = join(ROOT, "dist/index.html");
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, html);
    return out;
  }
  const out = join(REPO, PROFILE.slug, "index.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, lockHtml(await seal(html, password())));
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = await buildPage(await loadStore());
  console.log("Pàgina generada:", out);
}
