/* 无限练习题。每个生成器返回 { q 题干, a 答案, steps [[标题, 内容]], v 用另一种方法算出的答案（测试用）, opts 选择题选项 } */
(function (root) {
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[ri(0, a.length - 1)];
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const frac = (p, q) => { const g = gcd(p, q) || 1; if (q < 0) { p = -p; q = -q; } p /= g; q /= g; return q === 1 ? `${p}` : `${p}/${q}`; };
  const tf = (p, q) => { const s = frac(p, q); return s.includes('/') ? `\\frac{${s.split('/')[0]}}{${s.split('/')[1]}}` : s; };
  const sg = x => x < 0 ? `- ${-x}` : `+ ${x}`;                 // 带符号的后续项
  const par = x => x < 0 ? `(${x})` : `${x}`;
  const lin = (a, b, v = 'x') => `${a === 1 ? '' : a === -1 ? '-' : a}${v}${b ? ' ' + sg(b) : ''}`;
  const quad = (a, b, c) => `${a === 1 ? '' : a === -1 ? '-' : a}x^2${b ? (b < 0 ? ' - ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x' : ''}${c ? ' ' + sg(c) : ''}`;
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  const sum = a => a.reduce((s, x) => s + x, 0);
  const fact = n => n < 2 ? 1 : n * fact(n - 1);
  const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  const r2 = x => +x.toFixed(4);
  const G = {}; const def = (id, name, make) => { G[id] = { id, name, make }; };

  /* —— 打地基 —— */
  def('sigma', '展开 Σ', () => {
    const s = ri(1, 3), n = ri(3, 5), e = s + n - 1, a = ri(2, 4), b = ri(-3, 5);
    const xs = range(s, e), t = xs.map(i => a * i + b);
    return { q: `计算 $\\sum_{i=${s}}^{${e}} (${lin(a, b, 'i')})$。`, a: sum(t), v: a * sum(xs) + b * n,
      steps: [['找出 i 的值', `$i$ 依次是 ${xs.join('、')}，共 $${e} - ${s} + 1 = ${n}$ 个。`], ['逐个代入', `得到 ${t.join('、')}。`], ['全部加起来', `$${t.map((x, i) => i ? sg(x) : x).join(' ')} = ${sum(t)}$。`]] };
  });
  def('prodgen', '展开 ∏', () => {
    const s = ri(1, 3), e = s + ri(2, 3), b = ri(0, 2), t = range(s, e).map(i => i + b), a = t.reduce((x, y) => x * y, 1);
    return { q: `计算 $\\prod_{i=${s}}^{${e}} ${b ? `(i + ${b})` : 'i'}$。`, a, v: Math.round(fact(e + b) / fact(s + b - 1)),
      steps: [['注意是连乘', '∏ 是 `*=`，不是 `+=`。'], ['逐个代入', `$i$ 从 ${s} 到 ${e}，得到 ${t.join('、')}。`], ['全部乘起来', `$${t.join(' \\times ')} = ${a}$。`]] };
  });
  def('fracadd', '分数加减', () => {
    const b = ri(2, 9), d = ri(2, 9), a = ri(1, b - 1 || 1), c = ri(1, d - 1 || 1), minus = Math.random() < .4;
    const L = b * d / gcd(b, d), x = a * L / b, y = c * L / d, r = minus ? x - y : x + y, op = minus ? '-' : '+';
    return { q: `计算 $\\frac{${a}}{${b}} ${op} \\frac{${c}}{${d}}$（写成分数）。`, a: frac(r, L), v: a / b + (minus ? -1 : 1) * c / d,
      steps: [['找公分母', `${b} 和 ${d} 的最小公倍数是 ${L}。`], ['通分', `$\\frac{${a}}{${b}} = \\frac{${x}}{${L}}$，$\\frac{${c}}{${d}} = \\frac{${y}}{${L}}$。`], ['分子相' + (minus ? '减' : '加'), `$\\frac{${x} ${op} ${y}}{${L}} = \\frac{${r}}{${L}}$${frac(r, L) !== `${r}/${L}` ? `，约分得 $${tf(r, L)}$` : ''}。`]] };
  });
  def('pctback', '百分比倒推', () => {
    const p = pick([10, 20, 25, 40, 50]), up = Math.random() < .5, x = ri(2, 20) * 20, m = up ? 100 + p : 100 - p, y = x * m / 100;
    return { q: `一个数值${up ? '增加' : '减少'} ${p}% 之后是 ${y}，原来是多少？`, a: x, v: y / (m / 100),
      steps: [['百分比换成乘法', `${up ? '增加' : '减少'} ${p}% 就是乘以 ${m / 100}。`], ['列方程', `设原值为 $x$：$${m / 100}x = ${y}$。`], ['两边同除', `$x = ${y} \\div ${m / 100} = ${x}$。`]] };
  });
  def('speedup', 'Amdahl 加速比', () => {
    const [p, s] = pick([[50, 5], [80, 4], [60, 3], [75, 3], [90, 9], [80, 8], [40, 2], [60, 6], [50, 2], [90, 3]]), t = (100 - p) + p / s;
    return { q: `一段代码占总时间 ${p}%，把它加速 ${s} 倍。整体加速比是多少？（可写小数，保留两位）`, a: r2(100 / t), v: 1 / ((1 - p / 100) + p / 100 / s),
      steps: [['假设总共 100 秒', `这段占 ${p} 秒，其余 ${100 - p} 秒。`], ['算新时间', `$${p} \\div ${s} = ${r2(p / s)}$ 秒，加上其余 ${100 - p} 秒，共 ${r2(t)} 秒。`], ['旧除以新', `$100 \\div ${r2(t)} \\approx ${r2(100 / t)}$ 倍。`]] };
  });
  def('expmul', '指数加减', () => {
    const a = pick([2, 3, 5, 7]), m = ri(4, 9), n = ri(2, 6), k = ri(1, 4), r = m + n - k;
    return { q: `$${a}^{${m}} \\times ${a}^{${n}} \\div ${a}^{${k}}$ 等于 ${a} 的几次方？`, a: r, v: Math.round(Math.log(a ** m * a ** n / a ** k) / Math.log(a)),
      steps: [['相乘，指数相加', `$${m} + ${n} = ${m + n}$。`], ['相除，指数相减', `$${m + n} - ${k} = ${r}$。`], ['合起来', `答案是 $${a}^{${r}}$，即 ${r} 次方。`]] };
  });
  def('exppow', '次方的次方', () => {
    const a = pick([2, 3]), m = ri(2, 4), n = ri(2, 3), k = m * n - ri(1, 3), r = a ** (m * n - k);
    return { q: `计算 $(${a}^{${m}})^{${n}} \\div ${a}^{${k}}$ 的数值。`, a: r, v: (a ** m) ** n / a ** k,
      steps: [['次方的次方，指数相乘', `$(${a}^{${m}})^{${n}} = ${a}^{${m * n}}$。`], ['相除，指数相减', `$${a}^{${m * n} - ${k}} = ${a}^{${m * n - k}}$。`], ['最后才算数字', `$${a}^{${m * n - k}} = ${r}$。`]] };
  });
  def('pow2est', '2 的次方估算', () => {
    const e = ri(11, 39), t = Math.floor(e / 10), r = e % 10, unit = ['', '千', '百万', '十亿'][t], ans = 2 ** r;
    return { q: `用 $2^{10} \\approx 1000$ 估算：$2^{${e}}$ 大约是几个「${unit}」？`, a: ans, v: Math.round(2 ** e / 1024 ** t),
      steps: [['拆开指数', `$${e} = ${t * 10} + ${r}$，所以 $2^{${e}} = 2^{${t * 10}} \\times 2^{${r}}$。`], ['套用口诀', `$2^{${t * 10}}$ 约是一${unit}。`], ['算剩下的', `$2^{${r}} = ${ans}$，所以大约 ${ans} 个${unit}。`]] };
  });
  def('log2gen', '对数求值', () => {
    const b = pick([2, 2, 2, 3, 5, 10]), k = ri(2, b === 2 ? 12 : b === 3 ? 5 : 4), n = b ** k;
    return { q: `$\\log_{${b}} ${n}$ 等于多少？`, a: k, v: Math.round(Math.log(n) / Math.log(b)),
      steps: [['翻译成指数问题', `${b} 的几次方是 ${n}？`], ['一直除以 ' + b, `${range(0, k).map(i => n / b ** i).join(' → ')}`], ['数箭头', `一共除了 ${k} 次，所以答案是 ${k}。`]] };
  });
  def('loglaw', '对数规则', () => {
    const x = ri(2, 6), y = ri(2, 6), k = ri(2, 4), A = 2 ** x, B = 2 ** y;
    return { q: `计算 $\\log_2 (${A} \\times ${B}^{${k}})$。`, a: x + k * y, v: Math.round(Math.log2(A * B ** k)),
      steps: [['乘法变加法', `$\\log_2 ${A} + \\log_2 ${B}^{${k}}$。`], ['次方拿到前面', `$\\log_2 ${B}^{${k}} = ${k} \\log_2 ${B}$。`], ['求值', `$${x} + ${k} \\times ${y} = ${x + k * y}$。`]] };
  });
  def('bsearchsteps', '二分次数', () => {
    const n = ri(5, 5000), a = Math.floor(Math.log2(n)) + 1; let c = 0, m = n; while (m) { m >>= 1; c++; }
    const lo = 2 ** (a - 1);
    return { q: `有序数组有 ${n} 个元素，二分查找最坏要看几个元素？`, a, v: c,
      steps: [['找最接近的 2 的次方', `$${lo} \\le ${n} < ${lo * 2}$，也就是 $2^{${a - 1}} \\le ${n} < 2^{${a}}$。`], ['得到砍半次数', `$\\lfloor \\log_2 ${n} \\rfloor = ${a - 1}$。`], ['加上最后一眼', `$${a - 1} + 1 = ${a}$。`]] };
  });
  /* —— 代数 —— */
  def('lineq', '一次方程', () => {
    const x = ri(-9, 12), a = ri(3, 9), c = ri(1, a - 1), b = ri(-12, 12), d = a * x + b - c * x;
    return { q: `解方程 $${lin(a, b)} = ${lin(c, d)}$，$x$ 是多少？`, a: x, v: (d - b) / (a - c),
      steps: [['把 x 集中到左边', `两边同减 $${lin(c, 0)}$：$${lin(a - c, b)} = ${d}$。`], ['把数字集中到右边', `$${lin(a - c, 0)} = ${d - b}$。`], ['同除以系数', `$x = ${d - b} \\div ${a - c} = ${x}$。`], ['验算', `左边 $${a} \\times ${par(x)} ${sg(b)} = ${a * x + b}$，右边 $${c} \\times ${par(x)} ${sg(d)} = ${c * x + d}$，相等。`]] };
  });
  def('quadeq', '二次方程', () => {
    let p = ri(-8, 9), q = ri(-8, 9); if (p === q) q++; const b = -(p + q), c = p * q, M = Math.max(p, q);
    return { q: `$${quad(1, b, c)} = 0$ 有两个解，较大的是多少？`, a: M, v: (-b + Math.sqrt(b * b - 4 * c)) / 2,
      steps: [['找两个数', `乘起来是 ${c}，加起来是 ${b}：就是 ${-p} 和 ${-q}。`], ['因式分解', `$(${lin(1, -p)})(${lin(1, -q)}) = 0$。`], ['每个括号等于 0', `$x = ${p}$ 或 $x = ${q}$，较大的是 ${M}。`]] };
  });
  def('ineqgen', '算法分界点', () => {
    const r = ri(6, 60), s = ri(1, 9), b = r - s, c = r * s; let n = 1; while (n * n <= b * n + c) n++;
    return { q: `算法 A 要 $n^2$ 步，算法 B 要 $${b}n + ${c}$ 步。B 从 $n$ 大于多少开始更快？`, a: r, v: n - 1,
      steps: [['列不等式', `B 更快：$${b}n + ${c} < n^2$。`], ['移到同一边', `$n^2 - ${b}n - ${c} > 0$。`], ['因式分解', `$(n - ${r})(n + ${s}) > 0$。检查：$-${r} + ${s} = -${b}$，$-${r} \\times ${s} = -${c}$。`], ['取正数解', `$n + ${s}$ 必为正，所以只需 $n > ${r}$。`]] };
  });
  def('feval', '代入求值', () => {
    const a = pick([1, 2, 3, -1, -2]), b = ri(-6, 6), c = ri(-9, 9), x = ri(-5, 5), y = a * x * x + b * x + c;
    return { q: `$f(x) = ${quad(a, b, c)}$，求 $f(${x})$。`, a: y, v: (a * x + b) * x + c,
      steps: [['带括号代入', `$${a}(${x})^2 ${sg(b)}(${x}) ${sg(c)}$。`], ['先算平方', `$(${x})^2 = ${x * x}$，所以第一项是 ${a * x * x}。`], ['再加其余', `$${a * x * x} ${sg(b * x)} ${sg(c)} = ${y}$。`]] };
  });
  def('slopegen', '从两点求直线', () => {
    const m = ri(-5, 6), b = ri(-9, 9), x1 = ri(-4, 3), x2 = x1 + ri(1, 6), y1 = m * x1 + b, y2 = m * x2 + b;
    return { q: `直线经过 $(${x1}, ${y1})$ 和 $(${x2}, ${y2})$，截距 $b$（$x = 0$ 时的 $y$）是多少？`, a: b, v: y1 - (y2 - y1) / (x2 - x1) * x1,
      steps: [['先求斜率', `$\\frac{${y2} - ${par(y1)}}{${x2} - ${par(x1)}} = \\frac{${y2 - y1}}{${x2 - x1}} = ${m}$。`], ['代入一个点', `$${y1} = ${m} \\times ${par(x1)} + b$。`], ['解出 b', `$b = ${y1} - ${par(m * x1)} = ${b}$。`]] };
  });
  def('vertexgen', '抛物线最低点', () => {
    const h = ri(-6, 6), k = ri(-9, 9), a = ri(1, 3), b = -2 * a * h, c = a * h * h + k;
    return { q: `$y = ${quad(a, b, c)}$ 的最小值是多少？`, a: k, v: c - b * b / (4 * a),
      steps: [['求顶点位置', `$x = -\\frac{b}{2a} = -\\frac{${b}}{${2 * a}} = ${h}$。`], ['代回去', `$${a} \\times ${par(h)}^2 ${sg(b)} \\times ${par(h)} ${sg(c)} = ${k}$。`]] };
  });
  def('arith', '等差求和', () => {
    const f = ri(1, 12), d = ri(1, 6), n = ri(6, 30), l = f + (n - 1) * d, s = (f + l) * n / 2;
    return { q: `$${f} + ${f + d} + ${f + 2 * d} + \\cdots + ${l}$ 的总和是多少？`, a: s, v: sum(range(0, n - 1).map(i => f + i * d)),
      steps: [['数项数', `每次加 ${d}：$\\frac{${l} - ${f}}{${d}} + 1 = ${n}$ 项。`], ['首加末', `$${f} + ${l} = ${f + l}$。`], ['乘项数除以 2', `$\\frac{${f + l} \\times ${n}}{2} = ${s}$。`]] };
  });
  def('geom', '等比求和', () => {
    const r = pick([2, 2, 3]), k = ri(4, r === 2 ? 11 : 6), c = ri(1, 5), s = c * (r ** (k + 1) - 1) / (r - 1);
    return { q: `$${c} + ${c * r} + ${c * r * r} + \\cdots + ${c * r ** k}$ 的总和是多少？（每项乘 ${r}）`, a: s, v: sum(range(0, k).map(i => c * r ** i)),
      steps: [['找出公比和指数', `首项 ${c}，公比 ${r}，末项 $${c} \\cdot ${r}^{${k}}$。`], ['错位相减的公式', `$${c} \\cdot \\frac{${r}^{${k + 1}} - 1}{${r} - 1}$。`], ['计算', `$${r}^{${k + 1}} = ${r ** (k + 1)}$，所以 $${c} \\times \\frac{${r ** (k + 1) - 1}}{${r - 1}} = ${s}$。`]] };
  });
  def('loopcount', '数循环次数', () => {
    const n = ri(8, 60), t = ri(0, 2); let c = 0;
    const src = ['for i in range(n):\n    for j in range(i):\n        work()', 'for i in range(n):\n    for j in range(i, n):\n        work()', 'm = 1\nwhile m <= n:\n    for j in range(m):\n        work()\n    m *= 2'][t];
    if (t === 0) for (let i = 0; i < n; i++) c += i; else if (t === 1) for (let i = 0; i < n; i++) c += n - i; else for (let m = 1; m <= n; m *= 2) c += m;
    const K = 2 ** Math.floor(Math.log2(n)), a = [n * (n - 1) / 2, n * (n + 1) / 2, 2 * K - 1][t];
    const steps = [[['内层次数', '$i$ 从 0 到 $n-1$，内层依次跑 0、1、2、…、$n-1$ 次。'], ['求和', `$\\frac{n(n-1)}{2} = \\frac{${n} \\times ${n - 1}}{2} = ${a}$。`]],
      [['内层次数', '内层跑 $n - i$ 次：$n$、$n-1$、…、1。'], ['求和', `$\\frac{n(n+1)}{2} = \\frac{${n} \\times ${n + 1}}{2} = ${a}$。`]],
      [['每轮次数', `$m$ 是 1、2、4、…、${K}（不超过 ${n} 的最大 2 的次方）。`], ['翻倍数列求和', `末项的 2 倍减 1：$2 \\times ${K} - 1 = ${a}$。`]]][t];
    return { q: `$n = ${n}$ 时，\`work()\` 执行几次？\n\n\`\`\`python\n${src}\n\`\`\``, a, v: c, steps };
  });
  /* —— 离散 —— */
  def('logiceval', '逻辑求值', () => {
    const p = Math.random() < .5, q = Math.random() < .5, r = Math.random() < .5, w = x => x ? '真' : '假', T = x => x ? 'True' : 'False';
    const f = pick([['not p or (q and r)', !p || (q && r), [['先算括号', `\`q and r\` = ${w(q && r)}。`], ['算 not', `\`not p\` = ${w(!p)}。`]]],
      ['not (p or q) and r', !(p || q) && r, [['先算括号', `\`p or q\` = ${w(p || q)}。`], ['算 not', `取反得 ${w(!(p || q))}。`]]],
      ['(p != q) or not r', (p !== q) || !r, [['先算括号（XOR）', `\`p != q\` = ${w(p !== q)}。`], ['算 not', `\`not r\` = ${w(!r)}。`]]]]);
    const v = new Function('p', 'q', 'r', 'return ' + f[0].replace(/not/g, '!').replace(/ and /g, '&&').replace(/ or /g, '||'))(p, q, r);
    return { q: `\`p = ${T(p)}, q = ${T(q)}, r = ${T(r)}\`。\`${f[0]}\` 是？`, opts: [['真', f[1]], ['假', !f[1]]], v: v === f[1], steps: [...f[2], ['合起来', `结果是 ${w(f[1])}。`]] };
  });
  def('demorgan', '条件取反', () => {
    const N = { '<': '>=', '>': '<=', '<=': '>', '>=': '<' }, a = pick(['<', '>', '<=', '>=']), b = pick(['<', '>', '<=', '>=']), m = ri(1, 20), n = ri(1, 20), and = Math.random() < .5, o = and ? 'and' : 'or', o2 = and ? 'or' : 'and';
    const strict = { '>=': '>', '<=': '<', '>': '>=', '<': '<=' };
    return { q: `\`not (x ${a} ${m} ${o} y ${b} ${n})\` 等价于？`, v: true,
      opts: [[`\`x ${N[a]} ${m} ${o2} y ${N[b]} ${n}\``, true], [`\`x ${N[a]} ${m} ${o} y ${N[b]} ${n}\``, false], [`\`x ${a} ${m} ${o2} y ${b} ${n}\``, false], [`\`x ${strict[N[a]]} ${m} ${o2} y ${strict[N[b]]} ${n}\``, false]],
      steps: [['not 进括号', `${o} 变成 ${o2}，每一项都取反。`], ['取反比较符', `\`${a}\` 的反面是 \`${N[a]}\`，\`${b}\` 的反面是 \`${N[b]}\`。注意等号要跟着变。`], ['结果', `\`x ${N[a]} ${m} ${o2} y ${N[b]} ${n}\`。`]] };
  });
  def('inclexcl', '容斥计数', () => {
    const [p, q] = pick([[2, 3], [2, 5], [3, 5], [4, 6], [3, 7], [6, 9]]), n = ri(4, 30) * 10, L = p * q / gcd(p, q), A = Math.floor(n / p), B = Math.floor(n / q), C = Math.floor(n / L);
    return { q: `1 到 ${n} 里，能被 ${p} 或 ${q} 整除的整数有几个？`, a: A + B - C, v: range(1, n).filter(x => x % p === 0 || x % q === 0).length,
      steps: [['分别数', `$\\lfloor ${n}/${p} \\rfloor = ${A}$，$\\lfloor ${n}/${q} \\rfloor = ${B}$。`], ['数重叠', `同时整除就是被最小公倍数 ${L} 整除：$\\lfloor ${n}/${L} \\rfloor = ${C}$。`], ['容斥', `$${A} + ${B} - ${C} = ${A + B - C}$。`]] };
  });
  def('setsize', '集合大小', () => {
    const both = ri(2, 15), oa = ri(3, 30), ob = ri(3, 30), no = ri(0, 12), t = both + oa + ob + no;
    return { q: `${t} 个用户里，${oa + both} 人开了通知，${ob + both} 人开了定位，${both} 人两个都开。两个都没开的有几人？`, a: no, v: t - (oa + both + ob + both - both),
      steps: [['求并集', `至少开一个：$${oa + both} + ${ob + both} - ${both} = ${oa + ob + both}$。`], ['用总数减', `$${t} - ${oa + ob + both} = ${no}$。`]] };
  });
  def('bin2dec', '二进制转十进制', () => {
    const n = ri(9, 255), s = n.toString(2), on = [...s].map((c, i) => c === '1' ? 2 ** (s.length - 1 - i) : 0).filter(Boolean);
    return { q: `二进制 \`${s}\` 是十进制的多少？`, a: n, v: parseInt(s, 2), steps: [['标上位值', `从左到右：${range(0, s.length - 1).map(i => 2 ** (s.length - 1 - i)).join('、')}。`], ['挑出是 1 的位', on.join('、')], ['相加', `$${on.join(' + ')} = ${n}$。`]] };
  });
  def('dec2bin', '十进制转二进制', () => {
    const n = ri(9, 130), rs = []; let m = n; while (m) { rs.push([m, m >> 1, m & 1]); m >>= 1; }
    const s = rs.map(r => r[2]).reverse().join('');
    return { q: `十进制 ${n} 的二进制是？`, a: s, v: n.toString(2), text: true, steps: [['一直除以 2，记余数', rs.map(r => `${r[0]} → ${r[1]} 余 ${r[2]}`).join('；') + '。'], ['从最后一个余数往回读', `\`${s}\`。`]] };
  });
  def('bitops', '位运算', () => {
    const a = ri(3, 31), b = ri(3, 31), o = pick(['&', '|', '^']), L = Math.max(a, b).toString(2).length, B = x => x.toString(2).padStart(L, '0'), r = o === '&' ? a & b : o === '|' ? a | b : a ^ b;
    const v = o === '&' ? r : o === '|' ? a + b - (a & b) : a + b - 2 * (a & b);
    return { q: `\`${a} ${o} ${b}\` 等于多少？（十进制）`, a: r, v, steps: [['写成二进制对齐', `${a} = \`${B(a)}\`，${b} = \`${B(b)}\`。`], ['逐位计算', `${{ '&': '都是 1 才是 1', '|': '有 1 就是 1', '^': '不同才是 1' }[o]}：\`${B(r)}\`。`], ['转回十进制', `${r}。`]] };
  });
  def('invariantgen', 'Kadane 手推', () => {
    const a = range(1, 6).map(() => ri(-6, 7)); let h = -1e9, b = -1e9; const hs = a.map(x => { h = Math.max(x, h + x); b = Math.max(b, h); return h; });
    let v = -1e9; for (let i = 0; i < 6; i++) for (let j = i, s = 0; j < 6; j++) { s += a[j]; v = Math.max(v, s); }
    return { q: `数组 \`[${a.join(', ')}]\` 的最大子数组和是多少？（至少取一个元素）`, a: b, v, steps: [['不变量', '`here` = 以当前位置结尾的最大和 = max(x, here + x)。'], ['逐格推进', `here 依次是 ${hs.join('、')}。`], ['取历史最大', `最大的是 ${b}。`]] };
  });
  def('indsum', '反证与找反例', () => {
    const c = pick([[1, 3, 4], [1, 5, 8], [1, 7, 10], [1, 6, 10], [1, 4, 9]]), amts = range(5, 30).filter(n => greedy(n) > opt(n));
    function greedy(n) { let k = 0; for (const x of [...c].reverse()) { k += Math.floor(n / x); n %= x; } return k; }
    function opt(n) { const d = [0]; for (let i = 1; i <= n; i++) d[i] = 1 + Math.min(...c.filter(x => x <= i).map(x => d[i - x])); return d[n]; }
    const n = pick(amts), g = greedy(n), o = opt(n), way = []; let m = n; while (m) { const x = c.find(x => x <= m && opt(m - x) === opt(m) - 1); way.push(x); m -= x; }
    return { q: `面额 ${c.join('、')}，要凑 ${n}。贪心（先拿大的）要 ${g} 枚，最少其实要几枚？`, a: o, v: way.length, steps: [['试试不拿最大的', '贪心不一定最优，要看看其他组合。'], ['找到更好的', `$${way.sort((x, y) => y - x).join(' + ')} = ${n}$，只要 ${o} 枚。`], ['结论', `这就是一个反例，证明贪心在面额 ${c.join('、')} 上不正确。`]] };
  });
  def('permgen', '排列', () => {
    const n = ri(4, 10), k = ri(2, Math.min(4, n)), t = range(0, k - 1).map(i => n - i), a = t.reduce((x, y) => x * y, 1);
    return { q: `从 ${n} 个人里选 ${k} 个，分别担任 ${k} 个**不同**职位，有几种安排？`, a, v: fact(n) / fact(n - k), steps: [['顺序重要吗', '职位不同，交换两人结果就不同，所以是排列。'], [`从 ${n} 往下乘 ${k} 个`, `$${t.join(' \\times ')} = ${a}$。`]] };
  });
  def('combgen', '组合', () => {
    const n = ri(5, 12), k = ri(2, 4), t = range(0, k - 1).map(i => n - i), P = t.reduce((x, y) => x * y, 1);
    return { q: `从 ${n} 个人里选出 ${k} 人小组（不分职位），有几种？`, a: P / fact(k), v: comb(n, k), steps: [['先当排列', `$${t.join(' \\times ')} = ${P}$。`], ['除掉重复', `每组 ${k} 人有 $${k}! = ${fact(k)}$ 种顺序。`], ['相除', `$${P} \\div ${fact(k)} = ${P / fact(k)}$。`]] };
  });
  def('brutegen', '估算暴力规模', () => {
    const t = ri(0, 3), n = [ri(100, 900), ri(5, 14), ri(4, 7), ri(10, 40)][t];
    const D = [[`${n} 个用户，两两比较`, n * (n - 1) / 2, comb(n, 2), `选 2 个配对：$\\binom{${n}}{2} = \\frac{${n} \\times ${n - 1}}{2}$`], [`${n} 个开关，每个开或关`, 2 ** n, sum(range(0, n).map(k => comb(n, k))), `每个 2 种：$2^{${n}}$`], [`${n} 个任务的所有执行顺序`, fact(n), range(1, n).reduce((x, y) => x * y, 1), `全排列：$${n}!$`], [`${n} 个数里任选 3 个`, comb(n, 3), n * (n - 1) * (n - 2) / 6, `$\\binom{${n}}{3} = \\frac{${n} \\times ${n - 1} \\times ${n - 2}}{6}$`]][t];
    return { q: `暴力枚举「${D[0]}」，总共几种情况？`, a: D[1], v: D[2], steps: [['判断类型', D[3] + '。'], ['计算', `等于 ${D[1]}。`]] };
  });
  def('diceprob', '两颗骰子', () => {
    const s = ri(3, 11), ways = []; for (let i = 1; i <= 6; i++) if (s - i >= 1 && s - i <= 6) ways.push(`(${i},${s - i})`);
    return { q: `掷两颗骰子，点数和是 ${s} 的概率？（写成分数）`, a: frac(ways.length, 36), v: (6 - Math.abs(s - 7)) / 36, steps: [['总情况', '$6 \\times 6 = 36$ 种。'], ['符合的', `${ways.join(' ')}，共 ${ways.length} 种。`], ['相除', `$\\frac{${ways.length}}{36} = ${tf(ways.length, 36)}$。`]] };
  });
  def('expectgen', '平均耗时', () => {
    const h = pick([50, 60, 70, 75, 80, 90, 95]), a = ri(1, 9), b = ri(2, 20) * 10, E = r2(h / 100 * a + (100 - h) / 100 * b);
    return { q: `缓存命中率 ${h}%，命中要 ${a} ms，未命中要 ${b} ms。平均多少 ms？`, a: E, v: b - h / 100 * (b - a), steps: [['命中的部分', `$${h / 100} \\times ${a} = ${r2(h / 100 * a)}$。`], ['未命中的部分', `$${r2(1 - h / 100)} \\times ${b} = ${r2((100 - h) / 100 * b)}$。`], ['相加', `${E} ms。`]] };
  });
  def('atleast', '至少一次', () => {
    const p = pick([10, 20, 25, 30, 40, 50]), n = ri(2, 4), q = (100 - p) / 100, a = r2(1 - q ** n); let v = 0; for (let i = 0; i < n; i++) v += q ** i * p / 100;
    return { q: `每次成功率 ${p}%，互相独立。试 ${n} 次，至少成功一次的概率？（小数，保留两位以上）`, a, v, steps: [['先算反面', `每次失败的概率 ${q}，${n} 次全失败：$${q}^{${n}} = ${r2(q ** n)}$。`], ['用 1 减', `$1 - ${r2(q ** n)} = ${a}$。`]] };
  });
  def('modgen', '大数取模', () => {
    const m = ri(3, 13), a = ri(20, 999), b = ri(20, 999), c = ri(5, 99), r = (a * b + c) % m;
    return { q: `$(${a} \\times ${b} + ${c}) \\bmod ${m}$ 是多少？`, a: r, v: Number((BigInt(a) * BigInt(b) + BigInt(c)) % BigInt(m)), steps: [['各自先取模', `$${a} \\to ${a % m}$，$${b} \\to ${b % m}$，$${c} \\to ${c % m}$。`], ['用小数字算', `$${a % m} \\times ${b % m} + ${c % m} = ${(a % m) * (b % m) + c % m}$。`], ['再取一次模', `得 ${r}。`]] };
  });
  def('gcdgen', '辗转相除', () => {
    const g = ri(2, 15), x = ri(5, 30) * g, y = ri(2, 20) * g, st = []; let a = Math.max(x, y), b = Math.min(x, y); const A = a, B = b;
    while (b) { st.push(`$${a} \\bmod ${b} = ${a % b}$`);[a, b] = [b, a % b]; }
    let v = 1; for (let i = 1; i <= B; i++) if (A % i === 0 && B % i === 0) v = i;
    return { q: `$\\gcd(${A}, ${B})$ 是多少？`, a, v, steps: [['一直取余数', st.join('，') + '。'], ['余数到 0 就停', `此时另一个数 ${a} 就是答案。`]] };
  });
  def('modpow', '次方取模', () => {
    const b = ri(2, 9), m = pick([5, 7, 9, 10, 11]), e = ri(15, 90), seen = []; let x = 1 % m, v = 1 % m; for (let i = 0; i < e; i++) v = v * b % m;
    const pos = {}; let start, per, i = 0; for (; ;) { x = x * b % m; i++; if (pos[x]) { start = pos[x]; per = i - pos[x]; break; } pos[x] = i; seen.push(x); }
    const idx = (e - start) % per + start, a = seen[idx - 1];
    return { q: `$${b}^{${e}} \\bmod ${m}$ 是多少？`, a, v, steps: [['列出前几次方的余数', `从 1 次方开始：${seen.join('、')}，然后开始重复。`], ['找周期', `从第 ${start} 个开始循环，周期是 ${per}。`], ['定位', `第 ${e} 个等同于第 ${idx} 个，也就是 ${a}。`]] };
  });
  def('handshake', '握手定理', () => {
    const n = ri(4, 7), E = [], d = Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.random() < .5 || (j === i + 1)) { E.push([i, j]); d[i]++; d[j]++; }
    return { q: `无向图各点的度是 ${d.join('、')}。总共几条边？`, a: E.length, v: sum(d) / 2, steps: [['加总度数', `${d.join(' + ')} = ${sum(d)}。`], ['除以 2', `每条边被两端各数一次：$${sum(d)} \\div 2 = ${E.length}$。`]] };
  });
  def('treegen', '树的大小', () => {
    const b = pick([2, 2, 3, 4]), L = ri(3, b === 2 ? 9 : 5), t = range(0, L - 1).map(i => b ** i), a = (b ** L - 1) / (b - 1);
    return { q: `满 ${b} 叉树有 ${L} 层（根是第 1 层），共几个节点？`, a, v: sum(t), steps: [['每层数量', t.join('、') + '。'], ['等比求和', `$\\frac{${b}^{${L}} - 1}{${b} - 1} = ${a}$。`]] };
  });
  def('gridgraph', '网格的边数', () => {
    const r = ri(3, 12), c = ri(3, 12); let v = 0; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) { if (i + 1 < r) v++; if (j + 1 < c) v++; }
    return { q: `$${r} \\times ${c}$ 的格子（${r} 行 ${c} 列），相邻格（上下左右）连一条边，共几条边？`, a: r * (c - 1) + c * (r - 1), v, steps: [['横向的边', `每行 ${c - 1} 条，${r} 行：${r * (c - 1)}。`], ['纵向的边', `每列 ${r - 1} 条，${c} 列：${c * (r - 1)}。`], ['相加', `${r * (c - 1) + c * (r - 1)}。`]] };
  });
  /* —— 算法分析 —— */
  const ORD = [['1', () => 0], ['\\log n', 1], ['\\sqrt{n}', 2], ['n', 3], ['n \\log n', 4], ['n^2', 5], ['n^3', 6], ['2^n', 7]];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  def('bigosimplify', '化简大 O', () => {
    const ids = shuffle(range(1, 7)).slice(0, 3), top = Math.max(...ids), c = ids.map(() => ri(2, 90));
    const others = shuffle(range(1, 7).filter(i => i !== top)).slice(0, 3);
    const N = 1e3, f = [() => 1, n => Math.log2(n), n => Math.sqrt(n), n => n, n => n * Math.log2(n), n => n * n, n => n ** 3, n => 2 ** n];
    return { q: `$${ids.map((i, k) => `${c[k]}${/^\d/.test(ORD[i][0]) ? ' \\cdot ' : ' '}${ORD[i][0]}`).join(' + ')}$ 的大 O 是？`, v: ids.every(i => f[i](N) <= f[top](N)),
      opts: [[`$O(${ORD[top][0]})$`, true], ...others.map(i => [`$O(${ORD[i][0]})$`, false])], steps: [['丢掉系数', `剩下 $${ids.map(i => ORD[i][0]).join('$、$')}$。`], ['按增长排序', '$\\log n < \\sqrt{n} < n < n \\log n < n^2 < n^3 < 2^n$。'], ['留最大的', `$O(${ORD[top][0]})$。`]] };
  });
  def('scaletime', '预测运行时间', () => {
    const k = ri(1, 3), m = pick([2, 3, 4, 5, 10]), t = ri(1, 6), n = pick([100, 500, 1000]);
    return { q: `一个 $O(n${k > 1 ? '^' + k : ''})$ 的程序处理 ${n} 条要 ${t} 秒，处理 ${n * m} 条大约几秒？`, a: t * m ** k, v: t * ((n * m) ** k / n ** k), steps: [['数据变几倍', `$${n * m} \\div ${n} = ${m}$ 倍。`], ['时间变几倍', `$${m}^{${k}} = ${m ** k}$ 倍。`], ['相乘', `$${t} \\times ${m ** k} = ${t * m ** k}$ 秒。`]] };
  });
  def('mastergen', '主定理', () => {
    const b = pick([2, 2, 3, 4]), d = ri(0, 2), mode = ri(-1, 1); let a = b ** d; if (mode > 0) a = b ** (d + 1); if (mode < 0) a = d ? b ** (d - 1) : 1;
    const e = Math.round(Math.log(a) / Math.log(b)), P = x => x === 0 ? '1' : x === 1 ? 'n' : `n^${x}`, L = x => x === 0 ? '\\log n' : `${P(x)} \\log n`;
    const key = a < b ** d ? P(d) : a === b ** d ? L(d) : P(e), all = ['\\log n', 'n', 'n \\log n', 'n^2', 'n^2 \\log n', 'n^3', '1'];
    const T = n => n < 1 ? 0 : a * T(n / b) + n ** d; // 数值验证
    const F = { '1': () => 1, '\\log n': n => Math.log2(n), 'n': n => n, 'n \\log n': n => n * Math.log2(n), 'n^2': n => n * n, 'n^2 \\log n': n => n * n * Math.log2(n), 'n^3': n => n ** 3 };
    const x1 = b ** 24, x2 = b ** 48, ratio = (T1(x2) / F[key](x2)) / (T1(x1) / F[key](x1)); function T1(n) { let s = 0, w = 1; while (n >= 1) { s += w * n ** d; w *= a; n /= b; } return s; }
    return { q: `$T(n) = ${a === 1 ? '' : a}T(\\frac{n}{${b}}) + ${P(d)}$ 的复杂度？`, v: ratio > .85 && ratio < 1.15, opts: [[`$O(${key})$`, true], ...shuffle(all.filter(x => x !== key)).slice(0, 3).map(x => [`$O(${x})$`, false])],
      steps: [['找 a、b、d', `$a = ${a}$，$b = ${b}$，$d = ${d}$。`], ['比较 a 和 b^d', `$b^d = ${b ** d}$，$a ${a < b ** d ? '<' : a === b ** d ? '=' : '>'} b^d$。`], [a < b ** d ? '顶层说了算' : a === b ** d ? '每层一样，乘上层数' : '底层说了算', `$O(${key})$。`]] };
  });
  def('climbgen', '爬楼梯 DP', () => {
    const n = ri(4, 9), S = pick([[1, 2], [1, 3], [1, 2, 3], [2, 3]]), f = [1]; for (let i = 1; i <= n; i++) f[i] = sum(S.filter(s => s <= i).map(s => f[i - s]));
    const br = m => m === 0 ? 1 : m < 0 ? 0 : sum(S.map(s => br(m - s)));
    return { q: `每次可以爬 ${S.join('、')} 阶，爬到第 ${n} 阶有几种方法？`, a: f[n], v: br(n), steps: [['写递推式', `$f(i) = ${S.map(s => `f(i-${s})`).join(' + ')}$，$f(0) = 1$，负数算 0。`], ['从小算到大', f.map((x, i) => `f(${i})=${x}`).join('，') + '。']] };
  });
  def('doublecopy', '扩容搬运量', () => {
    const n = ri(5, 200); let c = 1, m = 0, l = []; for (let s = 0; s < n; s++) if (s === c) { m += s; l.push(s); c *= 2; }
    return { q: `动态数组容量从 1 开始，满了翻倍。append ${n} 个元素，总共搬运几个？`, a: m, v: 2 ** Math.ceil(Math.log2(n)) - 1, steps: [['每次扩容搬多少', `${l.join('、')}（最终容量 ${c}）。`], ['翻倍数列求和', `= ${m}，比最终容量少 1。`]] };
  });
  def('amortavg', '均摊成本', () => {
    const k = pick([5, 10, 20, 50]), c = ri(1, 4), big = k * ri(1, 6);
    return { q: `每次操作花 ${c}，但每第 ${k} 次要**额外**花 ${big}。均摊每次多少？`, a: c + big / k, v: (c * k * 100 + big * 100) / (k * 100), steps: [['看一个周期', `${k} 次操作：$${k} \\times ${c} + ${big} = ${k * c + big}$。`], ['平均', `$${k * c + big} \\div ${k} = ${c + big / k}$。`]] };
  });
  /* —— 线性代数 —— */
  const V = n => range(1, n).map(() => ri(-5, 7)), M2 = () => [V(2), V(2)], tm = m => `\\begin{bmatrix} ${m.map(r => r.join(' & ')).join(' \\\\ ')} \\end{bmatrix}`;
  const dot = (a, b) => sum(a.map((x, i) => x * b[i])), dots = (a, b) => a.map((x, i) => `${par(x)} \\times ${par(b[i])}`).join(' + ');
  def('dotgen', '点积', () => {
    const n = ri(2, 4), a = V(n), b = V(n); let v = 0; for (let i = 0; i < n; i++) v += a[i] * b[i];
    return { q: `$[${a.join(', ')}] \\cdot [${b.join(', ')}]$ 等于多少？`, a: dot(a, b), v, steps: [['对应相乘', a.map((x, i) => `$${par(x)} \\times ${par(b[i])} = ${x * b[i]}$`).join('，') + '。'], ['相加', `${dot(a, b)}。`]] };
  });
  def('normgen', '两点距离', () => {
    const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), x = ri(-6, 6), y = ri(-6, 6), s = pick([1, -1]);
    return { q: `点 $(${x}, ${y})$ 和 $(${x + a * s}, ${y + b})$ 的距离？`, a: c, v: Math.hypot(a, b), steps: [['相减', `差是 $(${a * s}, ${b})$。`], ['平方相加', `$${a * a} + ${b * b} = ${a * a + b * b}$。`], ['开根号', `$\\sqrt{${a * a + b * b}} = ${c}$。`]] };
  });
  def('vecadd', '垂直条件', () => {
    const k = ri(-6, 6), b = pick([1, 2, 3, -1, -2]), a2 = ri(1, 4), c = -k * b * 1, n1 = a2, m = c; // n1*m' + k*b = 0
    return { q: `$[${n1}, k]$ 和 $[${m}, ${b * n1}]$ 互相垂直，$k$ 是多少？`, a: k, v: -(n1 * m) / (b * n1), steps: [['垂直则点积为 0', `$${n1} \\times ${par(m)} + ${par(b * n1)}k = 0$。`], ['解方程', `$${par(b * n1)}k = ${-n1 * m}$，$k = ${k}$。`]] };
  });
  def('matvec', '矩阵乘向量', () => {
    const A = M2(), x = V(2), r = A.map(w => dot(w, x));
    return { q: `$${tm(A)} ${tm(x.map(i => [i]))}$ 的结果？写成 \`a,b\`。`, a: r.join(','), v: [x[0] * A[0][0] + x[1] * A[0][1], x[0] * A[1][0] + x[1] * A[1][1]].join(','), text: true, steps: [['第 1 行做点积', `$${dots(A[0], x)} = ${r[0]}$。`], ['第 2 行做点积', `$${dots(A[1], x)} = ${r[1]}$。`]] };
  });
  def('matmul', '矩阵相乘', () => {
    const A = M2(), B = M2(), i = ri(0, 1), j = ri(0, 1), col = [B[0][j], B[1][j]], w = ['左上', '右上', '左下', '右下'][i * 2 + j];
    return { q: `$${tm(A)} ${tm(B)}$ 的**${w}角**是多少？`, a: dot(A[i], col), v: A[i][0] * B[0][j] + A[i][1] * B[1][j], steps: [['取行和列', `第 ${i + 1} 行 $[${A[i].join(', ')}]$，第 ${j + 1} 列 $[${col.join(', ')}]$。`], ['点积', `$${dots(A[i], col)} = ${dot(A[i], col)}$。`]] };
  });
  def('matcost', '乘法顺序', () => {
    const [a, b, c, d] = range(1, 4).map(() => ri(1, 10) * 5), l = a * b * c + a * c * d, r = b * c * d + a * b * d;
    return { q: `$A$ 是 $${a} \\times ${b}$，$B$ 是 $${b} \\times ${c}$，$C$ 是 $${c} \\times ${d}$。选最好的括号，最少要几次乘法？`, a: Math.min(l, r), v: l < r ? c * (a * b + a * d) : b * (c * d + a * d), steps: [['算 (AB)C', `$${a} \\cdot ${b} \\cdot ${c} + ${a} \\cdot ${c} \\cdot ${d} = ${l}$。`], ['算 A(BC)', `$${b} \\cdot ${c} \\cdot ${d} + ${a} \\cdot ${b} \\cdot ${d} = ${r}$。`], ['取较小', `${Math.min(l, r)}。`]] };
  });
  /* —— 微积分 —— */
  def('avgrate', '平均变化率', () => {
    const a = ri(1, 3), b = ri(-5, 5), x1 = ri(-3, 3), x2 = x1 + ri(1, 5), f = x => a * x * x + b * x;
    return { q: `$f(x) = ${quad(a, b, 0)}$，从 $x = ${x1}$ 到 $x = ${x2}$ 的平均变化率？`, a: (f(x2) - f(x1)) / (x2 - x1), v: a * (x1 + x2) + b, steps: [['两端的值', `$f(${x2}) = ${f(x2)}$，$f(${x1}) = ${f(x1)}$。`], ['斜率公式', `$\\frac{${f(x2)} - ${par(f(x1))}}{${x2} - ${par(x1)}} = ${(f(x2) - f(x1)) / (x2 - x1)}$。`]] };
  });
  def('limgen', '无穷远处的极限', () => {
    const q = ri(1, 5), r = ri(1, 6), p = q * r, b = ri(1, 90), c = ri(1, 90), n = 1e9;
    return { q: `$\\lim_{n \\to \\infty} \\frac{${p}n^2 + ${b}n}{${lin(q, 0, 'n')}^2 + ${c}}$ 等于多少？`, a: r, v: Math.round((p * n * n + b * n) / (q * n * n + c)), steps: [['上下同除以 $n^2$', `分子变 $${p} + \\frac{${b}}{n}$，分母变 $${q} + \\frac{${c}}{n^2}$。`], ['让 n 变很大', '带 $n$ 分母的都趋近 0。'], ['剩下最高次的系数比', `$\\frac{${p}}{${q}} = ${r}$。`]] };
  });
  def('extremum', '用导数找极值', () => {
    const h = ri(-6, 8), a = ri(1, 4), c = ri(-9, 9), b = -2 * a * h;
    return { q: `$f(x) = ${quad(a, b, c)}$，它的导数是 $${lin(2 * a, b)}$。最低点在 $x$ 等于多少？`, a: h, v: -b / (2 * a), steps: [['令导数为 0', `$${lin(2 * a, b)} = 0$。`], ['解方程', `$x = ${-b} \\div ${2 * a} = ${h}$。`], ['确认是最低点', `左边斜率为负、右边为正，先降后升。`]] };
  });
  const nd = (f, x) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;
  def('powerrule', '幂规则', () => {
    const c = ri(1, 6), n = ri(2, 4), x = ri(1, 3), a = c * n * x ** (n - 1);
    return { q: `$f(x) = ${c === 1 ? '' : c}x^${n}$，求 $f'(${x})$。`, a, v: Math.round(nd(t => c * t ** n, x)), steps: [['次方拿下来，次方减 1', `$f'(x) = ${c * n}x${n > 2 ? '^' + (n - 1) : ''}$。`], ['代入', `$${c * n} \\times ${x}${n > 2 ? `^${n - 1}` : ''} = ${a}$。`]] };
  });
  def('polyderiv', '多项式求导', () => {
    const a = ri(1, 4), b = ri(-6, 6), c = ri(-6, 6), x = ri(-2, 3), r = 3 * a * x * x + 2 * b * x + c, L = c < 0 ? `- ${-c}` : `+ ${c}`;
    return { q: `$f(x) = ${a === 1 ? '' : a}x^3 ${sg(b)}x^2 ${L}x$，求 $f'(${x})$。`, a: r, v: Math.round(nd(t => a * t ** 3 + b * t * t + c * t, x)), steps: [['逐项求导', `$f'(x) = ${3 * a}x^2 ${sg(2 * b)}x ${L}$。`], ['代入', `$${3 * a} \\times ${x * x} ${sg(2 * b)} \\times ${par(x)} ${L} = ${r}$。`]] };
  });
  def('chaingen', '链式法则', () => {
    const a = ri(2, 5), b = ri(-4, 4), n = ri(2, 4), x = ri(0, 2), u = a * x + b, r = n * a * u ** (n - 1);
    return { q: `$f(x) = (${lin(a, b)})^${n}$，求 $f'(${x})$。`, a: r, v: Math.round(nd(t => (a * t + b) ** n, x)), steps: [['外层求导', `$${n}(${lin(a, b)})^{${n - 1}}$。`], ['乘上内层导数', `内层导数是 ${a}，得 $${n * a}(${lin(a, b)})^{${n - 1}}$。`], ['代入', `括号里是 ${u}：$${n * a} \\times ${par(u)}^{${n - 1}} = ${r}$。`]] };
  });
  def('gdstep', '梯度下降一步', () => {
    const c = ri(-4, 6), x = c + pick([-10, -5, 5, 10]), e = pick([.1, .2, .3, .4]), g = 2 * (x - c), r = r2(x - e * g);
    return { q: `$f(x) = (${lin(1, -c)})^2$，现在 $x = ${x}$，学习率 ${e}。走一步后 $x$ 是多少？`, a: r, v: c + (x - c) * (1 - 2 * e), steps: [['求导', `$f'(x) = 2(${lin(1, -c)})$。`], ['此刻的斜率', `代入 ${x}：${g}。`], ['往反方向走', `$${x} - ${e} \\times ${par(g)} = ${r}$。`]] };
  });
  def('polyint', '定积分', () => {
    const n = ri(1, 3), c = (n + 1) * ri(1, 3), a = ri(0, 2), b = a + ri(1, 3), F = x => c / (n + 1) * x ** (n + 1); let v = 0; const N = 2000, h = (b - a) / N; for (let i = 0; i < N; i++) v += c * (a + (i + .5) * h) ** n * h;
    const k = c / (n + 1), ks = k === 1 ? '' : k;
    return { q: `$\\int_{${a}}^{${b}} ${c}x${n > 1 ? '^' + n : ''}\\, dx$ 等于多少？`, a: F(b) - F(a), v: Math.round(v), steps: [['找原函数', `次方加 1、除以新次方：$${ks}x^${n + 1}$。`], ['头尾相减', `$${F(b)} - ${F(a)} = ${F(b) - F(a)}$。`]] };
  });
  def('prefixgen', '前缀和', () => {
    const a = range(1, 7).map(() => ri(-5, 9)), P = [0]; a.forEach(x => P.push(P[P.length - 1] + x)); const l = ri(0, 3), r = ri(l + 1, 6);
    return { q: `前缀和 \`P = [${P.join(', ')}]\`（\`P[0] = 0\`）。求原数组索引 ${l} 到 ${r}（包含）的和。`, a: P[r + 1] - P[l], v: sum(a.slice(l, r + 1)), steps: [['写成左闭右开', `\`[${l}, ${r + 1})\`。`], ['相减', `$P[${r + 1}] - P[${l}] = ${P[r + 1]} - ${par(P[l])} = ${P[r + 1] - P[l]}$。`]] };
  });
  def('diffgen', '差分更新', () => {
    const n = 8, ops = range(1, 3).map(() => { const l = ri(0, 5); return [l, ri(l, 7), ri(1, 9)]; }), i = ri(1, 6), d = Array(n + 1).fill(0), b = Array(n).fill(0); ops.forEach(([l, r, v]) => { d[l] += v; d[r + 1] -= v; for (let k = l; k <= r; k++) b[k] += v; });
    return { q: `长度 8 的全 0 数组，依序做：${ops.map(([l, r, v]) => `[${l}..${r}] 加 ${v}`).join('；')}。索引 ${i} 最后是多少？`, a: sum(d.slice(0, i + 1)), v: b[i], steps: [['写差分数组', `\`[${d.slice(0, n).join(', ')}]\`。`], [`累加到索引 ${i}`, `= ${b[i]}。`], ['直接核对', ops.map(([l, r, v]) => `[${l}..${r}] ${l <= i && i <= r ? `包含 ${i}，加 ${v}` : `不含 ${i}`}`).join('；') + '。']] };
  });
  /* —— 实战 —— */
  def('constraintgen', '由数据量选复杂度', () => {
    const t = pick([[pick([18, 20, 22]), '2^n', ['n!', '3^n', 'n^{12}'], n => 2 ** n], [pick([200, 300, 400]), 'n^3', ['2^n', 'n^4', 'n!'], n => n ** 3], [pick([3000, 5000, 8000]), 'n^2', ['n^3', '2^n', 'n^2 \\sqrt{n}'], n => n * n], [pick([200000, 500000, 1000000]), 'n \\log n', ['n^2', 'n^3', '2^n'], n => n * Math.log2(n)]]);
    return { q: `$n$ 最多 ${t[0]}，时限 1 秒（每秒约 $10^8$ 步）。下面哪个跑得完？`, v: t[3](t[0]) <= 1e8, opts: [[`$O(${t[1]})$`, true], ...t[2].map(x => [`$O(${x})$`, false])], steps: [['代入正确选项', `约 ${Math.round(t[3](t[0])).toLocaleString('en-US')} 步，不超过一亿。`], ['其他选项', '代进去都远远超过一亿步。']] };
  });
  def('bsanswer', '对答案二分', () => {
    const p = range(1, 4).map(() => ri(3, 20)), H = ri(5, 10), need = k => sum(p.map(x => Math.ceil(x / k))); let v = 1; while (need(v) > H) v++;
    let lo = 1, hi = Math.max(...p); const log = []; while (lo < hi) { const m = (lo + hi) >> 1, ok = need(m) <= H; log.push(`k=${m} 需 ${need(m)} 小时，${ok ? '行' : '不行'}`); ok ? hi = m : lo = m + 1; }
    return { q: `香蕉堆 \`[${p.join(', ')}]\`，${H} 小时内吃完（每小时只吃一堆，最多 $k$ 根），最小的 $k$？`, a: lo, v, steps: [['检查函数', '所需小时 = 每堆 $\\lceil p / k \\rceil$ 的总和，$k$ 越大越省时间，有单调性。'], ['二分', log.join('；') + '。'], ['收敛', `最小可行的 $k = ${lo}$。`]] };
  });
  def('divpairs', '整除配对', () => {
    const k = ri(3, 6), a = range(1, 7).map(() => ri(1, 30)), c = Array(k).fill(0); a.forEach(x => c[x % k]++); let v = 0; for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) if ((a[i] + a[j]) % k === 0) v++;
    let r = comb(c[0], 2), parts = [`余 0：$\\binom{${c[0]}}{2} = ${r}$`]; for (let i = 1; i <= k - i; i++) { const z = i === k - i ? comb(c[i], 2) : c[i] * c[k - i]; r += z; parts.push(i === k - i ? `余 ${i} 自己配：${z}` : `余 ${i} 配余 ${k - i}：$${c[i]} \\times ${c[k - i]} = ${z}$`); }
    return { q: `\`[${a.join(', ')}]\` 里，有几对的和能被 ${k} 整除？`, a: r, v, steps: [['求每个余数的个数', c.map((x, i) => `余 ${i} 有 ${x} 个`).join('，') + '。'], ['余数互补的配对', parts.join('；') + '。'], ['相加', `${r} 对。`]] };
  });
  def('mixedreview', '全书混合', () => G[pick(Object.keys(G).filter(k => k !== 'mixedreview'))].make());

  root.GENS = G;
})(typeof window !== 'undefined' ? window : globalThis);
