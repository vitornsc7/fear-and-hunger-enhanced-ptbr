(function () {
    if (typeof Filter_Controller === 'undefined' || !Filter_Controller.updateFilterHandler) return;

    var LARGURA = 816, ALTURA = 624;
    var tratar = Filter_Controller.updateFilterHandler;

    function telaOriginal() {
        return Graphics.width === LARGURA && Graphics.height === ALTURA;
    }

    function diagonal(l, a) {
        return Math.sqrt(l * l + a * a);
    }

    var _zoom = tratar['zoomblur'];
    tratar['zoomblur'] = function (filtro, p) {
        if (this._character || telaOriginal()) return _zoom.call(this, filtro, p);
        var k = diagonal(Graphics.width, Graphics.height) / diagonal(LARGURA, ALTURA);
        _zoom.call(this, filtro, [
            Graphics.width / 2 + (p[0] - LARGURA / 2) * k,
            Graphics.height / 2 + (p[1] - ALTURA / 2) * k,
            p[2] * k,
            p[3]
        ]);
    };

    var _luz = tratar['godray-np'];
    tratar['godray-np'] = function (filtro, p) {
        if (this._character || telaOriginal()) return _luz.call(this, filtro, p);
        var q = p.slice();
        q[0] += (Graphics.width - LARGURA) / 2;
        _luz.call(this, filtro, q);
    };
})();
