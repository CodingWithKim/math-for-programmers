忘了就来看一眼。每条后面都写着它在优化里的用途。

## 指数与对数

$$ a^m a^n = a^{m+n} \quad\quad \frac{a^m}{a^n} = a^{m-n} \quad\quad (a^m)^n = a^{mn} $$
$$ \log(ab) = \log a + \log b \quad\quad \log a^k = k \log a \quad\quad \log_a n = \frac{\log_2 n}{\log_2 a} $$

速算：$2^{10} \approx 10^3$，所以 $\log_2 10^6 \approx 20$，$\log_2 10^9 \approx 30$。用途：二分、快速幂、树高。

## 求和

$$ \sum_{i=1}^{n} i = \frac{n(n+1)}{2} \quad\quad \sum_{i=0}^{k} r^i = \frac{r^{k+1} - 1}{r - 1} \quad\quad \sum_{i=1}^{n} \frac{1}{i} \approx \ln n $$

用途：三角形双重循环是 $n^2$ 级；翻倍数列的和约等于末项的 2 倍；倍数跳跃循环是 $n \log n$。

## 方程

$$ x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a} \quad\quad x_{\text{顶点}} = -\frac{b}{2a} $$

用途：算两个算法的分界点；找因数只需到 $\sqrt{n}$。

## 逻辑与集合

$$ \neg(p \land q) = \neg p \lor \neg q \quad\quad p \to q = \neg p \lor q \quad\quad |A \cup B| = |A| + |B| - |A \cap B| $$

用途：化简 if；便宜又容易为假的条件放前面；内层在「找东西」就换哈希。

## 计数与概率

$$ P(n,k) = \frac{n!}{(n-k)!} \quad\quad \binom{n}{k} = \frac{n!}{k!(n-k)!} \quad\quad P(\text{至少一次}) = 1 - (1-p)^n $$

$E[X + Y] = E[X] + E[Y]$ 永远成立；成功率 $p$ 平均要试 $\frac{1}{p}$ 次。用途：估算暴力规模；哈希碰撞约在 $1.2\sqrt{m}$ 个 key 时有一半机会发生。

## 取模与位运算

$$ (ab) \bmod m = ((a \bmod m)(b \bmod m)) \bmod m \quad\quad \gcd(a, b) = \gcd(b, a \bmod b) $$

| 技巧 | 作用 |
|---|---|
| `x & 1` | 是不是奇数 |
| `x & (x - 1)` | 去掉最低位的 1 |
| `x ^ x == 0` | 成对抵消 |
| `1 << k` | 只有第 k 位是 1 |

## 复杂度

| 递推 | 结果 | 例子 |
|---|---|---|
| $T(n/2) + 1$ | $\log n$ | 二分查找 |
| $T(n/2) + n$ | $n$ | Quickselect（期望） |
| $2T(n/2) + n$ | $n \log n$ | 归并排序 |
| $T(n-1) + n$ | $n^2$ | 插入排序 |
| $2T(n-1) + 1$ | $2^n$ | 枚举子集 |

主定理：$aT(n/b) + n^d$，比较 $a$ 与 $b^d$。小于得 $n^d$，等于得 $n^d \log n$，大于得 $n^{\log_b a}$。

## 向量与矩阵

$$ \vec{a} \cdot \vec{b} = \sum_i a_i b_i = |\vec{a}||\vec{b}| \cos\theta \quad\quad C_{ij} = \sum_k A_{ik} B_{kj} $$

$(m \times n)(n \times p)$ 要 $mnp$ 次乘法。用途：先归一化再比相似度；移动括号选最便宜的顺序。

## 微积分

$$ (x^n)' = nx^{n-1} \quad\quad (f(g(x)))' = f'(g(x)) \cdot g'(x) \quad\quad \int_a^b f(x)\,dx = F(b) - F(a) $$
$$ x \leftarrow x - \eta f'(x) \quad\quad x \leftarrow x - \frac{f(x)}{f'(x)} $$

用途：梯度下降与牛顿法；前缀和就是离散的积分，差分就是离散的导数。
