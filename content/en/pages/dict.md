Stuck on a symbol? Look it up here. Learn to **say** it first. It's hard to remember something you can't pronounce.

## The basics

| Symbol | Say it | What it means | Code | Ch. |
|---|---|---|---|---|
| $\sum$ | sigma, or "the sum of" | add things up in a loop | `total += x` | [1](#/c/symbols) |
| $\prod$ | capital pi, or "the product of" | multiply things in a loop | `r *= x` | [1](#/c/symbols) |
| $n!$ | n factorial | multiply 1 through n | `math.factorial(n)` | [1](#/c/symbols) |
| $\lfloor x \rfloor$ | floor of x | round down | `math.floor(x)` | [1](#/c/symbols) |
| $\lceil x \rceil$ | ceiling of x | round up | `math.ceil(x)` | [1](#/c/symbols) |
| $\|x\|$ | absolute value of x | drop the minus sign | `abs(x)` | [1](#/c/symbols) |
| $a_i$ | a sub i | item number i | `a[i]` | [1](#/c/symbols) |
| $a^n$ | a to the n | multiply n copies of a | `a ** n` | [3](#/c/exponents) |
| $\log_2 n$ | log base 2 of n | how many halvings to reach 1 | `math.log2(n)` | [4](#/c/logs) |
| $\ln n$ | natural log of n | log base e | `math.log(n)` | [4](#/c/logs) |
| $\sqrt{x}$ | square root of x | what squares to x | `math.sqrt(x)` | [3](#/c/exponents) |
| $\approx$ | is approximately | close enough | `math.isclose(a, b)` | [1](#/c/symbols) |

## Logic and sets

| Symbol | Say it | What it means | Code | Ch. |
|---|---|---|---|---|
| $\land$ | and | both are true | `and` | [8](#/c/logic) |
| $\lor$ | or | at least one is true | `or` | [8](#/c/logic) |
| $\neg$ | not | the opposite | `not` | [8](#/c/logic) |
| $p \to q$ | p implies q | if p, then q | `not p or q` | [8](#/c/logic) |
| $\iff$ | if and only if | both true or both false | `p == q` | [8](#/c/logic) |
| $\oplus$ | xor | true when they differ | `a ^ b` | [10](#/c/bits) |
| $\forall$ | for all | true for every one | `all(...)` | [8](#/c/logic) |
| $\exists$ | there exists | true for at least one | `any(...)` | [8](#/c/logic) |
| $\in$ | is in | is a member of the set | `x in s` | [9](#/c/sets) |
| $\cup$ | union | everything in either one | `a \| b` | [9](#/c/sets) |
| $\cap$ | intersection | what they share | `a & b` | [9](#/c/sets) |
| $\subseteq$ | is a subset of | fits entirely inside | `a <= b` | [9](#/c/sets) |
| $\emptyset$ | the empty set | nothing in it | `set()` | [9](#/c/sets) |

## Counting, number theory and algorithms

| Symbol | Say it | What it means | Code | Ch. |
|---|---|---|---|---|
| $\binom{n}{k}$ | n choose k | pick k, order doesn't matter | `math.comb(n, k)` | [12](#/c/counting) |
| $P(A \mid B)$ | probability of A given B | conditional probability | filter first, then count | [13](#/c/probability) |
| $E[X]$ | expected value of X | long-run average | `sum(x*p)` | [13](#/c/probability) |
| $a \bmod m$ | a mod m | remainder after dividing by m | `a % m` | [14](#/c/modular) |
| $a \equiv b \pmod m$ | a is congruent to b mod m | same remainder | `a % m == b % m` | [14](#/c/modular) |
| $a \mid b$ | a divides b | nothing left over | `b % a == 0` | [14](#/c/modular) |
| $O(f)$ | big O of f | upper bound on growth | at most this slow | [16](#/c/bigo) |
| $\Omega(f)$ | big omega of f | lower bound on growth | at least this slow | [16](#/c/bigo) |
| $\Theta(f)$ | big theta of f | bounded on both sides | exactly this slow | [16](#/c/bigo) |

## Linear algebra and calculus

| Symbol | Say it | What it means | Code | Ch. |
|---|---|---|---|---|
| $\vec{v}$ | vector v | an array, or an arrow | `np.array([3, 4])` | [19](#/c/vectors) |
| $\vec{a} \cdot \vec{b}$ | a dot b | multiply matching positions, then add | `a @ b` | [19](#/c/vectors) |
| $f'(x)$ | f prime of x | derivative, the slope right now | `(f(x+h)-f(x-h))/(2*h)` | [21](#/c/derivatives) |
| $\frac{dy}{dx}$ | dy dx | also the derivative | same as above | [21](#/c/derivatives) |
| $\lim_{h \to 0}$ | the limit as h goes to 0 | what it's heading toward | make h tiny | [21](#/c/derivatives) |
| $\nabla f$ | gradient of f, or "del f" | a vector of all the partial derivatives | `loss.backward()` | [22](#/c/gradient) |
| $\partial$ | partial | change one variable only | treat the rest as constants | [22](#/c/gradient) |
| $\int$ | the integral of | the continuous version of a sum | `total += f(x)*dx` | [23](#/c/integrals) |

## Common Greek letters

$\alpha$ alpha, $\beta$ beta, $\gamma$ gamma, $\delta$ delta (often a very small amount), $\Delta$ capital delta (a change in something), $\epsilon$ epsilon (an error), $\eta$ eta (the learning rate), $\theta$ theta (an angle, or a model's parameters), $\lambda$ lambda, $\mu$ mu (the mean), $\sigma$ sigma (the standard deviation), $\pi$ pi, $\phi$ phi.
