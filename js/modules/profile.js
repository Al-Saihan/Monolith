/* Profile (avatar, name, signature) and logo modules. */
(function () {
    "use strict";
    var settings = Monolith.settings,
        el = Monolith.el;

    // A small picture of a person in front of hills, in the palette's colours, for when no avatar is chosen
    function defaultAvatar(palette) {
        var hillColor = Colors.mix(palette.accent4, palette.tile, 0.35);
        var svg = [
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">',
            // sky
            '<rect width="100" height="100" fill="' + palette.accent4 + '"/>',
            // sun
            '<circle cx="74" cy="26" r="13" fill="' + palette.accent3 + '"/>',
            // hills: a wavy line from left to right, then down and around the bottom
            '<path d="M 0 74  Q 26 56, 52 68  T 100 58  V 100  H 0  Z" fill="' + hillColor + '"/>',
            // shoulders: up from the left, over the top, down to the right
            '<path d="M 22 100  C 22 78, 34 69, 50 69  S 78 78, 78 100  Z" fill="' + palette.accent2 + '"/>',
            // head
            '<circle cx="50" cy="50" r="19" fill="' + palette.tile + '"/>',
            "</svg>",
        ].join("");
        return "data:image/svg+xml," + encodeURIComponent(svg);
    }

    Monolith.showProfile = function () {
        el("nickname").textContent = settings.nickname;
        el("signature").textContent = settings.signature;
        el("avatar").src = Monolith.fileURL(settings.avatar) || defaultAvatar(Monolith.look.palette);

        var logo = Monolith.fileURL(settings.logo);
        el("logo-image").style.display = logo ? "" : "none";
        if (logo) el("logo-image").src = logo;
        el("logo-text").textContent = logo ? "" : settings.logo_text;
    };
})();
