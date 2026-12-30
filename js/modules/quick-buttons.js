/* The three quick buttons: weather effect, dim, next preset. */
(function () {
    "use strict";
    var toastTimer = 0;

    function toast(text) {
        var box = Monolith.el("toast");
        box.textContent = text;
        box.className = "show";
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            box.className = "";
        }, 1600);
    }

    Monolith.el("button-effect").onclick = function () {
        Monolith.quick.effectOn = !Monolith.quick.effectOn;
        Monolith.applyStyle();
        Monolith.spawnWeather();
    };

    Monolith.el("button-dim").onclick = function () {
        Monolith.quick.dim = !Monolith.quick.dim;
        Monolith.applyStyle();
    };

    Monolith.el("button-next").onclick = function () {
        Monolith.quick.preset = Monolith.nextPreset();
        Monolith.refresh();
        toast(PRESETS[Monolith.quick.preset].name);
    };
})();
