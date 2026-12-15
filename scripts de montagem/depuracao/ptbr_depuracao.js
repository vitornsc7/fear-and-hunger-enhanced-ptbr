(function () {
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

    function darCorrida() {
        if (!livreNoMapa()) return;
        var lider = $gameParty.leader(), corrida = $dataSkills[71];
        if (!lider || !corrida) return;
        if (lider.isLearnedSkill(71)) { avisar(lider.name() + " já sabe " + corrida.name); return; }
        lider.learnSkill(71);
        $gamePlayer.refresh();
        avisar(lider.name() + " aprendeu " + corrida.name);
    }

    var BORDAS = [
        [4, 8, 20, 'level1_2_A, Nível 1 - Pátio'], [7, 8, 8, 'toilet, Nível 2 - Poço de merda'],
        [10, 8, 6, 'start (cena)'], [13, 8, 6, 'inside_flesh'], [32, 8, 8, 'toilet, Nível 2 - Poço de merda'],
        [54, 8, 8, 'toilet, Nível 2 - Poço de merda'], [64, 8, 6, 'MAP064'], [72, 8, 6, 'MAP001 (cena)'],
        [92, 8, 6, 'MAP092'], [128, 8, 20, 'level1_2_B, Nível 1 - Pátio'], [129, 9, 6, 'Manhandle_scene'],
        [138, 8, 7, 'Dream_final'], [144, 7, 7, 'Grand hall'], [186, 8, 5, 'cave_in']
    ];
    var bordasIdx = -1, bordasPendente = null, bordasAtivo = null;

    function visitarBorda(passo) {
        if (!livreNoMapa() || $gamePlayer.isTransferring()) return;
        bordasIdx = (bordasIdx + passo + BORDAS.length) % BORDAS.length;
        var b = BORDAS[bordasIdx];
        bordasPendente = b[0];
        $gamePlayer.reserveTransfer(b[0], b[1], b[2], 2, 0);
        var texto = 'Bordas ' + (bordasIdx + 1) + '/' + BORDAS.length + ': Map' + b[0] + ' ' + b[3];
        console.log('PTBR depuração: ' + texto);
        setTimeout(function () { if (SceneManager._scene instanceof Scene_Map) avisar(texto); }, 700);
    }

    var _performTransfer = Game_Player.prototype.performTransfer;
    Game_Player.prototype.performTransfer = function () {
        if (this.isTransferring()) {
            bordasAtivo = (bordasPendente !== null && this._newMapId === bordasPendente) ? bordasPendente : null;
            bordasPendente = null;
        }
        _performTransfer.call(this);
    };
    function eventosDesligados() { return bordasAtivo !== null && $gameMap.mapId() === bordasAtivo; }
    var _autoTrigger = Game_Event.prototype.checkEventTriggerAuto;
    Game_Event.prototype.checkEventTriggerAuto = function () { if (!eventosDesligados()) _autoTrigger.call(this); };
    var _updateParallel = Game_Event.prototype.updateParallel;
    Game_Event.prototype.updateParallel = function () { if (!eventosDesligados()) _updateParallel.call(this); };

    // ---- F11: camada de colisão -------------------------------------------
    var colisaoModo = 0; // 0 desligado, 1 colisão, 2 colisão + coordenadas

    function Sprite_PtbrColisao() { this.initialize.apply(this, arguments); }
    Sprite_PtbrColisao.prototype = Object.create(Sprite.prototype);
    Sprite_PtbrColisao.prototype.constructor = Sprite_PtbrColisao;
    Sprite_PtbrColisao.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        var tw = $gameMap.tileWidth(), th = $gameMap.tileHeight();
        this._cols = Math.ceil(Graphics.width / tw) + 2;
        this._rows = Math.ceil(Graphics.height / th) + 2;
        this.bitmap = new Bitmap(this._cols * tw, this._rows * th);
        this.bitmap.fontSize = 11;
        this.bitmap.outlineWidth = 2;
        this._chave = null;
        this.update();
    };
    Sprite_PtbrColisao.prototype.update = function () {
        Sprite.prototype.update.call(this);
        this.visible = colisaoModo > 0;
        if (!this.visible) { this._chave = null; return; }
        var tw = $gameMap.tileWidth(), th = $gameMap.tileHeight();
        var dx = $gameMap.displayX(), dy = $gameMap.displayY();
        var x0 = Math.floor(dx), y0 = Math.floor(dy);
        this.x = Math.round((x0 - dx) * tw);
        this.y = Math.round((y0 - dy) * th);
        var evs = [];
        $gameMap.events().forEach(function (e) {
            if (!e._erased && e.isNormalPriority() && !e.isThrough() && e.x >= x0 - 1 && e.y >= y0 - 1 &&
                e.x <= x0 + this._cols && e.y <= y0 + this._rows) evs.push(e.x + ',' + e.y);
        }, this);
        var chave = [$gameMap.mapId(), colisaoModo, x0, y0, evs.join(';')].join('|');
        if (chave === this._chave) return;
        this._chave = chave;
        this.redesenhar(x0, y0, evs);
    };
    Sprite_PtbrColisao.prototype.redesenhar = function (x0, y0, evs) {
        var b = this.bitmap, tw = $gameMap.tileWidth(), th = $gameMap.tileHeight();
        var temEvento = {};
        evs.forEach(function (k) { temEvento[k] = true; });
        var loopH = $gameMap.isLoopHorizontal(), loopV = $gameMap.isLoopVertical();
        b.clear();
        for (var j = 0; j < this._rows; j++) {
            for (var i = 0; i < this._cols; i++) {
                var mx = x0 + i, my = y0 + j;
                if (loopH) mx = $gameMap.roundX(mx);
                if (loopV) my = $gameMap.roundY(my);
                if (!$gameMap.isValid(mx, my)) continue;
                var px = i * tw, py = j * th;
                var p2 = $gameMap.isPassable(mx, my, 2), p4 = $gameMap.isPassable(mx, my, 4);
                var p6 = $gameMap.isPassable(mx, my, 6), p8 = $gameMap.isPassable(mx, my, 8);
                if (!p2 && !p4 && !p6 && !p8) {
                    b.fillRect(px + 1, py + 1, tw - 2, th - 2, 'rgba(230,30,30,0.40)');
                } else {
                    b.fillRect(px + 1, py + 1, tw - 2, th - 2, 'rgba(40,220,60,0.28)');
                    var R = 'rgba(255,40,40,0.95)';
                    if (!p8) b.fillRect(px, py, tw, 4, R);
                    if (!p2) b.fillRect(px, py + th - 4, tw, 4, R);
                    if (!p4) b.fillRect(px, py, 4, th, R);
                    if (!p6) b.fillRect(px + tw - 4, py, 4, th, R);
                }
                if (temEvento[mx + ',' + my]) {
                    b.fillRect(px + 8, py + 8, tw - 16, th - 16, 'rgba(170,60,255,0.65)');
                }
                if (colisaoModo === 2) b.drawText(mx + ',' + my, px, py + 2, tw, 12, 'center');
            }
        }
    };

    var _createUpperLayerColisao = Spriteset_Map.prototype.createUpperLayer;
    Spriteset_Map.prototype.createUpperLayer = function () {
        this._ptbrColisao = new Sprite_PtbrColisao();
        this.addChild(this._ptbrColisao);
        _createUpperLayerColisao.call(this);
    };

    function alternarColisao() {
        if (!(SceneManager._scene instanceof Scene_Map)) return;
        colisaoModo = (colisaoModo + 1) % 3;
        avisar(['Colisão desligada', 'Colisão: verde anda, vermelho bloqueia, roxo evento', 'Colisão + coordenadas'][colisaoModo]);
    }

    document.addEventListener('keydown', function (ev) {
        if (ev.repeat) return;
        if (ev.keyCode === 122) { ev.preventDefault(); alternarColisao(); } // F11
        if (ev.keyCode === 117) { ev.preventDefault(); visitarBorda(ev.shiftKey ? -1 : 1); } // F6 / Shift+F6
        if (ev.keyCode === 118) { ev.preventDefault(); gravar(); }        // F7
        if (ev.keyCode === 119) { ev.preventDefault(); darPergaminho(); } // F8
        if (ev.keyCode === 120) { ev.preventDefault(); perguntar(); }     // F9
        if (ev.keyCode === 121) { ev.preventDefault(); darCorrida(); }    // F10
    });
})();
