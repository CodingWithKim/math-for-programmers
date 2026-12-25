/* 优化实验室：每个实验有「慢」「快」两版，页面上显示的 JS 就是真正执行的代码。
   c.n++ 是计步器。py 是同一个算法的 Python 版本，给你对照阅读。 */
(function (root) {
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const arr = (n, a, b) => Array.from({ length: n }, () => ri(a, b));
  const L = {}; const def = (id, o) => { L[id] = { id, ...o }; };

  def('hoist', { title: tr('把不变的计算提到循环外', 'Move work out of the loop'), math: tr('每圈都重算总和 → 只算一次', 'Recompute the sum every round → compute it once'), ns: [500, 1000, 2000, 4000], make: n => [arr(n, 1, 100)],
    slow: { name: tr('每圈重算总和', 'Sum it again every round'), big: 'n^2', js: function normalize(a, c) {
      const out = [];
      for (const x of a) {
        let total = 0;
        for (const y of a) { c.n++; total += y; }   // 每圈都一样！
        out.push(x / total);
      }
      return out;
    }, py: tr(`def normalize(a):
    return [x / sum(a) for x in a]   # 每圈都重算 sum(a)`, `def normalize(a):
    return [x / sum(a) for x in a]   # recomputes sum(a) every round`) },
    fast: { name: tr('先算好再用', 'Sum once, then reuse'), big: 'n', js: function normalize(a, c) {
      let total = 0;
      for (const y of a) { c.n++; total += y; }
      const out = [];
      for (const x of a) { c.n++; out.push(x / total); }
      return out;
    }, py: `def normalize(a):
    total = sum(a)
    return [x / total for x in a]` } });

  def('fastpow', { title: tr('快速幂', 'Fast exponentiation'), math: tr('指数每轮砍半', 'Halve the exponent each round'), ns: [1000, 10000, 100000, 1000000], make: n => [3, n, 9973],
    slow: { name: tr('一个个乘', 'Multiply one at a time'), big: 'n', js: function power(a, n, m, c) {
      let r = 1;
      for (let i = 0; i < n; i++) { c.n++; r = r * a % m; }
      return r;
    }, py: `def power(a, n, m):
    r = 1
    for _ in range(n):
        r = r * a % m
    return r` },
    fast: { name: tr('不断平方', 'Keep squaring'), big: '\\log n', js: function power(a, n, m, c) {
      let r = 1;
      while (n > 0) {
        c.n++;
        if (n % 2 === 1) r = r * a % m;   // 指数是奇数，先乘一次
        a = a * a % m;                    // 底数平方
        n = Math.floor(n / 2);            // 指数砍半
      }
      return r;
    }, py: tr(`def power(a, n, m):
    r = 1
    while n > 0:
        if n % 2 == 1:
            r = r * a % m
        a = a * a % m
        n //= 2
    return r          # Python 内置：pow(a, n, m)`, `def power(a, n, m):
    r = 1
    while n > 0:
        if n % 2 == 1:
            r = r * a % m
        a = a * a % m
        n //= 2
    return r          # built into Python: pow(a, n, m)`) } });

  def('bsearch', { title: tr('线性查找 vs 二分查找', 'Linear search vs. binary search'), math: tr('每次排除一半', 'Rule out half each time'), ns: [1000, 10000, 100000, 1000000], make: n => [Array.from({ length: n }, (_, i) => i * 2), (n - 1) * 2],
    slow: { name: tr('从头找到尾', 'Look from start to end'), big: 'n', js: function find(a, t, c) {
      for (let i = 0; i < a.length; i++) {
        c.n++;
        if (a[i] === t) return i;
      }
      return -1;
    }, py: `def find(a, t):
    for i, x in enumerate(a):
        if x == t:
            return i
    return -1` },
    fast: { name: tr('二分查找', 'Binary search'), big: '\\log n', js: function find(a, t, c) {
      let lo = 0, hi = a.length - 1;      // 不变量：答案若存在，一定在 [lo, hi]
      while (lo <= hi) {
        c.n++;
        const mid = Math.floor((lo + hi) / 2);
        if (a[mid] === t) return mid;
        if (a[mid] < t) lo = mid + 1;
        else hi = mid - 1;
      }
      return -1;
    }, py: `def find(a, t):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == t:
            return mid
        if a[mid] < t:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1` } });

  const primeBelow = n => { for (let p = n; ; p--) { let ok = p > 1; for (let i = 2; i * i <= p; i++) if (p % i === 0) { ok = false; break; } if (ok) return p; } };
  def('primesqrt', { title: tr('判断质数：试到 n 还是 √n', 'Is it prime? Try up to n, or up to √n'), math: tr('不等式 a² ≤ n 缩小范围', 'The inequality a² ≤ n shrinks the range'), ns: [10000, 100000, 1000000, 10000000], make: n => [primeBelow(n)],
    slow: { name: tr('试到 n − 1', 'Try up to n − 1'), big: 'n', js: function isPrime(n, c) {
      if (n < 2) return false;
      for (let i = 2; i < n; i++) { c.n++; if (n % i === 0) return false; }
      return true;
    }, py: `def is_prime(n):
    if n < 2:
        return False
    for i in range(2, n):
        if n % i == 0:
            return False
    return True` },
    fast: { name: tr('试到 √n', 'Try up to √n'), big: '\\sqrt{n}', js: function isPrime(n, c) {
      if (n < 2) return false;
      for (let i = 2; i * i <= n; i++) { c.n++; if (n % i === 0) return false; }
      return true;
    }, py: `def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True` } });

  def('missing', { title: tr('Missing Number：缺了哪个数', 'Missing Number'), math: tr('应有总和 − 实际总和', 'What the sum should be − what it is'), ns: [500, 1000, 2000, 4000], make: n => { const m = ri(0, n), a = []; for (let i = n; i >= 0; i--) if (i !== m) a.push(i); return [a]; },
    slow: { name: tr('逐个数去找', 'Look for each number in turn'), big: 'n^2', js: function missing(a, c) {
      for (let x = 0; x <= a.length; x++) {
        let found = false;
        for (const y of a) { c.n++; if (y === x) { found = true; break; } }
        if (!found) return x;
      }
    }, py: tr(`def missing(a):
    for x in range(len(a) + 1):
        if x not in a:        # list 的 in 是 O(n)
            return x`, `def missing(a):
    for x in range(len(a) + 1):
        if x not in a:        # "in" on a list is O(n)
            return x`) },
    fast: { name: tr('求和公式', 'Sum formula'), big: 'n', js: function missing(a, c) {
      const n = a.length;
      let actual = 0;
      for (const x of a) { c.n++; actual += x; }
      return n * (n + 1) / 2 - actual;
    }, py: `def missing(a):
    n = len(a)
    return n * (n + 1) // 2 - sum(a)` } });

  def('shortcircuit', { title: tr('条件的顺序', 'The order of conditions'), math: tr('交换律 + 短路求值', 'Swapping the sides of an and, plus short-circuiting'), ns: [1000, 2000, 4000, 8000], make: n => [arr(n, 1, 100000)],
    slow: { name: tr('昂贵的检查在前', 'Expensive check first'), big: 'n \\sqrt{v}', js: function count(a, c) {
      const isPrime = x => {               // 昂贵
        if (x < 2) return false;
        for (let i = 2; i * i <= x; i++) { c.n++; if (x % i === 0) return false; }
        return true;
      };
      let k = 0;
      for (const x of a) if (isPrime(x) && (c.n++, x % 100 === 7)) k++;
      return k;
    }, py: `def is_prime(x):
    if x < 2:
        return False
    i = 2
    while i * i <= x:
        if x % i == 0:
            return False
        i += 1
    return True

def count(a):
    return sum(1 for x in a if is_prime(x) and x % 100 == 7)` },
    fast: { name: tr('便宜又容易为假的在前', 'Cheap check that often fails first'), big: 'n', js: function count(a, c) {
      const isPrime = x => {
        if (x < 2) return false;
        for (let i = 2; i * i <= x; i++) { c.n++; if (x % i === 0) return false; }
        return true;
      };
      let k = 0;
      for (const x of a) if ((c.n++, x % 100 === 7) && isPrime(x)) k++;   // 99% 在这里就短路
      return k;
    }, py: `def is_prime(x):
    if x < 2:
        return False
    i = 2
    while i * i <= x:
        if x % i == 0:
            return False
        i += 1
    return True

def count(a):
    return sum(1 for x in a if x % 100 == 7 and is_prime(x))` },
    note: tr('两版的大 O 其实同级（最坏都可能算质数），这是降低常数的优化。', 'Both versions are in the same big O class (in the worst case, either one may have to test for primes). This optimization shrinks the constant.') });

  def('twosum', { title: 'Two Sum', math: tr('搭档 = target − x，查找用集合', 'Partner = target − x, looked up in a set'), ns: [500, 1000, 2000, 4000], make: n => [Array.from({ length: n }, (_, i) => i + 1), 2 * n - 1],
    slow: { name: tr('双重循环', 'Double loop'), big: 'n^2', js: function twoSum(a, target, c) {
      for (let i = 0; i < a.length; i++)
        for (let j = i + 1; j < a.length; j++) {
          c.n++;
          if (a[i] + a[j] === target) return [i, j];
        }
      return null;
    }, py: `def two_sum(a, target):
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if a[i] + a[j] == target:
                return [i, j]
    return None` },
    fast: { name: tr('哈希表', 'Hash table'), big: 'n', js: function twoSum(a, target, c) {
      const seen = new Map();                 // 数值 → 索引
      for (let j = 0; j < a.length; j++) {
        c.n++;
        const need = target - a[j];           // 解方程得到搭档
        if (seen.has(need)) return [seen.get(need), j];
        seen.set(a[j], j);
      }
      return null;
    }, py: `def two_sum(a, target):
    seen = {}
    for j, x in enumerate(a):
        need = target - x
        if need in seen:
            return [seen[need], j]
        seen[x] = j
    return None` } });

  def('single', { title: tr('只出现一次的数', 'The number that appears once'), math: tr('x ⊕ x = 0，成对抵消', 'x ⊕ x = 0, so pairs cancel'), ns: [501, 1001, 2001, 4001], make: n => { const h = (n - 1) / 2, a = []; for (let i = 1; i <= h; i++) a.push(i); for (let i = 1; i <= h; i++) a.push(i); a.push(h + 7); return [a]; },
    slow: { name: tr('逐个数出现次数', 'Count each number'), big: 'n^2', js: function single(a, c) {
      for (const x of a) {
        let k = 0;
        for (const y of a) { c.n++; if (y === x) k++; }
        if (k === 1) return x;
      }
    }, py: `def single(a):
    for x in a:
        if a.count(x) == 1:
            return x` },
    fast: { name: tr('XOR 消消乐', 'Cancel pairs with XOR'), big: 'n', js: function single(a, c) {
      let r = 0;
      for (const x of a) { c.n++; r ^= x; }
      return r;
    }, py: `def single(a):
    r = 0
    for x in a:
        r ^= x
    return r` } });

  def('kadane', { title: tr('最大子数组', 'Maximum subarray'), math: tr('不变量：以当前位置结尾的最大和', 'Invariant: the largest sum that ends here'), ns: [500, 1000, 2000, 4000], make: n => [arr(n, -50, 45)],
    slow: { name: tr('试所有区间', 'Try every range'), big: 'n^2', js: function maxSub(a, c) {
      let best = -Infinity;
      for (let i = 0; i < a.length; i++) {
        let s = 0;
        for (let j = i; j < a.length; j++) { c.n++; s += a[j]; if (s > best) best = s; }
      }
      return best;
    }, py: `def max_sub(a):
    best = float("-inf")
    for i in range(len(a)):
        s = 0
        for j in range(i, len(a)):
            s += a[j]
            best = max(best, s)
    return best` },
    fast: { name: 'Kadane', big: 'n', js: function maxSub(a, c) {
      let best = -Infinity, here = -Infinity;
      for (const x of a) {
        c.n++;
        here = Math.max(x, here + x);     // 接上去，或重新开始
        best = Math.max(best, here);
      }
      return best;
    }, py: `def max_sub(a):
    best = here = float("-inf")
    for x in a:
        here = max(x, here + x)
        best = max(best, here)
    return best` } });

  def('gridpaths', { title: tr('网格有几条路', 'How many paths through a grid?'), math: tr('组合数直接算出来', 'Count with combinations instead of walking'), ns: [6, 8, 10, 12], nLabel: tr('边长 n', 'grid size n'), make: n => [n],
    slow: { name: tr('走完每一条', 'Walk every path'), big: '4^n', js: function paths(n, c) {
      const go = (r, k) => {
        c.n++;
        if (r === n - 1 || k === n - 1) return 1;   // 贴着边只剩一条
        return go(r + 1, k) + go(r, k + 1);
      };
      return go(0, 0);
    }, py: `def paths(n):
    def go(r, c):
        if r == n - 1 or c == n - 1:
            return 1
        return go(r + 1, c) + go(r, c + 1)
    return go(0, 0)` },
    fast: { name: tr('组合公式', 'n choose k formula'), big: 'n', js: function paths(n, c) {
      let r = 1;                          // C(2n-2, n-1)，边乘边除
      for (let i = 1; i <= n - 1; i++) { c.n++; r = r * (n - 1 + i) / i; }
      return r;
    }, py: tr(`def paths(n):
    r = 1
    for i in range(1, n):
        r = r * (n - 1 + i) // i
    return r          # Python 内置：math.comb(2*n-2, n-1)`, `def paths(n):
    r = 1
    for i in range(1, n):
        r = r * (n - 1 + i) // i
    return r          # built into Python: math.comb(2*n-2, n-1)`) },
    note: tr('严格说是约 4ⁿ/√n，上界写成 O(4ⁿ)。每次 n 加 2，慢的版本大约多 15 倍。', 'Strictly speaking it is about 4ⁿ/√n, and O(4ⁿ) is an upper bound. Each time n goes up by 2, the slow version does about 15 times more work.') });

  def('quickselect', { title: tr('找第 k 小：固定 pivot vs 随机 pivot', 'k-th smallest: fixed pivot vs. random pivot'), math: tr('期望：随机化避开最坏情况', 'Expected value: randomness dodges the worst case'), ns: [500, 1000, 2000, 4000], make: n => [Array.from({ length: n }, (_, i) => i), n - 1],
    slow: { name: tr('总是选第一个（遇到已排序的数据）', 'Always pick the first item (on data that is already sorted)'), big: 'n^2', js: function select(a, k, c) {
      while (true) {
        const p = a[0];
        const lo = [], hi = []; let eq = 0;
        for (const x of a) { c.n++; if (x < p) lo.push(x); else if (x > p) hi.push(x); else eq++; }
        if (k < lo.length) a = lo;
        else if (k < lo.length + eq) return p;
        else { k -= lo.length + eq; a = hi; }
      }
    }, py: `def select(a, k):
    while True:
        p = a[0]
        lo = [x for x in a if x < p]
        hi = [x for x in a if x > p]
        eq = len(a) - len(lo) - len(hi)
        if k < len(lo):
            a = lo
        elif k < len(lo) + eq:
            return p
        else:
            k -= len(lo) + eq
            a = hi` },
    fast: { name: tr('随机选', 'Pick at random'), big: 'n', js: function select(a, k, c) {
      while (true) {
        const p = a[Math.floor(Math.random() * a.length)];   // 只改了这一行
        const lo = [], hi = []; let eq = 0;
        for (const x of a) { c.n++; if (x < p) lo.push(x); else if (x > p) hi.push(x); else eq++; }
        if (k < lo.length) a = lo;
        else if (k < lo.length + eq) return p;
        else { k -= lo.length + eq; a = hi; }
      }
    }, py: `import random

def select(a, k):
    while True:
        p = random.choice(a)
        lo = [x for x in a if x < p]
        hi = [x for x in a if x > p]
        eq = len(a) - len(lo) - len(hi)
        if k < len(lo):
            a = lo
        elif k < len(lo) + eq:
            return p
        else:
            k -= len(lo) + eq
            a = hi` }, note: tr('「快」的那一栏是期望值，每次跑步数都会有点不同。多按几次看看。', 'The fast column is an expected value, so the step count changes a little on every run. Run it a few times and see.') });

  def('sieve', { title: tr('数质数：逐个试除 vs 筛法', 'Counting primes: trial division vs. a sieve'), math: tr('反过来划掉倍数', 'Turn it around and cross out multiples'), ns: [10000, 20000, 40000, 80000], make: n => [n],
    slow: { name: tr('每个数试除到 √x', 'Divide each number up to √x'), big: 'n \\sqrt{n}', js: function countPrimes(n, c) {
      let k = 0;
      for (let x = 2; x <= n; x++) {
        let ok = true;
        for (let i = 2; i * i <= x; i++) { c.n++; if (x % i === 0) { ok = false; break; } }
        if (ok) k++;
      }
      return k;
    }, py: `def count_primes(n):
    k = 0
    for x in range(2, n + 1):
        i, ok = 2, True
        while i * i <= x:
            if x % i == 0:
                ok = False
                break
            i += 1
        k += ok
    return k` },
    fast: { name: tr('质数筛', 'Prime sieve'), big: 'n \\log \\log n', js: function countPrimes(n, c) {
      const dead = new Uint8Array(n + 1);
      let k = 0;
      for (let p = 2; p <= n; p++) {
        c.n++;
        if (dead[p]) continue;
        k++;
        for (let m = p * p; m <= n; m += p) { c.n++; dead[m] = 1; }   // 划掉 p 的倍数
      }
      return k;
    }, py: `def count_primes(n):
    dead = bytearray(n + 1)
    k = 0
    for p in range(2, n + 1):
        if dead[p]:
            continue
        k += 1
        for m in range(p * p, n + 1, p):
            dead[m] = 1
    return k` }, note: tr('$O(n\\sqrt{n})$ 是上界：多数合数很快就被小因数淘汰，所以实际步数比上界少。', '$O(n\\sqrt{n})$ is an upper bound. Most composite numbers get ruled out by a small factor right away, so the real step count is lower.') });

  def('components', { title: tr('回答很多次「连通吗？」', 'Answering "are they connected?" many times'), math: tr('等价关系：先分群编号', 'Equivalence relation: label the groups first'), ns: [200, 400, 800, 1600], make: n => { const adj = Array.from({ length: n }, () => []); for (let i = 0; i + 1 < n; i++) if (i !== (n >> 1)) { adj[i].push(i + 1); adj[i + 1].push(i); } return [adj, Array.from({ length: n }, () => [ri(0, n - 1), ri(0, n - 1)])]; },
    slow: { name: tr('每次都做 BFS', 'Run BFS every time'), big: 'q(V+E)', js: function answer(adj, queries, c) {
      return queries.map(([s, t]) => {
        const seen = new Set([s]), queue = [s];
        for (let i = 0; i < queue.length; i++) {
          for (const v of adj[queue[i]]) { c.n++; if (!seen.has(v)) { seen.add(v); queue.push(v); } }
        }
        return seen.has(t);
      });
    }, py: tr(`def answer(adj, queries):
    out = []
    for s, t in queries:
        seen, queue = {s}, [s]
        for u in queue:            # 边走边加长
            for v in adj[u]:
                if v not in seen:
                    seen.add(v)
                    queue.append(v)
        out.append(t in seen)
    return out`, `def answer(adj, queries):
    out = []
    for s, t in queries:
        seen, queue = {s}, [s]
        for u in queue:            # the queue grows as we go
            for v in adj[u]:
                if v not in seen:
                    seen.add(v)
                    queue.append(v)
        out.append(t in seen)
    return out`) },
    fast: { name: tr('先编好群号', 'Label the groups first'), big: 'V+E+q', js: function answer(adj, queries, c) {
      const group = Array(adj.length).fill(-1);
      for (let s = 0; s < adj.length; s++) {
        if (group[s] !== -1) continue;
        group[s] = s;
        const queue = [s];
        for (let i = 0; i < queue.length; i++)
          for (const v of adj[queue[i]]) { c.n++; if (group[v] === -1) { group[v] = s; queue.push(v); } }
      }
      return queries.map(([a, b]) => { c.n++; return group[a] === group[b]; });
    }, py: `def answer(adj, queries):
    group = [-1] * len(adj)
    for s in range(len(adj)):
        if group[s] != -1:
            continue
        group[s] = s
        queue = [s]
        for u in queue:
            for v in adj[u]:
                if group[v] == -1:
                    group[v] = s
                    queue.append(v)
    return [group[a] == group[b] for a, b in queries]` } });

  def('sorts', { title: tr('插入排序 vs 归并排序', 'Insertion sort vs. merge sort'), math: tr('n² vs n log n，以及常数的影响', 'n² vs. n log n, and what the constant does'), ns: [16, 250, 1000, 4000], make: n => [arr(n, 0, 1e6)],
    slow: { name: tr('插入排序', 'Insertion sort'), big: 'n^2', js: function sort(a, c) {
      a = [...a];
      for (let i = 1; i < a.length; i++) {
        const x = a[i]; let j = i - 1;
        while (j >= 0 && a[j] > x) { c.n++; a[j + 1] = a[j]; j--; }
        c.n++;
        a[j + 1] = x;
      }
      return a;
    }, py: `def sort(a):
    a = a[:]
    for i in range(1, len(a)):
        x, j = a[i], i - 1
        while j >= 0 and a[j] > x:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x
    return a` },
    fast: { name: tr('归并排序', 'Merge sort'), big: 'n \\log n', js: function sort(a, c) {
      if (a.length <= 1) return a;
      const mid = a.length >> 1;
      const L = sort(a.slice(0, mid), c), R = sort(a.slice(mid), c);
      const out = [];
      let i = 0, j = 0;
      while (i < L.length || j < R.length) {
        c.n++;
        if (j >= R.length || (i < L.length && L[i] <= R[j])) out.push(L[i++]);
        else out.push(R[j++]);
      }
      return out;
    }, py: `def sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    L, R = sort(a[:mid]), sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(L) or j < len(R):
        if j >= len(R) or (i < len(L) and L[i] <= R[j]):
            out.append(L[i]); i += 1
        else:
            out.append(R[j]); j += 1
    return out` } });

  def('fib', { title: tr('斐波那契：递归 vs DP', 'Fibonacci: recursion vs. DP'), math: tr('不同的子问题只有 n + 1 个', 'There are only n + 1 different subproblems'), ns: [15, 20, 25, 30], make: n => [n],
    slow: { name: tr('直接递归', 'Plain recursion'), big: '2^n', js: function fib(n, c) {
      c.n++;
      if (n < 2) return n;
      return fib(n - 1, c) + fib(n - 2, c);
    }, py: `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)` },
    fast: { name: tr('记住前两项', 'Remember the last two terms'), big: 'n', js: function fib(n, c) {
      let a = 0, b = 1;
      for (let i = 0; i < n; i++) { c.n++; [a, b] = [b, a + b]; }
      return a;
    }, py: `def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a` }, note: tr('更精确的上界是约 1.618ⁿ。n 每加 5，慢的版本大约多 11 倍。', 'A tighter upper bound is about 1.618ⁿ. Each time n goes up by 5, the slow version does about 11 times more work.') });

  def('dynarray', { title: tr('数组扩容：+10 vs ×2', 'Growing an array: +10 vs. ×2'), math: tr('等差求和 vs 等比求和', 'Arithmetic sum vs. geometric sum'), ns: [1000, 2000, 4000, 8000], make: n => [n],
    slow: { name: tr('每次多 10 格', 'Add 10 slots each time'), big: 'n^2', js: function build(n, c) {
      let buf = new Array(10), size = 0;
      for (let x = 0; x < n; x++) {
        if (size === buf.length) {
          const bigger = new Array(buf.length + 10);
          for (let i = 0; i < size; i++) { c.n++; bigger[i] = buf[i]; }   // 搬家
          buf = bigger;
        }
        c.n++;
        buf[size++] = x;
      }
      return size;
    }, py: `def build(n):
    buf, size = [None] * 10, 0
    for x in range(n):
        if size == len(buf):
            bigger = [None] * (len(buf) + 10)
            for i in range(size):
                bigger[i] = buf[i]
            buf = bigger
        buf[size] = x
        size += 1
    return size` },
    fast: { name: tr('每次翻倍', 'Double each time'), big: 'n', js: function build(n, c) {
      let buf = new Array(10), size = 0;
      for (let x = 0; x < n; x++) {
        if (size === buf.length) {
          const bigger = new Array(buf.length * 2);   // 只改了这里
          for (let i = 0; i < size; i++) { c.n++; bigger[i] = buf[i]; }
          buf = bigger;
        }
        c.n++;
        buf[size++] = x;
      }
      return size;
    }, py: `def build(n):
    buf, size = [None] * 10, 0
    for x in range(n):
        if size == len(buf):
            bigger = [None] * (len(buf) * 2)
            for i in range(size):
                bigger[i] = buf[i]
            buf = bigger
        buf[size] = x
        size += 1
    return size` } });

  def('cosine', { title: tr('找最相似的向量', 'Find the most similar vectors'), math: tr('长度只算一次', 'Compute each length only once'), ns: [50, 100, 200, 400], nLabel: tr('向量数 n', 'number of vectors n'), make: n => [Array.from({ length: n }, () => arr(16, 1, 9))],
    slow: { name: tr('每一对都重算长度', 'Recompute the lengths for every pair'), big: '3 \\cdot n^2 d', js: function best(vs, c) {
      const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { c.n++; s += a[i] * b[i]; } return s; };
      let top = -2;
      for (let i = 0; i < vs.length; i++)
        for (let j = i + 1; j < vs.length; j++) {
          const len = Math.sqrt(dot(vs[i], vs[i])) * Math.sqrt(dot(vs[j], vs[j]));
          top = Math.max(top, dot(vs[i], vs[j]) / len);
        }
      return +top.toFixed(9);
    }, py: `from math import sqrt

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def best(vs):
    top = -2
    for i in range(len(vs)):
        for j in range(i + 1, len(vs)):
            length = sqrt(dot(vs[i], vs[i])) * sqrt(dot(vs[j], vs[j]))
            top = max(top, dot(vs[i], vs[j]) / length)
    return round(top, 9)` },
    fast: { name: tr('先归一化，再点积', 'Normalize first, then take dot products'), big: 'n^2 d', js: function best(vs, c) {
      const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { c.n++; s += a[i] * b[i]; } return s; };
      const unit = vs.map(v => { const len = Math.sqrt(dot(v, v)); return v.map(x => x / len); });
      let top = -2;
      for (let i = 0; i < unit.length; i++)
        for (let j = i + 1; j < unit.length; j++) top = Math.max(top, dot(unit[i], unit[j]));
      return +top.toFixed(9);
    }, py: `from math import sqrt

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def best(vs):
    unit = []
    for v in vs:
        length = sqrt(dot(v, v))
        unit.append([x / length for x in v])
    top = -2
    for i in range(len(unit)):
        for j in range(i + 1, len(unit)):
            top = max(top, dot(unit[i], unit[j]))
    return round(top, 9)` }, note: tr('等级没变，常数降到约三分之一。这是「抠常数」型的优化。', 'The class stays the same, but the constant drops to about a third. This is a "trim the constant" kind of optimization.') });

  const mat = n => Array.from({ length: n }, () => arr(n, 0, 9));
  def('matorder', { title: tr('移动括号：(AB)v vs A(Bv)', 'Move the parentheses: (AB)v vs. A(Bv)'), math: tr('矩阵乘法的结合律', 'Matrix multiplication is associative'), ns: [25, 50, 100, 200], make: n => [mat(n), mat(n), arr(n, 0, 9)],
    slow: { name: '(AB)v', big: 'n^3', js: function apply(A, B, v, c) {
      const n = v.length;
      const AB = A.map(row => {
        const out = new Array(n).fill(0);
        for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) { c.n++; out[j] += row[k] * B[k][j]; }
        return out;
      });
      return AB.map(row => { let s = 0; for (let j = 0; j < n; j++) { c.n++; s += row[j] * v[j]; } return s; });
    }, py: `def apply(A, B, v):
    n = len(v)
    AB = [[sum(A[i][k] * B[k][j] for k in range(n)) for j in range(n)] for i in range(n)]
    return [sum(row[j] * v[j] for j in range(n)) for row in AB]` },
    fast: { name: 'A(Bv)', big: 'n^2', js: function apply(A, B, v, c) {
      const times = (M, x) => M.map(row => { let s = 0; for (let j = 0; j < x.length; j++) { c.n++; s += row[j] * x[j]; } return s; });
      return times(A, times(B, v));       // 从来没有做过矩阵乘矩阵
    }, py: `def apply(A, B, v):
    def times(M, x):
        return [sum(row[j] * x[j] for j in range(len(x))) for row in M]
    return times(A, times(B, v))` } });

  def('peak', { title: tr('找山顶', 'Find the peak'), math: tr('离散导数的正负决定方向', 'The sign of the discrete derivative tells you which way to go'), ns: [1000, 10000, 100000, 1000000], make: n => { const p = Math.floor(n * .7); return [Array.from({ length: n }, (_, i) => i <= p ? i : 2 * p - i)]; },
    slow: { name: tr('全部看一遍', 'Look at everything'), big: 'n', js: function peak(a, c) {
      let best = 0;
      for (let i = 1; i < a.length; i++) { c.n++; if (a[i] > a[best]) best = i; }
      return best;
    }, py: `def peak(a):
    best = 0
    for i in range(1, len(a)):
        if a[i] > a[best]:
            best = i
    return best` },
    fast: { name: tr('看斜率二分', 'Binary search on the slope'), big: '\\log n', js: function peak(a, c) {
      let lo = 0, hi = a.length - 1;      // 不变量：山顶在 [lo, hi]
      while (lo < hi) {
        c.n++;
        const mid = (lo + hi) >> 1;
        if (a[mid + 1] - a[mid] > 0) lo = mid + 1;   // 上坡，山顶在右边
        else hi = mid;                               // 下坡，山顶在这里或左边
      }
      return lo;
    }, py: `def peak(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid + 1] - a[mid] > 0:
            lo = mid + 1
        else:
            hi = mid
    return lo` } });

  def('sqrt', { title: tr('求平方根：二分 vs 牛顿法', "Square roots: bisection vs. Newton's method"), math: tr('利用切线，正确位数每步翻倍', 'Follow the tangent and the correct digits double at each step'), ns: [2, 1000, 1000000, 1000000000], nLabel: 'S', make: n => [n],
    slow: { name: tr('二分', 'Bisection'), big: '\\log(S/\\varepsilon)'.replace('\\varepsilon', '\\epsilon'), js: function sqrt(S, c) {
      let lo = 0, hi = Math.max(1, S);
      while (hi - lo > 1e-9 * Math.max(1, lo)) {
        c.n++;
        const mid = (lo + hi) / 2;
        if (mid * mid < S) lo = mid; else hi = mid;
      }
      return +((lo + hi) / 2).toFixed(4);
    }, py: `def my_sqrt(S):
    lo, hi = 0, max(1, S)
    while hi - lo > 1e-9 * max(1, lo):
        mid = (lo + hi) / 2
        if mid * mid < S:
            lo = mid
        else:
            hi = mid
    return round((lo + hi) / 2, 4)` },
    fast: { name: tr('牛顿法', "Newton's method"), big: '\\log S', js: function sqrt(S, c) {
      let x = Math.max(1, S);
      while (Math.abs(x * x - S) > 1e-9 * S) {
        c.n++;
        x = (x + S / x) / 2;              // 沿切线滑到 x 轴
      }
      return +x.toFixed(4);
    }, py: `def my_sqrt(S):
    x = max(1, S)
    while abs(x * x - S) > 1e-9 * S:
        x = (x + S / x) / 2
    return round(x, 4)` }, note: tr('牛顿法前半段在「从很远的地方赶过来」（每步约砍半），靠近后才进入位数翻倍的冲刺。起点选得好（硬件会用查表）几步就够。', "In the first half, Newton's method is still traveling from far away (each step roughly halves the distance). The digit-doubling sprint only starts once it gets close. With a good starting point (hardware uses a lookup table), a few steps are enough."), noScale: true });

  def('prefix', { title: tr('很多次区间求和', 'Lots of range sums'), math: tr('微积分基本定理：F(b) − F(a)', 'The fundamental theorem of calculus: F(b) − F(a)'), ns: [500, 1000, 2000, 4000], make: n => [arr(n, -9, 9), Array.from({ length: n }, () => { const l = ri(0, n - 1); return [l, ri(l, n)]; })],
    slow: { name: tr('每次重新加', 'Add it up every time'), big: 'q \\cdot n', js: function rangeSums(a, queries, c) {
      return queries.map(([l, r]) => {
        let s = 0;
        for (let i = l; i < r; i++) { c.n++; s += a[i]; }
        return s;
      });
    }, py: `def range_sums(a, queries):
    return [sum(a[l:r]) for l, r in queries]` },
    fast: { name: tr('前缀和', 'Prefix sums'), big: 'n + q', js: function rangeSums(a, queries, c) {
      const P = [0];
      for (const x of a) { c.n++; P.push(P[P.length - 1] + x); }
      return queries.map(([l, r]) => { c.n++; return P[r] - P[l]; });
    }, py: `def range_sums(a, queries):
    P = [0]
    for x in a:
        P.append(P[-1] + x)
    return [P[r] - P[l] for l, r in queries]` } });

  def('koko', { title: tr('吃香蕉：对答案二分', 'Eating bananas: binary search on the answer'), math: tr('单调性 + 对数', 'Monotonicity + logarithms'), ns: [1000, 4000, 16000, 64000], nLabel: tr('最大堆 M', 'biggest pile M'), make: n => [[n, ...arr(19, Math.floor(n / 2), n)], 60],
    slow: { name: tr('从 1 开始试', 'Try speeds from 1 up'), big: 'n \\cdot M', js: function minSpeed(piles, H, c) {
      const hours = k => { let h = 0; for (const p of piles) { c.n++; h += Math.ceil(p / k); } return h; };
      let k = 1;
      while (hours(k) > H) k++;
      return k;
    }, py: `def min_speed(piles, H):
    k = 1
    while sum((p + k - 1) // k for p in piles) > H:
        k += 1
    return k` },
    fast: { name: tr('对速度二分', 'Binary search on the speed'), big: 'n \\log M', js: function minSpeed(piles, H, c) {
      const hours = k => { let h = 0; for (const p of piles) { c.n++; h += Math.ceil(p / k); } return h; };
      let lo = 1, hi = Math.max(...piles);          // 不变量：答案在 [lo, hi]
      while (lo < hi) {
        const k = (lo + hi) >> 1;
        if (hours(k) <= H) hi = k; else lo = k + 1;
      }
      return lo;
    }, py: `def min_speed(piles, H):
    lo, hi = 1, max(piles)
    while lo < hi:
        k = (lo + hi) // 2
        if sum((p + k - 1) // k for p in piles) <= H:
            hi = k
        else:
            lo = k + 1
    return lo` } });

  def('divpairs', { title: tr('案例一：能被 k 整除的配对', 'Case 1: pairs divisible by k'), math: tr('同余类 + 计数', 'Same remainder, same group + counting'), ns: [500, 1000, 2000, 4000], make: n => [arr(n, 1, 1e6), 60],
    slow: { name: tr('检查每一对', 'Check every pair'), big: 'n^2', js: function count(a, k, c) {
      let r = 0;
      for (let i = 0; i < a.length; i++)
        for (let j = i + 1; j < a.length; j++) { c.n++; if ((a[i] + a[j]) % k === 0) r++; }
      return r;
    }, py: `def count(a, k):
    r = 0
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if (a[i] + a[j]) % k == 0:
                r += 1
    return r` },
    fast: { name: tr('按余数计数', 'Count by remainder'), big: 'n + k', js: function count(a, k, c) {
      const cnt = new Array(k).fill(0);
      let r = 0;
      for (const x of a) {
        c.n++;
        const m = x % k;
        r += cnt[(k - m) % k];            // 之前有几个搭档
        cnt[m]++;
      }
      return r;
    }, py: `def count(a, k):
    cnt = [0] * k
    r = 0
    for x in a:
        m = x % k
        r += cnt[(k - m) % k]
        cnt[m] += 1
    return r` } });

  def('longest', { title: tr('案例二：最长不重复子串', 'Case 2: longest substring without repeats'), math: tr('左边界只进不退（均摊）', 'The left edge only moves forward (amortized)'), ns: [1000, 2000, 4000, 8000], make: n => [Array.from({ length: n }, (_, i) => String.fromCharCode(0x4e00 + i % Math.floor(n / 4))).join('')],
    slow: { name: tr('每个起点都重新找', 'Start over from every position'), big: 'n^2', js: function longest(s, c) {
      let best = 0;
      for (let i = 0; i < s.length; i++) {
        const seen = new Set();
        for (let j = i; j < s.length && !seen.has(s[j]); j++) {
          c.n++;
          seen.add(s[j]);
          best = Math.max(best, j - i + 1);
        }
      }
      return best;
    }, py: `def longest(s):
    best = 0
    for i in range(len(s)):
        seen = set()
        for j in range(i, len(s)):
            if s[j] in seen:
                break
            seen.add(s[j])
            best = max(best, j - i + 1)
    return best` },
    fast: { name: tr('滑动窗口', 'Sliding window'), big: 'n', js: function longest(s, c) {
      const last = new Map();             // 字符 → 上次出现的位置
      let left = 0, best = 0;             // 不变量：s[left..r] 没有重复
      for (let r = 0; r < s.length; r++) {
        c.n++;
        if (last.has(s[r])) left = Math.max(left, last.get(s[r]) + 1);   // 只进不退
        last.set(s[r], r);
        best = Math.max(best, r - left + 1);
      }
      return best;
    }, py: `def longest(s):
    last = {}
    left = best = 0
    for r, ch in enumerate(s):
        if ch in last:
            left = max(left, last[ch] + 1)
        last[ch] = r
        best = max(best, r - left + 1)
    return best` }, note: tr('测试字符串特意用了很多不同字符。如果只有 26 个字母，慢版本每次最多走 27 步，其实也不慢。', 'The test string uses lots of different characters on purpose. With only 26 letters, the slow version never goes more than 27 steps at a time, so it would not be that slow.') });

  def('knapsack', { title: tr('案例三：0/1 背包', 'Case 3: the 0/1 knapsack'), math: tr('合并剩余容量相同的情况', 'Merge the cases with the same capacity left'), ns: [12, 15, 18, 21], nLabel: tr('物品数 n', 'number of items n'), make: n => [Array.from({ length: n }, () => [ri(3, 20), ri(1, 50)]), 100],
    slow: { name: tr('枚举每种选法', 'Try every selection'), big: '2^n', js: function knap(items, W, c) {
      const go = (i, w) => {
        c.n++;
        if (i === items.length) return 0;
        const [wt, val] = items[i];
        const skip = go(i + 1, w);
        return wt <= w ? Math.max(skip, go(i + 1, w - wt) + val) : skip;
      };
      return go(0, W);
    }, py: `def knap(items, W):
    def go(i, w):
        if i == len(items):
            return 0
        wt, val = items[i]
        skip = go(i + 1, w)
        return max(skip, go(i + 1, w - wt) + val) if wt <= w else skip
    return go(0, W)` },
    fast: { name: tr('一维 DP', '1D DP'), big: 'nW', js: function knap(items, W, c) {
      const best = new Array(W + 1).fill(0);       // best[w]：容量 w 的最大价值
      for (const [wt, val] of items)
        for (let w = W; w >= wt; w--) {            // 从大到小，每件只用一次
          c.n++;
          best[w] = Math.max(best[w], best[w - wt] + val);
        }
      return best[W];
    }, py: `def knap(items, W):
    best = [0] * (W + 1)
    for wt, val in items:
        for w in range(W, wt - 1, -1):
            best[w] = max(best[w], best[w - wt] + val)
    return best[W]` } });

  root.LABS = L;
  /* 网站会直接显示 js 函数的原文，所以里面的中文注释在显示时才换成英文 */
  const NOTES = {
    '每圈都一样！': 'same every round!',
    '指数是奇数，先乘一次': 'odd exponent: multiply once first',
    '底数平方': 'square the base',
    '指数砍半': 'halve the exponent',
    '不变量：答案若存在，一定在 [lo, hi]': 'invariant: if the answer exists, it is in [lo, hi]',
    '昂贵': 'expensive',
    '99% 在这里就短路': '99% of the time it stops here',
    '数值 → 索引': 'value → index',
    '解方程得到搭档': 'solve the equation for the partner',
    '接上去，或重新开始': 'extend it, or start over',
    '贴着边只剩一条': 'along the edge there is only one way',
    'C(2n-2, n-1)，边乘边除': 'C(2n-2, n-1), dividing as we multiply',
    '只改了这一行': 'only this line changed',
    '划掉 p 的倍数': 'cross out the multiples of p',
    '搬家': 'move everything',
    '只改了这里': 'only this changed',
    '从来没有做过矩阵乘矩阵': 'never multiplies a matrix by a matrix',
    '不变量：山顶在 [lo, hi]': 'invariant: there is a peak in [lo, hi]',
    '上坡，山顶在右边': 'uphill: the peak is to the right',
    '下坡，山顶在这里或左边': 'downhill: the peak is here or to the left',
    '沿切线滑到 x 轴': 'slide down the tangent to the x-axis',
    '不变量：答案在 [lo, hi]': 'invariant: the answer is in [lo, hi]',
    '之前有几个搭档': 'how many partners came before',
    '字符 → 上次出现的位置': 'character → where it last appeared',
    '不变量：s[left..r] 没有重复': 'invariant: s[left..r] has no repeats',
    '只进不退': 'only moves forward',
    'best[w]：容量 w 的最大价值': 'best[w]: the most value that fits in capacity w',
    '从大到小，每件只用一次': 'from big to small, so each item is used once',
  };
  root.labSource = fn => EN ? fn.toString().replace(/\/\/ (.*)/g, (m, c) => NOTES[c] ? '// ' + NOTES[c] : m) : fn.toString();
})(typeof window !== 'undefined' ? window : globalThis);
