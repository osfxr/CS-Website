# Java 21 Academy

An interactive, ZyBooks-style Java 21 textbook and coding lab platform with a **built-in live Java 21 terminal & automated test runner**.

## Curriculum & Tracks

### 1. Java 21 Mastery (16 Units · 48 Subunits · 16 Unit Capstones)
1. **Variables, Primitive Types & Memory** — stack slots, `var`, overflow, casting, `%`, Strings, Text Blocks (`"""`)
2. **Boolean Logic, Branching & Switch** — short-circuiting, De Morgan's Laws, `.equals()`, `Integer` caching trap, `enum` & Java 21 `switch` expressions
3. **Loops & Iterative Problem Solving** — `while`/`do-while`, sentinels, `for` accumulators, `StringBuilder`, nested loops
4. **Methods, Parameters & Call Stack** — stack frames, pass-by-value semantics, scope, shadowing, varargs (`...`), overloading
5. **Arrays, 2D Matrices & Searching/Sorting** — heap layout, aliasing, two-pointer rotation/partition, binary search, Merge Sort / Dual-Pivot Quicksort, overflow-safe Comparators
6. **Classes, Encapsulation & Records** — `this(...)` chaining, invariants, defensive copying, `static`, Java 21 `record`s
7. **Inheritance, Polymorphism & Sealed Types** — `extends`/`super`, dynamic dispatch, `abstract`, `Comparable`, `sealed` hierarchies
8. **Recursion & Algorithmic Thinking** — stack unwinding, index helpers, recursive binary search, memoization, backtracking
9. **Linear Data Structures** — `ArrayList` vs `LinkedList`, Java 21 `SequencedCollection`, Singly Linked Lists, `ArrayDeque` Stacks, Queues & Monotonic Deque
10. **Hash Tables, Trees & Priority Heaps** — `HashMap`/`LinkedHashMap` (LRU Cache)/`HashSet`, BSTs & traversals, `TreeMap`, `PriorityQueue` heaps
11. **Generics, Lambdas, Streams & `Optional<T>`** — type erasure, PECS wildcards, functional interfaces, `flatMap`, `groupingBy`, `.toList()`, safe `Optional` pipelines
12. **Exceptions, Pattern Matching & Virtual Threads** — `try-with-resources`, nested record patterns & `when` guards, Java 21 Virtual Threads
13. **Graph Algorithms & OA Patterns** — sliding window, prefix sums, monotonic stacks, Grid BFS/DFS, Kahn's topological sort, Union-Find, Dijkstra
14. **Production Core: BigDecimal, Date/Time, File I/O & Testing** — `BigDecimal` money math, `java.time`, `java.nio.file`, stack traces, Maven & JUnit 5 mindset
15. **Concurrency Depth & Backend Architecture Bridge** — `ConcurrentHashMap`, `CompletableFuture`, deadlocks, Constructor DI, Repository pattern, Spring Boot & ACID mental model
16. **Backtracking, Intervals & Dynamic Programming** — subsets/permutations/combination sum, interval merging, Tries, bitwise ops, 1D & 2D DP

### 2. OA / LeetCode Arena & Timed OA Simulator
- Prerequisite-gated **LeetCode Checkpoints** attached to milestone Units (`2, 3, 5, 8, 9, 10, 11, 13, 16`)
- **45-Minute Timed OA Mode** selecting 2 unlocked problems with hints hidden and a final score report

### 3. SQL Mastery Track (4 Units · 16 Sections · Live In-Browser SQLite Engine)
- **SQL Unit 1:** Relational foundations, `SELECT`, `WHERE` (`NULL` trap), `ORDER BY`, `CASE WHEN`
- **SQL Unit 2:** Aggregates (`COUNT`, `SUM`, `AVG`), `GROUP BY`, `HAVING`, conditional aggregation
- **SQL Unit 3:** Foreign keys, `INNER JOIN`, `LEFT JOIN` unmatched detection, self-joins, `UNION`
- **SQL Unit 4:** Subqueries, `WITH` CTEs, Window Functions (`ROW_NUMBER`, `RANK`, `OVER`), indexes, `EXPLAIN QUERY PLAN`, transactions & N+1 awareness

### 4. Spaced Repetition & Internship Roadmap
- **Cumulative Review** with `1d → 3d → 7d` spaced repetition scheduling plus **Git & Workflow** and **Architecture & STAR Behavioral** decks (with scratchpad)
- **Internship Prep Roadmap** auto-synced with Java, OA, and SQL mastery plus portfolio checklists and an editable application tracker

## How to Run
```powershell
cd C:\Users\osfar\.gemini\antigravity\scratch\java21-academy
.\start.ps1
```
Open `http://127.0.0.1:8765` in your browser.
