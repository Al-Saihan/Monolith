/* Shows the background: a painted scene, or the user's image, video or slideshow folder. */
(function () {
    "use strict";
    var settings = Monolith.settings;
    var paintedKey = "", // what the scene canvas was last painted with
        sourceKey = "", // which image, video or folder is loaded
        slideTimer = 0,
        shiftX = 0,
        shiftY = 0;

    Monolith.applyBackground = function () {
        var kind = Monolith.look.background;
        Monolith.el("background").style.filter =
            "brightness(" +
            settings.bg_bright / 100 +
            ")" +
            (+settings.bg_blur ? " blur(" + settings.bg_blur + "px)" : "");
        // A scene is always painted, as the fallback while no file is chosen.
        paintScene(SCENES[kind] ? kind : PRESETS[Monolith.look.key].scene);
        loadSource(kind);
    };

    // Painting is slow, so it is skipped when nothing it depends on has changed.
    function paintScene(scene) {
        var palette = Monolith.look.palette,
            w = Math.min(2560, Math.round(Monolith.screen.w * (window.devicePixelRatio || 1))),
            h = Math.round((w * Monolith.screen.h) / Monolith.screen.w);
        var key = JSON.stringify([scene, palette, Monolith.look.brush, settings.seed, w, h]);
        if (key == paintedKey) return;
        paintedKey = key;
        Scenes.draw(Monolith.el("scene"), scene, palette, Monolith.look.brush, +settings.seed, w, h);
    }

    // The file or folder the user chose, or "" for a painted scene
    function findSource(kind) {
        if (kind == "image") return Monolith.fileURL(settings.bg_image);
        if (kind == "video") return Monolith.fileURL(settings.bg_video);
        if (kind == "folder") return String(settings.bg_folder || "");
        return "";
    }

    function loadSource(kind) {
        var image = Monolith.el("background-image"),
            video = Monolith.el("background-video"),
            source = findSource(kind),
            key = kind + source + settings.bg_minutes;
        if (key == sourceKey) return;
        sourceKey = key;

        clearInterval(slideTimer);
        image.style.display = "none";
        video.style.display = "none";
        if (kind != "video") {
            video.pause();
            video.removeAttribute("src");
        }
        if (!source) return;

        if (kind == "image") showImage(source);
        if (kind == "video") {
            video.src = source;
            video.style.display = "block";
            video.play().catch(function () {});
        }
        if (kind == "folder" && window.wallpaperRequestRandomFileForProperty) {
            nextSlide();
            slideTimer = setInterval(nextSlide, Math.max(1, settings.bg_minutes) * 60000);
        }
    }

    function nextSlide() {
        window.wallpaperRequestRandomFileForProperty("bg_folder", function (name, file) {
            if (file && Monolith.look.background == "folder")
                showImage("file:///" + file.replace(/%/g, "%25").replace(/#/g, "%23"));
        });
    }

    function showImage(url) {
        var image = Monolith.el("background-image");
        image.onload = function () {
            if (Monolith.look.background == "image" || Monolith.look.background == "folder")
                image.style.display = "block";
        };
        image.onerror = function () {
            image.style.display = "none";
        };
        image.src = url;
    }

    Monolith.pauseBackground = function (paused) {
        var video = Monolith.el("background-video");
        if (paused) video.pause();
        else if (video.src && Monolith.look.background == "video") video.play().catch(function () {});
    };

    // Moves the background slightly against the mouse. Runs every frame; dt is in seconds.
    Monolith.drawParallax = function (dt) {
        var width = Monolith.screen.w,
            height = Monolith.screen.h,
            amount = Monolith.mouse.x || Monolith.mouse.y ? (settings.parallax / 100) * 0.018 : 0,
            ease = Math.min(1, dt * 3);
        shiftX += ((0.5 - Monolith.mouse.x / width) * amount * width - shiftX) * ease;
        shiftY += ((0.5 - Monolith.mouse.y / height) * amount * height - shiftY) * ease;
        Monolith.el("background").style.transform =
            "translate3d(" + shiftX.toFixed(2) + "px," + shiftY.toFixed(2) + "px,0)";
    };
})();
