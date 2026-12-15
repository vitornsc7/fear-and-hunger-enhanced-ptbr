const fs = require('fs'), path = require('path');

const JOGO = (function () {
  for (let d = __dirname; ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, 'Game.exe')) && fs.existsSync(path.join(d, 'www', 'index.html'))) return path.join(d, 'www');
    if (path.dirname(d) === d) throw new Error('Pasta do jogo (Game.exe + www/index.html) não encontrada acima de ' + __dirname);
  }
})();
const INDEX = path.join(JOGO, 'index.html');
const ALVO = path.join(JOGO, 'js', 'ptbr_depuracao.js');
const TAG = '        <script type="text/javascript" src="js/ptbr_depuracao.js"></script>';
const remover = process.argv.includes('--remover');

let html = fs.readFileSync(INDEX, 'utf8');
const nl = html.includes('\r\n') ? '\r\n' : '\n';
const linhas = html.split(nl);
const tem = linhas.some(l => l.includes('js/ptbr_depuracao.js'));

if (remover) {
  if (tem) fs.writeFileSync(INDEX, linhas.filter(l => !l.includes('js/ptbr_depuracao.js')).join(nl));
  if (fs.existsSync(ALVO)) fs.unlinkSync(ALVO);
  console.log('Depuração removida do jogo.' + (tem ? '' : ' (já não estava no index.html)'));
} else {
  fs.copyFileSync(path.join(__dirname, 'ptbr_depuracao.js'), ALVO);
  if (!tem) {
    const i = linhas.findIndex(l => l.includes('js/main.js'));
    if (i < 0) throw new Error('index.html: linha do main.js não encontrada');
    linhas.splice(i + 1, 0, TAG);
    fs.writeFileSync(INDEX, linhas.join(nl));
  }
  console.log('Depuração instalada no jogo. F6 mapas com bordas, F7 posição, F8 pergaminho, F9 perguntar, F10 corrida, F11 colisão (no mapa). Posições em ' + path.join(path.dirname(JOGO), 'posicoes-bugs.txt'));
}
