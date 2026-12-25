/* 自动验算：node tools/verify.js
   1. 每章能解析、公式没有错字、引用的组件都存在
   2. 有 @check 的习题：用代码重新算一次答案
   3. 每个练习生成器跑 400 次，和另一种算法对照
   4. 每个实验：慢版 = 快版 = Python 版 */
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
const { contentJs } = require('./build.js');
global.window = global;
for (const f of ['math', 'md', 'content', 'gens', 'labs']) (0, eval)(f === 'content' ? contentJs : fs.readFileSync(path.join(root, 'src/js', f + '.js'), 'utf8'));
const errs = [], bad = m => errs.push(m);
const widgetSrc = fs.existsSync(path.join(root, 'src/js/widgets.js')) ? fs.readFileSync(path.join(root, 'src/js/widgets.js'), 'utf8') : '';
let nEx = 0, nChk = 0; const usedLabs = new Set(), noCheck = [];
const renderAll = (t, where) => { try { return MD.render(t, 'x').html; } catch (e) { bad(`${where}: ${e.message}`); return ''; } };
const leftovers = (h, where) => { const t = h.replace(/<(code|pre|math)[\s\S]*?<\/\1>/g, ''); if (/\$|\*\*|undefined|NaN/.test(t)) bad(`${where}: 可疑残留 ${t.match(/.{0,30}(\$|\*\*|undefined|NaN).{0,30}/)[0]}`); };
for (const c of CHAPTERS) {
  let r; try { r = MD.render(c.body, c.id); } catch (e) { bad(`${c.id}: ${e.message}`); continue; }
  leftovers(r.html, c.id);
  for (const m of r.html.matchAll(/data-(widget|lab)="([\w-]+)"/g)) {
    if (m[1] === 'lab') { usedLabs.add(m[2]); if (!LABS[m[2]]) bad(`${c.id}: 没有实验 ${m[2]}`); }
    else if (widgetSrc && !widgetSrc.includes(`W.${m[2]} =`)) bad(`${c.id}: 没有互动图 ${m[2]}`);
  }
  for (const m of c.body.matchAll(/#\/c\/(\w+)/g)) if (!CHAPTERS.some(x => x.id === m[1])) bad(`${c.id}: 坏链接 ${m[1]}`);
  for (const g of c.gens) if (!GENS[g]) bad(`${c.id}: 没有生成器 ${g}`);
  for (const ex of r.exercises) {
    nEx++;
    if (!ex.hints.length || ex.steps.length < 2) bad(`${ex.id}: 提示或拆解太少`);
    for (const t of [ex.q, ...ex.hints, ...ex.steps.flatMap(s => [s.t, s.b]), ...ex.oops.map(o => o.w), ...(ex.options || []).flatMap(o => [o.text, o.why])]) leftovers(renderAll(t, ex.id), ex.id);
    if (ex.options) { if (ex.options.filter(o => o.ok).length !== 1) bad(`${ex.id}: 正确选项不是 1 个`); if (ex.options.some(o => !o.ok && !o.why)) bad(`${ex.id}: 错误选项缺少解释`); }
    else if (!ex.answers) bad(`${ex.id}: 没有答案`);
    if (ex.check) {
      nChk++; let v; try { v = (0, eval)(`(${ex.check})`); } catch (e) { bad(`${ex.id}: check 出错 ${e.message}`); continue; }
      if (ex.options ? v !== true : !ex.answers.some(a => MD.same(v, a))) bad(`${ex.id}: 答案 ${ex.answers} 但算出来是 ${v}`);
      for (const o of ex.oops) if (MD.same(v, o.a)) bad(`${ex.id}: 错误反馈 ${o.a} 其实是对的`);
    } else noCheck.push(ex.id);
  }
}
for (const [k, t] of Object.entries(PAGES)) { leftovers(renderAll(t, k), k); for (const m of t.matchAll(/#\/c\/(\w+)/g)) if (!CHAPTERS.some(x => x.id === m[1])) bad(`${k}: 坏链接 ${m[1]}`); }
for (const g of Object.values(GENS)) for (let i = 0; i < 400; i++) {
  let p; try { p = g.make(); } catch (e) { bad(`生成器 ${g.id}: ${e.message}`); break; }
  const ok = p.opts ? p.v === true && p.opts.filter(o => o[1]).length === 1 && new Set(p.opts.map(o => o[0])).size === p.opts.length : MD.same(p.v, p.a) || Math.abs(MD.num(p.v) - MD.num(p.a)) < 1e-3;
  if (!ok) { bad(`生成器 ${g.id}: a=${p.a} v=${p.v} ${JSON.stringify(p.opts || '')} ${p.q}`); break; }
  const all = [p.q, ...p.steps.flat(), ...(p.opts || []).map(o => o[0])], h = all.map(t => renderAll(t, '生成器 ' + g.id)).join(' ');
  const n0 = errs.length; leftovers(h, '生成器 ' + g.id); if (errs.length > n0) break;
}
const cases = [], eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const l of Object.values(LABS)) {
  if (!usedLabs.has(l.id)) bad(`实验 ${l.id} 没有被任何章节使用`);
  MathLite.toMathML(l.slow.big); MathLite.toMathML(l.fast.big);
  for (let t = 0; t < 12; t++) {
    const n = t < 10 ? [l.ns[0]][0] : l.ns[1], args = l.make(n), cp = JSON.stringify(args), a = l.slow.js(...JSON.parse(cp), { n: 0 }), b = l.fast.js(...JSON.parse(cp), { n: 0 });
    if (!eq(a, b)) { bad(`实验 ${l.id}: 慢 ${JSON.stringify(a).slice(0, 60)} ≠ 快 ${JSON.stringify(b).slice(0, 60)}`); break; }
    if (t < 3) for (const s of ['slow', 'fast']) cases.push({ id: l.id + '/' + s, code: l[s].py, args: JSON.parse(cp), want: a });
  }
  const t0 = performance.now(), big = l.make(l.ns[l.ns.length - 1]), cs = { n: 0 }, cf = { n: 0 }; l.slow.js(...big, cs); const t1 = performance.now(); l.fast.js(...big, cf);
  if (cs.n <= cf.n) bad(`实验 ${l.id}: 慢版步数没有比较多`);
  if (t1 - t0 > 1500) bad(`实验 ${l.id}: 最大规模要 ${Math.round(t1 - t0)} ms，太久`);
}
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
console.log(`${CHAPTERS.length} 章，${nEx} 道习题（${nChk} 道有程序验算），${Object.keys(GENS).length} 种练习生成器，${Object.keys(LABS).length} 个实验（${cases.length} 次 Python 对照）`);
console.log('概念题（无法用程序验算，靠人工核对）：' + noCheck.join(' '));
if (errs.length) { console.log(`\n${errs.length} 个问题：\n` + [...new Set(errs)].join('\n')); process.exit(1); }
console.log('全部通过');
