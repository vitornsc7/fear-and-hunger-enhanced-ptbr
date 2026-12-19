(function () {
    var NEUTRA = /^["“]?(?:Deix(?:ar|á-l[oa])(?=\s|$)|Não$|Esquece|Aguentar firme)/i;

    function neutra(texto) {
        return NEUTRA.test(String(texto || '').replace(/\\[A-Za-z]+\[[^\]]*\]/g, '').trim());
    }

    function cancelarCerto(opcoes, cancelar) {
        if (cancelar < 0 || neutra(opcoes[cancelar])) return cancelar;
        for (var i = opcoes.length - 1; i >= 0; i--) if (neutra(opcoes[i])) return i;
        return -1;
    }

    var _setupChoices = Game_Interpreter.prototype.setupChoices;
    Game_Interpreter.prototype.setupChoices = function (params) {
        _setupChoices.call(this, params);
        $gameMessage._choiceCancelType = cancelarCerto($gameMessage._choices, $gameMessage._choiceCancelType);
    };
})();
