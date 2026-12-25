/* 页面、习题、实验室、进度 */
(function () {
  const NAME = tr('程序员的数学作业本', 'Math for Programmers');
  document.documentElement.lang = EN ? 'en' : 'zh-Hans';
  document.querySelector('.skip').textContent = tr('跳到正文', 'Skip to content'); document.querySelector('#menu').textContent = tr('目录', 'Menu');
  document.querySelector('.top .brand').textContent = NAME; document.querySelector('#side').setAttribute('aria-label', tr('章节', 'Chapters'));
  const { el, fmt, plot } = UI, { esc, inline } = MD, $ = s => document.querySelector(s), main = $('#main'), side = $('#side'), KEY = 'mfp.v1';
  let S = { done: {}, wrong: {}, last: null, lang: 'python' };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
  const save = () => { S.ui ||= UISAVE; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
  CHAPTERS.forEach((c, i) => { c.n = i + 1; const r = MD.render(c.body, c.id); c.html = r.html; c.ex = r.exercises; c.lab = (/\{\{lab ([\w-]+)\}\}/.exec(c.body) || [])[1]; c.plain = c.body.replace(/@@ex[\s\S]*?@@end/g, '').replace(/```[\s\S]*?```|\{\{.*?\}\}|:::\w*|[#*`>|$\\]/g, ' ').replace(/\s+/g, ' '); });
  const byId = Object.fromEntries(CHAPTERS.map(c => [c.id, c])), solved = c => c.ex.filter(e => S.done[e.id]).length, total = CHAPTERS.reduce((s, c) => s + c.ex.length, 0), allDone = () => CHAPTERS.reduce((s, c) => s + solved(c), 0);
  const block = t => MD.render(t, 'x').html;

  /* —— 目录 —— */
  let query = '';
  function drawSide() {
    const cur = location.hash || '#/', link = (h, n, t, p, extra) => `<li><a href="${h}"${cur === h ? ' aria-current="page"' : ''}><span class="n">${n}</span><span class="t">${t}${extra || ''}</span><span class="p">${p || ''}</span></a></li>`;
    const list = side.querySelector('.list'); let h = '';
    if (query) {
      const q = query.toLowerCase(), hit = CHAPTERS.map(c => { const T = (c.title + ' ' + (c.en || '') + ' ' + c.goal).toLowerCase().includes(q), i = c.plain.toLowerCase().indexOf(q); return T || i >= 0 ? [c, i] : null; }).filter(Boolean);
      h = hit.length ? `<h2>${EN ? `${hit.length} ${hit.length === 1 ? 'chapter' : 'chapters'} found` : `找到 ${hit.length} 章`}</h2><ul>${hit.map(([c, i]) => link('#/c/' + c.id, c.n, c.title, '', i >= 0 ? `<span class="snip">…${esc(c.plain.slice(Math.max(0, i - (EN ? 20 : 12)), i + (EN ? 45 : 26)))}…</span>` : '')).join('')}</ul>` : `<p class="empty" style="margin:12px 8px">${EN ? `Nothing found for “${esc(query)}”. Try another word, like “log” or “hash”.` : `没有找到「${esc(query)}」。换个词试试，例如「二分」「哈希」。`}</p>`;
    } else {
      let part = ''; const wrong = Object.keys(S.wrong).length;
      h = `<ul>${link('#/', '', tr('首页', 'Home'))}${link('#/labs', '', tr('优化实验室', 'Speed lab'))}${link('#/drill', '', tr('无限练习', 'Endless practice'))}${link('#/wrong', '', tr('错题本', 'Mistakes'), wrong || '')}${link('#/sheet', '', tr('公式速查', 'Cheat sheet'))}${link('#/dict', '', tr('符号字典', 'Symbol guide'))}</ul>`;
      for (const c of CHAPTERS) { if (c.part !== part) { h += `${part ? '</ul>' : ''}<h2>${c.part}</h2><ul>`; part = c.part; } const d = solved(c); h += link('#/c/' + c.id, c.n, c.title, d === c.ex.length ? '✓' : d ? `${d}/${c.ex.length}` : ''); }
      h += '</ul>';
    }
    list.innerHTML = h;
  }
  side.append(el('div', { class: 'head' }, el('a', { class: 'brand', href: '#/' }, NAME), el('button', { type: 'button', class: 'lang' })), el('input', { type: 'search', placeholder: tr('搜索章节内容', 'Search the chapters'), 'aria-label': tr('搜索章节内容', 'Search the chapters'), oninput: e => { query = e.target.value.trim(); drawSide(); } }), el('div', { class: 'list' }), el('div', { class: 'foot' }, el('button', { type: 'button', class: 'btn', id: 'theme' })));
  const isDark = () => S.theme ? S.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches, themeBtn = $('#theme'), themeText = () => { themeBtn.textContent = isDark() ? tr('换成作业本（亮色）', 'Notebook (light)') : tr('换成黑板（暗色）', 'Chalkboard (dark)'); };
  themeBtn.onclick = () => { S.theme = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = S.theme; save(); themeText(); }; themeText();
  document.querySelectorAll('.lang').forEach(b => { b.lang = EN ? 'zh-Hans' : 'en'; b.textContent = tr('English', '中文'); b.onclick = () => { S.ui = EN ? 'zh' : 'en'; save(); history.replaceState(null, '', location.pathname + location.hash); location.reload(); }; });
  const menu = $('#menu'), openMenu = o => { side.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); }; menu.onclick = () => openMenu(!side.classList.contains('open')); side.addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });

  /* —— 习题卡 —— */
  const LV = ['', tr('基础', 'Basic'), tr('进阶', 'Intermediate'), tr('挑战', 'Challenge')], pickOne = a => a[Math.floor(Math.random() * a.length)];
  function card(ex, { no, label, onResult, from } = {}) {
    const box = el('section', { class: 'ex' }), fb = el('p', { class: 'fb', 'aria-live': 'polite' }), hintBox = el('div'), steps = el('ol', { class: 'steps' }), acts = el('div', { class: 'acts' }); let shown = 0, finished = false, hints = 0, peeked = false;
    if (no) box.append(el('span', { class: 'no', 'aria-hidden': 'true' }, String(no)));
    box.append(el('p', { class: 'lv', html: label || `${LV[ex.level]}${from ? `${tr('，来自 ', ' · from ')}<a href="#/c/${from.id}">${EN ? `Chapter ${from.n}: ${from.title}` : `第 ${from.n} 章 ${from.title}`}</a>` : ''}${ex.id && S.done[ex.id] ? tr('，已答对', ' · solved') : ''}` }), el('div', { class: 'q', html: block(ex.q) }));
    const say = (ok, t) => { fb.className = 'fb ' + (ok ? 'good' : 'bad'); fb.innerHTML = t; };
    const result = ok => {
      if (ok && !finished) { finished = true; say(true, peeked ? tr('对了！不过你看过拆解，晚点再独立做一次会记得更牢。', "That's right! You did look at the breakdown, though. Try it again later on your own and it'll stick better.") : pickOne(EN ? ['Correct!', 'Exactly right.', 'Nice, that’s it.', 'Yes!'] : ['对了！', '完全正确。', '漂亮，就是这样。', '没错！'])); if (ex.id) { if (peeked) S.wrong[ex.id] = 1; else { S.done[ex.id] = 1; delete S.wrong[ex.id]; } } }
      else if (!ok) { if (ex.id && !S.done[ex.id]) S.wrong[ex.id] = 1; }
      save(); drawSide(); onResult && onResult(ok, peeked);
    };
    if (ex.options) {
      const wrap = el('div', { class: 'opts' }), order = ex.options.map(o => [Math.random(), o]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      order.forEach(o => { const b = el('button', { type: 'button', class: 'opt', html: inline(o.text), onclick: () => { if (o.ok) { b.classList.add('good');[...wrap.children].forEach(x => x.disabled = true); result(true); } else { b.classList.add('bad'); b.disabled = true; if (o.why) b.append(el('small', { html: inline(o.why) })); say(false, tr('这个不对，再想想。', 'Not that one. Have another think.')); result(false); } } }); wrap.append(b); }); box.append(wrap);
    } else {
      const inp = el('input', { type: 'text', 'aria-label': tr('你的答案', 'Your answer'), placeholder: tr('你的答案', 'Your answer'), autocomplete: 'off', spellcheck: 'false' });
      box.append(el('form', { class: 'ans', onsubmit: e => { e.preventDefault(); if (!inp.value.trim()) { inp.focus(); return; } if (ex.answers.some(a => ex.strict ? String(a).replace(/\s/g, '') === inp.value.replace(/[\s()[\]]|^0b/g, '').replace(/，/g, ',') : MD.same(inp.value, a))) { inp.disabled = true; result(true); } else { const o = (ex.oops || []).find(o => MD.same(inp.value, o.a)); say(false, o ? inline(o.w) : tr('还不对。先看看提示，或拆解第一步。', 'Not yet. Try a hint, or look at the first step.')); inp.select(); result(false); } } }, inp, el('button', { type: 'submit', class: 'btn go' }, tr('对答案', 'Check'))));
    }
    const bh = el('button', { type: 'button', class: 'btn', onclick: () => { hintBox.append(el('div', { class: 'hint', html: block(ex.hints[hints++]) })); if (hints >= ex.hints.length) bh.remove(); } }, tr('给我提示', 'Give me a hint'));
    const bs = el('button', { type: 'button', class: 'btn', onclick: () => reveal(1) }), ba = el('button', { type: 'button', class: 'btn', onclick: () => reveal(99) }, tr('全部展开', 'Show all steps'));
    function reveal(k) { if (!finished) peeked = true; while (k-- && shown < ex.steps.length) { const s = ex.steps[shown++]; steps.append(el('li', { html: `<b>${inline(s.t)}</b>${block(s.b)}` })); } label2(); }
    function label2() { if (shown >= ex.steps.length) { bs.remove(); ba.remove(); } else bs.textContent = shown ? (EN ? `Next step (${shown}/${ex.steps.length})` : `拆解下一步（${shown}/${ex.steps.length}）`) : tr('拆解第一步', 'Show the first step'); }
    label2(); if (ex.hints && ex.hints.length) acts.append(bh); acts.append(bs, ba); box.append(fb, hintBox, acts, steps); return box;
  }
  function driller(ids, compact) {
    const host = el('div'), slot = el('div'), score = el('span', { class: 'empty', 'aria-live': 'polite' }); let cur = ids[0], ok = 0, tried = 0;
    const next = focus => { const g = GENS[cur === '*' ? pickOne(ids.filter(x => x !== '*')) : cur], p = g.make(); let counted = false; const c = card({ q: p.q, options: p.opts && p.opts.map(o => ({ text: o[0], ok: o[1] })), answers: [String(p.a)], strict: p.text, steps: p.steps.map(([t, b]) => ({ t, b })), hints: [] }, { label: esc(g.name), onResult: (r, peek) => { if (counted) return; counted = true; tried++; if (r && !peek) ok++; score.textContent = EN ? `${ok} of ${tried} right on the first try` : `独立一次答对 ${ok} / ${tried} 题`; } });
      const nb = el('button', { type: 'button', class: 'btn', onclick: () => next(true) }, tr('换一题', 'New question')); c.querySelector('.acts').append(nb); slot.replaceChildren(c); if (focus) (c.querySelector('input') || c.querySelector('.opt')).focus(); };
    const pk = el('div', { class: 'picker' }); if (ids.length > 1) ids.forEach(id => pk.append(el('button', { type: 'button', class: 'btn', 'aria-pressed': String(id === cur), onclick: e => { cur = id;[...pk.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); next(); } }, id === '*' ? tr('混合', 'Mixed') : GENS[id].name)));
    host.append(pk, score, slot); next(); return host;
  }

  /* —— 实验室 —— */
  const dedent = s => { const L = s.split('\n'), m = Math.min(...L.slice(1).filter(l => l.trim()).map(l => /^ */.exec(l)[0].length)); return [L[0], ...L.slice(1).map(l => l.slice(m))].join('\n'); };
  function lab(l) {
    const O = t => MathLite.toMathML(`O(${t})`), fig = el('figure', { class: 'widget lab' }), code = el('div', { class: 'lab-code' }), out = el('div', { class: 'w-out', 'aria-live': 'polite' }), chart = el('div'), nl = l.nLabel || tr('数据量 n', 'data size n');
    const drawCode = () => { code.innerHTML = ['slow', 'fast'].map(k => `<div><p><span class="${k}">${k === 'slow' ? tr('慢', 'slow') : tr('快', 'fast')}</span>${tr('　', '&emsp;')}${esc(l[k].name)}${tr('　', '&emsp;')}${O(l[k].big)}</p>${MD.codeBlock(S.lang === 'js' ? dedent(labSource(l[k].js)) : l[k].py, S.lang)}</div>`).join(''); };
    const seg = el('div', { class: 'seg', role: 'group', 'aria-label': tr('代码语言', 'code language') }); [['python', 'Python'], ['js', tr('JavaScript（实际执行）', 'JavaScript (what actually runs)')]].forEach(([v, t]) => seg.append(el('button', { type: 'button', 'data-v': v, 'aria-pressed': String(S.lang === v), onclick: () => { S.lang = v; save();[...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); drawCode(); } }, t)));
    const run = el('button', { type: 'button', class: 'btn go', onclick: async () => {
      run.disabled = true; run.textContent = tr('运行中…', 'Running…'); const R = []; chart.innerHTML = '';
      for (const n of l.ns) { await new Promise(r => setTimeout(r, 15)); const a = l.make(n), r = { n }; for (const k of ['slow', 'fast']) { const c = { n: 0 }, t = performance.now(); r['v' + k] = l[k].js(...a, c); r['t' + k] = performance.now() - t; r[k] = c.n; } R.push(r); table(R); }
      if (!l.noScale) plot(chart, { x: [0, l.ns[l.ns.length - 1]], y: [0, Math.max(...R.map(r => r.slow)) * 1.08], xn: nl, xl: nl, label: tr('步数对比', 'Steps compared'), h: 240, series: [{ name: tr('慢', 'slow'), c: 2, dots: 1, pts: R.map(r => [r.n, r.slow]) }, { name: tr('快', 'fast'), c: 1, dots: 1, pts: R.map(r => [r.n, r.fast]) }] });
      run.disabled = false; run.textContent = tr('再跑一次', 'Run it again');
    } }, tr('跑跑看', 'Run it'));
    const ms = t => t < .1 ? '< 0.1' : fmt(+t.toFixed(1)), ratio = (R, i, k) => i ? `${fmt(R[i][k] / Math.max(1, R[i - 1][k]))}${tr(' 倍', 'x')}` : '';
    function table(R) { const last = R[R.length - 1], same = R.every(r => JSON.stringify(r.vslow) === JSON.stringify(r.vfast)); out.innerHTML = `<div class="tbl"><table><thead><tr><th>${esc(nl)}</th>${(EN ? ['slow: steps', 'vs. row above', 'fast: steps', 'vs. row above', 'slow ms', 'fast ms'] : ['慢：步数', '比上一行', '快：步数', '比上一行', '慢 ms', '快 ms']).map(t => `<th>${t}</th>`).join('')}</tr></thead><tbody>${R.map((r, i) => `<tr><td>${UI.zh(r.n)}</td><td>${r.slow.toLocaleString('en-US')}</td><td>${ratio(R, i, 'slow')}</td><td>${r.fast.toLocaleString('en-US')}</td><td>${ratio(R, i, 'fast')}</td><td>${ms(r.tslow)}</td><td>${ms(r.tfast)}</td></tr>`).join('')}</tbody></table></div><p>${same ? tr('两版答案完全相同。', 'Both versions give exactly the same answers. ') : tr('两版答案不一致！', 'The two versions disagree! ')}${EN ? `In the last row, the slow one takes <b>${fmt(last.slow / Math.max(1, last.fast))}x</b> as many steps.` : `最后一行的步数相差 <b>${fmt(last.slow / Math.max(1, last.fast))} 倍</b>。`}</p>${l.note ? `<p class="empty">${inline(l.note)}</p>` : ''}`; }
    fig.append(el('figcaption', { html: `<strong>${tr('实验室：', 'Lab: ')}${esc(l.title)}</strong><span>${tr('用到的数学：', 'The math: ')}${esc(l.math)}</span>` }), el('div', { class: 'w-ctl' }, seg, run), code, out, chart); drawCode(); return fig;
  }
  const mount = root => root.querySelectorAll('.mount').forEach(m => { const { widget, lab: b } = m.dataset; try { if (widget) W[widget](m); else m.append(lab(LABS[b])); } catch (e) { console.error(widget || b, e); m.textContent = tr('这个互动组件加载失败了。', "This interactive part didn't load."); } });

  /* —— 各页面 —— */
  const drop = c => { const l = LABS[c.lab]; return l ? `<span class="drop"><s>${MathLite.toMathML(`O(${l.slow.big})`)}</s> → <em>${MathLite.toMathML(`O(${l.fast.big})`)}</em></span><small>${esc(l.title.replace(/^(案例.：|Case \d: )/, ''))}</small>` : ''; };
  const pages = {
    '': () => {
      const n = allDone(), c = byId[S.last] || CHAPTERS[0], start = !S.last; let part = '', rows = '';
      for (const c of CHAPTERS) { if (c.part !== part) { rows += `<tr><th colspan="3" style="padding-top:30px;font-size:17px">${c.part}</th></tr>`; part = c.part; } const d = solved(c); rows += `<tr><td><a href="#/c/${c.id}">${c.n}. ${c.title}</a><small>${c.goal}</small></td><td>${drop(c)}</td><td class="st">${d === c.ex.length ? tr('✓ 完成', '✓ done') : `${d}/${c.ex.length}${tr(' 题', '')}`}</td></tr>`; }
      main.innerHTML = EN ? `<h1>Start from zero. Turn math into faster code</h1><p class="lead">${CHAPTERS.length} chapters, from “Σ is just a for loop” all the way to gradient descent. Each one does two things: it teaches you a math idea in plain English, then uses it to speed up a slow piece of code while you watch.</p><p>You don't need any math background. If you can write a little code, you're ready.</p><div class="row"><a class="btn go" href="#/c/${c.id}">${start ? 'Start with chapter 1' : `Continue chapter ${c.n}: ${c.title}`}</a><a class="btn" href="#/labs">Look around the speed lab first</a></div>
      <p style="margin:22px 0 6px">${n} of ${total} exercises solved on your own</p><div class="bar" role="progressbar" aria-label="overall progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}"><i style="width:${n / total * 100}%"></i></div>
      <h2>How to get the most out of it</h2><ol><li><strong>Go in order.</strong> Later chapters build on earlier ones. One chapter at a time is plenty, about half an hour each.</li><li><strong>Work along with pen and paper.</strong> When you see a “Work it by hand” box, try it yourself before you read on.</li><li><strong>Getting stuck is normal.</strong> Try a hint first, then go through the steps one at a time. Exercises you needed the steps for go into your mistakes list, so you can redo them on your own the next day.</li></ol>
      <h2>The route, and what each chapter helps you speed up</h2><div class="tbl wide"><table class="road"><tbody>${rows}</tbody></table></div>` : `<h1>从零开始，把数学变成更快的代码</h1><p class="lead">${CHAPTERS.length} 章，从「Σ 就是 for 循环」讲到梯度下降。每章都做两件事：先用大白话教会你一个数学概念，再用它把一段慢代码变快，当场跑给你看。</p><p>不需要任何数学基础，会写一点代码就行。</p><div class="row"><a class="btn go" href="#/c/${c.id}">${start ? '从第 1 章开始' : `继续第 ${c.n} 章：${c.title}`}</a><a class="btn" href="#/labs">先逛逛优化实验室</a></div>
      <p style="margin:22px 0 6px">已独立答对 ${n} / ${total} 题</p><div class="bar" role="progressbar" aria-label="总进度" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}"><i style="width:${n / total * 100}%"></i></div>
      <h2>怎么学最有效</h2><ol><li><strong>按顺序来</strong>，后面的章节会用到前面的。每次学一章就好，大约半小时。</li><li><strong>拿纸笔跟着算</strong>。「手算一遍」的格子区，先自己做再对照。</li><li><strong>做题卡住很正常</strong>。先看提示，再一步步拆解。看过拆解的题会进错题本，隔天独立重做一次。</li></ol>
      <h2>学习路线，以及每章能帮你优化什么</h2><div class="tbl wide"><table class="road"><tbody>${rows}</tbody></table></div>`;
    },
    c: id => {
      const c = byId[id]; if (!c) return pages['404'](); S.last = id; save();
      main.innerHTML = `<span class="num" aria-hidden="true">${c.n}</span><h1>${c.title}</h1><p class="meta">${EN ? `About ${c.mins} minutes. By the end you'll be able to: <b>${c.goal}</b>` : `${c.en}，约 ${c.mins} 分钟。学完你会：<b>${c.goal}</b>`}</p>`; main.append(...el('div', { html: c.html }).childNodes); mount(main);
      main.append(el('h2', { id: 'ex' }, tr('习题', 'Exercises')), el('p', {}, EN ? `${c.ex.length} exercises, each with hints and a step-by-step breakdown. You can write fractions as 3/4 and powers as 2^10.` : `${c.ex.length} 题，每题都有提示和逐步拆解。分数可以写成 3/4，次方可以写成 2^10。`), ...c.ex.map((e, i) => card(e, { no: i + 1 })));
      main.append(el('h2', {}, tr('还想多练？', 'Want more practice?')), el('p', {}, tr('这里的题目数字是随机生成的，练不完。', 'The numbers here are random, so you never run out.')), driller(c.gens));
      const p = CHAPTERS[c.n - 2], q = CHAPTERS[c.n]; main.append(el('div', { class: 'next', html: `${p ? `<a class="btn" href="#/c/${p.id}">${tr('上一章：', 'Previous: ')}${p.title}</a>` : '<span></span>'}${q ? `<a class="btn go" href="#/c/${q.id}">${tr('下一章：', 'Next: ')}${q.title}</a>` : `<a class="btn go" href="#/drill">${tr('全部学完了，去做混合练习', 'All done! Go try the mixed practice')}</a>`}` }));
    },
    labs: () => {
      main.innerHTML = EN ? `<h1>Speed lab</h1><p class="lead">All ${Object.keys(LABS).length} “slow vs. fast” experiments in one place. The code really runs in your browser. Watch the “vs. row above” column: it shows how many times more steps you get when the data grows. That's the doubling test from chapter 6.</p>` : `<h1>优化实验室</h1><p class="lead">全站 ${Object.keys(LABS).length} 组「慢 vs 快」。代码会在你的浏览器里真的执行。看「比上一行」：数据放大时，步数变了几倍，就是第 6 章的翻倍测试。</p>`;
      for (const c of CHAPTERS) { const ids = [...c.body.matchAll(/\{\{lab ([\w-]+)\}\}/g)].map(m => m[1]); ids.forEach(id => { const d = el('div'); d.append(el('p', { style: 'margin:36px 0 -14px', html: `<a href="#/c/${c.id}">${EN ? `Chapter ${c.n}: ${c.title}` : `第 ${c.n} 章 ${c.title}`}</a>` }), lab(LABS[id])); main.append(d); }); }
    },
    drill: () => { main.innerHTML = `${EN ? `<h1>Endless practice</h1><p class="lead">${Object.keys(GENS).length - 1} kinds of questions with random numbers, each with a full breakdown.</p>` : `<h1>无限练习</h1><p class="lead">${Object.keys(GENS).length - 1} 种题型，数字随机，每题都有完整拆解。</p>`}`; const sel = el('div', { class: 'row' }), slot = el('div'); const opts = [[tr('全部混合', 'Everything mixed'), ['*', ...Object.keys(GENS).filter(k => k !== 'mixedreview')], 1], ...[...new Set(CHAPTERS.map(c => c.part))].map(p => [p, ['*', ...CHAPTERS.filter(c => c.part === p).flatMap(c => c.gens).filter(g => g !== 'mixedreview')]])];
      const seg = el('div', { class: 'seg', role: 'group', 'aria-label': tr('范围', 'range') }); const go = i => { const d = driller(opts[i][1]); if (opts[i][2]) d.querySelector('.picker').remove(); slot.replaceChildren(d); }; opts.forEach(([t], i) => seg.append(el('button', { type: 'button', 'aria-pressed': String(!i), onclick: e => { [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); go(i); } }, t))); sel.append(seg); main.append(sel, slot); go(0); },
    wrong: () => { const L = CHAPTERS.flatMap(c => c.ex.filter(e => S.wrong[e.id]).map(e => [c, e])); main.innerHTML = `<h1>${tr('错题本', 'Mistakes')}</h1>${L.length ? `<p class="lead">${EN ? `${L.length === 1 ? 'This is an exercise' : `These are the ${L.length} exercises`} you got wrong or needed the steps for. Solve one on your own, without the steps, and it leaves the list.` : `这里有 ${L.length} 题，是你答错过或看过拆解的。不看拆解独立答对，就会自动移除。`}</p>` : `<p class="lead">${tr('目前是空的。答错或看过拆解的习题会自动收进来，隔天回来重做，效果最好。', 'Nothing here yet. Exercises you get wrong or need the steps for land here on their own. They work best if you redo them the next day.')}</p><p><a class="btn" href="#/">${tr('回首页选一章', 'Pick a chapter on the home page')}</a></p>`}`; L.forEach(([c, e], i) => main.append(card(e, { no: i + 1, from: c }))); },
    sheet: () => { main.innerHTML = `<h1>${tr('公式速查', 'Cheat sheet')}</h1>${block(PAGES.sheet)}`; },
    dict: () => { main.innerHTML = `<h1>${tr('符号字典', 'Symbol guide')}</h1>${block(PAGES.dict)}`; main.querySelectorAll('.tbl').forEach(t => t.classList.add('wide')); },
    404: () => { main.innerHTML = `<h1>${tr('找不到这一页', 'Page not found')}</h1><p><a href="#/">${tr('回首页', 'Back to the home page')}</a></p>`; }
  };
  function route(first) {
    const [, p = '', id] = location.hash.replace(/^#/, '').split('/'); if (location.hash && !location.hash.startsWith('#/')) return;
    (pages[p] || pages['404'])(id); drawSide(); const h = main.querySelector('h1'); document.title = (p ? h.textContent + ' · ' : '') + NAME;
    if (first !== true) { scrollTo({ top: 0, behavior: 'instant' }); main.focus({ preventScroll: true }); }
    const cur = side.querySelector('[aria-current]'); if (cur && side.offsetParent !== null) { const r = cur.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 20) side.scrollTop += r.top - innerHeight / 2; }
  }
  addEventListener('hashchange', route); route(true);
})();
