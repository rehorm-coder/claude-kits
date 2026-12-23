# Build 3D: one file that teaches Claude to build 3D

Add this file to Claude once. After that you only say **"make me a 3D pirate ship"** and Claude follows our whole recipe by itself: it plans the shot, builds in layers, sets light and camera, photographs the result, looks at the pictures and fixes what looks fake.

### 👉 [Download build-3d.zip](https://github.com/rehorm-coder/claude-kits/raw/main/3d/build-3d.zip)

Do not unzip it for the Claude app.

## Add it to Claude

**Claude app or claude.ai**

1. In the sidebar open **Plugins** (or go to claude.ai/plugins).
2. Click **Add**, then **Upload plugin**, and choose `build-3d.zip`.
3. If you still see **Customize** instead: Customize > Skills > **+** > Create skill > Upload a skill.

"Code execution and file creation" has to be on in Settings > Capabilities.

**Claude Code** (best results, because here Claude can photograph its own work)

Signed in with the same account, it picks the skill up from the app by itself in recent versions. Or unzip the file and put the `build-3d` folder into `.claude/skills` in your home folder, then start Claude Code again.

## Use it

Open an empty folder in Claude Code and just say what you want:

- "make me a 3D pirate ship"
- "build a 3D pair of headphones for my product page"
- "3D treehouse at night, it is raining"

You get one `index.html`. Open it and spin it with your mouse. Then keep talking: "make it sunset", "closer", "add smoke".

We tested it in empty folders with one short sentence each (a pirate ship and a pair of headphones). It uses more of your Claude limit than a quick prompt, because Claude checks its own work several times. Your result will look different every time.

---

# The six builds from the video

Six prompts from the video, the results Claude made from them, and one template for your own object. Every result is a single `index.html` that you open in your browser and spin with your mouse.

| Build | Prompt | Messages to Claude |
|---|---|---|
| [Black hole](black-hole) | [prompt](black-hole/prompt.txt) | 1 |
| [Sports car](car) | [prompt](car/prompt.txt) | 1 |
| [Lava planet](planet) | [prompt](planet/prompt.txt) | 1 |
| [Snowy cabin](cabin) | [prompt](cabin/prompt.txt) | 1 |
| [Watch movement](watch) | [prompt](watch/prompt.txt) | 2, [the second one](watch/follow-up.txt) fixed the look |
| [Night city](city) | [prompt](city/prompt.txt) | 3, [the other two](city/follow-up.txt) |
| Your own object | [TEMPLATE.txt](TEMPLATE.txt) | |

## How to use it

1. Open Claude Code in an empty folder.
2. Paste one whole prompt and press Enter. We used Claude Opus 5.6, and each build took about 5 to 15 minutes.
3. Open `index.html` in Chrome or Edge and drag with your mouse.

Your result will look different every time. To see ours, download this folder (green **Code** button, then **Download ZIP**) and open the `index.html` files. Most of them load three.js from the internet. They look best on a computer with a graphics card.

## The five steps

1. **Name the look.** Say what it should look like and what it should not: "a real photo, not a video game".
2. **Build in layers.** Big shapes, then small shapes, then tiny details.
3. **Place the light.** How many lights, from where, what color.
4. **Direct the camera.** How big, what angle, how fast it turns.
5. **Send a screenshot back.** Save it into the folder, tell Claude "look at screenshot.png" and name what looks fake.

## If something breaks

- **Black or white screen:** press F12, copy the red error to Claude and write "fix this". No error? Send a screenshot.
- **Too slow:** write "make it twice as fast, keep the look".
- **Ugly part:** name one thing, not five.

Our first planet stayed black and our first cabin had missing walls. That is why the prompts also say "it must show up quickly" and "do not change the built-in shaders". Keep those lines.

Not affiliated with Anthropic, Blender or three.js.
