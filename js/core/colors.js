/* Small helpers for colours written as "#rrggbb". */
var Colors = {
    // "#ff8000" becomes [255, 128, 0]
    toRGB: function (hex) {
        return [hex.slice(1, 3), hex.slice(3, 5), hex.slice(5, 7)].map(function (part) {
            return parseInt(part, 16);
        });
    },

    // [255, 128, 0] becomes "#ff8000"
    fromRGB: function (rgb) {
        return (
            "#" +
            rgb
                .map(function (value) {
                    return Math.round(value).toString(16).padStart(2, "0");
                })
                .join("")
        );
    },

    // Blends two colours: amount 0 gives the first, 1 gives the second.
    mix: function (first, second, amount) {
        var from = Colors.toRGB(first),
            to = Colors.toRGB(second);
        return Colors.fromRGB(
            from.map(function (value, i) {
                return value + (to[i] - value) * amount;
            }),
        );
    },

    // The same colour, partly see-through: alpha 0 is invisible, 1 is solid.
    withAlpha: function (hex, alpha) {
        return "rgba(" + Colors.toRGB(hex).join(",") + "," + alpha + ")";
    },
};
