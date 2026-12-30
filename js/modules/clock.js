/* Clock, date and greeting modules. */
(function () {
    "use strict";
    var settings = Monolith.settings,
        el = Monolith.el;
    var shownMinute = "";

    // Twelve lines around the dial; every third one is longer.
    function drawTicks() {
        var ticks = "";
        for (var i = 0; i < 12; i++)
            ticks += '<line y1="-88" y2="' + (i % 3 ? -83 : -76) + '" transform="rotate(' + i * 30 + ')"/>';
        el("dial-ticks").innerHTML = ticks;
    }

    function rotate(hand, degrees) {
        el(hand).setAttribute("transform", "rotate(" + degrees + ")");
    }

    function twoDigits(n) {
        return String(n).padStart(2, "0");
    }

    // The three icons are in index.html; the CSS hides all but the one marked "shown".
    function showIcon(name) {
        ["sun", "sunset", "moon"].forEach(function (icon) {
            el("icon-" + icon).classList.toggle("shown", icon == name);
        });
    }

    function partOfDay(hour) {
        if (hour >= 5 && hour < 12) return { text: "morning", icon: "sun" };
        if (hour >= 12 && hour < 17) return { text: "afternoon", icon: "sun" };
        if (hour >= 17 && hour < 22) return { text: "evening", icon: "sunset" };
        return { text: "night", icon: "moon" };
    }

    // Runs every frame. Only the second hand moves each time; the rest changes once a minute.
    Monolith.drawClock = function () {
        var date = new Date(),
            hour = date.getHours(),
            minute = date.getMinutes(),
            second = date.getSeconds() + date.getMilliseconds() / 1000;
        rotate("second-hand", second * 6);

        var key = date.toDateString() + hour + ":" + minute;
        if (key == shownMinute) return;
        var firstDraw = shownMinute === "";
        shownMinute = key;

        rotate("hour-hand", ((hour % 12) + minute / 60) * 30);
        rotate("minute-hand", minute * 6);
        el("hour-digits").textContent = twoDigits(settings.h12 ? hour % 12 || 12 : hour);
        el("minute-digits").textContent = twoDigits(minute);
        el("am-pm").textContent = settings.h12 ? (hour < 12 ? "AM" : "PM") : "";

        var locale = Monolith.locale();
        el("weekday").textContent = date.toLocaleDateString(locale, { weekday: "short" });
        el("date-text").textContent = date.toLocaleDateString(locale, { month: "short", day: "numeric" });

        var part = partOfDay(hour);
        el("greeting-text").textContent = settings.greeting || Monolith.words()[part.text];
        showIcon(part.icon);

        // The schedule may ask for another preset now.
        if (!firstDraw && Monolith.activePreset() != Monolith.look.key) Monolith.queueRefresh();
    };

    // Redraws everything, for when the language or a clock setting has changed.
    Monolith.resetClock = function () {
        shownMinute = "";
        Monolith.drawClock();
    };

    drawTicks();
})();
