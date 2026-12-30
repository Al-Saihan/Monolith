/* Starts everything: refreshes the board when a setting changes, and draws each frame. */
(function () {
    "use strict";
    var paused = false,
        fps = 60,
        lastFrame = 0,
        lastSlowUpdate = 0,
        frameTime = 16,
        refreshTimer = 0;

    /* ---------- refresh: after any change ---------- */
    Monolith.refresh = function () {
        Monolith.look = Monolith.resolve();
        Monolith.applyStyle();
        Monolith.applyLayout();
        Monolith.applyBackground();
        Monolith.showProfile();
        Monolith.showMonitor();
        Monolith.resetClock();
        Monolith.showMusic();
        Monolith.spawnWeather();
    };

    // Several changes at once lead to one refresh.
    Monolith.queueRefresh = function () {
        if (refreshTimer) return;
        refreshTimer = setTimeout(function () {
            refreshTimer = 0;
            Monolith.refresh();
        }, 30);
    };

    /* ---------- every frame ---------- */
    function frame(now) {
        requestAnimationFrame(frame);
        if (paused) return;
        if (!lastFrame) lastFrame = now;
        var gap = now - lastFrame;
        if (gap + 1 < 1000 / fps) return; // keep to the frame rate set in Wallpaper Engine
        lastFrame = now;
        frameTime += (gap - frameTime) * 0.06;

        var dt = Math.min(0.1, gap / 1000);
        Monolith.drawParallax(dt);
        Monolith.drawVisualizer(now);
        Monolith.drawWeather(dt, now);
        Monolith.drawClock();
        if (now - lastSlowUpdate > 250) {
            lastSlowUpdate = now;
            Monolith.updateMusicProgress();
            Monolith.updateMonitor(now, frameTime);
        }
    }

    /* ---------- Wallpaper Engine ---------- */
    window.wallpaperPropertyListener = {
        applyUserProperties: function (changes) {
            for (var name in changes) {
                if (!changes[name] || !("value" in changes[name])) continue;
                // Choosing something in the settings overrides the quick buttons.
                if (name == "preset" || name == "schedule") Monolith.quick.preset = null;
                if (name == "effect") Monolith.quick.effectOn = true;
                Monolith.settings[name] = changes[name].value;
            }
            Monolith.queueRefresh();
        },
        applyGeneralProperties: function (changes) {
            if (changes.fps) fps = typeof changes.fps == "object" ? changes.fps.value : changes.fps;
        },
        setPaused: function (isPaused) {
            paused = isPaused;
            lastFrame = 0;
            Monolith.pauseBackground(isPaused);
        },
    };

    /* ---------- normal browser: demo song, and settings from tools/try-in-browser.html ---------- */
    function startDemo() {
        Monolith.media.title = "Demo track";
        Monolith.media.artist = "Shown only outside Wallpaper Engine";
        Monolith.media.playing = true;
        Monolith.media.duration = 214;
        Monolith.media.position = 70;
        Monolith.media.updatedAt = performance.now();
        addEventListener("message", function (e) {
            var changes = e.data && e.data.monolith;
            if (!changes) return;
            for (var name in changes)
                if (changes[name].value instanceof File) changes[name].value = URL.createObjectURL(changes[name].value);
            window.wallpaperPropertyListener.applyUserProperties(changes);
        });
    }

    addEventListener("mousemove", function (e) {
        Monolith.mouse.x = e.clientX;
        Monolith.mouse.y = e.clientY;
    });
    addEventListener("resize", function () {
        Monolith.screen.w = innerWidth;
        Monolith.screen.h = innerHeight;
        Monolith.queueRefresh();
    });

    if (!Monolith.inWallpaperEngine) startDemo();
    Monolith.refresh();
    requestAnimationFrame(frame);
})();
