/* Monitor module: running time, frame time and mouse position. */
(function () {
    "use strict";
    var values = [];

    Monolith.showMonitor = function () {
        var words = Monolith.words(),
            list = Monolith.el("monitor-list");
        Monolith.el("monitor-title").textContent = words.monitor;
        list.innerHTML = [words.running, words.frameTime, words.mouseX, words.mouseY]
            .map(function (label) {
                return "<div><dt>" + label + "</dt><dd>0</dd></div>";
            })
            .join("");
        values = list.querySelectorAll("dd");
    };

    function duration(seconds) {
        var h = Math.floor(seconds / 3600),
            m = Math.floor(seconds / 60) % 60;
        return (h ? h + "h " : "") + (h || m ? m + "m " : "") + (seconds % 60) + "s";
    }

    Monolith.updateMonitor = function (now, frameTime) {
        if (!values.length) return;
        values[0].textContent = duration(Math.floor((now - Monolith.startedAt) / 1000));
        values[1].textContent = frameTime.toFixed(1) + " ms";
        values[2].textContent = Math.round(Monolith.mouse.x);
        values[3].textContent = Math.round(Monolith.mouse.y);
    };
})();
