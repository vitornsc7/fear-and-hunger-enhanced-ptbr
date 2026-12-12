// Typewriter-style title animations (Pathway Gothic One 71.5px, white, black 40x77 cursor boxes)
const fs = require('fs'); const L = require('./lib'); const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const { glyphs } = require('./glyphs'); const { boxes } = require('./frames');
GlobalFonts.registerFromPath(__dirname + '/fonts/PathwayGothicOne-Regular.ttf');
const P = 'R:/Steam/steamapps/common/Fear & Hunger/www/img/pictures/';
const FONT = '71.5px "Pathway Gothic One"', OUT = 'out/';
const ctx = createCanvas(10, 10).getContext('2d'); ctx.font = FONT;
const adv = c => ctx.measureText(c).width;

// draw glyph c centered at cx with baseline by, clipped to rows <= clipY
function drawGlyph(im, c, cx, by, clipY = 1e9) {
  const W = 140, H = 160, cv = createCanvas(W, H), g = cv.getContext('2d'); g.font = FONT; g.fillStyle = '#fff';
  const m = g.measureText(c); const inkL = m.actualBoundingBoxLeft, inkR = m.actualBoundingBoxRight; // ink extents from origin
  const ox = 70 - (inkR - inkL) / 2; g.fillText(c, ox, 110); const d = g.getImageData(0, 0, W, H).data;
  const dx = Math.round(cx - 70), dy = Math.round(by - 110);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = d[(y * W + x) * 4 + 3]; if (!a) continue; const X = x + dx, Y = y + dy;
    if (X < 0 || Y < 0 || X >= im.width || Y >= im.height || Y > clipY) continue;
    const i = (Y * im.width + X) * 4, A = a / 255, ba = im.data[i + 3] / 255;
    const oa = A + ba * (1 - A); for (let k = 0; k < 3; k++) im.data[i + k] = Math.round((255 * A + im.data[i + k] * ba * (1 - A)) / (oa || 1));
    im.data[i + 3] = Math.round(oa * 255);
  }
}
function box(im, cx) { const x0 = Math.round(cx - 20); for (let y = 16; y <= 92; y++) for (let x = x0; x < x0 + 40; x++) { if (x < 0 || x >= im.width) continue; const i = (y * im.width + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 0; im.data[i + 3] = 255; } }
const blank = (w, h) => new L.PNG({ width: w, height: h });
const save = (im, name) => { fs.writeFileSync(OUT + name + '.png', L.PNG.sync.write(im)); };

// layout: centers for string with spacing sp, centered at cx0
function layout(str, sp, cx0) { const a = [...str].map(adv); let x = 0; const c = []; a.forEach((w, i) => { c.push(x + w / 2); x += w + sp; }); const tot = x - sp; return c.map(v => v - tot / 2 + cx0); }
// fit spacing to an original final frame: chars + measured glyph centers
function fitSpacing(str, centers) { let best = [1e9]; for (let sp = 0; sp <= 40; sp += 0.25) { const c = layout(str, sp, 0); const off = centers.reduce((s, v, i) => s + v - c[i], 0) / centers.length; const e = c.reduce((s, v, i) => s + (v + off - centers[i]) ** 2, 0); if (e < best[0]) best = [e, sp, off]; } return { sp: best[1], cx0: best[2], rms: Math.sqrt(best[0] / centers.length) }; }

// ---------- synthesized series ----------
// steps: array of index arrays; persist: index whose box stays after word1 done (from step persistFrom)
function synth(prefix, w, h, str, centers, baseline, steps, persistIdx, persistFrom, rise = 26, clipY = 85) {
  const shown = new Set();
  steps.forEach((grp, s) => {
    const n = s + 1;
    for (const v of [1, 2, 3]) {
      const im = blank(w, h);
      if (persistIdx != null && n >= persistFrom) box(im, centers[persistIdx] - 1);
      grp.forEach(i => box(im, centers[i] - 1));
      shown.forEach(i => drawGlyph(im, str[i], centers[i], baseline));
      if (v === 2) grp.forEach(i => drawGlyph(im, str[i], centers[i], baseline + rise, clipY));
      if (v === 3) grp.forEach(i => drawGlyph(im, str[i], centers[i], baseline));
      save(im, `${prefix}_${n}_${v}`);
    }
    grp.forEach(i => shown.add(i));
  });
}
function fitWithin(str, sp0, cx0, xmin, xmax) { let sp = sp0; for (; sp > 0; sp -= 0.5) { const c = layout(str, sp, cx0), a0 = adv(str[0]) / 2, a1 = adv(str[str.length - 1]) / 2; if (c[0] - a0 >= xmin && c[c.length - 1] + a1 <= xmax) break; } return { sp, c: layout(str, sp, cx0) }; }

const report = [];
// DATE: original "DateSTART!" centers from date_10_3
{
  const im = L.read(P + 'date_10_3.rpgmvp'); const cen = glyphs(im).gs.map(g => (g.x0 + g.x1) / 2);
  const f = fitSpacing('DateSTART!', cen); report.push(`Date: espaçamento ${f.sp} rms ${f.rms.toFixed(1)}`);
  const str = [...'EncontroJÁ!']; const { sp, c } = fitWithin(str, f.sp, 224, 14, 434); report.push(`  EncontroJÁ!: espaçamento ${sp}`);
  // original: word1 revealed right-to-left (4 steps), then word2 left-to-right; here 8 + J + (Á!)
  const steps = [[7], [6], [5], [4], [3], [2], [1], [0], [8, 9], [10]];
  synth('date', 448, 120, str, c, 84, steps, 0, 9);
}
// DUNGEON: "DungeonGO!" from dungeon_10_3; word1 left-to-right, last letter of word1 box persists
{
  const im = L.read(P + 'dungeon_10_3.rpgmvp'); const cen = glyphs(im).gs.map(g => (g.x0 + g.x1) / 2);
  const f = fitSpacing('DungeonGO!', cen); report.push(`Dungeon: espaçamento ${f.sp} rms ${f.rms.toFixed(1)}`);
  const str = [...'MasmorraJÁ!']; const { sp, c } = fitWithin(str, f.sp, 226, 8, 446); report.push(`  MasmorraJÁ!: espaçamento ${sp}`);
  const steps = [[0], [1], [2], [3], [4], [5], [6], [7], [8, 9], [10]];
  synth('dungeon', 448, 120, str, c, 84, steps, 7, 9);
}
// TIME UP! -> SEM TEMPO! (static: boxes on first letter and the letter before '!')
{
  const im = L.read(P + 'time_up.rpgmvp'); const cen = glyphs(im).gs.map(g => (g.x0 + g.x1) / 2);
  const f = fitSpacing('TIMEUP!', cen); // space handled as extra gap
  const strO = 'TIME UP!'; let best = [1e9]; for (let sp = 0; sp <= 40; sp += 0.25) { const c = layout(strO, sp, 0).filter((_, i) => strO[i] !== ' '); const off = cen.reduce((s, v, i) => s + v - c[i], 0) / cen.length; const e = c.reduce((s, v, i) => s + (v + off - cen[i]) ** 2, 0); if (e < best[0]) best = [e, sp, off]; }
  report.push(`TIME UP!: espaçamento ${best[1]} rms ${Math.sqrt(best[0] / cen.length).toFixed(1)}`);
  const str = 'SEM TEMPO!'; const { sp, c } = fitWithin([...str], best[1], 224, 10, 438); report.push(`  SEM TEMPO!: espaçamento ${sp}`);
  const out = blank(448, 120); box(out, c[0] - 1); box(out, c[str.length - 2] - 1);
  [...str].forEach((ch, i) => { if (ch !== ' ') drawGlyph(out, ch, c[i], 84); }); save(out, 'time_up');
}

// ---------- substitution series (same letter count, keep cells) ----------
function substitute(file, mapCell, baselineOf) {
  const im = L.read(P + file + '.rpgmvp'); const bx = boxes(im); const { gs } = glyphs(im);
  const inBox = (x, y) => bx.some(b => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
  // group components by cell
  const groups = new Map();
  for (const g of gs) { const cx = (g.x0 + g.x1) / 2; const cell = mapCell(cx); if (!cell) throw new Error(file + ': glifo sem célula em x=' + cx); if (!groups.has(cell)) groups.set(cell, []); groups.get(cell).push(g); }
  const out = blank(im.width, im.height); im.data.copy(out.data);
  for (const [cell, comps] of groups) {
    const y0 = Math.min(...comps.map(c => c.y0)), y1 = Math.max(...comps.map(c => c.y1));
    // erase
    for (const g of comps) for (let y = g.y0 - 1; y <= g.y1 + 1; y++) for (let x = g.x0 - 1; x <= g.x1 + 1; x++) { const i = (y * im.width + x) * 4; if (im.data[i] > 40 || (im.data[i + 3] > 0 && im.data[i + 3] < 200 && !inBox(x, y))) { if (inBox(x, y)) { out.data[i] = out.data[i + 1] = out.data[i + 2] = 0; out.data[i + 3] = 255; } else out.data.fill(0, i, i + 4); } }
    const dy = y0 - cell.top; const clipped = y1 < cell.bot + dy - 1;
    if (cell.to !== ' ') drawGlyph(out, cell.to, cell.cx, cell.base + dy, clipped ? y1 : 1e9);
  }
  save(out, file); return groups.size;
}
// DAY: cells from day_text10 (D a y 0); D stays D, a->i, y->a, 0 stays
{
  const ref = glyphs(L.read(P + 'day_text10.rpgmvp')).gs; // D,a,y,0
  const cells = [['D', 'D'], ['a', 'i'], ['y', 'a'], ['0', '0']].map(([f, t], k) => ({ from: f, to: t, cx: (ref[k].x0 + ref[k].x1) / 2, top: ref[k].y0, bot: ref[k].y1, base: 76 }));
  const mapCell = x => cells.reduce((b, c) => Math.abs(c.cx - x) < Math.abs(b.cx - x) ? c : b);
  for (const f of ['day_text1', 'day_text2', 'day_text2_1', 'day_text3', 'day_text4', 'day_text4_1', 'day_text_5', 'day_text7', 'day_text7_1', 'day_text8', 'day_text9', 'day_text9_1', 'day_text10']) substitute(f, mapCell);
  report.push('Day -> Dia: 13 quadros');
}
// FOUND! -> ACHOU!
{
  const ref = glyphs(L.read(P + 'found.rpgmvp')).gs; const from = 'FOUND!', to = 'ACHOU!';
  const cells = ref.map((g, k) => ({ from: from[k], to: to[k], cx: (g.x0 + g.x1) / 2, top: g.y0, bot: g.y1, base: 84 }));
  // top must be relative to the TARGET glyph: use cap top for all (34)
  const mapCell = x => cells.reduce((b, c) => Math.abs(c.cx - x) < Math.abs(b.cx - x) ? c : b);
  substitute('found', mapCell); report.push('FOUND! -> ACHOU!');
}
console.log(report.join('\n'));
