import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { IMG, ler, lerImagem, medidas, WWW } from './jogo.js';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ilustra-'));
const L = 480, A = 320;

const cache = {};
function arte(rel) {
  if (cache[rel]) return cache[rel];
  const png = lerImagem(rel), f = path.join(TMP, rel.replace(/[^a-z0-9]/gi, '_') + '.png');
  fs.writeFileSync(f, png);
  return cache[rel] = { url: pathToFileURL(f).href, ...medidas(png) };
}
const daWiki = rel => pathToFileURL(path.join(IMG, rel)).href;
const icones = {};
for (const n of ['Skills', 'Weapons', 'Armors', 'Items']) for (const o of ler(n)) if (o && o.name) icones[o.name.trim()] = o.iconIndex;

function corte(a, sx, sy, sw, sh, x, y, z, css = '') {
  return `<i style="left:${x - sw * z / 2}px;top:${y - sh * z}px;width:${sw * z}px;height:${sh * z}px;background:url('${a.url}') ${-sx * z}px ${-sy * z}px / ${a.w * z}px ${a.h * z}px;image-rendering:${z > 1 ? 'pixelated' : 'auto'};${css}"></i>`;
}
const boneco = (rel, col, lin, x, y, z = 2, css) => { const a = arte('characters/' + rel), c = /^!?\$/.test(rel) ? 3 : 12, l = c === 3 ? 4 : 8; return corte(a, col * a.w / c, lin * a.h / l, a.w / c, a.h / l, x, y, z, css); };
const fundo = (n, luz = 1.5) => { const a = arte('battlebacks2/' + n); return `<b style="background:url('${a.url}') 47% 12% / ${a.w * .68}px;filter:brightness(${luz})"></b>`; };
const figura = (src, x, y, alt, css = '') => `<img src="${src}" style="left:${x}px;bottom:${A - y}px;height:${alt}px;${css}">`;
const foto = (rel, x, y, alt, css) => figura(arte('pictures/' + rel).url, x, y, alt, css);
function icone(nome, x, y, z = 2) {
  const i = typeof nome === 'number' ? nome : icones[nome];
  if (i === undefined) throw new Error('Sem ícone: ' + nome);
  const a = arte('system/IconSet');
  return corte(a, i % 16 * 32, Math.floor(i / 16) * 32, 32, 32, x, y + 16 * z, z);
}
const texto = (t, x, y, tam = 30, css = '') => `<p style="left:${x}px;top:${y}px;font-size:${tam}px;${css}">${t}</p>`;
const barra = (nome, parte, y) => texto(nome, 250, y, 24) + `<u style="left:250px;top:${y + 34}px;width:190px"><s style="width:${parte}%"></s></u>`;
const meia = x => `transform:translateX(-50%);left:${x}px;`;

const CENAS = {
  fome: () => fundo('basement') + foto('Actor1_8', 40, 350, 335) + icone('Torta de carne', 300, 90, 2.5) + icone('Carne podre', 390, 90, 2.5) + barra('Fome', 82, 200),
  mente: () => fundo('courtyard', .55) + foto('Actor1_7', 20, 350, 330) + foto('fear_hand1', 210, 230, 250, 'transform:scaleX(-1)') + foto('fear_hand1', 250, 330, 270, 'transform:scaleX(-1) rotate(8deg)') + barra('Medo', 90, 24),
  moeda: () => fundo('void1', .6) + [[250, 452, 190, 188, 125, 245], [35, 10, 190, 185, 355, 245]].map(([sx, sy, w, h, x, y]) => corte(arte('pictures/coin-flip'), sx, sy, w, h, x, y, 1, 'border-radius:50%')).join('') + texto('cara', 0, 256, 26, meia(125)) + texto('coroa', 0, 256, 26, meia(355)),
  fobias: () => fundo('cave', 1) + figura(daWiki('inimigo/aranha-das-cavernas.webp'), 10, 180, 160, 'filter:brightness(.6)') + figura(daWiki('inimigo/esqueleto.webp'), 340, 300, 270, 'filter:brightness(.6)') + boneco('mercenary', 1, 0, 240, 300, 2),
  hexen: () => `<b style="background:url('${arte('pictures/the_hexen_bg').url}') center / 620px;filter:brightness(2.6)"></b>` + ['Combustão', 'Andar sobre as águas', 'Contra-magia', 'Bando de corvos', 'Corrida', 'Roubar'].map((n, i) => icone(n, 240 + 120 * Math.sin(i * Math.PI / 3), 160 - 105 * Math.cos(i * Math.PI / 3), 1.5)).join('') + icone('Alma menor', 240, 160, 2.5),
  atributos: () => fundo('courtyard', .8) + foto('Actor1_3', 30, 350, 335) + [['Ataque', 80], ['Defesa', 60], ['Agilidade', 35]].map(([n, p], i) => barra(n, p, 40 + i * 78)).join(''),
  estados: () => fundo('bloodpit2', .7) + [160, 161, 138, 152, 154, 162, 129, 130].map((n, i) => icone(n, 90 + i % 4 * 100, 110 + Math.floor(i / 4) * 105, 2.25)).join(''),
  salvar: () => fundo('chamber2', .9) + foto('book_enlightment', -60, 330, 340),
  missoes: () => fundo('dungeon1', 1.1) + figura(daWiki('inimigo/trortur.webp'), 210, 320, 310, 'filter:brightness(.8)') + boneco('$buckman', 1, 0, 120, 305, 2.2),
  criacao: () => fundo('mines', .6) + icone('Frasco preto', 85, 160, 2.5) + texto('+', 135, 130, 44) + icone('Nitroglicerina em pó', 205, 160, 2.5) + texto('=', 262, 130, 44) + icone('Frasco explosivo', 370, 160, 4),
  armadilhas: () => fundo('gauntlet2', .9) + boneco('$spike_trap2', 1, 1, 110, 310, 2) + boneco('$beartrap', 1, 0, 360, 330, 2) + corte(arte('characters/$swinging_axe'), 0, 0, 189, 148, 240, 230, 1.5),
  escuridao: () => `<b style="background:url('${arte('battlebacks2/prisoncells').url}') 47% 12% / 870px;filter:brightness(2.4) sepia(.5);mask:radial-gradient(circle at 50% 58%,#000 15%,transparent 46%)"></b>` + boneco('mercenary_torch', 1, 0, 240, 295, 2),
  eventos: () => fundo('ancient_tomb', 1) + boneco('$chest', 1, 1, 130, 290, 2) + boneco('$chest', 1, 2, 350, 290, 2) + texto('?', 130, 45, 80, meia(130)) + icone('Moeda de prata', 350, 95, 2.5),
  disfarces: () => fundo('prisoncells', .9) + boneco('$guard1', 1, 0, 110, 310, 2) + boneco('mercenary_guarddress', 1, 0, 240, 310, 2) + boneco('$guard1', 1, 0, 370, 310, 2),
  desmembramento: () => fundo('bloodpit3', .7) + foto('Actor1_1', 55, 318, 310) + foto('Actor1L_1', 270, 318, 310),
};

const so = process.argv.slice(2);
fs.mkdirSync(path.join(IMG, 'mecanica'), { recursive: true });
const fonte = pathToFileURL(path.join(WWW, 'fonts', 'Eczar-Regular.ttf')).href;
for (const [nome, cena] of Object.entries(CENAS)) {
  if (so.length && !so.includes(nome)) continue;
  const h = path.join(TMP, nome + '.html'), p = path.join(TMP, nome + '-foto.png');
  fs.writeFileSync(h, `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:Eczar;src:url('${fonte}')}*{margin:0}body{position:relative;width:${L}px;height:${A}px;overflow:hidden;background:#000;color:#fff;font-family:Eczar}i,img,p,u,b{position:absolute;display:block}b{inset:0}p{line-height:1.2;text-shadow:0 0 4px #000,0 0 8px #000}u{height:10px;background:#222}s{display:block;height:100%;background:#8e3526}</style><body>${cena()}`);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars', '--virtual-time-budget=3000', `--window-size=${L},${A}`, '--screenshot=' + p, pathToFileURL(h).href], { stdio: 'ignore' });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', p, '-vf', `crop=${L}:${A}:0:0`, '-c:v', 'libwebp', '-quality', '86', path.join(IMG, 'mecanica', nome + '.webp')]);
}
fs.rmSync(TMP, { recursive: true, force: true });
console.log('Ilustrações prontas em ' + path.join(IMG, 'mecanica'));
