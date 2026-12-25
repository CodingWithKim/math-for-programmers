/* 自动验算 / Checks everything：node tools/verify.js
   1. 每章能解析、公式没有错字、引用的组件都存在
   2. 有 @check 的习题：用代码重新算一次答案
   3. 每个练习生成器跑 400 次，和另一种算法对照
   4. 每个实验：慢版 = 快版 = Python 版
   5. 以上中英文各跑一遍，再比对两种语言：章数、题数、答案、选项、结构一致，英文里没有漏翻的中文 */
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
const { scan, CJK } = require('./strings.js');
const { contentJs, content } = require('./build.js');
global.window = global;
const srcJs = f => fs.readFileSync(path.join(root, 'src/js', f + '.js'), 'utf8');
const errs = [], bad = m => errs.push(`[${global.UILANG}] ${m}`);
const noZh = (t, where) => { if (global.UILANG === 'en' && CJK.test(t)) bad(`${where}: 漏翻 ${t.match(/.{0,20}[\u2e80-\u9fff\uff00-\uffef]+.{0,20}/)[0]}`); };
const widgetSrc = srcJs('widgets');
const cases = [], ex = {}, noCheck = []; let nEx = 0, nChk = 0;

function checkLang(lang) {
global.UILANG = lang;
for (const f of ['i18n', 'math', 'md', 'content', 'gens', 'labs']) (0, eval)(f === 'content' ? contentJs : srcJs(f));
const usedLabs = new Set(), zh = lang === 'zh'; ex[lang] = {};
const renderAll = (t, where) => { try { return MD.render(t, 'x').html; } catch (e) { bad(`${where}: ${e.message}`); return ''; } };
const leftovers = (h, where) => { const t = h.replace(/<(code|pre|math)[\s\S]*?<\/\1>/g, ''); if (/\$|\*\*|undefined|NaN/.test(t)) bad(`${where}: 可疑残留 ${t.match(/.{0,30}(\$|\*\*|undefined|NaN).{0,30}/)[0]}`); };
for (const c of CHAPTERS) {
  let r; try { r = MD.render(c.body, c.id); } catch (e) { bad(`${c.id}: ${e.message}`); continue; }
  leftovers(r.html, c.id); noZh(c.body, c.id); noZh([c.title, c.part, c.goal].join(' '), c.id); if (!c.title || !c.part || !c.goal) bad(`${c.id}: 开头的资料不完整`);
  ex[lang][c.id] = r.exercises;
  for (const m of r.html.matchAll(/data-(widget|lab)="([\w-]+)"/g)) {
    if (m[1] === 'lab') { usedLabs.add(m[2]); if (!LABS[m[2]]) bad(`${c.id}: 没有实验 ${m[2]}`); }
    else if (widgetSrc && !widgetSrc.includes(`W.${m[2]} =`)) bad(`${c.id}: 没有互动图 ${m[2]}`);
  }
  for (const m of c.body.matchAll(/#\/c\/(\w+)/g)) if (!CHAPTERS.some(x => x.id === m[1])) bad(`${c.id}: 坏链接 ${m[1]}`);
  for (const g of c.gens) if (!GENS[g]) bad(`${c.id}: 没有生成器 ${g}`);
  for (const ex of r.exercises) {
    if (zh) nEx++;
    if (!ex.hints.length || ex.steps.length < 2) bad(`${ex.id}: 提示或拆解太少`);
    for (const t of [ex.q, ...ex.hints, ...ex.steps.flatMap(s => [s.t, s.b]), ...ex.oops.map(o => o.w), ...(ex.options || []).flatMap(o => [o.text, o.why])]) leftovers(renderAll(t, ex.id), ex.id);
    if (ex.options) { if (ex.options.filter(o => o.ok).length !== 1) bad(`${ex.id}: 正确选项不是 1 个`); if (ex.options.some(o => !o.ok && !o.why)) bad(`${ex.id}: 错误选项缺少解释`); }
    else if (!ex.answers) bad(`${ex.id}: 没有答案`);
    if (ex.check) {
      if (zh) nChk++; let v; try { v = (0, eval)(`(${ex.check})`); } catch (e) { bad(`${ex.id}: check 出错 ${e.message}`); continue; }
      if (ex.options ? v !== true : !ex.answers.some(a => MD.same(v, a))) bad(`${ex.id}: 答案 ${ex.answers} 但算出来是 ${v}`);
      for (const o of ex.oops) if (MD.same(v, o.a)) bad(`${ex.id}: 错误反馈 ${o.a} 其实是对的`);
    } else if (zh) noCheck.push(ex.id);
  }
}
for (const [k, t] of Object.entries(PAGES)) { noZh(t, k); leftovers(renderAll(t, k), k); for (const m of t.matchAll(/#\/c\/(\w+)/g)) if (!CHAPTERS.some(x => x.id === m[1])) bad(`${k}: 坏链接 ${m[1]}`); }
for (const g of Object.values(GENS)) noZh(g.name, '生成器 ' + g.id);
for (const g of Object.values(GENS)) for (let i = 0; i < 400; i++) {
  let p; try { p = g.make(); } catch (e) { bad(`生成器 ${g.id}: ${e.message}`); break; }
  const ok = p.opts ? p.v === true && p.opts.filter(o => o[1]).length === 1 && new Set(p.opts.map(o => o[0])).size === p.opts.length : MD.same(p.v, p.a) || Math.abs(MD.num(p.v) - MD.num(p.a)) < 1e-3;
  if (!ok) { bad(`生成器 ${g.id}: a=${p.a} v=${p.v} ${JSON.stringify(p.opts || '')} ${p.q}`); break; }
  const all = [p.q, ...p.steps.flat(), ...(p.opts || []).map(o => o[0])], h = all.map(t => renderAll(t, '生成器 ' + g.id)).join(' ');
  const n0 = errs.length; leftovers(h, '生成器 ' + g.id); noZh([...all, p.a].join(' '), '生成器 ' + g.id); if (errs.length > n0) break;
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const l of Object.values(LABS)) {
  if (!usedLabs.has(l.id)) bad(`实验 ${l.id} 没有被任何章节使用`);
  noZh([l.title, l.math, l.note, l.nLabel, ...['slow', 'fast'].flatMap(k => [l[k].name, l[k].py, labSource(l[k].js)])].join(' '), '实验 ' + l.id);
  MathLite.toMathML(l.slow.big); MathLite.toMathML(l.fast.big);
  for (let t = 0; t < 12; t++) {
    const n = t < 10 ? [l.ns[0]][0] : l.ns[1], args = l.make(n), cp = JSON.stringify(args), a = l.slow.js(...JSON.parse(cp), { n: 0 }), b = l.fast.js(...JSON.parse(cp), { n: 0 });
    if (!eq(a, b)) { bad(`实验 ${l.id}: 慢 ${JSON.stringify(a).slice(0, 60)} ≠ 快 ${JSON.stringify(b).slice(0, 60)}`); break; }
    if (t < 3) for (const s of ['slow', 'fast']) cases.push({ id: lang + ' ' + l.id + '/' + s, code: l[s].py, args: JSON.parse(cp), want: a });
  }
  const t0 = performance.now(), big = l.make(l.ns[l.ns.length - 1]), cs = { n: 0 }, cf = { n: 0 }; l.slow.js(...big, cs); const t1 = performance.now(); l.fast.js(...big, cf);
  if (cs.n <= cf.n) bad(`实验 ${l.id}: 慢版步数没有比较多`);
  if (t1 - t0 > 1500) bad(`实验 ${l.id}: 最大规模要 ${Math.round(t1 - t0)} ms，太久`);
}
}
checkLang('zh'); checkLang('en');

/* 两种语言互相比对 */
global.UILANG = 'zh↔en';
const cmp = (k, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad(`${k} 不一致：中文 ${JSON.stringify(a)}，英文 ${JSON.stringify(b)}`); };
const Z = content.zh, E = content.en, shape = t => [...t.matchAll(/^(:::\w+|\{\{.*?\}\}|#{2,4}(?= )|\|(?=-)|```\w*)/gm)].map(m => m[1]);
const formulas = t => [...t.matchAll(/^\$\$.*$/gm)].map(m => m[0].replace(/\\text\{[^}]*\}/g, 'T'));
const numeric = l => (l || []).filter(a => !isNaN(MD.num(a)) || !/[A-Za-z\u2e80-\u9fff]/.test(a)); // 文字答案（真 / true）可以不同
cmp('章节顺序', Z.chapters.map(c => c.id), E.chapters.map(c => c.id)); cmp('页面', Object.keys(Z.pages), Object.keys(E.pages));
Z.chapters.forEach((z, i) => {
  const e = E.chapters[i]; if (!e || e.id !== z.id) return;
  for (const k of ['mins', 'gens']) cmp(`${z.id} ${k}`, z[k], e[k]);
  cmp(`${z.id} 段落结构`, shape(z.body), shape(e.body)); cmp(`${z.id} 公式`, formulas(z.body), formulas(e.body));
  const a = ex.zh[z.id] || [], b = ex.en[z.id] || []; cmp(`${z.id} 题数`, a.length, b.length);
  a.forEach((p, j) => { const q = b[j]; if (!q) return;
    for (const k of ['level', 'check']) cmp(`${p.id} ${k}`, p[k], q[k]);
    cmp(`${p.id} 答案`, numeric(p.answers), numeric(q.answers)); cmp(`${p.id} 有没有答案`, !!(p.answers || []).length, !!(q.answers || []).length);
    if (!numeric(p.answers).length && p.answers && !p.answers.some(x => q.answers.some(y => MD.same(x, y)))) bad(`${p.id} 的文字答案没有共同写法`);
    cmp(`${p.id} 常见错误`, p.oops.map(o => o.a), q.oops.map(o => o.a)); cmp(`${p.id} 正确选项`, p.options && p.options.map(o => o.ok), q.options && q.options.map(o => o.ok));
    cmp(`${p.id} 提示和拆解数量`, [p.hints.length, p.steps.length], [q.hints.length, q.steps.length]); });
});
for (const k of Object.keys(Z.pages)) cmp(`${k} 结构`, [shape(Z.pages[k]), Z.pages[k].split('\n').filter(l => l.startsWith('|')).length], [shape(E.pages[k]), E.pages[k].split('\n').filter(l => l.startsWith('|')).length]);
/* 网站程序里的每段中文都要有英文搭档：写成 tr(中文, 英文) 或 EN ? 英文 : 中文。其他位置出现中文，就是漏翻或放错边 */
const paired = before => /(\btr|Error)\($/.test(before)
  || (/: $/.test(before) && before.includes('EN ? '))
  || (/(: \[|', )$/.test(before) && /EN \? \[[^\]]*\] : \[[^\]]*$/.test(before));
for (const f of ['gens', 'labs', 'widgets', 'app', 'md']) {
  const s = srcJs(f).replace(/const NOTES = \{[\s\S]*?\};/, ''); // 注释对照表本来就是中英并排
  for (const [a, b] of scan(s)) if (s.slice(a, b) !== "'中文'" && !paired(s.slice(Math.max(0, a - 6000), a))) bad(`${f}.js 可能漏翻：${s.slice(a, Math.min(b, a + 50))}`);
}
const englishSkill = path.join(root, 'skill/math-for-programmers-en/SKILL.md');
if (!fs.existsSync(englishSkill)) bad('缺少英文 skill'); else { const t = fs.readFileSync(englishSkill, 'utf8'); if (CJK.test(t)) bad('英文 SKILL.md 里有中文'); if (!/^name: math-for-programmers-en$/m.test(t)) bad('英文 skill 的 name 不对'); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mfp-')), pj = path.join(tmp, 'cases.json'), pp = path.join(tmp, 'run.py');
fs.writeFileSync(pj, JSON.stringify(cases));
fs.writeFileSync(pp, `import json, sys, re
bad = 0
def eq(a, b):
    if isinstance(a, (list, tuple)): return len(a) == len(b) and all(eq(x, y) for x, y in zip(a, b))
    if isinstance(a, float) or isinstance(b, float): return abs(a - b) < 1e-3
    return a == b
for c in json.load(open(sys.argv[1], encoding="utf-8")):
    env = {}
    exec(c["code"], env)
    fn = [m for m in re.findall(r"^def (\\w+)", c["code"], re.M)][-1]
    got = env[fn](*c["args"])
    if not eq(got, c["want"]): bad += 1; print("PY", c["id"], str(got)[:60], str(c["want"])[:60])
print("python cases", bad, "bad"); sys.exit(bool(bad))
`);
const py = spawnSync('python', ['-X', 'utf8', pp, pj], { encoding: 'utf8' });
if (py.error) console.log('（没有找到 Python，跳过 Python 对照）'); else if (py.status) bad('Python: ' + py.stdout + py.stderr.slice(-800));
fs.rmSync(tmp, { recursive: true });
console.log(`${Z.chapters.length} 章，${nEx} 道习题（中英文各一份，${nChk} 道有程序验算），${Object.keys(GENS).length} 种练习生成器，${Object.keys(LABS).length} 个实验（${cases.length} 次 Python 对照）`);
console.log('概念题（无法用程序验算，靠人工核对）：' + noCheck.join(' '));
if (errs.length) { console.log(`\n${errs.length} 个问题：\n` + [...new Set(errs)].join('\n')); process.exit(1); }
console.log('全部通过 / All checks passed');
