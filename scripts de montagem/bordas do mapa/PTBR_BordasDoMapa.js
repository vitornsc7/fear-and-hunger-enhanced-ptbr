(function () {
    'use strict';

    var FAIXA = 64;
    var Z = 8.9;
    var IGNORAR = [7, 10, 13, 32, 54, 64, 72, 186];
    var COR = { 138: '255,255,255' };

    function precisa() {
        if (!$dataMap || $dataMap.parallaxName || IGNORAR.indexOf($gameMap.mapId()) >= 0) return false;
        var tw = $gameMap.tileWidth(), th = $gameMap.tileHeight();
        var estreito = !$gameMap.isLoopHorizontal() && $gameMap.width() * tw < Graphics.width;
        var baixo = !$gameMap.isLoopVertical() && $gameMap.height() * th < Graphics.height;
        return estreito || baixo;
    }

    function faixa(ctx, cor, x0, y0, x1, y1, w, h, horizontal) {
        var g = ctx.createLinearGradient(x0, y0, x1, y1);
        for (var i = 0; i <= 8; i++) {
            var t = i / 8, a = 1 - t;
            g.addColorStop(t, 'rgba(' + cor + ',' + (a * a * (3 - 2 * a)).toFixed(3) + ')');
        }
        ctx.fillStyle = g;
        ctx.fillRect(Math.min(x0, x1), Math.min(y0, y1), horizontal ? Math.abs(x1 - x0) : w, horizontal ? h : Math.abs(y1 - y0));
    }

    function Sprite_BordasDoMapa() { this.initialize.apply(this, arguments); }
    Sprite_BordasDoMapa.prototype = Object.create(Sprite.prototype);
    Sprite_BordasDoMapa.prototype.constructor = Sprite_BordasDoMapa;

    Sprite_BordasDoMapa.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        this.bitmap = new Bitmap(Graphics.width, Graphics.height);
        this.z = Z;
        this._cor = COR[$gameMap.mapId()] || '0,0,0';
        this._chave = null;
        this.update();
    };

    Sprite_BordasDoMapa.prototype.update = function () {
        Sprite.prototype.update.call(this);
        var tw = $gameMap.tileWidth(), th = $gameMap.tileHeight();
        var estreito = !$gameMap.isLoopHorizontal() && $gameMap.width() * tw < Graphics.width;
        var baixo = !$gameMap.isLoopVertical() && $gameMap.height() * th < Graphics.height;
        var esq = estreito ? Math.round($gameMap.adjustX(0) * tw) : -FAIXA;
        var dir = estreito ? Math.round($gameMap.adjustX($gameMap.width()) * tw) : Graphics.width + FAIXA;
        var cima = baixo ? Math.round($gameMap.adjustY(0) * th) : -FAIXA;
        var baixoY = baixo ? Math.round($gameMap.adjustY($gameMap.height()) * th) : Graphics.height + FAIXA;
        var chave = [esq, dir, cima, baixoY].join();
        if (chave === this._chave) return;
        this._chave = chave;
        this.redesenhar(esq, dir, cima, baixoY);
    };

    Sprite_BordasDoMapa.prototype.redesenhar = function (esq, dir, cima, baixo) {
        var b = this.bitmap, W = b.width, H = b.height, ctx = b._context;
        b.clear();
        ctx.save();
        ctx.fillStyle = 'rgb(' + this._cor + ')';
        if (esq > 0) ctx.fillRect(0, 0, esq, H);
        if (dir < W) ctx.fillRect(dir, 0, W - dir, H);
        if (cima > 0) ctx.fillRect(0, 0, W, cima);
        if (baixo < H) ctx.fillRect(0, baixo, W, H - baixo);
        if (esq > -FAIXA) faixa(ctx, this._cor, esq, 0, esq + FAIXA, 0, W, H, true);
        if (dir < W + FAIXA) faixa(ctx, this._cor, dir, 0, dir - FAIXA, 0, W, H, true);
        if (cima > -FAIXA) faixa(ctx, this._cor, 0, cima, 0, cima + FAIXA, W, H, false);
        if (baixo < H + FAIXA) faixa(ctx, this._cor, 0, baixo, 0, baixo - FAIXA, W, H, false);
        ctx.restore();
        b._setDirty();
    };

    var _createLowerLayer = Spriteset_Map.prototype.createLowerLayer;
    Spriteset_Map.prototype.createLowerLayer = function () {
        _createLowerLayer.call(this);
        if (precisa()) {
            this._ptbrBordas = new Sprite_BordasDoMapa();
            this._tilemap.addChild(this._ptbrBordas);
        }
    };
})();
