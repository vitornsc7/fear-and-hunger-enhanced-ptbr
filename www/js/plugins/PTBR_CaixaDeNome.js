(function () {
    var LARGURA = 720;

    var _onKeyDown = Input._onKeyDown;
    Input._onKeyDown = function (event) {
        if (SceneManager._scene instanceof Scene_Name && event.key && event.key.length === 1 &&
            !event.ctrlKey && !event.altKey && !event.metaKey) {
            return;
        }
        _onKeyDown.call(this, event);
    };

    var _processHandling = Window_NameInput.prototype.processHandling;
    Window_NameInput.prototype.processHandling = function () {
        if (this.isOpen() && this.active && this.index() >= 0 &&
            ((typeof NameInputManager !== 'undefined' && NameInputManager.checkInputText()) ||
                Input.isRepeated('backspace'))) {
            this._ptbrUltimo = this.index();
            this.deselect();
        }
        _processHandling.call(this);
    };

    var _processOk = Window_NameInput.prototype.processOk;
    Window_NameInput.prototype.processOk = function () {
        if (this.index() < 0) { this.onNameOk(); return; }
        _processOk.call(this);
    };

    var _processCursorMove = Window_NameInput.prototype.processCursorMove;
    Window_NameInput.prototype.processCursorMove = function () {
        if (this.index() < 0 && this.isOpenAndActive() &&
            ['down', 'up', 'right', 'left'].some(function (k) { return Input.isRepeated(k); })) {
            this.select(this._ptbrUltimo || 0);
            SoundManager.playCursor();
            return;
        }
        _processCursorMove.call(this);
    };

    var _updateCursor = Window_NameInput.prototype.updateCursor;
    Window_NameInput.prototype.updateCursor = function () {
        if (this.index() < 0) { this.setCursorRect(0, 0, 0, 0); return; }
        _updateCursor.call(this);
    };

    ['LATIN1', 'LATIN2'].forEach(function (t) {
        var tab = Window_NameInput[t];
        if (tab) for (var i = 0; i < tab.length; i++) if (tab[i] === 'Page') tab[i] = 'Pág.';
    });

    // Símbolo do espaço na grade
    var _refresh = Window_NameInput.prototype.refresh;
    Window_NameInput.prototype.refresh = function () {
        _refresh.call(this);
        var table = this.table()[this._page] || [];
        for (var index = 0; index < table.length; index++) {
            if (table[index] !== ' ') continue;
            var rect = this.itemRect(index);
            var w = 17, h = 9;
            var x = rect.x + (rect.width - w) / 2 + 0.3;
            var y = rect.y + (rect.height - h) / 2 + 1.3;
            var ctx = this.contents._context;
            var caminho = function () {
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x, y + h);
                ctx.lineTo(x + w, y + h);
                ctx.lineTo(x + w, y);
            };
            ctx.save();
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            caminho();
            ctx.strokeStyle = this.contents.outlineColor;
            ctx.lineWidth = 2.4 + this.contents.outlineWidth - 1;
            ctx.stroke();
            ctx.filter = 'blur(0.35px)';
            caminho();
            ctx.strokeStyle = this.normalColor();
            ctx.lineWidth = 2.4;
            ctx.stroke();
            ctx.restore();
            this.contents._setDirty();
        }
    };

    Window_NameEdit.prototype.drawChar = function (index) {
        var rect = this.itemRect(index);
        var ch = this._name[index] || '';
        var w = this.textWidth(ch);
        this.resetTextColor();
        this.drawText(ch, rect.x + Math.round((rect.width - w) / 2), rect.y, w + 8);
    };

    Window_NameEdit.prototype.windowWidth = function () {
        return Math.min(LARGURA, Graphics.boxWidth);
    };

    var _itemRect = Window_NameInput.prototype.itemRect;
    Window_NameInput.prototype.itemRect = function (index) {
        var rect = _itemRect.call(this, index);
        rect.x += Math.max(0, Math.floor((this.contentsWidth() - 444) / 2));
        return rect;
    };
})();
