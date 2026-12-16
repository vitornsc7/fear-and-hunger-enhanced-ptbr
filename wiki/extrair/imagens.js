import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { INIMIGOS } from '../src/textos/inimigos.js';
import { IMG, ler, lerImagem, medidas, WIKI, WWW } from './jogo.js';
import { RETRATOS } from './retratos.js';

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'wiki-'));
let n = 0;
const temporario = () => path.join(TMP, ++n + '.png');
function png(rel) {
  const f = temporario();
  fs.writeFileSync(f, lerImagem(rel));
  return f;
}
const ffmpeg = args => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { maxBuffer: 1 << 28 });

function aparar(f) {
  const { w, h } = medidas(fs.readFileSync(f));
  const p = ffmpeg(['-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-']);
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3] > 12) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return `crop=${x1 - x0 + 1}:${y1 - y0 + 1}:${x0}:${y0}`;
}
function gravar(de, destino, filtro = 'null', qualidade = ['-quality', '86']) {
  const f = path.join(IMG, destino + '.webp');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  ffmpeg(['-i', de, '-vf', filtro, '-c:v', 'libwebp', ...qualidade, '-frames:v', '1', f]);
}
function gravarAparada(rel, destino, qualidade) {
  const f = png(rel);
  gravar(f, destino, aparar(f), qualidade);
}

function gravarSprite(rel, coluna, linha, destino) {
  const f = temporario();
  ffmpeg(['-i', png(rel), '-vf', `crop=iw/3:ih/4:${coluna}*iw/3:${linha}*ih/4,scale=iw*3:-1:flags=neighbor`, '-frames:v', '1', f]);
  gravar(f, destino, aparar(f), ['-lossless', '1']);
}

function gravarMontado(tropa, destino) {
  const inimigos = ler('Enemies');
  const partes = ler('Troops')[tropa].members.filter(m => !m.hidden).sort((a, b) => a.y - b.y).map(m => {
    const f = png('enemies/' + inimigos[m.enemyId].battlerName), { w, h } = medidas(fs.readFileSync(f));
    return { f, x: Math.round(m.x - w / 2), y: m.y - h };
  });
  const tela = temporario();
  const camadas = ['[0]format=rgba[t0]', ...partes.map((p, i) => `[t${i}][${i + 1}]overlay=${p.x}:${p.y}[t${i + 1}]`)].join(';');
  ffmpeg(['-f', 'lavfi', '-i', 'color=black@0:s=900x700,format=rgba', ...partes.flatMap(p => ['-i', p.f]), '-filter_complex', camadas, '-map', `[t${partes.length}]`, '-frames:v', '1', tela]);
  gravar(tela, destino, aparar(tela));
}

ffmpeg(['-i', png('system/Window'), '-vf', 'format=rgba,crop=96:96:96:0', '-frames:v', '1', path.join(IMG, 'moldura.png')]);
fs.writeFileSync(path.join(IMG, 'icones.png'), lerImagem('system/IconSet'));
fs.copyFileSync(path.join(WWW, 'icon', 'icon.png'), path.join(IMG, 'favicon.png'));
fs.copyFileSync(path.join(WWW, 'fonts', 'Eczar-Regular.ttf'), path.join(WIKI, 'public', 'fontes', 'Eczar-Regular.ttf'));

gravar(png('titles2/title'), 'titulo', 'null', ['-quality', '88']);
gravar(png('pictures/ending_A_bg'), 'corredor', 'null', ['-quality', '78']);
for (const c of ['knight', 'outlander', 'darkpriest', 'mercenary']) gravar(png('pictures/endingsS_' + c), 'final-' + c, 'scale=960:-1');
for (const i of INIMIGOS) {
  if (i.montar) gravarMontado(i.montar, 'inimigo/' + i.slug);
  else if (i.img) gravarAparada('enemies/' + i.img, 'inimigo/' + i.slug);
}
for (const [destino, de, coluna, linha] of RETRATOS) {
  if (coluna === undefined) gravarAparada(de, destino);
  else gravarSprite(de, coluna, linha, destino);
}
fs.copyFileSync(path.join(import.meta.dirname, 'arte', 'nosramus.webp'), path.join(IMG, 'retrato', 'nosramus.webp'));

const figuras = fs.readdirSync(path.join(WWW, 'img', 'pictures')).map(f => path.parse(f).name);
for (const f of new Set(figuras.filter(f => /^(book|letter)_|^treasure_map[123]$/.test(f)))) gravarAparada('pictures/' + f, 'livro/' + f, ['-quality', '80']);

fs.rmSync(TMP, { recursive: true });
console.log('Imagens prontas em ' + IMG);
