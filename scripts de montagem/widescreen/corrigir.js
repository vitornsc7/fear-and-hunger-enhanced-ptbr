const fs = require('fs'), path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const JOGO = (function () {
  for (let d = __dirname; ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, 'Game.exe')) && fs.existsSync(path.join(d, 'www', 'index.html'))) return path.join(d, 'www');
    if (path.dirname(d) === d) throw new Error('Pasta do jogo (Game.exe + www/index.html) não encontrada acima de ' + __dirname);
  }
})();
const PACOTE = path.join(RAIZ, 'www');
const VIDEO_NOVO = path.join(__dirname, 'intro.webm');
const gravar = process.argv.includes('--gravar');

const DX = 232, DY = 48;
const DX_TEXTO = 14;
const X_RETRATO = new Set([40, 225, 410, 595]);

const enc = o => JSON.stringify(o).replace(/[\u007f-￿]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')).replace(/\//g, '\\/');
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);

function map010(d, log) {
  let n = 0;
  for (const ev of d.events) {
    if (!ev) continue;
    ev.pages.forEach((p, pi) => p.list.forEach((c, i) => {
      if (c.code !== 231 && c.code !== 232) return;
      const P = c.parameters, x = P[4], y = P[5];
      if (P[3] !== 0) return;
      let nx = x, ny = y;
      if (y === 65 && X_RETRATO.has(x)) { nx = x + DX; ny = y + DY; }
      else if (x === 50 && y === 445) { nx = x + DX_TEXTO; ny = y + DY; }
      else return;
      P[4] = nx; P[5] = ny; n++;
      log.push(`  Map010 evento ${ev.id} pág. ${pi + 1} cmd ${i}: imagem ${c.code === 231 ? '"' + P[1] + '"' : '#' + P[0] + ' (mover)'} (${x},${y}) -> (${nx},${ny})`);
    }));
  }
  return n;
}

function map073(d, log) {
  let n = 0;
  const ev = d.events[4];
  if (!ev || !/STARTING EVENT/.test(ev.name)) throw new Error('Map073: evento 4 não é o esperado (' + (ev && ev.name) + ')');
  ev.pages.forEach(p => p.list.forEach(c => { if (c.code === 101 && c.parameters[3] === 1) { c.parameters[3] = 2; n++; } }));
  if (n) log.push(`  Map073 evento 4: ${n} mensagens de "meio" para "embaixo"`);
  return n;
}

function plugins(s, log) {
  let n = 0;
  const a = '"Map Y Location":"560"', b = '"Map Y Location":"656"';
  if (!s.includes(b)) {
    if (s.split(a).length !== 2) throw new Error('plugins.js: não achei o parâmetro Map Y Location do YEP_GabWindow');
    log.push('  plugins.js: YEP_GabWindow Map Y Location 560 -> 656'); s = s.replace(a, b); n++;
  }
  const ba = '"Battle Y Location":"373"', bb = '"Battle Y Location":"469"';
  if (!s.includes(bb)) {
    if (s.split(ba).length !== 2) throw new Error('plugins.js: não achei o parâmetro Battle Y Location do YEP_GabWindow');
    log.push('  plugins.js: YEP_GabWindow Battle Y Location 373 -> 469 (encosta na janela de status)'); s = s.replace(ba, bb); n++;
  }
  const ja = '"changeWindowWidthTo":"1280","changeWindowHeightTo":"720"', antes = '"changeWindowWidthTo":"","changeWindowHeightTo":""';
  if (!s.includes(ja)) {
    if (s.split(antes).length !== 2) throw new Error('plugins.js: não achei changeWindowWidthTo/HeightTo do Community_Basic');
    log.push('  plugins.js: Community_Basic janela (modo janela) 816x624 -> 1280x720'); s = s.replace(antes, ja); n++;
  }
  if (!s.includes('"name":"PTBR_TelaDeSave"')) {
    const fim = s.lastIndexOf('\n];'); if (fim < 0) throw new Error('plugins.js: não achei o fim da lista de plugins');
    s = s.slice(0, fim) + ',\n{"name":"PTBR_TelaDeSave","status":true,"description":"[PTBR] Tela de salvar/carregar: personagens não ficam mais em cima do título nem uns dos outros.","parameters":{}}' + s.slice(fim);
    log.push('  plugins.js: liga o plugin PTBR_TelaDeSave'); n++;
  }
  if (!s.includes('"name":"PTBR_CaixaDeNome"')) {
    const fim = s.lastIndexOf('\n];'); if (fim < 0) throw new Error('plugins.js: não achei o fim da lista de plugins');
    s = s.slice(0, fim) + ',\n{"name":"PTBR_CaixaDeNome","status":true,"description":"[PTBR] Caixa de digitar nome mais larga: cabem até 26 letras (Pergaminho).","parameters":{}}' + s.slice(fim);
    log.push('  plugins.js: liga o plugin PTBR_CaixaDeNome'); n++;
  }
  return [s, n];
}

let total = 0;
for (const [nome, www] of [['jogo', JOGO], ['pacote', PACOTE]].filter(d => !(process.argv.includes('--so-jogo') && d[0] === 'pacote'))) {
  const log = [], muda = [];
  const bkDir = path.join(__dirname, 'backups', stamp, nome);
  const salvar = (rel, conteudo) => muda.push([rel, conteudo]);

  for (const [arq, fn] of [['data/Map010.json', map010], ['data/Map073.json', map073]]) {
    const f = path.join(www, arq); const s = fs.readFileSync(f, 'utf8');
    if (enc(JSON.parse(s)) !== s) throw new Error(arq + ': formato diferente do padrão do jogo, não vou regravar');
    const d = JSON.parse(s); if (fn(d, log)) salvar(arq, enc(d));
  }
  { const f = path.join(www, 'js/plugins.js'); const [s, n] = plugins(fs.readFileSync(f, 'utf8'), log); if (n) salvar('js/plugins.js', s); }
  for (const [nomePlug, desc] of [['PTBR_TelaDeSave', 'plugin da tela de save'], ['PTBR_CaixaDeNome', 'plugin da caixa de digitar nome']]) {
    const orig = path.join(__dirname, nomePlug + '.js'), rel = 'js/plugins/' + nomePlug + '.js', f = path.join(www, rel); const novo = Buffer.from(fs.readFileSync(orig, 'utf8').replace(/\r\n/g, '\n'));
    if (!fs.existsSync(f) || !fs.readFileSync(f).equals(novo)) { log.push('  ' + rel + ': ' + desc); salvar(rel, novo); }
  }
  if (fs.existsSync(VIDEO_NOVO)) {
    const f = path.join(www, 'movies/intro.webm');
    const novo = fs.readFileSync(VIDEO_NOVO);
    if (!fs.existsSync(f) || !fs.readFileSync(f).equals(novo)) { log.push('  movies/intro.webm: vídeo 1280x720 sem faixas pretas'); salvar('movies/intro.webm', novo); }
  } else log.push('  (intro.webm 1280x720 não encontrado nesta pasta: vídeo não foi trocado)');

  console.log(`[${nome}] ${www}`);
  console.log(log.length ? log.join('\n') : '  nada a mudar (já corrigido)');
  if (gravar && muda.length) {
    for (const [rel, conteudo] of muda) {
      const f = path.join(www, rel), bk = path.join(bkDir, rel);
      fs.mkdirSync(path.dirname(bk), { recursive: true }); fs.mkdirSync(path.dirname(f), { recursive: true });
      if (fs.existsSync(f)) fs.copyFileSync(f, bk);
      fs.writeFileSync(f, conteudo);
    }
    console.log(`  gravado (${muda.length} arquivo(s)). Backup: ${bkDir}`);
  }
  total += muda.length;
}
if (!gravar) console.log(total ? '\nSimulação: nada foi gravado. Rode com --gravar para aplicar.' : '\nTudo já está corrigido.');
