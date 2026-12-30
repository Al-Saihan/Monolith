# Monolith

A web wallpaper for [Wallpaper Engine](https://www.wallpaperengine.io): clock, date, profile, monitor, music and visualizer, with eight presets.

![Monolith with the Midnight Rain preset](preview.jpg)

## Install
1. Open `wallpaper_engine\projects\myprojects\` inside your Steam library.
2. Get the files, in one of two ways:
   - With Git, run this in that folder:
     ```
     git clone https://github.com/Al-Saihan/Monolith.git
     ```
   - Without Git, choose **Code > Download ZIP** on the [GitHub page](https://github.com/Al-Saihan/Monolith) and unpack it there. `project.json` must be directly inside the wallpaper's folder, not one folder deeper.
3. Restart Wallpaper Engine and pick **Monolith** in the Installed tab.

Do not import `index.html` as a new wallpaper: that makes a new project without the settings.

## Where things are
```
index.html      the page: modules, icons and the list of scripts
project.json    the settings shown in Wallpaper Engine
preview.jpg     thumbnail
css/
  base.css      page, layers, module tile
  modules.css   look of each module
  fonts.css     embedded fonts (large, no need to open)
js/
  main.js       refresh, frame loop, Wallpaper Engine events
  config/       what you will edit most
    presets.js    presets, palettes, module styles, fonts, layouts
    languages.js  translated texts
    settings.js   made from project.json, do not edit
  core/         shared state, active preset, style, layout, language, colour helpers
  background/   painted scenes, image/video/slideshow, weather
  modules/      clock (with date and greeting), profile (with logo), monitor, music, visualizer, quick buttons
tools/
  try-in-browser.html   preview with a settings panel
  sync-settings.ps1     rebuilds settings.js
```
`index.html`, `project.json` and `preview.jpg` must stay in the main folder.

## Making changes
Edit a file, then open `tools/try-in-browser.html` in a browser to see it, or reload the wallpaper in Wallpaper Engine.

After changing settings in `project.json`, run this from the main folder:
```
powershell -ExecutionPolicy Bypass -File tools\sync-settings.ps1
```

| To change | Edit |
|---|---|
| Colours, fonts, layouts, presets | `js/config/presets.js` |
| A translation | `js/config/languages.js` |
| How a module looks | `css/modules.css` |
| What a module does | its file in `js/modules/` |
| An icon | `index.html` |
| A painted background | `js/background/scenes.js` |
| A setting's name, default or range | `project.json`, then sync |

**Add a preset**
1. In `js/config/presets.js`, copy a block in `PRESETS`, give it a new key and name, and choose from the lists above it.
2. In `project.json`, add `{ "label": "Your name", "value": "yourkey" }` to `options` of `preset`, `day_preset` and `night_preset`.
3. Run the sync command.

## How presets work
**Preset** sets everything at once. Each later setting starts on "From preset"; change one and only that part is replaced.
"My own ..." options reveal colour pickers, position sliders and so on.
Keep a mix by saving it as a preset in Wallpaper Engine's own properties menu.

The three buttons on the board switch the weather effect, dim the screen and step to the next preset.
Those choices last until the wallpaper reloads.

## Limits
- Web wallpapers cannot read CPU, GPU or RAM use, so the monitor shows running time, frame time and mouse position.
- The player shows the current song but cannot pause or skip it.
- Background videos must be .webm or .ogv.

Fonts: Quicksand, Outfit, JetBrains Mono, Fraunces (SIL Open Font License 1.1).
