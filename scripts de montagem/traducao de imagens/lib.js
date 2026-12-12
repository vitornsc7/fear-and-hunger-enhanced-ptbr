const fs = require('fs');
const { PNG } = require('pngjs');
const KEY = Buffer.from('d41d8cd98f00b204e9800998ecf8427e', 'hex');
const HEADER = Buffer.from('5250474d56000000000301000000000000', 'hex').subarray(0, 16); // "RPGMV\0\0\0" + ver 000301 + pad

function decryptBuf(b) { b = Buffer.from(b.subarray(16)); for (let i = 0; i < 16; i++) b[i] ^= KEY[i]; return b; }
function encryptBuf(png) { const b = Buffer.from(png); for (let i = 0; i < 16; i++) b[i] ^= KEY[i]; return Buffer.concat([HEADER, b]); }
function read(f) { let b = fs.readFileSync(f); if (f.endsWith('.rpgmvp')) b = decryptBuf(b); return PNG.sync.read(b); }

// bilinear sample with premultiplied alpha
function sample(img, x, y, out) {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  let r = 0, g = 0, b = 0, a = 0;
  for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
    const px = x0 + dx, py = y0 + dy;
    if (w === 0 || px < 0 || py < 0 || px >= img.width || py >= img.height) continue;
    const i = (py * img.width + px) * 4, al = img.data[i + 3] * w;
    r += img.data[i] * al; g += img.data[i + 1] * al; b += img.data[i + 2] * al; a += al;
  }
  out[0] = a ? r / a : 0; out[1] = a ? g / a : 0; out[2] = a ? b / a : 0; out[3] = a;
  return out;
}
// place src into a new W x H canvas: dest(X,Y) = src((X-ox)/s, (Y-oy)/s)
function transform(src, W, H, s, ox, oy) {
  const o = new PNG({ width: W, height: H }); const t = [0, 0, 0, 0];
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    const j = (Y * W + X) * 4;
    if (s === 1) {
      const x = X - ox, y = Y - oy;
      if (x < 0 || y < 0 || x >= src.width || y >= src.height) continue;
      src.data.copy(o.data, j, (y * src.width + x) * 4, (y * src.width + x) * 4 + 4);
    } else {
      // sample at pixel centers
      sample(src, (X + 0.5 - ox) / s - 0.5, (Y + 0.5 - oy) / s - 0.5, t);
      o.data[j] = Math.round(t[0]); o.data[j + 1] = Math.round(t[1]); o.data[j + 2] = Math.round(t[2]); o.data[j + 3] = Math.round(t[3]);
    }
  }
  return o;
}
function err(a, b, step = 3) {
  let d = 0, n = 0;
  for (let y = 0; y < a.height; y += step) for (let x = 0; x < a.width; x += step) {
    const i = (y * a.width + x) * 4, aa = a.data[i + 3], ba = b.data[i + 3];
    for (let c = 0; c < 3; c++) d += Math.abs(a.data[i + c] * aa - b.data[i + c] * ba) / 255;
    d += Math.abs(aa - ba); n++;
  }
  return d / n;
}
module.exports = { read, decryptBuf, encryptBuf, transform, err, PNG, KEY };
