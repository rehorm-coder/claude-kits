---
name: sky-studio
description: Makes bright, premium 3D product ads and motion graphics as a finished video, from one sentence, using only code. Floating laptops and phones in a blue sky with soft clouds, messages flying out of the screen, music players, charts, buttons, and a camera that flies through the screen and out the other side. Use whenever someone wants an ad, promo, launch video, app or website trailer, product animation, 3D motion graphics or a reel for their app, shop, song, business or idea, even if they only say "make me an ad for my coffee shop".
license: MIT
---

# Sky Studio

The person says one sentence. You hand over a finished vertical video with music. Do not ask questions before you start: choose, build, and mention your choices at the end. Ask only when you cannot tell what the ad is about.

Needs: Node 22 or newer, ffmpeg, Chrome or Edge, internet (three.js and the fonts load from it). If something is missing, `render.mjs` says what to install.

## 1. Set up

Copy `kit/` and `film.js` from this skill into a new folder for the project. `film.js` is a working 12 second example: read it whole, it shows every technique. Never edit `kit/` unless something is truly missing there.

## 2. Plan the film first

Write a short table: time, words on screen, what happens, where the camera goes. Rules that make it look expensive:

- 12 to 25 seconds, 6 to 10 places, each 1.2 to 3 seconds. One idea and one big thing per place.
- First 1.5 seconds: the most surprising picture, not a logo.
- Something physical always happens on the word: the lid opens, messages fly out, bars grow, a box unfolds. Show the person's real subject. A coffee shop gets a cup, a menu on a phone, an order that pops out. Build those objects from simple three.js shapes with rounded edges and glossy material.
- Very few words: 1 to 5 per place, sentence case, one word in `*blue*` or `_italic_`.
- Alternate the worlds: `day` (blue sky), `room` (soft bright studio, choose `tint`), `gold` and `dawn` (sunset skies), `night`. Never the same one twice in a row.
- At least once, fly through a screen (see `dive` and `inside` in the example). It is the moment people replay.
- End with a clear next step.
- Only facts the person gave you. No invented prices, reviews, numbers or awards. No real brand logos, no copied designs.

## 3. Write film.js

`film({ W, H, wide, portalRT })` returns:

- `dur`, `cuts: [[time, place, transition]]`, transitions `drop` (a circle opens), `left`, `up`. No transition only for the flight through a screen.
- `titles: [{ at, end, lines: [[text, size]], light, y }]`. `light: true` on skies and night, dark letters in `room`. `y` is the top edge, 0.08 to 0.14. Words come in one by one. With a voice, pass `times: [second of each word]`.
- `places: { name: { world, tint, build({ add, clouds }) } }`. `build` returns `{ keys, update(t, first), inner }`. All times are seconds of the whole film. Repaint canvas pictures only when `first` is true.
- Camera keys: `[time, [position], [target], roll, fov]`. Start 0.3 s before the cut and end 0.3 s after it, so the camera is already moving. It never stops. Change side, height and distance in every place.

Sizes: the laptop is 14 wide and looks right from a distance of 25 to 30, a phone is 7.4 x 15.4 and needs 27 to 32. On a vertical picture the visible width is about half the distance. To leave room for the title, put the camera target 2 to 5 units above the object.

Good to know: pictures with a white interface need brightness 1.7 (`card` and `phone` do it already). Clouds must stay away from the camera: sea at `y: -34`, single clouds farther than 54. `from './kit/sky.js'` you get `laptop, phone, folder, card, pic, portal, screenGeo, glyphs, stars, shadow` and the easing helpers.

## 4. Look, then fix

```
node <skill>/scripts/render.mjs <project> sheet.png --sheet
node <skill>/scripts/render.mjs <project> look.png --at 1.2,3.4,5.6
```

Open the picture and check like a strict art director: is any title covering the object or running out of the picture, is anything cut off by accident, is a place empty, are two neighbours too alike, is white text on white? Fix and look again. Two or three rounds are normal. Never deliver without looking.

## 5. Deliver

```
node <skill>/scripts/render.mjs <project> ad.mp4
```

Adds original music made by code. `--audio voice.mp3` uses the person's own sound instead, `--wide` makes 1920 x 1080. Tell the person where the file is, what you chose, and one thing they could change. Never post it anywhere yourself.
