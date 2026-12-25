# Math for Programmers

English | [简体中文](README.zh-CN.md)

[![Website](https://img.shields.io/badge/website-open-2ea44f)](https://codingwithkim.github.io/math-for-programmers/)
[![verify](https://github.com/CodingWithKim/math-for-programmers/actions/workflows/verify.yml/badge.svg)](https://github.com/CodingWithKim/math-for-programmers/actions/workflows/verify.yml)
[![Claude Code skill](https://img.shields.io/badge/Claude%20Code-skill-D97757)](#install-the-skill)
![Language: Chinese](https://img.shields.io/badge/language-Chinese-red)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

For people who **can code but have almost no math background**. It starts from "Σ is just a for loop" and works up to using math to make algorithms faster.

**[Open the website and start learning](https://codingwithkim.github.io/math-for-programmers/)**

> The website, lessons and skill are currently written in Chinese.

There are two parts. They teach the same way, and you can use either one on its own:

| | What it is | Good for |
|---|---|---|
| **Website** | 25 chapters, 131 exercises with step-by-step breakdowns, random practice, and 25 "slow vs. fast" experiments | Studying in order, on your own |
| **Claude skill** | A teaching method for Claude, plus the same lessons | Asking questions, getting answers checked, optimizing your own code |

## Use the website

Open the link above and start. To use it offline, download [`index.html`](index.html) and double-click it: the whole site is that one file.

Your progress is stored in your own browser. Switching browsers or clearing site data starts you over.

## Install the skill

You need [Claude Code](https://claude.com/claude-code). Copy the whole `skill/math-for-programmers` folder into your `.claude/skills` folder.

Windows (PowerShell):

```powershell
git clone https://github.com/CodingWithKim/math-for-programmers.git
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse -Force math-for-programmers\skill\math-for-programmers "$HOME\.claude\skills\"
```

macOS / Linux:

```bash
git clone https://github.com/CodingWithKim/math-for-programmers.git
mkdir -p ~/.claude/skills
cp -R math-for-programmers/skill/math-for-programmers ~/.claude/skills/
```

Then start a new conversation and just ask:

- "What is a log, really?"
- "Give me 3 exercises on modulo"
- "Why is this code slow?"

If the skill does not start by itself, type `/math-for-programmers` followed by your question.

To update, run `git pull` in the project folder and copy the skill again. To see it in action first, read the [before-and-after test conversations](https://codingwithkim.github.io/math-for-programmers/skill/test-report.html) (in Chinese).

## Folders

| Path | Contents |
|---|---|
| `content/` | Lessons and exercises. Edit content here |
| `src/` | The website code (plain JavaScript, no framework) |
| `skill/math-for-programmers/SKILL.md` | The skill's teaching rules |
| `skill/math-for-programmers/references/` | Generated, do not edit directly |
| `index.html` | Generated, do not edit directly |
| `tools/verify.js` | Build and check: `node tools/verify.js` |
| `tools/pack.py` | Rebuild the `.skill` file: `python tools/pack.py` |

## Contributing

Found a mistake, got stuck on an explanation, or want the skill to teach better? Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) (in Chinese).

"This is where I got lost" is useful feedback too. [Open an issue](https://github.com/CodingWithKim/math-for-programmers/issues/new) and say which chapter and which sentence.

## License

[MIT](LICENSE): free to use, modify and share, as long as you keep the copyright notice.
