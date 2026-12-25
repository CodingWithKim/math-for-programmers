/* 页面、习题、实验室、进度 */
(function () {
  const { el, fmt, plot } = UI, { esc, inline } = MD, $ = s => document.querySelector(s), main = $('#main'), side = $('#side'), KEY = 'mfp.v1';
  let S = { done: {}, wrong: {}, last: null, lang: 'python' };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
  CHAPTERS.forEach((c, i) => { c.n = i + 1; const r = MD.render(c.body, c.id); c.html = r.html; c.ex = r.exercises; c.lab = (/\{\{lab ([\w-]+)\}\}/.exec(c.body) || [])[1]; c.plain = c.body.replace(/@@ex[\s\S]*?@@end/g, '').replace(/```[\s\S]*?```|\{\{.*?\}\}|:::\w*|[#*`>|$\\]/g, ' ').replace(/\s+/g, ' '); });
  const byId = Object.fromEntries(CHAPTERS.map(c => [c.id, c])), solved = c => c.ex.filter(e => S.done[e.id]).length, total = CHAPTERS.reduce((s, c) => s + c.ex.length, 0), allDone = () => CHAPTERS.reduce((s, c) => s + solved(c), 0);
  const block = t => MD.render(t, 'x').html;

  /* —— 目录 —— */
  let query = '';
  function drawSide() {
    const cur = location.hash || '#/', link = (h, n, t, p, extra) => `<li><a href="${h}"${cur === h ? ' aria-current="page"' : ''}><span class="n">${n}</span><span class="t">${t}${extra || ''}</span><span class="p">${p || ''}</span></a></li>`;
    const list = side.querySelector('.list'); let h = '';
    if (query) {
      const q = query.toLowerCase(), hit = CHAPTERS.map(c => { const T = (c.title + ' ' + c.en + ' ' + c.goal).toLowerCase().includes(q), i = c.plain.toLowerCase().indexOf(q); return T || i >= 0 ? [c, i] : null; }).filter(Boolean);
      h = hit.length ? `<h2>找到 ${hit.length} 章</h2><ul>${hit.map(([c, i]) => link('#/c/' + c.id, c.n, c.title, '', i >= 0 ? `<span class="snip">…${esc(c.plain.slice(Math.max(0, i - 12), i + 26))}…</span>` : '')).join('')}</ul>` : `<p class="empty" style="margin:12px 8px">没有找到「${esc(query)}」。换个词试试，例如「二分」「哈希」。</p>`;
    } else {
      let part = ''; const wrong = Object.keys(S.wrong).length;
      h = `<ul>${link('#/', '', '首页')}${link('#/labs', '', '优化实验室')}${link('#/drill', '', '无限练习')}${link('#/wrong', '', '错题本', wrong || '')}${link('#/sheet', '', '公式速查')}${link('#/dict', '', '符号字典')}</ul>`;
      for (const c of CHAPTERS) { if (c.part !== part) { h += `${part ? '</ul>' : ''}<h2>${c.part}</h2><ul>`; part = c.part; } const d = solved(c); h += link('#/c/' + c.id, c.n, c.title, d === c.ex.length ? '✓' : d ? `${d}/${c.ex.length}` : ''); }
      h += '</ul>';
    }
    list.innerHTML = h;
  }
  side.append(el('a', { class: 'brand', href: '#/' }, '程序员的数学作业本'), el('input', { type: 'search', placeholder: '搜索章节内容', 'aria-label': '搜索章节内容', oninput: e => { query = e.target.value.trim(); drawSide(); } }), el('div', { class: 'list' }), el('div', { class: 'foot' }, el('button', { type: 'button', class: 'btn', id: 'theme' })));
  const isDark = () => S.theme ? S.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches, themeBtn = $('#theme'), themeText = () => { themeBtn.textContent = isDark() ? '换成作业本（亮色）' : '换成黑板（暗色）'; };
  themeBtn.onclick = () => { S.theme = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = S.theme; save(); themeText(); }; themeText();
  const menu = $('#menu'), openMenu = o => { side.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); }; menu.onclick = () => openMenu(!side.classList.contains('open')); side.addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });

  /* —— 习题卡 —— */
  const LV = ['', '基础', '进阶', '挑战'], pickOne = a => a[Math.floor(Math.random() * a.length)];
  function card(ex, { no, label, onResult, from } = {}) {
    const box = el('section', { class: 'ex' }), fb = el('p', { class: 'fb', 'aria-live': 'polite' }), hintBox = el('div'), steps = el('ol', { class: 'steps' }), acts = el('div', { class: 'acts' }); let shown = 0, finished = false, hints = 0, peeked = false;
    if (no) box.append(el('span', { class: 'no', 'aria-hidden': 'true' }, String(no)));
    box.append(el('p', { class: 'lv', html: label || `${LV[ex.level]}${from ? `，来自 <a href="#/c/${from.id}">第 ${from.n} 章 ${from.title}</a>` : ''}${ex.id && S.done[ex.id] ? '，已答对' : ''}` }), el('div', { class: 'q', html: block(ex.q) }));
    const say = (ok, t) => { fb.className = 'fb ' + (ok ? 'good' : 'bad'); fb.innerHTML = t; };
    const result = ok => {
      if (ok && !finished) { finished = true; say(true, peeked ? '对了！不过你看过拆解，晚点再独立做一次会记得更牢。' : pickOne(['对了！', '完全正确。', '漂亮，就是这样。', '没错！'])); if (ex.id) { if (peeked) S.wrong[ex.id] = 1; else { S.done[ex.id] = 1; delete S.wrong[ex.id]; } } }
      else if (!ok) { if (ex.id && !S.done[ex.id]) S.wrong[ex.id] = 1; }
      save(); drawSide(); onResult && onResult(ok, peeked);
    };
    if (ex.options) {
      const wrap = el('div', { class: 'opts' }), order = ex.options.map(o => [Math.random(), o]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      order.forEach(o => { const b = el('button', { type: 'button', class: 'opt', html: inline(o.text), onclick: () => { if (o.ok) { b.classList.add('good');[...wrap.children].forEach(x => x.disabled = true); result(true); } else { b.classList.add('bad'); b.disabled = true; if (o.why) b.append(el('small', { html: inline(o.why) })); say(false, '这个不对，再想想。'); result(false); } } }); wrap.append(b); }); box.append(wrap);
    } else {
      const inp = el('input', { type: 'text', 'aria-label': '你的答案', placeholder: '你的答案', autocomplete: 'off', spellcheck: 'false' });
      box.append(el('form', { class: 'ans', onsubmit: e => { e.preventDefault(); if (!inp.value.trim()) { inp.focus(); return; } if (ex.answers.some(a => ex.strict ? String(a).replace(/\s/g, '') === inp.value.replace(/[\s()[\]]|^0b/g, '').replace(/，/g, ',') : MD.same(inp.value, a))) { inp.disabled = true; result(true); } else { const o = (ex.oops || []).find(o => MD.same(inp.value, o.a)); say(false, o ? inline(o.w) : '还不对。先看看提示，或拆解第一步。'); inp.select(); result(false); } } }, inp, el('button', { type: 'submit', class: 'btn go' }, '对答案')));
    }
    const bh = el('button', { type: 'button', class: 'btn', onclick: () => { hintBox.append(el('div', { class: 'hint', html: block(ex.hints[hints++]) })); if (hints >= ex.hints.length) bh.remove(); } }, '给我提示');
    const bs = el('button', { type: 'button', class: 'btn', onclick: () => reveal(1) }), ba = el('button', { type: 'button', class: 'btn', onclick: () => reveal(99) }, '全部展开');
    function reveal(k) { if (!finished) peeked = true; while (k-- && shown < ex.steps.length) { const s = ex.steps[shown++]; steps.append(el('li', { html: `<b>${inline(s.t)}</b>${block(s.b)}` })); } label2(); }
    function label2() { if (shown >= ex.steps.length) { bs.remove(); ba.remove(); } else bs.textContent = shown ? `拆解下一步（${shown}/${ex.steps.length}）` : '拆解第一步'; }
    label2(); if (ex.hints && ex.hints.length) acts.append(bh); acts.append(bs, ba); box.append(fb, hintBox, acts, steps); return box;
  }
  function driller(ids, compact) {
    const host = el('div'), slot = el('div'), score = el('span', { class: 'empty', 'aria-live': 'polite' }); let cur = ids[0], ok = 0, tried = 0;
    const next = focus => { const g = GENS[cur === '*' ? pickOne(ids.filter(x => x !== '*')) : cur], p = g.make(); let counted = false; const c = card({ q: p.q, options: p.opts && p.opts.map(o => ({ text: o[0], ok: o[1] })), answers: [String(p.a)], strict: p.text, steps: p.steps.map(([t, b]) => ({ t, b })), hints: [] }, { label: esc(g.name), onResult: (r, peek) => { if (counted) return; counted = true; tried++; if (r && !peek) ok++; score.textContent = `独立一次答对 ${ok} / ${tried} 题`; } });
      const nb = el('button', { type: 'button', class: 'btn', onclick: () => next(true) }, '换一题'); c.querySelector('.acts').append(nb); slot.replaceChildren(c); if (focus) (c.querySelector('input') || c.querySelector('.opt')).focus(); };
    const pk = el('div', { class: 'picker' }); if (ids.length > 1) ids.forEach(id => pk.append(el('button', { type: 'button', class: 'btn', 'aria-pressed': String(id === cur), onclick: e => { cur = id;[...pk.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); next(); } }, id === '*' ? '混合' : GENS[id].name)));
    host.append(pk, score, slot); next(); return host;
  }

  /* —— 实验室 —— */
  const dedent = s => { const L = s.split('\n'), m = Math.min(...L.slice(1).filter(l => l.trim()).map(l => /^ */.exec(l)[0].length)); return [L[0], ...L.slice(1).map(l => l.slice(m))].join('\n'); };
  function lab(l) {
    const O = t => MathLite.toMathML(`O(${t})`), fig = el('figure', { class: 'widget lab' }), code = el('div', { class: 'lab-code' }), out = el('div', { class: 'w-out', 'aria-live': 'polite' }), chart = el('div'), nl = l.nLabel || '数据量 n';
    const drawCode = () => { code.innerHTML = ['slow', 'fast'].map(k => `<div><p><span class="${k}">${k === 'slow' ? '慢' : '快'}</span>　${esc(l[k].name)}　${O(l[k].big)}</p>${MD.codeBlock(S.lang === 'js' ? dedent(l[k].js.toString()) : l[k].py, S.lang)}</div>`).join(''); };
    const seg = el('div', { class: 'seg', role: 'group', 'aria-label': '代码语言' }); [['python', 'Python'], ['js', 'JavaScript（实际执行）']].forEach(([v, t]) => seg.append(el('button', { type: 'button', 'data-v': v, 'aria-pressed': String(S.lang === v), onclick: () => { S.lang = v; save();[...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); drawCode(); } }, t)));
    const run = el('button', { type: 'button', class: 'btn go', onclick: async () => {
      run.disabled = true; run.textContent = '运行中…'; const R = []; chart.innerHTML = '';
      for (const n of l.ns) { await new Promise(r => setTimeout(r, 15)); const a = l.make(n), r = { n }; for (const k of ['slow', 'fast']) { const c = { n: 0 }, t = performance.now(); r['v' + k] = l[k].js(...a, c); r['t' + k] = performance.now() - t; r[k] = c.n; } R.push(r); table(R); }
      if (!l.noScale) plot(chart, { x: [0, l.ns[l.ns.length - 1]], y: [0, Math.max(...R.map(r => r.slow)) * 1.08], xn: nl, xl: nl, label: '步数对比', h: 240, series: [{ name: '慢', c: 2, dots: 1, pts: R.map(r => [r.n, r.slow]) }, { name: '快', c: 1, dots: 1, pts: R.map(r => [r.n, r.fast]) }] });
      run.disabled = false; run.textContent = '再跑一次';
    } }, '跑跑看');
    const ms = t => t < .1 ? '< 0.1' : fmt(+t.toFixed(1)), ratio = (R, i, k) => i ? `${fmt(R[i][k] / Math.max(1, R[i - 1][k]))} 倍` : '';
    function table(R) { const last = R[R.length - 1], same = R.every(r => JSON.stringify(r.vslow) === JSON.stringify(r.vfast)); out.innerHTML = `<div class="tbl"><table><thead><tr><th>${esc(nl)}</th><th>慢：步数</th><th>比上一行</th><th>快：步数</th><th>比上一行</th><th>慢 ms</th><th>快 ms</th></tr></thead><tbody>${R.map((r, i) => `<tr><td>${UI.zh(r.n)}</td><td>${r.slow.toLocaleString('en-US')}</td><td>${ratio(R, i, 'slow')}</td><td>${r.fast.toLocaleString('en-US')}</td><td>${ratio(R, i, 'fast')}</td><td>${ms(r.tslow)}</td><td>${ms(r.tfast)}</td></tr>`).join('')}</tbody></table></div><p>${same ? '两版答案完全相同。' : '两版答案不一致！'}最后一行的步数相差 <b>${fmt(last.slow / Math.max(1, last.fast))} 倍</b>。</p>${l.note ? `<p class="empty">${inline(l.note)}</p>` : ''}`; }
    fig.append(el('figcaption', { html: `<strong>实验室：${esc(l.title)}</strong><span>用到的数学：${esc(l.math)}</span>` }), el('div', { class: 'w-ctl' }, seg, run), code, out, chart); drawCode(); return fig;
  }
  const mount = root => root.querySelectorAll('.mount').forEach(m => { const { widget, lab: b } = m.dataset; try { if (widget) W[widget](m); else m.append(lab(LABS[b])); } catch (e) { console.error(widget || b, e); m.textContent = '这个互动组件加载失败了。'; } });

  /* —— 各页面 —— */
  const drop = c => { const l = LABS[c.lab]; return l ? `<span class="drop"><s>${MathLite.toMathML(`O(${l.slow.big})`)}</s> → <em>${MathLite.toMathML(`O(${l.fast.big})`)}</em></span><small>${esc(l.title.replace(/^案例.：/, ''))}</small>` : ''; };
  const pages = {
    '': () => {
      const n = allDone(), c = byId[S.last] || CHAPTERS[0], start = !S.last; let part = '', rows = '';
      for (const c of CHAPTERS) { if (c.part !== part) { rows += `<tr><th colspan="3" style="padding-top:30px;font-size:17px">${c.part}</th></tr>`; part = c.part; } const d = solved(c); rows += `<tr><td><a href="#/c/${c.id}">${c.n}. ${c.title}</a><small>${c.goal}</small></td><td>${drop(c)}</td><td class="st">${d === c.ex.length ? '✓ 完成' : `${d}/${c.ex.length} 题`}</td></tr>`; }
      main.innerHTML = `<h1>从零开始，把数学变成更快的代码</h1><p class="lead">${CHAPTERS.length} 章，从「Σ 就是 for 循环」讲到梯度下降。每章都做两件事：先用大白话教会你一个数学概念，再用它把一段慢代码变快，当场跑给你看。</p><p>不需要任何数学基础，会写一点代码就行。</p><div class="row"><a class="btn go" href="#/c/${c.id}">${start ? '从第 1 章开始' : `继续第 ${c.n} 章：${c.title}`}</a><a class="btn" href="#/labs">先逛逛优化实验室</a></div>
      <p style="margin:22px 0 6px">已独立答对 ${n} / ${total} 题</p><div class="bar" role="progressbar" aria-label="总进度" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}"><i style="width:${n / total * 100}%"></i></div>
      <h2>怎么学最有效</h2><ol><li><strong>按顺序来</strong>，后面的章节会用到前面的。每次学一章就好，大约半小时。</li><li><strong>拿纸笔跟着算</strong>。「手算一遍」的格子区，先自己做再对照。</li><li><strong>做题卡住很正常</strong>。先看提示，再一步步拆解。看过拆解的题会进错题本，隔天独立重做一次。</li></ol>
      <h2>学习路线，以及每章能帮你优化什么</h2><div class="tbl wide"><table class="road"><tbody>${rows}</tbody></table></div>`;
    },
    c: id => {
      const c = byId[id]; if (!c) return pages['404'](); S.last = id; save();
      main.innerHTML = `<span class="num" aria-hidden="true">${c.n}</span><h1>${c.title}</h1><p class="meta">${c.en}，约 ${c.mins} 分钟。学完你会：<b>${c.goal}</b></p>`; main.append(...el('div', { html: c.html }).childNodes); mount(main);
      main.append(el('h2', { id: 'ex' }, '习题'), el('p', {}, `${c.ex.length} 题，每题都有提示和逐步拆解。分数可以写成 3/4，次方可以写成 2^10。`), ...c.ex.map((e, i) => card(e, { no: i + 1 })));
      main.append(el('h2', {}, '还想多练？'), el('p', {}, '这里的题目数字是随机生成的，练不完。'), driller(c.gens));
      const p = CHAPTERS[c.n - 2], q = CHAPTERS[c.n]; main.append(el('div', { class: 'next', html: `${p ? `<a class="btn" href="#/c/${p.id}">上一章：${p.title}</a>` : '<span></span>'}${q ? `<a class="btn go" href="#/c/${q.id}">下一章：${q.title}</a>` : '<a class="btn go" href="#/drill">全部学完了，去做混合练习</a>'}` }));
    },
    labs: () => {
      main.innerHTML = `<h1>优化实验室</h1><p class="lead">全站 ${Object.keys(LABS).length} 组「慢 vs 快」。代码会在你的浏览器里真的执行。看「比上一行」：数据放大时，步数变了几倍，就是第 6 章的翻倍测试。</p>`;
      for (const c of CHAPTERS) { const ids = [...c.body.matchAll(/\{\{lab ([\w-]+)\}\}/g)].map(m => m[1]); ids.forEach(id => { const d = el('div'); d.append(el('p', { style: 'margin:36px 0 -14px', html: `<a href="#/c/${c.id}">第 ${c.n} 章 ${c.title}</a>` }), lab(LABS[id])); main.append(d); }); }
    },
    drill: () => { main.innerHTML = `<h1>无限练习</h1><p class="lead">${Object.keys(GENS).length - 1} 种题型，数字随机，每题都有完整拆解。</p>`; const sel = el('div', { class: 'row' }), slot = el('div'); const opts = [['全部混合', ['*', ...Object.keys(GENS).filter(k => k !== 'mixedreview')], 1], ...[...new Set(CHAPTERS.map(c => c.part))].map(p => [p, ['*', ...CHAPTERS.filter(c => c.part === p).flatMap(c => c.gens).filter(g => g !== 'mixedreview')]])];
      const seg = el('div', { class: 'seg', role: 'group', 'aria-label': '范围' }); const go = i => { const d = driller(opts[i][1]); if (opts[i][2]) d.querySelector('.picker').remove(); slot.replaceChildren(d); }; opts.forEach(([t], i) => seg.append(el('button', { type: 'button', 'aria-pressed': String(!i), onclick: e => { [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); go(i); } }, t))); sel.append(seg); main.append(sel, slot); go(0); },
    wrong: () => { const L = CHAPTERS.flatMap(c => c.ex.filter(e => S.wrong[e.id]).map(e => [c, e])); main.innerHTML = `<h1>错题本</h1>${L.length ? `<p class="lead">这里有 ${L.length} 题，是你答错过或看过拆解的。不看拆解独立答对，就会自动移除。</p>` : '<p class="lead">目前是空的。答错或看过拆解的习题会自动收进来，隔天回来重做，效果最好。</p><p><a class="btn" href="#/">回首页选一章</a></p>'}`; L.forEach(([c, e], i) => main.append(card(e, { no: i + 1, from: c }))); },
    sheet: () => { main.innerHTML = `<h1>公式速查</h1>${block(PAGES.sheet)}`; },
    dict: () => { main.innerHTML = `<h1>符号字典</h1>${block(PAGES.dict)}`; main.querySelectorAll('.tbl').forEach(t => t.classList.add('wide')); },
    404: () => { main.innerHTML = '<h1>找不到这一页</h1><p><a href="#/">回首页</a></p>'; }
  };
  function route(first) {
    const [, p = '', id] = location.hash.replace(/^#/, '').split('/'); if (location.hash && !location.hash.startsWith('#/')) return;
    (pages[p] || pages['404'])(id); drawSide(); const h = main.querySelector('h1'); document.title = (p ? h.textContent + ' · ' : '') + '程序员的数学作业本';
    if (first !== true) { scrollTo({ top: 0, behavior: 'instant' }); main.focus({ preventScroll: true }); }
    const cur = side.querySelector('[aria-current]'); if (cur && side.offsetParent !== null) { const r = cur.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 20) side.scrollTop += r.top - innerHeight / 2; }
  }
  addEventListener('hashchange', route); route(true);
})();
