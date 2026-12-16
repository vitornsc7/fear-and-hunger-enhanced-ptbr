const fs = require('fs'), path = require('path');
let canvas;
try { canvas = require('@napi-rs/canvas'); } catch (e) { console.error('Falta a biblioteca de imagens. Rode nesta pasta: npm install --no-save @napi-rs/canvas'); process.exit(1); }
const { createCanvas, loadImage } = canvas;

const JOGO = (function () {
  for (let d = __dirname; ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, 'Game.exe')) && fs.existsSync(path.join(d, 'www', 'index.html'))) return path.join(d, 'www');
    if (path.dirname(d) === d) throw new Error('Pasta do jogo (Game.exe + www/index.html) não encontrada acima de ' + __dirname);
  }
})();
const PAREDE_MIN = 0.45, RAIO = 5, T = 48, AREA_MIN = 12;
const CHAVE = Buffer.from('d41d8cd98f00b204e9800998ecf8427e', 'hex');
const ler = f => JSON.parse(fs.readFileSync(path.join(JOGO, 'data', f), 'utf8'));
const DIRS = [[0, 1, 1, 8], [-1, 0, 2, 4], [1, 0, 4, 2], [0, -1, 8, 1]];

const tilesets = ler('Tilesets.json'), info = ler('MapInfos.json'), sis = ler('System.json');
const mapas = {};
for (const f of fs.readdirSync(path.join(JOGO, 'data'))) if (/^Map\d+\.json$/.test(f)) mapas[+f.slice(3, -5)] = ler(f);

const CELULAS = (function () {
  const f = path.join(JOGO, 'js/plugins/PTBR_Colisao.js'); if (!fs.existsSync(f)) return {};
  const s = fs.readFileSync(f, 'utf8'), i = s.indexOf('{', s.indexOf('CELULAS =')); return Function('return ' + s.slice(i, s.indexOf('};', i) + 1))();
})();

const entradas = {};
const entra = (m, x, y) => (entradas[m] = entradas[m] || new Set()).add(x + ',' + y);
entra(sis.startMapId, sis.startX, sis.startY);
const lista = l => l.forEach(c => { if (c.code === 201 && c.parameters[0] === 0) entra(c.parameters[1], c.parameters[2], c.parameters[3]); });
for (const m of Object.values(mapas)) m.events.forEach(e => e && e.pages.forEach(p => lista(p.list)));
ler('CommonEvents.json').forEach(e => e && lista(e.list));
ler('Troops.json').forEach(e => e && e.pages.forEach(p => lista(p.list)));

function abrir(id) {
  const m = mapas[id], fl = tilesets[m.tilesetId].flags, w = m.width, h = m.height;
  const tile = (x, y, z) => x < 0 || y < 0 || x >= w || y >= h ? 0 : m.data[(z * h + y) * w + x];
  const bloq = new Set((CELULAS[id] || []).map(String));
  const evBloq = new Set(m.events.filter(e => e && e.pages.every(p => p.priorityType === 1 && !p.through && !p.image.characterName)).map(e => e.x + ',' + e.y));
  const decide = (x, y) => { for (let z = 3; z >= 0; z--) if (!(fl[tile(x, y, z)] & 16)) return z; return -1; };
  const passa = (x, y, b) => { if (x < 0 || y < 0 || x >= w || y >= h || bloq.has(x + ',' + y)) return false; const z = decide(x, y); return z >= 0 && (fl[tile(x, y, z)] & b) === 0; };
  const liga = (x, y, d) => passa(x, y, d[2]) && passa(x + d[0], y + d[1], d[3]) && !evBloq.has((x + d[0]) + ',' + (y + d[1]));
  return { id, m, fl, w, h, tile, decide, passa, liga, evBloq, nomes: tilesets[m.tilesetId].tilesetNames };
}

const folhas = {};
async function folha(pasta, nome) {
  const k = pasta + '/' + nome; if (k in folhas) return folhas[k];
  const f = path.join(JOGO, 'img', pasta, nome + '.rpgmvp'); if (!nome || !fs.existsSync(f)) return folhas[k] = null;
  const b = Buffer.from(fs.readFileSync(f).subarray(16)); for (let i = 0; i < 16; i++) b[i] ^= CHAVE[i];
  const img = await loadImage(b), c = createCanvas(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
  return folhas[k] = { img, w: img.width, h: img.height, d: g.getImageData(0, 0, img.width, img.height).data };
}
const origem = t => ({ set: t >= 1536 ? 4 : 5 + Math.floor(t / 256), sx: (Math.floor(t / 128) % 2 * 8 + t % 8) * T, sy: Math.floor(t % 256 / 8) % 16 * T });

async function paredeVisivel(a, x, y, memo) {
  const c = [0, 1, 2, 3].map(z => a.tile(x, y, z)), k = a.m.tilesetId + '|' + c; if (k in memo) return memo[k];
  const p = []; for (const t of c) { if (!t || t >= 2048) { p.push(null); continue; } const o = origem(t), f = await folha('tilesets', a.nomes[o.set]); p.push(f && { f, o }); }
  const zd = a.decide(x, y); let par = 0, n = 0;
  for (let j = 1; j < T; j += 3) for (let i = 1; i < T; i += 3) {
    n++;
    for (let z = 3; z >= 0; z--) {
      const q = p[z]; if (!q || q.o.sx + i >= q.f.w || q.o.sy + j >= q.f.h) continue;
      const u = ((q.o.sy + j) * q.f.w + q.o.sx + i) * 4; if (q.f.d[u + 3] <= 127) continue;
      const fl = a.fl[c[z]]; if (z < zd && !(fl & 16) && (fl & 15) === 15 && q.f.d[u] + q.f.d[u + 1] + q.f.d[u + 2] >= 30) par++;
      break;
    }
  }
  return memo[k] = par / n;
}

async function becoEscondido(a, x, y) {
  if (DIRS.filter(d => a.liga(x, y, d)).length !== 1 || a.liga(x, y, DIRS[0]) || a.liga(x, y, DIRS[3])) return false;
  for (let z = 3; z >= 0; z--) {
    const t = a.tile(x, y, z); if (!t || t >= 2048 || !(a.fl[t] & 16)) continue;
    const o = origem(t), f = await folha('tilesets', a.nomes[o.set]); if (!f) continue;
    let cheio = 0, n = 0; for (let j = 1; j < T; j += 3) for (let i = 1; i < T; i += 3) { n++; if (f.d[((o.sy + j) * f.w + o.sx + i) * 4 + 3] > 127) cheio++; }
    if (cheio / n > 0.95) return true;
  }
  return false;
}

async function desenhar(a, x0, y0, x1, y1) {
  const c = createCanvas((x1 - x0 + 1) * T, (y1 - y0 + 1) * T), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  const pinta = async estrela => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (let z = 0; z < 4; z++) {
      const t = a.tile(x, y, z); if (!t || t >= 2048 || !!(a.fl[t] & 16) !== estrela) continue;
      const o = origem(t), f = await folha('tilesets', a.nomes[o.set]); if (f) g.drawImage(f.img, o.sx, o.sy, T, T, (x - x0) * T, (y - y0) * T, T, T);
    }
  };
  await pinta(false);
  for (const e of a.m.events.filter(e => e && e.x >= x0 - 1 && e.x <= x1 + 1 && e.y >= y0 && e.y <= y1 + 2).sort((p, q) => p.y - q.y)) {
    const i = e.pages[0].image, X = (e.x - x0) * T, Y = (e.y - y0) * T;
    if (i.tileId) { const o = origem(i.tileId), f = await folha('tilesets', a.nomes[o.set]); if (f) g.drawImage(f.img, o.sx, o.sy, T, T, X, Y, T, T); continue; }
    if (!i.characterName) continue;
    const f = await folha('characters', i.characterName); if (!f) continue;
    const gr = /^[!$]+/.test(i.characterName) && i.characterName.match(/^[!$]+/)[0].includes('$'), w = f.w / (gr ? 3 : 12), h = f.h / (gr ? 4 : 8);
    const bx = gr ? 0 : i.characterIndex % 4 * 3, by = gr ? 0 : Math.floor(i.characterIndex / 4) * 4;
    g.drawImage(f.img, (bx + i.pattern % 3) * w, (by + (i.direction - 2) / 2) * h, w, h, X + T / 2 - w / 2, Y + T - h - (i.characterName.startsWith('!') ? 0 : 6), w, h);
  }
  await pinta(true);
  return c;
}

(async () => {
  const casos = {}, memo = {}; let celulas = 0;
  for (const id of Object.keys(mapas).map(Number)) {
    const a = abrir(id), vis = new Set(), visto = new Set(), comEvento = new Set(a.m.events.filter(Boolean).map(e => e.x + ',' + e.y));
    for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) {
      if (visto.has(x + ',' + y) || a.evBloq.has(x + ',' + y) || !DIRS.some(d => a.passa(x, y, d[2]))) continue;
      const area = [], fila = [[x, y]]; visto.add(x + ',' + y);
      while (fila.length) { const p = fila.pop(); area.push(p + ''); for (const d of DIRS) { const k = (p[0] + d[0]) + ',' + (p[1] + d[1]); if (visto.has(k) || !a.liga(p[0], p[1], d)) continue; visto.add(k); fila.push([p[0] + d[0], p[1] + d[1]]); } }
      if (area.length >= AREA_MIN && area.some(k => comEvento.has(k))) area.forEach(k => vis.add(k));
    }
    const chega = new Set(entradas[id] || []), fila = [...chega].map(k => k.split(',').map(Number));
    while (fila.length) { const [x, y] = fila.pop(); for (const d of DIRS) { const k = (x + d[0]) + ',' + (y + d[1]); if (chega.has(k) || !a.liga(x, y, d)) continue; chega.add(k); fila.push([x + d[0], y + d[1]]); } }
    const ruins = new Map();
    for (const k of vis) {
      const [x, y] = k.split(',').map(Number); if (await becoEscondido(a, x, y)) { ruins.set(k, -1); continue; }
      if (a.decide(x, y) < 1) continue;
      if (!DIRS.some(d => a.liga(x, y, d))) continue;
      const v = await paredeVisivel(a, x, y, memo); if (v >= PAREDE_MIN) ruins.set(k, v);
    }
    celulas += ruins.size;
    const feito = new Set();
    for (const k of ruins.keys()) {
      if (feito.has(k)) continue; const grupo = [], q = [k]; feito.add(k);
      while (q.length) { const c = q.pop(); grupo.push(c.split(',').map(Number)); const [x, y] = grupo[grupo.length - 1]; for (const d of DIRS) { const n = (x + d[0]) + ',' + (y + d[1]); if (ruins.has(n) && !feito.has(n)) { feito.add(n); q.push(n); } } }
      grupo.sort((p, r) => p[1] - r[1] || p[0] - r[0]);
      const [ox, oy] = grupo[0];
      const assin = a.nomes.slice(4).join() + '|' + grupo.map(([x, y]) => [x - ox, y - oy, ...[0, 1, 2, 3].map(z => a.tile(x, y, z))]).join(';');
      const c = casos[assin] || (casos[assin] = { assin, locais: [], v: Math.max(...grupo.map(g => ruins.get(g + ''))) });
      c.locais.push({ mapa: id, celulas: grupo, chega: grupo.some(g => chega.has(g + '')) });
    }
  }
  Object.values(casos).forEach(c => { c.locais.sort((p, q) => q.chega - p.chega); c.chega = c.locais[0].chega; });
  const lst = Object.values(casos).sort((p, q) => q.chega - p.chega || q.v - p.v || q.locais.length - p.locais.length), saida = [];
  for (const c of lst) {
    const l = c.locais[0], a = abrir(l.mapa), xs = l.celulas.map(p => p[0]), ys = l.celulas.map(p => p[1]);
    const x0 = Math.max(0, Math.min(...xs) - RAIO), x1 = Math.min(a.w - 1, Math.max(...xs) + RAIO), y0 = Math.max(0, Math.min(...ys) - RAIO), y1 = Math.min(a.h - 1, Math.max(...ys) + RAIO);
    const cv = await desenhar(a, x0, y0, x1, y1), q = createCanvas(cv.width * 0.75, cv.height * 0.75); q.getContext('2d').drawImage(cv, 0, 0, q.width, q.height);
    let col = ''; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const n = DIRS.filter(d => a.passa(x, y, d[2])).length; col += a.evBloq.has(x + ',' + y) ? 'e' : n === 4 ? 'l' : n ? 'p' : 'b'; }
    const ev = a.m.events.filter(e => e && l.celulas.some(p => p[0] === e.x && p[1] === e.y)).map(e => 'EV' + e.id + ' ' + e.name);
    saida.push({ id: require('crypto').createHash('md5').update(c.assin).digest('hex').slice(0, 10), v: Math.round(c.v * 100), chega: c.chega, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, col, ev, img: 'data:image/webp;base64,' + q.toBuffer('image/webp', 72).toString('base64'),
      tiles: [0, 1, 2, 3].map(z => a.tile(l.celulas[0][0], l.celulas[0][1], z)).join('/'),
      locais: c.locais.map(k => ({ m: k.mapa, n: info[k.mapa].name, d: mapas[k.mapa].displayName || '', c: k.celulas })) });
  }
  const html = fs.readFileSync(path.join(__dirname, 'modelo.html'), 'utf8').replace('/*DADOS*/', () => JSON.stringify(saida).replace(/</g, '\\u003c'));
  fs.writeFileSync(path.join(__dirname, 'varredura.html'), html);
  console.log(`${Object.keys(mapas).length} mapas · ${celulas} quadrados suspeitos · ${saida.length} casos distintos (${saida.filter(c => c.chega).length} onde o jogador chega com certeza) · varredura.html com ${(html.length / 1048576).toFixed(1)} MB`);
})();
