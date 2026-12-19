(function () {
    if (window.top !== window || typeof nw === 'undefined') return;
    var mostrada = false;
    function mostrar() {
        if (mostrada) return;
        mostrada = true;
        var janela = nw.Window.get();
        try { if (!janela.isFullscreen) janela.enterFullscreen(); } catch (e) { console.error(e); }
        janela.show();
        janela.focus();
    }
    document.addEventListener('DOMContentLoaded', function () { setTimeout(mostrar, 100); });
    setTimeout(mostrar, 3000); // garantia: a janela nunca fica escondida
})();
