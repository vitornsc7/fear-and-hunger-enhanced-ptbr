// Instala a corrida (Shift para andar + animação) e a correção da tocha sem braços
// no jogo instalado e no pacote (www/). Veja o LEIA-ME.txt desta pasta.
const fs = require('fs'), path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const JOGO = path.resolve(RAIZ, '..', '..', 'www');
const PACOTE = path.join(RAIZ, 'www');
const gravar = process.argv.includes('--gravar');
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);

const PLUGINS = [
  ['PTBR_Corrida', '[PTBR] Corrida: segure Shift para andar e animação de corrida.'],
  ['PTBR_TochaSemBracos', '[PTBR] Sem os dois braços não dá para segurar a tocha.'],
];
const SPRITES = fs.readdirSync(path.join(__dirname, 'sprites')).filter(f => f.endsWith('.rpgmvp'));

function pluginsJs(s, log) {
  let n = 0;
  for (const [nome, desc] of PLUGINS) {
    if (s.includes('"name":"' + nome + '"')) continue;
    const fim = s.lastIndexOf('\n];'); if (fim < 0) throw new Error('plugins.js: não achei o fim da lista de plugins');
    s = s.slice(0, fim) + ',\n' + JSON.stringify({ name: nome, status: true, description: desc, parameters: {} }) + s.slice(fim);
    log.push('  plugins.js: liga o plugin ' + nome); n++;
  }
  return [s, n];
}

let total = 0;
for (const [nome, www] of [['jogo', JOGO], ['pacote', PACOTE]]) {
  const log = [], muda = [];
  const bkDir = path.join(__dirname, 'backups', stamp, nome);
  const copiar = (origem, rel, desc) => {
    const f = path.join(www, rel), novo = fs.readFileSync(origem);
    if (!fs.existsSync(f) || !fs.readFileSync(f).equals(novo)) { log.push('  ' + rel + ': ' + desc); muda.push([rel, novo]); }
  };

  { const f = path.join(www, 'js/plugins.js'); const [s, n] = pluginsJs(fs.readFileSync(f, 'utf8'), log); if (n) muda.push(['js/plugins.js', s]); }
  for (const [p] of PLUGINS) copiar(path.join(__dirname, p + '.js'), 'js/plugins/' + p + '.js', 'plugin');
  for (const s of SPRITES) copiar(path.join(__dirname, 'sprites', s), 'img/characters/' + s, 'folha de corrida');

  console.log(`[${nome}] ${www}`);
  console.log(log.length ? log.join('\n') : '  nada a mudar (já instalado)');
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
if (!gravar) console.log(total ? '\nSimulação: nada foi gravado. Rode com --gravar para aplicar.' : '\nTudo já está instalado.');
