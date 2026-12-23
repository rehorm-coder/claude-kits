---
name: ember
description: Starts Ember, a glowing voice assistant that runs in the browser on this computer and answers through the person's own Claude Code. Use when someone says "start Ember", "open Ember", "wake up Ember", wants a personal voice assistant they can talk to, or wants to change Ember's name, voice, color, personality or memory.
license: MIT
---

# Ember

A voice assistant in the browser. The person clicks the glowing orb and talks; Claude answers out loud, searches the web, remembers notes and builds pages.

## Start it

1. Run this in the background, so it keeps running, with the full path of this skill's folder:

   ```
   node <folder of this skill>/scripts/ember.mjs
   ```

   It needs Node.js 18 or newer and installs nothing. If `node` is missing, tell the person to install it from nodejs.org and stop.
2. Read its first lines. It opens `http://127.0.0.1:4141` in the browser by itself. "Ember already runs" means it is on: just give the address.
3. "Claude Code was not found": find the full path of the `claude` program and start again with the environment variable `CLAUDE_BIN` set to it.
4. Tell the person in two or three short sentences: Ember is open, click the orb (or press Space) and talk, and allow the microphone when the browser asks. Voice input works in Chrome and Edge; typing works everywhere. Ember stops when this session closes. To run it without Claude Code open, they can start the same command in a terminal.

## What to know

- Its home is the folder `Ember` in the person's home folder. Give another folder as the argument to use that one instead.
- `ember.md` there is its personality, `notes.md` is its memory. Pages it builds are saved there too.
- Ember may read and write files only in that folder and search the web. It cannot run commands. Do not loosen this in the script unless the person asks and understands that a web page could then trick it into harmful actions.
- Every question uses the person's normal Claude usage.
- Chrome and Edge send the recorded speech to their own online service to turn it into text. Say so if the person asks about privacy.

## Changes people ask for

| They want | Do this |
|---|---|
| another name or personality, another language | edit `ember.md` in Ember's folder; it works from the next question |
| remember something | add a line to `notes.md` |
| another color | in `scripts/ember.html` change `--a` and `--b` in the style and the colors `or`, `ye`, `rd` in the shader |
| another browser voice | in `scripts/ember.html`, in `next()`, choose the voice by name; `speechSynthesis.getVoices()` lists them |
| let it see a project folder | start it with that folder as the argument, after asking the person |

After changing `ember.html`, reload the page. After changing `ember.mjs`, start it again.
