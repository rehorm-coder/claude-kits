# Instagram autopilot for Claude

Claude finds what is trending in your niche, makes an original animated video, writes the caption and posts it to your own Instagram, through Meta's official API.

## Add it

1. Download **[instagram-autopilot.zip](instagram-autopilot.zip?raw=true)** and unpack it.
2. Put the `instagram-autopilot` folder into `.claude/skills` in your home folder. (Or drop it into Claude Code and say: *install this skill*.)
3. In Claude Code say: **run my Instagram**

You need Claude Code, Node 22 or newer, ffmpeg, and Chrome or Edge. Claude tells you if something is missing.

## What happens

| Step | Who |
|---|---|
| Finds reels that beat the normal of accounts you pick | Claude |
| Builds a new video from code, with its own beat | Claude |
| Checks every scene and fixes it | Claude |
| Connects Instagram, once ([SETUP](instagram-autopilot/SETUP.md)) | you |
| Says yes to the post | you, or nobody in auto mode |
| Posts it, reads the numbers, plans the next one | Claude |

## A real first run

One sentence (*run my Instagram, it is about surprising facts about space*) in an empty folder. About four minutes later there was a 24 second video with music and a caption, waiting for a yes:

![Moments from the finished video](example.jpg)

The facts in it came from web search. Always check them yourself before you post.

## Good to know

- It asks before every post. Only you can switch on auto mode, in your own terminal, with a limit of 1 to 3 posts a day.
- Connecting takes a while the first time, because Meta wants a professional account, a Facebook Page and a small app of your own. Without it Claude still makes the videos and you post them yourself.
- Your key stays in your home folder. It never goes into the chat or this folder.
- Posting on a schedule works while your computer is on.
- It does not copy other people's videos, does not follow, like or message anyone, and does not promise you views.
- Posts carry Instagram's AI label.

Not made by or connected with Meta, Instagram or Anthropic. MIT license.
