# Course outline (generated)

When a student is stuck, use the "Needs" column to decide which chapter to step back to.

## Groundwork

| Ch. | Topic | What you can do afterwards | Needs | What it helps you speed up |
|---|---|---|---|---|
| [1](lessons/01.md) | Math Notation Is Just Code | read Σ, ∏ and ∀ without flinching, and turn any formula into a loop | none | move constants out of the loop |
| [2](lessons/02.md) | Fractions, Negatives and Percentages | get fractions and percentages right every time, and say exactly how much faster something got | none | Amdahl's law |
| [3](lessons/03.md) | Exponents: Repeated Multiplication | combine exponents with ease, feel how brutal doubling is, and use fast exponentiation | 1 | fast exponentiation |
| [4](lessons/04.md) | Logarithms: How Many Times Can You Halve It? | think "halving" whenever you hear log n, estimate logs in your head, and use the three rules | 3 | binary search |

## Algebra

| Ch. | Topic | What you can do afterwards | Needs | What it helps you speed up |
|---|---|---|---|---|
| [5](lessons/05.md) | Equations and Inequalities | solve linear and quadratic equations, and use inequalities to find where one algorithm overtakes another | 2 | a loop that only needs to reach √n |
| [6](lessons/06.md) | Functions and Graphs | picture the shape when you see a formula, and guess an algorithm's speed when you see a shape | 5 | the doubling test |
| [7](lessons/07.md) | Sequences and Sum Formulas | turn a loop into a one-line formula, and see where complexity results come from | 1, 5 | replace a loop with a formula |

## Discrete Math

| Ch. | Topic | What you can do afterwards | Needs | What it helps you speed up |
|---|---|---|---|---|
| [8](lessons/08.md) | Logic: The Math Behind if | simplify tangled conditions, stop getting negations wrong, and use short-circuiting to save time | none | short-circuiting and the order of conditions |
| [9](lessons/09.md) | Sets, Mappings and Hashing | think in sets for lookups and duplicates, and turn a double loop into a single one | 8 | trade memory for time |
| [10](lessons/10.md) | Binary and Bitwise Operations | convert between bases, read & \| ^ << >>, and store a whole set in one integer | 3, 4 | let XOR cancel the pairs |
| [11](lessons/11.md) | Proof, Induction and Loop Invariants | know that an algorithm is right, instead of hoping so because a few examples worked | 7, 8 | the maximum subarray (Kadane's algorithm) |
| [12](lessons/12.md) | Counting: Permutations and Combinations | know how many steps brute force will take before you write a line of it | 7 | count the paths instead of walking them |
| [13](lessons/13.md) | Probability and Expected Value | work out the average case, and see why hashing and randomized algorithms can be trusted | 2, 12 | use randomness to beat the worst case |
| [14](lessons/14.md) | Modular Arithmetic and Number Theory | use % with confidence, find greatest common divisors, and list primes with a sieve | 2, 3 | the Sieve of Eratosthenes |
| [15](lessons/15.md) | Graphs and Trees | see real problems as dots and lines, and know BFS, DFS and why tree height matters | 4, 12 | label the connected components first |

## Algorithm Analysis

| Ch. | Topic | What you can do afterwards | Needs | What it helps you speed up |
|---|---|---|---|---|
| [16](lessons/16.md) | Big O: How Fast It Grows | look at some code and state its time and space complexity, with reasons | 4, 6, 7 | change the class first, then trim the constant |
| [17](lessons/17.md) | Recurrences, the Master Theorem and Dynamic Programming | work out what a recursion costs, and spot when it needs a cache | 7, 11, 16 | dynamic programming = recursion + memory |
| [18](lessons/18.md) | Amortized Analysis: Expensive Once in a While Is Fine | explain why append is O(1), and recognize a double loop that's really linear | 7, 16 | the question to ask |

## Linear Algebra

| Ch. | Topic | What you can do afterwards | Needs | What it helps you speed up |
|---|---|---|---|---|
| [19](lessons/19.md) | Vectors and the Dot Product | see data as arrows, and work out lengths, dot products and similarity | 1, 5 | normalize ahead of time |
| [20](lessons/20.md) | Matrices: Handle a Whole Batch at Once | multiply matrices, see them as transformations, and know how the order can make a 100x difference | 3, 19 | associativity is a free speedup |

## Calculus

| Ch. | Topic | What you can do afterwards | Needs | What it helps you speed up |
|---|---|---|---|---|
| [21](lessons/21.md) | Limits and Derivatives: How Fast Is It Changing Right Now? | understand derivatives without memorizing formulas, and use them to find highs and lows | 6 | find the peak |
| [22](lessons/22.md) | Derivative Rules and Gradient Descent | use the four derivative rules, and understand how machine learning "learns" | 21 | Newton's method |
| [23](lessons/23.md) | Integrals: Adding Up Tiny Pieces | see an integral as a Σ, use prefix sums and difference arrays, and estimate awkward sums | 7, 21 | prefix sums and difference arrays |

## Optimization in Practice

| Ch. | Topic | What you can do afterwards | Needs | What it helps you speed up |
|---|---|---|---|---|
| [24](lessons/24.md) | The Optimization Playbook | work through any slow algorithm with the same reliable routine | 16, 17, 18 | everything combined |
| [25](lessons/25.md) | Three Complete Case Studies | follow the whole journey, from slow code through the math to fast code | 9, 14, 17, 18, 24 | everything combined |
