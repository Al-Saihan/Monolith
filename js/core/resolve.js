/* Works out what to show: the active preset, with the user's own settings on top. */
(function () {
    "use strict";
    var settings = Monolith.settings;
    var presetKeys = Object.keys(PRESETS);

    function isDay() {
        var hour = new Date().getHours(),
            day = +settings.day_hour,
            night = +settings.night_hour;
        return day <= night ? hour >= day && hour < night : hour >= day || hour < night;
    }

    Monolith.activePreset = function () {
        if (Monolith.quick.preset) return Monolith.quick.preset;
        if (settings.schedule == "daynight") return isDay() ? settings.day_preset : settings.night_preset;
        if (settings.schedule == "cycle") {
            var first = Math.max(0, presetKeys.indexOf(settings.preset)),
                minutes = (performance.now() - Monolith.startedAt) / 60000;
            return presetKeys[(first + Math.floor(minutes / Math.max(1, settings.cycle_min))) % presetKeys.length];
        }
        return settings.preset;
    };

    Monolith.nextPreset = function () {
        return presetKeys[(presetKeys.indexOf(Monolith.look.key) + 1) % presetKeys.length];
    };

    // Wallpaper Engine writes colours as "0.1 0.5 1" (red, green, blue from 0 to 1).
    function toHex(color) {
        return Colors.fromRGB(
            String(color)
                .split(" ")
                .map(function (value) {
                    return Math.max(0, Math.min(1, Number(value))) * 255;
                }),
        );
    }

    // The user's choice, or the preset's when the setting is left on "From preset"
    function pick(setting, fromPreset) {
        return setting == "preset" || setting == null ? fromPreset : setting;
    }

    function choosePalette(preset) {
        if (settings.palette != "custom") return PALETTES[pick(settings.palette, preset.palette)] || PALETTES.midnight;
        return {
            tile: toHex(settings.c_tile),
            inset: toHex(settings.c_cell),
            text: toHex(settings.c_text),
            accent1: toHex(settings.c_a1),
            accent2: toHex(settings.c_a2),
            accent3: toHex(settings.c_a3),
            accent4: toHex(settings.c_a4),
            sky: [toHex(settings.c_sky0), toHex(settings.c_sky1), toHex(settings.c_sky2)],
        };
    }

    function chooseTile(preset) {
        if (settings.tile != "custom") return TILES[pick(settings.tile, preset.tile)];
        return {
            opacity: settings.t_opacity,
            blur: settings.t_blur,
            radius: settings.t_radius,
            border: settings.t_border,
        };
    }

    function chooseFont(preset) {
        if (settings.font != "custom") return FONTS[pick(settings.font, preset.font)];
        return { css: JSON.stringify(settings.font_name || "Segoe UI"), digitWeight: 300 };
    }

    Monolith.resolve = function () {
        var key = Monolith.activePreset(),
            preset = PRESETS[key] || PRESETS[presetKeys[0]];
        return {
            key: key,
            palette: choosePalette(preset),
            tile: chooseTile(preset),
            font: chooseFont(preset),
            background: pick(settings.background, preset.scene),
            brush: settings.brush == "preset" ? preset.brush : settings.brush == "on",
            effect: pick(settings.effect, preset.effect),
            layout: pick(settings.layout, preset.layout),
            clock: pick(settings.clock_style, preset.clock),
            visualizer: pick(settings.viz_style, preset.visualizer),
        };
    };
})();
