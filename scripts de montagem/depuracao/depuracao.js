// Instala ou remove a depuração de posição (F7) SÓ no jogo instalado. Nunca vai para o pacote do patch.
//
// Uso:  node depuracao.js            (instala)
//       node depuracao.js --remover  (remove)
//
// Como funciona: copia ptbr_depuracao.js para Fear & Hunger/www/js/ e acrescenta uma linha <script> no
// www/index.html (arquivo que o pacote não tem e que nenhum outro script nosso mexe). Não toca em plugins.js,
// mapas, saves nem texto. As posições ficam em Fear & Hunger/posicoes-bugs.txt.
const fs = require('fs'), path = require('path');

const JOGO = path.resolve(__dirname, '..', '..', '..', '..', 'www');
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
  console.log('Depuração instalada no jogo. Aperte F7 no mapa; posições em ' + path.join(path.dirname(JOGO), 'posicoes-bugs.txt'));
}
