/* Music module: the current song, from Wallpaper Engine's media integration. */
(function () {
    "use strict";
    var el = Monolith.el;
    var media = (Monolith.media = {
        title: "",
        artist: "",
        playing: false,
        position: 0, // seconds, as it was at updatedAt
        duration: 0,
        updatedAt: 0,
        cover: "",
        coverColor: null, // main colour of the album art
    });

    function clearSong() {
        media.title = media.artist = media.cover = "";
    }

    // How bright a colour looks, from 0 (black) to 1 (white). This and the contrast below follow the WCAG standard.
    function luminance(hex) {
        var linear = Colors.toRGB(hex).map(function (value) {
            value /= 255;
            return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
        });
        return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
    }

    // Album colours can be too close to the module colour to read, so shift them towards the text colour.
    function readable(color) {
        if (!/^#[0-9a-f]{6}$/i.test(color || "")) return null;
        var back = luminance(Monolith.look.palette.tile);
        for (var i = 0; i < 10; i++) {
            var front = luminance(color),
                contrast = (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05);
            if (contrast >= 4.5) return color;
            color = Colors.mix(color, Monolith.look.palette.text, 0.2);
        }
        return color;
    }

    Monolith.showMusic = function () {
        var words = Monolith.words(),
            color = Monolith.settings.cover_colors && media.cover ? readable(media.coverColor) : null;
        el("song-title").textContent = media.title || words.music;
        el("song-artist").textContent = media.artist || (media.title ? "" : words.nothingPlaying);
        if (media.cover) el("song-cover").src = media.cover;
        else el("song-cover").removeAttribute("src");
        document.body.classList.toggle("playing", media.playing);
        el("module-music").style.setProperty("--song-color", color || "initial");
    };

    Monolith.updateMusicProgress = function () {
        if (!media.duration) {
            el("song-progress").style.width = 0;
            return;
        }
        var position = media.position + (media.playing ? (performance.now() - media.updatedAt) / 1000 : 0);
        el("song-progress").style.width = Math.min(100, (position / media.duration) * 100) + "%";
    };

    Monolith.listen("wallpaperRegisterMediaStatusListener", function (e) {
        if (e.enabled) return;
        clearSong();
        media.playing = false;
        media.duration = 0;
        Monolith.showMusic();
    });

    Monolith.listen("wallpaperRegisterMediaPropertiesListener", function (e) {
        media.title = e.title || "";
        media.artist = e.artist || "";
        media.duration = 0;
        Monolith.showMusic();
    });

    Monolith.listen("wallpaperRegisterMediaThumbnailListener", function (e) {
        media.cover = /^data:image\/[a-z]+;base64,.{20}/.test(e.thumbnail || "") ? e.thumbnail : "";
        media.coverColor = e.primaryColor;
        Monolith.showMusic();
    });

    Monolith.listen("wallpaperRegisterMediaPlaybackListener", function (e) {
        Monolith.updateMusicProgress();
        if (media.playing) media.position += (performance.now() - media.updatedAt) / 1000;
        media.updatedAt = performance.now();
        media.playing = e.state === 1; // 0 stopped, 1 playing, 2 paused
        if (e.state === 0) {
            clearSong();
            media.duration = media.position = 0;
        }
        Monolith.showMusic();
    });

    Monolith.listen("wallpaperRegisterMediaTimelineListener", function (e) {
        media.position = e.position;
        media.duration = e.duration;
        media.updatedAt = performance.now();
    });
})();
