/* Rain, snow, petals, embers, fireflies and bubbles.
   To add an effect: add it to COUNT and DRAW here, to EFFECTS in js/config/presets.js,
   and to the "effect" options in project.json. */
(function () {
    "use strict";
    var settings = Monolith.settings;
    var canvas = Monolith.el("weather"),
        ctx = canvas.getContext("2d");
    var particles = [],
        kind = null;

    // Particles on a 1920x1080 screen at 100 %
    var COUNT = { rain: 260, snow: 170, petals: 46, embers: 80, fireflies: 46, bubbles: 48 };

    Monolith.spawnWeather = function () {
        var width = Monolith.screen.w,
            height = Monolith.screen.h,
            effect = Monolith.look.effect,
            base = Monolith.quick.effectOn && COUNT[effect],
            count = base
                ? Math.round(((base * settings.fx_amount) / 100) * Math.max(0.5, (width * height) / (1920 * 1080)))
                : 0;
        if (canvas.width != width || canvas.height != height) {
            canvas.width = width;
            canvas.height = height;
        }
        if (kind != effect) {
            particles = [];
            kind = effect;
        }
        while (particles.length > count) particles.pop();
        while (particles.length < count)
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                depth: 0.35 + Math.random() * 0.65, // nearer is bigger and faster
                phase: Math.random() * 7, // so that they do not move in step
                variant: Math.random(), // a random pick, such as which colour
            });
        if (!count) ctx.clearRect(0, 0, width, height);
    };

    function dot(x, y, radius, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    function glowDot(particle, color, strength, radius) {
        dot(particle.x, particle.y, radius * 4.5, Colors.withAlpha(color, 0.16 * strength));
        dot(particle.x, particle.y, radius, Colors.withAlpha(color, 0.9 * strength));
    }

    /* Each one moves and draws a single particle.
       step      how far to move: seconds since the last frame, adjusted for speed and screen size
       unit      screen pixels per pixel on a 1080p screen
       dark      whether the palette is dark
       now       time in milliseconds, for swaying and flickering */
    var DRAW = {
        rain: function (particle, step, unit, palette, dark) {
            particle.y += 1500 * particle.depth * step;
            particle.x -= 150 * particle.depth * step;
            ctx.strokeStyle = Colors.withAlpha(
                dark ? "#dfe8ff" : palette.accent4,
                0.1 + 0.28 * particle.depth * particle.depth,
            );
            ctx.lineWidth = 1.5 * particle.depth * unit;
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(particle.x + 4.5 * particle.depth * unit, particle.y - 46 * particle.depth * unit);
            ctx.stroke();
        },
        snow: function (particle, step, unit, palette, dark, now) {
            particle.y += 70 * particle.depth * step;
            particle.x += Math.sin(now / 1400 + particle.phase) * 22 * step;
            var color = dark
                ? "rgba(255,255,255," + (0.25 + 0.6 * particle.depth) + ")"
                : Colors.withAlpha(palette.accent4, 0.4);
            dot(particle.x, particle.y, (1 + 2.7 * particle.depth) * unit, color);
        },
        petals: function (particle, step, unit, palette, dark, now) {
            var size = unit * particle.depth * 1.3;
            particle.y += 80 * particle.depth * step;
            particle.x += (45 + Math.sin(now / 900 + particle.phase) * 50) * particle.depth * step;
            ctx.save();
            ctx.translate(particle.x, particle.y);
            ctx.rotate((now / 1300) * (particle.variant - 0.5) * 3 + particle.phase);
            ctx.scale(size, size * (0.35 + 0.65 * Math.abs(Math.sin(now / 1100 + particle.phase))));
            ctx.fillStyle = Colors.withAlpha(
                particle.variant < 0.5 ? palette.accent1 : Colors.mix(palette.accent2, "#ffffff", 0.35),
                0.85,
            );
            ctx.beginPath();
            ctx.moveTo(0, -9);
            ctx.bezierCurveTo(9, -6, 8, 6, 0, 10);
            ctx.bezierCurveTo(-8, 6, -9, -6, 0, -9);
            ctx.fill();
            ctx.restore();
        },
        bubbles: function (particle, step, unit, palette, dark, now) {
            var radius = (3 + 13 * particle.variant * particle.depth) * unit;
            particle.y -= (40 + 60 * particle.depth) * step;
            particle.x += Math.sin(now / 700 + particle.phase) * 14 * step;
            ctx.strokeStyle = Colors.withAlpha(
                Colors.mix(palette.accent4, "#ffffff", 0.5),
                0.25 + 0.35 * particle.depth,
            );
            ctx.lineWidth = 1.4 * unit;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, radius * 0.65, 3.6, 4.6); // the shine at the top left
            ctx.stroke();
        },
        fireflies: function (particle, step, unit, palette, dark, now) {
            var strength = 0.5 + 0.5 * Math.sin((now / 800) * (0.6 + particle.variant) + particle.phase);
            particle.x += Math.cos(now / 1900 + particle.phase * 3) * 26 * step;
            particle.y += Math.sin(now / 1500 + particle.phase) * 22 * step;
            glowDot(
                particle,
                particle.variant < 0.5 ? palette.accent3 : palette.accent1,
                strength,
                2.6 * particle.depth * unit,
            );
        },
        embers: function (particle, step, unit, palette, dark, now) {
            var strength = 0.55 + 0.45 * Math.sin(now / 130 + particle.phase);
            particle.y -= (40 + 110 * particle.depth) * step;
            particle.x += Math.sin(now / 800 + particle.phase) * 34 * step;
            glowDot(
                particle,
                particle.variant < 0.5 ? palette.accent3 : palette.accent1,
                strength,
                2 * particle.depth * unit,
            );
        },
    };

    // A particle that leaves the screen comes back on the other side.
    function wrap(particle, width, height) {
        if (particle.y > height + 50) {
            particle.y = -40;
            particle.x = Math.random() * width * 1.1;
        }
        if (particle.y < -50) {
            particle.y = height + 40;
            particle.x = Math.random() * width;
        }
        if (particle.x > width + 50) particle.x = -40;
        if (particle.x < -50) particle.x = width + 40;
    }

    // Runs every frame; dt is in seconds, now in milliseconds.
    Monolith.drawWeather = function (dt, now) {
        if (!particles.length) return;
        var width = Monolith.screen.w,
            height = Monolith.screen.h,
            palette = Monolith.look.palette,
            unit = height / 1080,
            step = (((dt * settings.fx_speed) / 100) * height) / 1080,
            dark = Colors.toRGB(palette.tile)[1] < 128;
        ctx.clearRect(0, 0, width, height);
        particles.forEach(function (particle) {
            DRAW[kind](particle, step, unit, palette, dark, now);
            wrap(particle, width, height);
        });
    };
})();
