// PTBR - depuração de posição (SÓ PARA TESTES, não faz parte do patch)
// Aperte F7 no mapa: grava mapa, variação, posição e direção em posicoes-bugs.txt (pasta do Game.exe).
// F8 no mapa: ganha 1 Pergaminho vazio (item 88), para testar o pergaminho.
// F9 no mapa: abre o "Pergunte o que quiser" dos novos deuses (evento comum 188).
// Instalado/removido por scripts de montagem/depuracao/depuracao.js (linha no www/index.html).
(function() {
    var DIRS = { 2: 'baixo', 4: 'esquerda', 6: 'direita', 8: 'cima' };
    function dois(n) { return (n < 10 ? '0' : '') + n; }

    function gravar() {
        if (!(SceneManager._scene instanceof Scene_Map) || !$gameMap || !$gamePlayer) return;
        var id = $gameMap.mapId();
        var info = $dataMapInfos[id];
        var x = $gamePlayer.x, y = $gamePlayer.y, d = $gamePlayer.direction();
        var fx = $gameMap.roundXWithDirection(x, d), fy = $gameMap.roundYWithDirection(y, d);
        var agora = new Date();
        var quando = dois(agora.getDate()) + '/' + dois(agora.getMonth() + 1) + ' ' + dois(agora.getHours()) + ':' + dois(agora.getMinutes()) + ':' + dois(agora.getSeconds());
        var linha = 'Map' + ('00' + id).slice(-3) + ' ' + (info ? info.name : '?') +
            '  x=' + x + ' y=' + y + '  olhando para ' + (DIRS[d] || d) + ' (tile em frente: ' + fx + ',' + fy + ')' +
            '  ' + quando;
        try {
            var fs = require('fs'), path = require('path');
            var arq = path.join(path.dirname(process.execPath), 'posicoes-bugs.txt');
            fs.appendFileSync(arq, linha + '\r\n', 'utf8');
        } catch (e) {
            console.error('PTBR depuração: não consegui gravar', e);
            return;
        }
        AudioManager.playSe({ name: 'Decision1', volume: 90, pitch: 100, pan: 0 });
        try {
            var it = new Game_Interpreter();
            it.pluginCommand('GabText', ('Posição gravada: Map' + id + ' x=' + x + ' y=' + y).split(' '));
            it.pluginCommand('ShowGab', []);
        } catch (e) { /* sem gab: o som já confirma */ }
        console.log('PTBR depuração: ' + linha);
    }

    function avisar(texto) {
        AudioManager.playSe({ name: "Decision1", volume: 90, pitch: 100, pan: 0 });
        try {
            var it = new Game_Interpreter();
            it.pluginCommand("GabText", texto.split(" "));
            it.pluginCommand("ShowGab", []);
        } catch (e) { /* sem gab: o som já confirma */ }
    }

    function livreNoMapa() {
        return SceneManager._scene instanceof Scene_Map && $gameMap && !$gameMap.isEventRunning() && !$gameMessage.isBusy();
    }

    function darPergaminho() {
        if (!livreNoMapa()) return;
        $gameParty.gainItem($dataItems[88], 1);
        var pena = '';
        if (!$gameParty.hasItem($dataItems[87])) { $gameParty.gainItem($dataItems[87], 1); pena = ' + ' + $dataItems[87].name; }
        avisar("+1 " + $dataItems[88].name + pena + " (agora: " + $gameParty.numItems($dataItems[88]) + ")");
    }

    function perguntar() {
        if (!livreNoMapa()) return;
        $gameTemp.reserveCommonEvent(188);
    }

    document.addEventListener('keydown', function(ev) {
        if (ev.repeat) return;
        if (ev.keyCode === 118) { ev.preventDefault(); gravar(); }        // F7
        if (ev.keyCode === 119) { ev.preventDefault(); darPergaminho(); } // F8
        if (ev.keyCode === 120) { ev.preventDefault(); perguntar(); }     // F9
    });
})();
