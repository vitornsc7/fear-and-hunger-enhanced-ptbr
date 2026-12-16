(function () {
    'use strict';

    var VAR_MONSTRO = 404, SW_EMBOSCADA = 3541;
    var camas = new WeakMap();

    function eCama(lista) {
        if (!lista) return false;
        if (!camas.has(lista)) {
            camas.set(lista, lista.some(function (c) { return c.code === 352; }) &&
                lista.some(function (c) { return c.code === 118 && /SKIP_SELECTION/.test(c.parameters[0]); }));
        }
        return camas.get(lista);
    }

    var _command122 = Game_Interpreter.prototype.command122;
    Game_Interpreter.prototype.command122 = function () {
        var p = this._params;
        if (this._index === 0 && p[0] === VAR_MONSTRO && p[1] === VAR_MONSTRO && p[2] === 0 && p[3] === 0 && p[4] === 0 && eCama(this._list)) {
            $gameSwitches.setValue(SW_EMBOSCADA, false);
        }
        return _command122.call(this);
    };
})();
