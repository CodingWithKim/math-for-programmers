/* 把 content/ 的讲义和 src/ 的程序打包成一个 index.html。改完任何东西后运行：node tools/build.js */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), dir = path.join(root, 'content');
const chapters = fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(f => {
  const s = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(s);
  if (!m) throw new Error(f + ' 缺少开头的 --- 信息');
  const meta = Object.fromEntries(m[1].split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  return { ...meta, gens: (meta.gens || '').split(',').map(x => x.trim()).filter(Boolean), body: m[2] };
});
const pages = Object.fromEntries(fs.readdirSync(path.join(dir, 'pages')).map(f => [f.replace('.md', ''), fs.readFileSync(path.join(dir, 'pages', f), 'utf8').replace(/\r/g, '')]));
const json = x => JSON.stringify(x).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
const contentJs = `window.CHAPTERS = ${json(chapters)};\nwindow.PAGES = ${json(pages)};`;
const src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const html = src('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/, (_, f) => `<style>\n${src(f)}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => {
    const js = f === 'js/content.js' ? contentJs : src(f);
    if (/<\/script/i.test(js)) throw new Error(f + ' 里不能出现 </script');
    return `<script>\n${js}\n</script>`;
  })
  .replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- 自动生成。请改 content/ 或 src/，然后运行 node tools/build.js -->');
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log(`打包了 ${chapters.length} 章，index.html ${Math.round(html.length / 1024)} K 字符`);
// 同步一份讲义到 skill，让网站和 AI 教练的教法一致
const ref = path.join(root, 'skill', 'math-for-programmers', 'references'), les = path.join(ref, 'lessons');
fs.mkdirSync(les, { recursive: true });
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) fs.copyFileSync(path.join(dir, f), path.join(les, f));
const pre = { exponents: '1', logs: '3', equations: '2', functions: '5', series: '1, 5', sets: '8', bits: '3, 4', proof: '7, 8', counting: '7', probability: '2, 12', modular: '2, 3', graphs: '4, 12', bigo: '4, 6, 7', recurrence: '7, 11, 16', amortized: '7, 16', vectors: '1, 5', matrices: '3, 19', derivatives: '6', gradient: '21', integrals: '7, 21', playbook: '16, 17, 18', cases: '9, 14, 17, 18, 24' };
let md = '# 课程目录（自动生成）\n\n用「先修」判断学生卡住时该退回哪一章。\n', part = '';
chapters.forEach((c, i) => {
  if (c.part !== part) { part = c.part; md += `\n## ${part}\n\n| 章 | 主题 | 学完能做到 | 先修 | 对应的优化 |\n|---|---|---|---|---|\n`; }
  const use = [...c.body.matchAll(/^:::apply (.*)$/gm)].map(m => m[1].replace('用来优化算法：', '')).join('；') || '综合应用';
  md += `| [${i + 1}](lessons/${String(i + 1).padStart(2, '0')}.md) | ${c.title}（${c.en}） | ${c.goal} | ${pre[c.id] || '无'} | ${use} |\n`;
});
fs.writeFileSync(path.join(ref, 'curriculum.md'), md);
module.exports = { contentJs };
