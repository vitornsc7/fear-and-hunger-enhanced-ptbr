//=============================================================================
// PTBR_Corrida.js
//=============================================================================
/*:
 * @plugindesc [PTBR] Corrida: segure Shift para andar. Fiel às regras do jogo original.
 * @author Patch PT-BR de Fear & Hunger
 *
 * @help
 * No jogo original o personagem corre o tempo todo (quando pode correr) e
 * não há como andar devagar. Com este plugin, segurar Shift (ou o botão X
 * do controle) faz o personagem ANDAR; soltando, ele volta a correr.
 *
 * O jogo continua decidindo se você pode correr: sem a habilidade Corrida,
 * ou com uma perna faltando, o personagem só anda, como no original. A
 * velocidade de corrida é a do original.
 *
 * A troca vale a partir do próximo passo (o jogo só decide entre correr e
 * andar entre um passo e outro, como no RPG Maker padrão).
 */
(function () {
    'use strict';

    var _updateDashing = Game_Player.prototype.updateDashing;
    Game_Player.prototype.updateDashing = function () {
        _updateDashing.call(this);
        if (this._dashing && !this.isMoving() && Input.isPressed('shift')) {
            this._dashing = false;
        }
    };
})();
