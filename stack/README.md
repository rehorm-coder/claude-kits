# The three-tool stack for Claude Code

Three free, open-source add-ons made by other people. I am not affiliated with any of them. Star counts are from GitHub on December 23, 2026.

| Tool | What it does | Stars | License |
|---|---|---|---|
| [Superpowers](https://github.com/obra/superpowers) | Makes Claude ask what you want, plan, then build with tests | 342K | MIT |
| [claude-mem](https://github.com/thedotmack/claude-mem) | Takes notes while you work and brings them into the next session | 123K | Apache-2.0 |
| [Hallmark](https://github.com/Nutlope/hallmark) | Design skill that checks pages for the generic AI look | 72K | MIT |

You need [Claude Code](https://code.claude.com/docs). Hallmark's installer also needs Node 18 or later. Add them one at a time and see whether each one earns its place.

## 1. Superpowers

Type this inside Claude Code:

```
/plugin install superpowers@claude-plugins-official
```

Try it: *"I want to build a small booking page."* It should ask you questions before it writes code.

## 2. claude-mem

Type these inside Claude Code, then restart it:

```
/plugin marketplace add thedotmack/claude-mem
/plugin install claude-mem
```

Before you install, know that:

- It records what happens in your sessions and keeps it on your computer in `~/.claude-mem`. Cloud sync is optional.
- Anonymous usage analytics are on by default. Turn them off with `npx claude-mem telemetry disable`.
- It updates itself. Skip it for work under a strict confidentiality agreement unless you have checked that this is allowed.

## 3. Hallmark

Type this in your terminal:

```
npx skills add nutlope/hallmark -g --agent claude-code
```

Then, inside Claude Code, check a page you already have (it only reports):

```
/hallmark audit ./index.html
```

## Add-ons run with your permissions

Plugins and skills can run commands on your computer. Read the project page first, install only from the links above, and check the latest instructions there, because commands change.
