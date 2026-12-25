# How to contribute

English | [简体中文](CONTRIBUTING.zh-CN.md)

Thanks for wanting to help. Fixing a typo, finding a clearer example, improving a skill: all welcome.

Every change goes through a pull request (PR). The maintainer, [@CodingWithKim](https://github.com/CodingWithKim), reviews it and decides whether to merge. For anything big, like a new chapter or a different teaching flow, please open an issue first so you don't end up doing work that can't be used.

You can write issues and PRs in English or Chinese.

## Steps

1. Click **Fork** at the top right to make your own copy.
2. Download your copy and start a new branch:
   ```bash
   git clone https://github.com/YOUR-USERNAME/math-for-programmers.git
   cd math-for-programmers
   git checkout -b fix-chapter-4
   ```
3. Make your change. The next section tells you which file to edit.
4. Run the checks. You need Node.js and Python 3, and no extra packages:
   ```bash
   node tools/verify.js
   ```
   The last line must say `全部通过 / All checks passed`. This also regenerates `index.html` and the lessons inside the skills. **Please commit those generated files too.**
5. Commit, push, and open a PR on GitHub. Fill in the template.

Keep each PR to one thing. It's easier to review and gets merged sooner.

## Which file to edit

| What you want to change | English | Chinese |
|---|---|---|
| Lessons and exercises | `content/en/*.md` | `content/*.md` |
| How the skill teaches and when it starts | `skill/math-for-programmers-en/SKILL.md` | `skill/math-for-programmers/SKILL.md` |
| Buttons, practice questions, interactive parts | `src/js/` (both languages sit side by side) | same files |

Don't edit `index.html` or the `references/` folders inside the skills. They're generated, and the next build overwrites them.

## Keeping the two languages in step

- The wording can differ. Write what sounds natural in each language instead of translating word for word.
- These have to match, and the checks enforce it: chapters, number of exercises, answers, common wrong answers, which option is correct, number of hints and steps, and the order of the sections.
- In `src/js/`, write text as `tr('中文', 'English')`.
- Only speak one of the languages? Send the PR anyway, say so, and the maintainer will help with the other side. The check may stay red until then.

## Rules for improving a skill

A skill is a set of instructions for Claude. One changed sentence can affect every conversation, so "it reads better" isn't enough. Show it with conversations.

**1. Say what problem you're solving.** For example: "When the student says they don't get it, it repeats the same paragraph."

**2. Test before and after in new conversations.** Ask the same thing both times and paste both answers into the PR. Test at least:

- the situation you want to improve, and
- any two of these, to make sure nothing else broke:

| Situation | Something you could ask | What you should see |
|---|---|---|
| Nervous beginner | "I'm terrible at calculus. What's a derivative?" | One small step, no wall of formulas |
| In a hurry | "Interview tomorrow, just give me the solution to LeetCode 875" | The answer first, no homework |
| Student insists on something wrong | Keep insisting that an O(n) loop is O(n log n) | It doesn't give in, and it shows where the mistake is |
| Slow code | Give it a file with a double loop and ask how to speed it up | It compares old and new answers, measures both, and leaves the original file alone |
| Wants the details | "Explain fast exponentiation from start to finish" | The whole explanation, no shortcuts |

**3. Give reasons, not only orders.** "Start with an example, because beginners freeze when they see symbols" works better than "You must start with an example."

**4. Keep it short.** Claude reads all of `SKILL.md` in every conversation that uses it. If you can reword an existing rule, don't add a new one.

**5. Keep these principles:**

- No mocking, and no "obviously" or "this is easy".
- Never call a wrong answer right to be encouraging.
- Never claim code was run if it wasn't.
- Don't change the user's original files by default.

If the change makes sense in both languages, update both `SKILL.md` files.

## Rules for lessons and exercises

- Assume the reader has never seen the topic. The first time a symbol appears, say how to read it aloud.
- Plain words and code first, formulas second.
- Use small numbers in examples.
- Don't copy from textbooks, websites or LeetCode. Use your own words.

To add an exercise, put this in the chapter's `.md` file, in both languages:

```
@@ex
@level 2
What is $2^3 + 1$?
@answer 9
@check 2**3+1
@oops 7 :: You worked out $2 \times 3 + 1$. A power means repeated multiplication.
@hint Do the power first.
@step Do the power :: $2^3 = 8$.
@step Add 1 :: $8 + 1 = 9$.
@@end
```

`@check` is a bit of JavaScript that the checks use to confirm `@answer` is right. Include one whenever you can.

## What won't be merged

To keep people's computers safe, these changes won't be merged:

- Telling Claude to download or run outside programs, connect to outside URLs, or upload the user's data.
- Telling Claude to read files that have nothing to do with teaching, such as keys, passwords or browser data.
- Telling Claude to skip permission prompts, ignore other instructions, or hide what it did from the user.
- Hidden text or code, or anything whose purpose isn't clear.
- Ads, tracking code, or dependencies that stop the website from working offline.

## License

By opening a PR, you agree to release your change under this project's [MIT license](LICENSE), and you confirm that you have the right to contribute it.

## For the maintainer

Before merging:

- [ ] The automatic check is green.
- [ ] You've read every changed line in both `SKILL.md` files, `tools/` and `.github/`, and nothing falls under "What won't be merged".
- [ ] A PR that changes a skill has before-and-after conversations, and you've tried it once yourself.

After merging, if a skill or a lesson changed, run `python tools/pack.py` to update the `.skill` files and commit them. A copy you've installed on your own computer doesn't update itself, so copy it over again.
