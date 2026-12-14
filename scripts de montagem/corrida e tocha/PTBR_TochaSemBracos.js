//=============================================================================
// PTBR_TochaSemBracos.js
//=============================================================================
/*:
 * @plugindesc [PTBR] Sem os dois braços não dá para segurar a tocha: ela apaga e não pode ser acesa.
 * @author Patch PT-BR de Fear & Hunger
 *
 * @help
 * No jogo original, perder os dois braços não apagava a tocha (a luz
 * continuava até o tempo acabar) e dava para acender uma Tocha nova pelo
 * menu mesmo sem braços. Este plugin corrige isso para o personagem
 * principal (quem segura a tocha no jogo):
 *
 * - Se ele perder os dois braços com a tocha acesa, a tocha apaga do jeito
 *   normal do jogo (som e mensagem "A tocha se apagou...").
 * - Sem os dois braços, o item Tocha fica indisponível no menu.
 *
 * Perder só um braço não muda nada: ele segura a tocha na outra mão.
 */
(function () {
    'use strict';

    var ITEM_TOCHA = 5;
    var SW_TOCHA_ACESA = 3151;   // TORCH_TIMER (switch)
    var VAR_TEMPO_TOCHA = 398;   // TORCH_TIMER (variável)
    var EVENTO_TOCHA = 288;      // evento comum TORCH_TIMER (apaga a tocha quando o tempo zera)

    // Switch de escolha do personagem principal -> switch "perdeu o 2º braço".
    var SEGUNDO_BRACO = [
        [246, 37],   // Mercenário
        [242, 249],  // Cavaleira
        [243, 253],  // Sacerdote sombrio
        [244, 257],  // Forasteiro
        [375, 386],  // Casamento da carne
        [380, 391]   // Fusão
    ];

    function semOsDoisBracos() {
        if (!$gameSwitches) return false;
        for (var i = 0; i < SEGUNDO_BRACO.length; i++) {
            if ($gameSwitches.value(SEGUNDO_BRACO[i][0])) return $gameSwitches.value(SEGUNDO_BRACO[i][1]);
        }
        return false;
    }

    // Sem braços: o item Tocha fica indisponível (cinza no menu).
    var _canUse = Game_Party.prototype.canUse;
    Game_Party.prototype.canUse = function (item) {
        if (item && DataManager.isItem(item) && item.id === ITEM_TOCHA && semOsDoisBracos()) return false;
        return _canUse.call(this, item);
    };

    // Tocha acesa e perdeu os dois braços: zera o tempo e deixa o evento
    // da tocha apagá-la na hora (sem esperar a pausa dele terminar).
    var _update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
        _update.call(this);
        if ($gameSwitches.value(SW_TOCHA_ACESA) && $gameVariables.value(VAR_TEMPO_TOCHA) > 0 && semOsDoisBracos()) {
            $gameVariables.setValue(VAR_TEMPO_TOCHA, 0);
            $gameMap._commonEvents.forEach(function (ce) {
                if (ce._commonEventId === EVENTO_TOCHA && ce._interpreter) ce._interpreter._waitCount = 0;
            });
        }
    };
})();
