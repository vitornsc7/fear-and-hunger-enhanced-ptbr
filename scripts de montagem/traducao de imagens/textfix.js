const L = require("./lib");
const { GlobalFonts, createCanvas } = require("@napi-rs/canvas");
GlobalFonts.registerFromPath(
  "R:/Steam/steamapps/common/Fear & Hunger/www/fonts/Eczar-Regular.ttf",
  "Eczar",
);

const lum = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

function textMask(img, rect, thr, pred) {
  const [rx, ry, rw, rh] = rect,
    m = new Uint8Array(img.width * img.height);
  for (let y = ry; y < ry + rh; y++)
    for (let x = rx; x < rx + rw; x++) {
      const i = (y * img.width + x) * 4;
      if (
        pred ? pred(img.data, i) : img.data[i + 3] > 0 && lum(img.data, i) > thr
      )
        m[y * img.width + x] = 1;
    }
  return m;
}
function dilate(m, W, H, r) {
  const o = new Uint8Array(m.length);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (m[y * W + x])
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++) {
            const X = x + dx,
              Y = y + dy;
            if (X >= 0 && Y >= 0 && X < W && Y < H) o[Y * W + X] = 1;
          }
  return o;
}
function bbox(m, W, H) {
  let b = [1e9, 1e9, -1, -1];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (m[y * W + x]) {
        b[0] = Math.min(b[0], x);
        b[1] = Math.min(b[1], y);
        b[2] = Math.max(b[2], x);
        b[3] = Math.max(b[3], y);
      }
  return b;
}
function erase(img, m, offsets, allow) {
  const W = img.width,
    src = Buffer.from(img.data);
  for (let y = 0; y < img.height; y++)
    for (let x = 0; x < W; x++) {
      if (!m[y * W + x]) continue;
      for (const [dx, dy] of offsets) {
        const X = x + dx,
          Y = y + dy;
        if (X < 0 || Y < 0 || X >= W || Y >= img.height || m[Y * W + X])
          continue;
        if (
          allow &&
          !(
            X >= allow[0] &&
            Y >= allow[1] &&
            X < allow[0] + allow[2] &&
            Y < allow[1] + allow[3]
          )
        )
          continue;
        src.copy(
          img.data,
          (y * W + x) * 4,
          (Y * W + X) * 4,
          (Y * W + X) * 4 + 4,
        );
        break;
      }
    }
}
const _cv = {};
function renderAlpha(W, H, text, font, size, x, y, opts = {}) {
  const ox = opts.win ? opts.win[0] : 0,
    oy = opts.win ? opts.win[1] : 0;
  if (opts.win) {
    W = opts.win[2];
    H = opts.win[3];
    x -= ox;
    y -= oy;
  }
  const key = W + "x" + H;
  const c = _cv[key] || (_cv[key] = createCanvas(W, H));
  const g = c.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  g.letterSpacing = "0px";
  g.fillStyle = "#fff";
  g.font = `${opts.weight || ""} ${size}px ${font}`.trim();
  g.textBaseline = "alphabetic";
  if (opts.letterSpacing) g.letterSpacing = opts.letterSpacing + "px";
  g.save();
  g.translate(x, y);
  if (opts.sx) g.scale(opts.sx, 1);
  g.textAlign = opts.align || "left";
  g.fillText(text, 0, 0);
  g.restore();
  const d = g.getImageData(0, 0, W, H).data,
    a = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) a[i] = d[i * 4 + 3] / 255;
  return a;
}
function measure(text, font, size, opts = {}) {
  const g = createCanvas(10, 10).getContext("2d");
  g.font = `${opts.weight || ""} ${size}px ${font}`.trim();
  if (opts.letterSpacing) g.letterSpacing = opts.letterSpacing + "px";
  return g.measureText(text).width * (opts.sx || 1);
}
function targetAlpha(img, rect, bgL, fgL) {
  const W = img.width,
    a = new Float32Array(W * img.height);
  const [rx, ry, rw, rh] = rect;
  for (let y = ry; y < ry + rh; y++)
    for (let x = rx; x < rx + rw; x++) {
      const i = (y * W + x) * 4;
      a[y * W + x] = Math.max(
        0,
        Math.min(1, (lum(img.data, i) - bgL) / (fgL - bgL)),
      );
    }
  return a;
}
function fit(target, W, H, rect, text, font, ranges, opts = {}) {
  const [rx, ry, rw, rh] = rect;
  const o2 = Object.assign({}, opts, { win: rect });
  const score = (s, x, y) => {
    const a = renderAlpha(W, H, text, font, s, x, y, o2);
    let e = 0;
    for (let yy = 0; yy < rh; yy++)
      for (let xx = 0; xx < rw; xx++) {
        const d = a[yy * rw + xx] - target[(yy + ry) * W + xx + rx];
        e += d * d;
      }
    return e;
  };
  let best = [1e18];
  for (let s = ranges.s[0]; s <= ranges.s[1]; s += ranges.s[2] || 1)
    for (let x = ranges.x[0]; x <= ranges.x[1]; x += 1)
      for (let y = ranges.y[0]; y <= ranges.y[1]; y += 1) {
        const e = score(s, x, y);
        if (e < best[0]) best = [e, s, x, y];
      }
  let [e, s, x, y] = best;
  for (let ds = -0.75; ds <= 0.75; ds += 0.25)
    for (let dx = -0.75; dx <= 0.75; dx += 0.25)
      for (let dy = -0.75; dy <= 0.75; dy += 0.25) {
        const e2 = score(s + ds, x + dx, y + dy);
        if (e2 < best[0]) best = [e2, s + ds, x + dx, y + dy];
      }
  return { err: best[0], size: best[1], x: best[2], y: best[3] };
}
function paint(img, alpha, color, win) {
  for (let k = 0; k < alpha.length; k++) {
    const a = alpha[k];
    if (!a) continue;
    const i = win
      ? (((k / win[2]) | 0) + win[1]) * img.width * 4 +
        ((k % win[2]) + win[0]) * 4
      : k * 4;
    for (let c = 0; c < 3; c++)
      img.data[i + c] = Math.round(img.data[i + c] * (1 - a) + color[c] * a);
    img.data[i + 3] = Math.max(img.data[i + 3], Math.round(255 * a));
  }
}
function textColor(img, m, minL) {
  let s = [0, 0, 0],
    n = 0;
  for (let k = 0; k < m.length; k++)
    if (m[k]) {
      const i = k * 4;
      if (lum(img.data, i) >= minL) {
        s[0] += img.data[i];
        s[1] += img.data[i + 1];
        s[2] += img.data[i + 2];
        n++;
      }
    }
  return s.map((v) => Math.round(v / n));
}
module.exports = {
  L,
  lum,
  textMask,
  dilate,
  bbox,
  erase,
  renderAlpha,
  measure,
  targetAlpha,
  fit,
  paint,
  textColor,
};
