// Correções de bugs de mapeamento do jogo original (colisão, tiles), encontrados em teste com o F7
// (veja scripts de montagem/depuracao). Mexe em tiles e em imagem/prioridade de páginas de evento;
// nunca em comandos de evento nem em texto.
//
// Uso:  node corrigir.js            (simula: mostra o que mudaria)
//       node corrigir.js --gravar   (grava no jogo instalado e no pacote, com backup em backups/<data>/)
//
// É seguro rodar mais de uma vez: cada correção confere o estado original antes de mudar,
// e o que já está corrigido é pulado.
const fs = require('fs'), path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const JOGO = path.resolve(RAIZ, '..', '..', 'www');
const PACOTE = path.join(RAIZ, 'www');
const gravar = process.argv.includes('--gravar');
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
const enc = o => JSON.stringify(o).replace(/[\u007f-￿]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')).replace(/\//g, '\\/');

// Cada correção: mapa, descrição,
//   celulas: [{x, y, de: [camadas 0-3 antes], para: [camadas 0-3 depois]}]
//   paginas: [{ev, pag (1 = primeira), de: {campo: valor}, para: {campo: valor}}]  (campos: tileId, priorityType)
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
  // Mesmo canto de barris nas variações do porão: o barril é só de tiles, e o tile de borda do chão por cima
  // deixava passar por ele (depois de revistado, o evento invisível deixa de bloquear).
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

console.log(log.join('\n') || '  nada a fazer');
if (!Object.keys(saidas).length) { console.log('\nTudo já está corrigido.'); process.exit(0); }
if (!gravar) { console.log(`\n(simulação: ${Object.keys(saidas).length} arquivo(s) mudariam. Rode com --gravar para aplicar.)`); process.exit(0); }
const bk = path.join(__dirname, 'backups', stamp);
for (const [rel, m] of Object.entries(saidas)) {
  const txt = enc(m);
  JSON.parse(txt);
  for (const [base, nome] of [[JOGO, 'jogo'], [PACOTE, 'pacote']]) {
    const alvo = path.join(base, rel), b = path.join(bk, nome, rel);
    fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(alvo, b);
    fs.writeFileSync(alvo, txt);
  }
}
console.log(`\nGravado no jogo e no pacote. Backup em ${bk}`);
