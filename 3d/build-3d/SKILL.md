---
name: build-3d
description: Builds impressive, realistic 3D objects and scenes in code as one HTML file that opens in the browser and spins with the mouse. No Blender, no model files. Use whenever someone asks to make, build or model something in 3D, such as a car, planet, house, city, ship, robot, watch, product, room, animal or space scene, or wants a 3D animation or a 3D object for a website or a video, even if they only say "make me a 3D ship".
license: MIT
---

# Build 3D

The person says one short sentence, for example "make me a 3D pirate ship". You do everything else: plan the shot, build it, photograph it, fix it, and hand over a finished `index.html`. Aim for the reaction "wait, that is only code?".

Do not ask questions before you start. Choose what looks best and mention the choice at the end. Ask only when the object itself is unclear.

## 1. Write yourself a real brief first

Short requests give average results, so turn the request into a full brief before any code. Decide:

- **Look:** a specific kind of photo, and what it must not look like. "A studio photo from a car launch, not a video game."
- **Shapes in three layers:** big (body, real proportions in meters), small (what you notice second), tiny (screws, seams, grain, small lights). Most weak results stop after the first layer.
- **Imperfection:** nothing perfectly straight or repeated. Vary size, angle and shade of every repeated part a little.
- **Light:** one strong warm key light from the upper left, one cool rim light from behind, soft shadows, dark surroundings. Light sells realism more than detail does.
- **Life:** at least one thing that moves by itself: smoke, waves, gears, traffic, a flickering lamp.
- **Camera:** the object fills most of the frame on a portrait phone and also fits a wide screen. Slow automatic orbit until the person drags.

Default style when the person names none: pure black background, warm orange light, one cool blue accent, a dark reflective floor for products and vehicles. Follow the person's style when they give one. Never copy a real brand's logo or badge or a protected character; make an original design.

## 2. Look at the closest finished example

`examples/` holds six finished builds of the quality to reach. Open the one or two closest to the task, search them for the technique you need and learn how it is done. Do not read all six, and do not ship a recolored copy.

| Example | Learn this from it |
|---|---|
| `car.html` | smooth bodies from cross sections, metallic paint, light strips in an environment map, mirror floor |
| `watch.html` | gears with real teeth, metals, bevels, linked motion |
| `cabin.html` | wood and stone textures drawn on a canvas, many small varied pieces merged into few meshes, night light, snow, smoke |
| `city.html` | thousands of objects with instancing, windows, traffic, glow without custom shaders |
| `planet.html` | one raw WebGL shader: noise terrain, lava, atmosphere |
| `black-hole.html` | one raw WebGL shader: ray marching, bent light, streaks of gas |

## 3. Pick the method

- **Things people build or touch** (vehicles, houses, products, characters, cities): three.js.
- **Planets, suns, fire, clouds, water, space, fractals**: one raw WebGL2 fragment shader on a full-screen quad.

three.js: `import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js'`. Keep this exact version, because others render blending and light differently.

## 4. Rules that prevent the usual failures

- One file, `index.html`. Every shape and texture is made in code. No downloads, no image files.
- Use standard materials and lights. Do not patch the library's built-in shaders with `onBeforeCompile`; that is the most common reason for missing parts.
- Something must be visible within 3 seconds. Merge or instance repeated parts. In raw shaders stay under about 40 noise calls or 120 ray steps per pixel, and do not bake large textures at start.
- Glow (bloom): add colors without adding alpha, and clamp every sample to 0..20 with `max` first and `min` second. One bad pixel in a blur turns the whole screen white.
- Filmic tone mapping, sRGB output, antialiasing. Glow only on the brightest parts.
- Fine patterns far from the camera turn into colored noise. Fade them out with distance and keep bump strength low on shiny metal.
- Cap the pixel ratio at 2 and handle window resize, drag, touch and wheel zoom.
- Support a check angle: when the address ends with `#yaw=120`, start with the camera turned to 120 degrees and the automatic orbit off.

## 5. Photograph it and fix it (never skip this)

If you can run commands, take pictures with the script in this skill. It uses the Chrome, Edge or Chromium already on the computer and installs nothing:

```
node <folder of this skill>/scripts/shot.mjs index.html
```

It saves `shot-1.png`, `shot-2.png` and `shot-3.png` (three angles, portrait) next to the page and prints errors from the page. Then:

1. Fix every printed error first.
2. **Open the pictures and really look at them.** Is anything black, white, missing, floating, poking through, blown out, too dark, cut off or too small in the frame?
3. Write down the three things that look most fake and fix them. Usual suspects: light too flat, edges too sharp, surfaces too clean, wrong proportions, empty surroundings.
4. Photograph again. Do at least two rounds and stop when nothing obvious is left, normally after two to four.

Delete the `shot-*.png` files at the end unless the person wants them.

If you cannot run a browser here, say so plainly, reread your code for the same problems, and ask the person for one screenshot so you can fix what they see. Never claim that you checked how it looks when you did not. If the page has to run as an artifact and the unpkg address is blocked, use `https://cdnjs.cloudflare.com/ajax/libs/three.js/0.170.0/three.module.min.js`.

## 6. Hand it over

Keep it to a few lines in the person's language: where the file is, how to open it (double-click, drag to spin), what you chose for them, and two concrete ideas for the next change, such as "make it sunset" or "add rain". For later changes, edit the same file, change only what was asked and photograph it again.
