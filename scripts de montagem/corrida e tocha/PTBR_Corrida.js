//=============================================================================
// PTBR_Corrida.js
//=============================================================================
/*:
 * @plugindesc [PTBR] Corrida: segure Shift para andar e animação de corrida. Fiel às regras do jogo original.
 * @author Patch PT-BR de Fear & Hunger
 *
 * @help
 * O que este plugin faz:
 *
 * 1) Segurar Shift (ou o botão X do controle) faz o personagem ANDAR.
 *    O jogo continua decidindo se você pode correr: sem a habilidade
 *    Corrida, ou com uma perna faltando, o personagem só anda, como
 *    no original. A velocidade de corrida é a do original.
 *
 * 2) Animação de corrida para o Mercenário, a Cavaleira, o Sacerdote
 *    sombrio, o Forasteiro e o Capitão (com e sem tocha, com braços
 *    faltando). Com roupa especial, perna faltando ou outro personagem,
 *    o sprite normal é mantido.
 *
 *    A troca é só visual: não altera o personagem, os eventos de roupa
 *    nem o save. Desligar o plugin volta tudo ao original.
 *
 * Créditos: as folhas de sprite de corrida (img/characters/DR_*_dash)
 * vêm do "Dash Rebalance Mod" (Nexus Mods, Fear & Hunger, mod #122):
 * https://www.nexusmods.com/fearandhunger/mods/122
 * Deste mod foram usadas só as folhas de sprite; o código é outro.
 */
(function () {
    'use strict';

    // Folhas normais que têm uma versão de corrida (DR_<nome>_dash).
    var COM_CORRIDA = { mercenary: true, knight: true, dark_priest: true, outlander: true, captain: true };
    // Quantos quadros a animação de corrida continua depois de parar
    // (evita piscar entre um passo e outro).
    var FOLGA = 4;

    // Converte a folha/índice normal na folha/índice de corrida.
    //   <nome>[0..2]        -> DR_<nome>_dash[0..2]  (0, 1 ou 2 braços faltando)
    //   <nome>_torch[0..1]  -> DR_<nome>_dash[4..5]  (com tocha)
    // Qualquer outra folha (roupas, perna faltando, rastejando) fica como está.
    function folhaDeCorrida(nome, indice) {
        var m = /^(.+?)(_torch)?$/.exec(nome || '');
        if (!m || !COM_CORRIDA[m[1]]) return null;
        if (m[2]) return indice <= 1 ? ['DR_' + m[1] + '_dash', indice + 4] : null;
        return indice <= 2 ? ['DR_' + m[1] + '_dash', indice] : null;
    }

    //-------------------------------------------------------------------------
    // 1) Shift para andar
    //-------------------------------------------------------------------------
    // O jogo decide a corrida só entre um passo e outro (updateDashing não
    // faz nada durante o passo), então soltar/segurar Shift vale no próximo
    // passo, igual ao comportamento padrão do RPG Maker.
    var _updateDashing = Game_Player.prototype.updateDashing;
    Game_Player.prototype.updateDashing = function () {
        _updateDashing.call(this);
        if (this._dashing && !this.isMoving() && Input.isPressed('shift')) {
            this._dashing = false;
        }
    };

    //-------------------------------------------------------------------------
    // 2) Animação de corrida (só visual)
    //-------------------------------------------------------------------------
    function atualizarFolga(personagem) {
        if (personagem.isMoving() && personagem.isDashing()) {
            personagem._ptbrCorrida = FOLGA;
        } else if (personagem._ptbrCorrida > 0) {
            personagem._ptbrCorrida--;
        }
    }

    function instalar(Classe) {
        var _update = Classe.prototype.update;
        Classe.prototype.update = function () {
            _update.apply(this, arguments);
            atualizarFolga(this);
        };

        var _nome = Classe.prototype.characterName;
        var _indice = Classe.prototype.characterIndex;

        Classe.prototype.ptbrFolhaDeCorrida = function () {
            if (!(this._ptbrCorrida > 0)) return null;
            return folhaDeCorrida(_nome.call(this), _indice.call(this));
        };
        Classe.prototype.characterName = function () {
            var f = this.ptbrFolhaDeCorrida();
            return f ? f[0] : _nome.call(this);
        };
        Classe.prototype.characterIndex = function () {
            var f = this.ptbrFolhaDeCorrida();
            return f ? f[1] : _indice.call(this);
        };
    }

    instalar(Game_Player);
    instalar(Game_Follower);

    // Pré-carrega as folhas de corrida do grupo ao entrar no mapa, para a
    // primeira corrida não piscar.
    var _onMapLoaded = Scene_Map.prototype.onMapLoaded;
    Scene_Map.prototype.onMapLoaded = function () {
        _onMapLoaded.call(this);
        $gameParty.members().forEach(function (ator) {
            var m = /^(.+?)(_torch)?$/.exec(ator.characterName() || '');
            if (m && COM_CORRIDA[m[1]]) ImageManager.reserveCharacter('DR_' + m[1] + '_dash');
        });
    };
})();
