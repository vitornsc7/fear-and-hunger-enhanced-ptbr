// miasma whisper: "BLOOD. FORGET YOUR PROMISE?" -> "SANGUE. ESQUECEU SUA PROMESSA?"
const fs = require('fs'); const L = require('./lib'); const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
GlobalFonts.registerFromPath('R:/Steam/steamapps/common/Fear & Hunger/www/fonts/Eczar-Regular.ttf', 'Eczar');
const im = L.read('R:/Steam/steamapps/common/Fear & Hunger/www/img/animations/miasma.rpgmvp'); const W = im.width;
const cellXY = k => [(k % 5) * 192, Math.floor(k / 5) * 192];
function comps(k) { // letters in a cell via column projection
  const [cx, cy] = cellXY(k); const col = [];
  for (let x = 0; x < 192; x++) { let s = 0; for (let y = 0; y < 192; y++) if (im.data[((cy + y) * W + cx + x) * 4 + 3] > 60) s++; col.push(s); }
  const out = []; let st = -1;
  for (let x = 0; x <= 192; x++) { const on = x < 192 && col[x] > 0; if (on && st < 0) st = x; if (!on && st >= 0) { let y0 = 1e9, y1 = -1; for (let xx = st; xx < x; xx++) for (let y = 0; y < 192; y++) if (im.data[((cy + y) * W + cx + xx) * 4 + 3] > 60) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); } out.push({ x0: st, x1: x - 1, y0, y1, h: y1 - y0 + 1 }); st = -1; } }
  return out;
}
// Eczar metrics: cap height per px of font size
const g0 = createCanvas(10, 10).getContext('2d'); g0.font = '100px Eczar'; const CAP = g0.measureText('H').actualBoundingBoxAscent / 100;
function letterSpec(c, capH) { const size = capH / CAP; const g = createCanvas(10, 10).getContext('2d'); g.font = size + 'px Eczar'; const m = g.measureText(c); return { size, w: m.actualBoundingBoxRight + m.actualBoundingBoxLeft, left: m.actualBoundingBoxLeft }; }
function draw(dst, k, c, size, x, baseline) { // x = ink left
  const [cx, cy] = cellXY(k); const cv = createCanvas(192, 192), g = cv.getContext('2d'); g.font = size + 'px Eczar'; g.fillStyle = '#fff';
  const m = g.measureText(c); g.fillText(c, x + m.actualBoundingBoxLeft, baseline); const d = g.getImageData(0, 0, 192, 192).data;
  for (let y = 0; y < 192; y++) for (let xx = 0; xx < 192; xx++) { const a = d[(y * 192 + xx) * 4 + 3]; if (!a) continue; const i = ((cy + y) * W + cx + xx) * 4; const A = a / 255, ba = dst.data[i + 3] / 255, oa = A + ba * (1 - A); for (let q = 0; q < 3; q++) dst.data[i + q] = 255; dst.data[i + 3] = Math.round(oa * 255); }
}
function clearCell(dst, k) { const [cx, cy] = cellXY(k); for (let y = 0; y < 192; y++) dst.data.fill(0, ((cy + y) * W + cx) * 4, ((cy + y) * W + cx + 192) * 4); }

// style from original: per-letter cap height & baseline (bottom) & gap
const ref = comps(5); // B L O O D
const gaps = ref.slice(1).map((r, i) => r.x0 - ref[i].x1 - 1); const gap = gaps.reduce((a, b) => a + b, 0) / gaps.length;
console.log('BLOOD letras', ref.map(r => `h${r.h}/base${r.y1}`).join(' '), 'gap', gap.toFixed(1), 'CAP', CAP.toFixed(3));
const out = new L.PNG({ width: W, height: im.height }); im.data.copy(out.data);

// cells 1-5: SANGUE built progressively, left aligned at x=14, style cycles B L O O D pattern
const word = 'SANGUE'; const shown = ['S', 'SA', 'SAN', 'SANG', 'SANGUE'];
const style = [...word].map((c, i) => { const r = ref[i % ref.length]; return { c, capH: (r.h) * (c === 'O' || c === 'G' || c === 'S' || c === 'U' ? 0.97 : 1), base: r.y1 }; });
// fit width into cell: scale if needed
let specs = style.map(s => ({ ...s, ...letterSpec(s.c, s.capH) })); let total = specs.reduce((a, s) => a + s.w, 0) + gap * (specs.length - 1);
const G0 = gap * 0.6; total = specs.reduce((a, s) => a + s.w, 0) + G0 * (specs.length - 1); const avail = 192 - 8 - 4; const sc = Math.min(1, avail / total); if (sc < 1) specs = style.map(s => ({ ...s, capH: s.capH * sc, ...letterSpec(s.c, s.capH * sc) }));
const g2 = G0 * sc; console.log('SANGUE escala', sc.toFixed(2));
shown.forEach((txt, j) => { const k = j + 1; clearCell(out, k); let x = 8; for (let i = 0; i < txt.length; i++) { const s = specs[i]; const base = 120 - (120 - s.base) * sc; draw(out, k, s.c, s.size, x, base); x += s.w + g2; } });

// cells 7..13: flashes; keep center of original text in each cell; reuse original letters' size/baseline pattern
const flashes = { 7: 'ES', 8: 'QUE', 9: 'CEU', 10: 'SUA', 11: 'PRO', 12: 'MES', 13: 'SA' };
for (const [kk, txt] of Object.entries(flashes)) {
  const k = +kk; const o = comps(k); const cxm = (o[0].x0 + o[o.length - 1].x1) / 2;
  const og = o.length > 1 ? o.slice(1).map((r, i) => r.x0 - o[i].x1 - 1).reduce((a, b) => a + b, 0) / (o.length - 1) : gap;
  // style pattern from this cell's letters (and BLOOD's if single)
  const pat = o.length >= 2 ? o : o.concat(ref);
  const sp = [...txt].map((c, i) => { const r = pat[i % pat.length]; return { c, base: r.y1, ...letterSpec(c, r.h) }; });
  const tw = sp.reduce((a, s) => a + s.w, 0) + og * (sp.length - 1); let x = cxm - tw / 2;
  clearCell(out, k); for (const s of sp) { draw(out, k, s.c, s.size, x, s.base + 1); x += s.w + og; }
}
fs.writeFileSync('out/miasma.png', L.PNG.sync.write(out));
