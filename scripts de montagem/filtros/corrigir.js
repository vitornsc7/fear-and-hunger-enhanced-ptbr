const fs = require('fs'), path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const JOGO = (function () {
  for (let d = __dirname; ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, 'Game.exe')) && fs.existsSync(path.join(d, 'www', 'index.html'))) return path.join(d, 'www');
    if (path.dirname(d) === d) throw new Error('Pasta do jogo (Game.exe + www/index.html) não encontrada acima de ' + __dirname);
  }
})();
const PACOTE = path.join(RAIZ, 'www');
const DESTINOS = [['jogo', JOGO]].concat(!process.argv.includes('--so-jogo') && fs.existsSync(path.join(PACOTE, 'js', 'plugins.js')) ? [['pacote', PACOTE]] : []);
const gravar = process.argv.includes('--gravar');
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
const PLUGINS = [['PTBR_Filtros', '[PTBR] Centraliza os efeitos de filtro nas resoluções widescreen.']];

function pluginsJs(s, log) {
  let n = 0;
  for (const [nome, desc] of PLUGINS) {
    const novo = JSON.stringify({ name: nome, status: true, description: desc, parameters: {} });
    const linha = s.split('\n').find(l => l.includes('"name":"' + nome + '"'));
    if (linha) {
      const atual = linha.replace(/,\s*$/, '');
      if (atual !== novo) { s = s.replace(atual, novo); log.push('  plugins.js: atualiza a descrição de ' + nome); n++; }
      continue;
    }
    const fim = s.lastIndexOf('\n];'); if (fim < 0) throw new Error('plugins.js: não achei o fim da lista de plugins');
    s = s.slice(0, fim) + ',\n' + novo + s.slice(fim);
    log.push('  plugins.js: liga o plugin ' + nome); n++;
  }
  return [s, n];
}

let total = 0;
for (const [nome, www] of DESTINOS) {
  const log = [], muda = [];
  { const f = path.join(www, 'js/plugins.js'); const [s, n] = pluginsJs(fs.readFileSync(f, 'utf8'), log); if (n) muda.push(['js/plugins.js', s]); }
  for (const [p] of PLUGINS) {
    const rel = 'js/plugins/' + p + '.js', f = path.join(www, rel), novo = fs.readFileSync(path.join(__dirname, p + '.js'));
    if (!fs.existsSync(f) || !fs.readFileSync(f).equals(novo)) { log.push('  ' + rel + ': plugin'); muda.push([rel, novo]); }
  }
  {
    const rel = 'js/plugins/FilterController.js', s = fs.readFileSync(path.join(www, rel), 'utf8');
    const novo = s.replace(/^[ \t]*setfilter 0 0 0 0[ \t]*\r?\n/m, '');
    if (novo !== s) { log.push('  ' + rel + ': tira a linha solta que impedia o plugin de carregar'); muda.push([rel, novo]); }
  }
  console.log(`[${nome}] ${www}`);
  console.log(log.length ? log.join('\n') : '  nada a mudar (já instalado)');
  if (gravar && muda.length) {
    const bkDir = path.join(__dirname, 'backups', stamp, nome);
    for (const [rel, conteudo] of muda) {
      const f = path.join(www, rel), bk = path.join(bkDir, rel);
      if (fs.existsSync(f)) { fs.mkdirSync(path.dirname(bk), { recursive: true }); fs.copyFileSync(f, bk); }
      fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, conteudo);
    }
    console.log(`  gravado (${muda.length} arquivo(s)). Backup: ${bkDir}`);
  }
  total += muda.length;
}
if (DESTINOS.length < 2) console.log(process.argv.includes('--so-jogo') ? '(--so-jogo: o pacote www/ não foi alterado)' : '(pacote www/ não existe no repositório: só o jogo instalado é alterado)');
if (!gravar) console.log(total ? '\nSimulação: nada foi gravado. Rode com --gravar para aplicar.' : '\nTudo já está instalado.');
