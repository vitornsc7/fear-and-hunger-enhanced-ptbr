const fs = require("fs");
const T = require("./textfix"),
  L = T.L,
  S = require("./styled");
const src = L.read(
  "R:/Steam/steamapps/common/Fear & Hunger/www/img/pictures/the_hexen_bg2.rpgmvp",
);
const W = src.width,
  H = src.height;
const G = 3;
const A = new L.PNG({ width: W, height: H }),
  B = new L.PNG({ width: W, height: H });
for (let i = 0; i < W * H * 4; i += 4) {
  const a = src.data[i + 3];
  for (let c = 0; c < 3; c++) {
    A.data[i + c] = Math.min(
      255,
      Math.round(((src.data[i + c] * a) / 255) * G),
    );
    B.data[i + c] = Math.min(255, a * G);
  }
  A.data[i + 3] = B.data[i + 3] = 255;
}
const LAB = [
  ["Endless", "Infinito", 385, 100, 468, 120, "right", 2],
  ["Domination", "Dominação", 228, 222, 355, 244, "right", 0],
  ["Torment", "Tormento", 245, 470, 335, 490, "right", 0],
  ["Enlightenment", "Esclarecimento", 312, 598, 470, 620, "right", 0],
];
const Ao = L.PNG.sync.read(L.PNG.sync.write(A)),
  Bo = L.PNG.sync.read(L.PNG.sync.write(B));
const wins = [];
for (const [en, pt, x0, y0, x1, y1, align, mr] of LAB) {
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
    ex1 = Math.ceil(Math.max(f.x + wEn, nx + wPt)) + mr,
    ey0 = Math.floor(f.y - f.size * 0.85) - 5,
    ey1 = Math.ceil(f.y + f.size * 0.32) + 5;
  for (const img of [A, B]) S.tfill(img, ex0, ey0, ex1, ey1, 4);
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
src.data.copy(out.data);
const inWin = (k) => {
  const x = k % W,
    y = (k / W) | 0;
  return wins.some(
    (w) => x >= w[0] && y >= w[1] && x < w[0] + w[2] && y < w[1] + w[3],
  );
};
const TEAL = [72, 243, 222];
for (let i = 0; i < W * H * 4; i += 4) {
  if (!inWin(i / 4) || src.data[i + 3] * G >= 250) continue;
  const a = B.data[i] / G;
  out.data[i + 3] = Math.round(a);
  for (let c = 0; c < 3; c++) out.data[i + c] = TEAL[c];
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
