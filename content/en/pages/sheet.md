Forgot a formula? Take a quick look here. Each one comes with what it's good for when you optimize.

## Exponents and logarithms

$$ a^m a^n = a^{m+n} \quad\quad \frac{a^m}{a^n} = a^{m-n} \quad\quad (a^m)^n = a^{mn} $$
$$ \log(ab) = \log a + \log b \quad\quad \log a^k = k \log a \quad\quad \log_a n = \frac{\log_2 n}{\log_2 a} $$

Quick estimates: $2^{10} \approx 10^3$, so $\log_2 10^6 \approx 20$ and $\log_2 10^9 \approx 30$. Good for: binary search, fast exponentiation, tree heights.

## Sums

$$ \sum_{i=1}^{n} i = \frac{n(n+1)}{2} \quad\quad \sum_{i=0}^{k} r^i = \frac{r^{k+1} - 1}{r - 1} \quad\quad \sum_{i=1}^{n} \frac{1}{i} \approx \ln n $$

Good for: a triangle-shaped double loop is $n^2$. A doubling sequence adds up to about 2x its last term. A loop that jumps through multiples is $n \log n$.

## Equations

$$ x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a} \quad\quad x_{\text{vertex}} = -\frac{b}{2a} $$

Good for: finding where one algorithm overtakes another. To look for factors, you only need to go up to $\sqrt{n}$.

## Logic and sets

$$ \neg(p \land q) = \neg p \lor \neg q \quad\quad p \to q = \neg p \lor q \quad\quad |A \cup B| = |A| + |B| - |A \cap B| $$

Good for: simplifying an if. Put cheap checks that often fail first. If the inner loop is looking for something, use a hash table.

## Counting and probability

$$ P(n,k) = \frac{n!}{(n-k)!} \quad\quad \binom{n}{k} = \frac{n!}{k!(n-k)!} \quad\quad P(\text{at least once}) = 1 - (1-p)^n $$

$E[X + Y] = E[X] + E[Y]$ always holds. With success rate $p$, you need $\frac{1}{p}$ tries on average. Good for: estimating brute force. Hash collisions have about a 50% chance once you reach $1.2\sqrt{m}$ keys.

## Mod and bitwise operations

$$ (ab) \bmod m = ((a \bmod m)(b \bmod m)) \bmod m \quad\quad \gcd(a, b) = \gcd(b, a \bmod b) $$

| Trick | What it does |
|---|---|
| `x & 1` | is it odd? |
| `x & (x - 1)` | removes the lowest 1 |
| `x ^ x == 0` | pairs cancel out |
| `1 << k` | only bit k is 1 |

## Complexity

| Recurrence | Result | Example |
|---|---|---|
| $T(n/2) + 1$ | $\log n$ | binary search |
| $T(n/2) + n$ | $n$ | quickselect (expected) |
| $2T(n/2) + n$ | $n \log n$ | merge sort |
| $T(n-1) + n$ | $n^2$ | insertion sort |
| $2T(n-1) + 1$ | $2^n$ | trying every subset |

Master theorem: for $aT(n/b) + n^d$, compare $a$ with $b^d$. Smaller gives $n^d$, equal gives $n^d \log n$, and larger gives $n^{\log_b a}$.

## Vectors and matrices

$$ \vec{a} \cdot \vec{b} = \sum_i a_i b_i = |\vec{a}||\vec{b}| \cos\theta \quad\quad C_{ij} = \sum_k A_{ik} B_{kj} $$

$(m \times n)(n \times p)$ takes $mnp$ multiplications. Good for: normalize before you compare similarity. Move the parentheses to get the cheapest order.

## Calculus

$$ (x^n)' = nx^{n-1} \quad\quad (f(g(x)))' = f'(g(x)) \cdot g'(x) \quad\quad \int_a^b f(x)\,dx = F(b) - F(a) $$
$$ x \leftarrow x - \eta f'(x) \quad\quad x \leftarrow x - \frac{f(x)}{f'(x)} $$

Good for: gradient descent and Newton's method. A prefix sum is a discrete integral, and a difference is a discrete derivative.
