/* The shared "Monolith" object. Every other file adds its functions to it as Monolith.xxx.
   Plain scripts are used instead of ES modules because Wallpaper Engine opens the page from disk. */
var Monolith = {
    inWallpaperEngine: !!window.wallpaperRegisterAudioListener,

    modules: ["clock", "greet", "date", "quick", "profile", "brand", "monitor", "music", "viz"],

    settings: {}, // current value of every property in project.json
    look: {}, // what is being shown now: preset + the user's own changes (see resolve.js)
    quick: { preset: null, effectOn: true, dim: false }, // quick button choices, kept until restart

    screen: { w: innerWidth, h: innerHeight },
    mouse: { x: 0, y: 0 },
    startedAt: performance.now(),

    el: function (id) {
        return document.getElementById(id);
    },

    // Turns a path from a Wallpaper Engine file setting into something <img> and <video> can load.
    fileURL: function (path) {
        path = path || "";
        return !path || /^(blob|data|https?|file):/.test(path) ? path : "file:///" + path;
    },

    // Registers a Wallpaper Engine listener, or does nothing in a normal browser.
    listen: function (name, callback) {
        if (window[name]) window[name](callback);
    },
};

for (var key in SETTINGS) Monolith.settings[key] = SETTINGS[key].value;
