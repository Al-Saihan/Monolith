/* Visualizer module. To add a style: add it to DRAW here, to VISUALIZERS in js/config/presets.js,
   and to the "viz_style" options in project.json. */
(function () {
    "use strict";
    var BAR_COUNT = 32;
    var canvas = Monolith.el("visualizer"),
        ctx = canvas.getContext("2d");
    var sound = new Array(128).fill(0), // from Wallpaper Engine: 64 left, then 64 right
        soundAt = -Infinity,
        bands = new Array(BAR_COUNT).fill(0), // smoothed, 0 to 1
        peak = 0.25,
        ratio = 1; // canvas pixels per layout unit

    Monolith.listen("wallpaperRegisterAudioListener", function (data) {
        sound = data;
        soundAt = performance.now();
    });

    Monolith.sizeVisualizer = function (w, h, scale) {
        ratio = Math.min(3, scale * (window.devicePixelRatio || 1));
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
    };

    function demoSound(now) {
        for (var i = 0; i < 64; i++)
            sound[i] = sound[i + 64] = Math.max(
                0,
                0.55 *
                    Math.exp(-i / 26) *
                    (0.45 + 0.55 * Math.sin(now / 310 + i * 0.35) * Math.sin(now / 470 - i * 0.16)),
            );
        soundAt = now;
    }

    // Turns the sound into bars that rise fast, fall slowly and adapt to the volume.
    function updateBands(now) {
        if (!Monolith.inWallpaperEngine) demoSound(now);
        var live = now - soundAt < 500,
            levels = [],
            loudest = 0,
            i;
        for (i = 0; i < BAR_COUNT; i++) {
            levels[i] = live ? (sound[i * 2] + sound[i * 2 + 1] + sound[64 + i * 2] + sound[65 + i * 2]) / 4 : 0;
            loudest = Math.max(loudest, levels[i]);
        }
        peak = Math.max(0.08, loudest, peak * 0.997);
        for (i = 0; i < BAR_COUNT; i++) {
            var target = Math.min(1, (levels[i] / peak) * (Monolith.settings.viz_gain / 100));
            bands[i] += (target - bands[i]) * (target > bands[i] ? 0.45 : 0.12);
        }
    }

    function smoothed(i) {
        i = Math.max(0, Math.min(BAR_COUNT - 1, i));
        return (bands[Math.max(0, i - 1)] + 2 * bands[i] + bands[Math.min(BAR_COUNT - 1, i + 1)]) / 4;
    }

    // The level at a place across the module (0 = left, 1 = right), mirrored so that bass is in the middle.
    function levelAt(across) {
        var position = Math.min(BAR_COUNT - 1.001, Math.abs(across - 0.5) * 2 * BAR_COUNT * 0.8),
            bar = Math.floor(position),
            fraction = position - bar,
            blend = fraction * fraction * (3 - 2 * fraction); // eases from one bar to the next
        return smoothed(bar) * (1 - blend) + smoothed(bar + 1) * blend;
    }

    /* Each one draws a single frame.
       w, h      canvas size
       pad       empty margin around the drawing
       unit      canvas pixels per layout unit, to keep line widths in proportion
       now       time in milliseconds */
    var DRAW = {
        bars: function (w, h, pad, unit, palette) {
            var step = (w - pad * 2) / BAR_COUNT;
            for (var i = 0; i < BAR_COUNT; i++) {
                var height = Math.max(3 * unit, bands[i] * (h - pad * 2));
                ctx.fillStyle = i % 8 < 4 ? palette.accent1 : palette.accent4;
                ctx.fillRect(pad + i * step + step * 0.18, h - pad - height, step * 0.64, height);
            }
        },
        wave: function (w, h, pad, unit, palette, now) {
            var lines = [
                { color: palette.accent4, height: 1, alpha: 0.9 },
                { color: palette.accent2, height: 0.7, alpha: 0.6 },
                { color: palette.accent3, height: 0.45, alpha: 0.5 },
            ];
            lines.forEach(function (line, n) {
                ctx.beginPath();
                for (var i = 0; i <= 160; i++) {
                    var across = i / 160,
                        swing = levelAt(across) * line.height * (h / 2 - pad) + 3 * unit,
                        y =
                            h / 2 +
                            Math.sin(across * (9 + n * 3) + now / (520 + n * 160) + n) *
                                Math.sin(across * Math.PI) *
                                swing;
                    ctx[i ? "lineTo" : "moveTo"](pad + across * (w - pad * 2), y);
                }
                ctx.strokeStyle = line.color;
                ctx.globalAlpha = line.alpha;
                ctx.lineWidth = 3 * unit;
                ctx.lineJoin = "round";
                ctx.stroke();
            });
        },
        ring: function (w, h, pad, unit, palette, now) {
            var size = Math.min(w, h),
                inner = size * 0.24;
            ctx.lineWidth = 4 * unit;
            ctx.lineCap = "round";
            for (var i = 0; i < BAR_COUNT * 2; i++) {
                var angle = (i / (BAR_COUNT * 2)) * Math.PI * 2 - Math.PI / 2 + now / 9000,
                    level = bands[i < BAR_COUNT ? i : BAR_COUNT * 2 - 1 - i],
                    outer = inner + level * (size / 2 - pad * 0.5 - inner) + 4 * unit;
                ctx.strokeStyle = i % 4 < 2 ? palette.accent1 : palette.accent4;
                ctx.beginPath();
                ctx.moveTo(w / 2 + Math.cos(angle) * inner, h / 2 + Math.sin(angle) * inner);
                ctx.lineTo(w / 2 + Math.cos(angle) * outer, h / 2 + Math.sin(angle) * outer);
                ctx.stroke();
            }
        },
        helix: function (w, h, pad, unit, palette, now) {
            var dots = 44;
            for (var i = 0; i < dots; i++) {
                var across = i / (dots - 1),
                    swing = 8 * unit + levelAt(across) * (h / 2 - pad - 8 * unit),
                    phase = across * 11 + now / 900;
                for (var strand = 0; strand < 2; strand++) {
                    var angle = phase + strand * Math.PI,
                        depth = Math.cos(angle);
                    ctx.globalAlpha = 0.55 + 0.45 * depth;
                    ctx.fillStyle = strand ? palette.accent4 : palette.accent1;
                    ctx.beginPath();
                    ctx.arc(
                        pad + across * (w - pad * 2),
                        h / 2 + Math.sin(angle) * swing,
                        (2.6 + 1.5 * depth) * unit,
                        0,
                        Math.PI * 2,
                    );
                    ctx.fill();
                }
            }
        },
    };

    // Runs every frame.
    Monolith.drawVisualizer = function (now) {
        updateBands(now);
        if (Monolith.el("module-viz").style.display == "none") return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
        (DRAW[Monolith.look.visualizer] || DRAW.helix)(
            canvas.width,
            canvas.height,
            24 * ratio,
            ratio,
            Monolith.look.palette,
            now,
        );
    };
})();
