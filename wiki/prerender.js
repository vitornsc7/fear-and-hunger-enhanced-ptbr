import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DIST = path.join(import.meta.dirname, 'dist'), SSR = path.join(import.meta.dirname, 'dist-ssr');
const { paginas, render } = await import(pathToFileURL(path.join(SSR, 'servidor.js')).href);
const modelo = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const base = modelo.match(/src="([^"]*)assets\//)[1];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const html = new Map();
function gravar(arquivo, { endereco, titulo, descricao }) {
  const corpo = render(endereco);
  html.set(endereco, corpo);
  fs.mkdirSync(path.dirname(path.join(DIST, arquivo)), { recursive: true });
  fs.writeFileSync(path.join(DIST, arquivo), modelo
    .replace(/<title>.*<\/title>/, () => `<title>${esc(titulo)}</title>`)
    .replace('name="description" content=""', () => `name="description" content="${esc(descricao)}"`)
    .replace('<div id="raiz"></div>', () => `<div id="raiz">${corpo}</div>`));
}
for (const p of paginas) gravar(path.join(p.endereco, 'index.html'), p);
gravar('404.html', { endereco: '404', titulo: 'Página não encontrada', descricao: '' });
fs.rmSync(SSR, { recursive: true });

const erros = new Set();
for (const [de, corpo] of html) {
  for (const [, nome] of corpo.matchAll(/data-sem-pagina="([^"]+)"/g)) erros.add(`${de}: "${nome}" não tem página`);
  for (const [, alvo, ancora] of corpo.matchAll(/(?:href|src)="([^"#]*)(?:#([^"]*))?"/g)) {
    if (/^https?:/.test(alvo)) continue;
    const destino = alvo ? alvo.slice(base.length).replace(/\/$/, '') : de;
    if (alvo.startsWith(base + 'img/') ? !fs.existsSync(path.join(DIST, destino)) : !html.has(destino)) erros.add(`${de}: ${alvo} não existe`);
    else if (ancora && !html.get(destino).includes(`id="${ancora}"`)) erros.add(`${de}: âncora ${alvo}#${ancora} não existe`);
  }
  const estranho = corpo.match(/.{30}(?:undefined|NaN|\[object|\[\[|\*\*).{20}/);
  if (estranho) erros.add(`${de}: texto estranho em "${estranho[0]}"`);
}
console.log(`${paginas.length} páginas prontas em dist`);
if (erros.size) {
  console.error([...erros].join('\n'));
  process.exit(1);
}
