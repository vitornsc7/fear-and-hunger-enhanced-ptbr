(function () {
    'use strict';

    var CELULAS = {
        1: [[17, 39], [17, 40], [48, 48], [15, 60], [15, 61]], // level1_A
        3: [[45, 30]], // Level1_3_A
        6: [[22, 48]], // level3_A
        29: [[48, 48], [61, 48], [19, 49], [32, 49], [19, 50], [32, 50], [13, 60], [13, 61]], // level1_B
        31: [[45, 30], [22, 49], [22, 50]], // Level1_3_B
        37: [[61, 33], [22, 48]], // level3_B
        51: [[62, 48], [43, 53], [56, 53], [43, 54], [56, 54], [59, 68], [53, 69], [59, 69], [53, 70], [59, 70], [53, 71]], // level1_C
        53: [[45, 30]], // Level1_3_C
        59: [[61, 33], [54, 36], [54, 37], [54, 38], [22, 48]], // level3_C
        62: [[22, 48]], // Smash_pit
        94: [[45, 30]], // template_map1
        171: [[61, 48], [19, 49], [32, 49], [19, 50], [32, 50], [13, 60], [13, 61]], // Dungeons
        172: [[61, 33]], // Prisons
        177: [[17, 39], [17, 40], [15, 60], [15, 61]], // Inside3
        181: [[45, 30]], // Prom
        183: [[19, 49], [32, 49], [19, 50], [32, 50], [13, 60], [13, 61], [13, 62]], // level1_D
    };

    var bloqueadas = {};
    Object.keys(CELULAS).forEach(function (id) {
        var s = {};
        CELULAS[id].forEach(function (c) { s[c[0] + ',' + c[1]] = true; });
        bloqueadas[id] = s;
    });

    var _isPassable = Game_Map.prototype.isPassable;
    Game_Map.prototype.isPassable = function (x, y, d) {
        var s = bloqueadas[this.mapId()];
        if (s && s[x + ',' + y]) return false;
        return _isPassable.call(this, x, y, d);
    };
})();
