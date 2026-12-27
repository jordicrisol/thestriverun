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
@media(min-width:900px){.side{display:flex;flex-direction:column;gap:14px;position:fixed;top:72px;left:16px;width:160px;max-height:calc(100vh - 80px);overflow-y:auto}.sidenav{display:flex;flex-direction:column;gap:4px}.bottom{display:none}main{padding:28px 32px 60px 210px;max-width:1250px}}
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
.rgrid{display:grid;gap:10px}@media(min-width:700px){.rgrid{grid-template-columns:1fr 1fr}}.rc{display:flex;gap:14px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}.rc .ring{margin:0;flex:none}.rit{font-weight:700;margin:4px 0}.big2{font-size:20px;font-weight:700}.big2 small{color:var(--mut);font-size:12px;font-weight:400}
.kd{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--k);margin-right:8px;vertical-align:middle}.row{border-left:3px solid transparent}.row:hover{border-left-color:var(--k)}

.side a.rw{text-transform:none;letter-spacing:normal;padding:10px 10px 8px;color:var(--txt)}.rw{display:block;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 10px 8px;text-align:center}.rw:hover{border-color:var(--lime)}.rwt{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--lime);margin-bottom:6px}.rw .rings{width:130px;height:130px}
.rw ul{list-style:none;display:grid;gap:4px;margin-top:6px;text-align:left}.rw li{display:grid;grid-template-columns:8px 1fr auto;gap:6px;align-items:center;font-size:10.5px;color:var(--mut)}.rw li b{width:8px;height:8px;border-radius:50%}.rw em{font-style:normal;color:var(--txt)}
.more{display:inline-block;margin-top:12px;color:var(--lime);font-size:13px;font-weight:700}
.ph{font-size:12px;vertical-align:middle;color:#0e0e0e;padding:4px 10px;border-radius:999px;letter-spacing:.06em;text-transform:uppercase;margin-left:6px}
.focus{display:flex;flex-direction:column;gap:4px;background:linear-gradient(90deg,#1d2100,#121212);border:1px solid #2a2d10;border-radius:12px;padding:14px 16px;margin-bottom:14px}.focus span{font-size:11px;letter-spacing:.15em;text-transform:uppercase;color:var(--lime)}.focus b{font-size:18px}.focus em{font-style:normal;color:var(--mut);font-size:13px}
.pbg{display:grid;gap:12px}@media(min-width:700px){.pbg{grid-template-columns:1fr 1fr}}.pbx{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px 14px}.pbx .pb{height:10px}.pbx b{font-size:16px}
.week{display:grid;gap:8px;grid-template-columns:1fr}@media(min-width:1000px){.week{grid-template-columns:repeat(7,1fr)}}
.day{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;min-height:70px}.day.today{border-color:var(--lime);box-shadow:0 0 0 1px var(--lime) inset}.day.past{opacity:.7}
.dh{display:flex;gap:8px;align-items:baseline;font-size:12px;color:var(--mut)}.dh b{color:var(--txt);font-size:13px}.dh em{margin-left:auto;font-style:normal;color:var(--lime);font-weight:700;font-size:11px}
.rest{color:var(--dim);font-size:12px;font-style:italic}
.it{display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.3;padding:8px;border-radius:8px;background:#171717}.it small{display:block;color:var(--mut);font-size:11px;margin-top:2px}.it .ic{width:18px;text-align:center}
.it.run{border-left:3px solid var(--lime)}.it.ok{background:#14200f}.it.ok .ic{color:var(--good);font-weight:900}.it.miss{opacity:.5;text-decoration:line-through}
.it.gym{border-left:3px solid var(--g)}.gl{display:inline-grid;place-items:center;min-width:22px;height:22px;border-radius:6px;background:var(--g);color:#0e0e0e;font-weight:900;font-size:12px}.it.gym.ok .gl::after{content:" ✓"}
.gcards{display:grid;gap:10px}@media(min-width:900px){.gcards{grid-template-columns:repeat(3,1fr)}}
.gcard{display:flex;gap:14px;align-items:center;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--g);border-radius:12px;padding:14px;transition:transform .15s}.gcard:hover{transform:translateY(-2px);border-color:var(--g)}
.gbig{display:grid;place-items:center;width:54px;height:54px;flex:none;border-radius:14px;background:var(--g);color:#0e0e0e;font-weight:900;font-size:28px}.gn{font-weight:700;font-size:16px}.gx{font-size:12px;color:var(--dim);margin-top:4px}.go{margin-left:auto;color:var(--g);font-size:20px}
.prio{list-style:none;counter-reset:p;display:grid;gap:6px}.prio li{counter-increment:p;display:grid;grid-template-columns:28px 1fr;column-gap:10px;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:10px 12px;font-size:13px}.prio li::before{content:counter(p);grid-row:span 2;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#222;color:var(--lime);font-weight:900}.prio span{color:var(--mut)}
.rules{list-style:none;margin-top:10px;display:grid;gap:6px;font-size:13px}.rules li{padding:10px 12px;border-radius:8px;background:#1a1808;border:1px solid #3d3a10}
.pt td,.pt th{text-align:left;white-space:nowrap}.pt td:last-child,.pt td:nth-child(7){white-space:normal;min-width:160px}.pt tr.on{background:#1d2100}.pt tr.on td{color:var(--lime)}.pt tr.done{opacity:.5}.pdot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}
.ghero{display:flex;gap:16px;align-items:center;background:radial-gradient(120% 160% at 0% 0%,color-mix(in srgb,var(--g) 22%,transparent),#121212 60%);border:1px solid var(--line);border-radius:16px;padding:18px}.ghero .gbig{width:72px;height:72px;font-size:40px}
.lead{font-size:15px;margin:16px 0}.tips{display:grid;gap:10px}@media(min-width:800px){.tips{grid-template-columns:repeat(3,1fr)}}.tips div{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px;font-size:13px}.tips span{font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:var(--mut)}.tips p{margin-top:6px}
.exs{list-style:none;display:grid;gap:12px;margin-top:20px}@media(min-width:900px){.exs{grid-template-columns:1fr 1fr}}
.exs li{background:var(--card);border:1px solid var(--line);border-top:3px solid var(--g);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:10px}
.exh{display:flex;gap:12px;align-items:center}.exn{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--g);color:#0e0e0e;font-weight:900;font-size:18px;flex:none}.exi{font-size:11px;color:var(--mut);letter-spacing:.1em}.ext{font-weight:700;font-size:17px;line-height:1.2}
.chips{display:flex;gap:6px;flex-wrap:wrap}.chips span{font-size:13px;font-weight:700;padding:5px 10px;border-radius:999px;background:#1e1e1e;border:1px solid #2c2c2c}.chips span:first-child{background:var(--g);color:#0e0e0e;border-color:var(--g)}
.exhow{font-size:14px;color:#d6d6d6}.vid{align-self:flex-start;margin-top:auto;font-size:13px;font-weight:700;padding:8px 14px;border-radius:8px;border:1px solid var(--g);color:var(--g)}.vid:hover{background:var(--g);color:#0e0e0e}
.gnav{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}.gnav a{padding:10px 14px;border-radius:10px;border:1px solid var(--line);border-left:4px solid var(--g);font-size:13px}
@media(max-width:520px){.bottom a{padding:8px 5px;font-size:10px;letter-spacing:.02em}}
.topline{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:6px}.cds{display:flex;gap:10px}.cds a{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px;text-align:center;min-width:110px}.cds b{display:block;font-size:28px;font-weight:900;color:var(--lime);line-height:1}.cds span{font-size:10px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em}
.state{background:linear-gradient(160deg,color-mix(in srgb,var(--t) 10%,#121212),#111 45%);border:1px solid color-mix(in srgb,var(--t) 35%,#222);border-radius:16px;padding:16px 18px;margin-top:20px}
.verdict{font-size:clamp(17px,2.6vw,22px);font-weight:700;line-height:1.3;display:flex;gap:10px;align-items:flex-start;margin-bottom:14px}.verdict i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--t);margin-top:8px;box-shadow:0 0 12px var(--t)}
.scs{display:grid;gap:10px}@media(min-width:700px){.scs{grid-template-columns:1fr 1fr}}@media(min-width:1200px){.scs{grid-template-columns:repeat(4,1fr)}}
.sc{display:flex;gap:12px;align-items:flex-start;background:#0f0f0f;border:1px solid var(--line);border-top:3px solid var(--t);border-radius:12px;padding:12px}.sc .ring{margin:0;flex:none}.rv.xs{font-size:17px}
.sl{font-size:18px;font-weight:900;color:var(--t);margin:2px 0}.ss{font-size:13px;line-height:1.35}.sf{list-style:none;margin-top:6px;font-size:11.5px;color:var(--mut);display:grid;gap:2px}
.today3{display:grid;gap:10px}@media(min-width:1000px){.today3{grid-template-columns:1fr 1.2fr 1.2fr}}
.tbox{display:flex;flex-direction:column;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px}.tbt{font-weight:700;font-size:14px;display:flex;gap:8px;align-items:center}.tag{font-size:10px;font-weight:700;background:#222;border-radius:999px;padding:3px 8px;text-transform:uppercase;letter-spacing:.06em}
.fbar .pb{height:10px}.fbar b{font-size:18px}
.acts{display:grid;gap:6px}.act{position:relative;display:flex;flex-direction:column;gap:2px;padding:9px 10px 9px 12px;border-radius:9px;background:#171717;border-left:3px solid var(--k)}.act:hover{background:#1c1c1c}.act b{font-size:14px;font-weight:700;padding-right:44px}.ad{font-size:11px;color:var(--k);font-weight:700;text-transform:uppercase;letter-spacing:.05em}
.zt{position:absolute;right:8px;top:9px;font-style:normal;font-size:10px;font-weight:900;color:#0e0e0e;border-radius:6px;padding:2px 6px}
.recs{list-style:none;display:grid;gap:8px}@media(min-width:900px){.recs{grid-template-columns:1fr 1fr}}.recs li>a,.recs li>div{display:flex;gap:12px;align-items:flex-start;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--t);border-radius:12px;padding:12px 14px;height:100%}
.recs a:hover{background:#151515}.ri{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:color-mix(in srgb,var(--t) 18%,#141414);font-size:16px}.recs b{font-size:15px}.recs p{font-size:13.5px;color:#cfcfcf;margin-top:3px}
.hero.mini{margin-top:28px;grid-template-columns:1fr auto!important;padding:16px 20px}.hero.mini .rings{width:120px;height:120px}
.wf{display:grid;gap:8px}.wr{display:grid;grid-template-columns:120px 1fr 112px;gap:10px;align-items:center;font-size:13px}.wr small{color:var(--dim)}.wr b{text-align:right}.wt{height:16px;background:#161616;border-radius:4px;overflow:hidden;display:flex}.wt i{display:block;height:100%;border-radius:3px}
.wr.tot{border-top:1px solid var(--line);padding-top:8px;font-weight:700}.wr.tot b{color:var(--t);font-size:18px}
.g2x{grid-template-columns:1fr 1fr!important}
.kbal{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:4px}.kbal div{background:#171717;border-radius:8px;padding:8px}.kbal span{display:block;font-size:10px;color:var(--mut);text-transform:uppercase;letter-spacing:.05em}.kbal b{font-size:17px}.kbal div:last-child b{color:var(--t)}
.mm small{display:block;text-align:right}
.dnav{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.dnav div{display:flex;gap:6px}.dnav a,.dnav span{font-size:12px;padding:6px 12px;border-radius:999px;border:1px solid var(--line)}.dnav a:hover{border-color:var(--lime);color:var(--lime)}.dnav span{color:#333}
.bhero{display:grid;gap:18px;background:linear-gradient(135deg,color-mix(in srgb,var(--t) 14%,#111),#111 55%);border:1px solid color-mix(in srgb,var(--t) 40%,#222);border-radius:16px;padding:18px 20px;margin-bottom:14px}@media(min-width:900px){.bhero{grid-template-columns:260px 1fr;align-items:center}}
.bnum{font-size:clamp(40px,7vw,58px);font-weight:900;color:var(--t);line-height:1;margin:6px 0}.bnum small{font-size:16px;color:var(--mut);font-weight:400}
.gauge{position:relative;height:18px;border-radius:999px;background:linear-gradient(90deg,#ff6b5b 0%,#f5a623 30%,#2a2a2a 44%,#2a2a2a 60%,#f5a623 100%)}.gz{position:absolute;top:0;bottom:0;background:#7bd88f;opacity:.55}.g0{position:absolute;top:-4px;bottom:-4px;width:2px;background:#f0f0f0}.gauge i{position:absolute;top:50%;width:22px;height:22px;border-radius:50%;background:var(--t);border:3px solid #0e0e0e;transform:translate(-50%,-50%);box-shadow:0 0 0 2px var(--t)}
.gl{display:flex;justify-content:space-between;font-size:10px;color:var(--dim);margin-top:6px}
.beq{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:14px}.beq span{display:flex;flex-direction:column}.beq b{font-size:20px}.beq small{font-size:10px;color:var(--mut);text-transform:uppercase;letter-spacing:.05em}.beq em{font-style:normal;color:var(--dim);font-size:20px}
.hist{display:grid;gap:6px}.hrow{display:grid;grid-template-columns:1.4fr 1fr 1fr .8fr .8fr 1fr;gap:8px;align-items:center;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--t);border-radius:10px;padding:10px 12px}.hrow:hover,.hrow.on{background:#171717;border-color:var(--t)}
.hrow b{font-size:15px}.hrow small{display:block;font-size:10px;color:var(--mut)}.hb b{color:var(--t)}.hs{text-align:right;font-size:12px;color:var(--mut);display:flex;gap:6px;align-items:center;justify-content:flex-end}.hs i{width:9px;height:9px;border-radius:50%}
@media(max-width:600px){.hrow{grid-template-columns:1.3fr 1fr 1fr auto}.hrow .hx{display:none}}
a.fc{text-decoration:none}a.fc:hover{outline:2px solid var(--lime);outline-offset:1px}
.fhero{display:grid;gap:16px;grid-template-columns:1fr 1fr;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px}@media(min-width:900px){.topline{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:6px}.cds{display:flex;gap:10px}.cds a{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px;text-align:center;min-width:110px}.cds b{display:block;font-size:28px;font-weight:900;color:var(--lime);line-height:1}.cds span{font-size:10px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em}
.state{background:linear-gradient(160deg,color-mix(in srgb,var(--t) 10%,#121212),#111 45%);border:1px solid color-mix(in srgb,var(--t) 35%,#222);border-radius:16px;padding:16px 18px;margin-top:20px}
.verdict{font-size:clamp(17px,2.6vw,22px);font-weight:700;line-height:1.3;display:flex;gap:10px;align-items:flex-start;margin-bottom:14px}.verdict i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--t);margin-top:8px;box-shadow:0 0 12px var(--t)}
.scs{display:grid;gap:10px}@media(min-width:700px){.scs{grid-template-columns:1fr 1fr}}@media(min-width:1200px){.scs{grid-template-columns:repeat(4,1fr)}}
.sc{display:flex;gap:12px;align-items:flex-start;background:#0f0f0f;border:1px solid var(--line);border-top:3px solid var(--t);border-radius:12px;padding:12px}.sc .ring{margin:0;flex:none}.rv.xs{font-size:17px}
.sl{font-size:18px;font-weight:900;color:var(--t);margin:2px 0}.ss{font-size:13px;line-height:1.35}.sf{list-style:none;margin-top:6px;font-size:11.5px;color:var(--mut);display:grid;gap:2px}
.today3{display:grid;gap:10px}@media(min-width:1000px){.today3{grid-template-columns:1fr 1.2fr 1.2fr}}
.tbox{display:flex;flex-direction:column;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px}.tbt{font-weight:700;font-size:14px;display:flex;gap:8px;align-items:center}.tag{font-size:10px;font-weight:700;background:#222;border-radius:999px;padding:3px 8px;text-transform:uppercase;letter-spacing:.06em}
.fbar .pb{height:10px}.fbar b{font-size:18px}
.acts{display:grid;gap:6px}.act{position:relative;display:flex;flex-direction:column;gap:2px;padding:9px 10px 9px 12px;border-radius:9px;background:#171717;border-left:3px solid var(--k)}.act:hover{background:#1c1c1c}.act b{font-size:14px;font-weight:700;padding-right:44px}.ad{font-size:11px;color:var(--k);font-weight:700;text-transform:uppercase;letter-spacing:.05em}
.zt{position:absolute;right:8px;top:9px;font-style:normal;font-size:10px;font-weight:900;color:#0e0e0e;border-radius:6px;padding:2px 6px}
.recs{list-style:none;display:grid;gap:8px}@media(min-width:900px){.recs{grid-template-columns:1fr 1fr}}.recs li>a,.recs li>div{display:flex;gap:12px;align-items:flex-start;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--t);border-radius:12px;padding:12px 14px;height:100%}
.recs a:hover{background:#151515}.ri{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:color-mix(in srgb,var(--t) 18%,#141414);font-size:16px}.recs b{font-size:15px}.recs p{font-size:13.5px;color:#cfcfcf;margin-top:3px}
.hero.mini{margin-top:28px;grid-template-columns:1fr auto!important;padding:16px 20px}.hero.mini .rings{width:120px;height:120px}
.fhero{grid-template-columns:auto auto 1fr}}
.fside{grid-column:1/-1}@media(min-width:900px){.fside{grid-column:auto;padding-left:16px;border-left:1px solid var(--line)}}
.mring{text-align:center}.mring .ring{width:150px!important;height:150px!important}.mrl{font-weight:700;margin-top:6px;text-transform:uppercase;letter-spacing:.1em;font-size:12px}
.fa{font-size:14px;margin-top:6px}.fa small{display:block;color:var(--mut);font-size:12px;margin-left:16px}
.meals{list-style:none;display:grid;gap:10px}@media(min-width:900px){.meals{grid-template-columns:1fr 1fr}}
.meals>li{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--m);border-radius:12px;padding:12px 14px}
.mh{display:flex;justify-content:space-between;gap:8px;align-items:baseline;margin-bottom:8px}.mh b{color:var(--m);text-transform:uppercase;letter-spacing:.08em;font-size:12px}.mh span{font-size:12px;color:var(--mut)}
.meals ul{list-style:none;display:grid;gap:8px}.meals ul li{display:flex;justify-content:space-between;gap:12px;font-size:14px}.meals small{display:block;color:var(--mut);font-size:12px}.meals .nt{color:var(--dim);font-style:italic}.mm{color:var(--mut);font-size:12px;white-space:nowrap}
.fcal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;max-width:420px}.fcal b{font-size:10px;color:var(--dim);text-align:center}.fc{display:grid;place-items:center;aspect-ratio:1;border-radius:8px;font-size:12px;font-weight:700;color:#0e0e0e}.fc.on{outline:2px solid #f0f0f0;outline-offset:2px}.fc.fut{opacity:.3}.fc.no{color:#555;font-weight:400}
.vtabs{display:flex;gap:6px;margin-top:14px;background:#151515;border:1px solid var(--line);border-radius:12px;padding:4px}.vtabs a{flex:1;text-align:center;padding:10px 6px;border-radius:9px;font-weight:700;font-size:14px;color:var(--mut)}.vtabs a.on{background:var(--txt);color:var(--dark)}
.gostart{display:block;text-align:center;margin-top:12px;padding:16px;border-radius:12px;background:var(--g);color:#0e0e0e;font-weight:900;font-size:17px}
body.training .bottom,body.training .side{display:none}body.training main{padding-bottom:24px}
.tbar{display:flex;align-items:center;gap:12px;font-weight:700}.tbar a{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);font-size:16px}.tbar span:nth-child(2){flex:1}
.tprog{height:6px;background:#1e1e1e;border-radius:3px;margin:10px 0 14px;overflow:hidden}.tprog i{display:block;height:100%;border-radius:3px;transition:width .3s}
.tcard{background:var(--card);border:1px solid var(--line);border-top:4px solid var(--g);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:12px}
.tbig{font-size:17px;line-height:1.45;color:#e6e6e6}
.tvid{display:block;text-align:center;padding:14px;border-radius:12px;border:2px solid var(--g);color:var(--g);font-weight:900;font-size:16px}
.sdots{display:flex;gap:10px;flex-wrap:wrap}.sdot{width:64px;height:64px;border-radius:50%;border:2px solid var(--g);background:transparent;color:var(--txt);font:900 22px Arial,sans-serif;cursor:pointer}.sdot.on{background:var(--g);color:#0e0e0e}
.trest{display:flex;align-items:center;gap:12px;background:#1d2100;border:1px solid #3d4400;border-radius:12px;padding:12px 14px}.trest.off{display:none}.trest span{font-size:12px;text-transform:uppercase;letter-spacing:.1em;color:var(--mut)}.trest b{flex:1;font-size:34px;color:var(--lime)}
.tin{background:#0b0b0b;border:1px solid #2a2a2a;border-radius:10px;color:var(--txt);padding:12px;font:16px Arial,sans-serif;width:100%}
.tnav{display:flex;gap:10px;margin-top:14px}.tnav>*{flex:1}.tb1,.tb2{padding:16px;border-radius:12px;font:900 16px Arial,sans-serif;cursor:pointer}.tb1{background:var(--g);color:#0e0e0e;border:0}.tb2{background:transparent;color:var(--txt);border:1px solid #333}
.tsum{white-space:pre-wrap;font:14px/1.5 Arial,sans-serif;background:#0b0b0b;border:1px solid var(--line);border-radius:10px;padding:12px}
`;
