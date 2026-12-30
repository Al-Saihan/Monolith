/* Hands colours, font and module style to the CSS files as variables and body classes. */
(function () {
    "use strict";

    Monolith.applyStyle = function () {
        var look = Monolith.look,
            palette = look.palette,
            tile = look.tile,
            root = document.documentElement.style;

        function set(name, value) {
            root.setProperty("--" + name, value);
        }
        function rgb(hex) {
            return Colors.toRGB(hex).join(",");
        }

        // Names ending in -rgb hold "red,green,blue", so that the CSS can add its own transparency.
        set("tile-rgb", rgb(palette.tile));
        set("inset-rgb", rgb(palette.inset));
        set("text", palette.text);
        set("text-rgb", rgb(palette.text));
        set("accent1", palette.accent1);
        set("accent1-rgb", rgb(palette.accent1));
        set("accent2", palette.accent2);
        set("accent3", palette.accent3);
        set("accent4", palette.accent4);

        set("tile-opacity", tile.opacity / 100);
        set("tile-radius", tile.radius + "px");
        set("tile-border", tile.border + "px");
        set("tile-blur", tile.blur > 0 && tile.opacity > 0 ? "blur(" + tile.blur + "px)" : "none");
        set("font", look.font.css);
        set("digit-weight", look.font.digitWeight);

        var classes = ["clock-" + look.clock];
        if (tile.opacity < 8) classes.push("bare");
        if (/Mono/.test(look.font.css)) classes.push("font-mono");
        if (Monolith.media.playing) classes.push("playing");
        document.body.className = classes.join(" ");

        Monolith.el("button-effect").className = Monolith.quick.effectOn && look.effect != "none" ? "on" : "";
        Monolith.el("button-dim").className = Monolith.quick.dim ? "on" : "";
        Monolith.el("shade").style.opacity = Monolith.quick.dim ? 0.5 : 0;
    };
})();
