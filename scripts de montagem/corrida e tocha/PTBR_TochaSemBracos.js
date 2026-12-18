(function () {
  "use strict";

  var ITEM_TOCHA = 5;
  var SW_TOCHA_ACESA = 3151;
  var VAR_TEMPO_TOCHA = 398;
  var EVENTO_TOCHA = 288;

  var SEGUNDO_BRACO = [
    [246, 37], // Mercenário
    [242, 249], // Cavaleira
    [243, 253], // Sacerdote sombrio
    [244, 257], // Forasteiro
    [375, 386], // Casamento da carne
    [380, 391], // Fusão
  ];

  function semOsDoisBracos() {
    if (!$gameSwitches) return false;
    for (var i = 0; i < SEGUNDO_BRACO.length; i++) {
      if ($gameSwitches.value(SEGUNDO_BRACO[i][0]))
        return $gameSwitches.value(SEGUNDO_BRACO[i][1]);
    }
    return false;
  }

  var _canUse = Game_Party.prototype.canUse;
  Game_Party.prototype.canUse = function (item) {
    if (
      item &&
      DataManager.isItem(item) &&
      item.id === ITEM_TOCHA &&
      semOsDoisBracos()
    )
      return false;
    return _canUse.call(this, item);
  };

  var _update = Scene_Map.prototype.update;
  Scene_Map.prototype.update = function () {
    _update.call(this);
    if (
      $gameSwitches.value(SW_TOCHA_ACESA) &&
      $gameVariables.value(VAR_TEMPO_TOCHA) > 0 &&
      semOsDoisBracos()
    ) {
      $gameVariables.setValue(VAR_TEMPO_TOCHA, 0);
      $gameMap._commonEvents.forEach(function (ce) {
        if (ce._commonEventId === EVENTO_TOCHA && ce._interpreter)
          ce._interpreter._waitCount = 0;
      });
    }
  };
})();
