const T = require("./textfix"),
  L = T.L;
const KR = +(process.env.KR || 4);
const GR = +(process.env.GR || 4);
const NK = (2 * KR + 1) ** 2;

function solve(A, b) {
  const n = b.length;
  A = A.map((r) => Float64Array.from(r));
  b = Float64Array.from(b);
  for (let i = 0; i < n; i++) A[i][i] += 1e-3;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++)
      if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    [b[c], b[p]] = [b[p], b[c]];
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / A[c][c];
      if (!f) continue;
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i];
    for (let k = i + 1; k < n; k++) s -= A[i][k] * x[k];
    x[i] = s / A[i][i];
  }
  return x;
}
function feats(a, w, h, x, y, out) {
  let j = 0;
  for (let dy = -KR; dy <= KR; dy++)
    for (let dx = -KR; dx <= KR; dx++) {
      const X = x + dx,
        Y = y + dy;
      out[j++] = X < 0 || Y < 0 || X >= w || Y >= h ? 0 : a[Y * w + X];
    }
  out[j++] = 1;
  out[j++] = x / w;
  out[j++] = y / h;
  return out;
}
function fitKernel(img, win, a) {
  const [wx, wy, w, h] = win,
    n = NK + 3,
    f = new Float64Array(n);
  const AtA = Array.from({ length: n }, () => new Float64Array(n)),
    Atb = [new Float64Array(n), new Float64Array(n), new Float64Array(n)];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      feats(a, w, h, x, y, f);
      const i = ((y + wy) * img.width + x + wx) * 4;
      for (let p = 0; p < n; p++) {
        if (!f[p]) continue;
        for (let q = 0; q < n; q++) AtA[p][q] += f[p] * f[q];
        for (let c = 0; c < 3; c++) Atb[c][p] += f[p] * img.data[i + c];
      }
    }
  const K = [0, 1, 2].map((c) => solve(AtA, Atb[c]));
  let err = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      feats(a, w, h, x, y, f);
      const i = ((y + wy) * img.width + x + wx) * 4;
      for (let c = 0; c < 3; c++) {
        let v = 0;
        for (let p = 0; p < n; p++) v += K[c][p] * f[p];
        err += (v - img.data[i + c]) ** 2;
      }
    }
  return { err, K };
}
function fitLabel(img, win, text, font, ranges, opts = {}) {
  let best = { err: 1e18 };
  const tryOne = (s, x, y) => {
    const a = T.renderAlpha(
      img.width,
      img.height,
      text,
      font,
      s,
      x,
      y,
      Object.assign({}, opts, { win }),
    );
    const r = fitKernel(img, win, a);
    if (r.err < best.err) best = { err: r.err, K: r.K, size: s, x, y };
  };
  const st = ranges.step || 1;
  for (let s = ranges.s[0]; s <= ranges.s[1]; s += st)
    for (let x = ranges.x[0]; x <= ranges.x[1]; x += st)
      for (let y = ranges.y[0]; y <= ranges.y[1]; y += st) tryOne(s, x, y);
  if (st > 1) {
    const c = best;
    for (let s = c.size - 1; s <= c.size + 1; s++)
      for (let x = c.x - 1; x <= c.x + 1; x++)
        for (let y = c.y - 1; y <= c.y + 1; y++) tryOne(s, x, y);
  }
  const b0 = best;
  for (let ds = -0.5; ds <= 0.5; ds += 0.25)
    for (let dx = -0.5; dx <= 0.5; dx += 0.25)
      for (let dy = -0.5; dy <= 0.5; dy += 0.25)
        tryOne(b0.size + ds, b0.x + dx, b0.y + dy);
  return best;
}
function applyEffect(img, win, a, K, mask) {
  const [wx, wy, w, h] = win,
    f = new Float64Array(NK + 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      feats(a, w, h, x, y, f);
      const i = ((y + wy) * img.width + x + wx) * 4;
      for (let c = 0; c < 3; c++) {
        let v = 0;
        for (let p = 0; p < NK; p++) v += K[c][p] * f[p];
        img.data[i + c] = Math.max(
          0,
          Math.min(255, Math.round(img.data[i + c] + v)),
        );
      }
    }
}
function vfill(img, x0, y0, x1, y1) {
  const W = img.width,
    d = img.data;
  for (let x = x0; x <= x1; x++) {
    const a = (y0 - 1) * W + x,
      a2 = (y0 - 2) * W + x,
      b = (y1 + 1) * W + x,
      b2 = (y1 + 2) * W + x;
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0 + 1) / (y1 - y0 + 2),
        i = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        const A = (d[a * 4 + c] + d[a2 * 4 + c]) / 2,
          B = (d[b * 4 + c] + d[b2 * 4 + c]) / 2;
        d[i + c] = Math.round(A * (1 - t) + B * t);
      }
    }
  }
}
function tfill(img, x0, y0, x1, y1, feather = 3) {
  const W = img.width,
    d = img.data,
    h = y1 - y0 + 1,
    src = Buffer.from(d),
    orig0 = Buffer.from(d);
  vfill(img, x0, y0, x1, y1);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const sy = y - h - 2 >= 2 ? y - h - 2 : y + h + 2;
      const i = (y * W + x) * 4,
        j = (sy * W + x) * 4;
      let m = [0, 0, 0],
        n = 0;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          const k = ((sy + dy) * W + x + dx) * 4;
          for (let c = 0; c < 3; c++) m[c] += src[k + c];
          n++;
        }
      for (let c = 0; c < 3; c++)
        d[i + c] = Math.max(
          0,
          Math.min(
            255,
            Math.round(
              d[i + c] + Math.max(-GR, Math.min(GR, src[j + c] - m[c] / n)),
            ),
          ),
        );
    }
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const e = Math.min(x - x0, x1 - x, y - y0, y1 - y);
      if (e >= feather) continue;
      const w = (e + 1) / (feather + 1),
        i = (y * W + x) * 4;
      for (let c = 0; c < 3; c++)
        d[i + c] = Math.round(d[i + c] * w + orig0[i + c] * (1 - w));
    }
}
module.exports = { fitKernel, fitLabel, applyEffect, vfill, tfill, NK };
function hfill(img, x0, y0, x1, y1) {
  const W = img.width,
    d = img.data;
  for (let y = y0; y <= y1; y++) {
    const a = y * W + x0 - 1,
      a2 = y * W + x0 - 3,
      b = y * W + x1 + 1,
      b2 = y * W + x1 + 3;
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0 + 1) / (x1 - x0 + 2),
        i = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        const A = (d[a * 4 + c] + d[a2 * 4 + c]) / 2,
          B = (d[b * 4 + c] + d[b2 * 4 + c]) / 2;
        d[i + c] = Math.round(A * (1 - t) + B * t);
      }
    }
  }
}
module.exports.hfill = hfill;
