# 程序员的数学作业本

[![网站：打开](https://img.shields.io/badge/%E7%BD%91%E7%AB%99-%E6%89%93%E5%BC%80-2ea44f)](https://codingwithkim.github.io/math-for-programmers/)
[![自动检查状态](https://github.com/CodingWithKim/math-for-programmers/actions/workflows/verify.yml/badge.svg)](https://github.com/CodingWithKim/math-for-programmers/actions/workflows/verify.yml)
[![Claude Code skill](https://img.shields.io/badge/Claude%20Code-skill-D97757)](#安装-skill)
![语言：中文](https://img.shields.io/badge/%E8%AF%AD%E8%A8%80-%E4%B8%AD%E6%96%87-red)
[![许可证：MIT](https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF%E8%AF%81-MIT-blue)](LICENSE)

写给**会写代码、但数学基础几乎为零**的人。从「Σ 就是 for 循环」讲起，一路讲到怎么用数学把算法变快。

**[打开网站，直接开始学](https://codingwithkim.github.io/math-for-programmers/)**

*A Chinese-language, zero-background math course for programmers, plus a Claude skill that tutors math and uses it to optimize code.*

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

更新时先在项目文件夹里 `git pull`，再复制一次。想先看效果，可以看[改进前后的测试对话](https://codingwithkim.github.io/math-for-programmers/skill/test-report.html)。

## 文件夹

| 位置 | 内容 |
|---|---|
| `content/` | 讲义和习题，改内容就改这里 |
| `src/` | 网站程序（原生 JS，没有用框架） |
| `skill/math-for-programmers/SKILL.md` | skill 的教学规则 |
| `skill/math-for-programmers/references/` | 自动生成，不要直接改 |
| `index.html` | 自动生成，不要直接改 |
| `tools/verify.js` | 打包并检查：`node tools/verify.js` |
| `tools/pack.py` | 重新打包 `.skill` 文件：`python tools/pack.py` |

## 参与改进

发现讲错了、看不懂，或者想让 skill 教得更好，都欢迎。做法见 [CONTRIBUTING.md](CONTRIBUTING.md)。

「我看到这里就晕了」也是很有用的反馈，[开一个 issue](https://github.com/CodingWithKim/math-for-programmers/issues/new) 告诉我是哪一章、哪一句就行。

## 许可证

[MIT](LICENSE)：可以自由使用、修改和分享，保留版权声明即可。
