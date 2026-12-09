// Mockup generator: renders the proposed BundleBear chart kit as static HTML
// from real API data (fixture.json, pulled from bundlebear-api on 2026-12-09).
// The SVG renderer here is the prototype of the server-side TimeSeriesChart.
import fs from 'node:fs';

const F = JSON.parse(fs.readFileSync(new URL('./fixture.json', import.meta.url)));
const PAL = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
const GREY_UNKNOWN = '#9ca3af', GREY_OTHER = '#d1d5db';
const CHAIN_COLOR = { base: PAL[0], worldchain: PAL[1], arbitrum: PAL[2], bsc: PAL[3], optimism: PAL[4], gnosis: PAL[5], polygon: PAL[6], ethereum: PAL[7], other: GREY_OTHER };
const BUNDLER_COLOR = { alchemy: PAL[0], pimlico: PAL[1], coinbase: PAL[2], thirdweb: PAL[3], biconomy: PAL[4], particle: PAL[5], gelato: PAL[6], TokenPocket: PAL[7], Unknown: GREY_UNKNOWN, other: GREY_OTHER };
const LABEL = { base: 'Base', worldchain: 'World Chain', arbitrum: 'Arbitrum', bsc: 'BNB Chain', polygon: 'Polygon', ethereum: 'Ethereum', other: 'Other', alchemy: 'Alchemy', pimlico: 'Pimlico', coinbase: 'Coinbase', thirdweb: 'thirdweb', Unknown: 'Unknown', biconomy: 'Biconomy', particle: 'Particle', TokenPocket: 'TokenPocket', gelato: 'Gelato', Send: 'Send' };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function series(block, order) {
  const s = Object.fromEntries(Object.entries(block.s).map(([k, v]) => [k, v.split(',').map(Number)]));
  const d0 = new Date(block.start + 'T00:00:00Z');
  const dates = Array.from({ length: block.n }, (_, i) => new Date(d0.getTime() + i * 7 * 864e5));
  return { dates, keys: order.filter(k => s[k]), s };
}
const short = (v, usd = false) => {
  const a = Math.abs(v), sign = v < 0 ? '-' : '';
  const f = a >= 1e9 ? (a / 1e9).toFixed(1).replace(/\.0$/, '') + 'B' : a >= 1e6 ? (a / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : a >= 1e3 ? (a / 1e3).toFixed(0) + 'k' : String(Math.round(a));
  return sign + (usd ? '$' : '') + f;
};
const full = v => Math.round(v).toLocaleString('en-US');
const dShort = d => `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`;
const dLong = d => `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
function niceTicks(v){const raw=v/4;const p=10**Math.floor(Math.log10(raw));const st=[1,2,2.5,5,10].map(m=>m*p).find(x=>x>=raw);const top=Math.ceil(v/st)*st;const t=[];for(let x=0;x<=top+1e-9;x+=st)t.push(x);return t}
function niceMax(v) { const p = 10 ** Math.floor(Math.log10(v)); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }

// ---- the chart: stacked bars (count) or 100% share, partial last period hatched
function chart({ data, colors, width, height, share = false, hover = null, partial = true, idp }) {
  const { dates, keys, s } = data; const n = dates.length;
  const M = { t: 26, r: 4, b: 24, l: share ? 34 : 40 };
  const pw = width - M.l - M.r, ph = height - M.t - M.b;
  const tot = dates.map((_, i) => keys.reduce((a, k) => a + Math.max(0, s[k][i]), 0));
  const nt = share ? [0, .5, 1] : niceTicks(Math.max(...tot));
  const ymax = share ? 1 : nt[nt.length-1];
  const step = pw / n, gap = n > 80 ? 0 : Math.max(1, step * 0.18), bw = step - gap;
  const y = v => M.t + ph - (v / ymax) * ph;
  let out = `<svg class="chart" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">`;
  out += `<defs><pattern id="hatch${idp}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#fff"/><line x1="0" y1="0" x2="0" y2="4" stroke="#9ca3af" stroke-width="1.6"/></pattern></defs>`;
  // grid: 3 rules + baseline
  const ticks = nt;
  for (const t of ticks) {
    out += `<line x1="${M.l}" x2="${width - M.r}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" stroke="${t === 0 ? '#9ca3af' : '#eceef1'}" stroke-width="1"/>`;
    out += `<text x="${M.l - 6}" y="${(y(t) + 4).toFixed(1)}" text-anchor="end" class="tick">${share ? Math.round(t * 100) + '%' : short(t)}</text>`;
  }
  if (hover != null) out += `<rect x="${(M.l + hover * step - 1).toFixed(1)}" y="${M.t}" width="${(step + 1).toFixed(1)}" height="${ph}" fill="#f3f4f6"/>`;
  // one path per series (what the server renderer emits)
  for (const k of keys) {
    let d = '';
    for (let i = 0; i < n; i++) {
      if (partial && i === n - 1) continue;
      let below = 0; for (const k2 of keys) { if (k2 === k) break; below += Math.max(0, s[k2][i]); }
      const v = Math.max(0, s[k][i]); if (!v) continue;
      const a = share ? below / tot[i] : below, b = share ? (below + v) / tot[i] : below + v;
      const x = M.l + i * step + gap / 2, y1 = y(b), y0 = y(a);
      const h = Math.max(0, y0 - y1 - (k === keys[keys.length - 1] ? 0 : 0.75));
      d += `M${x.toFixed(1)} ${(y1).toFixed(1)}h${bw.toFixed(1)}v${h.toFixed(1)}h${(-bw).toFixed(1)}z`;
    }
    out += `<path d="${d}" fill="${colors[k]}"${hover != null ? '' : ''}/>`;
  }
  if (partial) { // partial period: one hatched bar, labelled
    const i = n - 1, x = M.l + i * step + gap / 2;
    const top = share ? 1 : tot[i];
    out += `<rect x="${x.toFixed(1)}" y="${y(top).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y(0) - y(top)).toFixed(1)}" fill="url(#hatch${idp})"/>`;
    out += `<line x1="${(x + bw/2).toFixed(1)}" x2="${(x + bw/2).toFixed(1)}" y1="${M.t - 8}" y2="${(y(top) - 2).toFixed(1)}" stroke="#9ca3af" stroke-width="1"/>`;
    out += `<text x="${(x + bw/2 - 4).toFixed(1)}" y="${M.t - 12}" text-anchor="end" class="note">Partial week (to ${dShort(new Date(Date.UTC(2026,11,9)))})</text>`;
  }
  // x ticks: first of each quarter-ish month
  let last = -99;
  dates.forEach((d, i) => {
    if (d.getUTCDate() <= 7 && d.getUTCMonth() % 3 === 0 && i - last > 4) {
      last = i; const x = M.l + i * step + step / 2;
      out += `<text x="${x.toFixed(1)}" y="${height - 6}" text-anchor="middle" class="tick">${MON[d.getUTCMonth()]}${d.getUTCMonth() === 0 ? ' ’' + String(d.getUTCFullYear()).slice(2) : ''}</text>`;
    }
  });
  out += '</svg>';
  let tip = '';
  if (hover != null) {
    const i = hover; const rows = keys.map(k => [k, s[k][i]]).filter(r => r[1] > 0).sort((a, b) => b[1] - a[1]);
    const left = M.l + i * step + step + 10; const flip = left > width - 190;
    tip = `<div class="tip" style="left:${flip ? (M.l + i * step - 196).toFixed(0) : left.toFixed(0)}px;top:${M.t + 4}px"><div class="tip-h">Week of ${dLong(dates[i])}</div>` +
      rows.map(([k, v]) => `<div class="tip-r"><i style="background:${colors[k]}"></i><span>${LABEL[k] || k}</span><b>${share ? (v / tot[i] * 100).toFixed(1) + '%' : full(v)}</b></div>`).join('') +
      (share || keys.length < 2 ? '' : `<div class="tip-r tot"><i></i><span>Total</span><b>${full(tot[i])}</b></div>`) + '</div>';
  }
  return `<div class="plot">${out}${tip}</div>`;
}

function legend(data, colors) {
  const i = data.dates.length - 2; // latest full period
  return `<div class="legend">` + [...data.keys]
    .map(k => `<span><i style="background:${colors[k]}"></i>${LABEL[k] || k}</span>`).join('') + '</div>';
}

function card({ title, sub, data, colors, share, width, height, hover, idp, headline = true }) {
  const n = data.dates.length, i = n - 2;
  const tot = j => data.keys.reduce((a, k) => a + data.s[k][j], 0);
  const v = tot(i), p = tot(i - 1), ch = (v - p) / p * 100;
  const head = headline && !share ? `<div class="head"><div class="big">${short(v)}</div><div class="delta">${ch >= 0 ? '+' : '−'}${Math.abs(ch).toFixed(1)}% <span>vs previous week</span></div></div>` : '';
  return `<section class="card"><header><h3>${title}</h3><p class="sub">${sub}</p></header>${head}${legend(data, colors)}
  ${chart({ data, colors, width, height, share, hover, idp })}
  <footer><span>Source: BundleBear · bundlebear.com</span><span class="lnk">Data ↓</span></footer></section>`;
}

function table(width, mobile) {
  const rows = F.lb; const max = rows[0][1];
  const head = `<tr><th class="sticky">Bundler</th><th class="num sorted">UserOps bundled <span class="sort">↓</span></th><th class="num">Bundle txns</th><th class="num">On-chain revenue</th></tr>`;
  const body = rows.map((r, i) => `<tr><td class="sticky"><span class="rank">${i + 1}</span>${LABEL[r[0]] || r[0]}</td><td class="num"><div class="bar-cell"><em><i style="width:${(r[1] / max * 100).toFixed(1)}%"></i></em><span>${mobile ? short(r[1]) : full(r[1])}</span></div></td><td class="num">${mobile ? short(r[2]) : full(r[2])}</td><td class="num">${r[3] < 0 ? '−' : ''}$${mobile ? short(Math.abs(r[3])).replace('$', '') : full(Math.abs(r[3]))}</td></tr>`).join('');
  return `<section class="card tablecard"><header><h3>Bundler leaderboard</h3><p class="sub">All chains · all time · top 10 of 16 by UserOps</p></header><div class="tablewrap"><table>${head}${body}</table></div><footer><span>Source: BundleBear · bundlebear.com</span><span class="lnk">Show all 16</span></footer></section>`;
}

const CSS = `
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;color:#1f2328;background:#fafafa;-webkit-font-smoothing:antialiased;font-feature-settings:"tnum" 1,"cv11" 1}
.shell{display:flex}.side{width:240px;flex:none;background:#fafafa;border-right:1px solid #eceef1;min-height:100vh;padding:20px 16px;font-size:14px;color:#4b5563}
.side b{display:block;color:#1f2328;font-size:16px;margin-bottom:22px}.side .grp{font-size:12px;color:#6b7280;margin:16px 0 6px}.side div{padding:5px 8px;border-radius:6px}.side .on{background:#eef0f3;color:#1f2328;font-weight:500}
main{flex:1;min-width:0;padding:24px 32px 48px}
.tabs{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin-bottom:20px}.tabs span{white-space:nowrap;padding:6px 12px;border-radius:999px;font-size:13px;color:#4b5563;border:1px solid transparent}.tabs .on{background:#1f2328;color:#fff}
.title{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:20px;flex-wrap:wrap}h1{font-size:28px;font-weight:600;letter-spacing:-.02em;margin:0}.title p{margin:4px 0 0;color:#6b7280;font-size:14px}
.seg{display:inline-flex;background:#eef0f3;border-radius:8px;padding:3px}.seg span{font-size:13px;padding:5px 12px;border-radius:6px;color:#4b5563}.seg .on{background:#fff;color:#1f2328;box-shadow:0 1px 2px rgba(0,0,0,.08);font-weight:500}
.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}.stat{background:#fff;border:1px solid #eceef1;border-radius:10px;padding:14px 16px}.stat .l{font-size:13px;color:#6b7280}.stat .v{font-size:26px;font-weight:600;letter-spacing:-.02em;margin-top:4px}.stat .x{font-size:12px;color:#6b7280;margin-top:2px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.card{background:#fff;border:1px solid #eceef1;border-radius:10px;padding:16px 16px 12px;min-width:0;position:relative}
.card h3{margin:0;font-size:15px;font-weight:600;letter-spacing:-.01em}.sub{margin:2px 0 0;font-size:12.5px;color:#6b7280}
.head{display:flex;align-items:baseline;gap:10px;margin-top:10px}.big{font-size:24px;font-weight:600;letter-spacing:-.02em}.delta{font-size:13px;color:#1f2328}.delta span{color:#6b7280}
.legend{display:flex;gap:12px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:10px 0 4px;font-size:12px;color:#4b5563;white-space:nowrap}.legend span{display:inline-flex;align-items:center;gap:5px}.legend i,.tip i{width:8px;height:8px;border-radius:2px;display:inline-block;flex:none}
.legend{-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent)}.plot{position:relative}.chart{display:block;width:100%;height:auto;overflow:visible}.tick{font-size:12px;fill:#6b7280}.note{font-size:11.5px;fill:#6b7280;font-style:italic}
.tip{position:absolute;min-width:180px;background:#fff;border:1px solid #e5e7eb;border-radius:8px;box-shadow:0 6px 20px rgba(17,24,39,.10);padding:8px 10px;font-size:12px;z-index:2}.tip-h{font-weight:600;margin-bottom:4px}.tip-r{display:flex;align-items:center;gap:6px;padding:1.5px 0}.tip-r span{flex:1;color:#4b5563}.tip-r b{font-weight:500}.tip-r.tot{border-top:1px solid #eceef1;margin-top:3px;padding-top:4px}
footer{display:flex;justify-content:space-between;margin-top:6px;font-size:11.5px;color:#9ca3af}footer .lnk{color:#4b5563}
.tablewrap{overflow-x:auto;margin:10px -16px 0;}table{border-collapse:separate;border-spacing:0;width:100%;font-size:13px}th{font-weight:500;color:#6b7280;font-size:12px;text-align:left;padding:8px 12px;border-bottom:1px solid #eceef1;white-space:nowrap}td{padding:8px 12px;border-bottom:1px solid #f3f4f6;white-space:nowrap}
.num{text-align:right}th.sorted{color:#1f2328}.sort{font-size:11px}.sticky{position:sticky;left:0;background:#fff}.rank{display:inline-block;width:20px;color:#9ca3af;font-size:12px}
.bar-cell{display:flex;align-items:center;justify-content:flex-end;gap:10px}.bar-cell em{width:56px;height:6px;background:#f1f3f5;border-radius:3px;display:flex;justify-content:flex-end;overflow:hidden}.bar-cell em i{display:block;height:100%;background:#257de0;border-radius:3px}.bar-cell span{min-width:7.5ch}
.mob .side{display:none}.mob main{padding:12px 16px 32px}.mob .stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.mob .stat .v{font-size:21px}.mob .grid{grid-template-columns:minmax(0,1fr);gap:12px}.mob h1{font-size:22px}
.topbar{display:none}.mob .topbar{display:flex;align-items:center;gap:10px;font-weight:600;padding:12px 16px;border-bottom:1px solid #eceef1;background:#fff}
.mob .tablewrap{margin:10px -16px 0}.mob .bar-cell em{display:none}
.sk{background:linear-gradient(90deg,#f3f4f6,#eceef1,#f3f4f6);border-radius:6px}.skcard .sk{display:block}
`;

function page({ width, mobile }) {
  const aa = series(F.aa, ['base', 'worldchain', 'arbitrum', 'bsc', 'polygon', 'ethereum', 'other']);
  const uo = series(F.uo, ['base', 'worldchain', 'arbitrum', 'bsc', 'polygon', 'ethereum', 'other']);
  const bu = series(F.bu, ['alchemy', 'pimlico', 'coinbase', 'thirdweb', 'Unknown', 'other']);
  const cw = mobile ? width - 32 - 32 - 2 : (width - 240 - 64 - 16) / 2 - 34;
  const ch = mobile ? Math.round(cw * 0.72) : Math.round(cw * 0.5);
  const st = F.stats;
  const side = `<nav class="side"><b>🐻 BundleBear</b><div class="grp">ERC-4337</div><div class="on">Overview</div><div>Bundlers</div><div>Paymasters</div><div>Account activation</div><div>Apps</div><div class="grp">EIP-7702</div><div>Overview</div><div>Authorized contracts</div><div>Apps</div><div class="grp">7702 × 4337</div><div>Overview</div><div class="grp">Quantum-safe wallets</div><div>Overview</div></nav>`;
  const tabs = `<div class="tabs">${['All chains', 'Base', 'Polygon', 'World Chain', 'Arbitrum', 'Linea', 'Optimism', 'Arbitrum Nova', 'Celo', 'Avalanche', 'BNB Chain', 'Ethereum', 'Gnosis'].map((t, i) => `<span class="${i ? '' : 'on'}">${t}</span>`).join('')}</div>`;
  const stats = [['Total UserOps', short(st.userops), full(st.userops)], ['Bundle transactions', short(st.txns), full(st.txns)], ['Paymaster gas covered', short(st.pm, true), '$' + full(st.pm)], ['Accounts with 1+ UserOp', short(st.accts), full(st.accts)]]
    .map(([l, v, x]) => `<div class="stat"><div class="l">${l}</div><div class="v">${v}</div><div class="x">${x}</div></div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${CSS}</style></head>
<body class="${mobile ? 'mob' : ''}"><div class="topbar">☰ <span>🐻 BundleBear</span></div><div class="shell">${side}<main>${tabs}
<div class="title"><div><h1>ERC-4337 overview</h1><p>Smart-account activity across 12 chains · updated daily</p></div><div class="seg"><span>Daily</span><span class="on">Weekly</span><span>Monthly</span></div></div>
<div class="stats">${stats}</div>
<div class="grid">
${card({ title: 'Active smart accounts', sub: 'Accounts sending 1+ UserOp, per week, by chain', data: aa, colors: CHAIN_COLOR, width: cw, height: ch, hover: mobile ? null : 44, idp: 'a' })}
${card({ title: 'Successful UserOps', sub: 'UserOps per week, by chain', data: uo, colors: CHAIN_COLOR, width: cw, height: ch, hover: mobile ? 40 : null, idp: 'b' })}
${card({ title: 'UserOps market share by bundler', sub: 'Share of weekly UserOps, all chains', data: bu, colors: BUNDLER_COLOR, width: cw, height: ch, share: true, idp: 'c' })}
${table(cw, mobile)}
</div></main></div></body></html>`;
}

function detail() {
  const aa = series(F.aa, ['base', 'worldchain', 'arbitrum', 'bsc', 'polygon', 'ethereum', 'other']);
  const one = { dates: aa.dates, keys: ['base'], s: { base: aa.s.base } };
  const w = 520, h = 260;
  const c1 = card({ title: 'Active smart accounts on Base', sub: 'Accounts sending 1+ UserOp, per week', data: one, colors: { base: PAL[0] }, width: w, height: h, hover: 45, idp: 'd' }).replace(/<div class="legend">.*?<\/div>/, '');
  const sk = `<section class="card skcard"><header><h3>Active smart accounts on Base</h3><p class="sub">Accounts sending 1+ UserOp, per week</p></header><div class="head"><span class="sk" style="width:90px;height:28px"></span><span class="sk" style="width:150px;height:14px"></span></div><div style="height:34px"></div><span class="sk" style="width:100%;height:${h - 26}px"></span><div style="height:4px"></div><footer><span>Source: BundleBear · bundlebear.com</span><span></span></footer></section>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS} body{padding:24px;background:#fafafa}.two{display:grid;grid-template-columns:${w + 34}px ${w + 34}px;gap:20px}.cap{font-size:13px;color:#6b7280;margin:0 0 8px}</style></head><body><div class="two"><div><p class="cap">Single chain: one accent colour, no legend, tooltip</p>${c1}</div><div><p class="cap">While loading: the same card, same size (no jump)</p>${sk}</div></div></body></html>`;
}
fs.writeFileSync(new URL('./detail.html', import.meta.url), detail());
fs.writeFileSync(new URL('./desktop.html', import.meta.url), page({ width: 1440, mobile: false }));
fs.writeFileSync(new URL('./mobile.html', import.meta.url), page({ width: 390, mobile: true }));
console.log('ok');
