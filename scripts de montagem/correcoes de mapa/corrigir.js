const fs = require('fs'), path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const JOGO = (function () {
  for (let d = __dirname; ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, 'Game.exe')) && fs.existsSync(path.join(d, 'www', 'index.html'))) return path.join(d, 'www');
    if (path.dirname(d) === d) throw new Error('Pasta do jogo (Game.exe + www/index.html) não encontrada acima de ' + __dirname);
  }
})();
const PACOTE = path.join(RAIZ, 'www');
const DESTINOS = [[JOGO, 'jogo']].concat(fs.existsSync(path.join(PACOTE, 'js', 'plugins.js')) ? [[PACOTE, 'pacote']] : []);
const PLUGIN = { nome: 'PTBR_Colisao', desc: '[PTBR] Bloqueia bordas de pedra que dava para atravessar.' };
const gravar = process.argv.includes('--gravar');
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
const enc = o => JSON.stringify(o).replace(/[\u007f-￿]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')).replace(/\//g, '\\/');

const CORRECOES = [
  {
    mapa: 182, nome: 'Level2_Basement_B',
    desc: 'Pedras na borda direita da sala do círculo (x=94, y=39-40) eram atravessáveis: o tile de borda do chão ' +
      '(passável) estava na camada de cima e anulava as pedras (bloqueio) da camada de baixo. ' +
      'A borda desce para a camada 1, as pedras ficam por cima. O visual não muda.',
    celulas: [
      { x: 94, y: 39, de: [1587, 0, 14, 100], para: [1587, 100, 14, 0] },
      { x: 94, y: 40, de: [1587, 0, 22, 108], para: [1587, 108, 22, 0] },
    ],
  },
  {
    mapa: 77, nome: 'Level2_Basement_A',
    desc: 'Pilha de barris na borda direita (x=44, y=47-49). O barril de baixo é desenhado pelos eventos 218 e 75; ' +
      'na página "já revistado" eles ficavam sem imagem e abaixo do personagem, então o barril sumia e dava para ' +
      'andar por cima. Agora mantêm a imagem e bloqueiam. O barril de cima (tiles) também era atravessável: o tile ' +
      'de borda do chão desce para a camada 1, como no Map182.',
    celulas: [
      { x: 44, y: 47, de: [1576, 0, 208, 108], para: [1576, 108, 208, 0] },
      { x: 44, y: 48, de: [1587, 0, 216, 116], para: [1587, 116, 216, 0] },
    ],
    paginas: [
      { ev: 218, pag: 2, de: { tileId: 0, priorityType: 0 }, para: { tileId: 208, priorityType: 1 } },
      { ev: 75, pag: 2, de: { tileId: 0, priorityType: 0 }, para: { tileId: 216, priorityType: 1 } },
    ],
  },
  ...[[124, 'Flipside_Basement_A'], [182, 'Level2_Basement_B']].map(([mapa, nome]) => ({
    mapa, nome,
    desc: 'Barril na borda direita (x=44, y=47-48) atravessável: o tile de borda do chão desce para a camada 1.',
    celulas: [
      { x: 44, y: 47, de: [1576, 0, 208, 108], para: [1576, 108, 208, 0] },
      { x: 44, y: 48, de: [1587, 0, 216, 116], para: [1587, 116, 216, 0] },
    ],
  })),
];

const log = [], saidas = {};
const mapas = {};
for (const c of CORRECOES) {
  const rel = 'data/Map' + String(c.mapa).padStart(3, '0') + '.json';
  const m = mapas[rel] || (mapas[rel] = JSON.parse(fs.readFileSync(path.join(JOGO, rel), 'utf8')));
  const W = m.width, H = m.height, idx = (x, y, z) => (z * H + y) * W + x;
  const cam = (x, y) => [0, 1, 2, 3].map(z => m.data[idx(x, y, z)]);
  const pg = k => m.events[k.ev] && m.events[k.ev].pages[k.pag - 1];
  const val = (p, campo) => campo === 'tileId' ? p.image.tileId : p[campo];
  const bate = (p, alvo) => p && Object.keys(alvo).every(c => val(p, c) === alvo[c]);
  const estados = (c.celulas || []).map(k => { const a = cam(k.x, k.y).join(); return a === k.para.join() ? 'feito' : a === k.de.join() ? 'original' : 'diferente'; })
    .concat((c.paginas || []).map(k => bate(pg(k), k.para) ? 'feito' : bate(pg(k), k.de) ? 'original' : 'diferente'));
  if (estados.every(s => s === 'feito')) { log.push(`  Map${c.mapa} ${c.nome}: já corrigido`); continue; }
  if (estados.includes('diferente')) {
    log.push(`  [pulado] Map${c.mapa} ${c.nome}: o mapa não bate com o esperado (` + (c.celulas || []).map(k => `(${k.x},${k.y})=${cam(k.x, k.y).join('/')}`).join(' ') + ')');
    continue;
  }
  for (const k of c.celulas || []) k.para.forEach((t, z) => { m.data[idx(k.x, k.y, z)] = t; });
  for (const k of c.paginas || []) {
    const p = pg(k);
    for (const [campo, v] of Object.entries(k.para)) {
      if (campo === 'tileId') { p.image = Object.assign({}, p.image, { tileId: v, characterName: '', characterIndex: 0 }); }
      else p[campo] = v;
    }
  }
  saidas[rel] = m;
  log.push(`  Map${c.mapa} ${c.nome}: ${c.desc}`);
}

const plugin = [];
for (const [base, nome] of DESTINOS) {
  const rel = 'js/plugins/' + PLUGIN.nome + '.js', novo = fs.readFileSync(path.join(__dirname, PLUGIN.nome + '.js'));
  const f = path.join(base, rel);
  if (!fs.existsSync(f) || !fs.readFileSync(f).equals(novo)) plugin.push({ base, nome, rel, conteudo: novo, msg: 'arquivo do plugin' });
  const pj = path.join(base, 'js/plugins.js'); let s = fs.readFileSync(pj, 'utf8');
  const linha = JSON.stringify({ name: PLUGIN.nome, status: true, description: PLUGIN.desc, parameters: {} });
  if (!s.includes('"name":"' + PLUGIN.nome + '"')) {
    const fim = s.lastIndexOf('\n];'); if (fim < 0) throw new Error(nome + ' plugins.js: não achei o fim da lista de plugins');
    plugin.push({ base, nome, rel: 'js/plugins.js', conteudo: s.slice(0, fim) + ',\n' + linha + s.slice(fim), msg: 'liga o plugin' });
  }
}
for (const p of plugin) log.push(`  [${p.nome}] ${p.rel}: ${p.msg} ${PLUGIN.nome} (bordas de pedra atravessáveis)`);

if (DESTINOS.length < 2) log.push('  (pacote www/ não existe no repositório: só o jogo instalado é alterado)');
console.log(log.join('\n') || '  nada a fazer');
if (!Object.keys(saidas).length && !plugin.length) { console.log('\nTudo já está corrigido.'); process.exit(0); }
if (!gravar) { console.log(`\n(simulação: ${Object.keys(saidas).length + plugin.length} arquivo(s) mudariam. Rode com --gravar para aplicar.)`); process.exit(0); }
const bk = path.join(__dirname, 'backups', stamp);
const backup = (base, nome, rel) => { const alvo = path.join(base, rel), b = path.join(bk, nome, rel); if (fs.existsSync(alvo)) { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(alvo, b); } };
for (const [rel, m] of Object.entries(saidas)) {
  const txt = enc(m);
  JSON.parse(txt);
  for (const [base, nome] of DESTINOS) { backup(base, nome, rel); fs.writeFileSync(path.join(base, rel), txt); }
}
for (const p of plugin) { backup(p.base, p.nome, p.rel); fs.mkdirSync(path.dirname(path.join(p.base, p.rel)), { recursive: true }); fs.writeFileSync(path.join(p.base, p.rel), p.conteudo); }
console.log(`\nGravado em: ${DESTINOS.map(d => d[1]).join(' e ')}. Backup em ${bk}`);
