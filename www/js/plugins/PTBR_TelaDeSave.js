(function () {
    Window_SavefileList.prototype.drawContents = function (info, rect, valid) {
        var bottom = rect.y + rect.height;
        if (rect.width >= 420) {
            if (info.title) this.drawText(info.title, rect.x, rect.y, rect.width, 'right');
            if (valid) this.drawPartyCharacters(info, rect.x + 240, bottom - 2);
        }
        var lineHeight = this.lineHeight();
        var y2 = bottom - lineHeight;
        if (y2 >= lineHeight) this.drawPlaytime(info, rect.x, y2, rect.width);
    };

    Window_SavefileList.prototype.drawPartyCharacters = function (info, x, y) {
        if (!info.characters) return;
        var cx = x;
        for (var i = 0; i < info.characters.length; i++) {
            var data = info.characters[i];
            var bitmap = ImageManager.loadCharacter(data[0]);
            var big = ImageManager.isBigCharacter(data[0]);
            var pw = bitmap.width / (big ? 3 : 12) || 48;
            this.drawCharacter(data[0], data[1], cx, y);
            cx += Math.max(48, pw + 6);
        }
    };
})();
