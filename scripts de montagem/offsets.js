// For each image modified by BOTH widescreen and PTBR: find where the original image sits inside the widescreen one
const fs = require('fs'), path = require('path');
const { PNG } = require('pngjs');
const ROOT = process.argv[2];
const KEY = Buffer.from('d41d8cd98f00b204e9800998ecf8427e', 'hex');
const dec = f => { const b = Buffer.from(fs.readFileSync(f).subarray(16)); for (let i = 0; i < 16; i++) b[i] ^= KEY[i]; return PNG.sync.read(b); };
const W = path.join(ROOT, 'PATCHES/Fear & Hunger Widescreen Mod/www/img');
const T = path.join(ROOT, 'PATCHES/Tradução PTBR/www/img');
const G = path.join(ROOT, 'www/img');

function diffAt(o, w, ox, oy, step) {
  let d = 0, n = 0;
  for (let y = 0; y < o.height; y += step) for (let x = 0; x < o.width; x += step) {
    const wx = x + ox, wy = y + oy;
    const i = (y * o.width + x) * 4;
    let wr = 0, wg = 0, wb = 0, wa = 0;
    if (wx >= 0 && wy >= 0 && wx < w.width && wy < w.height) { const j = (wy * w.width + wx) * 4; wr = w.data[j]; wg = w.data[j+1]; wb = w.data[j+2]; wa = w.data[j+3]; }
    const oa = o.data[i+3];
    // compare premultiplied
    d += Math.abs(o.data[i]*oa - wr*wa)/255 + Math.abs(o.data[i+1]*oa - wg*wa)/255 + Math.abs(o.data[i+2]*oa - wb*wa)/255 + Math.abs(oa - wa);
    n++;
  }
  return d / n;
}
const res = {};
for (const sub of fs.readdirSync(W)) {
  for (const f of fs.readdirSync(path.join(W, sub))) {
    const name = f.replace(/\.rpgmvp$/, '');
    if (!fs.existsSync(path.join(T, sub, name + '.png'))) continue;
    const o = dec(path.join(G, sub, f)), w = dec(path.join(W, sub, f));
    const t = PNG.sync.read(fs.readFileSync(path.join(T, sub, name + '.png')));
    const same = Buffer.compare(PNG.sync.write(t), PNG.sync.write(o)) === 0 || Buffer.compare(t.data, o.data) === 0;
    if (same) continue; // PTBR didn't change -> keep widescreen
    let best = [1e9, 0, 0];
    // coarse search
    for (let oy = -50; oy <= w.height - o.height + 50; oy += 2) for (let ox = -50; ox <= w.width - o.width + 50; ox += 2) {
      const d = diffAt(o, w, ox, oy, 8); if (d < best[0]) best = [d, ox, oy];
    }
    let fine = best;
    for (let oy = best[2] - 2; oy <= best[2] + 2; oy++) for (let ox = best[1] - 2; ox <= best[1] + 2; ox++) {
      const d = diffAt(o, w, ox, oy, 2); if (d < fine[0]) fine = [d, ox, oy];
    }
    res[sub + '/' + name] = { orig: [o.width, o.height], wide: [w.width, w.height], ox: fine[1], oy: fine[2], err: +fine[0].toFixed(2) };
    console.log(sub + '/' + name, JSON.stringify(res[sub + '/' + name]));
  }
}
fs.writeFileSync(path.join(__dirname, 'offsets.json'), JSON.stringify(res, null, 1));
