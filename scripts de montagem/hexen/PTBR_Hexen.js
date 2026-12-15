(function () {
    'use strict';

    var SW_HEXEN = 1210;
    var SW_SETAS = 1212;
    var CONTADOR = {
        '62,750,562': { x: 842, y: 583, escala: 76 },   // dezena
        '63,763,562': { x: 852, y: 583, escala: 76 },   // unidade
        '61,610,560': { x: 705, y: 592, escala: 65 }    // ícone
    };
    var SETAS = ['up', 'down', 'left', 'right'];
    var TOQUES = ['ok', 'cancel'];

    var _showPicture = Game_Screen.prototype.showPicture;
    Game_Screen.prototype.showPicture = function (pictureId, name, origin, x, y, scaleX, scaleY, opacity, blendMode) {
        var novo = !(window.PTBR_ModoOriginal && window.PTBR_ModoOriginal()) && /^the_hexen_(\d|soulgem1)$/.test(name) && origin === 0 && CONTADOR[pictureId + ',' + x + ',' + y];
        if (novo && scaleX === 100 && scaleY === 100) { x = novo.x; y = novo.y; scaleX = scaleY = novo.escala; }
        _showPicture.call(this, pictureId, name, origin, x, y, scaleX, scaleY, opacity, blendMode);
    };

    var quadro = 0, aberta = false, ultimo = {}, sessao = 0, inicio = 0;

    function hexenAberta() { return !!($gameSwitches && $gameSwitches.value(SW_HEXEN)); }

    var _inputUpdate = Input.update;
    Input.update = function () {
        _inputUpdate.call(this);
        quadro++;
        var agora = hexenAberta();
        if (agora && !aberta) { ultimo = {}; sessao++; inicio = quadro - 1; }
        aberta = agora;
        if (!agora || ($gameMessage && $gameMessage.isBusy())) return;
        SETAS.forEach(function (b) { if (Input.isRepeated(b)) ultimo[b] = quadro; });
        TOQUES.forEach(function (b) { if (Input.isTriggered(b)) ultimo[b] = quadro; });
    };

    function consumir(interp, botao) {
        if (interp._ptbrSessao !== sessao) { interp._ptbrSessao = sessao; interp._ptbrVisto = {}; }
        var visto = interp._ptbrVisto[botao];
        if (visto === undefined) visto = inicio;
        var t = ultimo[botao];
        if (t !== undefined && t > visto) { interp._ptbrVisto[botao] = t; return true; }
        return false;
    }

    var _command111 = Game_Interpreter.prototype.command111;
    Game_Interpreter.prototype.command111 = function () {
        if (this._params[0] === 11 && this._eventId > 0 && hexenAberta()) {
            var result = consumir(this, this._params[1]);
            this._branch[this._indent] = result;
            if (!result) this.skipBranch();
            return true;
        }
        return _command111.call(this);
    };

    function paginaDasSetas(interp) {
        var ev = interp._eventId > 0 && $gameMap.event(interp._eventId);
        var pg = ev && ev.page();
        var c = pg && pg.conditions;
        return !!(c && c.switch1Valid && c.switch1Id === SW_HEXEN && c.switch2Valid && c.switch2Id === SW_SETAS);
    }

    var _command230 = Game_Interpreter.prototype.command230;
    Game_Interpreter.prototype.command230 = function () {
        if ([3, 5, 6].indexOf(this._params[0]) >= 0 && hexenAberta() && paginaDasSetas(this)) {
            this.wait(1);
            return true;
        }
        return _command230.call(this);
    };
})();
