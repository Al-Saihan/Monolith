/* Places the modules. The positions themselves are in LAYOUTS in js/config/presets.js. */
(function () {
    "use strict";
    var settings = Monolith.settings;

    Monolith.applyLayout = function () {
        var screenWidth = Monolith.screen.w,
            screenHeight = Monolith.screen.h,
            isCustom = Monolith.look.layout == "custom",
            // "My own layout" takes the module sizes from the classic board.
            layout = isCustom ? LAYOUTS.classic : LAYOUTS[Monolith.look.layout],
            neededWidth = isCustom ? 1920 : layout.neededWidth + 100,
            offsetX = (screenWidth * settings.off_x) / 100,
            offsetY = (screenHeight * settings.off_y) / 100;

        // Screen pixels per layout unit
        var unit = (Math.min(screenHeight / 1080, screenWidth / neededWidth) * settings.size) / 100;

        // Where the module's top left corner goes, and how much it is enlarged
        function presetPosition(place) {
            var anchorX = { left: 0, right: screenWidth }[place.anchor],
                anchorY = { top: 0, bottom: screenHeight }[place.anchor];
            if (anchorX === undefined) anchorX = screenWidth / 2;
            if (anchorY === undefined) anchorY = screenHeight / 2;
            return {
                x: anchorX + place.x * unit,
                y: anchorY + place.y * unit,
                scale: unit * (place.scale || 1),
            };
        }

        // The user's sliders give the middle of the module, in % of the screen.
        function customPosition(name, place) {
            var scale = (unit * settings["s_" + name]) / 100;
            return {
                x: (screenWidth * settings["x_" + name]) / 100 - (place.width * scale) / 2,
                y: (screenHeight * settings["y_" + name]) / 100 - (place.height * scale) / 2,
                scale: scale,
            };
        }

        Monolith.modules.forEach(function (name) {
            var box = Monolith.el("module-" + name),
                place = layout.modules[name];
            if (!place || !settings["show_" + name]) {
                box.style.display = "none";
                return;
            }

            var position = isCustom ? customPosition(name, place) : presetPosition(place),
                x = position.x + offsetX,
                y = position.y + offsetY;
            box.style.display = "";
            box.style.width = place.width + "px";
            box.style.height = place.height + "px";
            box.style.transform = "translate(" + x + "px," + y + "px) scale(" + position.scale + ")";
            box.classList.toggle("narrow", place.width < 240);
            if (name == "viz") Monolith.sizeVisualizer(place.width, place.height, position.scale);
        });
    };
})();
