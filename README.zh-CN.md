# 程序员的数学作业本

[English](README.md) | 简体中文

[![Website](https://img.shields.io/badge/website-open-2ea44f)](https://codingwithkim.github.io/math-for-programmers/?lang=zh)
[![verify](https://github.com/CodingWithKim/math-for-programmers/actions/workflows/verify.yml/badge.svg)](https://github.com/CodingWithKim/math-for-programmers/actions/workflows/verify.yml)
[![Claude Code skill](https://img.shields.io/badge/Claude%20Code-skill-D97757)](#安装-skill)
![Languages: English and Chinese](https://img.shields.io/badge/languages-English%20%7C%20Chinese-red)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

写给**会写代码、但数学基础几乎为零**的人。从「Σ 就是 for 循环」讲起，一路讲到怎么用数学把算法变快。

**[打开网站，直接开始学](https://codingwithkim.github.io/math-for-programmers/?lang=zh)**

网站、讲义和 skill 都有中文版和英文版。点网站上方的按钮就能切换语言，学习进度通用。

这里有两样东西，讲法一致，可以分开用：

| | 是什么 | 适合 |
|---|---|---|
| **网站** | 25 章讲义、131 道带拆解的习题、随机练习、25 组「慢和快」实验 | 按顺序自学 |
| **Claude skill** | 给 Claude 用的教学方法和同一套讲义 | 随时提问、批改、优化自己的代码 |

## 用网站

打开上面的网址就能学。想离线使用，下载 [`index.html`](index.html) 后双击，整个网站就是这一个文件。

学习进度存在你自己的浏览器里，换浏览器或清除网站数据会重新开始。

## 安装 skill

需要先有 [Claude Code](https://claude.com/claude-code)。把 `skill/math-for-programmers` 整个文件夹复制到你的 `.claude/skills` 里。

Windows（PowerShell）：

```powershell
git clone https://github.com/CodingWithKim/math-for-programmers.git
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse -Force math-for-programmers\skill\math-for-programmers "$HOME\.claude\skills\"
```

macOS / Linux：

```bash
git clone https://github.com/CodingWithKim/math-for-programmers.git
mkdir -p ~/.claude/skills
cp -R math-for-programmers/skill/math-for-programmers ~/.claude/skills/
```

然后开一个新对话，直接说话就行：

- 「log 到底是什么」
- 「出 3 题取模的题目」
- 「这段代码为什么慢」

没有自动启动的话，输入 `/math-for-programmers`，后面接你的问题。

习惯用英文提问的话，改装英文版：同样的命令，把最后的文件夹名换成 `math-for-programmers-en`。两个可以一起装，名字和启动说明不同，Claude 会按你用的语言来选。

更新时先在项目文件夹里 `git pull`，再复制一次。想先看效果，可以看[改进前后的测试对话](https://codingwithkim.github.io/math-for-programmers/skill/test-report.html)。

## 文件夹

| 位置 | 内容 |
|---|---|
| `content/` | 中文讲义和习题，改内容就改这里 |
| `content/en/` | 英文讲义和习题 |
| `src/` | 网站程序（原生 JS，没有用框架） |
| `skill/math-for-programmers/SKILL.md` | 中文 skill 的教学规则 |
| `skill/math-for-programmers-en/SKILL.md` | 英文 skill 的教学规则 |
| `skill/*/references/` | 自动生成，不要直接改 |
| `index.html` | 自动生成，不要直接改 |
| `tools/verify.js` | 打包并检查：`node tools/verify.js` |
| `tools/pack.py` | 重新打包 `.skill` 文件：`python tools/pack.py` |

## 参与改进

发现讲错了、看不懂，或者想让 skill 教得更好，都欢迎。做法见 [CONTRIBUTING.zh-CN.md](CONTRIBUTING.zh-CN.md)。

「我看到这里就晕了」也是很有用的反馈，[开一个 issue](https://github.com/CodingWithKim/math-for-programmers/issues/new) 告诉我是哪一章、哪一句就行。

## 许可证

[MIT](LICENSE)：可以自由使用、修改和分享，保留版权声明即可。
