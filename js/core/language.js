/* Picks the language. The texts are in js/config/languages.js. */
(function () {
    "use strict";

    Monolith.locale = function () {
        return Monolith.settings.language == "auto" ? navigator.language || "en" : Monolith.settings.language;
    };

    Monolith.words = function () {
        return LANGUAGES[Monolith.locale().split("-")[0]] || LANGUAGES.en;
    };
})();
