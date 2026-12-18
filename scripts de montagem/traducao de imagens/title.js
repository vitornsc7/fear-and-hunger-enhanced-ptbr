const fs = require("fs");
const T = require("./textfix"),
  L = T.L;
const im = L.read(
  "R:/Steam/steamapps/common/Fear & Hunger/www/img/titles2/title2.rpgmvp",
);
const W = im.width,
  H = im.height;
function vfill(x0, y0, x1, y1) {
  for (let x = x0; x <= x1; x++) {
    const a = (y0 - 1) * W + x,
      b = (y1 + 1) * W + x,
      a2 = (y0 - 2) * W + x,
      b2 = (y1 + 2) * W + x;
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0 + 1) / (y1 - y0 + 2),
        i = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        const A = (im.data[a * 4 + c] + im.data[a2 * 4 + c]) / 2,
          B = (im.data[b * 4 + c] + im.data[b2 * 4 + c]) / 2;
        im.data[i + c] = Math.round(A * (1 - t) + B * t);
      }
    }
  }
}
function soft(a, w, h) {
  const o = new Float32Array(a.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0,
        n = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx,
            Y = y + dy;
          if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
          const k = dx && dy ? 1 : dx || dy ? 2 : 4;
          s += a[Y * w + X] * k;
          n += k;
        }
      o[y * w + x] = Math.min(1, 0.55 * a[y * w + x] + (0.45 * s) / n);
    }
  return o;
}
function put(text, size, x, y, color, win, bold) {
  let r = T.renderAlpha(W, H, text, "Eczar", size, x, y, { win });
  if (bold) {
    const r2 = T.renderAlpha(W, H, text, "Eczar", size, x + bold, y, { win });
    r = r.map((v, i) => Math.max(v, r2[i]));
  }
  const a = soft(r, win[2], win[3]);
  T.paint(im, a, color, win);
}
vfill(228, 32, 312, 46);
put(
  "Versão 1.4.1",
  14.5,
  228.5,
  43.5,
  [214, 212, 212],
  [220, 26, 140, 26],
  0.5,
);
const en = "© 2021 Miro Haverinen. All rights reserved.",
  pt = "© 2021 Miro Haverinen. Todos os direitos reservados.";
const xEnd = 783.25 + T.measure(en, "Eczar", 14),
  wpt = T.measure(pt, "Eczar", 14);
const x0 = Math.floor(xEnd - wpt) - 3;
vfill(Math.min(x0, 781), 693, 1049, 709);
put(
  pt,
  14,
  xEnd - wpt,
  704.5,
  [203, 203, 203],
  [x0 - 6, 688, 1060 - (x0 - 6), 26],
  0.3,
);
fs.writeFileSync("out/title2.png", L.PNG.sync.write(im));
console.log("início do copyright", x0);
