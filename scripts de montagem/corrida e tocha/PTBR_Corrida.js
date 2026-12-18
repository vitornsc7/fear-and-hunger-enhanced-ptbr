(function () {
  "use strict";

  var _updateDashing = Game_Player.prototype.updateDashing;
  Game_Player.prototype.updateDashing = function () {
    _updateDashing.call(this);
    if (this._dashing && !this.isMoving() && Input.isPressed("shift")) {
      this._dashing = false;
    }
  };
})();
