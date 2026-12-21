(function () {
    var RESOLUCOES = [
        { nome: '1280 x 720', largura: 1280, altura: 720 },
        { nome: '1280 x 800', largura: 1280, altura: 800 },
        { nome: 'Original', largura: 816, altura: 624, caixaL: 816, caixaA: 624, original: true }
    ];
    var CAIXA_L = 1280, CAIXA_A = 720;
    var GAB_WIDESCREEN = 96;
    var ALTURA_ORIGINAL = 624;

    function resolucaoDaTela() {
        var l = window.screen && screen.width, a = window.screen && screen.height;
        if (!l || !a) return 0;
        var prop = Math.max(l, a) / Math.min(l, a), melhor = 0;
        RESOLUCOES.forEach(function (r, i) {
            if (r.original) return;
            var m = RESOLUCOES[melhor];
            if (Math.abs(r.largura / r.altura - prop) < Math.abs(m.largura / m.altura - prop)) melhor = i;
        });
        return melhor;
    }

    function lerResolucao(config) {
        var i = Number(config.ptbrResolucao) || 0;
        var escolhida = !!RESOLUCOES[i] && (!!config.ptbrResolucaoEscolhida || i !== 0);
        ConfigManager.ptbrResolucaoEscolhida = escolhida;
        ConfigManager.ptbrResolucao = escolhida ? i : resolucaoDaTela();
    }

    lerResolucao({});

    function atual() {
        var i = Number(ConfigManager.ptbrResolucao) || 0;
        return RESOLUCOES[i] || RESOLUCOES[0];
    }

    function caixaL() { return atual().caixaL || CAIXA_L; }
    function caixaA() { return atual().caixaA || CAIXA_A; }
    function modoOriginal() { return !!atual().original; }
    window.PTBR_ModoOriginal = modoOriginal;

    var _makeData = ConfigManager.makeData;
    ConfigManager.makeData = function () {
        var config = _makeData.call(this);
        config.ptbrResolucao = this.ptbrResolucaoEscolhida ? this.ptbrResolucao : 0;
        config.ptbrResolucaoEscolhida = this.ptbrResolucaoEscolhida;
        return config;
    };

    var _applyData = ConfigManager.applyData;
    ConfigManager.applyData = function (config) {
        _applyData.call(this, config);
        lerResolucao(config);
    };

    var descL = Object.getOwnPropertyDescriptor(Graphics, 'width');
    var descA = Object.getOwnPropertyDescriptor(Graphics, 'height');
    Object.defineProperty(Graphics, 'width', {
        get: descL.get,
        set: function (v) { descL.set.call(this, v === CAIXA_L ? atual().largura : v); },
        configurable: true
    });
    Object.defineProperty(Graphics, 'height', {
        get: descA.get,
        set: function (v) { descA.set.call(this, v === CAIXA_A ? atual().altura : v); },
        configurable: true
    });

    var descCL = Object.getOwnPropertyDescriptor(Graphics, 'boxWidth');
    var descCA = Object.getOwnPropertyDescriptor(Graphics, 'boxHeight');
    Object.defineProperty(Graphics, 'boxWidth', {
        get: descCL.get,
        set: function (v) { descCL.set.call(this, v === CAIXA_L ? caixaL() : v); },
        configurable: true
    });
    Object.defineProperty(Graphics, 'boxHeight', {
        get: descCA.get,
        set: function (v) { descCA.set.call(this, v === CAIXA_A ? caixaA() : v); },
        configurable: true
    });

    function aplicarTamanho() {
        var r = atual();
        descL.set.call(Graphics, r.largura);
        descA.set.call(Graphics, r.altura);
        descCL.set.call(Graphics, caixaL());
        descCA.set.call(Graphics, caixaA());
    }

    function sobra() {
        return { x: (Graphics.width - Graphics.boxWidth) / 2, y: (Graphics.height - Graphics.boxHeight) / 2 };
    }

    function escalaCobrir(bw, bh) {
        return Math.max(Graphics.width / bw, Graphics.height / bh);
    }

    function feitaPraCaixa(bitmap) {
        return bitmap && bitmap.isReady() && bitmap.width >= Graphics.boxWidth && bitmap.height >= Graphics.boxHeight &&
            (bitmap.width < Graphics.width || bitmap.height < Graphics.height);
    }

    function aplicarAgora() {
        var caixaAntes = Graphics.boxWidth + 'x' + Graphics.boxHeight;
        aplicarTamanho();
        ajustarJanela();
        var cena = SceneManager._scene;
        if (!cena) return;
        if (caixaAntes !== Graphics.boxWidth + 'x' + Graphics.boxHeight) {
            recriarCena(cena);
            return;
        }
        var s = sobra();
        if (cena._windowLayer) { cena._windowLayer.x = s.x; cena._windowLayer.y = s.y; }
        cobrirTela(cena._backgroundSprite);
    }

    function cobrirTela(sp) {
        var b = sp && sp.bitmap;
        if (!b || !b.width) return;
        var k = escalaCobrir(b.width, b.height);
        sp.scale.set(k, k);
        sp.x = (Graphics.width - b.width * k) / 2;
        sp.y = (Graphics.height - b.height * k) / 2;
    }

    function recriarCena(cena) {
        var cat = cena._categoryWindow;
        SceneManager._ptbrRetomar = { categoria: cat ? cat.index() : -1 };
        SceneManager.goto(cena.constructor);
    }

    var _optionsCreate = Scene_Options.prototype.create;
    Scene_Options.prototype.create = function () {
        _optionsCreate.call(this);
        var r = SceneManager._ptbrRetomar;
        SceneManager._ptbrRetomar = null;
        var cat = this._categoryWindow, opc = this._optionsWindow;
        if (!r || !cat || !opc || r.categoria < 0) return;
        cat.select(r.categoria);
        cat.deactivate();
        opc.activate();
        opc.select(Math.max(0, opc.findSymbol('ptbrResolucao')));
    };

    var _menuBaseBackground = Scene_MenuBase.prototype.createBackground;
    Scene_MenuBase.prototype.createBackground = function () {
        _menuBaseBackground.call(this);
        var b = this._backgroundSprite && this._backgroundSprite.bitmap;
        if (b && b.width && (b.width !== Graphics.width || b.height !== Graphics.height)) cobrirTela(this._backgroundSprite);
    };

    var geral = (Yanfly.Param.OptionsCategories || []).filter(function (c) {
        return c.OptionsList.some(function (o) { return o.Symbol === 'commandRemember'; });
    })[0];
    if (geral) {
        var lista = geral.OptionsList, vazio = -1;
        for (var i = lista.length - 1; i >= 0; i--) if (lista[i].Symbol === 'none') { vazio = i; break; }
        var j = JSON.stringify;
        lista.splice(vazio < 0 ? lista.length : vazio, 0, {
            Name: 'Resolução',
            Symbol: 'ptbrResolucao',
            HelpDesc: j('1280 x 800 é para telas 16:10, como a do Steam Deck.\nOriginal é a tela 816 x 624 do jogo original.'),
            ShowHide: j('show = true;'),
            Enable: j('enabled = true;'),
            Ext: j('ext = 0;'),
            MakeCommandCode: j('this.addCommand(name, symbol, enabled, ext);'),
            DrawItemCode: j('this.ptbrDesenharResolucao(index);'),
            ProcessOkCode: j('this.ptbrMudarResolucao(1);'),
            CursorRightCode: j('this.ptbrMudarResolucao(1);'),
            CursorLeftCode: j('this.ptbrMudarResolucao(-1);')
        });
    }

    Window_Options.prototype.ptbrDesenharResolucao = function (index) {
        this.drawOptionsName(index);
        var rect = this.itemRectForText(index);
        var largura = this.statusWidth(), x0 = rect.width - largura;
        this.resetTextColor();
        this.changePaintOpacity(true);
        this.drawText(atual().nome, x0, rect.y, largura, 'center');
    };

    Window_Options.prototype.ptbrMudarResolucao = function (passo) {
        var n = RESOLUCOES.length;
        ConfigManager.ptbrResolucao = ((Number(ConfigManager.ptbrResolucao) || 0) + passo + n) % n;
        ConfigManager.ptbrResolucaoEscolhida = true;
        aplicarAgora();
        this.redrawItem(this.findSymbol('ptbrResolucao'));
        SoundManager.playCursor();
    };

    var _createPictures = Spriteset_Base.prototype.createPictures;
    Spriteset_Base.prototype.createPictures = function () {
        _createPictures.call(this);
        this._pictureContainer.setFrame(0, 0, Graphics.boxWidth, Graphics.boxHeight);
        posicionarImagens(this._pictureContainer);
    };

    function cobreACaixa(p, b) {
        if (!p || !b || !b.isReady() || p.opacity() <= 0) return false;
        var w = b.width * p.scaleX() / 100, h = b.height * p.scaleY() / 100;
        var x = p.x(), y = p.y();
        if (p.origin() === 1) { x -= w / 2; y -= h / 2; }
        return x <= 0 && y <= 0 && x + w >= Graphics.boxWidth && y + h >= Graphics.boxHeight;
    }

    function aparece(p) { return !!p && p.opacity() > 0 && !/^portra/.test(p.name()); }

    function posicionarImagens(c) {
        var s = sobra(), k = 1;
        if (s.x || s.y) {
            var cobre = c.children.some(function (sp) { return sp.visible && cobreACaixa(sp.picture(), sp.bitmap); });
            // O fundo pode sumir antes do resto (na seleção de personagem, 20 quadros antes).
            // As imagens que estavam com ele continuam ampliadas até sumirem também.
            if (cobre) c._ptbrJuntas = c.children.map(function (sp) { return sp.picture(); }).filter(aparece);
            else c._ptbrJuntas = (c._ptbrJuntas || []).filter(function (p) { return aparece(p) && $gameScreen._pictures.indexOf(p) >= 0; });
            if (c._ptbrJuntas.length) k = escalaCobrir(Graphics.boxWidth, Graphics.boxHeight);
        }
        c.scale.set(k, k);
        c.x = (Graphics.width - Graphics.boxWidth * k) / 2;
        c.y = (Graphics.height - Graphics.boxHeight * k) / 2;
        encostarRetratos(c, k);
    }

    function encostarRetratos(c, k) {
        if (modoOriginal()) return;
        c.children.forEach(function (sp) {
            var p = sp.picture && sp.picture();
            if (!p || !/^portra/.test(p.name())) return;
            var base = p.y() + (sp.bitmap ? sp.bitmap.height : 0) * p.scaleY() / 100;
            sp.y = p.y() + (Graphics.height - (ALTURA_ORIGINAL - base) - c.y) / k - base;
        });
    }

    var _spritesetUpdate = Spriteset_Base.prototype.update;
    Spriteset_Base.prototype.update = function () {
        _spritesetUpdate.call(this);
        if (this._pictureContainer) posicionarImagens(this._pictureContainer);
    };

    if (Scene_Base.prototype.createGabWindow) {
        var _createGab = Scene_Base.prototype.createGabWindow;
        Scene_Base.prototype.createGabWindow = function (battle) {
            _createGab.call(this, battle);
            var s = sobra();
            this._gabWindow.x += s.x;
            this._gabWindow.y += battle ? s.y : s.y * 2;
            if (modoOriginal()) this._gabWindow.y -= GAB_WIDESCREEN;
        };
    }

    var _wlInit = WindowLayer.prototype.initialize;
    WindowLayer.prototype.initialize = function () {
        _wlInit.call(this);
        this.filterArea.copy = function () {
            this.x = 0; this.y = 0; this.width = Graphics.width; this.height = Graphics.height;
            return this;
        };
    };

    WindowLayer.prototype._maskWindow = function (window, shift) {
        this._windowMask._currentBounds = null;
        this._windowMask.boundsDirty = true;
        var rect = this._windowRect;
        rect.x = this.x + shift.x + window.x;
        rect.y = this.y + shift.y + window.y + window.height / 2 * (1 - window._openness / 255);
        rect.width = window.width;
        rect.height = window.height * window._openness / 255;
    };

    // Tela cheia da própria janela, e não da página: assim o jogo já abre nela.
    var janelaNw = Utils.isNwjs() && typeof nw !== 'undefined' ? nw.Window.get() : null;
    var abrindo = true;

    function emTelaCheia() {
        return !!(document.fullscreenElement || document.webkitFullscreenElement || (janelaNw && janelaNw.isFullscreen));
    }

    if (janelaNw) {
        if (!emTelaCheia()) janelaNw.enterFullscreen();
        // O fullscreen.js chama isto ao abrir o jogo; depois, é o F4.
        Graphics._switchFullScreen = function () {
            if (!emTelaCheia()) janelaNw.enterFullscreen();
            else if (!abrindo) {
                janelaNw.leaveFullscreen();
                setTimeout(ajustarJanela, 300);
            }
        };
    }

    // A tela já nasce no tamanho certo, sem passar por 816x624.
    var _initGraphics = SceneManager.initGraphics;
    SceneManager.initGraphics = function () {
        try { lerResolucao(JSON.parse(StorageManager.load(-1) || '{}')); } catch (e) { console.error(e); }
        this._screenWidth = atual().largura;
        this._screenHeight = atual().altura;
        this._boxWidth = caixaL();
        this._boxHeight = caixaA();
        _initGraphics.call(this);
    };

    // O Community_Basic redimensiona a janela ao abrir, e isso a tirava da tela cheia.
    var _initNwjs = SceneManager.initNwjs;
    SceneManager.initNwjs = function () {
        var mover = window.moveBy, medir = window.resizeBy;
        if (janelaNw) window.moveBy = window.resizeBy = function () { };
        try { _initNwjs.call(this); } finally { window.moveBy = mover; window.resizeBy = medir; }
    };

    function ajustarJanela(tentativa) {
        if (!Utils.isNwjs() || emTelaCheia()) return;
        var dw = Graphics.width - window.innerWidth, dh = Graphics.height - window.innerHeight;
        if (!dw && !dh) return;
        if (tentativa) { try { nw.Window.get().unmaximize(); } catch (e) { } }
        window.moveBy(-dw / 2, -dh / 2);
        window.resizeBy(dw, dh);
        if (!tentativa) setTimeout(function () { ajustarJanela(true); }, 300);
    }

    var _bootStart = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function () {
        aplicarTamanho();
        _bootStart.call(this);
        abrindo = false;
        if (!janelaNw) ajustarJanela();
    };

    var _cancelFull = Graphics._cancelFullScreen;
    Graphics._cancelFullScreen = function () {
        _cancelFull.call(this);
        setTimeout(ajustarJanela, 300);
    };

    var _msgPlacement = Window_Message.prototype.updatePlacement;
    Window_Message.prototype.updatePlacement = function () {
        _msgPlacement.call(this);
        if (noMapa()) this.y += (this._positionType - 1) * sobra().y;
    };

    function noMapa() { return SceneManager._scene instanceof Scene_Map; }

    [Window_ChoiceList, Window_NumberInput].forEach(function (classe) {
        var _place = classe.prototype.updatePlacement;
        classe.prototype.updatePlacement = function () {
            _place.call(this);
            if (noMapa()) this.y += ($gameMessage.positionType() - 1) * sobra().y;
        };
    });

    var _itemPlace = Window_EventItem.prototype.updatePlacement;
    Window_EventItem.prototype.updatePlacement = function () {
        _itemPlace.call(this);
        if (!noMapa()) return;
        if (this.y <= 0) this.y -= sobra().y;
        else if (this.y + this.height >= Graphics.boxHeight) this.y += sobra().y;
    };

    var _updateParallax = Spriteset_Map.prototype.updateParallax;
    Spriteset_Map.prototype.updateParallax = function () {
        _updateParallax.call(this);
        var sp = this._parallax, b = sp.bitmap;
        var cobrir = feitaPraCaixa(b) && !$gameMap._parallaxLoopX && !$gameMap._parallaxLoopY && !$gameMap._parallaxZero;
        if (cobrir) {
            var k = escalaCobrir(b.width, b.height);
            if (sp.scale.x !== k) {
                sp.scale.set(k, k);
                sp.move(0, 0, Graphics.width / k, Graphics.height / k);
            }
            sp.origin.x = (b.width - Graphics.width / k) / 2;
            sp.origin.y = (b.height - Graphics.height / k) / 2;
        } else if (sp.scale.x !== 1) {
            sp.scale.set(1, 1);
            sp.move(0, 0, Graphics.width, Graphics.height);
        }
    };

    var _createBattleField = Spriteset_Battle.prototype.createBattleField;
    Spriteset_Battle.prototype.createBattleField = function () {
        _createBattleField.call(this);
        this._battleField.setFrame(0, 0, Graphics.boxWidth, Graphics.boxHeight);
    };

    var FUNDOS_COM_CORPO = { mines_oldknight: true, hydra: true };
    var AJUSTE_X = -2;
    var TOPO_TELA_ALTA = -24;
    function encaixarCorpo(spriteset) {
        var sp = spriteset._back2Sprite, b = sp.bitmap, campo = spriteset._battleField, margem = 32;
        if (!b || !b.isReady() || b.width === 0) return;
        var topo = Graphics.height > Graphics.boxHeight ? TOPO_TELA_ALTA : -margem;
        sp.scale.set(1, 1);
        sp.move(-campo.x - margem, -campo.y - margem, Graphics.width + margem * 2,
            Math.min(Graphics.height + margem * 2, b.height + topo + margem));
        sp.origin.x = (b.width - Graphics.width) / 2 - margem;
        sp.origin.y = -margem - topo;
        spriteset._enemySprites.forEach(function (inimigo) {
            inimigo._homeX += AJUSTE_X;
            inimigo._homeY += topo + margem - campo.y;
            inimigo.updatePosition();
        });
    }

    var _locateBattleback = Spriteset_Battle.prototype.locateBattleback;
    Spriteset_Battle.prototype.locateBattleback = function () {
        _locateBattleback.call(this);
        if (!modoOriginal() && FUNDOS_COM_CORPO[this.battleback2Name()]) {
            encaixarCorpo(this);
            return;
        }
        if (Graphics.height === Graphics.boxHeight && Graphics.width === Graphics.boxWidth) return;
        var campo = this._battleField, margem = 32, W = Graphics.width, H = Graphics.height;
        [this._back1Sprite, this._back2Sprite].forEach(function (sp) {
            var b = sp.bitmap;
            if (!b || !b.isReady() || b.width === 0) return;
            var centro = Graphics.boxHeight / 2 + margem;
            var k = Math.max(1, (W + 1) / b.width, (H / 2 + 1) / centro, (H / 2 + 1) / (b.height - centro));
            var a = (H / 2 - k * centro).clamp(H - k * b.height, 0);
            sp.scale.set(k, k);
            sp.move(-campo.x - margem, -campo.y - margem, (W + margem * 2) / k, (H + margem * 2) / k);
            sp.origin.x = b.width / 2 - (W / 2 + margem) / k;
            sp.origin.y = (-a - margem) / k;
        });
    };

    var _titleBackground = Scene_Title.prototype.createBackground;
    Scene_Title.prototype.createBackground = function () {
        _titleBackground.call(this);
        [this._backSprite1, this._backSprite2].forEach(function (sp) {
            sp.bitmap.addLoadListener(function (b) {
                if (feitaPraCaixa(b)) { var k = escalaCobrir(b.width, b.height); sp.scale.set(k, k); }
            });
        });
    };

    var _mapStart = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        if ($gameMap.mapId() > 0 && ($gameMap._ptbrTela !== Graphics.width + 'x' + Graphics.height)) {
            $gamePlayer.center($gamePlayer.x, $gamePlayer.y);
            $gameMap._ptbrTela = Graphics.width + 'x' + Graphics.height;
        }
        _mapStart.call(this);
    };

    var _updateVideo = Graphics._updateVideo;
    Graphics._updateVideo = function () {
        _updateVideo.call(this);
        var v = this._video;
        if (!v) return;
        var prop = v.videoWidth > 0 ? v.videoHeight / v.videoWidth : 9 / 16;
        var h = Math.min(this._height, Math.round(this._width * prop));
        if (h !== v.height) { v.height = h; this._centerElement(v); }
    };

    var _onVideoLoad = Graphics._onVideoLoad;
    Graphics._onVideoLoad = function () {
        _onVideoLoad.call(this);
        this._updateVideo();
    };

    var ORIGINAIS = {
        battlebacks2: [
            'ancient_tomb', 'ancient_tombs', 'ancient_tombs_door', 'ancientcity_inside', 'ancientcity_streets2',
            'ancientcity_streets2 - Copy', 'basement', 'bloodpit2', 'bloodpit3', 'cave', 'cave2', 'chamber2',
            'courtyard', 'dark', 'dungeon1', 'dungeon1_door', 'floor1', 'front', 'gauntlet', 'gauntlet2',
            'green_tombs', 'hydra', 'mahabre_blood_pool', 'mahabre_inside', 'mahabre_streets', 'mahabre_streets2',
            'mahabre_tombs', 'mines', 'mines_door', 'mines_oldknight', 'mines_water', 'prisoncells',
            'prisoncells_door', 'thicket', 'thicket2', 'void1', 'void_core'
        ],
        parallaxes: [
            'StarlitSky', 'chamber2', 'city_ancient', 'city_mahabre', 'fortress1', 'grasslands', 'highlands',
            'mahabre1', 'mahabre2', 'title'
        ],
        pictures: [
            'blackscreen', 'book_alchemillia', 'book_anathomia', 'book_base', 'book_enlightment', 'book_generic',
            'book_gro-goroth', 'book_memories_darkpriest', 'book_memories_knight', 'book_memories_mercenary',
            'book_memories_outlander', 'book_necronomicon', 'book_pocketcat', 'book_pocketcat2', 'book_sylvian',
            'character_select_bg', 'coin_background', 'disclaimer', 'ending_A', 'ending_AA', 'ending_A_bg',
            'ending_B', 'ending_C', 'ending_C_2', 'ending_D', 'ending_S', 'ending_S_enlightenment',
            'ending_S_happy_ending', 'ending_S_true_god', 'ending_S_violence', 'ending_happy',
            'endingsS_darkpriest', 'endingsS_knight', 'endingsS_mercenary', 'endingsS_outlander',
            'icon_small_coin', 'intro_background', 'letter_crow', 'letter_generic', 'mahabre', 'salmon_snake1',
            'salmon_snake2', 'salmon_snake3', 'salmon_snake4', 'splash_screen1', 'text_darkpriest', 'text_knight',
            'text_mercenary', 'text_outlander', 'the_hexen_0', 'the_hexen_1', 'the_hexen_2', 'the_hexen_3',
            'the_hexen_4', 'the_hexen_5', 'the_hexen_6', 'the_hexen_7', 'the_hexen_8', 'the_hexen_9',
            'the_hexen_bg', 'the_hexen_bg2', 'the_hexen_cursor', 'the_hexen_demon_seed', 'the_hexen_gem',
            'the_hexen_gem2', 'the_hexen_healing', 'the_hexen_marriage', 'the_hexen_portal', 'the_hexen_soulgem1',
            'treasure_map1', 'treasure_map2', 'treasure_map3'
        ],
        system: [
            'GameOver'
        ],
        titles2: [
            'title2'
        ]
    };
    var PASTAS_ORIGINAIS = {};
    Object.keys(ORIGINAIS).forEach(function (pasta) {
        var nomes = {};
        ORIGINAIS[pasta].forEach(function (n) { nomes[n] = true; });
        PASTAS_ORIGINAIS['img/' + pasta + '/'] = { destino: 'img/original/' + pasta + '/', nomes: nomes };
    });

    function pastaDaImagem(pasta, nome) {
        if (!modoOriginal()) return pasta;
        var p = PASTAS_ORIGINAIS[pasta];
        return p && p.nomes[nome] ? p.destino : pasta;
    }

    ['loadBitmap', 'reserveBitmap', 'requestBitmap'].forEach(function (f) {
        var antigo = ImageManager[f];
        if (!antigo) return;
        ImageManager[f] = function (pasta, nome) {
            var args = Array.prototype.slice.call(arguments);
            args[0] = pastaDaImagem(pasta, nome);
            return antigo.apply(this, args);
        };
    });

    var _playVideo = Graphics.playVideo;
    Graphics.playVideo = function (src) {
        if (modoOriginal()) src = String(src).replace(/movies\/intro\.webm$/, 'movies/intro_original.webm');
        _playVideo.call(this, src);
    };

    var SELECAO_WIDESCREEN = { '272,113': [40, 65], '457,113': [225, 65], '642,113': [410, 65], '827,113': [595, 65], '64,493': [50, 445] };

    function posicaoOriginal(x, y) {
        if (!modoOriginal() || $gameMap.mapId() !== 10) return null;
        return SELECAO_WIDESCREEN[x + ',' + y] || null;
    }

    var _showPictureRes = Game_Screen.prototype.showPicture;
    Game_Screen.prototype.showPicture = function (id, nome, origem, x, y) {
        var p = posicaoOriginal(x, y), args = Array.prototype.slice.call(arguments);
        if (p) { args[3] = p[0]; args[4] = p[1]; }
        _showPictureRes.apply(this, args);
    };

    var _movePictureRes = Game_Screen.prototype.movePicture;
    Game_Screen.prototype.movePicture = function (id, origem, x, y) {
        var p = posicaoOriginal(x, y), args = Array.prototype.slice.call(arguments);
        if (p) { args[2] = p[0]; args[3] = p[1]; }
        _movePictureRes.apply(this, args);
    };

    var _command101 = Game_Interpreter.prototype.command101;
    Game_Interpreter.prototype.command101 = function () {
        var p = this._params;
        if (modoOriginal() && p[3] === 2 && this._mapId === 73 && this._eventId === 4) {
            this._params = p.slice();
            this._params[3] = 1;
            try { return _command101.call(this); } finally { this._params = p; }
        }
        return _command101.call(this);
    };

    if (Game_Troop.prototype.shiftEnemies) {
        var _shiftEnemies = Game_Troop.prototype.shiftEnemies;
        Game_Troop.prototype.shiftEnemies = function () {
            if (!modoOriginal()) _shiftEnemies.call(this);
        };
    }

    function textoVisivel(linha) {
        return linha
            .replace(/\\N\[(\d+)\]/gi, function (m, n) { var a = $gameActors.actor(Number(n)); return a ? a.name() : ''; })
            .replace(/\\P\[(\d+)\]/gi, function (m, n) { var a = $gameParty.members()[Number(n) - 1]; return a ? a.name() : ''; })
            .replace(/\\V\[(\d+)\]/gi, function (m, n) { return String($gameVariables.value(Number(n))); })
            .replace(/\\I\[\d+\]/gi, '    ')
            .replace(/\\[A-Za-z]+\[[^\]]*\]/g, '')
            .replace(/\\[A-Za-z{}|.!><^$]/g, '')
            .replace(/<[^>]*>/g, '');
    }

    function ehNome(linha) {
        return /^\s*\\c\[\d+\](?:(?!\\c\[).)+\\c\[0\]:?\s*$/i.test(linha);
    }

    function quebraFirme(linhas, i) {
        var a = textoVisivel(linhas[i]).trim(), crua = linhas[i + 1].trim(), b = textoVisivel(crua).trim();
        if (i === 0 && ehNome(linhas[0])) return true;
        if (!a || !b || /^\\I\[/i.test(crua)) return true;
        if (/:["'”’]?$/.test(a)) return !/^[a-zà-ÿ]/.test(b);
        if (/[.!?…"'”’-]$/.test(a)) return /^["“]|^["'“]?[-–•*]\s*[A-ZÀ-Ý]/.test(b);
        return false;
    }

    function quebraDeFrase(linhas, i) {
        return /[.!?…]["'”’)]*$/.test(textoVisivel(linhas[i]).trim()) && !/^[a-zà-ÿ]/.test(textoVisivel(linhas[i + 1]).trim());
    }

    function contarLinhas(texto, largura, medir) {
        var n = 1, atual = '';
        texto.split(' ').forEach(function (p) {
            var teste = atual ? atual + ' ' + p : p;
            if (atual && medir(teste) > largura) { n++; atual = p; } else atual = teste;
        });
        return n;
    }

    function refazerLinhas(texto, largura, maxLinhas, medir) {
        var linhas = texto.split(/\r?\n/);
        function montar(manterFrases) {
            var blocos = [[linhas[0]]], saida = [];
            for (var i = 0; i + 1 < linhas.length; i++) {
                if (quebraFirme(linhas, i) || (manterFrases && quebraDeFrase(linhas, i))) blocos.push([]);
                blocos[blocos.length - 1].push(linhas[i + 1]);
            }
            blocos.forEach(function (b) {
                if (b.every(function (l) { return medir(l) <= largura; })) saida = saida.concat(b);
                else saida.push(b.map(function (l) { return l.trim(); }).join(' '));
            });
            return saida;
        }
        function total(saida) {
            return saida.reduce(function (n, l) { return n + contarLinhas(l, largura, medir); }, 0);
        }
        var comFrases = montar(true);
        return (total(comFrases) <= maxLinhas ? comFrases : montar(false)).join('\n');
    }

    function quebrar(texto, largura, medir) {
        var saida = [], linha = '';
        texto.split(' ').forEach(function (p) {
            var teste = linha ? linha + ' ' + p : p;
            if (linha && medir(teste) > largura) { saida.push(linha); linha = p; } else linha = teste;
        });
        return saida.concat(linha);
    }

    // Enche as linhas. Se a última ficar muito curta, estreita um pouco, sem criar linha nova.
    function encherLinhas(texto, largura, medir) {
        var cheia = quebrar(texto, largura, medir);
        if (cheia.length < 2) return cheia;
        var ultima = function (l) { return medir(l[l.length - 1]); };
        for (var f = 1; f >= 0.7; f -= 0.05) {
            var teste = quebrar(texto, largura * f, medir);
            if (teste.length > cheia.length) break;
            if (ultima(teste) >= largura * 0.15) return teste;
        }
        return cheia;
    }

    // Versos, lápides e textos alinhados com espaços têm a forma que têm de propósito.
    var VERSOS = /corvo, corvo|correntes em meu coração|^["“]?aqui jaz/i;
    function formaProposital(linhas) {
        if (VERSOS.test(linhas.map(textoVisivel).join(' '))) return true;
        if (linhas.some(function (l) { return /^ {2,}\S/.test(l); })) return true;
        var corpo = linhas.slice(ehNome(linhas[0]) ? 1 : 0).map(function (l) { return textoVisivel(l).trim(); });
        return corpo.length > 2 && corpo.every(function (l, i) {
            return /^["“'(]?[A-ZÀ-Ý]/.test(l) && (i === corpo.length - 1 || !/[.!?…]["'”’)]*$/.test(l));
        });
    }

    // Nas telas largas: só a quebra depois do nome e as propositais ficam.
    function refazerLargas(texto, largura, medir) {
        var linhas = texto.split(/\r?\n/);
        while (linhas.length > 1 && !textoVisivel(linhas[linhas.length - 1]).trim()) linhas.pop();
        if (linhas.length < 2 || formaProposital(linhas)) return texto;
        var blocos = [[linhas[0]]];
        for (var i = 0; i + 1 < linhas.length; i++) {
            if (quebraFirme(linhas, i)) blocos.push([]);
            blocos[blocos.length - 1].push(linhas[i + 1]);
        }
        var saida = [];
        blocos.forEach(function (b) {
            if (b.length < 2 && medir(b[0]) <= largura) saida.push(b[0]);
            else saida = saida.concat(encherLinhas(b.map(function (l) { return l.trim(); }).join(' '), largura, medir));
        });
        return saida.length <= Math.max(4, linhas.length) ? saida.join('\n') : texto;
    }

    if (Window_Base.prototype.setWordWrap) {
        var _msgWordWrap = Window_Message.prototype.setWordWrap;
        Window_Message.prototype.setWordWrap = function (text) {
            text = _msgWordWrap.call(this, text);
            if (this._wordWrap) return text;
            this.resetFontSettings();
            var largura = this.contents.width - this.newLineX(), janela = this;
            if (!modoOriginal()) return refazerLargas(text, largura, function (l) { return janela.textWidth(textoVisivel(l)); });
            var transborda = text.split(/\n/).some(function (l) { return janela.textWidth(textoVisivel(l)) > largura; });
            if (transborda) {
                this._wordWrap = true;
                text = refazerLinhas(text, largura, Math.floor(this.contents.height / this.lineHeight()),
                    function (l) { return janela.textWidth(textoVisivel(l)); });
            }
            return text;
        };
    }

    if (typeof Window_Gab !== 'undefined') {
        var _gabFonte = Window_Gab.prototype.standardFontSize;
        Window_Gab.prototype.standardFontSize = function () {
            return this._ptbrFonte || _gabFonte.call(this);
        };
        var _gabTexto = Window_Gab.prototype.drawGabText;
        Window_Gab.prototype.drawGabText = function () {
            this._ptbrFonte = 0;
            if (modoOriginal()) {
                this.resetFontSettings();
                var w = this.textWidth(textoVisivel(this._text || ''));
                var livre = this.contents.width - this.standardPadding() * 2 -
                    (this._graphicType === 'face' ? Window_Base._faceWidth : this._graphicType === 'character' ? Yanfly.Param.GabCharPosX * 2 : 0);
                if (w > livre) this._ptbrFonte = Math.max(14, Math.floor(_gabFonte.call(this) * livre / w));
            }
            _gabTexto.call(this);
            this._ptbrFonte = 0;
        };
    }

    function caberTexto(janela, texto, maxLinhas, largura, fonteBase) {
        var mede = function (t, f) { janela.contents.fontSize = f; return janela.textWidth(textoVisivel(t)); };
        janela.resetFontSettings();
        var linhas = texto.split('\n');
        if (linhas.length <= maxLinhas && linhas.every(function (l) { return mede(l, fonteBase) <= largura; })) return null;
        var palavras = texto.replace(/\s*\n\s*/g, ' ').split(' ');
        for (var f = fonteBase; f >= 16; f--) {
            var saida = [], atual = '';
            palavras.forEach(function (p) {
                var teste = atual ? atual + ' ' + p : p;
                if (atual && mede(teste, f) > largura) { saida.push(atual); atual = p; } else atual = teste;
            });
            if (atual) saida.push(atual);
            if (saida.length <= maxLinhas && saida.every(function (l) { return mede(l, f) <= largura; })) return { texto: saida.join('\n'), fonte: f };
        }
        return null;
    }

    var _helpFonte = Window_Help.prototype.standardFontSize;
    Window_Help.prototype.standardFontSize = function () {
        return this._ptbrFonte || _helpFonte.call(this);
    };
    var _helpRefresh = Window_Help.prototype.refresh;
    Window_Help.prototype.refresh = function () {
        this._ptbrFonte = 0;
        var maxLinhas = Math.max(1, Math.floor(this.contents.height / this.lineHeight()));
        var ajuste = this._text ? caberTexto(this, this._text, maxLinhas, this.contents.width - this.textPadding() * 2, _helpFonte.call(this)) : null;
        if (!ajuste) { _helpRefresh.call(this); return; }
        this.contents.clear();
        this._ptbrFonte = ajuste.fonte;
        this.drawTextEx(ajuste.texto, this.textPadding(), 0);
        this._ptbrFonte = 0;
    };

    var _escolhaFonte = Window_ChoiceList.prototype.standardFontSize;
    Window_ChoiceList.prototype.standardFontSize = function () {
        return this._ptbrFonte || _escolhaFonte.call(this);
    };
    var _escolhaStart = Window_ChoiceList.prototype.start;
    Window_ChoiceList.prototype.start = function () {
        this._ptbrFonte = 0;
        var livre = Graphics.boxWidth - this.standardPadding() * 2 - this.textPadding() * 2;
        var maior = this.maxChoiceWidth() - this.textPadding() * 2;
        if (maior > livre) this._ptbrFonte = Math.max(16, Math.floor(_escolhaFonte.call(this) * livre / maior));
        _escolhaStart.call(this);
    };

    var _titleCommands = Window_TitleCommand.prototype.makeCommandList;
    Window_TitleCommand.prototype.makeCommandList = function () {
        _titleCommands.call(this);
        if (this.findSymbol('options') < 0) this.addCommand(TextManager.options, 'options');
    };

    var _titleCommandWindow = Scene_Title.prototype.createCommandWindow;
    Scene_Title.prototype.createCommandWindow = function () {
        _titleCommandWindow.call(this);
        this._commandWindow.setHandler('options', this.commandOptions.bind(this));
    };

    function pularSeparador(janela, mover, args) {
        var antes = janela.index();
        for (var i = 0; i < janela.maxItems(); i++) {
            mover.apply(janela, args);
            if (janela.currentSymbol() !== 'none' || janela.index() === antes) break;
        }
        if (janela.currentSymbol() === 'none') janela.select(antes);
    }

    ['cursorDown', 'cursorUp', 'cursorPagedown', 'cursorPageup'].forEach(function (f) {
        var antigo = Window_Options.prototype[f];
        Window_Options.prototype[f] = function () { pularSeparador(this, antigo, arguments); };
    });
})();
