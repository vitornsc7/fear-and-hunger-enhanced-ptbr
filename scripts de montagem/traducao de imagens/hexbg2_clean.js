const fs = require("fs");
const T = require("./textfix"),
  L = T.L,
  S = require("./styled");
const D =
  "R:/Steam/steamapps/common/Fear & Hunger/PATCHES/Tradução PTBR + Widescreen (mesclado)/imagens para traduzir (PNG)/pictures/";
const src = L.read(D + "the_hexen_bg2.png"),
  cln = L.read(D + "the_hexen_bg2-cleaned.png");
const W = src.width,
  H = src.height,
  G = 3;
const layers = (im) => {
  const A = new L.PNG({ width: W, height: H }),
    B = new L.PNG({ width: W, height: H });
  for (let i = 0; i < W * H * 4; i += 4) {
    const a = im.data[i + 3];
    for (let c = 0; c < 3; c++) {
      A.data[i + c] = Math.min(
        255,
        Math.round(((im.data[i + c] * a) / 255) * G),
      );
      B.data[i + c] = Math.min(255, a * G);
    }
    A.data[i + 3] = B.data[i + 3] = 255;
  }
  return [A, B];
};
const [Ao, Bo] = layers(src),
  [A, B] = layers(cln);
const LAB = [
  ["Endless", "Infinito", 385, 100, 468, 120, "right"],
  ["Domination", "Dominação", 228, 222, 355, 244, "right"],
  ["Torment", "Tormento", 245, 470, 335, 490, "right"],
  ["Enlightenment", "Esclarecimento", 312, 598, 470, 620, "right"],
];
const wins = [];
for (const [en, pt, x0, y0, x1, y1, align] of LAB) {
  const h = y1 - y0,
    pad = 6,
    win = [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, h + 2 * pad];
  const f = S.fitLabel(Ao, win, en, "Eczar", {
    s: [Math.round(h * 0.8), Math.round(h * 1.4)],
    x: [x0 - 4, x0 + 4],
    y: [y1 - 6, y1 + 3],
    step: 2,
  });
  const a0 = T.renderAlpha(W, H, en, "Eczar", f.size, f.x, f.y, { win });
  const kB = S.fitKernel(Bo, win, a0).K;
  const wEn = T.measure(en, "Eczar", f.size),
    wPt = T.measure(pt, "Eczar", f.size);
  const nx = align === "right" ? f.x + wEn - wPt : f.x;
  const ex0 = Math.floor(Math.min(f.x, nx)) - 6,
    ex1 = Math.ceil(Math.max(f.x + wEn, nx + wPt)) + 2,
    ey0 = Math.floor(f.y - f.size * 0.85) - 5,
    ey1 = Math.ceil(f.y + f.size * 0.32) + 5;
  const w2 = [ex0 - 4, ey0 - 4, ex1 - ex0 + 9, ey1 - ey0 + 9];
  wins.push(w2);
  const an = T.renderAlpha(W, H, pt, "Eczar", f.size, nx, f.y, { win: w2 });
  const ww = w2[2],
    hh = w2[3];
  const a = new Float32Array(an.length);
  let sd = en.length * 977;
  const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const rowM = [];
  for (let y = 0; y < hh; y++) rowM.push(0.7 + 0.5 * rr());
  for (let y = 0; y < hh; y++)
    for (let x = 0; x < ww; x++) {
      let m = 0,
        n = 0;
      for (let d = -4; d <= 4; d++) {
        const X = x + d;
        if (X < 0 || X >= ww) continue;
        m += an[y * ww + X];
        n++;
      }
      a[y * ww + x] = Math.min(
        1,
        (0.55 * an[y * ww + x] + (0.6 * m) / n) * rowM[y],
      );
    }
  S.applyEffect(A, w2, a, f.K);
  S.applyEffect(B, w2, a, kB);
  console.log(en, "->", pt, "tam", f.size, "x", f.x, "y", f.y);
}
const out = new L.PNG({ width: W, height: H });
cln.data.copy(out.data);
const TEAL = [72, 243, 222];
const inWin = (k) => {
  const x = k % W,
    y = (k / W) | 0;
  return wins.some(
    (w) => x >= w[0] && y >= w[1] && x < w[0] + w[2] && y < w[1] + w[3],
  );
};
for (let i = 0; i < W * H * 4; i += 4) {
  if (!inWin(i / 4)) continue;
  const na = B.data[i] / G,
    ca = cln.data[i + 3];
  if (na <= ca + 0.5) continue;
  const t = ca / na;
  out.data[i + 3] = Math.round(na);
  for (let c = 0; c < 3; c++)
    out.data[i + c] = Math.round(cln.data[i + c] * t + TEAL[c] * (1 - t));
}
fs.writeFileSync("out/the_hexen_bg2.png", L.PNG.sync.write(out));
for (const [n, img] of [
  ["o", src],
  ["n", out],
]) {
  const p = new L.PNG({ width: W, height: H });
  for (let i = 0; i < W * H * 4; i += 4) {
    const a = Math.min(1, (img.data[i + 3] / 255) * 3);
    for (let c = 0; c < 3; c++)
      p.data[i + c] = Math.round(30 * (1 - a) + img.data[i + c] * a);
    p.data[i + 3] = 255;
  }
  fs.writeFileSync("view/bg2" + n + ".png", L.PNG.sync.write(p));
}
