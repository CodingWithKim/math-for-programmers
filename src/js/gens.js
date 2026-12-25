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
  def('sigma', tr('展开 Σ', 'Expand a Σ'), () => {
    const s = ri(1, 3), n = ri(3, 5), e = s + n - 1, a = ri(2, 4), b = ri(-3, 5);
    const xs = range(s, e), t = xs.map(i => a * i + b);
    return { q: (EN ? `What is $\\sum_{i=${s}}^{${e}} (${lin(a, b, 'i')})$?` : `计算 $\\sum_{i=${s}}^{${e}} (${lin(a, b, 'i')})$。`), a: sum(t), v: a * sum(xs) + b * n,
      steps: [[tr('找出 i 的值', 'List the values of i'), (EN ? `$i$ takes the values ${xs.join(', ')}. That's $${e} - ${s} + 1 = ${n}$ of them.` : `$i$ 依次是 ${xs.join('、')}，共 $${e} - ${s} + 1 = ${n}$ 个。`)], [tr('逐个代入', 'Plug in each one'), (EN ? `You get ${t.join(', ')}.` : `得到 ${t.join('、')}。`)], [tr('全部加起来', 'Add them all up'), (EN ? `$${t.map((x, i) => i ? sg(x) : x).join(' ')} = ${sum(t)}$.` : `$${t.map((x, i) => i ? sg(x) : x).join(' ')} = ${sum(t)}$。`)]] };
  });
  def('prodgen', tr('展开 ∏', 'Expand a ∏'), () => {
    const s = ri(1, 3), e = s + ri(2, 3), b = ri(0, 2), t = range(s, e).map(i => i + b), a = t.reduce((x, y) => x * y, 1);
    return { q: (EN ? `What is $\\prod_{i=${s}}^{${e}} ${b ? `(i + ${b})` : 'i'}$?` : `计算 $\\prod_{i=${s}}^{${e}} ${b ? `(i + ${b})` : 'i'}$。`), a, v: Math.round(fact(e + b) / fact(s + b - 1)),
      steps: [[tr('注意是连乘', 'Remember that it multiplies'), tr('∏ 是 `*=`，不是 `+=`。', '∏ is `*=`, not `+=`.')], [tr('逐个代入', 'Plug in each one'), (EN ? `$i$ goes from ${s} to ${e}, which gives you ${t.join(', ')}.` : `$i$ 从 ${s} 到 ${e}，得到 ${t.join('、')}。`)], [tr('全部乘起来', 'Multiply them all'), (EN ? `$${t.join(' \\times ')} = ${a}$.` : `$${t.join(' \\times ')} = ${a}$。`)]] };
  });
  def('fracadd', tr('分数加减', 'Add and subtract fractions'), () => {
    const b = ri(2, 9), d = ri(2, 9), a = ri(1, b - 1 || 1), c = ri(1, d - 1 || 1), minus = Math.random() < .4;
    const L = b * d / gcd(b, d), x = a * L / b, y = c * L / d, r = minus ? x - y : x + y, op = minus ? '-' : '+';
    return { q: (EN ? `What is $\\frac{${a}}{${b}} ${op} \\frac{${c}}{${d}}$? (Write a fraction.)` : `计算 $\\frac{${a}}{${b}} ${op} \\frac{${c}}{${d}}$（写成分数）。`), a: frac(r, L), v: a / b + (minus ? -1 : 1) * c / d,
      steps: [[tr('找公分母', 'Find a common denominator'), (EN ? `The smallest number that both ${b} and ${d} go into is ${L}.` : `${b} 和 ${d} 的最小公倍数是 ${L}。`)], [tr('通分', 'Convert both fractions'), (EN ? `$\\frac{${a}}{${b}} = \\frac{${x}}{${L}}$ and $\\frac{${c}}{${d}} = \\frac{${y}}{${L}}$.` : `$\\frac{${a}}{${b}} = \\frac{${x}}{${L}}$，$\\frac{${c}}{${d}} = \\frac{${y}}{${L}}$。`)], [tr('分子相', 'Work on the numerators: ') + (minus ? tr('减', 'subtract') : tr('加', 'add')), (EN ? `$\\frac{${x} ${op} ${y}}{${L}} = \\frac{${r}}{${L}}$${frac(r, L) !== `${r}/${L}` ? `, which simplifies to $${tf(r, L)}$` : ''}.` : `$\\frac{${x} ${op} ${y}}{${L}} = \\frac{${r}}{${L}}$${frac(r, L) !== `${r}/${L}` ? `，约分得 $${tf(r, L)}$` : ''}。`)]] };
  });
  def('pctback', tr('百分比倒推', 'Undo a percentage'), () => {
    const p = pick([10, 20, 25, 40, 50]), up = Math.random() < .5, x = ri(2, 20) * 20, m = up ? 100 + p : 100 - p, y = x * m / 100;
    return { q: (EN ? `A number goes ${up ? 'up' : 'down'} ${p}% and is now ${y}. What was it before?` : `一个数值${up ? '增加' : '减少'} ${p}% 之后是 ${y}，原来是多少？`), a: x, v: y / (m / 100),
      steps: [[tr('百分比换成乘法', 'Turn the percentage into a multiplication'), (EN ? `${up ? 'Up' : 'Down'} ${p}% means times ${m / 100}.` : `${up ? '增加' : '减少'} ${p}% 就是乘以 ${m / 100}。`)], [tr('列方程', 'Write an equation'), (EN ? `Call the old value $x$: $${m / 100}x = ${y}$.` : `设原值为 $x$：$${m / 100}x = ${y}$。`)], [tr('两边同除', 'Divide both sides'), (EN ? `$x = ${y} \\div ${m / 100} = ${x}$.` : `$x = ${y} \\div ${m / 100} = ${x}$。`)]] };
  });
  def('speedup', tr('Amdahl 加速比', 'Amdahl speedup'), () => {
    const [p, s] = pick([[50, 5], [80, 4], [60, 3], [75, 3], [90, 9], [80, 8], [40, 2], [60, 6], [50, 2], [90, 3]]), t = (100 - p) + p / s;
    return { q: (EN ? `One part of a program takes ${p}% of the total time. You make it ${s}x faster. What's the overall speedup? (A decimal is fine. Give at least two places.)` : `一段代码占总时间 ${p}%，把它加速 ${s} 倍。整体加速比是多少？（可写小数，保留两位）`), a: r2(100 / t), v: 1 / ((1 - p / 100) + p / 100 / s),
      steps: [[tr('假设总共 100 秒', 'Pretend it took 100 seconds'), (EN ? `This part took ${p} seconds and the rest took ${100 - p}.` : `这段占 ${p} 秒，其余 ${100 - p} 秒。`)], [tr('算新时间', 'Work out the new time'), (EN ? `$${p} \\div ${s} = ${r2(p / s)}$ seconds, plus the other ${100 - p}, makes ${r2(t)} seconds.` : `$${p} \\div ${s} = ${r2(p / s)}$ 秒，加上其余 ${100 - p} 秒，共 ${r2(t)} 秒。`)], [tr('旧除以新', 'Divide old by new'), (EN ? `$100 \\div ${r2(t)} \\approx ${r2(100 / t)}$ times as fast.` : `$100 \\div ${r2(t)} \\approx ${r2(100 / t)}$ 倍。`)]] };
  });
  def('expmul', tr('指数加减', 'Add and subtract exponents'), () => {
    const a = pick([2, 3, 5, 7]), m = ri(4, 9), n = ri(2, 6), k = ri(1, 4), r = m + n - k;
    return { q: (EN ? `$${a}^{${m}} \\times ${a}^{${n}} \\div ${a}^{${k}}$ is ${a} to what power?` : `$${a}^{${m}} \\times ${a}^{${n}} \\div ${a}^{${k}}$ 等于 ${a} 的几次方？`), a: r, v: Math.round(Math.log(a ** m * a ** n / a ** k) / Math.log(a)),
      steps: [[tr('相乘，指数相加', 'Multiplying: add the exponents'), (EN ? `$${m} + ${n} = ${m + n}$.` : `$${m} + ${n} = ${m + n}$。`)], [tr('相除，指数相减', 'Dividing: subtract the exponents'), (EN ? `$${m + n} - ${k} = ${r}$.` : `$${m + n} - ${k} = ${r}$。`)], [tr('合起来', 'Put it together'), (EN ? `It's $${a}^{${r}}$, so the exponent is ${r}.` : `答案是 $${a}^{${r}}$，即 ${r} 次方。`)]] };
  });
  def('exppow', tr('次方的次方', 'A power of a power'), () => {
    const a = pick([2, 3]), m = ri(2, 4), n = ri(2, 3), k = m * n - ri(1, 3), r = a ** (m * n - k);
    return { q: (EN ? `What number is $(${a}^{${m}})^{${n}} \\div ${a}^{${k}}$?` : `计算 $(${a}^{${m}})^{${n}} \\div ${a}^{${k}}$ 的数值。`), a: r, v: (a ** m) ** n / a ** k,
      steps: [[tr('次方的次方，指数相乘', 'Power of a power: multiply the exponents'), (EN ? `$(${a}^{${m}})^{${n}} = ${a}^{${m * n}}$.` : `$(${a}^{${m}})^{${n}} = ${a}^{${m * n}}$。`)], [tr('相除，指数相减', 'Dividing: subtract the exponents'), (EN ? `$${a}^{${m * n} - ${k}} = ${a}^{${m * n - k}}$.` : `$${a}^{${m * n} - ${k}} = ${a}^{${m * n - k}}$。`)], [tr('最后才算数字', 'Work out the number last'), (EN ? `$${a}^{${m * n - k}} = ${r}$.` : `$${a}^{${m * n - k}} = ${r}$。`)]] };
  });
  def('pow2est', tr('2 的次方估算', 'Estimate powers of 2'), () => {
    const e = ri(11, 39), t = Math.floor(e / 10), r = e % 10, unit = ['', tr('千', 'thousand'), tr('百万', 'million'), tr('十亿', 'billion')][t], ans = 2 ** r;
    return { q: (EN ? `Using $2^{10} \\approx 1000$, estimate $2^{${e}}$. It's about how many ${unit}?` : `用 $2^{10} \\approx 1000$ 估算：$2^{${e}}$ 大约是几个「${unit}」？`), a: ans, v: Math.round(2 ** e / 1024 ** t),
      steps: [[tr('拆开指数', 'Split the exponent'), (EN ? `$${e} = ${t * 10} + ${r}$, so $2^{${e}} = 2^{${t * 10}} \\times 2^{${r}}$.` : `$${e} = ${t * 10} + ${r}$，所以 $2^{${e}} = 2^{${t * 10}} \\times 2^{${r}}$。`)], [tr('套用口诀', 'Use the shortcut'), (EN ? `$2^{${t * 10}}$ is about one ${unit}.` : `$2^{${t * 10}}$ 约是一${unit}。`)], [tr('算剩下的', 'Work out what is left'), (EN ? `$2^{${r}} = ${ans}$, so it's about ${ans} ${unit}.` : `$2^{${r}} = ${ans}$，所以大约 ${ans} 个${unit}。`)]] };
  });
  def('log2gen', tr('对数求值', 'Evaluate a logarithm'), () => {
    const b = pick([2, 2, 2, 3, 5, 10]), k = ri(2, b === 2 ? 12 : b === 3 ? 5 : 4), n = b ** k;
    return { q: (EN ? `What is $\\log_{${b}} ${n}$?` : `$\\log_{${b}} ${n}$ 等于多少？`), a: k, v: Math.round(Math.log(n) / Math.log(b)),
      steps: [[tr('翻译成指数问题', 'Turn it into an exponent question'), (EN ? `${b} to what power is ${n}?` : `${b} 的几次方是 ${n}？`)], [tr('一直除以 ', 'Keep dividing by ') + b, `${range(0, k).map(i => n / b ** i).join(' → ')}`], [tr('数箭头', 'Count the arrows'), (EN ? `You divided ${k} times, so the answer is ${k}.` : `一共除了 ${k} 次，所以答案是 ${k}。`)]] };
  });
  def('loglaw', tr('对数规则', 'Log rules'), () => {
    const x = ri(2, 6), y = ri(2, 6), k = ri(2, 4), A = 2 ** x, B = 2 ** y;
    return { q: (EN ? `What is $\\log_2 (${A} \\times ${B}^{${k}})$?` : `计算 $\\log_2 (${A} \\times ${B}^{${k}})$。`), a: x + k * y, v: Math.round(Math.log2(A * B ** k)),
      steps: [[tr('乘法变加法', 'Multiplication becomes addition'), (EN ? `$\\log_2 ${A} + \\log_2 ${B}^{${k}}$.` : `$\\log_2 ${A} + \\log_2 ${B}^{${k}}$。`)], [tr('次方拿到前面', 'Bring the exponent out front'), (EN ? `$\\log_2 ${B}^{${k}} = ${k} \\log_2 ${B}$.` : `$\\log_2 ${B}^{${k}} = ${k} \\log_2 ${B}$。`)], [tr('求值', 'Work it out'), (EN ? `$${x} + ${k} \\times ${y} = ${x + k * y}$.` : `$${x} + ${k} \\times ${y} = ${x + k * y}$。`)]] };
  });
  def('bsearchsteps', tr('二分次数', 'Binary search steps'), () => {
    const n = ri(5, 5000), a = Math.floor(Math.log2(n)) + 1; let c = 0, m = n; while (m) { m >>= 1; c++; }
    const lo = 2 ** (a - 1);
    return { q: (EN ? `A sorted array has ${n} items. In the worst case, how many does binary search look at?` : `有序数组有 ${n} 个元素，二分查找最坏要看几个元素？`), a, v: c,
      steps: [[tr('找最接近的 2 的次方', 'Find the powers of 2 on each side'), (EN ? `$${lo} \\le ${n} < ${lo * 2}$, or $2^{${a - 1}} \\le ${n} < 2^{${a}}$.` : `$${lo} \\le ${n} < ${lo * 2}$，也就是 $2^{${a - 1}} \\le ${n} < 2^{${a}}$。`)], [tr('得到砍半次数', 'Get the number of halvings'), (EN ? `$\\lfloor \\log_2 ${n} \\rfloor = ${a - 1}$.` : `$\\lfloor \\log_2 ${n} \\rfloor = ${a - 1}$。`)], [tr('加上最后一眼', 'Add the final look'), (EN ? `$${a - 1} + 1 = ${a}$.` : `$${a - 1} + 1 = ${a}$。`)]] };
  });
  /* —— 代数 —— */
  def('lineq', tr('一次方程', 'Linear equations'), () => {
    const x = ri(-9, 12), a = ri(3, 9), c = ri(1, a - 1), b = ri(-12, 12), d = a * x + b - c * x;
    return { q: (EN ? `Solve $${lin(a, b)} = ${lin(c, d)}$. What is $x$?` : `解方程 $${lin(a, b)} = ${lin(c, d)}$，$x$ 是多少？`), a: x, v: (d - b) / (a - c),
      steps: [[tr('把 x 集中到左边', 'Collect the x terms on the left'), (EN ? `Subtract $${lin(c, 0)}$ from both sides: $${lin(a - c, b)} = ${d}$.` : `两边同减 $${lin(c, 0)}$：$${lin(a - c, b)} = ${d}$。`)], [tr('把数字集中到右边', 'Collect the numbers on the right'), (EN ? `$${lin(a - c, 0)} = ${d - b}$.` : `$${lin(a - c, 0)} = ${d - b}$。`)], [tr('同除以系数', 'Divide by the coefficient'), (EN ? `$x = ${d - b} \\div ${a - c} = ${x}$.` : `$x = ${d - b} \\div ${a - c} = ${x}$。`)], [tr('验算', 'Check it'), (EN ? `The left side is $${a} \\times ${par(x)} ${sg(b)} = ${a * x + b}$ and the right side is $${c} \\times ${par(x)} ${sg(d)} = ${c * x + d}$. They match.` : `左边 $${a} \\times ${par(x)} ${sg(b)} = ${a * x + b}$，右边 $${c} \\times ${par(x)} ${sg(d)} = ${c * x + d}$，相等。`)]] };
  });
  def('quadeq', tr('二次方程', 'Quadratic equations'), () => {
    let p = ri(-8, 9), q = ri(-8, 9); if (p === q) q++; const b = -(p + q), c = p * q, M = Math.max(p, q);
    return { q: (EN ? `$${quad(1, b, c)} = 0$ has two solutions. What is the larger one?` : `$${quad(1, b, c)} = 0$ 有两个解，较大的是多少？`), a: M, v: (-b + Math.sqrt(b * b - 4 * c)) / 2,
      steps: [[tr('找两个数', 'Find two numbers'), (EN ? `They multiply to ${c} and add to ${b}: ${-p} and ${-q}.` : `乘起来是 ${c}，加起来是 ${b}：就是 ${-p} 和 ${-q}。`)], [tr('因式分解', 'Factor it'), (EN ? `$(${lin(1, -p)})(${lin(1, -q)}) = 0$.` : `$(${lin(1, -p)})(${lin(1, -q)}) = 0$。`)], [tr('每个括号等于 0', 'Set each factor to 0'), (EN ? `$x = ${p}$ or $x = ${q}$. The larger one is ${M}.` : `$x = ${p}$ 或 $x = ${q}$，较大的是 ${M}。`)]] };
  });
  def('ineqgen', tr('算法分界点', 'Where algorithms cross over'), () => {
    const r = ri(6, 60), s = ri(1, 9), b = r - s, c = r * s; let n = 1; while (n * n <= b * n + c) n++;
    return { q: (EN ? `Algorithm A takes $n^2$ steps and algorithm B takes $${b}n + ${c}$. B is faster once $n$ is greater than what?` : `算法 A 要 $n^2$ 步，算法 B 要 $${b}n + ${c}$ 步。B 从 $n$ 大于多少开始更快？`), a: r, v: n - 1,
      steps: [[tr('列不等式', 'Write the inequality'), (EN ? `B is faster when $${b}n + ${c} < n^2$.` : `B 更快：$${b}n + ${c} < n^2$。`)], [tr('移到同一边', 'Move everything to one side'), (EN ? `$n^2 - ${b}n - ${c} > 0$.` : `$n^2 - ${b}n - ${c} > 0$。`)], [tr('因式分解', 'Factor it'), (EN ? `$(n - ${r})(n + ${s}) > 0$. Check: $-${r} + ${s} = -${b}$ and $-${r} \\times ${s} = -${c}$.` : `$(n - ${r})(n + ${s}) > 0$。检查：$-${r} + ${s} = -${b}$，$-${r} \\times ${s} = -${c}$。`)], [tr('取正数解', 'Keep the positive solution'), (EN ? `$n + ${s}$ is always positive, so you only need $n > ${r}$.` : `$n + ${s}$ 必为正，所以只需 $n > ${r}$。`)]] };
  });
  def('feval', tr('代入求值', 'Evaluate a function'), () => {
    const a = pick([1, 2, 3, -1, -2]), b = ri(-6, 6), c = ri(-9, 9), x = ri(-5, 5), y = a * x * x + b * x + c;
    return { q: (EN ? `$f(x) = ${quad(a, b, c)}$. What is $f(${x})$?` : `$f(x) = ${quad(a, b, c)}$，求 $f(${x})$。`), a: y, v: (a * x + b) * x + c,
      steps: [[tr('带括号代入', 'Substitute with parentheses'), (EN ? `$${a}(${x})^2 ${sg(b)}(${x}) ${sg(c)}$.` : `$${a}(${x})^2 ${sg(b)}(${x}) ${sg(c)}$。`)], [tr('先算平方', 'Do the square first'), (EN ? `$(${x})^2 = ${x * x}$, so the first term is ${a * x * x}.` : `$(${x})^2 = ${x * x}$，所以第一项是 ${a * x * x}。`)], [tr('再加其余', 'Add the rest'), (EN ? `$${a * x * x} ${sg(b * x)} ${sg(c)} = ${y}$.` : `$${a * x * x} ${sg(b * x)} ${sg(c)} = ${y}$。`)]] };
  });
  def('slopegen', tr('从两点求直线', 'A line through two points'), () => {
    const m = ri(-5, 6), b = ri(-9, 9), x1 = ri(-4, 3), x2 = x1 + ri(1, 6), y1 = m * x1 + b, y2 = m * x2 + b;
    return { q: (EN ? `A line goes through $(${x1}, ${y1})$ and $(${x2}, ${y2})$. What is its intercept $b$ (the value of $y$ at $x = 0$)?` : `直线经过 $(${x1}, ${y1})$ 和 $(${x2}, ${y2})$，截距 $b$（$x = 0$ 时的 $y$）是多少？`), a: b, v: y1 - (y2 - y1) / (x2 - x1) * x1,
      steps: [[tr('先求斜率', 'Find the slope first'), (EN ? `$\\frac{${y2} - ${par(y1)}}{${x2} - ${par(x1)}} = \\frac{${y2 - y1}}{${x2 - x1}} = ${m}$.` : `$\\frac{${y2} - ${par(y1)}}{${x2} - ${par(x1)}} = \\frac{${y2 - y1}}{${x2 - x1}} = ${m}$。`)], [tr('代入一个点', 'Plug in one of the points'), (EN ? `$${y1} = ${m} \\times ${par(x1)} + b$.` : `$${y1} = ${m} \\times ${par(x1)} + b$。`)], [tr('解出 b', 'Solve for b'), (EN ? `$b = ${y1} - ${par(m * x1)} = ${b}$.` : `$b = ${y1} - ${par(m * x1)} = ${b}$。`)]] };
  });
  def('vertexgen', tr('抛物线最低点', 'Lowest point of a parabola'), () => {
    const h = ri(-6, 6), k = ri(-9, 9), a = ri(1, 3), b = -2 * a * h, c = a * h * h + k;
    return { q: (EN ? `What is the smallest value of $y = ${quad(a, b, c)}$?` : `$y = ${quad(a, b, c)}$ 的最小值是多少？`), a: k, v: c - b * b / (4 * a),
      steps: [[tr('求顶点位置', 'Find the vertex'), (EN ? `$x = -\\frac{b}{2a} = -\\frac{${b}}{${2 * a}} = ${h}$.` : `$x = -\\frac{b}{2a} = -\\frac{${b}}{${2 * a}} = ${h}$。`)], [tr('代回去', 'Plug it back in'), (EN ? `$${a} \\times ${par(h)}^2 ${sg(b)} \\times ${par(h)} ${sg(c)} = ${k}$.` : `$${a} \\times ${par(h)}^2 ${sg(b)} \\times ${par(h)} ${sg(c)} = ${k}$。`)]] };
  });
  def('arith', tr('等差求和', 'Arithmetic sums'), () => {
    const f = ri(1, 12), d = ri(1, 6), n = ri(6, 30), l = f + (n - 1) * d, s = (f + l) * n / 2;
    return { q: (EN ? `What is $${f} + ${f + d} + ${f + 2 * d} + \\cdots + ${l}$?` : `$${f} + ${f + d} + ${f + 2 * d} + \\cdots + ${l}$ 的总和是多少？`), a: s, v: sum(range(0, n - 1).map(i => f + i * d)),
      steps: [[tr('数项数', 'Count the terms'), (EN ? `It goes up by ${d} each time: $\\frac{${l} - ${f}}{${d}} + 1 = ${n}$ terms.` : `每次加 ${d}：$\\frac{${l} - ${f}}{${d}} + 1 = ${n}$ 项。`)], [tr('首加末', 'First plus last'), (EN ? `$${f} + ${l} = ${f + l}$.` : `$${f} + ${l} = ${f + l}$。`)], [tr('乘项数除以 2', 'Times the number of terms, divided by 2'), (EN ? `$\\frac{${f + l} \\times ${n}}{2} = ${s}$.` : `$\\frac{${f + l} \\times ${n}}{2} = ${s}$。`)]] };
  });
  def('geom', tr('等比求和', 'Geometric sums'), () => {
    const r = pick([2, 2, 3]), k = ri(4, r === 2 ? 11 : 6), c = ri(1, 5), s = c * (r ** (k + 1) - 1) / (r - 1);
    return { q: (EN ? `What is $${c} + ${c * r} + ${c * r * r} + \\cdots + ${c * r ** k}$? (Each term is ${r} times the one before.)` : `$${c} + ${c * r} + ${c * r * r} + \\cdots + ${c * r ** k}$ 的总和是多少？（每项乘 ${r}）`), a: s, v: sum(range(0, k).map(i => c * r ** i)),
      steps: [[tr('找出公比和指数', 'Find the ratio and the exponent'), (EN ? `The first term is ${c}, the ratio is ${r} and the last term is $${c} \\cdot ${r}^{${k}}$.` : `首项 ${c}，公比 ${r}，末项 $${c} \\cdot ${r}^{${k}}$。`)], [tr('错位相减的公式', 'Use the shift-and-subtract formula'), (EN ? `$${c} \\cdot \\frac{${r}^{${k + 1}} - 1}{${r} - 1}$.` : `$${c} \\cdot \\frac{${r}^{${k + 1}} - 1}{${r} - 1}$。`)], [tr('计算', 'Work it out'), (EN ? `$${r}^{${k + 1}} = ${r ** (k + 1)}$, so $${c} \\times \\frac{${r ** (k + 1) - 1}}{${r - 1}} = ${s}$.` : `$${r}^{${k + 1}} = ${r ** (k + 1)}$，所以 $${c} \\times \\frac{${r ** (k + 1) - 1}}{${r - 1}} = ${s}$。`)]] };
  });
  def('loopcount', tr('数循环次数', 'Count loop iterations'), () => {
    const n = ri(8, 60), t = ri(0, 2); let c = 0;
    const src = ['for i in range(n):\n    for j in range(i):\n        work()', 'for i in range(n):\n    for j in range(i, n):\n        work()', 'm = 1\nwhile m <= n:\n    for j in range(m):\n        work()\n    m *= 2'][t];
    if (t === 0) for (let i = 0; i < n; i++) c += i; else if (t === 1) for (let i = 0; i < n; i++) c += n - i; else for (let m = 1; m <= n; m *= 2) c += m;
    const K = 2 ** Math.floor(Math.log2(n)), a = [n * (n - 1) / 2, n * (n + 1) / 2, 2 * K - 1][t];
    const steps = [[[tr('内层次数', 'Count the inner loop'), tr('$i$ 从 0 到 $n-1$，内层依次跑 0、1、2、…、$n-1$ 次。', '$i$ goes from 0 to $n-1$, so the inner loop runs 0, 1, 2, … and finally $n-1$ times.')], [tr('求和', 'Add them up'), (EN ? `$\\frac{n(n-1)}{2} = \\frac{${n} \\times ${n - 1}}{2} = ${a}$.` : `$\\frac{n(n-1)}{2} = \\frac{${n} \\times ${n - 1}}{2} = ${a}$。`)]],
      [[tr('内层次数', 'Count the inner loop'), tr('内层跑 $n - i$ 次：$n$、$n-1$、…、1。', 'The inner loop runs $n - i$ times: $n$, $n-1$, … and finally 1.')], [tr('求和', 'Add them up'), (EN ? `$\\frac{n(n+1)}{2} = \\frac{${n} \\times ${n + 1}}{2} = ${a}$.` : `$\\frac{n(n+1)}{2} = \\frac{${n} \\times ${n + 1}}{2} = ${a}$。`)]],
      [[tr('每轮次数', 'Count each round'), (EN ? `$m$ is 1, 2, 4, … up to ${K} (the largest power of 2 that isn't more than ${n}).` : `$m$ 是 1、2、4、…、${K}（不超过 ${n} 的最大 2 的次方）。`)], [tr('翻倍数列求和', 'Add up the doubling sequence'), (EN ? `Twice the last term, minus 1: $2 \\times ${K} - 1 = ${a}$.` : `末项的 2 倍减 1：$2 \\times ${K} - 1 = ${a}$。`)]]][t];
    return { q: (EN ? `When $n = ${n}$, how many times does \`work()\` run?\n\n\`\`\`python\n${src}\n\`\`\`` : `$n = ${n}$ 时，\`work()\` 执行几次？\n\n\`\`\`python\n${src}\n\`\`\``), a, v: c, steps };
  });
  /* —— 离散 —— */
  def('logiceval', tr('逻辑求值', 'Evaluate a condition'), () => {
    const p = Math.random() < .5, q = Math.random() < .5, r = Math.random() < .5, w = x => x ? tr('真', 'True') : tr('假', 'False'), T = x => x ? 'True' : 'False';
    const f = pick([['not p or (q and r)', !p || (q && r), [[tr('先算括号', 'Do the parentheses first'), (EN ? `\`q and r\` is ${w(q && r)}.` : `\`q and r\` = ${w(q && r)}。`)], [tr('算 not', 'Do the not'), (EN ? `\`not p\` is ${w(!p)}.` : `\`not p\` = ${w(!p)}。`)]]],
      ['not (p or q) and r', !(p || q) && r, [[tr('先算括号', 'Do the parentheses first'), (EN ? `\`p or q\` is ${w(p || q)}.` : `\`p or q\` = ${w(p || q)}。`)], [tr('算 not', 'Do the not'), (EN ? `Negate it and you get ${w(!(p || q))}.` : `取反得 ${w(!(p || q))}。`)]]],
      ['(p != q) or not r', (p !== q) || !r, [[tr('先算括号（XOR）', 'Do the parentheses first (XOR)'), (EN ? `\`p != q\` is ${w(p !== q)}.` : `\`p != q\` = ${w(p !== q)}。`)], [tr('算 not', 'Do the not'), (EN ? `\`not r\` is ${w(!r)}.` : `\`not r\` = ${w(!r)}。`)]]]]);
    const v = new Function('p', 'q', 'r', 'return ' + f[0].replace(/not/g, '!').replace(/ and /g, '&&').replace(/ or /g, '||'))(p, q, r);
    return { q: (EN ? `\`p = ${T(p)}, q = ${T(q)}, r = ${T(r)}\`. What is \`${f[0]}\`?` : `\`p = ${T(p)}, q = ${T(q)}, r = ${T(r)}\`。\`${f[0]}\` 是？`), opts: [[tr('真', 'True'), f[1]], [tr('假', 'False'), !f[1]]], v: v === f[1], steps: [...f[2], [tr('合起来', 'Put it together'), (EN ? `The result is ${w(f[1])}.` : `结果是 ${w(f[1])}。`)]] };
  });
  def('demorgan', tr('条件取反', 'Negate a condition'), () => {
    const N = { '<': '>=', '>': '<=', '<=': '>', '>=': '<' }, a = pick(['<', '>', '<=', '>=']), b = pick(['<', '>', '<=', '>=']), m = ri(1, 20), n = ri(1, 20), and = Math.random() < .5, o = and ? 'and' : 'or', o2 = and ? 'or' : 'and';
    const strict = { '>=': '>', '<=': '<', '>': '>=', '<': '<=' };
    return { q: (EN ? `Which one means the same as \`not (x ${a} ${m} ${o} y ${b} ${n})\`?` : `\`not (x ${a} ${m} ${o} y ${b} ${n})\` 等价于？`), v: true,
      opts: [[`\`x ${N[a]} ${m} ${o2} y ${N[b]} ${n}\``, true], [`\`x ${N[a]} ${m} ${o} y ${N[b]} ${n}\``, false], [`\`x ${a} ${m} ${o2} y ${b} ${n}\``, false], [`\`x ${strict[N[a]]} ${m} ${o2} y ${strict[N[b]]} ${n}\``, false]],
      steps: [[tr('not 进括号', 'Push the not inside'), (EN ? `${o} becomes ${o2}, and each part gets negated.` : `${o} 变成 ${o2}，每一项都取反。`)], [tr('取反比较符', 'Negate the comparisons'), (EN ? `The opposite of \`${a}\` is \`${N[a]}\`, and the opposite of \`${b}\` is \`${N[b]}\`. Watch what happens to the equals sign.` : `\`${a}\` 的反面是 \`${N[a]}\`，\`${b}\` 的反面是 \`${N[b]}\`。注意等号要跟着变。`)], [tr('结果', 'Result'), (EN ? `\`x ${N[a]} ${m} ${o2} y ${N[b]} ${n}\`.` : `\`x ${N[a]} ${m} ${o2} y ${N[b]} ${n}\`。`)]] };
  });
  def('inclexcl', tr('容斥计数', 'Count with overlaps'), () => {
    const [p, q] = pick([[2, 3], [2, 5], [3, 5], [4, 6], [3, 7], [6, 9]]), n = ri(4, 30) * 10, L = p * q / gcd(p, q), A = Math.floor(n / p), B = Math.floor(n / q), C = Math.floor(n / L);
    return { q: (EN ? `How many whole numbers from 1 to ${n} are divisible by ${p} or ${q}?` : `1 到 ${n} 里，能被 ${p} 或 ${q} 整除的整数有几个？`), a: A + B - C, v: range(1, n).filter(x => x % p === 0 || x % q === 0).length,
      steps: [[tr('分别数', 'Count each group'), (EN ? `$\\lfloor ${n}/${p} \\rfloor = ${A}$ and $\\lfloor ${n}/${q} \\rfloor = ${B}$.` : `$\\lfloor ${n}/${p} \\rfloor = ${A}$，$\\lfloor ${n}/${q} \\rfloor = ${B}$。`)], [tr('数重叠', 'Count the overlap'), (EN ? `Divisible by both means divisible by their least common multiple, ${L}: $\\lfloor ${n}/${L} \\rfloor = ${C}$.` : `同时整除就是被最小公倍数 ${L} 整除：$\\lfloor ${n}/${L} \\rfloor = ${C}$。`)], [tr('容斥', 'Inclusion-exclusion'), (EN ? `$${A} + ${B} - ${C} = ${A + B - C}$.` : `$${A} + ${B} - ${C} = ${A + B - C}$。`)]] };
  });
  def('setsize', tr('集合大小', 'Sizes of sets'), () => {
    const both = ri(2, 15), oa = ri(3, 30), ob = ri(3, 30), no = ri(0, 12), t = both + oa + ob + no;
    return { q: (EN ? `Out of ${t} users, ${oa + both} turned on notifications, ${ob + both} turned on location, and ${both} turned on both. How many turned on neither?` : `${t} 个用户里，${oa + both} 人开了通知，${ob + both} 人开了定位，${both} 人两个都开。两个都没开的有几人？`), a: no, v: t - (oa + both + ob + both - both),
      steps: [[tr('求并集', 'Find the union'), (EN ? `At least one: $${oa + both} + ${ob + both} - ${both} = ${oa + ob + both}$.` : `至少开一个：$${oa + both} + ${ob + both} - ${both} = ${oa + ob + both}$。`)], [tr('用总数减', 'Subtract from the total'), (EN ? `$${t} - ${oa + ob + both} = ${no}$.` : `$${t} - ${oa + ob + both} = ${no}$。`)]] };
  });
  def('bin2dec', tr('二进制转十进制', 'Binary to decimal'), () => {
    const n = ri(9, 255), s = n.toString(2), on = [...s].map((c, i) => c === '1' ? 2 ** (s.length - 1 - i) : 0).filter(Boolean);
    return { q: (EN ? `What is binary \`${s}\` in decimal?` : `二进制 \`${s}\` 是十进制的多少？`), a: n, v: parseInt(s, 2), steps: [[tr('标上位值', 'Label each bit with its value'), (EN ? `From left to right: ${range(0, s.length - 1).map(i => 2 ** (s.length - 1 - i)).join(', ')}.` : `从左到右：${range(0, s.length - 1).map(i => 2 ** (s.length - 1 - i)).join('、')}。`)], [tr('挑出是 1 的位', 'Pick the bits that are 1'), on.join(tr('、', ', '))], [tr('相加', 'Add'), (EN ? `$${on.join(' + ')} = ${n}$.` : `$${on.join(' + ')} = ${n}$。`)]] };
  });
  def('dec2bin', tr('十进制转二进制', 'Decimal to binary'), () => {
    const n = ri(9, 130), rs = []; let m = n; while (m) { rs.push([m, m >> 1, m & 1]); m >>= 1; }
    const s = rs.map(r => r[2]).reverse().join('');
    return { q: (EN ? `What is decimal ${n} in binary?` : `十进制 ${n} 的二进制是？`), a: s, v: n.toString(2), text: true, steps: [[tr('一直除以 2，记余数', 'Keep dividing by 2 and note the remainders'), rs.map(r => (EN ? `${r[0]} → ${r[1]} remainder ${r[2]}` : `${r[0]} → ${r[1]} 余 ${r[2]}`)).join(tr('；', '; ')) + tr('。', '.')], [tr('从最后一个余数往回读', 'Read from the last remainder back to the first'), (EN ? `\`${s}\`.` : `\`${s}\`。`)]] };
  });
  def('bitops', tr('位运算', 'Bitwise operations'), () => {
    const a = ri(3, 31), b = ri(3, 31), o = pick(['&', '|', '^']), L = Math.max(a, b).toString(2).length, B = x => x.toString(2).padStart(L, '0'), r = o === '&' ? a & b : o === '|' ? a | b : a ^ b;
    const v = o === '&' ? r : o === '|' ? a + b - (a & b) : a + b - 2 * (a & b);
    return { q: (EN ? `What is \`${a} ${o} ${b}\`? (Answer in decimal.)` : `\`${a} ${o} ${b}\` 等于多少？（十进制）`), a: r, v, steps: [[tr('写成二进制对齐', 'Line them up in binary'), (EN ? `${a} = \`${B(a)}\`, ${b} = \`${B(b)}\`.` : `${a} = \`${B(a)}\`，${b} = \`${B(b)}\`。`)], [tr('逐位计算', 'Go bit by bit'), (EN ? `${{ '&': '1 only if both are 1', '|': '1 if either is 1', '^': '1 only if they differ' }[o]}: \`${B(r)}\`.` : `${{ '&': '都是 1 才是 1', '|': '有 1 就是 1', '^': '不同才是 1' }[o]}：\`${B(r)}\`。`)], [tr('转回十进制', 'Back to decimal'), (EN ? `${r}.` : `${r}。`)]] };
  });
  def('invariantgen', tr('Kadane 手推', "Kadane's algorithm by hand"), () => {
    const a = range(1, 6).map(() => ri(-6, 7)); let h = -1e9, b = -1e9; const hs = a.map(x => { h = Math.max(x, h + x); b = Math.max(b, h); return h; });
    let v = -1e9; for (let i = 0; i < 6; i++) for (let j = i, s = 0; j < 6; j++) { s += a[j]; v = Math.max(v, s); }
    return { q: (EN ? `What is the largest subarray sum of \`[${a.join(', ')}]\`? (Take at least one item.)` : `数组 \`[${a.join(', ')}]\` 的最大子数组和是多少？（至少取一个元素）`), a: b, v, steps: [[tr('不变量', 'The invariant'), tr('`here` = 以当前位置结尾的最大和 = max(x, here + x)。', '`here` = the largest sum that ends at this position = max(x, here + x).')], [tr('逐格推进', 'Go one item at a time'), (EN ? `here goes ${hs.join(', ')}.` : `here 依次是 ${hs.join('、')}。`)], [tr('取历史最大', 'Take the best you ever saw'), (EN ? `The largest is ${b}.` : `最大的是 ${b}。`)]] };
  });
  def('indsum', tr('反证与找反例', 'Find a counterexample'), () => {
    const c = pick([[1, 3, 4], [1, 5, 8], [1, 7, 10], [1, 6, 10], [1, 4, 9]]), amts = range(5, 30).filter(n => greedy(n) > opt(n));
    function greedy(n) { let k = 0; for (const x of [...c].reverse()) { k += Math.floor(n / x); n %= x; } return k; }
    function opt(n) { const d = [0]; for (let i = 1; i <= n; i++) d[i] = 1 + Math.min(...c.filter(x => x <= i).map(x => d[i - x])); return d[n]; }
    const n = pick(amts), g = greedy(n), o = opt(n), way = []; let m = n; while (m) { const x = c.find(x => x <= m && opt(m - x) === opt(m) - 1); way.push(x); m -= x; }
    return { q: (EN ? `The coins are ${c.join(', ')} and you need to make ${n}. Greedy (always take the biggest) uses ${g} coins. What's the fewest you really need?` : `面额 ${c.join('、')}，要凑 ${n}。贪心（先拿大的）要 ${g} 枚，最少其实要几枚？`), a: o, v: way.length, steps: [[tr('试试不拿最大的', 'Try not taking the biggest'), tr('贪心不一定最优，要看看其他组合。', "Greedy isn't always the best. Look at other combinations.")], [tr('找到更好的', 'Find a better one'), (EN ? `$${way.sort((x, y) => y - x).join(' + ')} = ${n}$, which takes only ${o} coins.` : `$${way.sort((x, y) => y - x).join(' + ')} = ${n}$，只要 ${o} 枚。`)], [tr('结论', 'Conclusion'), (EN ? `That's a counterexample. It proves that greedy is wrong for the coins ${c.join(', ')}.` : `这就是一个反例，证明贪心在面额 ${c.join('、')} 上不正确。`)]] };
  });
  def('permgen', tr('排列', 'Permutations'), () => {
    const n = ri(4, 10), k = ri(2, Math.min(4, n)), t = range(0, k - 1).map(i => n - i), a = t.reduce((x, y) => x * y, 1);
    return { q: (EN ? `You pick ${k} out of ${n} people for ${k} **different** jobs. How many ways are there?` : `从 ${n} 个人里选 ${k} 个，分别担任 ${k} 个**不同**职位，有几种安排？`), a, v: fact(n) / fact(n - k), steps: [[tr('顺序重要吗', 'Does the order matter?'), tr('职位不同，交换两人结果就不同，所以是排列。', 'The jobs are different, so swapping two people gives a different result. This is a permutation.')], [(EN ? `Start at ${n} and multiply downward, ${k} numbers in all` : `从 ${n} 往下乘 ${k} 个`), (EN ? `$${t.join(' \\times ')} = ${a}$.` : `$${t.join(' \\times ')} = ${a}$。`)]] };
  });
  def('combgen', tr('组合', 'Combinations'), () => {
    const n = ri(5, 12), k = ri(2, 4), t = range(0, k - 1).map(i => n - i), P = t.reduce((x, y) => x * y, 1);
    return { q: (EN ? `You pick a team of ${k} out of ${n} people, with no special roles. How many ways are there?` : `从 ${n} 个人里选出 ${k} 人小组（不分职位），有几种？`), a: P / fact(k), v: comb(n, k), steps: [[tr('先当排列', 'Count it as a permutation first'), (EN ? `$${t.join(' \\times ')} = ${P}$.` : `$${t.join(' \\times ')} = ${P}$。`)], [tr('除掉重复', 'Divide out the repeats'), (EN ? `Each group of ${k} can be ordered in $${k}! = ${fact(k)}$ ways.` : `每组 ${k} 人有 $${k}! = ${fact(k)}$ 种顺序。`)], [tr('相除', 'Divide'), (EN ? `$${P} \\div ${fact(k)} = ${P / fact(k)}$.` : `$${P} \\div ${fact(k)} = ${P / fact(k)}$。`)]] };
  });
  def('brutegen', tr('估算暴力规模', 'Estimate the size of brute force'), () => {
    const t = ri(0, 3), n = [ri(100, 900), ri(5, 14), ri(4, 7), ri(10, 40)][t];
    const D = [[(EN ? `comparing every pair of ${n} users` : `${n} 个用户，两两比较`), n * (n - 1) / 2, comb(n, 2), (EN ? `Choose 2 to make a pair: $\\binom{${n}}{2} = \\frac{${n} \\times ${n - 1}}{2}$` : `选 2 个配对：$\\binom{${n}}{2} = \\frac{${n} \\times ${n - 1}}{2}$`)], [(EN ? `every on/off setting of ${n} switches` : `${n} 个开关，每个开或关`), 2 ** n, sum(range(0, n).map(k => comb(n, k))), (EN ? `Each one has 2 states: $2^{${n}}$` : `每个 2 种：$2^{${n}}$`)], [(EN ? `every order you could run ${n} tasks in` : `${n} 个任务的所有执行顺序`), fact(n), range(1, n).reduce((x, y) => x * y, 1), (EN ? `All permutations: $${n}!$` : `全排列：$${n}!$`)], [(EN ? `every choice of 3 out of ${n} numbers` : `${n} 个数里任选 3 个`), comb(n, 3), n * (n - 1) * (n - 2) / 6, `$\\binom{${n}}{3} = \\frac{${n} \\times ${n - 1} \\times ${n - 2}}{6}$`]][t];
    return { q: (EN ? `Brute force has to try ${D[0]}. How many cases is that?` : `暴力枚举「${D[0]}」，总共几种情况？`), a: D[1], v: D[2], steps: [[tr('判断类型', 'Work out which kind it is'), D[3] + tr('。', '.')], [tr('计算', 'Work it out'), (EN ? `That's ${D[1]}.` : `等于 ${D[1]}。`)]] };
  });
  def('diceprob', tr('两颗骰子', 'Two dice'), () => {
    const s = ri(3, 11), ways = []; for (let i = 1; i <= 6; i++) if (s - i >= 1 && s - i <= 6) ways.push(`(${i},${s - i})`);
    return { q: (EN ? `You roll two dice. What's the probability that they add up to ${s}? (Write a fraction.)` : `掷两颗骰子，点数和是 ${s} 的概率？（写成分数）`), a: frac(ways.length, 36), v: (6 - Math.abs(s - 7)) / 36, steps: [[tr('总情况', 'All outcomes'), tr('$6 \\times 6 = 36$ 种。', '$6 \\times 6 = 36$.')], [tr('符合的', 'The ones you want'), (EN ? `${ways.join(' ')}. That's ${ways.length}.` : `${ways.join(' ')}，共 ${ways.length} 种。`)], [tr('相除', 'Divide'), (EN ? `$\\frac{${ways.length}}{36} = ${tf(ways.length, 36)}$.` : `$\\frac{${ways.length}}{36} = ${tf(ways.length, 36)}$。`)]] };
  });
  def('expectgen', tr('平均耗时', 'Average time'), () => {
    const h = pick([50, 60, 70, 75, 80, 90, 95]), a = ri(1, 9), b = ri(2, 20) * 10, E = r2(h / 100 * a + (100 - h) / 100 * b);
    return { q: (EN ? `A cache has a ${h}% hit rate. A hit takes ${a} ms and a miss takes ${b} ms. What's the average in ms?` : `缓存命中率 ${h}%，命中要 ${a} ms，未命中要 ${b} ms。平均多少 ms？`), a: E, v: b - h / 100 * (b - a), steps: [[tr('命中的部分', 'The hits'), (EN ? `$${h / 100} \\times ${a} = ${r2(h / 100 * a)}$.` : `$${h / 100} \\times ${a} = ${r2(h / 100 * a)}$。`)], [tr('未命中的部分', 'The misses'), (EN ? `$${r2(1 - h / 100)} \\times ${b} = ${r2((100 - h) / 100 * b)}$.` : `$${r2(1 - h / 100)} \\times ${b} = ${r2((100 - h) / 100 * b)}$。`)], [tr('相加', 'Add'), (EN ? `${E} ms.` : `${E} ms。`)]] };
  });
  def('atleast', tr('至少一次', 'At least once'), () => {
    const p = pick([10, 20, 25, 30, 40, 50]), n = ri(2, 4), q = (100 - p) / 100, a = r2(1 - q ** n); let v = 0; for (let i = 0; i < n; i++) v += q ** i * p / 100;
    return { q: (EN ? `Each try succeeds ${p}% of the time, independently. You try ${n} times. What's the probability of at least one success? (A decimal with at least two places.)` : `每次成功率 ${p}%，互相独立。试 ${n} 次，至少成功一次的概率？（小数，保留两位以上）`), a, v, steps: [[tr('先算反面', 'Do the opposite first'), (EN ? `Each try fails with probability ${q}. All ${n} fail: $${q}^{${n}} = ${r2(q ** n)}$.` : `每次失败的概率 ${q}，${n} 次全失败：$${q}^{${n}} = ${r2(q ** n)}$。`)], [tr('用 1 减', 'Subtract from 1'), (EN ? `$1 - ${r2(q ** n)} = ${a}$.` : `$1 - ${r2(q ** n)} = ${a}$。`)]] };
  });
  def('modgen', tr('大数取模', 'Mod with big numbers'), () => {
    const m = ri(3, 13), a = ri(20, 999), b = ri(20, 999), c = ri(5, 99), r = (a * b + c) % m;
    return { q: (EN ? `What is $(${a} \\times ${b} + ${c}) \\bmod ${m}$?` : `$(${a} \\times ${b} + ${c}) \\bmod ${m}$ 是多少？`), a: r, v: Number((BigInt(a) * BigInt(b) + BigInt(c)) % BigInt(m)), steps: [[tr('各自先取模', 'Take the mod of each one first'), (EN ? `$${a} \\to ${a % m}$, $${b} \\to ${b % m}$, $${c} \\to ${c % m}$.` : `$${a} \\to ${a % m}$，$${b} \\to ${b % m}$，$${c} \\to ${c % m}$。`)], [tr('用小数字算', 'Use the small numbers'), (EN ? `$${a % m} \\times ${b % m} + ${c % m} = ${(a % m) * (b % m) + c % m}$.` : `$${a % m} \\times ${b % m} + ${c % m} = ${(a % m) * (b % m) + c % m}$。`)], [tr('再取一次模', 'Take the mod once more'), (EN ? `You get ${r}.` : `得 ${r}。`)]] };
  });
  def('gcdgen', tr('辗转相除', "Euclid's algorithm"), () => {
    const g = ri(2, 15), x = ri(5, 30) * g, y = ri(2, 20) * g, st = []; let a = Math.max(x, y), b = Math.min(x, y); const A = a, B = b;
    while (b) { st.push(`$${a} \\bmod ${b} = ${a % b}$`);[a, b] = [b, a % b]; }
    let v = 1; for (let i = 1; i <= B; i++) if (A % i === 0 && B % i === 0) v = i;
    return { q: (EN ? `What is $\\gcd(${A}, ${B})$?` : `$\\gcd(${A}, ${B})$ 是多少？`), a, v, steps: [[tr('一直取余数', 'Keep taking remainders'), st.join(tr('，', ', ')) + tr('。', '.')], [tr('余数到 0 就停', 'Stop when the remainder is 0'), (EN ? `The other number at that point, ${a}, is the answer.` : `此时另一个数 ${a} 就是答案。`)]] };
  });
  def('modpow', tr('次方取模', 'Powers with a mod'), () => {
    const b = ri(2, 9), m = pick([5, 7, 9, 10, 11]), e = ri(15, 90), seen = []; let x = 1 % m, v = 1 % m; for (let i = 0; i < e; i++) v = v * b % m;
    const pos = {}; let start, per, i = 0; for (; ;) { x = x * b % m; i++; if (pos[x]) { start = pos[x]; per = i - pos[x]; break; } pos[x] = i; seen.push(x); }
    const idx = (e - start) % per + start, a = seen[idx - 1];
    return { q: (EN ? `What is $${b}^{${e}} \\bmod ${m}$?` : `$${b}^{${e}} \\bmod ${m}$ 是多少？`), a, v, steps: [[tr('列出前几次方的余数', 'List the remainders of the first few powers'), (EN ? `Starting from the 1st power: ${seen.join(', ')}. Then it repeats.` : `从 1 次方开始：${seen.join('、')}，然后开始重复。`)], [tr('找周期', 'Find the cycle'), (EN ? `The cycle starts at number ${start} in the list and has length ${per}.` : `从第 ${start} 个开始循环，周期是 ${per}。`)], [tr('定位', 'Find your place in it'), (EN ? `Number ${e} is the same as number ${idx}, which is ${a}.` : `第 ${e} 个等同于第 ${idx} 个，也就是 ${a}。`)]] };
  });
  def('handshake', tr('握手定理', 'The handshake lemma'), () => {
    const n = ri(4, 7), E = [], d = Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.random() < .5 || (j === i + 1)) { E.push([i, j]); d[i]++; d[j]++; }
    return { q: (EN ? `The nodes of an undirected graph have degrees ${d.join(', ')}. How many edges are there?` : `无向图各点的度是 ${d.join('、')}。总共几条边？`), a: E.length, v: sum(d) / 2, steps: [[tr('加总度数', 'Add up the degrees'), (EN ? `${d.join(' + ')} = ${sum(d)}.` : `${d.join(' + ')} = ${sum(d)}。`)], [tr('除以 2', 'Divide by 2'), (EN ? `Each edge gets counted once at each end: $${sum(d)} \\div 2 = ${E.length}$.` : `每条边被两端各数一次：$${sum(d)} \\div 2 = ${E.length}$。`)]] };
  });
  def('treegen', tr('树的大小', 'Size of a tree'), () => {
    const b = pick([2, 2, 3, 4]), L = ri(3, b === 2 ? 9 : 5), t = range(0, L - 1).map(i => b ** i), a = (b ** L - 1) / (b - 1);
    return { q: (EN ? `In a perfect tree, every node above the bottom level has ${b} children. The tree has ${L} levels (the root is level 1). How many nodes is that?` : `满 ${b} 叉树有 ${L} 层（根是第 1 层），共几个节点？`), a, v: sum(t), steps: [[tr('每层数量', 'Nodes on each level'), t.join(tr('、', ', ')) + tr('。', '.')], [tr('等比求和', 'Geometric sums'), (EN ? `$\\frac{${b}^{${L}} - 1}{${b} - 1} = ${a}$.` : `$\\frac{${b}^{${L}} - 1}{${b} - 1} = ${a}$。`)]] };
  });
  def('gridgraph', tr('网格的边数', 'Edges in a grid'), () => {
    const r = ri(3, 12), c = ri(3, 12); let v = 0; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) { if (i + 1 < r) v++; if (j + 1 < c) v++; }
    return { q: (EN ? `A grid has ${r} rows and ${c} columns of cells. Each cell is joined by an edge to its neighbors above, below, left and right. How many edges are there?` : `$${r} \\times ${c}$ 的格子（${r} 行 ${c} 列），相邻格（上下左右）连一条边，共几条边？`), a: r * (c - 1) + c * (r - 1), v, steps: [[tr('横向的边', 'Horizontal edges'), (EN ? `${c - 1} per row, ${r} rows: ${r * (c - 1)}.` : `每行 ${c - 1} 条，${r} 行：${r * (c - 1)}。`)], [tr('纵向的边', 'Vertical edges'), (EN ? `${r - 1} per column, ${c} columns: ${c * (r - 1)}.` : `每列 ${r - 1} 条，${c} 列：${c * (r - 1)}。`)], [tr('相加', 'Add'), (EN ? `${r * (c - 1) + c * (r - 1)}.` : `${r * (c - 1) + c * (r - 1)}。`)]] };
  });
  /* —— 算法分析 —— */
  const ORD = [['1', () => 0], ['\\log n', 1], ['\\sqrt{n}', 2], ['n', 3], ['n \\log n', 4], ['n^2', 5], ['n^3', 6], ['2^n', 7]];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  def('bigosimplify', tr('化简大 O', 'Simplify big O'), () => {
    const ids = shuffle(range(1, 7)).slice(0, 3), top = Math.max(...ids), c = ids.map(() => ri(2, 90));
    const others = shuffle(range(1, 7).filter(i => i !== top)).slice(0, 3);
    const N = 1e3, f = [() => 1, n => Math.log2(n), n => Math.sqrt(n), n => n, n => n * Math.log2(n), n => n * n, n => n ** 3, n => 2 ** n];
    return { q: (EN ? `What is the big O of $${ids.map((i, k) => `${c[k]}${/^\d/.test(ORD[i][0]) ? ' \\cdot ' : ' '}${ORD[i][0]}`).join(' + ')}$?` : `$${ids.map((i, k) => `${c[k]}${/^\d/.test(ORD[i][0]) ? ' \\cdot ' : ' '}${ORD[i][0]}`).join(' + ')}$ 的大 O 是？`), v: ids.every(i => f[i](N) <= f[top](N)),
      opts: [[`$O(${ORD[top][0]})$`, true], ...others.map(i => [`$O(${ORD[i][0]})$`, false])], steps: [[tr('丢掉系数', 'Drop the coefficients'), (EN ? `That leaves $${ids.map(i => ORD[i][0]).join('$, $')}$.` : `剩下 $${ids.map(i => ORD[i][0]).join('$、$')}$。`)], [tr('按增长排序', 'Sort by growth'), tr('$\\log n < \\sqrt{n} < n < n \\log n < n^2 < n^3 < 2^n$。', '$\\log n < \\sqrt{n} < n < n \\log n < n^2 < n^3 < 2^n$.')], [tr('留最大的', 'Keep the biggest'), (EN ? `$O(${ORD[top][0]})$.` : `$O(${ORD[top][0]})$。`)]] };
  });
  def('scaletime', tr('预测运行时间', 'Predict the running time'), () => {
    const k = ri(1, 3), m = pick([2, 3, 4, 5, 10]), t = ri(1, 6), n = pick([100, 500, 1000]);
    return { q: (EN ? `An $O(n${k > 1 ? '^' + k : ''})$ program takes ${t} ${t > 1 ? 'seconds' : 'second'} for ${n} records. About how many seconds will ${n * m} records take?` : `一个 $O(n${k > 1 ? '^' + k : ''})$ 的程序处理 ${n} 条要 ${t} 秒，处理 ${n * m} 条大约几秒？`), a: t * m ** k, v: t * ((n * m) ** k / n ** k), steps: [[tr('数据变几倍', 'How much more data'), (EN ? `$${n * m} \\div ${n} = ${m}$ times as much.` : `$${n * m} \\div ${n} = ${m}$ 倍。`)], [tr('时间变几倍', 'How much more time'), (EN ? `$${m}^{${k}} = ${m ** k}$ times as long.` : `$${m}^{${k}} = ${m ** k}$ 倍。`)], [tr('相乘', 'Multiply'), (EN ? `$${t} \\times ${m ** k} = ${t * m ** k}$ seconds.` : `$${t} \\times ${m ** k} = ${t * m ** k}$ 秒。`)]] };
  });
  def('mastergen', tr('主定理', 'The master theorem'), () => {
    const b = pick([2, 2, 3, 4]), d = ri(0, 2), mode = ri(-1, 1); let a = b ** d; if (mode > 0) a = b ** (d + 1); if (mode < 0) a = d ? b ** (d - 1) : 1;
    const e = Math.round(Math.log(a) / Math.log(b)), P = x => x === 0 ? '1' : x === 1 ? 'n' : `n^${x}`, L = x => x === 0 ? '\\log n' : `${P(x)} \\log n`;
    const key = a < b ** d ? P(d) : a === b ** d ? L(d) : P(e), all = ['\\log n', 'n', 'n \\log n', 'n^2', 'n^2 \\log n', 'n^3', '1'];
    const T = n => n < 1 ? 0 : a * T(n / b) + n ** d; // 数值验证
    const F = { '1': () => 1, '\\log n': n => Math.log2(n), 'n': n => n, 'n \\log n': n => n * Math.log2(n), 'n^2': n => n * n, 'n^2 \\log n': n => n * n * Math.log2(n), 'n^3': n => n ** 3 };
    const x1 = b ** 24, x2 = b ** 48, ratio = (T1(x2) / F[key](x2)) / (T1(x1) / F[key](x1)); function T1(n) { let s = 0, w = 1; while (n >= 1) { s += w * n ** d; w *= a; n /= b; } return s; }
    return { q: (EN ? `What is the complexity of $T(n) = ${a === 1 ? '' : a}T(\\frac{n}{${b}}) + ${P(d)}$?` : `$T(n) = ${a === 1 ? '' : a}T(\\frac{n}{${b}}) + ${P(d)}$ 的复杂度？`), v: ratio > .85 && ratio < 1.15, opts: [[`$O(${key})$`, true], ...shuffle(all.filter(x => x !== key)).slice(0, 3).map(x => [`$O(${x})$`, false])],
      steps: [[tr('找 a、b、d', 'Find a, b and d'), (EN ? `$a = ${a}$, $b = ${b}$, $d = ${d}$.` : `$a = ${a}$，$b = ${b}$，$d = ${d}$。`)], [tr('比较 a 和 b^d', 'Compare a with b^d'), (EN ? `$b^d = ${b ** d}$, $a ${a < b ** d ? '<' : a === b ** d ? '=' : '>'} b^d$.` : `$b^d = ${b ** d}$，$a ${a < b ** d ? '<' : a === b ** d ? '=' : '>'} b^d$。`)], [a < b ** d ? tr('顶层说了算', 'The top level decides') : a === b ** d ? tr('每层一样，乘上层数', 'Every level is the same, so multiply by the number of levels') : tr('底层说了算', 'The bottom level decides'), (EN ? `$O(${key})$.` : `$O(${key})$。`)]] };
  });
  def('climbgen', tr('爬楼梯 DP', 'Climbing stairs (DP)'), () => {
    const n = ri(4, 9), S = pick([[1, 2], [1, 3], [1, 2, 3], [2, 3]]), f = [1]; for (let i = 1; i <= n; i++) f[i] = sum(S.filter(s => s <= i).map(s => f[i - s]));
    const br = m => m === 0 ? 1 : m < 0 ? 0 : sum(S.map(s => br(m - s)));
    return { q: (EN ? `You can climb ${S.slice(0, -1).join(', ')} or ${S[S.length - 1]} steps at a time. How many ways are there to get to step ${n}?` : `每次可以爬 ${S.join('、')} 阶，爬到第 ${n} 阶有几种方法？`), a: f[n], v: br(n), steps: [[tr('写递推式', 'Write the recurrence'), (EN ? `$f(i) = ${S.map(s => `f(i-${s})`).join(' + ')}$, with $f(0) = 1$ and 0 for anything negative.` : `$f(i) = ${S.map(s => `f(i-${s})`).join(' + ')}$，$f(0) = 1$，负数算 0。`)], [tr('从小算到大', 'Build up from the bottom'), f.map((x, i) => `f(${i})=${x}`).join(tr('，', ', ')) + tr('。', '.')]] };
  });
  def('doublecopy', tr('扩容搬运量', 'Items moved by resizing'), () => {
    const n = ri(5, 200); let c = 1, m = 0, l = []; for (let s = 0; s < n; s++) if (s === c) { m += s; l.push(s); c *= 2; }
    return { q: (EN ? `A dynamic array starts with a capacity of 1 and doubles when it's full. You append ${n} items. How many items get moved in total?` : `动态数组容量从 1 开始，满了翻倍。append ${n} 个元素，总共搬运几个？`), a: m, v: 2 ** Math.ceil(Math.log2(n)) - 1, steps: [[tr('每次扩容搬多少', 'Moves per resize'), (EN ? `${l.join(', ')} (the final capacity is ${c}).` : `${l.join('、')}（最终容量 ${c}）。`)], [tr('翻倍数列求和', 'Add up the doubling sequence'), (EN ? `= ${m}, one less than the final capacity.` : `= ${m}，比最终容量少 1。`)]] };
  });
  def('amortavg', tr('均摊成本', 'Amortized cost'), () => {
    const k = pick([5, 10, 20, 50]), c = ri(1, 4), big = k * ri(1, 6);
    return { q: (EN ? `Each operation costs ${c}, but every ${k}th one costs an **extra** ${big}. What's the amortized cost per operation?` : `每次操作花 ${c}，但每第 ${k} 次要**额外**花 ${big}。均摊每次多少？`), a: c + big / k, v: (c * k * 100 + big * 100) / (k * 100), steps: [[tr('看一个周期', 'Look at one full cycle'), (EN ? `${k} operations: $${k} \\times ${c} + ${big} = ${k * c + big}$.` : `${k} 次操作：$${k} \\times ${c} + ${big} = ${k * c + big}$。`)], [tr('平均', 'Take the average'), (EN ? `$${k * c + big} \\div ${k} = ${c + big / k}$.` : `$${k * c + big} \\div ${k} = ${c + big / k}$。`)]] };
  });
  /* —— 线性代数 —— */
  const V = n => range(1, n).map(() => ri(-5, 7)), M2 = () => [V(2), V(2)], tm = m => `\\begin{bmatrix} ${m.map(r => r.join(' & ')).join(' \\\\ ')} \\end{bmatrix}`;
  const dot = (a, b) => sum(a.map((x, i) => x * b[i])), dots = (a, b) => a.map((x, i) => `${par(x)} \\times ${par(b[i])}`).join(' + ');
  def('dotgen', tr('点积', 'The dot product'), () => {
    const n = ri(2, 4), a = V(n), b = V(n); let v = 0; for (let i = 0; i < n; i++) v += a[i] * b[i];
    return { q: (EN ? `What is $[${a.join(', ')}] \\cdot [${b.join(', ')}]$?` : `$[${a.join(', ')}] \\cdot [${b.join(', ')}]$ 等于多少？`), a: dot(a, b), v, steps: [[tr('对应相乘', 'Multiply matching positions'), a.map((x, i) => `$${par(x)} \\times ${par(b[i])} = ${x * b[i]}$`).join(tr('，', ', ')) + tr('。', '.')], [tr('相加', 'Add'), (EN ? `${dot(a, b)}.` : `${dot(a, b)}。`)]] };
  });
  def('normgen', tr('两点距离', 'Distance between two points'), () => {
    const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), x = ri(-6, 6), y = ri(-6, 6), s = pick([1, -1]);
    return { q: (EN ? `How far apart are the points $(${x}, ${y})$ and $(${x + a * s}, ${y + b})$?` : `点 $(${x}, ${y})$ 和 $(${x + a * s}, ${y + b})$ 的距离？`), a: c, v: Math.hypot(a, b), steps: [[tr('相减', 'Subtract'), (EN ? `The difference is $(${a * s}, ${b})$.` : `差是 $(${a * s}, ${b})$。`)], [tr('平方相加', 'Square and add'), (EN ? `$${a * a} + ${b * b} = ${a * a + b * b}$.` : `$${a * a} + ${b * b} = ${a * a + b * b}$。`)], [tr('开根号', 'Take the square root'), (EN ? `$\\sqrt{${a * a + b * b}} = ${c}$.` : `$\\sqrt{${a * a + b * b}} = ${c}$。`)]] };
  });
  def('vecadd', tr('垂直条件', 'Perpendicular vectors'), () => {
    const k = ri(-6, 6), b = pick([1, 2, 3, -1, -2]), a2 = ri(1, 4), c = -k * b * 1, n1 = a2, m = c; // n1*m' + k*b = 0
    return { q: (EN ? `$[${n1}, k]$ and $[${m}, ${b * n1}]$ are perpendicular. What is $k$?` : `$[${n1}, k]$ 和 $[${m}, ${b * n1}]$ 互相垂直，$k$ 是多少？`), a: k, v: -(n1 * m) / (b * n1), steps: [[tr('垂直则点积为 0', 'Perpendicular means the dot product is 0'), (EN ? `$${n1} \\times ${par(m)} + ${par(b * n1)}k = 0$.` : `$${n1} \\times ${par(m)} + ${par(b * n1)}k = 0$。`)], [tr('解方程', 'Solve the equation'), (EN ? `$${par(b * n1)}k = ${-n1 * m}$, $k = ${k}$.` : `$${par(b * n1)}k = ${-n1 * m}$，$k = ${k}$。`)]] };
  });
  def('matvec', tr('矩阵乘向量', 'Matrix times vector'), () => {
    const A = M2(), x = V(2), r = A.map(w => dot(w, x));
    return { q: (EN ? `What is $${tm(A)} ${tm(x.map(i => [i]))}$? Write it as \`a,b\`.` : `$${tm(A)} ${tm(x.map(i => [i]))}$ 的结果？写成 \`a,b\`。`), a: r.join(','), v: [x[0] * A[0][0] + x[1] * A[0][1], x[0] * A[1][0] + x[1] * A[1][1]].join(','), text: true, steps: [[tr('第 1 行做点积', 'Dot product with row 1'), (EN ? `$${dots(A[0], x)} = ${r[0]}$.` : `$${dots(A[0], x)} = ${r[0]}$。`)], [tr('第 2 行做点积', 'Dot product with row 2'), (EN ? `$${dots(A[1], x)} = ${r[1]}$.` : `$${dots(A[1], x)} = ${r[1]}$。`)]] };
  });
  def('matmul', tr('矩阵相乘', 'Matrix times matrix'), () => {
    const A = M2(), B = M2(), i = ri(0, 1), j = ri(0, 1), col = [B[0][j], B[1][j]], w = [tr('左上', 'top-left'), tr('右上', 'top-right'), tr('左下', 'bottom-left'), tr('右下', 'bottom-right')][i * 2 + j];
    return { q: (EN ? `What is the **${w}** number of $${tm(A)} ${tm(B)}$?` : `$${tm(A)} ${tm(B)}$ 的**${w}角**是多少？`), a: dot(A[i], col), v: A[i][0] * B[0][j] + A[i][1] * B[1][j], steps: [[tr('取行和列', 'Pick out the row and the column'), (EN ? `Row ${i + 1} is $[${A[i].join(', ')}]$ and column ${j + 1} is $[${col.join(', ')}]$.` : `第 ${i + 1} 行 $[${A[i].join(', ')}]$，第 ${j + 1} 列 $[${col.join(', ')}]$。`)], [tr('点积', 'The dot product'), (EN ? `$${dots(A[i], col)} = ${dot(A[i], col)}$.` : `$${dots(A[i], col)} = ${dot(A[i], col)}$。`)]] };
  });
  def('matcost', tr('乘法顺序', 'Multiplication order'), () => {
    const [a, b, c, d] = range(1, 4).map(() => ri(1, 10) * 5), l = a * b * c + a * c * d, r = b * c * d + a * b * d;
    return { q: (EN ? `$A$ is $${a} \\times ${b}$, $B$ is $${b} \\times ${c}$ and $C$ is $${c} \\times ${d}$. With the best parentheses, how few multiplications does $ABC$ take?` : `$A$ 是 $${a} \\times ${b}$，$B$ 是 $${b} \\times ${c}$，$C$ 是 $${c} \\times ${d}$。选最好的括号，最少要几次乘法？`), a: Math.min(l, r), v: l < r ? c * (a * b + a * d) : b * (c * d + a * d), steps: [[tr('算 (AB)C', 'Work out (AB)C'), (EN ? `$${a} \\cdot ${b} \\cdot ${c} + ${a} \\cdot ${c} \\cdot ${d} = ${l}$.` : `$${a} \\cdot ${b} \\cdot ${c} + ${a} \\cdot ${c} \\cdot ${d} = ${l}$。`)], [tr('算 A(BC)', 'Work out A(BC)'), (EN ? `$${b} \\cdot ${c} \\cdot ${d} + ${a} \\cdot ${b} \\cdot ${d} = ${r}$.` : `$${b} \\cdot ${c} \\cdot ${d} + ${a} \\cdot ${b} \\cdot ${d} = ${r}$。`)], [tr('取较小', 'Take the smaller one'), (EN ? `${Math.min(l, r)}.` : `${Math.min(l, r)}。`)]] };
  });
  /* —— 微积分 —— */
  def('avgrate', tr('平均变化率', 'Average rate of change'), () => {
    const a = ri(1, 3), b = ri(-5, 5), x1 = ri(-3, 3), x2 = x1 + ri(1, 5), f = x => a * x * x + b * x;
    return { q: (EN ? `$f(x) = ${quad(a, b, 0)}$. What is the average rate of change from $x = ${x1}$ to $x = ${x2}$?` : `$f(x) = ${quad(a, b, 0)}$，从 $x = ${x1}$ 到 $x = ${x2}$ 的平均变化率？`), a: (f(x2) - f(x1)) / (x2 - x1), v: a * (x1 + x2) + b, steps: [[tr('两端的值', 'Values at both ends'), (EN ? `$f(${x2}) = ${f(x2)}$, $f(${x1}) = ${f(x1)}$.` : `$f(${x2}) = ${f(x2)}$，$f(${x1}) = ${f(x1)}$。`)], [tr('斜率公式', 'Use the slope formula'), (EN ? `$\\frac{${f(x2)} - ${par(f(x1))}}{${x2} - ${par(x1)}} = ${(f(x2) - f(x1)) / (x2 - x1)}$.` : `$\\frac{${f(x2)} - ${par(f(x1))}}{${x2} - ${par(x1)}} = ${(f(x2) - f(x1)) / (x2 - x1)}$。`)]] };
  });
  def('limgen', tr('无穷远处的极限', 'Limits at infinity'), () => {
    const q = ri(1, 5), r = ri(1, 6), p = q * r, b = ri(1, 90), c = ri(1, 90), n = 1e9;
    return { q: (EN ? `What is $\\lim_{n \\to \\infty} \\frac{${p}n^2 + ${b}n}{${lin(q, 0, 'n')}^2 + ${c}}$?` : `$\\lim_{n \\to \\infty} \\frac{${p}n^2 + ${b}n}{${lin(q, 0, 'n')}^2 + ${c}}$ 等于多少？`), a: r, v: Math.round((p * n * n + b * n) / (q * n * n + c)), steps: [[tr('上下同除以 $n^2$', 'Divide top and bottom by $n^2$'), (EN ? `The top becomes $${p} + \\frac{${b}}{n}$ and the bottom becomes $${q} + \\frac{${c}}{n^2}$.` : `分子变 $${p} + \\frac{${b}}{n}$，分母变 $${q} + \\frac{${c}}{n^2}$。`)], [tr('让 n 变很大', 'Let n get huge'), tr('带 $n$ 分母的都趋近 0。', 'Everything with $n$ in the denominator goes to 0.')], [tr('剩下最高次的系数比', 'The leading coefficients are left'), (EN ? `$\\frac{${p}}{${q}} = ${r}$.` : `$\\frac{${p}}{${q}} = ${r}$。`)]] };
  });
  def('extremum', tr('用导数找极值', 'Find a minimum with the derivative'), () => {
    const h = ri(-6, 8), a = ri(1, 4), c = ri(-9, 9), b = -2 * a * h;
    return { q: (EN ? `$f(x) = ${quad(a, b, c)}$, and its derivative is $${lin(2 * a, b)}$. At which $x$ is the lowest point?` : `$f(x) = ${quad(a, b, c)}$，它的导数是 $${lin(2 * a, b)}$。最低点在 $x$ 等于多少？`), a: h, v: -b / (2 * a), steps: [[tr('令导数为 0', 'Set the derivative to 0'), (EN ? `$${lin(2 * a, b)} = 0$.` : `$${lin(2 * a, b)} = 0$。`)], [tr('解方程', 'Solve the equation'), (EN ? `$x = ${-b} \\div ${2 * a} = ${h}$.` : `$x = ${-b} \\div ${2 * a} = ${h}$。`)], [tr('确认是最低点', 'Make sure it is the lowest point'), tr(`左边斜率为负、右边为正，先降后升。`, `The slope is negative on the left and positive on the right. It goes down and then up.`)]] };
  });
  const nd = (f, x) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;
  def('powerrule', tr('幂规则', 'The power rule'), () => {
    const c = ri(1, 6), n = ri(2, 4), x = ri(1, 3), a = c * n * x ** (n - 1);
    return { q: (EN ? `$f(x) = ${c === 1 ? '' : c}x^${n}$. What is $f'(${x})$?` : `$f(x) = ${c === 1 ? '' : c}x^${n}$，求 $f'(${x})$。`), a, v: Math.round(nd(t => c * t ** n, x)), steps: [[tr('次方拿下来，次方减 1', 'Bring the exponent down and subtract 1'), (EN ? `$f'(x) = ${c * n}x${n > 2 ? '^' + (n - 1) : ''}$.` : `$f'(x) = ${c * n}x${n > 2 ? '^' + (n - 1) : ''}$。`)], [tr('代入', 'Plug it in'), (EN ? `$${c * n} \\times ${x}${n > 2 ? `^${n - 1}` : ''} = ${a}$.` : `$${c * n} \\times ${x}${n > 2 ? `^${n - 1}` : ''} = ${a}$。`)]] };
  });
  def('polyderiv', tr('多项式求导', 'Derivative of a polynomial'), () => {
    const a = ri(1, 4), b = ri(-6, 6), c = ri(-6, 6), x = ri(-2, 3), r = 3 * a * x * x + 2 * b * x + c, L = c < 0 ? `- ${-c}` : `+ ${c}`;
    return { q: (EN ? `$f(x) = ${a === 1 ? '' : a}x^3 ${sg(b)}x^2 ${L}x$. What is $f'(${x})$?` : `$f(x) = ${a === 1 ? '' : a}x^3 ${sg(b)}x^2 ${L}x$，求 $f'(${x})$。`), a: r, v: Math.round(nd(t => a * t ** 3 + b * t * t + c * t, x)), steps: [[tr('逐项求导', 'Go term by term'), (EN ? `$f'(x) = ${3 * a}x^2 ${sg(2 * b)}x ${L}$.` : `$f'(x) = ${3 * a}x^2 ${sg(2 * b)}x ${L}$。`)], [tr('代入', 'Plug it in'), (EN ? `$${3 * a} \\times ${x * x} ${sg(2 * b)} \\times ${par(x)} ${L} = ${r}$.` : `$${3 * a} \\times ${x * x} ${sg(2 * b)} \\times ${par(x)} ${L} = ${r}$。`)]] };
  });
  def('chaingen', tr('链式法则', 'The chain rule'), () => {
    const a = ri(2, 5), b = ri(-4, 4), n = ri(2, 4), x = ri(0, 2), u = a * x + b, r = n * a * u ** (n - 1);
    return { q: (EN ? `$f(x) = (${lin(a, b)})^${n}$. What is $f'(${x})$?` : `$f(x) = (${lin(a, b)})^${n}$，求 $f'(${x})$。`), a: r, v: Math.round(nd(t => (a * t + b) ** n, x)), steps: [[tr('外层求导', 'Derivative of the outside'), (EN ? `$${n}(${lin(a, b)})^{${n - 1}}$.` : `$${n}(${lin(a, b)})^{${n - 1}}$。`)], [tr('乘上内层导数', 'Times the derivative of the inside'), (EN ? `The derivative of the inside is ${a}, so you get $${n * a}(${lin(a, b)})^{${n - 1}}$.` : `内层导数是 ${a}，得 $${n * a}(${lin(a, b)})^{${n - 1}}$。`)], [tr('代入', 'Plug it in'), (EN ? `Inside the parentheses you get ${u}: $${n * a} \\times ${par(u)}^{${n - 1}} = ${r}$.` : `括号里是 ${u}：$${n * a} \\times ${par(u)}^{${n - 1}} = ${r}$。`)]] };
  });
  def('gdstep', tr('梯度下降一步', 'One step of gradient descent'), () => {
    const c = ri(-4, 6), x = c + pick([-10, -5, 5, 10]), e = pick([.1, .2, .3, .4]), g = 2 * (x - c), r = r2(x - e * g);
    return { q: (EN ? `$f(x) = (${lin(1, -c)})^2$. You're at $x = ${x}$ with a learning rate of ${e}. What is $x$ after one step?` : `$f(x) = (${lin(1, -c)})^2$，现在 $x = ${x}$，学习率 ${e}。走一步后 $x$ 是多少？`), a: r, v: c + (x - c) * (1 - 2 * e), steps: [[tr('求导', 'Take the derivative'), (EN ? `$f'(x) = 2(${lin(1, -c)})$.` : `$f'(x) = 2(${lin(1, -c)})$。`)], [tr('此刻的斜率', 'The slope right now'), (EN ? `At $x = ${x}$ it's ${g}.` : `代入 ${x}：${g}。`)], [tr('往反方向走', 'Step the opposite way'), (EN ? `$${x} - ${e} \\times ${par(g)} = ${r}$.` : `$${x} - ${e} \\times ${par(g)} = ${r}$。`)]] };
  });
  def('polyint', tr('定积分', 'Definite integrals'), () => {
    const n = ri(1, 3), c = (n + 1) * ri(1, 3), a = ri(0, 2), b = a + ri(1, 3), F = x => c / (n + 1) * x ** (n + 1); let v = 0; const N = 2000, h = (b - a) / N; for (let i = 0; i < N; i++) v += c * (a + (i + .5) * h) ** n * h;
    const k = c / (n + 1), ks = k === 1 ? '' : k;
    return { q: (EN ? `What is $\\int_{${a}}^{${b}} ${c}x${n > 1 ? '^' + n : ''}\\, dx$?` : `$\\int_{${a}}^{${b}} ${c}x${n > 1 ? '^' + n : ''}\\, dx$ 等于多少？`), a: F(b) - F(a), v: Math.round(v), steps: [[tr('找原函数', 'Find the original function'), (EN ? `Add 1 to the exponent, then divide by the new one: $${ks}x^${n + 1}$.` : `次方加 1、除以新次方：$${ks}x^${n + 1}$。`)], [tr('头尾相减', 'End minus start'), (EN ? `$${F(b)} - ${F(a)} = ${F(b) - F(a)}$.` : `$${F(b)} - ${F(a)} = ${F(b) - F(a)}$。`)]] };
  });
  def('prefixgen', tr('前缀和', 'Prefix sums'), () => {
    const a = range(1, 7).map(() => ri(-5, 9)), P = [0]; a.forEach(x => P.push(P[P.length - 1] + x)); const l = ri(0, 3), r = ri(l + 1, 6);
    return { q: (EN ? `The prefix sums are \`P = [${P.join(', ')}]\` (with \`P[0] = 0\`). What do indexes ${l} through ${r} of the original array add up to?` : `前缀和 \`P = [${P.join(', ')}]\`（\`P[0] = 0\`）。求原数组索引 ${l} 到 ${r}（包含）的和。`), a: P[r + 1] - P[l], v: sum(a.slice(l, r + 1)), steps: [[tr('写成左闭右开', 'Write it with the right end left out'), (EN ? `\`[${l}, ${r + 1})\`.` : `\`[${l}, ${r + 1})\`。`)], [tr('相减', 'Subtract'), (EN ? `$P[${r + 1}] - P[${l}] = ${P[r + 1]} - ${par(P[l])} = ${P[r + 1] - P[l]}$.` : `$P[${r + 1}] - P[${l}] = ${P[r + 1]} - ${par(P[l])} = ${P[r + 1] - P[l]}$。`)]] };
  });
  def('diffgen', tr('差分更新', 'Difference array updates'), () => {
    const n = 8, ops = range(1, 3).map(() => { const l = ri(0, 5); return [l, ri(l, 7), ri(1, 9)]; }), i = ri(1, 6), d = Array(n + 1).fill(0), b = Array(n).fill(0); ops.forEach(([l, r, v]) => { d[l] += v; d[r + 1] -= v; for (let k = l; k <= r; k++) b[k] += v; });
    return { q: (EN ? `An array of length 8 is all zeros. You make these updates: ${ops.map(([l, r, v]) => `add ${v} to [${l}..${r}]`).join('; ')}. What's the final value at index ${i}?` : `长度 8 的全 0 数组，依序做：${ops.map(([l, r, v]) => `[${l}..${r}] 加 ${v}`).join('；')}。索引 ${i} 最后是多少？`), a: sum(d.slice(0, i + 1)), v: b[i], steps: [[tr('写差分数组', 'Write the difference array'), (EN ? `\`[${d.slice(0, n).join(', ')}]\`.` : `\`[${d.slice(0, n).join(', ')}]\`。`)], [(EN ? `Take the running total up to index ${i}` : `累加到索引 ${i}`), (EN ? `= ${b[i]}.` : `= ${b[i]}。`)], [tr('直接核对', 'Check it directly'), ops.map(([l, r, v]) => `[${l}..${r}] ${l <= i && i <= r ? (EN ? `includes ${i}, so add ${v}` : `包含 ${i}，加 ${v}`) : (EN ? `doesn't include ${i}` : `不含 ${i}`)}`).join(tr('；', '; ')) + tr('。', '.')]] };
  });
  /* —— 实战 —— */
  def('constraintgen', tr('由数据量选复杂度', 'Pick a complexity from the data size'), () => {
    const t = pick([[pick([18, 20, 22]), '2^n', ['n!', '3^n', 'n^{12}'], n => 2 ** n], [pick([200, 300, 400]), 'n^3', ['2^n', 'n^4', 'n!'], n => n ** 3], [pick([3000, 5000, 8000]), 'n^2', ['n^3', '2^n', 'n^2 \\sqrt{n}'], n => n * n], [pick([200000, 500000, 1000000]), 'n \\log n', ['n^2', 'n^3', '2^n'], n => n * Math.log2(n)]]);
    return { q: (EN ? `$n$ is at most ${t[0]} and the time limit is 1 second (about $10^8$ steps). Which one will finish?` : `$n$ 最多 ${t[0]}，时限 1 秒（每秒约 $10^8$ 步）。下面哪个跑得完？`), v: t[3](t[0]) <= 1e8, opts: [[`$O(${t[1]})$`, true], ...t[2].map(x => [`$O(${x})$`, false])], steps: [[tr('代入正确选项', 'Try the right answer'), (EN ? `That's about ${Math.round(t[3](t[0])).toLocaleString('en-US')} steps, which is within a hundred million.` : `约 ${Math.round(t[3](t[0])).toLocaleString('en-US')} 步，不超过一亿。`)], [tr('其他选项', 'The others'), tr('代进去都远远超过一亿步。', 'They all come out far above a hundred million steps.')]] };
  });
  def('bsanswer', tr('对答案二分', 'Binary search on the answer'), () => {
    const p = range(1, 4).map(() => ri(3, 20)), H = ri(5, 10), need = k => sum(p.map(x => Math.ceil(x / k))); let v = 1; while (need(v) > H) v++;
    let lo = 1, hi = Math.max(...p); const log = []; while (lo < hi) { const m = (lo + hi) >> 1, ok = need(m) <= H; log.push((EN ? `k=${m} takes ${need(m)} hours: ${ok ? 'works' : 'too slow'}` : `k=${m} 需 ${need(m)} 小时，${ok ? '行' : '不行'}`)); ok ? hi = m : lo = m + 1; }
    return { q: (EN ? `Banana piles \`[${p.join(', ')}]\`, ${H} hours to finish them. (Each hour you eat from one pile, at most $k$ bananas.) What's the smallest $k$ that works?` : `香蕉堆 \`[${p.join(', ')}]\`，${H} 小时内吃完（每小时只吃一堆，最多 $k$ 根），最小的 $k$？`), a: lo, v, steps: [[tr('检查函数', 'The check'), tr('所需小时 = 每堆 $\\lceil p / k \\rceil$ 的总和，$k$ 越大越省时间，有单调性。', 'Hours needed = the sum of $\\lceil p / k \\rceil$ over all piles. A bigger $k$ takes less time, so it is monotonic.')], [tr('二分', 'Binary search'), log.join(tr('；', '; ')) + tr('。', '.')], [tr('收敛', 'Where it ends up'), (EN ? `The smallest $k$ that works is ${lo}.` : `最小可行的 $k = ${lo}$。`)]] };
  });
  def('divpairs', tr('整除配对', 'Pairs divisible by k'), () => {
    const k = ri(3, 6), a = range(1, 7).map(() => ri(1, 30)), c = Array(k).fill(0); a.forEach(x => c[x % k]++); let v = 0; for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) if ((a[i] + a[j]) % k === 0) v++;
    let r = comb(c[0], 2), parts = [(EN ? `remainder 0: $\\binom{${c[0]}}{2} = ${r}$` : `余 0：$\\binom{${c[0]}}{2} = ${r}$`)]; for (let i = 1; i <= k - i; i++) { const z = i === k - i ? comb(c[i], 2) : c[i] * c[k - i]; r += z; parts.push(i === k - i ? (EN ? `remainder ${i} with itself: ${z}` : `余 ${i} 自己配：${z}`) : (EN ? `remainder ${i} with ${k - i}: $${c[i]} \\times ${c[k - i]} = ${z}$` : `余 ${i} 配余 ${k - i}：$${c[i]} \\times ${c[k - i]} = ${z}$`)); }
    return { q: (EN ? `In \`[${a.join(', ')}]\`, how many pairs have a sum divisible by ${k}?` : `\`[${a.join(', ')}]\` 里，有几对的和能被 ${k} 整除？`), a: r, v, steps: [[tr('求每个余数的个数', 'Count each remainder'), c.map((x, i) => (EN ? `remainder ${i}: ${x}` : `余 ${i} 有 ${x} 个`)).join(tr('，', ', ')) + tr('。', '.')], [tr('余数互补的配对', 'Match remainders that add up to k'), parts.join(tr('；', '; ')) + tr('。', '.')], [tr('相加', 'Add'), (EN ? `${r} ${r === 1 ? 'pair' : 'pairs'}.` : `${r} 对。`)]] };
  });
  def('mixedreview', tr('全书混合', 'Mix of everything'), () => G[pick(Object.keys(G).filter(k => k !== 'mixedreview'))].make());

  root.GENS = G;
})(typeof window !== 'undefined' ? window : globalThis);
