export const CSS = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--lime:#E8FF00;--dark:#0e0e0e;--card:#111;--line:#222;--txt:#f0f0f0;--mut:#8a8a8a;--dim:#555;--good:#7bd88f;--warn:#E8FF00;--bad:#ff6b5b}
html{background:var(--dark)}body{background:var(--dark);color:var(--txt);font:15px/1.45 Arial,Helvetica,sans-serif;min-height:100dvh}
a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.num{font-variant-numeric:tabular-nums}
.top{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 20px;background:rgba(14,14,14,.94);backdrop-filter:blur(6px);border-bottom:1px solid var(--line)}
.brand{font-weight:900;font-size:20px;letter-spacing:-.02em;line-height:.9;display:flex;flex-direction:column}.brand small{font-size:10px;letter-spacing:.3em;color:var(--mut);font-weight:700}.brand i{color:var(--lime);font-style:normal}
.meta{display:flex;gap:14px;font-size:12px;color:var(--mut);align-items:baseline;flex-wrap:wrap;justify-content:flex-end}.meta b{color:var(--txt)}@media(max-width:600px){.meta span:first-of-type{display:none}}
.side{display:none}.bottom{position:fixed;bottom:0;left:0;right:0;z-index:5;display:flex;justify-content:space-around;background:#0b0b0b;border-top:1px solid var(--line);padding:6px 0 calc(6px + env(safe-area-inset-bottom))}
.bottom a,.side a{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);padding:8px 10px;border-radius:6px}.bottom a.on,.side a.on{color:var(--dark);background:var(--lime);font-weight:700}
main{max-width:1060px;margin:0 auto;padding:20px 16px 96px}
@media(min-width:900px){.side{display:flex;flex-direction:column;gap:4px;position:fixed;top:76px;left:20px;width:150px}.bottom{display:none}main{padding:28px 32px 60px 200px;max-width:1240px}}
section{margin-top:28px}.sh{display:flex;justify-content:space-between;align-items:baseline;gap:12px;border-bottom:1px solid var(--line);padding-bottom:8px;margin-bottom:14px;flex-wrap:wrap}
h2{font-size:12px;letter-spacing:.18em;text-transform:uppercase;font-weight:700}.sh span{font-size:11px;color:var(--dim)}
.h1{font-size:28px;font-weight:900;letter-spacing:-.02em;margin:4px 0 16px}.eb{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--lime)}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}@media(min-width:700px){.grid{grid-template-columns:repeat(4,1fr)}.grid.g3{grid-template-columns:repeat(3,1fr)}}
.m{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px}.ml{font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em}
.mv{font-size:24px;font-weight:700;margin-top:6px;line-height:1.1}.mv small{font-size:12px;color:var(--mut);margin-left:4px;font-weight:400}.ms{font-size:12px;color:var(--mut);margin-top:6px}
.good{color:var(--good)!important}.warn{color:var(--warn)!important}.bad{color:var(--bad)!important}.lime{color:var(--lime)}
.card{display:flex;justify-content:space-between;align-items:center;gap:16px;background:var(--lime);color:var(--dark);border-radius:12px;padding:18px 20px}.card .eb{color:var(--dark);opacity:.7}
.ct{font-size:22px;font-weight:900;letter-spacing:-.02em;margin-top:4px}.cd{text-align:right}.cd b{font-size:40px;font-weight:900;display:block;line-height:1}.cd span{font-size:11px;letter-spacing:.2em;text-transform:uppercase}
.plan{list-style:none;display:flex;flex-direction:column;gap:6px}.plan li{display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:baseline;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:10px 12px}
.plan small{display:block;color:var(--mut);font-size:12px;margin-top:2px}.pd{color:var(--lime);font-size:12px;font-weight:700}.pm{color:var(--mut);font-size:12px;text-align:right}
.ins{list-style:none;display:grid;gap:10px}@media(min-width:700px){.ins{grid-template-columns:1fr 1fr}}.ins li{background:var(--card);border:1px solid var(--line);border-left:3px solid var(--lime);border-radius:8px;padding:12px 14px;font-size:14px}
.lvl{font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:var(--mut)}.it{font-weight:700;margin:4px 0}.ev{font-size:12px;color:var(--dim);margin-top:6px}
.g2{display:grid;gap:18px;margin-top:16px}@media(min-width:900px){.g2{grid-template-columns:1fr 1fr}}.cap{font-size:12px;color:var(--mut);margin-bottom:6px}
.chart{width:100%;max-width:760px;height:auto;display:block}.chart .tl{fill:var(--lime)}.grid line,.chart .grid{stroke:#1e1e1e}.chart .ax{fill:#666;font-size:10px}.chart .bar{fill:#3a3a3a}.chart .bar.hi{fill:var(--lime)}.chart .bar.bad{fill:var(--bad)}
.chart .ref{stroke:var(--lime);stroke-dasharray:4 4;opacity:.7}.chart .ln{fill:none;stroke:var(--lime);stroke-width:2}.chart .band{fill:#fff;opacity:.06}.chart .dot{fill:var(--lime)}
.empty{color:var(--dim);font-size:14px;padding:14px;border:1px dashed var(--line);border-radius:8px}.note{font-size:12px;color:var(--mut);margin-top:10px}.note a{color:var(--lime)}
.alert{margin-top:12px;padding:12px 14px;border-radius:8px;background:#1a1808;border:1px solid #3d3a10;font-size:13px}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px}.tabs button{font-size:12px;padding:6px 12px;border:1px solid var(--line);border-radius:999px;color:var(--mut)}.tabs button.on{background:var(--lime);color:var(--dark);border-color:var(--lime);font-weight:700}
.rows{margin-top:14px;display:flex;flex-direction:column}.row{display:grid;grid-template-columns:44px 1fr 64px 64px 54px 40px;gap:8px;align-items:center;padding:10px 4px;border-bottom:1px solid #191919;font-size:13px}
.row:hover{background:#141414}.row.hd{color:var(--dim);font-size:11px;text-transform:uppercase;letter-spacing:.06em}.row .num{text-align:right}.rd{color:var(--mut);font-size:12px}
.rn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rn small{display:block;color:var(--dim);font-size:11px}
@media(max-width:520px){.row{grid-template-columns:40px 1fr 58px 56px}.row>:nth-child(5),.row>:nth-child(6){display:none}}
.back{font-size:12px;color:var(--mut);display:inline-block;margin-bottom:12px}
.tw{overflow-x:auto;margin-top:14px}table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}th,td{text-align:right;padding:6px 8px;border-bottom:1px solid #1b1b1b}th{color:var(--dim);font-weight:400;font-size:11px;text-transform:uppercase}
.pb{height:6px;background:#1d1d1d;border-radius:999px;overflow:hidden}.pb i{display:block;height:100%;background:var(--lime)}.pb.big{height:10px;margin-bottom:14px}
.phases{list-style:none;display:grid;gap:8px}@media(min-width:700px){.phases{grid-template-columns:repeat(3,1fr)}}.phases li{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:12px}
.phases li.on{border-color:var(--lime)}.pn{font-weight:700;margin:4px 0}.pg{font-size:12px;color:var(--mut)}
.ready{list-style:none;display:grid;gap:12px}.rl{display:flex;justify-content:space-between;gap:12px;font-size:14px;margin-bottom:6px}.rl small{display:block;color:var(--dim);font-size:10px;letter-spacing:.15em;text-transform:uppercase}
.btn{background:var(--lime);color:var(--dark);font-weight:700;padding:10px 16px;border-radius:8px}

.hero{display:grid;gap:18px;background:radial-gradient(120% 140% at 0% 0%,#232700 0%,#121212 55%);border:1px solid #2a2d10;border-radius:16px;padding:22px}
@media(min-width:900px){.hero{grid-template-columns:1.4fr 1fr;align-items:center;padding:28px}}
.ht{font-size:clamp(26px,5vw,40px);font-weight:900;letter-spacing:-.03em;line-height:1;margin:8px 0 6px}.hs{color:var(--mut);font-size:13px}
.hn{display:flex;gap:22px;margin:20px 0 14px;flex-wrap:wrap}.hn b{display:block;font-size:clamp(30px,6vw,46px);font-weight:900;line-height:1;color:var(--lime)}.hn b small{font-size:.5em}.hn span{font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em}
.hrt{width:100%;text-align:center;color:var(--mut)}.hr{display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap}.rings{width:190px;height:190px;flex:none}
.rlg{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:12px;min-width:170px}.rlg li{display:grid;grid-template-columns:10px 1fr;column-gap:8px}.rlg b{width:10px;height:10px;border-radius:50%;margin-top:3px}.rlg em{grid-column:2;color:var(--mut);font-style:normal}
.grow{animation:grow 1.2s ease-out both}@keyframes grow{from{stroke-dasharray:0 2000}}
.plan li.today{border-color:var(--lime);background:#16180a}
.bgrid{display:grid;gap:10px;grid-template-columns:1fr}@media(min-width:600px){.bgrid{grid-template-columns:1fr 1fr}}@media(min-width:1100px){.bgrid{grid-template-columns:repeat(4,1fr)}}
.bc{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px}.bcv{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:6px 0 8px}.spark{width:100%;height:48px;display:block}
.zwrap{display:grid;gap:18px;align-items:center}@media(min-width:700px){.zwrap{grid-template-columns:150px 1fr}}.zbig{text-align:center}.ring{display:block;margin:0 auto}
.rv{fill:var(--txt);font:900 26px Arial}.rv.sm{font-size:18px}.rl2{fill:var(--mut);font:11px Arial;letter-spacing:.1em;text-transform:uppercase}
.zbar{display:flex;height:22px;border-radius:6px;overflow:hidden;background:#1a1a1a}.zbar i{display:block;height:100%}
.zleg{list-style:none;display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px;font-size:12px;color:var(--mut)}.zleg li{display:flex;align-items:center;gap:6px}.zleg b{width:10px;height:10px;border-radius:2px;display:inline-block}.zleg span{color:var(--txt);margin-left:4px}
.hmw{overflow-x:auto;padding-bottom:4px}.heat{display:block;height:auto}.heat .ax{fill:#666;font-size:9px}
.legend{display:flex;gap:4px;align-items:center;font-size:11px;color:var(--mut);margin-top:8px;flex-wrap:wrap}.legend i{width:11px;height:11px;border-radius:2px;display:inline-block}.legend span{margin:0 6px}
.tl{width:100%;height:auto;display:block;margin-bottom:14px}.tl .ax{fill:#777;font-size:12px}.tln{fill:#0e0e0e;font:900 13px Arial}.tlm{fill:var(--txt);font:700 11px Arial;letter-spacing:.08em}.tl .lime{fill:var(--lime)}
.phases li.done{opacity:.55}
.rgrid{display:grid;gap:10px}@media(min-width:700px){.rgrid{grid-template-columns:1fr 1fr}}.rc{display:flex;gap:14px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}.rc .ring{margin:0;flex:none}.big2{font-size:20px;font-weight:700}.big2 small{color:var(--mut);font-size:12px;font-weight:400}
.kd{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--k);margin-right:8px;vertical-align:middle}.row{border-left:3px solid transparent}.row:hover{border-left-color:var(--k)}
`;
