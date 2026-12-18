(function () {
    'use strict';

    // Ação forçada (comando 339): sem ninguém vivo no grupo não há alvo, e o jogo parava
    // com "Cannot read properties of null (reading 'scope')" em vez do fim de jogo.
    var _command339 = Game_Interpreter.prototype.command339;
    Game_Interpreter.prototype.command339 = function () {
        if ($gameParty.inBattle() && $gameParty.isAllDead()) return true;
        return _command339.call(this);
    };
})();
