读公式时卡住了，就来这里查。先会**念**出来，才记得住。

## 基础符号

| 符号 | 怎么念 | 意思 | 代码 | 章 |
|---|---|---|---|---|
| $\sum$ | sigma，求和 | 循环累加 | `total += x` | [1](#/c/symbols) |
| $\prod$ | 大写 pi，连乘 | 循环累乘 | `r *= x` | [1](#/c/symbols) |
| $n!$ | n 的阶乘 | 1 乘到 n | `math.factorial(n)` | [1](#/c/symbols) |
| $\lfloor x \rfloor$ | x 向下取整 | 不大于 x 的最大整数 | `math.floor(x)` | [1](#/c/symbols) |
| $\lceil x \rceil$ | x 向上取整 | 不小于 x 的最小整数 | `math.ceil(x)` | [1](#/c/symbols) |
| $\|x\|$ | x 的绝对值 | 去掉负号 | `abs(x)` | [1](#/c/symbols) |
| $a_i$ | a 下标 i | 第 i 个元素 | `a[i]` | [1](#/c/symbols) |
| $a^n$ | a 的 n 次方 | n 个 a 相乘 | `a ** n` | [3](#/c/exponents) |
| $\log_2 n$ | 以 2 为底 n 的对数 | 砍半几次到 1 | `math.log2(n)` | [4](#/c/logs) |
| $\ln n$ | 自然对数 | 以 e 为底 | `math.log(n)` | [4](#/c/logs) |
| $\sqrt{x}$ | 根号 x | 谁的平方是 x | `math.sqrt(x)` | [3](#/c/exponents) |
| $\approx$ | 约等于 | 差不多 | `math.isclose(a, b)` | [1](#/c/symbols) |

## 逻辑与集合

| 符号 | 怎么念 | 意思 | 代码 | 章 |
|---|---|---|---|---|
| $\land$ | 且，and | 两个都真 | `and` | [8](#/c/logic) |
| $\lor$ | 或，or | 至少一个真 | `or` | [8](#/c/logic) |
| $\neg$ | 非，not | 取反 | `not` | [8](#/c/logic) |
| $p \to q$ | p 蕴含 q | 如果 p 那么 q | `not p or q` | [8](#/c/logic) |
| $\iff$ | 当且仅当 | 两边同真同假 | `p == q` | [8](#/c/logic) |
| $\oplus$ | 异或，xor | 不同才为真 | `a ^ b` | [10](#/c/bits) |
| $\forall$ | 对所有 | 每一个都成立 | `all(...)` | [8](#/c/logic) |
| $\exists$ | 存在 | 至少一个成立 | `any(...)` | [8](#/c/logic) |
| $\in$ | 属于 | 在集合里 | `x in s` | [9](#/c/sets) |
| $\cup$ | 并 | 合起来 | `a \| b` | [9](#/c/sets) |
| $\cap$ | 交 | 共同的部分 | `a & b` | [9](#/c/sets) |
| $\subseteq$ | 包含于 | 是子集 | `a <= b` | [9](#/c/sets) |
| $\emptyset$ | 空集 | 什么都没有 | `set()` | [9](#/c/sets) |

## 计数、数论与算法

| 符号 | 怎么念 | 意思 | 代码 | 章 |
|---|---|---|---|---|
| $\binom{n}{k}$ | n 选 k | 不看顺序选 k 个 | `math.comb(n, k)` | [12](#/c/counting) |
| $P(A \mid B)$ | 已知 B，A 的概率 | 条件概率 | 先过滤再数 | [13](#/c/probability) |
| $E[X]$ | X 的期望 | 长期平均 | `sum(x*p)` | [13](#/c/probability) |
| $a \bmod m$ | a 模 m | 除以 m 的余数 | `a % m` | [14](#/c/modular) |
| $a \equiv b \pmod m$ | a 和 b 模 m 同余 | 余数一样 | `a % m == b % m` | [14](#/c/modular) |
| $a \mid b$ | a 整除 b | 除得尽 | `b % a == 0` | [14](#/c/modular) |
| $O(f)$ | 大 O | 增长的上界 | 最多这么慢 | [16](#/c/bigo) |
| $\Omega(f)$ | 大 omega | 增长的下界 | 至少这么慢 | [16](#/c/bigo) |
| $\Theta(f)$ | 大 theta | 上下都夹住 | 就是这么慢 | [16](#/c/bigo) |

## 线性代数与微积分

| 符号 | 怎么念 | 意思 | 代码 | 章 |
|---|---|---|---|---|
| $\vec{v}$ | 向量 v | 一个数组，一支箭头 | `np.array([3, 4])` | [19](#/c/vectors) |
| $\vec{a} \cdot \vec{b}$ | a 点 b | 对应相乘再相加 | `a @ b` | [19](#/c/vectors) |
| $f'(x)$ | f prime x | 导数，此刻的斜率 | `(f(x+h)-f(x-h))/(2*h)` | [21](#/c/derivatives) |
| $\frac{dy}{dx}$ | d y d x | 也是导数 | 同上 | [21](#/c/derivatives) |
| $\lim_{h \to 0}$ | h 趋近 0 的极限 | 看它往哪靠近 | 把 h 取很小 | [21](#/c/derivatives) |
| $\nabla f$ | nabla f，梯度 | 所有偏导数组成的向量 | `loss.backward()` | [22](#/c/gradient) |
| $\partial$ | partial | 只动一个变量 | 其他当常数 | [22](#/c/gradient) |
| $\int$ | 积分 | 连续版的求和 | `total += f(x)*dx` | [23](#/c/integrals) |

## 常见希腊字母

$\alpha$ alpha，$\beta$ beta，$\gamma$ gamma，$\delta$ delta（常表示很小的量），$\Delta$ 大写 delta（变化量），$\epsilon$ epsilon（误差），$\eta$ eta（学习率），$\theta$ theta（角度或模型参数），$\lambda$ lambda，$\mu$ mu（平均值），$\sigma$ sigma（标准差），$\pi$ pi，$\phi$ phi。
