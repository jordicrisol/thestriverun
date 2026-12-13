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
`;
