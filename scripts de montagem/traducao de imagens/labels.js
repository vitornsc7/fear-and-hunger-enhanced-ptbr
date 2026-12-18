const fs = require("fs");
const T = require("./textfix"),
  L = T.L;
const A = "R:/Steam/steamapps/common/Fear & Hunger/www/img/animations/";
const BORDER = 4;
function bboxAlpha(im, x0, y0, x1, y1) {
  let b = [1e9, 1e9, -1, -1];
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++)
      if (im.data[(y * im.width + x) * 4 + 3] > 0) {
        b[0] = Math.min(b[0], x);
        b[1] = Math.min(b[1], y);
        b[2] = Math.max(b[2], x);
        b[3] = Math.max(b[3], y);
      }
  return b;
}
function crop(im, x, y, w, h) {
  const o = new L.PNG({ width: w, height: h });
  for (let r = 0; r < h; r++)
    im.data.copy(
      o.data,
      r * w * 4,
      ((y + r) * im.width + x) * 4,
      ((y + r) * im.width + x + w) * 4,
    );
  return o;
}
function clearRect(im, x, y, w, h) {
  for (let r = y; r < y + h; r++)
    im.data.fill(0, (r * im.width + x) * 4, (r * im.width + x + w) * 4);
}
function blit(dst, src, x, y) {
  for (let r = 0; r < src.height; r++)
    src.data.copy(
      dst.data,
      ((y + r) * dst.width + x) * 4,
      r * src.width * 4,
      (r + 1) * src.width * 4,
    );
}
function widen(box, newW) {
  const o = new L.PNG({ width: newW, height: box.height });
  const iw = box.width - 2 * BORDER;
  for (let y = 0; y < box.height; y++)
    for (let x = 0; x < newW; x++) {
      let sx;
      if (x < BORDER) sx = x;
      else if (x >= newW - BORDER) sx = box.width - (newW - x);
      else sx = BORDER + ((x - BORDER) % iw);
      box.data.copy(
        o.data,
        (y * newW + x) * 4,
        (y * box.width + sx) * 4,
        (y * box.width + sx) * 4 + 4,
      );
    }
  return o;
}
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function doLabel(file, en, pt, out) {
  const im = L.read(A + file + ".rpgmvp");
  const b0 = bboxAlpha(im, 0, 192, 192, 384),
    b1 = bboxAlpha(im, 192, 192, 384, 384);
  const box = crop(im, b0[0], b0[1], b0[2] - b0[0] + 1, b0[3] - b0[1] + 1);
  const blk = crop(im, b1[0], b1[1], b1[2] - b1[0] + 1, b1[3] - b1[1] + 1);
  const W = box.width,
    H = box.height;
  const R = [BORDER, BORDER, W - 2 * BORDER, H - 2 * BORDER];
  const m = T.textMask(box, R, 110);
  const bb = T.bbox(m, W, H);
  const f = T.fit(T.targetAlpha(box, R, 68, 245), W, H, R, en, "Eczar", {
    s: [19, 23, 1],
    x: [bb[0] - 3, bb[0] + 2],
    y: [bb[3] - 2, bb[3] + 3],
  });
  const fg = T.textColor(box, m, 200);
  const dev = T.textMask(box, R, 0, (d, i) => {
    const l = T.lum(d, i);
    return l > 92 || l < 48;
  });
  const md = T.dilate(dev, W, H, 1);
  const src = Buffer.from(box.data);
  for (let y = BORDER; y < H - BORDER; y++)
    for (let x = BORDER; x < W - BORDER; x++) {
      if (!md[y * W + x]) continue;
      for (let t = 0; t < 400; t++) {
        const yy = Math.max(
          BORDER + 1,
          Math.min(H - BORDER - 2, y + Math.round((rnd() - 0.5) * 4)),
        );
        const xx = BORDER + 1 + Math.floor(rnd() * (W - 2 * BORDER - 2));
        if (!md[yy * W + xx]) {
          src.copy(
            box.data,
            (y * W + x) * 4,
            (yy * W + xx) * 4,
            (yy * W + xx) * 4 + 4,
          );
          break;
        }
      }
    }
  const tw = T.measure(pt, "Eczar", f.size),
    margin = Math.round((W - 2 * BORDER - T.measure(en, "Eczar", f.size)) / 2);
  const newW = Math.max(W, Math.round(tw + 2 * margin + 2 * BORDER));
  const nb = widen(box, newW),
    nk = widen(blk, newW);
  const cx0 = (b0[0] + b0[2]) / 2,
    cx1 = (b1[0] + b1[2]) / 2;
  const nx0 = Math.round(cx0 - newW / 2),
    nx1 = Math.round(cx1 - newW / 2);
  if (nx0 < 192 * 0 + 1 || nx0 + newW > 191 || nx1 < 193 || nx1 + newW > 383)
    throw new Error("não cabe na célula: " + newW);
  const tx = (newW - tw) / 2,
    ty = f.y;
  const win = [0, 0, newW, H];
  T.paint(
    nb,
    T.renderAlpha(newW, H, pt, "Eczar", f.size, tx + 2, ty + 2, { win }),
    [9, 7, 7],
  );
  T.paint(nb, T.renderAlpha(newW, H, pt, "Eczar", f.size, tx, ty, { win }), fg);
  clearRect(im, b0[0], b0[1], W, H);
  clearRect(im, b1[0], b1[1], blk.width, blk.height);
  blit(im, nb, nx0, b0[1]);
  blit(im, nk, nx1, b1[1]);
  fs.writeFileSync(out, L.PNG.sync.write(im));
  console.log(
    file,
    en,
    "->",
    pt,
    JSON.stringify(f),
    "cor",
    fg,
    "caixa",
    W,
    "->",
    newW,
  );
}
doLabel("bugs1", "Ambush!", "Emboscada!", "out/bugs1.png");
doLabel("bugs2", "Just guard!", "Defesa perfeita!", "out/bugs2.png");
