/* What the presets are made of. Everything here can be changed freely: edit a value and reload the wallpaper.
   How to add a preset is explained in README.md. */

/* Colours.
     tile, inset, text    the module, the darker or lighter area inside it, and its text
     accent1 to accent4   the coloured texts, icons and effects
     sky                  the background: top, middle, bottom */
var PALETTES = {
    midnight: {
        name: "Midnight",
        tile: "#1e212e",
        inset: "#2f3446",
        text: "#e6e9f2",
        accent1: "#62bd9f",
        accent2: "#e8646f",
        accent3: "#eac566",
        accent4: "#78b2f2",
        sky: ["#1a2140", "#3c4c7c", "#6d5a70"],
    },
    neon: {
        name: "Neon",
        tile: "#170f2b",
        inset: "#2a1c49",
        text: "#f3eaff",
        accent1: "#ff5caa",
        accent2: "#3fe3e8",
        accent3: "#ffd35c",
        accent4: "#b08cff",
        sky: ["#12092b", "#3b1563", "#8a2a78"],
    },
    paper: {
        name: "Paper",
        tile: "#ffffff",
        inset: "#eceff0",
        text: "#2a3038",
        accent1: "#1f7a68",
        accent2: "#c8443f",
        accent3: "#a86a00",
        accent4: "#2f69b8",
        sky: ["#b9d3de", "#dfe7e2", "#f3e6d2"],
    },
    sakura: {
        name: "Sakura",
        tile: "#3a2338",
        inset: "#54344e",
        text: "#ffeef3",
        accent1: "#ffb3c9",
        accent2: "#ff7f9f",
        accent3: "#ffd9a0",
        accent4: "#c9b6ff",
        sky: ["#54407c", "#c4709a", "#ffc2b4"],
    },
    aurora: {
        name: "Aurora",
        tile: "#0c1f2a",
        inset: "#173442",
        text: "#e2f6f3",
        accent1: "#5ff0b5",
        accent2: "#8f9bff",
        accent3: "#d8f07a",
        accent4: "#5fd0ee",
        sky: ["#050d1f", "#0b2b40", "#175a5c"],
    },
    phosphor: {
        name: "Phosphor",
        tile: "#07110a",
        inset: "#0f2115",
        text: "#b9f5c4",
        accent1: "#4bf07a",
        accent2: "#a8f06a",
        accent3: "#e6f06a",
        accent4: "#4be0a8",
        sky: ["#030805", "#06140b", "#0b2314"],
    },
    ember: {
        name: "Ember",
        tile: "#2a1614",
        inset: "#43241e",
        text: "#ffeede",
        accent1: "#ff9a52",
        accent2: "#ff6a4d",
        accent3: "#ffcf6b",
        accent4: "#f2a4a0",
        sky: ["#3a1c3f", "#b5473f", "#ffb35c"],
    },
    deepsea: {
        name: "Deep sea",
        tile: "#06202f",
        inset: "#0d3548",
        text: "#e0f4fa",
        accent1: "#56dcc8",
        accent2: "#ff8f7a",
        accent3: "#f6d88a",
        accent4: "#6fbfff",
        sky: ["#1184a3", "#0a4a72", "#041a35"],
    },
    mono: {
        name: "Mono",
        tile: "#17181a",
        inset: "#292b2e",
        text: "#f1f1ef",
        accent1: "#ffffff",
        accent2: "#b9bbbf",
        accent3: "#dcdcd8",
        accent4: "#cfd2d6",
        sky: ["#202225", "#494c51", "#85888c"],
    },
};

/* Module styles. opacity is in %; blur, radius (roundness of the corners) and border are in pixels. */
var TILES = {
    glass: { name: "Glass", opacity: 62, blur: 18, radius: 16, border: 0 },
    solid: { name: "Solid", opacity: 92, blur: 0, radius: 16, border: 0 },
    outline: { name: "Outline", opacity: 45, blur: 6, radius: 0, border: 1.5 },
    soft: { name: "Soft", opacity: 78, blur: 24, radius: 34, border: 0 },
    bare: { name: "Bare", opacity: 0, blur: 0, radius: 16, border: 0 },
};

/* Fonts, embedded in css/fonts.css. digitWeight is how bold the clock digits are: 100 is thin, 900 is heavy. */
var FONTS = {
    rounded: { name: "Rounded (Quicksand)", css: "'Quicksand'", digitWeight: 300 },
    clean: { name: "Clean (Outfit)", css: "'Outfit'", digitWeight: 200 },
    mono: { name: "Mono (JetBrains Mono)", css: "'JetBrains Mono'", digitWeight: 200 },
    serif: { name: "Serif (Fraunces)", css: "'Fraunces'", digitWeight: 300 },
};

/* Where each module goes, for a screen of 1920x1080. Other screens are scaled.
     anchor          the point of the screen that x and y are measured from:
                     "center", or the middle of the "left", "right", "top" or "bottom" edge
     x, y            from the anchor to the module's top left corner (negative is left or up)
     width, height   size of the module
     scale           makes the module and its contents larger or smaller (1 when left out)
     neededWidth     width the whole layout needs; it shrinks to fit narrower screens
   A module that is not listed is hidden in that layout. */
var LAYOUTS = {
    classic: {
        name: "Classic board",
        neededWidth: 1000,
        modules: {
            clock: { anchor: "center", x: -500, y: -404, width: 416, height: 256 },
            greet: { anchor: "center", x: -500, y: -132, width: 416, height: 128 },
            date: { anchor: "center", x: -500, y: 12, width: 416, height: 128 },
            quick: { anchor: "center", x: -68, y: -404, width: 272, height: 128 },
            profile: { anchor: "center", x: -68, y: -260, width: 272, height: 400 },
            brand: { anchor: "center", x: 220, y: -404, width: 280, height: 128 },
            monitor: { anchor: "center", x: 220, y: -260, width: 280, height: 400 },
            music: { anchor: "center", x: -500, y: 156, width: 560, height: 248 },
            viz: { anchor: "center", x: 76, y: 156, width: 424, height: 248 },
        },
    },
    split: {
        name: "Split sides",
        neededWidth: 1500,
        modules: {
            clock: { anchor: "left", x: 56, y: -404, width: 416, height: 256 },
            greet: { anchor: "left", x: 56, y: -132, width: 416, height: 128 },
            date: { anchor: "left", x: 56, y: 12, width: 416, height: 128 },
            viz: { anchor: "left", x: 56, y: 156, width: 416, height: 248 },
            quick: { anchor: "right", x: -472, y: -404, width: 416, height: 128 },
            profile: { anchor: "right", x: -472, y: -260, width: 200, height: 400 },
            monitor: { anchor: "right", x: -256, y: -260, width: 200, height: 400 },
            music: { anchor: "right", x: -472, y: 156, width: 560, height: 206, scale: 0.743 },
            brand: { anchor: "right", x: -472, y: 325, width: 416, height: 79 },
        },
    },
    sidebar: {
        name: "Sidebar",
        neededWidth: 1000,
        modules: {
            clock: { anchor: "left", x: 56, y: -404, width: 416, height: 256 },
            greet: { anchor: "left", x: 56, y: -132, width: 416, height: 120 },
            date: { anchor: "left", x: 56, y: 4, width: 416, height: 120 },
            music: { anchor: "left", x: 56, y: 140, width: 560, height: 206, scale: 0.743 },
            quick: { anchor: "left", x: 56, y: 309, width: 200, height: 95 },
            brand: { anchor: "left", x: 272, y: 309, width: 200, height: 95 },
        },
    },
    dock: {
        name: "Bottom dock",
        neededWidth: 1808,
        modules: {
            clock: { anchor: "bottom", x: -900, y: -336, width: 416, height: 256 },
            greet: { anchor: "bottom", x: -468, y: -336, width: 416, height: 120 },
            date: { anchor: "bottom", x: -468, y: -200, width: 416, height: 120 },
            music: { anchor: "bottom", x: -36, y: -336, width: 560, height: 256 },
            quick: { anchor: "bottom", x: 540, y: -336, width: 360, height: 120 },
            brand: { anchor: "bottom", x: 540, y: -200, width: 360, height: 120 },
        },
    },
    minimal: {
        name: "Minimal",
        neededWidth: 900,
        modules: {
            clock: { anchor: "center", x: -374, y: -250, width: 416, height: 150, scale: 1.8 },
            date: { anchor: "center", x: -208, y: 20, width: 416, height: 90 },
            greet: { anchor: "center", x: -208, y: 110, width: 416, height: 90 },
            viz: { anchor: "bottom", x: -440, y: -190, width: 880, height: 130 },
        },
    },
};

/* The choices for the other parts of a preset */
// painted backgrounds, drawn in js/background/scenes.js
var SCENES = {
    street: "Rainy street",
    hills: "Misty hills",
    dunes: "Dunes",
    aurora: "Aurora lake",
    ocean: "Underwater",
    contour: "Contour map",
    soft: "Soft gradient",
};

// drawn in js/background/weather.js
var EFFECTS = {
    none: "None",
    rain: "Rain",
    snow: "Snow",
    petals: "Petals",
    embers: "Embers",
    fireflies: "Fireflies",
    bubbles: "Bubbles",
};

// styled in css/modules.css
var CLOCKS = {
    both: "Analog and digital",
    digital: "Digital",
    analog: "Analog",
};

// visualizer styles, drawn in js/modules/visualizer.js
var VISUALIZERS = {
    helix: "Helix dots",
    bars: "Bars",
    wave: "Wave",
    ring: "Ring",
};

/* The presets. Each value is the name of something defined above.
   brush: true paints the background again with brush strokes. */
var PRESETS = {
    midnight: {
        name: "Midnight Rain",
        palette: "midnight",
        scene: "street",
        brush: true,
        effect: "rain",
        layout: "classic",
        tile: "glass",
        font: "rounded",
        clock: "both",
        visualizer: "helix",
    },
    neon: {
        name: "Neon District",
        palette: "neon",
        scene: "street",
        brush: false,
        effect: "rain",
        layout: "split",
        tile: "glass",
        font: "clean",
        clock: "digital",
        visualizer: "bars",
    },
    paper: {
        name: "Paper Morning",
        palette: "paper",
        scene: "hills",
        brush: true,
        effect: "none",
        layout: "classic",
        tile: "solid",
        font: "clean",
        clock: "both",
        visualizer: "wave",
    },
    sakura: {
        name: "Sakura Dusk",
        palette: "sakura",
        scene: "hills",
        brush: false,
        effect: "petals",
        layout: "sidebar",
        tile: "soft",
        font: "rounded",
        clock: "both",
        visualizer: "wave",
    },
    aurora: {
        name: "Aurora Lake",
        palette: "aurora",
        scene: "aurora",
        brush: false,
        effect: "snow",
        layout: "dock",
        tile: "glass",
        font: "clean",
        clock: "both",
        visualizer: "helix",
    },
    terminal: {
        name: "Terminal",
        palette: "phosphor",
        scene: "contour",
        brush: false,
        effect: "none",
        layout: "classic",
        tile: "outline",
        font: "mono",
        clock: "digital",
        visualizer: "bars",
    },
    ember: {
        name: "Ember Dunes",
        palette: "ember",
        scene: "dunes",
        brush: false,
        effect: "embers",
        layout: "minimal",
        tile: "bare",
        font: "serif",
        clock: "digital",
        visualizer: "wave",
    },
    deepsea: {
        name: "Deep Sea",
        palette: "deepsea",
        scene: "ocean",
        brush: false,
        effect: "bubbles",
        layout: "split",
        tile: "soft",
        font: "rounded",
        clock: "both",
        visualizer: "ring",
    },
};
