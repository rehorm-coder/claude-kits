# Make a motion graphics video with Claude

One prompt. You change the question in the first line, Claude writes the story, draws every shape and animates it.

## How to use it

1. Copy the prompt below (button in the top right corner of the box).
2. Change the question after `MY TOPIC:`.
3. Paste it into Claude or Claude Code and send it. Use the strongest model you have. Ours took about 7 to 8 minutes per video.
4. Open the `video.html` you get in Chrome or Edge.
5. Click **Save video** and keep the tab open until it finishes. You get an mp4 (webm in older browsers).

```text
MY TOPIC: Why do hotels put a chocolate on your pillow?

Make me a finished, vertical motion graphics video about MY TOPIC. Work like a senior motion designer. Do not ask me questions, just build it.

WHAT YOU DELIVER
One file called video.html. Plain JavaScript and one 1080 x 1920 canvas, no libraries, no internet, no image files. It plays by itself, loops, and scales to fit the window.
It must start within 1 second.

STEP 1: THE STORY
Find the one surprising answer behind the topic. If it is a legend or not proven, say so on screen ("the story goes..."). Never invent numbers, names or quotes. If you can search the web, check the facts first.
Split it into 9 to 11 beats, 1.6 to 2.6 seconds each, 18 to 24 seconds in total:
hook question, 5 to 7 beats of story, the answer, a last line people will repeat.
Every beat gets at most 5 words on screen and ONE big picture that shows exactly what the words say. If I mute it and cover the text, I should still understand the story.

STEP 2: THE MOTION (this is what makes it look expensive)
- Nothing cuts. Every picture turns into the next one: a moon becomes a coin, the coin becomes a button, the button becomes a door. Write the chain of transformations down before you code.
- Build a morph engine: every main shape is a closed outline resampled to 180 points, lined up by start angle, blended from one shape to the next with an ease in-out curve and a small overshoot.
- During every morph 200 or more particles leave the old shape and land on the new one.
- The camera never stands still: slow push in during a beat, fast fly-through on the morph.
- Use three depth layers with parallax: background, hero, foreground pieces that pass close to the camera.
- Nothing appears in one frame and nothing moves at constant speed. Stagger everything by 40 to 80 ms.
- Text: huge, bold, max 2 lines, words come in one by one with a mask or a pop, and leave before the next text arrives. One key word per beat is coloured.

STEP 3: THE LOOK
- Pure black background. Neon colours: hot orange #FF5A0A leads, with magenta #FF1E78, violet #7A3CFF, cyan #12D8FF and yellow #FFC22E. Change the leading colour on every beat.
- The hero shape is always big: 60 to 80 percent of the width, with a bright outline 8 px or thicker, a gradient fill, inner details so it is recognisable at a glance, and a soft glow (draw it wide and faint, then thin and bright, with globalCompositeOperation "lighter"). Avoid shadowBlur, it is slow.
- Keep all text between y 200 and y 1500 and at least 80 px from the sides. Measure text and shrink it until it fits. Text never covers the hero shape.

STEP 4: BUILD IT SO IT CAN BE EXPORTED
- Everything is drawn by one function render(t), t in seconds, with no state kept between frames and a seeded random. Expose window.renderAt = render and window.DURATION.
- Add a small button under the video, "Save video". It restarts the film, records the canvas with canvas.captureStream(60) and MediaRecorder at 20 Mbit/s for exactly one play, and downloads it (mp4 when the browser supports it, otherwise webm).

STEP 5: CHECK YOURSELF BEFORE YOU ANSWER
Go through every beat in your head at its start, middle and end: is the hero recognisable, is any text cut off or overlapping, does anything pop in, are two beats in a row too similar? Fix it. If you can run a browser, take screenshots of every beat and look at them.

Then give me the file and, in three lines, tell me how to save the video.
```

## Good to know

- The video has no voice and no music. Add those in your editor or straight in Instagram.
- Check the facts before you post. Claude can be wrong.
- Not happy with a scene? Tell Claude what you see: "In scene 4 the text covers the picture. Fix only that."
- `example-keyboard.html` is a real result from this prompt, first try, nothing edited. Download it and open it in your browser.

Not affiliated with Anthropic.
