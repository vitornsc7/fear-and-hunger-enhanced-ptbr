var Imported = Imported || {};
Imported.Galv_ExAgiTurn = true;

var Galv = Galv || {};                  // Galv's main object
Galv.EXTURN = Galv.EXTURN || {};        // Galv's stuff

(function () {

	Galv.EXTURN.active = null;
	Galv.EXTURN.percent = Number(PluginManager.parameters('Galv_ExAgiTurn')["Agi Percent"]) * 0.01;
	Galv.EXTURN.image = PluginManager.parameters('Galv_ExAgiTurn')["Ex Turn Image"];
	Galv.EXTURN.x = Number(PluginManager.parameters('Galv_ExAgiTurn')["Image X"]);
	Galv.EXTURN.y = Number(PluginManager.parameters('Galv_ExAgiTurn')["Image Y"]);
	Galv.EXTURN.fade = Number(PluginManager.parameters('Galv_ExAgiTurn')["Image Fade Speed"]);

	Galv.EXTURN.colActive = PluginManager.parameters('Galv_ExAgiTurn')["Ex Turn Name Color"];
	Galv.EXTURN.colInActive = PluginManager.parameters('Galv_ExAgiTurn')["Non Ex Turn Name Color"];

	Galv.EXTURN.Game_Unit_onBattleEnd = Game_Unit.prototype.onBattleEnd;
	Game_Unit.prototype.onBattleEnd = function () {
		Galv.EXTURN.Game_Unit_onBattleEnd.call(this);
		Galv.EXTURN.active = null;
	};

	Galv.EXTURN.Game_BattlerBase_canInput = Game_BattlerBase.prototype.canInput;
	Game_BattlerBase.prototype.canInput = function () {
		if (Galv.EXTURN.active && !this._exTurn) return false;
		return Galv.EXTURN.Game_BattlerBase_canInput.call(this);
	};

	Galv.EXTURN.Game_BattlerBase_canMove = Game_BattlerBase.prototype.canMove;
	Game_BattlerBase.prototype.canMove = function () {
		if (Galv.EXTURN.active && !this._exTurn) return false;
		return Galv.EXTURN.Game_BattlerBase_canMove.call(this);
	};

	Galv.EXTURN.Game_Battler_onBattleEnd = Game_Battler.prototype.onBattleEnd;
	Game_Battler.prototype.onBattleEnd = function () {
		Galv.EXTURN.Game_Battler_onBattleEnd.call(this);
		this._exTurn = false;
	};

	Galv.EXTURN.Scene_Battle_createDisplayObjects = Scene_Battle.prototype.createDisplayObjects;
	Scene_Battle.prototype.createDisplayObjects = function () {
		Galv.EXTURN.Scene_Battle_createDisplayObjects.call(this);
		this.createExTurnImg();
	};

	Scene_Battle.prototype.createExTurnImg = function () {
		this._exTurnImg = new Sprite_ExTurn();
		this.addChild(this._exTurnImg);
	};

	Galv.EXTURN.BattleManager_startBattle = BattleManager.startBattle;
	BattleManager.startBattle = function () {
		Galv.EXTURN.active = null;  // set to null to start so first turn cannot be ex turn
		Galv.EXTURN.BattleManager_startBattle.call(this);
	};

	Galv.EXTURN.BattleManager_startInput = BattleManager.startInput;
	BattleManager.startInput = function () {
		this.setupExTurn();
		Galv.EXTURN.BattleManager_startInput.call(this);
	};

	Galv.EXTURN.Game_Troop_increaseTurn = Game_Troop.prototype.increaseTurn;
	Game_Troop.prototype.increaseTurn = function () {
		if (Galv.EXTURN.active) return;
		Galv.EXTURN.Game_Troop_increaseTurn.call(this);
	};

	Galv.EXTURN.Game_Battler_onTurnEnd = Game_Battler.prototype.onTurnEnd;
	Game_Battler.prototype.onTurnEnd = function () {
		if (Galv.EXTURN.active) {
			this.clearResult();
			return;
		}
		Galv.EXTURN.Game_Battler_onTurnEnd.call(this);
	};

	Galv.EXTURN.BattleManager_endTurn = BattleManager.endTurn;
	BattleManager.endTurn = function () {
		if (Galv.EXTURN.active) {
			this._phase = 'turnEnd';
			return;
		}
		Galv.EXTURN.BattleManager_endTurn.call(this);
	};

	if (Imported.YEP_BattleEngineCore) {
		Galv.EXTURN.Game_Battler_onTurnStart = Game_Battler.prototype.onTurnStart;
		Game_Battler.prototype.onTurnStart = function () {
			if (Galv.EXTURN.active) return;
			Galv.EXTURN.Game_Battler_onTurnStart.call(this);
		};
	}

	/*
	Galv.EXTURN.BattleManager_startTurn = BattleManager.startTurn;
	BattleManager.startTurn = function() {
		Galv.EXTURN.BattleManager_startTurn.call(this);
	};
	*/
	//Galv.EXTURN.active

	BattleManager.setExTurn = function (status) {
		if (status) {
			Galv.EXTURN.active = true;
		} else {
			Galv.EXTURN.active = false;
			var actors = $gameParty.members();
			for (var i = 0; i < actors.length; i++) {
				actors[i]._exTurn = false;
			}
		}
	}

	BattleManager.setupExTurn = function () {
		this._exBattlers = [];

		if (Galv.EXTURN.active === null) {
			this.setExTurn(false);
			return;
		}

		if (Galv.EXTURN.active) {
			this.setExTurn(false);
		} else {
			var actorAgi = $gameParty.agility();
			var enemyAgi = $gameTroop.agility();

			var actors = $gameParty.members();
			for (var i = 0; i < actors.length; i++) {
				if (actors[i].canMove() && actors[i].agi > (enemyAgi + enemyAgi * Galv.EXTURN.percent)) {
					actors[i]._exTurn = true;
					this._exBattlers.push(actors[i]);
				} else {
					actors[i]._exTurn = false;
				}
			}

			var enemies = $gameTroop.members();
			for (var i = 0; i < enemies.length; i++) {
				if (enemies[i].canMove() && enemies[i].agi > (actorAgi + actorAgi * Galv.EXTURN.percent)) {
					enemies[i]._exTurn = true;
					this._exBattlers.push(enemies[i]);
				} else {
					enemies[i]._exTurn = false;
				}
			}

			if (this._exBattlers.length > 0) this.setExTurn(true);
		}
	};

	Galv.EXTURN.BattleManager_makeActionOrders = BattleManager.makeActionOrders;
	BattleManager.makeActionOrders = function () {
		if (Galv.EXTURN.active) {
			var battlers = this._exBattlers;
			battlers.forEach(function (battler) {
				battler.makeSpeed();
			});
			battlers.sort(function (a, b) {
				return b.speed() - a.speed();
			});
			this._actionBattlers = battlers;
		} else {
			Galv.EXTURN.BattleManager_makeActionOrders.call(this);
		}
	};

	Galv.EXTURN.Window_Base_drawActorName = Window_Base.prototype.drawActorName;
	Window_Base.prototype.drawActorName = function (actor, x, y, width) {
		this._setExTurnHpColor = true;
		Galv.EXTURN.Window_Base_drawActorName.call(this, actor, x, y, width);
		this._setExTurnHpColor = false;
	};

	Galv.EXTURN.Window_Base_hpColor = Window_Base.prototype.hpColor;
	Window_Base.prototype.hpColor = function (actor) {
		if (!actor.isDead() && Galv.EXTURN.active && this._setExTurnHpColor) {
			return actor._exTurn ? Galv.EXTURN.colActive : Galv.EXTURN.colInActive;
		}
		return Galv.EXTURN.Window_Base_hpColor.call(this, actor);
	};

})();

function Sprite_ExTurn() {
	this.initialize.apply(this, arguments);
}

Sprite_ExTurn.prototype = Object.create(Sprite.prototype);
Sprite_ExTurn.prototype.constructor = Sprite_ExTurn;

Sprite_ExTurn.prototype.initialize = function () {
	Sprite.prototype.initialize.call(this);
	this.createBitmap();
};

Sprite_ExTurn.prototype.createBitmap = function () {
	this.bitmap = ImageManager.loadSystem(Galv.EXTURN.image);
	this.x = Galv.EXTURN.x;
	this.y = Galv.EXTURN.y;
	this.opacity = 0;
};

Sprite_ExTurn.prototype.update = function () {
	Sprite.prototype.update.call(this);
	this.opacity += Galv.EXTURN.active ? Galv.EXTURN.fade : -Galv.EXTURN.fade;
};