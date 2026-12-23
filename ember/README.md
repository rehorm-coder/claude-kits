# Ember: your own voice assistant, powered by your Claude Code

A glowing orb in your browser. Click it and talk. Claude answers out loud, searches the web, remembers your notes and builds whole web pages while you wait.

### 👉 [Download ember.zip](https://github.com/rehorm-coder/claude-kits/raw/main/ember/ember.zip)

## Set it up

You need a computer with [Claude Code](https://code.claude.com/docs) (signed in), [Node.js](https://nodejs.org) 18 or newer, and Chrome or Edge.

1. Unzip `ember.zip`. You get a folder called `ember`.
2. Put that folder into `.claude/skills` in your home folder. The result is `.claude/skills/ember/SKILL.md`. Create the `skills` folder if it is not there.
3. Open Claude Code again and say **"start Ember"**. Allow the command when it asks.
4. Your browser opens. Click the orb (or press Space), allow the microphone, and talk.

Shortcut for steps 1 and 2: open Claude Code where you downloaded the file and say "install the skill from ember.zip into my personal skills".

## Try these

- "Remember that my mom's birthday is January 9 and she loves orchids."
- "What's new in space this week?"
- "Build me a dark neon website for my coffee bar."

## Make it yours

Everything lives in the folder `Ember` in your home folder.

- `ember.md` is its personality. Change its name, its tone or its language there.
- `notes.md` is its memory. You can read and edit it.
- Or just tell Claude Code: "make Ember blue and a bit sarcastic".

## Good to know

- **What it can touch:** only files in its own folder, plus web search. It cannot run commands on your computer.
- **Who hears you:** Chrome and Edge turn speech into text with their own online service. Your question and your notes then go to Claude. If you do not want that, type instead of talking.
- **Usage:** every question counts toward your normal Claude usage.
- **The voice** is your browser's built-in one. It is not the narrator from the video.
- It works only while it is running. Close it with Ctrl+C or by closing Claude Code.

## If something breaks

| Problem | Fix |
|---|---|
| "Claude Code was not found" | Tell Claude Code: "find where claude is installed and start Ember with CLAUDE_BIN" |
| It does not hear you | Use Chrome or Edge and allow the microphone for this page |
| It does not speak | Check that "voice on" is shown in the top right corner |
| "Ember already runs" | Open http://127.0.0.1:4141 |

Tested on Windows. It is written for Mac and Linux too, but we have not tried it there. Not affiliated with Anthropic.
