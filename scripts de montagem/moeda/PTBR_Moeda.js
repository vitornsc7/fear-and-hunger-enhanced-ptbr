(function () {
    'use strict';

    function eMoeda(animacao) {
        return !!animacao && animacao.position === 3 && animacao.animation1Name === 'coin_flip';
    }

    var _createPictures = Spriteset_Map.prototype.createPictures;
    Spriteset_Map.prototype.createPictures = function () {
        this._ptbrMoeda = new Sprite();
        this._ptbrMoeda.setFrame(0, 0, Graphics.width, Graphics.height);
        this.addChild(this._ptbrMoeda);
        _createPictures.call(this);
    };

    var _startAnimation = Sprite_Character.prototype.startAnimation;
    Sprite_Character.prototype.startAnimation = function (animacao, espelhar, atraso) {
        var cena = SceneManager._scene;
        var camada = cena && cena._spriteset && cena._spriteset._ptbrMoeda;
        if (!camada || !eMoeda(animacao)) {
            _startAnimation.call(this, animacao, espelhar, atraso);
            return;
        }
        var sprite = new Sprite_Animation();
        sprite.setup(this._effectTarget, animacao, espelhar, atraso);
        camada.addChild(sprite);
        this._animationSprites.push(sprite);
    };
})();
