(function () {
    var MAPAS = [158, 173, 178, 179, 180];
    var LARGURA = 816, ALTURA = 624;
    var SANGRIA = 64;
    var RETRATO_DIREITA = 500;

    function ativo() {
        return Graphics.width > LARGURA && Graphics.height >= ALTURA && !!$gameMap && MAPAS.indexOf($gameMap.mapId()) >= 0;
    }

    function trocar(classe, nome, valor) {
        var antigo = classe.prototype[nome];
        classe.prototype[nome] = function () {
            return ativo() ? valor() : antigo.apply(this, arguments);
        };
    }

    function colunas() { return LARGURA / $gameMap.tileWidth(); }
    function linhas() { return ALTURA / $gameMap.tileHeight(); }

    trocar(Game_Map, 'screenTileX', colunas);
    trocar(Game_Map, 'screenTileY', linhas);
    trocar(Game_Player, 'centerX', function () { return (colunas() - 1) / 2; });
    trocar(Game_Player, 'centerY', function () { return (linhas() - 1) / 2; });

    var _start = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        _start.call(this);
        var palco = ativo() ? $gameMap.mapId() : 0;
        if (palco && $gameMap._ptbrPalco !== palco) $gamePlayer.center($gamePlayer.x, $gamePlayer.y);
        $gameMap._ptbrPalco = palco;
    };

    function margemX() { return Math.round((Graphics.width - LARGURA) / 2); }
    function margemY() { return Math.round((Graphics.height - ALTURA) / 2); }

    function desenharBarras(sp) {
        var b = sp.bitmap = new Bitmap(Graphics.width + SANGRIA * 2, Graphics.height + SANGRIA * 2);
        b.fillAll('black');
        b.clearRect(margemX() + SANGRIA, margemY() + SANGRIA, LARGURA, ALTURA);
        sp.x = sp.y = -SANGRIA;
    }

    var _createPictures = Spriteset_Map.prototype.createPictures;
    Spriteset_Map.prototype.createPictures = function () {
        if (ativo()) {
            this._ptbrBarras = new Sprite();
            this.addChild(this._ptbrBarras);
        }
        _createPictures.call(this);
    };

    var _updatePosition = Spriteset_Map.prototype.updatePosition;
    Spriteset_Map.prototype.updatePosition = function () {
        _updatePosition.call(this);
        var barras = this._ptbrBarras;
        if (!barras || !ativo()) return;
        if (!barras.bitmap) desenharBarras(barras);
        for (var i = 0; this.children[i] !== barras; i++) {
            this.children[i].x = margemX();
            this.children[i].y = margemY();
        }
    };

    var _retrato = Sprite_Picture.prototype.updatePosition;
    Sprite_Picture.prototype.updatePosition = function () {
        _retrato.call(this);
        var p = this.picture();
        if (!p || !/^portra/.test(p.name()) || !ativo()) return;
        this.x += Math.round((Graphics.width - LARGURA) * (p.x() / RETRATO_DIREITA).clamp(0, 1));
    };
})();
