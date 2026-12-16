(function () {
    'use strict';

    var DARCE = 119, PAG_TRONCO_DARCE = 7, ESPERA = 90;
    var SEM_PAGINA = {
        19: [1, 2],
        21: [0, 1, 2, 3, 4, 5, 6]
    };
    var causas = {};
    var preparado = false;

    function mataTodos(pagina) {
        return pagina.list.some(function (c) {
            return c.code === 331 && c.parameters[0] === -1 && c.parameters[1] === 1 && c.parameters[2] === 0 && c.parameters[3] >= 9999;
        });
    }

    function registroDeMembros(tropa) {
        var blocos = [];
        tropa.pages.forEach(function (p) {
            if (!p.conditions.turnEnding || p.conditions.enemyValid) return;
            p.list.forEach(function (c, i) {
                var a = p.list[i + 1], b = p.list[i + 2], q = c.parameters;
                if (c.code === 111 && c.indent === 0 && q[0] === 5 && q[2] === 1 && q[3] === 1 &&
                    a.code === 121 && a.indent === 1 && b.code === 0 && p.list[i + 3].code === 412) {
                    blocos.push(c, a, b, p.list[i + 3]);
                }
            });
        });
        return blocos;
    }

    function preparar() {
        $dataTroops[DARCE].pages[PAG_TRONCO_DARCE].conditions.turnEnding = true;
        $dataTroops.forEach(function (tropa) {
            if (!tropa) return;
            tropa.pages.forEach(function (p) {
                var c = p.conditions;
                if (!c.turnEnding || !c.enemyValid || !mataTodos(p)) return;
                if (c.enemyHp === 0) {
                    c.turnEnding = false;
                    p.list = registroDeMembros(tropa).concat(p.list);
                } else {
                    (causas[tropa.id] = causas[tropa.id] || []).push({ parte: c.enemyIndex, vida: c.enemyHp });
                }
            });
        });
    }

    var _isDatabaseLoaded = DataManager.isDatabaseLoaded;
    DataManager.isDatabaseLoaded = function () {
        if (!_isDatabaseLoaded.call(this)) return false;
        if (!preparado) {
            preparado = true;
            preparar();
        }
        return true;
    };

    function soAvisa(pagina) {
        return pagina.conditions.enemyValid && pagina.conditions.enemyHp === 0 && pagina.list.every(function (c) {
            return c.code === 0 || c.code === 108 || c.code === 356;
        });
    }

    var _meetsConditions = Game_Troop.prototype.meetsConditions;
    Game_Troop.prototype.meetsConditions = function (pagina) {
        if (this.isAllDead() && soAvisa(pagina)) return false;
        return _meetsConditions.call(this, pagina);
    };

    function parteFatal() {
        var membros = $gameTroop.members(), id = $gameTroop._troopId;
        var partes = SEM_PAGINA[id];
        if (partes && partes.every(function (i) { return membros[i].isDead(); })) return membros[partes[0]];
        var causa = (causas[id] || []).filter(function (c) {
            return membros[c.parte].hpRate() * 100 <= c.vida;
        })[0];
        return causa ? membros[causa.parte] : null;
    }

    function avisar(inimigo) {
        var nome = inimigo.enemy().name.replace(/\s*\[.*$/, '');
        var it = new Game_Interpreter();
        it.pluginCommand('ClearGab', []);
        it.pluginCommand('GabText', (nome + ' dá seu último suspiro...').split(' '));
        it.pluginCommand('ShowGab', []);
        BattleManager._logWindow._waitCount = ESPERA;
    }

    var _setup = BattleManager.setup;
    BattleManager.setup = function () {
        _setup.apply(this, arguments);
        this._ultimoSuspiro = false;
    };

    var _processTurn = BattleManager.processTurn;
    BattleManager.processTurn = function () {
        var quem = this._subject, acao = quem.currentAction();
        if (!this._ultimoSuspiro && quem.isEnemy() && acao && acao.isValid()) {
            var inimigo = parteFatal();
            if (inimigo) {
                this._ultimoSuspiro = true;
                avisar(inimigo);
                return;
            }
        }
        _processTurn.call(this);
    };
})();
