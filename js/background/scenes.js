/* Backgrounds, painted once in code from the active palette's colours. No image files.

   Every scene is a function (ctx, width, height, palette, random):
     ctx       the canvas to draw on
     palette   the colours, see PALETTES in js/config/presets.js
     random    gives a number from 0 to 1, always in the same order for the same "Scene variation"

   Positions and sizes are fractions of the width or height, so a scene fits any screen.
   Adding, removing or reordering random() calls changes how a scene looks.

   To add a scene: add it to PAINT here, to SCENES in js/config/presets.js,
   and to the "background" options in project.json. */
var Scenes = (function () {
    "use strict";
    var mix = Colors.mix,
        withAlpha = Colors.withAlpha;
    var FULL_CIRCLE = Math.PI * 2;
    var RIDGE_STEP = 4; // pixels between two points of a hill outline

    /* ---------- Random numbers ---------- */

    // A random generator with a seed (the "mulberry32" algorithm). Math.random cannot repeat itself.
    function createRandom(seed) {
        return function () {
            seed = (seed + 0x6d2b79f5) | 0;
            var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function pickOne(list, random) {
        return list[Math.floor(random() * list.length)];
    }

    // Smooth random values: noise(x, y) is 0 to 1 and changes gradually, which gives natural shapes.
    function createNoise(random) {
        var SIZE = 64;
        var grid = [];
        for (var i = 0; i < SIZE * SIZE; i++) grid.push(random());

        // The grid repeats in every direction, also for negative positions.
        function wrap(n) {
            return ((n % SIZE) + SIZE) % SIZE;
        }
        function gridValue(column, row) {
            return grid[wrap(column) + wrap(row) * SIZE];
        }
        function ease(t) {
            return t * t * (3 - 2 * t);
        }
        function blend(from, to, amount) {
            return from * (1 - amount) + to * amount;
        }

        return function (x, y) {
            var column = Math.floor(x),
                row = Math.floor(y),
                acrossCell = ease(x - column),
                downCell = ease(y - row);
            var top = blend(gridValue(column, row), gridValue(column + 1, row), acrossCell),
                bottom = blend(gridValue(column, row + 1), gridValue(column + 1, row + 1), acrossCell);
            return blend(top, bottom, downCell);
        };
    }

    /* ---------- Drawing helpers ---------- */

    // stops: a list of [position from 0 to 1, colour]
    function verticalGradient(ctx, top, bottom, stops) {
        var gradient = ctx.createLinearGradient(0, top, 0, bottom);
        stops.forEach(function (stop) {
            gradient.addColorStop(stop[0], stop[1]);
        });
        return gradient;
    }

    function paintSky(ctx, width, height, palette) {
        ctx.fillStyle = verticalGradient(ctx, 0, height, [
            [0, palette.sky[0]],
            [0.5, palette.sky[1]],
            [1, palette.sky[2]],
        ]);
        ctx.fillRect(0, 0, width, height);
    }

    function paintGlow(ctx, x, y, radius, color, strength) {
        var gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, withAlpha(color, strength));
        gradient.addColorStop(0.4, withAlpha(color, strength * 0.35));
        gradient.addColorStop(1, withAlpha(color, 0));
        ctx.fillStyle = gradient;
        ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
    }

    function paintCircle(ctx, x, y, radius, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, FULL_CIRCLE);
        ctx.fill();
    }

    // Outlines everything between a ridge and the line y = bottom. ridgeY(x) is the height of the ridge at x.
    function traceRidge(ctx, width, bottom, ridgeY) {
        ctx.beginPath();
        ctx.moveTo(0, bottom);
        for (var x = 0; x <= width; x += RIDGE_STEP) ctx.lineTo(x, ridgeY(x));
        ctx.lineTo(width, bottom);
    }

    // Short horizontal streaks on water or a wet road, thicker towards the viewer.
    // chooseColor() returns the colour of the next streak.
    function paintRipples(ctx, width, height, horizon, options, random, chooseColor) {
        for (var i = 0; i < options.count; i++) {
            var y = horizon + Math.pow(random(), options.crowding) * (height - horizon);
            ctx.fillStyle = chooseColor();
            ctx.fillRect(
                random() * width,
                y,
                width * (0.02 + random() * options.length),
                1 + ((y - horizon) / height) * options.thickness,
            );
        }
    }

    function isLight(palette) {
        var rgb = Colors.toRGB(palette.tile);
        return rgb[0] + rgb[1] + rgb[2] > 420;
    }

    /* ---------- Soft gradient ---------- */

    function paintSoft(ctx, width, height, palette, random) {
        paintSky(ctx, width, height, palette);
        [palette.accent4, palette.accent2, palette.accent1, palette.accent3, palette.accent4].forEach(
            function (color, i) {
                var x = width * (0.1 + 0.2 * i + random() * 0.1),
                    y = height * (0.15 + random() * 0.75),
                    radius = width * (0.28 + random() * 0.2);
                paintGlow(ctx, x, y, radius, color, 0.3);
            },
        );
    }

    /* ---------- Rainy street ---------- */

    function paintStreet(ctx, width, height, palette, random) {
        var horizon = height * 0.6,
            accents = [palette.accent1, palette.accent2, palette.accent3, palette.accent4],
            shadow = isLight(palette) ? mix(palette.sky[0], palette.text, 0.35) : mix(palette.sky[0], "#000000", 0.35);
        // Every sign and lamp adds { x, color, length, width } here, to be mirrored on the road.
        var reflections = [];

        paintSky(ctx, width, horizon * 1.15, palette);
        paintGlow(ctx, width * 0.55, horizon, width * 0.45, palette.sky[2], 0.8);
        for (var row = 0; row < 3; row++) paintBuildingRow(row);
        paintStreetLamps();
        paintRoad();

        // Row 0 is the farthest and palest, row 2 the nearest.
        function paintBuildingRow(row) {
            var wallColor = mix(palette.sky[1], shadow, 0.3 + 0.33 * row),
                x = -20;
            while (x < width) {
                // 0 in the middle of the street, about 1 at the sides, where the buildings are taller
                var distanceFromMiddle = Math.abs(x / width - 0.54) * 2,
                    buildingWidth = width * (0.035 + random() * 0.06),
                    buildingHeight =
                        height *
                        (0.1 +
                            0.1 * row * distanceFromMiddle +
                            random() * 0.16 +
                            distanceFromMiddle * 0.3 * (row ? 1 : 0.5));

                // The nearest row leaves the middle open, so that the street can be seen.
                if (row == 2 && distanceFromMiddle < 0.35) {
                    x += buildingWidth;
                    continue;
                }

                ctx.fillStyle = wallColor;
                ctx.fillRect(x, horizon - buildingHeight, buildingWidth + 2, buildingHeight + 4);
                paintWindows(row, x, buildingWidth, buildingHeight);
                if (row > 0 && random() < 0.55) paintNeonSign(x + buildingWidth * 0.5);

                x += buildingWidth + random() * width * 0.012;
            }
        }

        function paintWindows(row, buildingX, buildingWidth, buildingHeight) {
            var chanceOfLight = 0.15 + 0.05 * row;
            for (var x = buildingX + 7; x < buildingX + buildingWidth - 9; x += width * 0.0085) {
                for (var y = horizon - buildingHeight + 10; y < horizon - 12; y += height * 0.021) {
                    if (random() >= chanceOfLight) continue;
                    var color = random() < 0.65 ? palette.accent3 : pickOne(accents, random);
                    ctx.fillStyle = withAlpha(color, 0.25 + random() * 0.55);
                    ctx.fillRect(x, y, width * 0.0038, height * 0.01);
                }
            }
        }

        function paintNeonSign(x) {
            var color = pickOne(accents, random),
                y = horizon - height * (0.06 + random() * 0.2),
                signHeight = height * (0.05 + random() * 0.09);
            ctx.fillStyle = withAlpha(color, 0.9);
            ctx.fillRect(x, y, width * 0.007, signHeight);
            paintGlow(ctx, x, y + signHeight / 2, height * 0.17, color, 0.4);
            reflections.push({
                x: x,
                color: color,
                length: height * (0.2 + random() * 0.2),
                width: width * (0.012 + random() * 0.015),
            });
        }

        function paintStreetLamps() {
            for (var i = 0; i < 9; i++) {
                var x = width * (0.06 + 0.11 * i + random() * 0.03),
                    y = horizon - height * 0.05,
                    color = i % 3 == 0 ? palette.accent2 : palette.accent3;
                paintGlow(ctx, x, y, height * 0.12, color, 0.55);
                paintCircle(ctx, x, y, height * 0.005, withAlpha(mix(color, "#ffffff", 0.5), 0.95));
                reflections.push({
                    x: x,
                    color: color,
                    length: height * (0.22 + random() * 0.16),
                    width: width * 0.012,
                });
            }
        }

        function paintRoad() {
            ctx.fillStyle = verticalGradient(ctx, horizon, height, [
                [0, mix(palette.sky[2], shadow, 0.4)],
                [0.35, mix(palette.sky[1], shadow, 0.55)],
                [1, shadow],
            ]);
            ctx.fillRect(0, horizon, width, height - horizon);

            reflections.forEach(paintReflection);

            var ripples = { count: 240, crowding: 1.3, length: 0.09, thickness: 6 };
            paintRipples(ctx, width, height, horizon, ripples, random, function () {
                return withAlpha(random() < 0.5 ? palette.sky[2] : shadow, 0.1 + random() * 0.14);
            });
        }

        // A stack of strips that get wider, fainter and more broken up as they come closer.
        function paintReflection(light) {
            var STRIPS = 42;
            for (var i = 0; i < STRIPS; i++) {
                var progress = i / STRIPS, // 0 at the horizon, 1 at the end of the reflection
                    y = horizon + progress * light.length * 1.15,
                    stripWidth = light.width * (0.7 + progress * 1.6) * (0.4 + random()),
                    sideways = (random() - 0.5) * light.width * (0.6 + progress * 2);
                ctx.fillStyle = withAlpha(light.color, (1 - progress) * 0.42);
                ctx.fillRect(light.x - stripWidth / 2 + sideways, y, stripWidth, height * 0.007);
            }
        }
    }

    /* ---------- Misty hills ---------- */

    function paintHills(ctx, width, height, palette, random) {
        var LAYERS = 6;
        var noise = createNoise(random),
            light = isLight(palette),
            sunColor = light ? "#fffaf0" : mix(palette.sky[2], "#ffffff", 0.55),
            sunX = width * 0.68,
            sunY = height * 0.27;

        paintSky(ctx, width, height, palette);
        paintGlow(ctx, sunX, sunY, height * 0.6, sunColor, 0.6);
        paintCircle(ctx, sunX, sunY, height * 0.07, withAlpha(sunColor, 0.95));
        for (var layer = 0; layer < LAYERS; layer++) paintHillLayer(layer);

        function paintHillLayer(layer) {
            var nearness = layer / (LAYERS - 1), // 0 for the farthest hills, 1 for the nearest
                base = height * (0.46 + 0.09 * layer),
                hillHeight = height * (0.17 - 0.012 * layer);

            var hazeColor = mix(palette.sky[2], palette.sky[1], 0.35 + nearness * 0.4),
                groundColor = light ? palette.accent1 : palette.tile;

            traceRidge(ctx, width, height, function (x) {
                var position = (x / width) * (2.4 + layer * 0.9) + layer * 11,
                    bigShapes = noise(position, layer) * 0.75,
                    smallShapes = noise(position * 3, layer + 9) * 0.2,
                    trees = noise(position * 14, layer + 20) * 0.04 * (1 + layer * 0.6);
                return base - (bigShapes + smallShapes + trees) * hillHeight;
            });
            ctx.fillStyle = mix(hazeColor, groundColor, nearness * (light ? 0.5 : 0.92));
            ctx.fill();

            // Mist at the foot of the hills
            var mistTop = base - hillHeight * 0.2;
            ctx.fillStyle = verticalGradient(ctx, mistTop, base + height * 0.13, [
                [0, withAlpha(palette.sky[2], 0)],
                [1, withAlpha(palette.sky[2], 0.42 * (1 - nearness))],
            ]);
            ctx.fillRect(0, mistTop, width, height);
        }
    }

    /* ---------- Dunes ---------- */

    function paintDunes(ctx, width, height, palette, random) {
        var LAYERS = 5;
        var noise = createNoise(random),
            sunX = width * 0.5,
            sunY = height * 0.5;

        paintSky(ctx, width, height * 0.72, palette);
        paintGlow(ctx, sunX, sunY, height * 0.75, palette.sky[2], 0.8);
        paintCircle(ctx, sunX, sunY, height * 0.13, mix(palette.sky[2], "#ffffff", 0.45));
        for (var layer = 0; layer < LAYERS; layer++) paintDuneLayer(layer);

        function paintDuneLayer(layer) {
            var nearness = layer / (LAYERS - 1), // 0 for the farthest dunes, 1 for the nearest
                base = height * (0.6 + 0.09 * layer),
                duneHeight = height * (0.1 + 0.03 * layer),
                wavesAcross = 1.3 + layer * 0.25,
                sandColor = mix(palette.sky[2], palette.accent2, 0.35 + nearness * 0.2),
                litColor = mix(sandColor, palette.tile, nearness * 0.68),
                shadeColor = mix(litColor, palette.tile, 0.55);

            function ridgeY(x) {
                var position = (x / width) * wavesAcross,
                    wave = Math.sin(position * 3.1 + layer * 2.1) * 0.55,
                    variation = noise(position * 1.4 + layer * 7, layer) * 0.7;
                return base - duneHeight * (wave + variation);
            }

            traceRidge(ctx, width, height, ridgeY);
            ctx.fillStyle = verticalGradient(ctx, base - duneHeight, base + height * 0.25, [
                [0, litColor],
                [1, mix(litColor, palette.tile, 0.4)],
            ]);
            ctx.fill();

            // Shadow under the ridge, only where the dune slopes down to the right
            var x;
            ctx.beginPath();
            ctx.moveTo(0, ridgeY(0));
            for (x = RIDGE_STEP; x <= width; x += RIDGE_STEP) ctx.lineTo(x, ridgeY(x));
            for (x = width; x >= 0; x -= RIDGE_STEP) {
                var slope = Math.max(0, ridgeY(x + 40) - ridgeY(x - 40));
                ctx.lineTo(x, ridgeY(x) + slope * (1.3 + layer * 0.3) + 1);
            }
            ctx.fillStyle = withAlpha(shadeColor, 0.8);
            ctx.fill();
        }
    }

    /* ---------- Aurora lake ---------- */

    function paintAurora(ctx, width, height, palette, random) {
        var noise = createNoise(random),
            shore = height * 0.64;

        paintSky(ctx, width, height, palette);
        paintStars();

        ctx.globalCompositeOperation = "lighter";
        paintCurtain(0, { color: palette.accent1, bottom: 0.42, height: 0.36 });
        paintCurtain(1, { color: palette.accent4, bottom: 0.32, height: 0.27 });
        paintCurtain(2, { color: palette.accent2, bottom: 0.24, height: 0.2 });
        ctx.globalCompositeOperation = "source-over";

        paintMountains(0);
        paintMountains(1);
        paintLake();

        function paintStars() {
            for (var i = 0; i < 420; i++) {
                ctx.fillStyle = "rgba(255,255,255," + (0.2 + random() * 0.7) + ")";
                var size = random() < 0.06 ? 2.4 : 1.2;
                ctx.fillRect(random() * width, random() * shore, size, size);
            }
        }

        // One band of light, made of 2 pixel wide columns that fade out at the top.
        function paintCurtain(index, band) {
            var COLUMN = 2;
            for (var x = 0; x < width; x += COLUMN) {
                var across = x / width,
                    sway =
                        0.13 * Math.sin(across * 5 + index * 2) + 0.09 * (noise(across * 4 + index * 9, index) - 0.5),
                    bottom = height * (band.bottom + sway),
                    columnHeight = height * band.height * (0.55 + noise(across * 24 + index * 5, index + 3) * 0.8),
                    brightness = 0.36 * (0.25 + noise(across * 9, index + 7)) * (0.5 + 0.5 * noise(across * 70, index)),
                    fadeBelow = height * 0.03;
                ctx.fillStyle = verticalGradient(ctx, bottom - columnHeight, bottom + fadeBelow, [
                    [0, withAlpha(band.color, 0)],
                    [0.8, withAlpha(band.color, brightness)],
                    [1, withAlpha(band.color, 0)],
                ]);
                ctx.fillRect(x, bottom - columnHeight, COLUMN, columnHeight + fadeBelow);
            }
        }

        // Layer 0 is behind, layer 1 in front.
        function paintMountains(layer) {
            traceRidge(ctx, width, shore, function (x) {
                var position = (x / width) * (5 + layer * 3) + layer * 13,
                    bigShapes = noise(position, layer) * 0.7,
                    smallShapes = noise(position * 3.3, layer + 4) * 0.25,
                    rocks = noise(position * 11, layer + 8) * 0.07;
                return shore - height * (0.19 - 0.09 * layer) * (bigShapes + smallShapes + rocks);
            });
            ctx.fillStyle = mix(palette.sky[1], palette.sky[0], 0.45 + layer * 0.45);
            ctx.fill();
        }

        function paintLake() {
            // Copy what is above the shore, upside down, to below it.
            var lakeHeight = height - shore,
                copiedFrom = shore - lakeHeight;
            ctx.save();
            ctx.translate(0, 2 * shore);
            ctx.scale(1, -1);
            ctx.drawImage(ctx.canvas, 0, copiedFrom, width, lakeHeight, 0, copiedFrom, width, lakeHeight);
            ctx.restore();

            // Darken it towards the viewer.
            ctx.fillStyle = verticalGradient(ctx, shore, height, [
                [0, withAlpha(palette.sky[0], 0.25)],
                [1, withAlpha(palette.sky[0], 0.8)],
            ]);
            ctx.fillRect(0, shore, width, height);

            var ripples = { count: 260, crowding: 1.5, length: 0.1, thickness: 5 };
            paintRipples(ctx, width, height, shore, ripples, random, function () {
                return withAlpha(random() < 0.5 ? palette.accent1 : palette.sky[0], 0.05 + random() * 0.09);
            });
        }
    }

    /* ---------- Underwater ---------- */

    function paintOcean(ctx, width, height, palette, random) {
        var noise = createNoise(random);

        paintSky(ctx, width, height, palette);

        ctx.globalCompositeOperation = "lighter";
        paintGlow(ctx, width * 0.55, -height * 0.05, height * 0.9, palette.accent1, 0.45);
        ctx.filter = "blur(" + Math.round(width / 160) + "px)";
        for (var i = 0; i < 16; i++) paintSunbeam();
        ctx.filter = "none";
        ctx.globalCompositeOperation = "source-over";

        for (var layer = 0; layer < 3; layer++) paintSeabed(layer);

        // A beam starts narrow at the surface and spreads out as it goes down.
        function paintSunbeam() {
            var x = width * (0.2 + 0.7 * random()),
                slant = (x - width * 0.55) * 0.9 + (random() - 0.5) * width * 0.1,
                beamWidth = width * (0.008 + random() * 0.035),
                bottom = height * 0.9;
            ctx.fillStyle = verticalGradient(ctx, 0, bottom, [
                [0, withAlpha(palette.accent4, 0.2)],
                [1, withAlpha(palette.accent4, 0)],
            ]);
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + beamWidth, 0);
            ctx.lineTo(x + slant + beamWidth * 4, bottom);
            ctx.lineTo(x + slant, bottom);
            ctx.fill();
        }

        // Layer 0 is the farthest, layer 2 the nearest and darkest.
        function paintSeabed(layer) {
            var base = height * (0.8 + 0.075 * layer),
                color = mix(palette.sky[1], mix(palette.sky[2], "#000000", 0.35), 0.4 + 0.3 * layer);

            traceRidge(ctx, width, height, function (x) {
                var distanceFromMiddle = Math.abs(x / width - 0.5) * 2, // the rocks are higher at the sides
                    rockHeight = height * (0.05 + 0.2 * distanceFromMiddle * distanceFromMiddle),
                    bigShapes = noise((x / width) * 6 + layer * 9, layer) * 0.9,
                    smallShapes = noise((x / width) * 25, layer) * 0.15;
                return base - rockHeight * (bigShapes + smallShapes);
            });
            ctx.fillStyle = color;
            ctx.fill();

            ctx.strokeStyle = color;
            ctx.lineCap = "round";
            for (var i = 0; i < 16; i++) {
                var onRightSide = i % 2 == 0,
                    x = width * (onRightSide ? 0.7 + random() * 0.3 : random() * 0.3),
                    plantHeight = height * (0.12 + random() * 0.24) * (1.1 - layer * 0.2);
                paintSeaweed(x, base, plantHeight);
            }
        }

        // Three S-shaped leaves, each a little taller than the one before.
        function paintSeaweed(x, base, plantHeight) {
            ctx.lineWidth = height * 0.006;
            for (var leaf = 0; leaf < 3; leaf++) {
                var root = { x: x + leaf * 9, y: base + 10 },
                    bendLeft = { x: x + leaf * 14 - 22, y: base - plantHeight * 0.4 },
                    bendRight = { x: x + leaf * 18 + 26, y: base - plantHeight * 0.6 },
                    tip = { x: x + leaf * 20 - 6, y: base - plantHeight * (0.7 + 0.15 * leaf) };
                ctx.beginPath();
                ctx.moveTo(root.x, root.y);
                ctx.bezierCurveTo(bendLeft.x, bendLeft.y, bendRight.x, bendRight.y, tip.x, tip.y);
                ctx.stroke();
            }
        }
    }

    /* ---------- Contour map ---------- */

    function paintContour(ctx, width, height, palette, random) {
        var LEVELS = 20;
        var noise = createNoise(random),
            cellSize = Math.max(6, width / 320),
            columns = Math.ceil(width / cellSize) + 1,
            rows = Math.ceil(height / cellSize) + 1,
            ground = createGround();

        paintSky(ctx, width, height, palette);
        for (var i = 0; i < LEVELS; i++) {
            var isMainLine = i % 5 == 0; // every fifth line is thicker, as on a real map
            ctx.beginPath();
            traceContour(0.12 + i * 0.04);
            ctx.strokeStyle = withAlpha(palette.accent1, isMainLine ? 0.5 : 0.2);
            ctx.lineWidth = isMainLine ? 1.8 : 1.1;
            ctx.stroke();
        }
        paintGlow(ctx, width * 0.5, height * 0.5, width * 0.6, palette.accent1, 0.08);

        // The height of the land at every grid point: ground[row][column]
        function createGround() {
            var result = [];
            for (var row = 0; row < rows; row++) {
                result[row] = [];
                for (var column = 0; column < columns; column++) {
                    var x = ((column * cellSize) / width) * 5.2,
                        y = ((row * cellSize) / width) * 5.2;
                    result[row][column] = noise(x, y) * 0.72 + noise(x * 2.3 + 9, y * 2.3) * 0.28;
                }
            }
            return result;
        }

        /* Traces the line where the land is exactly this high (the "marching squares" method):
           in every grid cell, find the edges the line crosses and connect those points. */
        function traceContour(level) {
            for (var row = 0; row < rows - 1; row++) {
                for (var column = 0; column < columns - 1; column++) {
                    var topLeft = ground[row][column],
                        topRight = ground[row][column + 1],
                        bottomLeft = ground[row + 1][column],
                        bottomRight = ground[row + 1][column + 1],
                        points = [];

                    if (crosses(topLeft, topRight, level))
                        points.push([column + crossingPoint(topLeft, topRight, level), row]);
                    if (crosses(topRight, bottomRight, level))
                        points.push([column + 1, row + crossingPoint(topRight, bottomRight, level)]);
                    if (crosses(bottomLeft, bottomRight, level))
                        points.push([column + crossingPoint(bottomLeft, bottomRight, level), row + 1]);
                    if (crosses(topLeft, bottomLeft, level))
                        points.push([column, row + crossingPoint(topLeft, bottomLeft, level)]);

                    // There are 0, 2 or 4 points; each pair is one piece of line.
                    for (var i = 0; i < points.length; i += 2) {
                        ctx.moveTo(points[i][0] * cellSize, points[i][1] * cellSize);
                        ctx.lineTo(points[i + 1][0] * cellSize, points[i + 1][1] * cellSize);
                    }
                }
            }
        }

        // Is one corner below the level and the other above it?
        function crosses(from, to, level) {
            return from < level != to < level;
        }

        // Where between two corners the level is reached, from 0 to 1
        function crossingPoint(from, to, level) {
            return (level - from) / (to - from);
        }
    }

    /* ---------- Finishing touches ---------- */

    // The "painted look": covers the picture with brush strokes in its own colours, from large to small.
    function paintBrushStrokes(canvas, ctx, width, height, random) {
        var PASSES = [
            { count: 2600, length: 0.05, thickness: 0.011, colorVariation: 20 },
            { count: 7500, length: 0.026, thickness: 0.0055, colorVariation: 20 },
            { count: 9000, length: 0.011, thickness: 0.0026, colorVariation: 30 },
        ];

        // A small copy of the picture is enough to look up colours, and is faster.
        var small = document.createElement("canvas");
        small.width = 320;
        small.height = Math.round((small.width * height) / width);
        var smallCtx = small.getContext("2d");
        smallCtx.drawImage(canvas, 0, 0, small.width, small.height);
        var pixels = smallCtx.getImageData(0, 0, small.width, small.height).data;

        // The picture's colour at a place (0 to 1 each way), made a bit lighter or darker
        function colorAt(across, down, change, alpha) {
            var column = Math.floor(across * small.width),
                row = Math.floor(down * small.height),
                index = (row * small.width + column) * 4, // four numbers per pixel: red, green, blue, alpha
                red = Math.trunc(pixels[index] + change),
                green = Math.trunc(pixels[index + 1] + change),
                blue = Math.trunc(pixels[index + 2] + change);
            return "rgba(" + [red, green, blue, alpha].join(",") + ")";
        }

        ctx.lineCap = "round";
        PASSES.forEach(function (pass) {
            for (var i = 0; i < pass.count; i++) {
                var across = random(),
                    down = random(),
                    colorChange = (random() - 0.5) * pass.colorVariation,
                    // Strokes are level in the lower part of the picture and slanted above it.
                    angle = (down > 0.6 ? 0 : -0.5) + (random() - 0.5) * 0.7,
                    length = width * pass.length * (0.5 + random());
                ctx.strokeStyle = colorAt(across, down, colorChange, 0.35 + random() * 0.4);
                ctx.lineWidth = width * pass.thickness * (0.5 + random() * 0.8);

                var x = across * width,
                    y = down * height,
                    halfX = (Math.cos(angle) * length) / 2,
                    halfY = (Math.sin(angle) * length) / 2,
                    bend = (random() - 0.5) * length * 0.2;
                ctx.beginPath();
                ctx.moveTo(x - halfX, y - halfY);
                ctx.quadraticCurveTo(x, y + bend, x + halfX, y + halfY);
                ctx.stroke();
            }
        });
    }

    // Fine light and dark specks, like film grain. They also hide the steps in smooth gradients.
    function paintGrain(ctx, width, height, random) {
        var count = (width * height) / 220;
        for (var i = 0; i < count; i++) {
            ctx.fillStyle = random() < 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.045)";
            ctx.fillRect(random() * width, random() * height, 1.6, 1.6);
        }
    }

    var PAINT = {
        street: paintStreet,
        hills: paintHills,
        dunes: paintDunes,
        aurora: paintAurora,
        ocean: paintOcean,
        contour: paintContour,
        soft: paintSoft,
    };

    function draw(canvas, name, palette, brushed, seed, width, height) {
        canvas.width = width;
        canvas.height = height;
        var ctx = canvas.getContext("2d"),
            random = createRandom(seed * 7919 + 17),
            paint = PAINT[name] || paintSoft;
        paint(ctx, width, height, palette, random);
        if (brushed) paintBrushStrokes(canvas, ctx, width, height, random);
        if (name != "contour") paintGrain(ctx, width, height, random);
    }

    return { draw: draw };
})();
