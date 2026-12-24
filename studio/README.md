# Sky Studio

Say one sentence, get a 3D ad. Blue sky, soft clouds, a laptop that opens by itself, messages that fly out of the screen, and a camera that goes through it.

![Example](example.jpg)

*Made by this skill from one sentence: "Make a 3D ad for my coffee shop." It took Claude about six minutes.*

Everything in the picture is code. No Blender, no templates, no stock footage. The music is made by code too.

## Start in Claude Code

1. Download [`sky-studio.zip`](sky-studio.zip) and unpack it.
2. Put the `sky-studio` folder into `.claude/skills/` in your project (or into `.claude/skills/` in your home folder to have it everywhere).
3. Open Claude Code and say: **"Make a 3D ad for my coffee shop."**

You get a finished vertical video, 1080 x 1920, with music. Say "make it wide too" for YouTube, or "use my voice" and add your recording.

## What you need

- [Claude Code](https://claude.com/claude-code)
- Node 22 or newer
- ffmpeg (Windows: `winget install ffmpeg`, Mac: `brew install ffmpeg`)
- Chrome or Edge, and an internet connection

A computer with a normal graphics card renders 12 seconds in about a minute or two. Without one it works too, only slower.

## What is inside

| File | What it does |
|---|---|
| `SKILL.md` | teaches Claude how to plan and direct the ad |
| `kit/sky.js` | clouds, light, laptop, phone, folder, cards, titles |
| `kit/stage.js` | camera, transitions, motion blur, color |
| `film.js` | a finished 12 second example to learn from |
| `scripts/render.mjs` | turns it into a video |

MIT license. Uses [three.js](https://threejs.org) (MIT). Not affiliated with Anthropic.
