/* 互动图。每个 W.xxx = (el) => {...} 把自己画进 el。 */
(function (root) {
  const W = {}, esc = MD.esc, $m = t => MathLite.toMathML(t, false), $M = t => MathLite.toMathML(t, true);
  const el = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); }
    for (const c of kids.flat()) if (c != null) e.append(c); return e;
  };
  const fmt = x => { if (!isFinite(x)) return '∞'; const a = Math.abs(x); if (a >= 1e16) return x.toExponential(1).replace('e+', '×10^').replace(/\^(\d+)/, (_, d) => [...d].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')); if (a >= 1e4) return Math.round(x).toLocaleString('en-US'); return String(+x.toFixed(a < 1 ? 3 : 2)); };
  const zh = x => x < 1e4 ? fmt(x) : x < 1e8 ? `${+(x / 1e4).toFixed(1)} 万` : x < 1e12 ? `${+(x / 1e8).toFixed(1)} 亿` : x < 1e16 ? `${+(x / 1e12).toFixed(1)} 万亿` : fmt(x);
  const dur = s => s < 1e-6 ? '一瞬间' : s < 1e-3 ? `${fmt(s * 1e6)} 微秒` : s < 1 ? `${fmt(s * 1e3)} 毫秒` : s < 60 ? `${fmt(s)} 秒` : s < 3600 ? `${fmt(s / 60)} 分钟` : s < 86400 ? `${fmt(s / 3600)} 小时` : s < 3.15e7 ? `${fmt(s / 86400)} 天` : s < 3.15e17 ? `${zh(s / 3.15e7)} 年` : '比宇宙年龄还久';

  /* 组件骨架：标题 + 控件 + 图 + 说明 */
  function frame(host, title, tip) {
    const ctl = el('div', { class: 'w-ctl' }), view = el('div', { class: 'w-view' }), out = el('div', { class: 'w-out', 'aria-live': 'polite' });
    host.append(el('figure', { class: 'widget' }, el('figcaption', {}, el('strong', {}, title), tip ? el('span', {}, tip) : null), ctl, view, out));
    const f = { ctl, view, out, draw: () => { } };
    f.slider = (label, min, max, value, o = {}) => {
      const show = o.fmt || (v => v), b = el('output', {}, String(show(value)));
      const inp = el('input', { type: 'range', min, max, step: o.step || 1, value, 'aria-label': label, oninput: () => { s.v = +inp.value; b.textContent = show(s.v); f.draw(); } });
      const s = { v: value, set(v) { s.v = v; inp.value = v; b.textContent = show(v); }, inp }; ctl.append(el('label', { class: 'w-slider' }, el('span', {}, label), inp, b)); return s;
    };
    f.choice = (label, opts, value) => {
      const s = { v: value }, g = el('div', { class: 'seg', role: 'group', 'aria-label': label });
      opts.forEach(([v, t]) => g.append(el('button', { type: 'button', 'aria-pressed': String(v === value), onclick: e => { s.v = v;[...g.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); f.draw(); } }, t)));
      ctl.append(g); return s;
    };
    f.button = (t, fn) => { const b = el('button', { type: 'button', class: 'btn', onclick: fn }, t); ctl.append(b); return b; };
    return f;
  }
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label || '')}">${body}</svg>`;
  const C = i => `var(--s${i})`;

  /* 折线图：十字线 + 提示框 + 末端标签 */
  function plot(host, o) {
    const w = 640, h = o.h || 300, L = 58, R = o.labels === false ? 16 : 96, T = 14, B = 38, [x0, x1] = o.x, [y0, y1] = o.y;
    const X = v => L + (v - x0) / (x1 - x0) * (w - L - R), Y = v => h - B - (v - y0) / (y1 - y0) * (h - T - B);
    const ticks = (a, b, n) => { const raw = (b - a) / n, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 5, 10].map(k => k * p).find(k => k >= raw), r = []; for (let v = Math.ceil(a / s) * s; v <= b + s * 1e-6; v += s) r.push(+v.toPrecision(10)); return r; };
    let g = '';
    for (const v of ticks(y0, y1, 5)) g += `<line class="grid" x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="tick" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${zh2(v)}</text>`;
    for (const v of ticks(x0, x1, 6)) g += `<text class="tick" x="${X(v)}" y="${h - B + 18}" text-anchor="middle">${zh2(v)}</text>`;
    const zy = y0 < 0 && y1 > 0 ? 0 : y0; g += `<line class="axis" x1="${L}" x2="${w - R}" y1="${Y(zy)}" y2="${Y(zy)}"/>`;
    if (x0 < 0 && x1 > 0) g += `<line class="axis" x1="${X(0)}" x2="${X(0)}" y1="${T}" y2="${h - B}"/>`;
    if (o.xl) g += `<text class="tick" x="${(L + w - R) / 2}" y="${h - 4}" text-anchor="middle">${esc(o.xl)}</text>`;
    const id = 'c' + Math.random().toString(36).slice(2); g += `<clipPath id="${id}"><rect x="${L}" y="${T}" width="${w - L - R}" height="${h - T - B}"/></clipPath><g clip-path="url(#${id})">${o.under ? o.under(X, Y) : ''}`;
    const ends = [];
    o.series.forEach((s, k) => {
      const pts = s.pts || Array.from({ length: 161 }, (_, i) => { const x = x0 + (x1 - x0) * i / 160; return [x, s.fn(x)]; });
      g += `<path fill="none" stroke="${C(s.c || k + 1)}" stroke-width="2" ${s.dash ? 'stroke-dasharray="5 4"' : ''} d="${pts.filter(p => isFinite(p[1])).map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Math.max(-4e3, Math.min(4e3, Y(p[1]))).toFixed(1)}`).join('')}"/>`;
      if (s.dots) g += pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" fill="${C(s.c || k + 1)}" class="ring"/>`).join('');
      const inside = pts.filter(p => p[1] <= y1 && p[1] >= y0), last = inside[inside.length - 1]; if (last) ends.push({ s, k, x: X(last[0]), y: Y(last[1]) });
    });
    g += (o.over ? o.over(X, Y) : '') + '</g>';
    if (R > 50) { // 冲出顶部的曲线，标签放在离开处的右侧；其余放在右缘，彼此错开
      ends.sort((a, b) => a.y - b.y); let prev = -99, tops = [];
      for (const e of ends) { const top = e.x < w - R - 6; let y = Math.max(e.y + 4, T + 9); if (top) { const lx = Math.min(e.x + 8, w - 60); while (tops.some(([tx, ty]) => Math.abs(tx - lx) < 46 && Math.abs(ty - y) < 14)) y += 15; tops.push([lx, y]); } else { y = Math.max(y, prev + 15); prev = y; } g += `<text class="lab" x="${(top ? Math.min(e.x + 8, w - 60) : w - R + 8).toFixed(1)}" y="${y.toFixed(1)}">${esc(e.s.name)}</text>`; }
    }
    host.innerHTML = (o.series.length > 1 ? `<div class="legend">${o.series.map((s, k) => `<span><i style="background:${C(s.c || k + 1)}"></i>${esc(s.name)}</span>`).join('')}</div>` : '') + `<div class="plot">${svg(w, h, g + '<line class="cross" y1="' + T + '" y2="' + (h - B) + '" visibility="hidden"/>', o.label)}<div class="tip" hidden></div></div>`;
    const S = host.querySelector('svg'), tip = host.querySelector('.tip'), cross = S.querySelector('.cross');
    S.addEventListener('pointermove', ev => {
      const r = S.getBoundingClientRect(), px = (ev.clientX - r.left) * w / r.width; let x = x0 + (px - L) / (w - L - R) * (x1 - x0);
      if (x < x0 || x > x1) { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); return; }
      if (o.series[0].pts && o.series[0].dots) x = o.series[0].pts.reduce((a, p) => Math.abs(p[0] - x) < Math.abs(a - x) ? p[0] : a, o.series[0].pts[0][0]);
      else if (o.int) x = Math.round(x);
      cross.setAttribute('visibility', 'visible'); cross.setAttribute('x1', X(x)); cross.setAttribute('x2', X(x));
      tip.hidden = false; tip.innerHTML = `<b>${esc(o.xn || 'x')} = ${fmt(x)}</b>` + o.series.map((s, k) => { const v = s.fn ? s.fn(x) : (s.pts.find(p => p[0] === x) || [])[1]; return v == null ? '' : `<span><i style="background:${C(s.c || k + 1)}"></i>${esc(s.name)}：${zh(v)}</span>`; }).join('');
      const left = X(x) / w * r.width; tip.style.left = Math.max(0, left > r.width / 2 ? left - tip.offsetWidth - 10 : left + 10) + 'px';
    });
    S.addEventListener('pointerleave', () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); });
  }
  const zh2 = v => Math.abs(v) >= 1e4 ? zh(v) : fmt(v);

  /* ———— 打地基 ———— */
  W.sigma = host => {
    const f = frame(host, 'Σ 就是 for 循环', '改改起点、终点和每圈要加的东西');
    const a = f.slider('起点', 0, 5, 1), b = f.slider('终点', 1, 10, 4);
    const k = f.choice('每圈加什么', [['i', 'i'], ['sq', 'i²'], ['odd', '2i − 1'], ['two', '2（常数）']], 'sq');
    const D = { i: ['i', i => i, 'i'], sq: ['i^2', i => i * i, 'i ** 2'], odd: ['(2i - 1)', i => 2 * i - 1, '2 * i - 1'], two: ['2', () => 2, '2'] };
    f.draw = () => {
      const [t, fn, code] = D[k.v], xs = []; for (let i = a.v; i <= b.v; i++) xs.push(i);
      let run = 0; const s = xs.reduce((q, i) => q + fn(i), 0);
      f.view.innerHTML = `<div class="two"><div class="eq">${$M(`\\sum_{i=${a.v}}^{${b.v}} ${t} = ${s}`)}</div>${MD.codeBlock(`total = 0\nfor i in range(${a.v}, ${b.v} + 1):\n    total += ${code}\n# total == ${s}`, 'python')}</div>` +
        (xs.length ? `<div class="tbl"><table><thead><tr><th>圈</th>${xs.map((_, i) => `<td>${i + 1}</td>`).join('')}</tr></thead><tbody><tr><th>i</th>${xs.map(i => `<td>${i}</td>`).join('')}</tr><tr><th>这圈加</th>${xs.map(i => `<td>${fn(i)}</td>`).join('')}</tr><tr><th>目前总和</th>${xs.map(i => `<td>${run += fn(i)}</td>`).join('')}</tr></tbody></table></div>` : '');
      f.out.textContent = xs.length ? `一共跑 ${b.v} − ${a.v} + 1 = ${xs.length} 圈。` : '起点比终点大，一圈都没跑，总和就是初始值 0。';
    }; f.draw();
  };
  W.amdahl = host => {
    const f = frame(host, 'Amdahl 定律计算器', '优化一部分，整体能快多少？'), p = f.slider('这部分占总时间', 5, 99, 60, { fmt: v => v + '%' }), s = f.slider('把它加速', 1, 100, 10, { fmt: v => v + ' 倍' });
    f.draw = () => {
      const rest = 100 - p.v, now = p.v / s.v, tot = rest + now, W0 = 600, bar = (y, a, b, t) => `<text class="tick" x="0" y="${y - 6}">${t}</text><rect x="0" y="${y}" width="${a * W0 / 100}" height="26" rx="4" fill="var(--mute)"/><rect x="${a * W0 / 100 + 2}" y="${y}" width="${Math.max(2, b * W0 / 100 - 2)}" height="26" rx="4" fill="${C(1)}"/>`;
      f.view.innerHTML = `<div class="legend"><span><i style="background:var(--mute)"></i>没优化的部分</span><span><i style="background:${C(1)}"></i>优化的部分</span></div>` + svg(604, 116, bar(22, rest, p.v, '优化前：100 秒') + bar(80, rest, now, `优化后：${fmt(tot)} 秒`), '优化前后时间对比');
      f.out.innerHTML = `整体加速 <b>${fmt(100 / tot)} 倍</b>。就算把这部分变成 0 秒，上限也只有 <b>${fmt(100 / rest)} 倍</b>。`;
    }; f.draw();
  };
  W.doubling = host => {
    const f = frame(host, '一张纸对折 n 次有多厚？', '纸厚 0.1 毫米，每折一次就翻倍'), n = f.slider('对折次数', 0, 50, 10);
    const M = [[.0001, '一张纸'], [.01, '一本厚书'], [1.7, '一个人的身高'], [30, '十层楼'], [828, '哈利法塔'], [8849, '珠穆朗玛峰'], [4e5, '国际空间站的高度'], [3.84e8, '地球到月球'], [1.496e11, '地球到太阳']];
    f.draw = () => { const m = 1e-4 * 2 ** n.v, near = M.filter(x => x[0] <= m * 1.0001).pop() || M[0], len = m < 1e-2 ? fmt(m * 1000) + ' 毫米' : m < 1 ? fmt(m * 100) + ' 厘米' : m < 1000 ? fmt(m) + ' 米' : zh(m / 1000) + ' 公里';
      f.view.innerHTML = `<div class="big">${$m(`2^{${n.v}}`)} = ${2 ** n.v < 1e16 ? (2 ** n.v).toLocaleString('en-US') : fmt(2 ** n.v)}<small>厚度约 ${len}，已经达到或超过「${near[1]}」</small></div>`;
      f.out.innerHTML = `如果这是一个暴力算法，每秒做一亿步，要跑 <b>${dur(2 ** n.v / 1e8)}</b>。`; }; f.draw();
  };
  W.halving = host => {
    const f = frame(host, '砍半实验', '拖动 n，数一数要砍几次'), e = f.slider('n', 1, 30, 6, { step: .1, fmt: v => fmt(Math.floor(2 ** v)) });
    f.draw = () => { const n = Math.floor(2 ** e.v); let m = n, seq = [n]; while (m > 1) { m >>= 1; seq.push(m); } const k = seq.length - 1;
      f.view.innerHTML = `<div class="chips">${seq.map((x, i) => `<span class="chip${i === seq.length - 1 ? ' on' : ''}">${fmt(x)}</span>`).join('<span class="arr">→</span>')}</div>`;
      f.out.innerHTML = `砍了 <b>${k}</b> 次。${$m(`\\log_2`)} ${fmt(n)} ≈ ${fmt(Math.log2(n))}。线性扫描要 ${zh(n)} 步，二分最多只要 ${k + 1} 步。`; }; f.draw();
  };
  /* ———— 代数 ———— */
  W.balance = host => {
    const f = frame(host, '天平解方程', '目标：让 x 单独留在左边。每个操作都会同时作用在两边'); let a, b, c, log;
    const reset = () => { const x = 2 + Math.floor(Math.random() * 7); a = 2 + Math.floor(Math.random() * 4); b = 1 + Math.floor(Math.random() * 9); c = a * x + b; log = []; f.draw(); };
    const side = () => `${a === 1 ? '' : a}x${b ? (b > 0 ? ' + ' + b : ' - ' + -b) : ''}`, op = (t, fn) => () => { log.push(`${side()} = ${c}　→　${t}`); fn(); f.draw(); };
    f.draw = () => { f.ctl.innerHTML = ''; const step = [1, 5].flatMap(k => [[`两边 − ${k}`, () => { b -= k; c -= k; }], [`两边 + ${k}`, () => { b += k; c += k; }]]); step.forEach(([t, fn]) => f.button(t, op(t, fn)));
      if (a > 1) { const ok = b % a === 0 && c % a === 0, k = a; const B = f.button(`两边 ÷ ${k}`, op(`两边 ÷ ${k}`, () => { b /= k; c /= k; a = 1; })); B.disabled = !ok; B.title = ok ? '' : '现在除会出现分数，先把常数移走'; } f.button('换一题', reset);
      const done = a === 1 && b === 0; f.view.innerHTML = `<div class="big">${$m(side() + ' = ' + c)}</div>${log.length ? `<ol class="log">${log.map(l => `<li>${esc(l)}</li>`).join('')}</ol>` : ''}`; f.out.innerHTML = done ? `<b>解出来了：x = ${c}</b>。代回原式验算一下吧。` : '提示：先处理加减，再处理乘除（倒着脱衣服）。'; }; reset();
  };
  W.crossover = host => {
    const f = frame(host, '哪个算法更快？找分界点', 'A 简单但增长快，B 有准备成本但增长慢'), c = f.slider('B 每步的系数', 1, 40, 8), d = f.slider('B 的固定开销', 0, 2000, 300, { step: 50 });
    f.draw = () => { const A = n => n * n, B = n => c.v * n * Math.log2(Math.max(n, 1)) + d.v; let k = 1; while (A(k) <= B(k) && k < 2000) k++; const m = Math.max(40, k * 1.6);
      plot(f.view, { x: [0, m], y: [0, A(m)], int: true, xn: 'n', xl: '数据量 n', label: '两个算法的步数', series: [{ name: 'A：n²', fn: A }, { name: 'B', fn: B }], over: (X, Y) => `<circle class="ring" cx="${X(k)}" cy="${Y(A(k))}" r="6" fill="var(--ink)"/>` });
      f.out.innerHTML = `从 <b>n = ${k}</b> 开始，B（${c.v}·n·log₂n + ${d.v}）比 A 更快。数据更少时，用简单的 A 就好。`; }; f.draw();
  };
  W.funcplot = host => {
    const f = frame(host, '函数形状', '拖动系数，看图像怎么变'), a = f.slider('a（x² 的系数）', -3, 3, 0, { step: .5 }), b = f.slider('b（斜率）', -6, 6, 2), c = f.slider('c（起点）', -8, 8, 1);
    f.draw = () => { const F = x => a.v * x * x + b.v * x + c.v, vx = -b.v / (2 * a.v), v = a.v !== 0;
      plot(f.view, { x: [-6, 6], y: [-12, 12], labels: false, label: '函数图像', series: [{ name: 'y', fn: F }], over: (X, Y) => `<circle class="ring" cx="${X(0)}" cy="${Y(c.v)}" r="5.5" fill="${C(2)}"/>` + (v ? `<circle class="ring" cx="${X(vx)}" cy="${Y(F(vx))}" r="5.5" fill="${C(3)}"/>` : '') });
      const sg = (n, t) => n === 0 ? '' : (n < 0 ? ' - ' : ' + ') + (Math.abs(n) === 1 && t ? '' : Math.abs(n)) + t;
      f.out.innerHTML = $m('y = ' + ((v ? (a.v === 1 ? '' : a.v === -1 ? '-' : a.v) + 'x^2' : '') + sg(b.v, 'x') + sg(c.v, '') || '0').replace(/^ \+ /, '')) + `。橙点是截距 (0, ${c.v})` + (v ? `，绿点是顶点 (${fmt(vx)}, ${fmt(F(vx))})，开口朝${a.v > 0 ? '上，是最低点' : '下，是最高点'}。` : `。a = 0，所以是直线，x 每加 1，y 加 ${b.v}。`); }; f.draw();
  };
  W.gauss = host => {
    const f = frame(host, '为什么是 n(n+1)/2', '两个一样的楼梯，刚好拼成一个长方形'), n = f.slider('n', 1, 12, 5);
    f.draw = () => { const s = 22; let g = ''; for (let r = 0; r < n.v; r++) for (let k = 0; k <= n.v; k++) g += `<rect x="${k * s + 1}" y="${r * s + 1}" width="${s - 2}" height="${s - 2}" rx="3" fill="${k <= r ? C(1) : 'var(--mute)'}"/>`;
      f.view.innerHTML = `<div style="max-width:${(n.v + 1) * s * 1.2}px">${svg((n.v + 1) * s, n.v * s, g, '楼梯拼成长方形')}</div>`;
      f.out.innerHTML = `长方形有 ${n.v} 行、${n.v + 1} 列，共 ${n.v * (n.v + 1)} 格。蓝色楼梯是一半：1 + … + ${n.v} = <b>${n.v * (n.v + 1) / 2}</b>。`; }; f.draw();
  };
  /* ———— 离散 ———— */
  W.truth = host => {
    const f = frame(host, '真值表：这两个条件等价吗？', '可以用 p、q、r、and、or、not、!=、== 和括号'); let A = 'not (p and q)', B = 'not p or not q';
    const comp = s => { const t = s.match(/\s+|and\b|or\b|not\b|[pqr]\b|[()]|!=|==/g) || []; if (!s.trim() || t.join('') !== s) throw 0; return new Function('p', 'q', 'r', 'return !!(' + t.map(x => ({ and: '&&', or: '||', not: '!', '!=': '!==', '==': '===' })[x] || x).join('') + ')'); };
    const mk = (l, get, set) => { const i = el('input', { type: 'text', value: get, spellcheck: 'false', 'aria-label': l, oninput: () => { set(i.value); f.draw(); } }); f.ctl.append(el('label', { class: 'w-text' }, l, i)); return i; };
    const ia = mk('甲', A, v => A = v), ib = mk('乙', B, v => B = v);
    [['De Morgan', 'not (p and q)', 'not p or not q'], ['逆否命题', 'not p or q', 'not (not q) or not p'], ['常见错误', 'not (p or q)', 'not p or not q'], ['分配律', 'p and (q or r)', '(p and q) or (p and r)']].forEach(([t, x, y]) => f.button(t, () => { ia.value = A = x; ib.value = B = y; f.draw(); }));
    f.draw = () => { let a, b; try { a = comp(A); b = comp(B); a(0, 0, 0); b(0, 0, 0); } catch { f.view.innerHTML = ''; f.out.textContent = '这个式子还不完整，检查一下括号和单词。'; return; }
      const vs = [...'pqr'].filter(v => new RegExp(`\\b${v}\\b`).test(A + ' ' + B)); let same = true; const rows = Array.from({ length: 2 ** vs.length }, (_, i) => { const m = {}; vs.forEach((v, k) => m[v] = !(i >> (vs.length - 1 - k) & 1)); const x = a(m.p, m.q, m.r), y = b(m.p, m.q, m.r); if (x !== y) same = false; return `<tr class="${x !== y ? 'diff' : ''}">${vs.map(v => `<td>${m[v] ? '真' : '假'}</td>`).join('')}<td>${x ? '真' : '假'}</td><td>${y ? '真' : '假'}</td><td>${x === y ? '一样' : '不同'}</td></tr>`; });
      f.view.innerHTML = `<div class="tbl"><table><thead><tr>${vs.map(v => `<th>${v}</th>`).join('')}<th>甲</th><th>乙</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`; f.out.innerHTML = same ? '<b>等价</b>：每一行都相同，代码里可以放心互换。' : '<b>不等价</b>：标红的行就是反例。'; }; f.draw();
  };
  W.venn = host => {
    const f = frame(host, '集合运算', '点数字，切换它在哪个集合：都不在 → A → B → 两个都在'), st = [1, 1, 1, 3, 3, 2, 2, 0], op = f.choice('运算', [['u', 'A ∪ B'], ['i', 'A ∩ B'], ['d', 'A ∖ B'], ['x', '只在一边']], 'i');
    const T = { u: s => s > 0, i: s => s === 3, d: s => s === 1, x: s => s === 1 || s === 2 }, N = { u: '并集（在 A 或在 B）', i: '交集（两边都有）', d: '差集（在 A 但不在 B）', x: '对称差（XOR）' };
    f.draw = () => { const on = T[op.v], pos = { 1: 110, 3: 220, 2: 330, 0: 440 }, cnt = { 0: 0, 1: 0, 2: 0, 3: 0 }; let g = `<circle cx="160" cy="110" r="96" fill="${C(1)}" fill-opacity=".16" stroke="${C(1)}" stroke-width="2"/><circle cx="280" cy="110" r="96" fill="${C(2)}" fill-opacity=".16" stroke="${C(2)}" stroke-width="2"/><text class="lab" x="72" y="24">A</text><text class="lab" x="360" y="24">B</text>`;
      st.forEach((s, i) => { const k = cnt[s]++, x = pos[s] + (k % 2 ? 24 : -14), y = 58 + k * 26 - (k % 2) * 6; g += `<g class="tok${on(s) ? ' on' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="数字 ${i + 1}"><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 5}" text-anchor="middle">${i + 1}</text></g>`; });
      f.view.innerHTML = svg(490, 262, g, '韦恩图'); f.view.querySelectorAll('.tok').forEach(t => { const go = () => { const i = +t.dataset.i; st[i] = (st[i] + 1) % 4; f.draw(); f.view.querySelector(`[data-i="${i}"]`).focus(); }; t.onclick = go; t.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
      const S = fn => st.map((s, i) => fn(s) ? i + 1 : 0).filter(Boolean), a = S(s => s & 1), b = S(s => s & 2), u = S(s => s), i = S(s => s === 3); f.out.innerHTML = `${N[op.v]} = {${S(on).join(', ')}}。容斥：${a.length} + ${b.length} − ${i.length} = ${u.length}，正好是并集的大小。`; }; f.draw();
  };
  W.bits = host => {
    const f = frame(host, '8 个开关', '点每一位切换 0 和 1'); let n = 13; const set = v => { n = v & 255; f.draw(); };
    [['x << 1', () => set(n << 1)], ['x >> 1', () => set(n >> 1)], ['x & (x − 1)', () => set(n & (n - 1))], ['~x', () => set(~n)], ['x ^ 15', () => set(n ^ 15)], ['x + 1', () => set(n + 1)]].forEach(([t, g]) => f.button(t, g));
    f.draw = () => { f.view.innerHTML = `<div class="bits">${[7, 6, 5, 4, 3, 2, 1, 0].map(k => `<button type="button" data-k="${k}" aria-pressed="${!!(n >> k & 1)}" aria-label="第 ${k} 位，值 ${1 << k}"><b>${n >> k & 1}</b><small>${1 << k}</small></button>`).join('')}</div>`;
      f.view.querySelectorAll('button').forEach(b => b.onclick = () => { const k = b.dataset.k; set(n ^ (1 << k)); f.view.querySelector(`[data-k="${k}"]`).focus(); }); const on = [7, 6, 5, 4, 3, 2, 1, 0].filter(k => n >> k & 1);
      f.out.innerHTML = `${on.length ? on.map(k => 1 << k).join(' + ') : 0} = <b>${n}</b>。十六进制 0x${n.toString(16).toUpperCase().padStart(2, '0')}；当成有符号 8 位是 ${n > 127 ? n - 256 : n}；当成集合是 {${on.reverse().join(', ')}}。`; }; f.draw();
  };
  W.invariant = host => {
    const f = frame(host, '插入排序的不变量', '蓝色区永远是排好序的'); let a, i;
    const reset = () => { a = Array.from({ length: 8 }, () => 1 + Math.floor(Math.random() * 20)); i = 1; f.draw(); }, nx = f.button('下一圈', () => { if (i < a.length) { const x = a[i]; let j = i - 1; while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; } a[j + 1] = x; i++; f.draw(); } }); f.button('重来', reset);
    f.draw = () => { nx.disabled = i >= a.length; f.view.innerHTML = svg(480, 150, a.map((v, k) => `<rect x="${k * 60 + 6}" y="${124 - v * 5.4}" width="46" height="${v * 5.4}" rx="4" fill="${k < i ? C(1) : 'var(--mute)'}"/><text class="tick" x="${k * 60 + 29}" y="142" text-anchor="middle">${v}</text>`).join(''), '数组');
      f.out.innerHTML = i < a.length ? `不变量：前 ${i} 个（${a.slice(0, i).join(' ≤ ')}）有序。下一圈把 <b>${a[i]}</b> 插进正确位置，不变量仍会成立。` : '<b>循环结束</b>：前 8 个有序，也就是整个数组有序。证明完成。'; }; reset();
  };
  W.choose = host => {
    const f = frame(host, '排列还是组合？', '全部列出来看'), n = f.slider('n 个人', 2, 5, 4), k = f.slider('选 k 个', 1, 4, 2);
    f.draw = () => { if (k.v > n.v) k.set(n.v); const P = [...'ABCDE'].slice(0, n.v), groups = {}; (function go(c) { if (c.length === k.v) { (groups[[...c].sort().join('')] ||= []).push(c.join('')); return; } for (const p of P) if (!c.includes(p)) go([...c, p]); })([]); const G = Object.values(groups), tot = G.length * G[0].length;
      f.view.innerHTML = `<div class="groups">${G.map(g => `<div><b>{${[...g[0]].sort().join(', ')}}</b><span>${g.slice(0, 6).join(' ')}${g.length > 6 ? ` … 共 ${g.length} 种` : ''}</span></div>`).join('')}</div>`;
      f.out.innerHTML = `顺序重要（排列）：<b>${tot}</b> 种。每一格里有 ${k.v}! = ${G[0].length} 种顺序，合并成一组后（组合）：${tot} ÷ ${G[0].length} = <b>${G.length}</b> 种。`; }; f.draw();
  };
  W.hashsim = host => {
    const f = frame(host, '哈希碰撞模拟', '把 key 随机丢进格子里'), m = f.slider('格子数 m', 16, 400, 365), n = f.slider('key 数 n', 1, 120, 23); let runs = null; const btn = f.button('重新丢一次', () => { f.draw(); });
    f.draw = () => { const c = Array(m.v).fill(0); for (let i = 0; i < n.v; i++) c[Math.floor(Math.random() * m.v)]++; let p = 1; for (let i = 0; i < n.v; i++) p *= Math.max(0, m.v - i) / m.v; const hit = c.filter(x => x > 1).length, cols = 40, rows = Math.ceil(m.v / cols);
      f.view.innerHTML = `<div class="legend"><span><i style="background:var(--mute)"></i>空</span><span><i style="background:${C(1)}"></i>1 个</span><span><i style="background:${C(2)}"></i>2 个以上（碰撞）</span></div>` + svg(cols * 15, rows * 15, c.map((x, i) => `<rect x="${i % cols * 15 + 1}" y="${Math.floor(i / cols) * 15 + 1}" width="13" height="13" rx="3" fill="${x === 0 ? 'var(--mute)' : x === 1 ? C(1) : C(2)}"><title>格子 ${i}：${x} 个</title></rect>`).join(''), '哈希桶');
      f.out.innerHTML = `这次有 <b>${hit}</b> 个格子发生碰撞。理论上至少碰撞一次的概率是 <b>${fmt((1 - p) * 100)}%</b>。一半机会的临界点约在 1.2√m ≈ ${Math.round(1.177 * Math.sqrt(m.v))} 个 key。`; }; f.draw();
  };
  W.modclock = host => {
    const f = frame(host, '钟面上跳步', '从 0 出发，每次跳 k 格'), m = f.slider('格子数 m', 3, 24, 12), k = f.slider('步长 k', 1, 23, 5);
    f.draw = () => { const R = 118, cx = 150, P = i => [cx + R * Math.sin(2 * Math.PI * i / m.v), 145 - R * Math.cos(2 * Math.PI * i / m.v)], path = [0]; let x = k.v % m.v; while (x !== 0) { path.push(x); x = (x + k.v) % m.v; } let g = `<circle cx="${cx}" cy="145" r="${R}" fill="none" class="axis"/>`; const loop = [...path, 0]; g += `<path fill="none" stroke="${C(1)}" stroke-width="2" d="${loop.map((i, q) => (q ? 'L' : 'M') + P(i).map(v => v.toFixed(1)).join(',')).join('')}"/>`;
      for (let i = 0; i < m.v; i++) { const [a, b] = P(i), on = path.includes(i); g += `<g class="tok${on ? ' on' : ''} still"><circle cx="${a}" cy="${b}" r="13"/><text x="${a}" y="${b + 4.5}" text-anchor="middle">${i}</text></g>`; } f.view.innerHTML = `<div class="narrow">${svg(300, 290, g, '取模钟面')}</div>`; const d = m.v / path.length;
      f.out.innerHTML = `路线：${path.slice(0, 14).join(' → ')}${path.length > 14 ? ' …' : ''} → 0。走到 ${path.length} / ${m.v} 格。gcd(${m.v}, ${k.v}) = ${d}，${d === 1 ? '<b>互质，走遍全部</b>。' : `所以只能走到 ${m.v} ÷ ${d} = ${path.length} 格。`}`; }; f.draw();
  };
  W.graph = host => {
    const f = frame(host, 'BFS 与 DFS 一步步走', '同一张图，只差在用队列还是栈'), P = [[60, 120], [170, 50], [170, 190], [290, 50], [290, 190], [410, 120], [520, 60], [520, 180]], E = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 5], [5, 6], [5, 7]], adj = P.map((_, i) => E.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : []).sort()), N = [...'ABCDEFGH'];
    const mode = f.choice('方式', [['b', 'BFS（队列）'], ['d', 'DFS（栈）']], 'b'); let box, seen, order, dist, last; const init = () => { box = [0]; seen = new Set([0]); order = []; dist = { 0: 0 }; last = mode.v; };
    const nx = f.button('走一步', () => { if (!box.length) return; let u; if (mode.v === 'b') { u = box.shift(); for (const v of adj[u]) if (!seen.has(v)) { seen.add(v); dist[v] = dist[u] + 1; box.push(v); } } else { do u = box.pop(); while (order.includes(u) && box.length); if (order.includes(u)) { f.draw(); return; } seen.add(u); for (const v of [...adj[u]].reverse()) if (!order.includes(v)) { box.push(v); seen.add(v); } } order.push(u); if (mode.v === 'd') box = box.filter(v => !order.includes(v)); f.draw(); }); f.button('重来', () => { init(); f.draw(); });
    f.draw = () => { if (last !== mode.v) init(); nx.disabled = !box.length; const cur = order[order.length - 1]; f.view.innerHTML = svg(580, 240, E.map(([a, b]) => `<line class="edge" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('') + P.map(([x, y], i) => `<g class="tok still${order.includes(i) ? ' on' : box.includes(i) ? ' wait' : ''}"><circle cx="${x}" cy="${y}" r="19" ${i === cur ? 'style="stroke:var(--ink);stroke-width:3"' : ''}/><text x="${x}" y="${y + 5}" text-anchor="middle">${N[i]}</text></g>${mode.v === 'b' && dist[i] != null ? `<text class="tick" x="${x}" y="${y + 36}" text-anchor="middle">距离 ${dist[i]}</text>` : ''}`).join(''), '图的遍历');
      f.out.innerHTML = `已访问：${order.map(i => N[i]).join(' → ') || '（还没开始）'}<br>${mode.v === 'b' ? '队列（从左边取）' : '栈（从右边取）'}：[${box.map(i => N[i]).join(', ')}]${box.length ? '' : `。<b>走完了</b>，每个点一次。${mode.v === 'b' ? '距离标签就是从 A 出发的最短步数。' : ''}`}`; }; init(); f.draw();
  };
  /* ———— 算法分析 ———— */
  const GROW = [['log n', n => Math.log2(n)], ['n', n => n], ['n log n', n => n * Math.log2(n)], ['n²', n => n * n], ['2ⁿ', n => 2 ** n]];
  W.growth = host => {
    const f = frame(host, '增长速度大比拼', '图会随 n 缩放，看谁先冲出去'), n = f.slider('n', 4, 100, 12);
    f.draw = () => { plot(f.view, { x: [1, n.v], y: [0, n.v * n.v], int: true, xn: 'n', xl: '数据量 n（纵轴是步数）', label: '增长曲线', series: GROW.map(([name, fn]) => ({ name, fn })) });
      f.out.innerHTML = `<div class="tbl"><table><thead><tr><th>复杂度</th><th>n = ${n.v} 的步数</th><th>n 翻倍后</th><th>n 等于一百万时（每秒一亿步）</th></tr></thead><tbody>${GROW.map(([t, g]) => `<tr><td>${t}</td><td>${zh(g(n.v))}</td><td>${zh(g(2 * n.v))}</td><td>${dur(g(1e6) / 1e8)}</td></tr>`).join('')}</tbody></table></div>`; }; f.draw();
  };
  W.rectree = host => {
    const f = frame(host, '递归树：每层的工作量', 'T(n) = a·T(n/b) + n^d，n = b⁵'), a = f.slider('a（分成几个）', 1, 8, 2), b = f.slider('b（缩小几倍）', 2, 4, 2), d = f.slider('d（额外工作的次方）', 0, 2, 1);
    f.draw = () => { const r = a.v / b.v ** d.v, L = Array.from({ length: 6 }, (_, i) => r ** i), mx = Math.max(...L), tot = L.reduce((x, y) => x + y);
      f.view.innerHTML = svg(600, 6 * 32, L.map((v, i) => { const w = Math.max(2, v / mx * 330); return `<text class="tick" x="0" y="${i * 32 + 20}">第 ${i} 层：${fmt(a.v ** i)} 个问题</text><rect x="150" y="${i * 32 + 4}" width="${w}" height="22" rx="4" fill="${C(1)}"/><text class="tick" x="${158 + w}" y="${i * 32 + 20}">${fmt(v / tot * 100)}%</text>`; }).join(''), '每层工作量占比');
      const e = Math.log(a.v) / Math.log(b.v), P = x => x === 0 ? '1' : Math.abs(x - 1) < 1e-9 ? 'n' : `n^{${fmt(x)}}`, bd = b.v ** d.v; f.out.innerHTML = `公比 a / b^d = ${a.v} / ${bd} = <b>${fmt(r)}</b>。` + (a.v < bd ? `越往下越少，<b>顶层说了算</b>：${$m(`O(${P(d.v)})`)}` : a.v === bd ? `每层一样多，<b>乘上层数</b>：${$m(`O(${d.v ? P(d.v) + ' ' : ''}\\log n)`)}` : `越往下越多，<b>底层说了算</b>：${$m(`O(${P(e)})`)}`); }; f.draw();
  };
  W.fibtree = host => {
    const f = frame(host, 'fib(n) 的调用树', '看看有多少是重复计算'), n = f.slider('n', 2, 7, 5);
    f.draw = () => { let x = 0, calls = 0; const seen = new Set(), nodes = [], edges = []; const go = (k, dep) => { calls++; const dup = seen.has(k); seen.add(k); let me; if (k < 2) me = { x: x++, k, dep, dup }; else { const l = go(k - 1, dep + 1), r = go(k - 2, dep + 1); me = { x: (l.x + r.x) / 2, k, dep, dup }; edges.push([me, l], [me, r]); } nodes.push(me); return me; }; go(n.v, 0); const sx = 640 / x, X = p => p.x * sx + sx / 2, Y = p => p.dep * 44 + 20, R = Math.min(15, sx / 2 + 3);
      f.view.innerHTML = `<div class="legend"><span><i style="background:${C(1)}"></i>第一次算</span><span><i style="background:${C(2)}"></i>重复计算</span></div>` + svg(640, (n.v - 1) * 44 + 42, edges.map(([a, b]) => `<line class="edge" x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}"/>`).join('') + nodes.map(p => `<circle class="ring" cx="${X(p)}" cy="${Y(p)}" r="${R}" fill="${p.dup ? C(2) : C(1)}"/><text class="onfill" x="${X(p)}" y="${Y(p) + 4}" text-anchor="middle">${p.k}</text>`).join(''), '斐波那契调用树');
      f.out.innerHTML = `总共调用 <b>${calls}</b> 次，但不同的问题只有 <b>${n.v + 1}</b> 个。${calls - n.v - 1} 次是白做的。`; }; f.draw();
  };
  W.amort = host => {
    const f = frame(host, '每次 append 花多少？', '大多数很便宜，偶尔有一次很贵'), n = f.slider('append 次数', 4, 64, 33), g = f.choice('扩容方式', [['x', '翻倍 ×2'], ['p', '每次 +4 格']], 'x');
    f.draw = () => { let cap = g.v === 'x' ? 1 : 4, tot = 0; const c = []; for (let i = 0; i < n.v; i++) { let k = 1; if (i === cap) { k += i; cap = g.v === 'x' ? cap * 2 : cap + 4; } c.push(k); tot += k; } const mx = Math.max(...c), w = 600 / n.v;
      f.view.innerHTML = `<div class="legend"><span><i style="background:${C(1)}"></i>只写入</span><span><i style="background:${C(2)}"></i>触发搬家</span></div>` + svg(600, 160, c.map((v, i) => `<rect x="${i * w + 1}" y="${150 - v / mx * 140}" width="${Math.max(2, w - 2)}" height="${v / mx * 140}" rx="2" fill="${v > 1 ? C(2) : C(1)}"><title>第 ${i + 1} 次：${v} 步</title></rect>`).join('') + `<line class="axis" x1="0" x2="600" y1="150" y2="150"/>`, '每次操作成本');
      f.out.innerHTML = `总共 ${tot} 步，平均每次 <b>${fmt(tot / n.v)}</b> 步（单次最贵 ${mx} 步）。${g.v === 'x' ? '不管 n 多大，平均都不会超过 3。' : '把 n 拉大，平均会一直上升。'}`; }; f.draw();
  };
  W.constraint = host => {
    const f = frame(host, '数据量 → 该用什么复杂度', '绿勾代表跑得完'), e = f.slider('n', .5, 9, 5, { step: .1, fmt: v => zh(Math.round(10 ** v)) }), s = f.choice('速度', [[1e8, 'C++ / Java（每秒约 1 亿步）'], [5e6, '纯 Python（每秒约 500 万步）']], 1e8);
    const F = [['log n', n => Math.log2(n), '二分、快速幂'], ['n', n => n, '哈希、双指针、前缀和'], ['n log n', n => n * Math.log2(n), '排序、堆、二分答案'], ['n√n', n => n ** 1.5, '分块、逐个试除'], ['n²', n => n * n, '双重循环、二维 DP'], ['n³', n => n ** 3, '三重循环、区间 DP'], ['2ⁿ', n => 2 ** n, '枚举子集'], ['n!', n => { let r = 1; for (let i = 2; i <= Math.min(n, 170); i++) r *= i; return n > 170 ? Infinity : r; }, '枚举排列']];
    f.draw = () => { const n = Math.round(10 ** e.v); f.view.innerHTML = `<div class="tbl"><table><thead><tr><th></th><th>复杂度</th><th>大约要跑</th><th>典型方法</th></tr></thead><tbody>${F.map(([t, g, m]) => { const q = g(n) / s.v, k = q <= 1 ? 'ok' : q <= 10 ? 'meh' : 'no'; return `<tr class="r-${k}"><td>${{ ok: '✓ 可以', meh: '△ 勉强', no: '✕ 不行' }[k]}</td><td>${t}</td><td>${dur(q)}</td><td>${m}</td></tr>`; }).join('')}</tbody></table></div>`; const b = F.filter(([, g]) => g(n) / s.v <= 1).pop(); f.out.innerHTML = `n = ${zh(n)} 时，最慢可以接受 <b>O(${b ? b[0] : '?'})</b>。从它开始往上想方法。`; }; f.draw();
  };
  /* ———— 线代与微积分 ———— */
  W.vectors = host => {
    const f = frame(host, '拖动两支箭头', '也可以点一下箭头尖端，再用方向键移动'), v = [[4, 1], [2, 3]], S = 26, O = [215, 160], X = p => O[0] + p[0] * S, Y = p => O[1] - p[1] * S;
    f.draw = () => { let g = ''; for (let i = -8; i <= 8; i++) g += `<line class="grid" x1="${O[0] + i * S}" x2="${O[0] + i * S}" y1="0" y2="320"/>`; for (let i = -6; i <= 6; i++) g += `<line class="grid" x1="0" x2="430" y1="${O[1] + i * S}" y2="${O[1] + i * S}"/>`; g += `<line class="axis" x1="0" x2="430" y1="${O[1]}" y2="${O[1]}"/><line class="axis" x1="${O[0]}" x2="${O[0]}" y1="0" y2="320"/>`;
      v.forEach((p, i) => g += `<line x1="${O[0]}" y1="${O[1]}" x2="${X(p)}" y2="${Y(p)}" stroke="${C(i + 1)}" stroke-width="3"/><circle class="ring grab" data-i="${i}" tabindex="0" role="button" aria-label="向量 ${'ab'[i]} 的尖端" cx="${X(p)}" cy="${Y(p)}" r="10" fill="${C(i + 1)}"/><text class="lab" x="${X(p) + 14}" y="${Y(p) - 8}">${'ab'[i]} = [${p}]</text>`); f.view.innerHTML = `<div class="mid">${svg(430, 320, g, '两个向量')}</div>`;
      const sv = f.view.querySelector('svg'), put = (i, x, y) => { v[i] = [Math.max(-7, Math.min(7, Math.round(x))), Math.max(-5, Math.min(5, Math.round(y)))]; f.draw(); };
      sv.querySelectorAll('.grab').forEach(c => { const i = +c.dataset.i; c.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d) { e.preventDefault(); put(i, v[i][0] + d[0], v[i][1] + d[1]); f.view.querySelector(`[data-i="${i}"]`).focus(); } }; c.onpointerdown = e => { e.preventDefault(); const mv = e => { const r = f.view.querySelector('svg').getBoundingClientRect(); put(i, ((e.clientX - r.left) * 430 / r.width - O[0]) / S, (O[1] - (e.clientY - r.top) * 320 / r.height) / S); }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); }; });
      const [a, b] = v, d = a[0] * b[0] + a[1] * b[1], la = Math.hypot(...a), lb = Math.hypot(...b), cs = d / (la * lb); f.out.innerHTML = `a · b = ${a[0]}×${b[0]} + ${a[1]}×${b[1]} = <b>${d}</b>。长度 ${fmt(la)} 和 ${fmt(lb)}。` + (la && lb ? `cos θ = <b>${fmt(cs)}</b>，夹角约 ${Math.round(Math.acos(Math.max(-1, Math.min(1, cs))) * 180 / Math.PI)}°。${d === 0 ? '<b>互相垂直</b>。' : d > 0 ? '方向大致相同。' : '方向大致相反。'}` : '零向量没有方向。'); }; f.draw();
  };
  W.matrix = host => {
    const f = frame(host, '矩阵把空间变形', '灰色是原本的 F，蓝色是变形后'), D = { a: [1, 0, 0, 1] }, s = ['a', 'b', 'c', 'd'].map((n, i) => f.slider(n, -2, 2, [1, 0, 0, 1][i], { step: .5 }));
    [['旋转 90°', [0, -1, 1, 0]], ['放大 2 倍', [2, 0, 0, 2]], ['水平镜像', [-1, 0, 0, 1]], ['斜切', [1, 1, 0, 1]], ['压扁成线', [1, 1, 1, 1]], ['还原', [1, 0, 0, 1]]].forEach(([t, m]) => f.button(t, () => { m.forEach((v, i) => s[i].set(v)); f.draw(); }));
    const F = [[0, 0], [0, 2], [1.4, 2], [1.4, 1.6], [.4, 1.6], [.4, 1.2], [1, 1.2], [1, .8], [.4, .8], [.4, 0]], K = 44, O = [215, 165];
    f.draw = () => { const [a, b, c, d] = s.map(x => x.v), T = ([x, y]) => [a * x + b * y, c * x + d * y], P = ([x, y]) => `${(O[0] + x * K).toFixed(1)},${(O[1] - y * K).toFixed(1)}`; let g = ''; for (let i = -5; i <= 5; i++) g += `<polyline class="grid" fill="none" points="${P(T([i, -5]))} ${P(T([i, 5]))}"/><polyline class="grid" fill="none" points="${P(T([-5, i]))} ${P(T([5, i]))}"/>`;
      const arrow = (v, k, t) => { const e = T(v); return `<line x1="${O[0]}" y1="${O[1]}" x2="${O[0] + e[0] * K}" y2="${O[1] - e[1] * K}" stroke="${C(k)}" stroke-width="3"/><circle class="ring" cx="${O[0] + e[0] * K}" cy="${O[1] - e[1] * K}" r="5.5" fill="${C(k)}"/><text class="lab" x="${O[0] + e[0] * K + 9}" y="${O[1] - e[1] * K - 7}">${t}</text>`; };
      f.view.innerHTML = `<div class="two"><div class="eq">${$M(`\\begin{bmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{bmatrix}`)}</div><div>${svg(430, 330, g + `<polygon points="${F.map(P).join(' ')}" fill="var(--mute)"/><polygon points="${F.map(p => P(T(p))).join(' ')}" fill="${C(1)}" fill-opacity=".45" stroke="${C(1)}" stroke-width="2"/>` + arrow([1, 0], 2, '第一列') + arrow([0, 1], 3, '第二列'), '线性变换').replace('<svg ', '<svg class="clip" ')}</div></div>`;
      const q = a * d - b * c; f.out.innerHTML = `[1, 0] 跑到 [${a}, ${c}]（第一列），[0, 1] 跑到 [${b}, ${d}]（第二列）。行列式 = ${fmt(q)}，面积变成 ${fmt(Math.abs(q))} 倍${q === 0 ? '，<b>被压扁了，无法复原</b>' : q < 0 ? '，而且左右翻转了' : ''}。`; }; f.draw();
  };
  W.tangent = host => {
    const f = frame(host, '割线变成切线', '把 h 拖小，看斜率靠近谁'), k = f.choice('函数', [['q', 'x²'], ['c', 'x³ / 4'], ['s', 'sin x']], 'q'), x = f.slider('x', -2, 2, 1, { step: .1 }), h = f.slider('h（间隔）', .01, 2, 1.5, { step: .01 });
    const F = { q: [x => x * x, x => 2 * x], c: [x => x ** 3 / 4, x => .75 * x * x], s: [Math.sin, Math.cos] };
    f.draw = () => { const [g, d] = F[k.v], a = x.v, b = a + h.v, m = (g(b) - g(a)) / h.v; plot(f.view, { x: [-3, 4], y: k.v === 's' ? [-2, 2] : [-3, 9], label: '割线与切线', series: [{ name: 'f(x)', fn: g }, { name: '割线', fn: t => g(a) + m * (t - a), c: 2 }, { name: '切线', fn: t => g(a) + d(a) * (t - a), c: 3, dash: 1 }], over: (X, Y) => `<circle class="ring" cx="${X(a)}" cy="${Y(g(a))}" r="5.5" fill="var(--ink)"/><circle class="ring" cx="${X(b)}" cy="${Y(g(b))}" r="5.5" fill="${C(2)}"/>` });
      f.out.innerHTML = `割线斜率 = (${fmt(g(b))} − ${fmt(g(a))}) / ${h.v} = <b>${fmt(m)}</b>。真正的导数是 <b>${fmt(d(a))}</b>，还差 ${fmt(Math.abs(m - d(a)))}。`; }; f.draw();
  };
  W.descent = host => {
    const f = frame(host, '梯度下降', '一步步往下走，注意学习率'), k = f.choice('地形', [['q', '一个山谷'], ['w', '两个山谷']], 'q'), lr = f.slider('学习率 η', .01, 1.1, .1, { step: .01 }), st = f.slider('起点', -3.5, 3.5, 3, { step: .1 }); let P = [3], prev = '';
    const F = { q: [x => x * x, x => 2 * x], w: [x => .1 * x ** 4 - x * x + .4 * x + 4, x => .4 * x ** 3 - 2 * x + .4] }, step = () => { const x = P[P.length - 1], y = x - lr.v * F[k.v][1](x); P.push(Math.max(-1e6, Math.min(1e6, y))); };
    f.button('走一步', () => { step(); f.draw(); }); f.button('走 10 步', () => { for (let i = 0; i < 10; i++) step(); f.draw(); }); f.button('回到起点', () => { P = [st.v]; f.draw(); });
    f.draw = () => { const key = k.v + st.v + '/' + lr.v; if (key !== prev) { P = [st.v]; prev = key; } const [g, d] = F[k.v], x = P[P.length - 1], T = P.slice(-40); plot(f.view, { x: [-4, 4], y: [0, 14], labels: false, label: '梯度下降路径', series: [{ name: 'f(x)', fn: g }], over: (X, Y) => `<path fill="none" stroke="${C(2)}" stroke-width="1.5" d="${T.map((p, i) => `${i ? 'L' : 'M'}${X(p).toFixed(1)},${Y(g(p)).toFixed(1)}`).join('')}"/>` + T.map((p, i) => `<circle class="ring" cx="${X(p)}" cy="${Y(g(p))}" r="${i === T.length - 1 ? 7 : 4}" fill="${C(2)}"/>`).join('') });
      f.out.innerHTML = `第 ${P.length - 1} 步：x = <b>${fmt(x)}</b>，斜率 ${fmt(d(x))}，f(x) = ${fmt(g(x))}。` + (Math.abs(x) > 4 ? '<b>发散了！</b>步子太大，越跳越远，把学习率调小。' : Math.abs(d(x)) < .01 ? `<b>到谷底了</b>${k.v === 'w' ? (x > 0 ? '，但这是比较浅的那个。换个负的起点试试。' : '，这是较深的那个。') : '。'}` : `下一步往${d(x) > 0 ? '左' : '右'}走 ${fmt(Math.abs(lr.v * d(x)))}。`); }; f.draw();
  };
  W.riemann = host => {
    const f = frame(host, '用长条加出面积', '长条越细，误差越小'), k = f.choice('函数', [['q', 'x²，0 到 3'], ['r', '1/x，1 到 10'], ['s', 'sin x，0 到 π']], 'q'), n = f.slider('长条数', 1, 100, 9), F = { q: [x => x * x, 0, 3, 9, '9'], r: [x => 1 / x, 1, 10, Math.log(10), 'ln 10 ≈ 2.303'], s: [Math.sin, 0, Math.PI, 2, '2'] };
    f.draw = () => { const [g, a, b, ex, et] = F[k.v], h = (b - a) / n.v; let s = 0; const R = Array.from({ length: n.v }, (_, i) => { const x = a + i * h, y = g(x); s += y * h; return [x, y]; }); const top = { q: 10, r: 1.15, s: 1.2 }[k.v]; plot(f.view, { x: [a, b], y: [0, top], labels: false, label: '黎曼和', series: [{ name: 'f(x)', fn: g }], under: (X, Y) => R.map(([x, y]) => `<rect x="${X(x) + .5}" y="${Y(y)}" width="${Math.max(.8, X(x + h) - X(x) - 1)}" height="${Math.max(0, Y(0) - Y(y))}" fill="${C(1)}" fill-opacity=".28"/>`).join('') });
      f.out.innerHTML = `长条总和 = <b>${s.toFixed(4)}</b>，真正的面积 = ${et}，误差 ${Math.abs(s - ex).toFixed(4)}。` + (k.v === 'r' ? '长条数设成 9 时，每条宽 1，总和就是 1 + 1/2 + … + 1/9。' : ''); }; f.draw();
  };

  root.W = W; root.UI = { el, fmt, zh, plot, C };
})(window);
