// Compare images across: game, widescreen, arabic, ptbr, grammar
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = process.argv[2];
const KEY = Buffer.from('d41d8cd98f00b204e9800998ecf8427e', 'hex');
const P = {
  game: path.join(ROOT, 'www/img'),
  wide: path.join(ROOT, 'PATCHES/Fear & Hunger Widescreen Mod/www/img'),
  arab: path.join(ROOT, 'PATCHES/Tradução Arábe/img'),
  ptbr: path.join(ROOT, 'PATCHES/Tradução PTBR/www/img'),
  gram: path.join(ROOT, 'PATCHES/fnhgrammarpatch/img'),
};
function decrypt(buf) {
  const b = Buffer.from(buf.subarray(16));
  for (let i = 0; i < 16; i++) b[i] ^= KEY[i];
  return b;
}
function load(src, rel) {
  if (src === 'ptbr') {
    const f = path.join(P.ptbr, rel + '.png');
    return fs.existsSync(f) ? fs.readFileSync(f) : null;
  }
  const f = path.join(P[src], rel + '.rpgmvp');
  return fs.existsSync(f) ? decrypt(fs.readFileSync(f)) : null;
}
const dim = b => b ? `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` : '-';
const h = b => b ? crypto.createHash('md5').update(b).digest('hex').slice(0, 8) : null;

const names = new Set();
for (const [src, dir] of Object.entries(P)) {
  if (!fs.existsSync(dir)) continue;
  for (const sub of fs.readdirSync(dir)) {
    const d = path.join(dir, sub);
    if (!fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d)) {
      const m = f.match(/^(.*)\.(rpgmvp|png)$/);
      if (m && (src !== 'game')) names.add(sub + '/' + m[1]);
    }
  }
}
const rows = [];
for (const rel of [...names].sort()) {
  const r = { rel };
  for (const s of Object.keys(P)) { const b = load(s, rel); r[s] = b; }
  rows.push(r);
}
const out = [];
let stats = { ptbrChanged: 0, ptbrSame: 0, ptbrMissingInGame: 0 };
for (const r of rows) {
  const g = h(r.game);
  const tag = s => !r[s] ? '.' : (h(r[s]) === g ? '=' : 'M');
  if (r.ptbr) { if (!r.game) stats.ptbrMissingInGame++; else if (h(r.ptbr) === g) stats.ptbrSame++; else stats.ptbrChanged++; }
  out.push([r.rel, 'game:' + dim(r.game), 'wide:' + tag('wide') + dim(r.wide), 'arab:' + tag('arab') + dim(r.arab), 'ptbr:' + tag('ptbr') + dim(r.ptbr), 'gram:' + tag('gram')].join('\t'));
}
fs.writeFileSync(path.join(__dirname, 'images.tsv'), out.join('\n'));
console.log(stats);
// interesting rows: modified by any of wide/arab/ptbr
console.log(out.filter(l => /\t(wide|arab|ptbr):M/.test(l)).join('\n'));
