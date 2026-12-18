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

    var SEGURAR_PARA_APAGAR_TUDO = 30;
    if (!Input.gamepadMapper[9]) Input.gamepadMapper[9] = 'ptbrStart';
    var BOTAO_START = Input.gamepadMapper[9];
    var _processHandling = Window_NameInput.prototype.processHandling;
    Window_NameInput.prototype.processHandling = function () {
        if (this.isOpen() && this.active) {
            if (Input.isTriggered(BOTAO_START) && this.index() !== 89) {
                this.select(89);
                SoundManager.playCursor();
            }
            if (Input._latestButton === 'menu' && Input._pressedTime === 0 && Input._currentState.menu) {
                if (this._editWindow.add(' ')) SoundManager.playOk();
                else SoundManager.playBuzzer();
            }
            if (Input.isPressed('backspace') || Input.isPressed('cancel')) {
                this._ptbrApagando = (this._ptbrApagando || 0) + 1;
                if (this._ptbrApagando === SEGURAR_PARA_APAGAR_TUDO) {
                    var apagou = false;
                    while (this._editWindow.back()) apagou = true;
                    if (apagou) SoundManager.playCancel();
                }
            } else {
                this._ptbrApagando = 0;
            }
        }
        if (this.isOpen() && this.active && this.index() >= 0 &&
            ((typeof NameInputManager !== 'undefined' && NameInputManager.checkInputText()) ||
                Input.isTriggered('backspace'))) {
            this._ptbrUltimo = this.index();
            this.deselect();
        }
        var repetir = Input.isRepeated;
        Input.isRepeated = function (k) { return k === 'backspace' || k === 'cancel' ? Input.isTriggered(k) : repetir.call(Input, k); };
        try { _processHandling.call(this); } finally { Input.isRepeated = repetir; }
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

    Window_NameInput.LATIN1 =
        [ 'a','b','c','d','e',  'á','à','â','ã','ä',
          'f','g','h','i','j',  'é','è','ê','ë','í',
          'k','l','m','n','o',  'ì','ï','ó','ò','ô',
          'p','q','r','s','t',  'õ','ö','ú','ù','ü',
          'u','v','w','x','y',  '0','1','2','3','4',
          'z','ç','ñ',"'",'-',  '5','6','7','8','9',
          '(',')','[',']','{',  '}','<','>','/','=',
          '+','*','#','$','%',  '^','_','|','~','"',
          '.',',','!','?',':',  ';','&','','Pág.','OK' ];
    Window_NameInput.LATIN2 =
        [ 'î','û','å','æ','ø',  'ð','ý','ÿ','ž','š',
          'ā','ē','ī','ō','ū',  'ŵ','ŷ','þ','œ','ĳ',
          'ß','«','»','','',    '','','','','',
          '','','','','',       '','','','','',
          '','','','','',       '','','','','',
          '','','','','',       '','','','','',
          '','','','','',       '','','','','',
          '','','','','',       '','','','','',
          '','','','','',       '','','','Pág.','OK' ];

    var maiuscula = function (c) {
        if (c.length !== 1) return c;
        var m = c.toUpperCase();
        return m.length === 1 ? m : c;
    };

    var _table = Window_NameInput.prototype.table;
    Window_NameInput.prototype.table = function () {
        var t = _table.call(this);
        return this._ptbrMaiusculas ? t.map(function (p) { return p.map(maiuscula); }) : t;
    };

    var _update = Window_NameInput.prototype.update;
    Window_NameInput.prototype.update = function () {
        _update.call(this);
        var m = this.index() >= 0 && Input.isPressed('shift');
        if (m !== !!this._ptbrMaiusculas) {
            this._ptbrMaiusculas = m;
            this.refresh();
        }
    };

    var _onNameAdd = Window_NameInput.prototype.onNameAdd;
    Window_NameInput.prototype.onNameAdd = function () {
        if (!this.character()) { SoundManager.playBuzzer(); return; }
        _onNameAdd.call(this);
    };

    Window_NameInput.prototype.ptbrValida = function (i) {
        return i === 88 || i === 89 || !!(this.table()[this._page] || [])[i];
    };

    Window_NameInput.prototype.ptbrMaisPerto = function (linha, coluna) {
        var melhor = -1;
        for (var c = 0; c < 10; c++) {
            var i = linha * 10 + c;
            if (this.ptbrValida(i) && (melhor < 0 || Math.abs(c - coluna) < Math.abs(melhor % 10 - coluna))) melhor = i;
        }
        return melhor;
    };

    Window_NameInput.prototype.ptbrVertical = function (antes, passo, wrap) {
        var linha = Math.floor(antes / 10), coluna = antes % 10;
        for (var n = 1; n < 9; n++) {
            var l = linha + passo * n;
            if (l < 0 || l > 8) { if (!wrap) break; l = (l + 9) % 9; }
            var i = this.ptbrMaisPerto(l, coluna);
            if (i >= 0) return i;
        }
        return antes;
    };

    Window_NameInput.prototype.ptbrHorizontal = function (antes, passo, wrap) {
        var linha = Math.floor(antes / 10), coluna = antes % 10;
        for (var n = 1; n < 10; n++) {
            var c = coluna + passo * n;
            if (c < 0 || c > 9) { if (!wrap) break; c = (c + 10) % 10; }
            if (this.ptbrValida(linha * 10 + c)) return linha * 10 + c;
        }
        return antes;
    };

    [['cursorDown', 'ptbrVertical', 1], ['cursorUp', 'ptbrVertical', -1],
        ['cursorRight', 'ptbrHorizontal', 1], ['cursorLeft', 'ptbrHorizontal', -1]].forEach(function (m) {
        var original = Window_NameInput.prototype[m[0]];
        Window_NameInput.prototype[m[0]] = function (wrap) {
            var antes = this._index;
            original.call(this, wrap);
            if (antes >= 0 && !this.ptbrValida(this._index)) this._index = this[m[1]](antes, m[2], wrap);
        };
    });

    Window_NameInput.prototype.ptbrAjustarPagina = function () {
        if (this._index < 0 || this.ptbrValida(this._index)) return;
        var linha = Math.floor(this._index / 10), coluna = this._index % 10;
        for (var n = 0; n < 9; n++) {
            var linhas = [linha - n, linha + n];
            for (var k = 0; k < 2; k++) {
                if (linhas[k] < 0 || linhas[k] > 8) continue;
                var i = this.ptbrMaisPerto(linhas[k], coluna);
                if (i >= 0) { this._index = i; this.updateCursor(); return; }
            }
        }
    };

    ['cursorPagedown', 'cursorPageup'].forEach(function (nome) {
        var original = Window_NameInput.prototype[nome];
        Window_NameInput.prototype[nome] = function () {
            original.call(this);
            this.ptbrAjustarPagina();
        };
    });

    var _hitTest = Window_NameInput.prototype.hitTest;
    Window_NameInput.prototype.hitTest = function (x, y) {
        var i = _hitTest.call(this, x, y);
        return i >= 0 && !this.ptbrValida(i) ? -1 : i;
    };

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
