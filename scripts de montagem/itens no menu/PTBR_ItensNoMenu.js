(function () {
    'use strict';

    var SEMPRE_FECHA = { 84: true }; // Pergaminho vazio

    var COMANDOS_OK = {
        0: 1, 101: 1, 401: 1, 102: 1, 402: 1, 403: 1, 404: 1, 108: 1, 408: 1,
        111: 1, 411: 1, 412: 1, 112: 1, 113: 1, 413: 1, 115: 1, 117: 1,
        118: 1, 119: 1, 121: 1, 122: 1, 126: 1, 127: 1, 128: 1, 230: 1,
        231: 1, 232: 1, 235: 1, 249: 1, 250: 1, 313: 1, 315: 1, 318: 1, 356: 1
    };
    var PLUGINS_OK = { GabText: 1, ShowGab: 1 };

    var cache = {};

    function analisar(id, vistos) {
        if (SEMPRE_FECHA[id]) return null;
        var ev = $dataCommonEvents[id];
        if (!ev) return null;
        vistos = vistos || {};
        if (vistos[id]) return { imagens: [] };
        vistos[id] = true;
        var imagens = [];
        for (var i = 0; i < ev.list.length; i++) {
            var c = ev.list[i];
            if (!COMANDOS_OK[c.code]) return null;
            if (c.code === 356) {
                var nome = String(c.parameters[0]).split(' ')[0];
                if (!PLUGINS_OK[nome]) return null;
            } else if (c.code === 117) {
                var filho = analisar(c.parameters[0], vistos);
                if (!filho) return null;
                imagens = imagens.concat(filho.imagens);
            } else if (c.code === 231) {
                imagens.push(c.parameters[0]);
            }
        }
        return { imagens: imagens };
    }

    function infoEvento(id) {
        if (!(id in cache)) cache[id] = analisar(id);
        return cache[id];
    }

    function Window_PTBRAviso() {
        this.initialize.apply(this, arguments);
    }
    Window_PTBRAviso.prototype = Object.create(Window_Base.prototype);
    Window_PTBRAviso.prototype.constructor = Window_PTBRAviso;

    Window_PTBRAviso.prototype.initialize = function () {
        var w = Math.min(Graphics.boxWidth - 80, 760);
        var h = this.fittingHeight(1);
        Window_Base.prototype.initialize.call(this, (Graphics.boxWidth - w) / 2, Graphics.boxHeight - h - 24, w, h);
        this.openness = 0;
        this._fila = [];
        this._tempo = 0;
        this._gabQueue = [];
        this._gabRunning = false;
    };

    Window_PTBRAviso.prototype.addGabData = function (gab) { this.mostrar(gab[0]); };
    Window_PTBRAviso.prototype.forceGabData = function (gab) { this.mostrar(gab[0]); };
    Window_PTBRAviso.prototype.clearGabData = function () { this._fila = []; };

    Window_PTBRAviso.prototype.mostrar = function (texto) {
        if (texto) this._fila.push(texto);
    };

    Window_PTBRAviso.prototype.update = function () {
        Window_Base.prototype.update.call(this);
        if (this._tempo > 0) {
            this._tempo--;
            if (this._tempo === 0) this.close();
        } else if (this._fila.length && this.isClosed()) {
            var texto = this._fila.shift();
            this._textoAtual = texto;
            this.contents.clear();
            var largura = this.textWidthEx(texto);
            this.drawTextEx(texto, Math.max(0, (this.contentsWidth() - largura) / 2), 0);
            this._tempo = 150;
            this.open();
        }
    };

    Window_PTBRAviso.prototype.textWidthEx = function (texto) {
        return this.drawTextEx(texto, 0, this.contents.height + 100);
    };

    var _create = Scene_Item.prototype.create;
    Scene_Item.prototype.create = function () {
        _create.call(this);
        this._ptbrImagens = new Sprite();
        this.addChild(this._ptbrImagens);
        this._ptbrSpritesImagem = {};
        var camada = new WindowLayer();
        var w = Graphics.boxWidth, h = Graphics.boxHeight;
        camada.move((Graphics.width - w) / 2, (Graphics.height - h) / 2, w, h);
        this.addChild(camada);
        var original = this._windowLayer;
        this._windowLayer = camada;
        Scene_Map.prototype.createMessageWindow.call(this);
        this._ptbrAviso = new Window_PTBRAviso();
        this.addWindow(this._ptbrAviso);
        this._windowLayer = original;
        this._gabWindow = this._ptbrAviso;
    };

    Scene_Item.prototype.ptbrVoltarAoItem = function (item) {
        var lista = this._itemWindow;
        var acabou = !item || $gameParty.numItems(item) <= 0;
        var posicao = lista.index();
        lista.refresh();
        var nova = acabou ? -1 : lista._data.indexOf(item);
        if (nova < 0) nova = Math.max(0, Math.min(posicao, lista.maxItems() - 1));
        lista.select(nova);
        if (acabou && this._actorWindow.visible) this.hideSubWindow(this._actorWindow);
        return acabou;
    };

    var _useItem = Scene_Item.prototype.useItem;
    Scene_Item.prototype.useItem = function () {
        this._ptbrItem = this.item();
        _useItem.call(this);
        if (!this._ptbrInterp && !SceneManager.isSceneChanging()) this.ptbrVoltarAoItem(this._ptbrItem);
    };

    var _checkCommonEvent = Scene_Item.prototype.checkCommonEvent;
    Scene_Item.prototype.checkCommonEvent = function () {
        if ($gameTemp.isCommonEventReserved() && !this._ptbrInterp) {
            var ev = $gameTemp.reservedCommonEvent();
            var info = ev && infoEvento(ev.id);
            if (info) {
                $gameTemp.clearCommonEvent();
                this.ptbrIniciar(ev, info);
                return;
            }
        }
        _checkCommonEvent.call(this);
    };

    Scene_Item.prototype.ptbrIniciar = function (ev, info) {
        info.imagens.forEach(function (id) {
            if (!this._ptbrSpritesImagem[id]) {
                this._ptbrSpritesImagem[id] = new Sprite_Picture(id);
                this._ptbrImagens.addChild(this._ptbrSpritesImagem[id]);
            }
        }, this);
        if (info.imagens.length) this._windowLayer.visible = false;
        this._ptbrInterp = new Game_Interpreter();
        this._ptbrInterp.setup(ev.list);
        this._ptbrJanelas = null;
        this._ptbrEspera = 0;
    };

    var _update = Scene_Item.prototype.update;
    Scene_Item.prototype.update = function () {
        if (this._ptbrInterp) {
            this.ptbrAtualizar();
            if (this._ptbrInterp) {
                Scene_ItemBase.prototype.update.call(this);
                return;
            }
        }
        _update.call(this);
    };

    Scene_Item.prototype.ptbrAtualizar = function () {
        if (!this._ptbrJanelas) this._ptbrJanelas = [];
        [this._itemWindow, this._actorWindow].forEach(function (w) {
            if (w.active) {
                if (this._ptbrJanelas.indexOf(w) < 0) this._ptbrJanelas.push(w);
                w.deactivate();
            }
        }, this);
        $gameScreen.updatePictures();
        if (this._ptbrInterp.isRunning()) {
            this._ptbrInterp.update();
            return;
        }
        if (!this._messageWindow.isClosed() || $gameMessage.isBusy()) return;
        if (++this._ptbrEspera < 6) return;
        this.ptbrTerminar();
    };

    Scene_Item.prototype.ptbrTerminar = function () {
        this._ptbrInterp = null;
        this._windowLayer.visible = true;
        this._actorWindow.refresh();
        var janelas = this._ptbrJanelas || [];
        this._ptbrJanelas = null;
        var acabou = this.ptbrVoltarAoItem(this._ptbrItem);
        if (!acabou && this._actorWindow.visible && janelas.indexOf(this._actorWindow) >= 0) {
            this._actorWindow.activate();
        } else {
            if (this._actorWindow.visible) this.hideSubWindow(this._actorWindow);
            this.activateItemWindow();
        }
        if ($gameTemp.isCommonEventReserved()) _checkCommonEvent.call(this);
    };
})();
