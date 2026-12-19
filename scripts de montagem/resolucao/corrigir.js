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
const PLUGINS = [['PTBR_Resolucao', '[PTBR] Opção de resolução no menu de configurações (1280x720, 1280x800 ou a original 816x624).']];
const TERRAX_Y = 800;

const BACKUP_ORIGINAL = path.join(path.dirname(JOGO), '_BACKUP original (antes do PTBR+Widescreen)', 'www');
const PRONTAS = path.join(RAIZ, 'imagens resolucao original (PNG)', 'prontas');
const CHAVE = Buffer.from('d41d8cd98f00b204e9800998ecf8427e', 'hex');

function listaOriginais() {
  const src = fs.readFileSync(path.join(__dirname, 'PTBR_Resolucao.js'), 'utf8');
  const bloco = src.slice(src.indexOf('var ORIGINAIS = {'), src.indexOf('};', src.indexOf('var ORIGINAIS = {')) + 1);
  const obj = Function('return ' + bloco.replace('var ORIGINAIS = ', '').replace(/;$/, ''))();
  const out = [];
  for (const pasta in obj) for (const nome of obj[pasta]) out.push([pasta, nome]);
  return out;
}

function cifrar(png, cabecalho) {
  const b = Buffer.from(png);
  for (let i = 0; i < 16; i++) b[i] ^= CHAVE[i];
  return Buffer.concat([cabecalho, b]);
}

function arquivosOriginais(www) {
  const lista = [];
  const fonte = rel => [path.join(BACKUP_ORIGINAL, rel), path.join(PACOTE, rel.replace(/^img\//, 'img/original/'))].find(f => fs.existsSync(f));
  let cabecalho = null;
  for (const [pasta, nome] of listaOriginais()) {
    const relOrig = 'img/' + pasta + '/' + nome + '.rpgmvp';
    const traduzida = path.join(PRONTAS, pasta, nome + '.png');
    const f = fonte(relOrig);
    if (!f && !fs.existsSync(traduzida) && fs.existsSync(path.join(www, 'img/original', pasta, nome + '.rpgmvp'))) continue; // já instalada
    if (!f && !fs.existsSync(traduzida)) throw new Error('Sem fonte para ' + relOrig + ' (falta ' + BACKUP_ORIGINAL + ')');
    let conteudo;
    if (fs.existsSync(traduzida)) {
      cabecalho = cabecalho || fs.readFileSync(f || path.join(www, 'img/system/Window.rpgmvp')).subarray(0, 16);
      conteudo = cifrar(fs.readFileSync(traduzida), cabecalho);
    } else conteudo = fs.readFileSync(f);
    lista.push(['img/original/' + pasta + '/' + nome + '.rpgmvp', conteudo, fs.existsSync(traduzida)]);
  }
  const video = [path.join(BACKUP_ORIGINAL, 'movies/intro.webm'), path.join(PACOTE, 'movies/intro_original.webm')].find(f => fs.existsSync(f));
  if (!video && fs.existsSync(path.join(www, 'movies/intro_original.webm'))) return lista;
  if (!video) throw new Error('Sem o vídeo original intro.webm (falta ' + BACKUP_ORIGINAL + ')');
  lista.push(['movies/intro_original.webm', fs.readFileSync(video), false]);
  return lista;
}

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
  const t = s.split('\n').findIndex(l => l.includes('"name":"TerraxLighting"'));
  if (t >= 0 && /"Screensize Y":"(\d+)"/.test(s.split('\n')[t])) {
    const linhas = s.split('\n'), y = Number(RegExp.$1);
    if (y < TERRAX_Y) {
      linhas[t] = linhas[t].replace(/"Screensize Y":"\d+"/, '"Screensize Y":"' + TERRAX_Y + '"');
      s = linhas.join('\n'); log.push('  plugins.js: TerraxLighting Screensize Y ' + y + ' -> ' + TERRAX_Y + ' (escuridão cobre a tela de 800)'); n++;
    }
  }
  return [s, n];
}

// Janela que já aparece em tela cheia e preta. Fica ao lado do Game.exe, fora da pasta www.
// O FPS boost troca o NW.js do jogo por um mais novo e tem o seu próprio package.json. Os dois
// não podem usar o mesmo "name": o NW.js original dá "erro de perfil" se o perfil for do novo.
function arquivosNw(pastaJogo) {
  const original = fs.existsSync(path.join(pastaJogo, 'natives_blob.bin')); // só existe no NW.js antigo
  return [['package.json', original ? 'package.json' : 'package.fpsboost.json'], ['ptbr_janela.js', 'ptbr_janela.js']]
    .map(([destino, fonte]) => [destino, fs.readFileSync(path.join(__dirname, fonte)), fonte]);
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
    let n = 0, t = 0;
    for (const [rel, conteudo, trad] of arquivosOriginais(www)) {
      const f = path.join(www, rel);
      if (!fs.existsSync(f) || !fs.readFileSync(f).equals(conteudo)) { muda.push([rel, conteudo]); n++; if (trad) t++; }
    }
    if (n) log.push('  img/original + movies/intro_original.webm: ' + n + ' arquivo(s) do modo Original (' + t + ' traduzidos)');
  }
  if (nome === 'jogo') {
    for (const [destino, novo, fonte] of arquivosNw(path.dirname(www))) {
      const f = path.join(www, '..', destino);
      if (!fs.existsSync(f) || !fs.readFileSync(f).equals(novo)) { log.push('  ../' + destino + ': de ' + fonte); muda.push(['../' + destino, novo]); }
    }
  }
  console.log(`[${nome}] ${www}`);
  console.log(log.length ? log.join('\n') : '  nada a mudar (já instalado)');
  if (gravar && muda.length) {
    const bkDir = path.join(__dirname, 'backups', stamp, nome);
    for (const [rel, conteudo] of muda) {
      const f = path.join(www, rel), bk = path.join(bkDir, rel.replace('../', ''));
      if (fs.existsSync(f)) { fs.mkdirSync(path.dirname(bk), { recursive: true }); fs.copyFileSync(f, bk); }
      fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, conteudo);
    }
    console.log(`  gravado (${muda.length} arquivo(s)). Backup: ${bkDir}`);
  }
  total += muda.length;
}
if (DESTINOS.length < 2) console.log(process.argv.includes('--so-jogo') ? '(--so-jogo: o pacote www/ não foi alterado)' : '(pacote www/ não existe no repositório: só o jogo instalado é alterado)');
if (!gravar) console.log(total ? '\nSimulação: nada foi gravado. Rode com --gravar para aplicar.' : '\nTudo já está instalado.');
