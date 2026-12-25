window.JAVA21_UNITS = window.JAVA21_UNITS || [];

window.JAVA21_UNITS.push(
  // =========================================================================
  // UNIT 16: BACKTRACKING, INTERVALS & DYNAMIC PROGRAMMING
  // =========================================================================
  {
    id: "u16",
    number: 16,
    title: "Backtracking, Intervals & Dynamic Programming",
    flashcards: [
      {
        id: "fc-u16-1",
        front: "Why MUST you write `res.add(new ArrayList<>(path));` instead of `res.add(path);` in Java backtracking?",
        back: "Because `path` is a single mutable `List` shared across all recursive calls. Adding `path` directly stores references to the same list, which ends up empty `[]` after all backtrack `.removeLast()` calls finish!"
      },
      {
        id: "fc-u16-2",
        front: "What is the exact sorting + merge condition for Merge Intervals?",
        back: "Sort by start time `Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]))`. Overlap occurs iff `next[0] <= current[1]`, in which case set `current[1] = Math.max(current[1], next[1])`."
      },
      {
        id: "fc-u16-3",
        front: "Compare Top-Down Memoization vs. Bottom-Up Tabulation in Dynamic Programming.",
        back: "Top-down memoization recurses from target `n` down and caches in `memo[]` (computes only reachable states). Bottom-up tabulation fills `dp[0..n]` iteratively in topological order (no recursion stack overhead, often optimizes space to `O(1)`)."
      }
    ],
    lessons: [
      {
        id: "u16-l1",
        code: "16.1",
        title: "Backtracking Templates: Subsets, Permutations & Pruning",
        summary: "Generate exponential decision trees cleanly with the Choose-Explore-Unchoose template, copy mutable paths safely, and skip duplicates.",
        objectives: [
          "Apply the `choose -> recurse -> unchoose` backtracking template",
          "Snapshot `new ArrayList<>(path)` when recording valid solutions",
          "Avoid duplicate combinations by sorting first and skipping `i > start && nums[i] == nums[i - 1]`"
        ],
        conceptHtml: `
          <h3>1. The Choose &rarr; Explore &rarr; Unchoose Template &amp; Safe Snapshots</h3>
          <p><strong>The Problem / Why It Exists:</strong> You cannot write nested <code>for</code> loops whose depth equals <code>nums.length</code> when generating all subsets or combinations of an arbitrary-sized array—you need recursion to branch dynamically through every choice.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Carry ONE shared mutable <code>path</code> list down the decision tree. At each step: <strong>snapshot</strong> a copy, <strong>choose</strong> an item (<code>path.add</code>), <strong>explore</strong> deeper, and <strong>unchoose</strong> (<code>path.removeLast()</code>) upon returning so sibling branches start clean! Picture <code>[1, 2]</code>:</p>
<pre><code>start=0, path=[]        --&gt; snapshot []
  +-- pick 1: path=[1]  --&gt; snapshot [1]
  |     +-- pick 2: path=[1,2] --&gt; snapshot [1,2]
  |     +-- unchoose 2: path=[1]
  +-- unchoose 1: path=[]
  +-- pick 2: path=[2]  --&gt; snapshot [2]
  +-- unchoose 2: path=[]</code></pre>
<pre><code class="language-java">void dfs(int[] nums, int start, List&lt;Integer&gt; path, List&lt;List&lt;Integer&gt;&gt; res) {
    res.add(new ArrayList&lt;&gt;(path));          // WHY: MUST copy path; adding path directly aliases it!
    for (int i = start; i &lt; nums.length; i++) {
        path.add(nums[i]);                   // WHY: choose
        dfs(nums, i + 1, path, res);         // WHY: explore (i+1 prevents reusing same index)
        path.removeLast();                   // WHY: unchoose so next branch starts clean
    }
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>res.add(path);</code> without <code>new ArrayList&lt;&gt;(path)</code> (all entries in <code>res</code> point to the same mutable list, ending up empty <code>[[], [], [], []]</code>!), or forgetting <code>path.removeLast()</code> after the recursive call. <em>Right:</em> Always snapshot <code>new ArrayList&lt;&gt;(path)</code> and mirror every <code>add</code> with <code>removeLast()</code>.</p>

          <h3>2. Pruning &amp; Duplicate Skipping (Sorted Inputs)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Searching impossible branches (when remaining target becomes negative) wastes huge CPU time, and duplicate input values like <code>[1, 2, 2]</code> produce duplicate combinations unless sibling choices are skipped.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Sort first! Sorting lets you <code>break;</code> immediately when <code>candidates[i] &gt; remaining</code>, and lets you detect duplicate siblings at the same depth whenever <code>i &gt; start &amp;&amp; nums[i] == nums[i - 1]</code>—allowing the second <code>2</code> deeper inside <code>[1, 2, 2]</code> while skipping starting a redundant second <code>[2]</code> branch at the same level:</p>
<pre><code class="language-java">Arrays.sort(nums);                           // WHY: places duplicates side-by-side &amp; enables pruning
for (int i = start; i &lt; nums.length; i++) {
    if (i &gt; start &amp;&amp; nums[i] == nums[i - 1]) continue; // WHY: skip duplicate sibling at THIS depth!
    ...
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Checking <code>if (nums[i] == nums[i - 1])</code> without <code>i &gt; start</code> (crashes at <code>i = 0</code> AND accidentally blocks valid deeper combos like <code>[1, 2, 2]</code>!). <em>Right:</em> Always require <code>i &gt; start</code> so only duplicate choices at the same recursion level are skipped.</p>
        `,
        stepper: {
          title: "Backtracking Subsets on `[1, 2]` (`path` Mutation & Snapshot)",
          code: `void dfs(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);
        dfs(nums, i + 1, path, res);
        path.removeLast();
    }
}`,
          steps: [
            { line: 2, vars: { start: "0", path: "[]", res: "[[]]" }, output: "", note: "Enter `dfs(start=0)`: snapshot `[]` into `res`." },
            { line: 4, vars: { start: "0", i: "0", path: "[1]", res: "[[]]" }, output: "", note: "Choose `1`: `path` becomes `[1]`, recurse `dfs(start=1)`." },
            { line: 2, vars: { start: "1", path: "[1]", res: "[[], [1]]" }, output: "", note: "Snapshot `[1]` into `res`." },
            { line: 4, vars: { start: "1", i: "1", path: "[1, 2]", res: "[[], [1]]" }, output: "", note: "Choose `2`: `path` becomes `[1, 2]`, recurse `dfs(start=2)` -> snapshots `[1, 2]`." },
            { line: 6, vars: { start: "0", i: "0", path: "[]", res: "[[], [1], [1,2]]" }, output: "", note: "Unchoose `2` (`[1]`), unchoose `1` (`[]`). Now loop `i = 1` at root!" },
            { line: 2, vars: { start: "1->2", path: "[2]", res: "[[], [1], [1,2], [2]]" }, output: "", note: "Choose `2`, snapshot `[2]`, unchoose `2`. All 4 subsets complete!" }
          ]
        },
        examples: [
          {
            title: "Generating All Permutations (`boolean[] used`)",
            code: `import java.util.*;

public class Main {
    static void permute(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
        if (path.size() == nums.length) {
            res.add(new ArrayList<>(path));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            path.add(nums[i]);
            permute(nums, used, path, res);
            path.removeLast();
            used[i] = false;
        }
    }

    public static void main(String[] args) {
        List<List<Integer>> res = new ArrayList<>();
        permute(new int[]{1, 2, 3}, new boolean[3], new ArrayList<>(), res);
        System.out.println("Count=" + res.size() + " -> " + res);
    }
}`,
            predictPrompt: "How many permutations exist for `[1, 2, 3]`, and why does `permute` loop `i` from `0` instead of `start`?",
            expectedOutput: "Count=6 -> [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]",
            explanation: "Step 1: Unlike subsets (which enforce index `start..n-1` so `[1, 2]` isn't duplicated as `[2, 1]`), permutations treat `[1, 2]` and `[2, 1]` as distinct (`3! = 6` total), so each depth loops `i = 0..2` skipping `used[i]`. Step 2: Choosing `1` (`used=[T,F,F]`) branches into `[1, 2, 3]` and `[1, 3, 2]` before backtracking `used[0] = false`. Step 3: Choosing `2` then `3` at root completes all 6 lists: `Count=6 -> [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]`."
          }
        ],
        questions: [
          {
            id: "u16-l1-q1",
            type: "mcq",
            prompt: "You write `res.add(path);` instead of `res.add(new ArrayList<>(path));` inside a subset backtracker. What does `res` contain at the end?",
            options: [
              "All subsets correctly",
              "Every slot in `res` points to the exact same `path` list, which is empty `[]` after backtracking finishes!",
              "Throws `ConcurrentModificationException`",
              "Compile error"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`res` stores references to the exact same `ArrayList` instance `path`—not snapshots—so mutating `path` later mutates every item inside `res`!",
              "Correct! Since `path` is passed by reference (Unit 4), you must copy it (`new ArrayList<>(path)`) at snapshot time.",
              "`res.add(path)` does not iterate over `res`, so no `ConcurrentModificationException` occurs.",
              "Java compiles `res.add(path)` cleanly, causing a classic silent reference-aliasing bug."
            ],
            explanation: "Always copy `new ArrayList<>(path)` (or `List.copyOf(path)`) when recording a backtracking solution."
          },
          {
            id: "u16-l1-q2",
            type: "mcq",
            prompt: "In Combination Sum (where each candidate CAN be reused unlimited times), what index do you pass into the recursive call after picking `candidates[i]`?",
            options: ["`0`", "`i` (allows reusing `candidates[i]`)", "`i + 1`", "`i - 1`"],
            answerIndex: 1,
            optionExplanations: [
              "Restarting at `0` lets later picks revisit smaller candidates like picking `2` after `3`, emitting duplicate orderings `[2, 3]` and `[3, 2]`!",
              "Correct! Passing `i` allows picking `candidates[i]` again while preventing earlier elements from causing order duplicates.",
              "Passing `i + 1` forbids picking `candidates[i]` more than once, which would miss `[2, 2, 3]`.",
              "Passing `i - 1` steps backwards out of order (and crashes at `i = 0`)."
            ],
            explanation: "Pass `i` when reuse is permitted; pass `i + 1` when each element can be used at most once."
          },
          {
            id: "u16-l1-q3",
            type: "mcq",
            prompt: "When generating unique subsets from sorted `nums` containing duplicates (like `[1, 2, 2]`), what condition skips duplicate sibling branches at depth `start`?",
            options: [
              "`if (nums[i] == nums[i - 1]) continue;`",
              "`if (i > start && nums[i] == nums[i - 1]) continue;`",
              "`if (i == start) continue;`",
              "`if (path.contains(nums[i])) continue;`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "When `i == 0`, `nums[i - 1]` throws `ArrayIndexOutOfBoundsException`, AND at `i == start` skipping equal values blocks valid `[1, 2, 2]`!",
              "Correct! `i > start` allows the first `2` deeper in the recursion (`[1, 2, 2]`) while skipping duplicate sibling branches at the same level.",
              "Skipping `i == start` skips the very first candidate at every single recursion depth!",
              "Checking `path.contains(nums[i])` prevents the second `2` in `[1, 2, 2]` from ever being added."
            ],
            explanation: "`i > start && nums[i] == nums[i - 1]` skips duplicate choices at the same recursion level only."
          },
          {
            id: "u16-l1-q4",
            type: "blank",
            prompt: "An array of `n` distinct elements has how many total subsets (including the empty subset `[]`)?",
            placeholder: "formula in n",
            acceptedAnswers: ["2^n", "2**n", "1 << n", "Math.pow(2, n)"],
            explanation: "Each of the `n` elements is either included or excluded, yielding `2^n` subsets."
          }
        ],
        challenges: [
          {
            id: "u16-l1-ch1",
            shortTitle: "All Subsets",
            title: "Lab 16.1A: Generate All Subsets",
            shortGoal: "Return all `2^n` subsets of distinct integers using backtracking.",
            promptHtml: `
              <p>Complete <code>public static List&lt;List&lt;Integer&gt;&gt; subsets(int[] nums)</code> in <code>Main</code> using the guided backtracking template, returning all <code>2^n</code> subsets (in any order).</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Writing <code>res.add(path)</code> instead of <code>res.add(new ArrayList&lt;&gt;(path))</code> leaves every recorded subset empty <code>[]</code> by the time backtracking ends!</li>
                  <li>Forgetting <code>path.removeLast()</code> after recursing leaks earlier elements into sibling subsets!</li>
                  <li>Passing <code>start + 1</code> instead of <code>i + 1</code> into the recursive call creates duplicate subsets.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

public class Main {
    public static List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        backtrack(nums, 0, new ArrayList<>(), res);
        return res;
    }

    private static void backtrack(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
        // STEP 1: snapshot a NEW copy of path into res

        for (int i = start; i < nums.length; i++) {
            // STEP 2: choose nums[i], explore recursively from i + 1, then unchoose path.removeLast()

        }
    }

    public static void main(String[] args) {
        System.out.println(subsets(new int[]{1, 2, 3}));
    }
}`,
            hints: [
              "Snapshot with `res.add(new ArrayList<>(path));` right at the top of `backtrack` (so `[]` is included on empty or initial calls).",
              "Inside the loop: `path.add(nums[i]); backtrack(nums, i + 1, path, res); path.removeLast();`."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var r1 = Main.subsets(new int[]{1, 2, 3});
        Set<List<Integer>> unique = new HashSet<>(r1);
        check("subsets([1,2,3]) has 8 unique subsets", r1.size() == 8 && unique.size() == 8, 8, r1.size() + " unique=" + unique.size());
        var r0 = Main.subsets(new int[]{});
        check("empty array -> [[]]", r0.size() == 1 && r0.getFirst().isEmpty(), "[[]]", r0);
    }
}`
          },
          {
            id: "u16-l1-ch2",
            shortTitle: "Combination Sum",
            title: "Lab 16.1B: Combination Sum (Unlimited Reuse + Pruning)",
            shortGoal: "Find all unique combinations of distinct `candidates` summing to `target`.",
            promptHtml: `
              <p>Implement <code>public static List&lt;List&lt;Integer&gt;&gt; combinationSum(int[] candidates, int target)</code> where each positive candidate may be chosen unlimited times.</p>
              <p>Example: <code>candidates = {2, 3, 6, 7}, target = 7</code> &rarr; <code>[[2, 2, 3], [7]]</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Passing <code>i + 1</code> instead of <code>i</code> blocks reusing the same candidate (missing <code>[2, 2, 3]</code>!), while passing <code>0</code> produces duplicate permutations like <code>[2, 3, 2]</code>!</li>
                  <li>Writing <code>if (candidates[i] &gt; rem) continue;</code> without sorting skips smaller candidates if unsorted; after <code>Arrays.sort(candidates)</code>, <code>break;</code> exits cleanly.</li>
                  <li>Don't forget <code>new ArrayList&lt;&gt;(path)</code> when <code>rem == 0</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

public class Main {
    public static List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> res = new ArrayList<>();
        // TODO: backtrack with start index i (reuse allowed) and pruning when candidates[i] > rem
        return res;
    }

    public static void main(String[] args) {
        System.out.println(combinationSum(new int[]{2, 3, 6, 7}, 7));
    }
}`,
            hints: [
              "`if (rem == 0) { res.add(new ArrayList<>(path)); return; }`",
              "Inside loop: `if (candidates[i] > rem) break; path.add(candidates[i]); dfs(candidates, i, rem - candidates[i], path, res); path.removeLast();`"
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var r = Main.combinationSum(new int[]{2, 3, 6, 7}, 7);
        check("[2,3,6,7] target 7 -> [[2,2,3],[7]]", r.size() == 2 && r.contains(List.of(2, 2, 3)) && r.contains(List.of(7)), "[[2,2,3],[7]]", r);
        check("no solution -> []", Main.combinationSum(new int[]{4, 6}, 5).isEmpty(), "[]", Main.combinationSum(new int[]{4, 6}, 5));
    }
}`
          }
        ]
      },
      {
        id: "u16-l2",
        code: "16.2",
        title: "Intervals, Tries (Prefix Trees) & Bit Manipulation",
        summary: "Merge overlapping intervals in `O(n log n)`, build an `O(L)` Trie prefix tree, and apply essential bitwise masks and tricks.",
        objectives: [
          "Sort intervals safely with `Integer.compare` and merge overlaps",
          "Implement `TrieNode` insert, exact search, and `startsWith` prefix queries",
          "Use bitwise `&`, `|`, `^`, shifts (`<<`, `>>`), and `n & (n - 1)`"
        ],
        conceptHtml: `
          <h3>1. Interval Merging (<code>O(n log n)</code>)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Calendar bookings or log spans arrive out of order (<code>[8,10], [1,3], [2,6]</code>). Checking every pair against every other pair takes <code>O(n^2)</code>—and still misses chain overlaps like <code>[1,4] + [3,6] + [5,8]</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Sort intervals by <strong>start time</strong> first so any interval that could overlap <code>current</code> MUST sit immediately next to it! Walk left-to-right: if <code>next[0] &lt;= current[1]</code>, extend the right endpoint with <code>Math.max(current[1], next[1])</code>; otherwise start a brand-new merged interval:</p>
<pre><code>Sorted: [1, 3], [2, 6], [8, 10]
  curr = [1, 3]
  next = [2, 6]: 2 &lt;= 3 (OVERLAP!) -&gt; curr[1] = max(3, 6) = 6  =&gt; [1, 6]
  next = [8, 10]: 8 &gt; 6 (DISJOINT) -&gt; push [8, 10] as new interval!</code></pre>
<pre><code class="language-java">Arrays.sort(intervals, (a, b) -&gt; Integer.compare(a[0], b[0])); // WHY: overflow-safe start sort
int[] cur = intervals[0];
merged.add(cur);
for (int i = 1; i &lt; intervals.length; i++) {
    if (intervals[i][0] &lt;= cur[1]) cur[1] = Math.max(cur[1], intervals[i][1]); // WHY: handle nested!
    else { cur = intervals[i]; merged.add(cur); }
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>cur[1] = intervals[i][1]</code> instead of <code>Math.max(...)</code> (shrinks <code>[1, 10]</code> down to <code>[1, 5]</code> when <code>[2, 5]</code> follows!), or writing <code>intervals[i][0] &lt; cur[1]</code> (misses touching intervals like <code>[1, 4]</code> + <code>[4, 5]</code>). <em>Right:</em> Use <code>&lt;=</code> and <code>Math.max</code>.</p>

          <h3>2. Tries (Prefix Trees for <code>O(L)</code> Dictionary Lookup)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Checking whether ANY of 500,000 dictionary words starts with prefix <code>"app"</code> in a <code>HashSet&lt;String&gt;</code> would still force scanning <code>O(n)</code> strings!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A <strong>Trie</strong> builds a shared character highway where every node has 26 labeled exits (<code>next[c - 'a']</code>) plus an <code>isWord</code> flag marking where valid words end. Both <code>insert</code> and <code>startsWith</code> follow just <code>L = word.length()</code> hops regardless of dictionary size:</p>
<pre><code>root -('a')-&gt; [a] -('p')-&gt; [p] -('p', isWord=true)   // search("ap")=false, startsWith("ap")=true!</code></pre>
<pre><code class="language-java">Node cur = root;
for (char c : word.toCharArray()) {
    int idx = c - 'a';                           // WHY: maps 'a'..'z' cleanly to 0..25
    if (cur.next[idx] == null) cur.next[idx] = new Node();
    cur = cur.next[idx];
}
cur.isWord = true;                               // WHY: distinguishes prefix ("ap") from full word!</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Forgetting <code>isWord</code> (so <code>search("app")</code> falsely returns <code>true</code> after inserting <code>"apple"</code>!), or indexing <code>cur.next[c]</code> without subtracting <code>'a'</code> (throws <code>ArrayIndexOutOfBoundsException</code> at index 97!). <em>Right:</em> Index with <code>c - 'a'</code> and check <code>node.isWord</code> for exact word search.</p>

          <h3>3. Bitwise Essentials for Interviews</h3>
          <p><strong>The Problem / Why It Exists:</strong> Storing 20 boolean flags in a <code>boolean[]</code> cannot be used directly as a fast <code>int</code> DP state or <code>HashMap</code> key—and pairing duplicates in <code>O(1)</code> extra space defeats <code>HashSet</code> memory limits.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> An <code>int</code> packs 32 independent on/off switches into one CPU register:</p>
          <ul>
            <li><code>(mask &amp; (1 &lt;&lt; i)) != 0</code> — read whether switch <code>i</code> is ON.</li>
            <li><code>mask | (1 &lt;&lt; i)</code> — flip switch <code>i</code> ON.</li>
            <li><code>a ^ a == 0</code> and <code>a ^ 0 == a</code> — XOR cancels paired numbers in <code>O(1)</code> space!</li>
            <li><code>n &gt; 0 &amp;&amp; (n &amp; (n - 1)) == 0</code> — subtracting 1 flips the lowest <code>1</code> bit and trailing <code>0</code>s, so <code>n &amp; (n - 1)</code> clears the rightmost <code>1</code> bit in 1 instruction!</li>
          </ul>
<pre><code class="language-java">int xor = 0;
for (int x : nums) xor ^= x;                     // WHY: every duplicate pair cancels (x ^ x == 0)</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Testing bit <code>i</code> with <code>(mask &amp; (1 &lt;&lt; i)) == 1</code> (for bit 3, <code>1 &lt;&lt; 3 == 8</code>, NOT <code>1</code>!) or forgetting parentheses around <code>(n &amp; (n - 1))</code> because <code>==</code> binds tighter than <code>&amp;</code>! <em>Right:</em> Compare <code>!= 0</code> and always parenthesize bitmasks.</p>
        `,
        examples: [
          {
            title: "XOR Single-Number Trick & Power-of-Two Check",
            code: `public class Main {
    static int singleNumber(int[] nums) {
        int xor = 0;
        for (int n : nums) xor ^= n;
        return xor;
    }

    static boolean isPowerOfTwo(int n) {
        return n > 0 && (n & (n - 1)) == 0;
    }

    public static void main(String[] args) {
        System.out.println("Single: " + singleNumber(new int[]{4, 1, 2, 1, 2}));
        System.out.println("16 pow2? " + isPowerOfTwo(16) + " | 18 pow2? " + isPowerOfTwo(18));
    }
}`,
            predictPrompt: "Why does `xor` isolate `4` in `{4, 1, 2, 1, 2}`?",
            expectedOutput: "Single: 4\n16 pow2? true | 18 pow2? false",
            explanation: "Step 1: `singleNumber({4, 1, 2, 1, 2})` starts `xor = 0`, folds `0 ^ 4 ^ 1 ^ 2 ^ 1 ^ 2`, where `1 ^ 1 = 0` and `2 ^ 2 = 0` cancel out completely, leaving `4 ^ 0 = 4` -> prints `Single: 4`. Step 2: `16` in binary is `10000`, so `16 & 15` (`10000 & 01111`) = `0` (`true`). Step 3: `18` is `10010` (two `1` bits), so `18 & 17` (`10010 & 10001`) = `10000 != 0` (`false`)."
          }
        ],
        questions: [
          {
            id: "u16-l2-q1",
            type: "mcq",
            prompt: "When merging `[1, 10]` followed by `[2, 5]`, what must `current[1]` become?",
            options: [
              "`5` (`next[1]`)",
              "`Math.max(10, 5)` = `10` (so `[1, 10]` stays intact)",
              "`15`",
              "They don't overlap"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Setting `current[1] = next[1]` shrinks `[1, 10]` down to `[1, 5]`—loosing `[5, 10]`—whenever a smaller interval lies completely inside!",
              "Correct! Always take `Math.max(current[1], next[1])` because `next` may lie completely inside `current`.",
              "Merged intervals keep the furthest endpoint covered (`max`), not the arithmetic sum of endpoints.",
              "Because `2 <= 10`, interval `[2, 5]` starts BEFORE `[1, 10]` ends, so they definitely overlap!"
            ],
            explanation: "Use `Math.max(current[1], next[1])` whenever merging overlapping intervals."
          },
          {
            id: "u16-l2-q2",
            type: "mcq",
            prompt: "In a `Trie` storing lowercase `'a'..'z'` words, how do you convert character `c` into a `0..25` array index?",
            options: ["`(int) c`", "`c - 'a'`", "`c % 26`", "`'z' - c`"],
            answerIndex: 1,
            optionExplanations: [
              "`(int) 'a'` is ASCII `97`, which immediately throws `ArrayIndexOutOfBoundsException` on a 26-element array (`0..25`)!",
              "Correct! Subtracting `'a'` maps `'a' -> 0`, `'b' -> 1`, ..., `'z' -> 25`.",
              "`'a' % 26` evaluates to `97 % 26 = 19`, scribbling letters into arbitrary shifted slots instead of `0..25`.",
              "`'z' - c` reverses the alphabet backwards instead of mapping `'a'` to `0` (`c - 'a'`)."
            ],
            explanation: "`c - 'a'` maps lowercase ASCII letters cleanly to `0..25`."
          },
          {
            id: "u16-l2-q3",
            type: "mcq",
            prompt: "What does `n & (n - 1)` do to the binary representation of any positive integer `n`?",
            options: [
              "Doubles `n`",
              "Clears (turns to `0`) the rightmost `1` bit of `n`",
              "Flips every bit of `n`",
              "Shifts `n` right by 1"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`n << 1` shifts left by 1 to double `n` (`n & (n - 1)` turns bits OFF rather than shifting left).",
              "Correct! Used both for `isPowerOfTwo` (`== 0`) and Brian Kernighan's set-bit counting loop.",
              "Bitwise NOT `~n` flips every bit; `n & (n - 1)` flips ONLY the single lowest `1` bit to `0`.",
              "`n >> 1` divides `n` by 2 by shifting all bits right by 1 position."
            ],
            explanation: "`n &= (n - 1)` strips the lowest set `1` bit in one operation."
          },
          {
            id: "u16-l2-q4",
            type: "blank",
            prompt: "Given `int mask = 0;`, write the bitwise expression that returns a new mask with bit `k` turned ON (set to `1`):",
            placeholder: "mask ...",
            acceptedAnswers: ["mask | (1 << k)", "mask | 1 << k"],
            explanation: "`1 << k` creates a mask with only bit `k` set, and bitwise OR `|` sets it to `1`."
          }
        ],
        challenges: [
          {
            id: "u16-l2-ch1",
            shortTitle: "Merge Intervals",
            title: "Lab 16.2A: Merge Overlapping Intervals",
            shortGoal: "Sort `[start, end]` intervals and merge all overlapping ranges in `O(n log n)`.",
            buildsOn: "Connects Unit 5",
            promptHtml: `
              <p>Complete <code>public static int[][] mergeIntervals(int[][] intervals)</code> in <code>Main</code> using the guided template (touching endpoints like <code>[1, 4]</code> and <code>[4, 5]</code> DO overlap and merge into <code>[1, 5]</code>).</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Replacing <code>Math.max(cur[1], intervals[i][1])</code> with <code>intervals[i][1]</code> shrinks nested intervals like <code>[1, 10] + [2, 5]</code> into <code>[1, 5]</code>!</li>
                  <li>Writing strict <code>&lt; cur[1]</code> fails to merge touching intervals like <code>[1, 10] + [10, 12]</code>—use <code>&lt;=</code>!</li>
                  <li>Mutating the input sub-arrays or forgetting empty-input guard <code>if (intervals.length == 0)</code> risks <code>ArrayIndexOutOfBoundsException</code> on <code>intervals[0]</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

public class Main {
    public static int[][] mergeIntervals(int[][] intervals) {
        if (intervals == null || intervals.length == 0) return new int[0][0];
        // STEP 1: sort intervals ascending by start time (intervals[i][0]) using Integer.compare

        List<int[]> merged = new ArrayList<>();
        int[] cur = new int[]{intervals[0][0], intervals[0][1]};
        merged.add(cur);
        for (int i = 1; i < intervals.length; i++) {
            // STEP 2: if intervals[i][0] <= cur[1], extend cur[1] via Math.max; else start new cur and add to merged

        }
        // STEP 3: convert merged to int[][] via merged.toArray(new int[0][])
        return new int[0][0];
    }

    public static void main(String[] args) {
        int[][] out = mergeIntervals(new int[][]{{1,3}, {2,6}, {8,10}, {15,18}});
        System.out.println(Arrays.deepToString(out));
    }
}`,
            hints: [
              "`Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));`",
              "Store merged intervals in `List<int[]> merged`, ending with `merged.toArray(new int[0][])`."
            ],
            testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[][] r1 = Main.mergeIntervals(new int[][]{{8,10}, {1,3}, {15,18}, {2,6}});
        int[][] e1 = {{1,6}, {8,10}, {15,18}};
        check("standard merge", Arrays.deepEquals(r1, e1), Arrays.deepToString(e1), Arrays.deepToString(r1));
        int[][] r2 = Main.mergeIntervals(new int[][]{{1,10}, {2,5}, {10,12}});
        int[][] e2 = {{1,12}};
        check("nested + touching endpoints", Arrays.deepEquals(r2, e2), Arrays.deepToString(e2), Arrays.deepToString(r2));
    }
}`
          },
          {
            id: "u16-l2-ch2",
            shortTitle: "Implement Trie",
            title: "Lab 16.2B: Implement Prefix Tree (`Trie`)",
            shortGoal: "Build `Trie` supporting `insert`, `search` (exact word), and `startsWith` (prefix).",
            promptHtml: `
              <p>Complete <code>class Trie</code> for lowercase English words (<code>'a'..'z'</code>):</p>
              <ul>
                <li><code>void insert(String word)</code></li>
                <li><code>boolean search(String word)</code> (returns <code>true</code> only if full word was inserted)</li>
                <li><code>boolean startsWith(String prefix)</code> (returns <code>true</code> if any inserted word starts with <code>prefix</code>)</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Indexing <code>cur.next[c]</code> instead of <code>cur.next[c - 'a']</code> crashes immediately with <code>ArrayIndexOutOfBoundsException</code>!</li>
                  <li>Forgetting <code>cur.isWord = true</code> at the end of <code>insert</code> (or omitting <code>isWord</code> inside <code>search</code>) causes <code>search("app")</code> to fail or return a false positive!</li>
                  <li>Don't forget to handle when a character path is <code>null</code> inside <code>search</code>/<code>startsWith</code> (return <code>false</code> cleanly instead of dereferencing <code>null</code>).</li>
                </ul>
              </div>
            `,
            starterCode: `class Trie {
    private static class Node {
        Node[] next = new Node[26];
        boolean isWord;
    }

    private final Node root = new Node();

    public void insert(String word) {
        // TODO
    }

    public boolean search(String word) {
        // TODO
        return false;
    }

    public boolean startsWith(String prefix) {
        // TODO
        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        Trie t = new Trie();
        t.insert("apple");
        System.out.println(t.search("apple") + " " + t.search("app") + " " + t.startsWith("app"));
    }
}`,
            hints: [
              "Write a shared private helper `Node findNode(String s)` that walks `int idx = c - 'a'; if (cur.next[idx] == null) return null; cur = cur.next[idx];` and returns `cur`.",
              "Then `insert` creates missing `new Node()` along the path and sets `cur.isWord = true`; `search` returns `n != null && n.isWord`; `startsWith` returns `n != null`!"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        Trie t = new Trie();
        t.insert("apple");
        check("search apple -> true", t.search("apple"), true, t.search("apple"));
        check("search app -> false", !t.search("app"), false, t.search("app"));
        check("startsWith app -> true", t.startsWith("app"), true, t.startsWith("app"));
        t.insert("app");
        check("after insert('app') -> true", t.search("app"), true, t.search("app"));
    }
}`
          }
        ]
      },
      {
        id: "u16-l3",
        code: "16.3",
        title: "1D & 2D Dynamic Programming Patterns",
        summary: "Formulate DP states, recurrences, and base cases for classic 1D (House Robber, Coin Change) and 2D (Longest Common Subsequence) problems.",
        objectives: [
          "Define DP state, base case, and transition recurrence clearly",
          "Distinguish 1D linear DP (House Robber) from unbounded knapsack DP (Coin Change)",
          "Fill 2D DP tables for sequence alignment (Longest Common Subsequence)"
        ],
        conceptHtml: `
          <h3>1. Why Naive Recursion &amp; Greedy Both Fall Short (The 4-Step DP Framework)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Naive recursion re-computes identical subproblems exponentially (<code>O(2^n)</code>), while greedy algorithms (always grabbing the biggest coin or biggest local house) pick wrong local choices—like taking <code>4 + 1 + 1 = 3</code> coins for <code>6</code> when <code>3 + 3 = 2</code> coins wins!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Dynamic Programming computes each subproblem <strong>once</strong> and saves the answer in a table. Design every DP solution with four steps:</p>
          <ol>
            <li><strong>Define State:</strong> Name what <code>dp[i]</code> means in plain English (<em>"minimum coins to make amount <code>i</code>"</em>).</li>
            <li><strong>Base Cases:</strong> Smallest trivial value (<code>dp[0] = 0</code>).</li>
            <li><strong>Transition Recurrence:</strong> Express <code>dp[i]</code> from earlier solved states.</li>
            <li><strong>Order &amp; Space Optimization:</strong> Fill bottom-up from smallest to largest (or keep just rolling variables <code>prev2, prev1</code>).</li>
          </ol>

          <h3>2. 1D DP Patterns: Coin Change vs. House Robber</h3>
          <p><strong>Intuition &amp; Mental Model:</strong> Look at how two iconic 1D recurrences avoid greedy mistakes and exponential recursion:</p>
<pre><code>House Robber (skip or rob i):  dp[i] = max(dp[i-1], nums[i] + dp[i-2])   -&gt; O(1) space via prev2, prev1!
Coin Change (try all coins c): dp[a] = min(dp[a], 1 + dp[a - c])         -&gt; fill a = 1..amount!</code></pre>
<pre><code class="language-java">int[] dp = new int[amount + 1];
Arrays.fill(dp, amount + 1);                     // WHY: safe infinity sentinel (MAX_VALUE + 1 overflows!)
dp[0] = 0;                                       // WHY: 0 coins needed to make amount 0
for (int a = 1; a &lt;= amount; a++) {
    for (int c : coins) {
        if (c &lt;= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]); // WHY: test picking coin c last
    }
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Filling Coin Change's <code>dp[]</code> with <code>Integer.MAX_VALUE</code> (evaluating <code>1 + dp[a - c]</code> overflows to <code>-2147483648</code> and tricks <code>Math.min</code>!), or returning <code>dp[amount]</code> without checking <code>&gt; amount</code> for impossible targets. <em>Right:</em> Initialize with <code>amount + 1</code> and return <code>dp[amount] &gt; amount ? -1 : dp[amount]</code>.</p>

          <h3>3. 2D String DP: Longest Common Subsequence (LCS)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Diff tools, DNA alignment, and edit distance compare two strings character-by-character where matches can skip gaps (<code>"ace"</code> inside <code>"abcde"</code> has LCS length <code>3</code>).</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Let <code>dp[i][j]</code> hold the LCS length of prefixes <code>a[0..i-1]</code> and <code>b[0..j-1]</code>, padded with an extra row <code>0</code> and column <code>0</code> (representing empty string <code>""</code> so base cases start at <code>0</code> automatically!):</p>
<pre><code>If a[i-1] == b[j-1]: chars match!  -&gt; dp[i][j] = 1 + dp[i-1][j-1]  (extend diagonal)
Else:                mismatch      -&gt; dp[i][j] = max(dp[i-1][j], dp[i][j-1]) (drop char from a or b)</code></pre>
<pre><code class="language-java">int[][] dp = new int[m + 1][n + 1];              // WHY: extra 0-row/0-col avoids i==0 / j==0 guards
for (int i = 1; i &lt;= m; i++)
    for (int j = 1; j &lt;= n; j++)
        dp[i][j] = (a.charAt(i - 1) == b.charAt(j - 1))
            ? 1 + dp[i - 1][j - 1]               // WHY: matched char appends 1 to prefix LCS
            : Math.max(dp[i - 1][j], dp[i][j - 1]);</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Comparing <code>a.charAt(i)</code> when looping <code>1..m</code> (off-by-one <code>StringIndexOutOfBoundsException</code>!), or allocating <code>new int[m][n]</code> and failing at index <code>-1</code>. <em>Right:</em> Allocate <code>(m + 1) x (n + 1)</code> and read characters at <code>i - 1</code> and <code>j - 1</code>.</p>
        `,
        stepper: {
          title: "1D DP Table Fill: Coin Change (`coins = [1, 3, 4]`, `amount = 6`)",
          code: `int[] dp = new int[amount + 1];
Arrays.fill(dp, amount + 1);
dp[0] = 0;
for (int a = 1; a <= amount; a++) {
    for (int c : coins) {
        if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
    }
}`,
          steps: [
            { line: 3, vars: { dp: "[0, 7, 7, 7, 7, 7, 7]" }, output: "", note: "Base case `dp[0] = 0`; sentinel `7` (`amount + 1`) represents unreachable." },
            { line: 6, vars: { a: "1", dp: "[0, 1, 7, 7, 7, 7, 7]" }, output: "", note: "`a=1`: coin `1` gives `1 + dp[0] = 1`." },
            { line: 6, vars: { a: "2", dp: "[0, 1, 2, 7, 7, 7, 7]" }, output: "", note: "`a=2`: coin `1` gives `1 + dp[1] = 2`." },
            { line: 6, vars: { a: "3", dp: "[0, 1, 2, 1, 7, 7, 7]" }, output: "", note: "`a=3`: coin `1` gives `3`, coin `3` gives `1 + dp[0] = 1`! (`dp[3] = 1`)." },
            { line: 6, vars: { a: "4", dp: "[0, 1, 2, 1, 1, 7, 7]" }, output: "", note: "`a=4`: coin `4` gives `1 + dp[0] = 1`." },
            { line: 6, vars: { a: "6", dp: "[0, 1, 2, 1, 1, 2, 2]" }, output: "", note: "`a=5` -> `2` (`4+1`). `a=6`: greedy `[4,1,1]` uses 3 coins, but DP finds `1 + dp[3] = 2` (`3 + 3`)!" }
          ]
        },
        examples: [
          {
            title: "2D Longest Common Subsequence (LCS)",
            code: `public class Main {
    static int lcs(String a, String b) {
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) {
                    dp[i][j] = 1 + dp[i - 1][j - 1];
                } else {
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }
        return dp[m][n];
    }

    public static void main(String[] args) {
        System.out.println("LCS('abcde', 'ace') = " + lcs("abcde", "ace"));
    }
}`,
            predictPrompt: "Why is `dp` sized `(m + 1) x (n + 1)` instead of `m x n`?",
            expectedOutput: "LCS('abcde', 'ace') = 3",
            explanation: "Step 1: `a=\"abcde\"` (`m=5`), `b=\"ace\"` (`n=3`), creating a `6 x 4` grid whose row `0` and column `0` stay `0` (empty string prefixes). Step 2: `i=1 ('a')`: matches `'a'` at `j=1` -> `dp[1][1] = 1 + dp[0][0] = 1`, propagating `1` across `j=2, 3`. Step 3: `i=3 ('c')`: matches `'c'` at `j=2` -> `dp[3][2] = 1 + dp[2][1] = 2`. Step 4: `i=5 ('e')`: matches `'e'` at `j=3` -> `dp[5][3] = 1 + dp[4][2] = 3` -> prints `LCS('abcde', 'ace') = 3`."
          }
        ],
        questions: [
          {
            id: "u16-l3-q1",
            type: "mcq",
            prompt: "In Coin Change (`coins = [1, 3, 4], amount = 6`), why does a **greedy** choice (always picking the largest coin `4`) fail?",
            options: [
              "Greedy takes `4 + 1 + 1 = 3` coins, whereas optimal DP takes `3 + 3 = 2` coins",
              "Greedy runs in `O(2^n)`",
              "DP cannot handle coin `1`",
              "Actually greedy is always optimal for any coin set"
            ],
            answerIndex: 0,
            optionExplanations: [
              "Correct! Arbitrary coin denominations require DP to explore `1 + dp[a - c]` across all coins.",
              "Greedy actually runs in `O(coins.length)` (faster than DP), yet gives the WRONG coin count on non-canonical coins like `{1, 3, 4}`.",
              "DP handles coin `1` and any positive denomination seamlessly.",
              "Canonical systems like US quarters/dimes/nickels/pennies work greedily, NOT arbitrary arrays like `{1, 3, 4}`."
            ],
            explanation: "Greedy fails on non-canonical coin denominations like `{1, 3, 4}`; DP guarantees the global minimum."
          },
          {
            id: "u16-l3-q2",
            type: "mcq",
            buildsOn: "Connects Unit 1",
            prompt: "In bottom-up Coin Change, why is `Arrays.fill(dp, amount + 1);` safer than `Arrays.fill(dp, Integer.MAX_VALUE);`?",
            options: [
              "`Integer.MAX_VALUE` is too small",
              "Evaluating `1 + dp[a - c]` when `dp[a - c] == Integer.MAX_VALUE` overflows negative to `-2147483648`, causing `Math.min` to pick the impossible branch!",
              "`Arrays.fill` rejects `Integer.MAX_VALUE`",
              "No difference"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`Integer.MAX_VALUE` is ~2.14 billion—it isn't too small, it is right at the 32-bit signed int ceiling!",
              "Correct! Since any valid solution uses at most `amount` 1-cent coins, `amount + 1` acts as infinity without overflowing on `+ 1`.",
              "`Arrays.fill(int[], int)` accepts any `int` including `Integer.MAX_VALUE`.",
              "Adding `1` to `Integer.MAX_VALUE` wraps around silently into a huge negative number, corrupting `Math.min` completely!"
            ],
            explanation: "Using `amount + 1` prevents `Integer.MAX_VALUE + 1` negative wraparound."
          },
          {
            id: "u16-l3-q3",
            type: "mcq",
            prompt: "In House Robber (`dp[i] = max(dp[i-1], nums[i] + dp[i-2])`), how much extra space is needed if you optimize the 1D DP array?",
            options: ["`O(n^2)`", "`O(n)`", "`O(1)` (two rolling variables `prev2, prev1`)", "`O(log n)`"],
            answerIndex: 2,
            optionExplanations: [
              "Even the full 1D `dp[]` table only takes `O(n)` space, never `O(n^2)`.",
              "`O(n)` stores the whole `dp[]` array—since each step only reads `dp[i - 1]` and `dp[i - 2]`, you can compress it down to `O(1)`!",
              "Correct! Each state depends only on the previous two states.",
              "House Robber's rolling optimization uses constant `O(1)` variables, not `O(log n)`."
            ],
            explanation: "Track `prev2` and `prev1` to achieve `O(n)` time and `O(1)` space."
          },
          {
            id: "u16-l3-q4",
            type: "blank",
            prompt: "In 2D Longest Common Subsequence, if `a.charAt(i - 1) == b.charAt(j - 1)`, what value is assigned to `dp[i][j]`?",
            placeholder: "1 + dp[...][...]",
            acceptedAnswers: ["1 + dp[i - 1][j - 1]", "1 + dp[i-1][j-1]", "dp[i - 1][j - 1] + 1"],
            explanation: "Matching characters extend the LCS of both shorter prefixes by 1: `1 + dp[i - 1][j - 1]`."
          }
        ],
        challenges: [
          {
            id: "u16-l3-ch1",
            shortTitle: "Coin Change",
            title: "Lab 16.3A: Coin Change (Minimum Coins)",
            shortGoal: "Compute minimum coins needed to make `amount`, or `-1` if impossible, via bottom-up DP.",
            promptHtml: `
              <p>Complete <code>public static int coinChange(int[] coins, int amount)</code> in <code>Main</code> using the guided bottom-up DP template. Return <code>0</code> for <code>amount == 0</code>, or <code>-1</code> if no combination makes <code>amount</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Initializing <code>dp</code> to <code>Integer.MAX_VALUE</code> overflows negative on <code>1 + dp[a - c]</code>—always use sentinel <code>amount + 1</code>!</li>
                  <li>Forgetting <code>dp[0] = 0</code> leaves every amount stuck at <code>amount + 1</code>, returning <code>-1</code> even when solvable!</li>
                  <li>Returning <code>dp[amount]</code> without checking <code>dp[amount] &gt; amount ? -1 : dp[amount]</code> returns <code>amount + 1</code> instead of <code>-1</code> for impossible inputs like <code>{2}, amount=3</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.Arrays;

public class Main {
    public static int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        // STEP 1: fill dp with sentinel (amount + 1) and set base case dp[0] = 0

        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                // STEP 2: if c <= a, minimize dp[a] with 1 + dp[a - c]

            }
        }
        // STEP 3: return -1 if dp[amount] > amount, else dp[amount]
        return -1;
    }

    public static void main(String[] args) {
        System.out.println(coinChange(new int[]{1, 3, 4}, 6));
    }
}`,
            hints: [
              "Initialize with `Arrays.fill(dp, amount + 1); dp[0] = 0;`.",
              "Inside the inner loop: `if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);`, and at the end return `dp[amount] > amount ? -1 : dp[amount];`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("{1,3,4} amount 6 -> 2", Main.coinChange(new int[]{1, 3, 4}, 6) == 2, 2, Main.coinChange(new int[]{1, 3, 4}, 6));
        check("{2} amount 3 -> -1", Main.coinChange(new int[]{2}, 3) == -1, -1, Main.coinChange(new int[]{2}, 3));
        check("amount 0 -> 0", Main.coinChange(new int[]{1, 5}, 0) == 0, 0, Main.coinChange(new int[]{1, 5}, 0));
    }
}`
          },
          {
            id: "u16-l3-ch2",
            shortTitle: "House Robber",
            title: "Lab 16.3B: House Robber (`O(1)` Space DP)",
            shortGoal: "Maximize sum of non-adjacent elements in `O(n)` time and `O(1)` space.",
            promptHtml: `
              <p>Implement <code>public static int rob(int[] nums)</code> returning the maximum total money you can rob without robbing two adjacent houses.</p>
              <p>Example: <code>{2, 7, 9, 3, 1}</code> &rarr; <code>12</code> (<code>2 + 9 + 1</code>).</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Summing only odd indices vs even indices fails on inputs like <code>{2, 1, 1, 2}</code> (best is <code>2 + 2 = 4</code>, skipping TWO houses in between!).</li>
                  <li>Updating <code>prev2 = prev1;</code> AFTER overwriting <code>prev1 = cur;</code> drops the old <code>prev1</code>—store <code>int cur = Math.max(prev1, prev2 + x);</code> first!</li>
                  <li>Handle empty arrays cleanly (returning <code>0</code> without indexing <code>nums[0]</code>).</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static int rob(int[] nums) {
        // TODO: rolling prev2, prev1 DP
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(rob(new int[]{2, 7, 9, 3, 1}));
    }
}`,
            hints: [
              "Approach: keep two rolling variables `int prev2 = 0, prev1 = 0;` representing best loot up to two houses ago and the previous house.",
              "For each house `int x : nums`: `int cur = Math.max(prev1, prev2 + x); prev2 = prev1; prev1 = cur;` and `return prev1;`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("{2,7,9,3,1} -> 12", Main.rob(new int[]{2, 7, 9, 3, 1}) == 12, 12, Main.rob(new int[]{2, 7, 9, 3, 1}));
        check("{1,2,3,1} -> 4", Main.rob(new int[]{1, 2, 3, 1}) == 4, 4, Main.rob(new int[]{1, 2, 3, 1}));
        check("empty -> 0", Main.rob(new int[]{}) == 0, 0, Main.rob(new int[]{}));
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u16-capstone",
      title: "Unit 16 Capstone: Backtracking, Intervals & DP",
      summary: "Synthesize backtracking snapshots, interval sorting + binary search, and bottom-up DP transitions.",
      objectives: [
        "Contrast backtracking (`O(2^n)`) vs DP (`O(n * W)`) suitability",
        "Verify interval overlap and bitmask invariants",
        "Build a Weighted Interval Schedule Maximizer"
      ],
      questions: [
        {
          id: "u16-cap-q1",
          type: "mcq",
          prompt: "You want to **count** the number of ways to climb `n = 40` stairs, vs **list all** valid `n = 5` parentheses strings. Which technique fits each?",
          options: [
            "Backtracking for both",
            "Dynamic Programming (`O(n)`) for counting `n = 40`; Backtracking for listing all valid strings",
            "DP for listing all strings; greedy for `n = 40`",
            "Binary search for both"
          ],
          answerIndex: 1,
          optionExplanations: [
            "Backtracking all `2^40` paths for `n = 40` triggers ~1 trillion states and times out immediately!",
            "Correct! Use DP when counting/optimizing over overlapping subproblems; use Backtracking when you must enumerate every valid configuration.",
            "DP counts the total number of ways efficiently, whereas *listing every individual valid string* requires backtracking!",
            "Neither counting stair climbs nor enumerating balanced parentheses searches a monotonic sorted array."
          ],
          explanation: "DP optimizes/counts overlapping subproblems; Backtracking enumerates all valid paths."
        },
        {
          id: "u16-cap-q2",
          type: "mcq",
          prompt: "Which sorting key guarantees non-overlapping greedy interval selection (maximum number of non-overlapping meetings)?",
          options: [
            "Sort by start time ascending",
            "Sort by **end time** ascending (`Integer.compare(a[1], b[1])`)",
            "Sort by duration descending",
            "Sort by start time descending"
          ],
          answerIndex: 1,
          optionExplanations: [
            "Trap: sorting by start time fails if an early long meeting like `[0, 100]` starts first and blocks 10 shorter meetings!",
            "Correct! Finishing earliest leaves the maximum remaining room for future meetings (classic Activity Selection).",
            "Sorting by longest duration picks giant meetings that crowd out everything else.",
            "Reverse start time misses non-overlapping earlier meetings unless framed carefully—standard greedy interval scheduling sorts by earliest end time."
          ],
          explanation: "For *Merge Intervals*, sort by start time; for *Max Non-Overlapping Intervals*, sort by end time!"
        },
        {
          id: "u16-cap-q3",
          type: "blank",
          prompt: "In `[1, 5]` and `[3, 8]`, what bitwise expression checks if bit `3` is set in `int mask` (`(mask & ____) != 0`)?",
          placeholder: "(1 << ...)",
          acceptedAnswers: ["(1 << 3)", "1 << 3", "8"],
          explanation: "`1 << 3` shifts `1` left 3 positions (`8` in decimal), isolating bit 3."
        }
      ],
      challenge: {
        id: "u16-cap-ch",
        shortTitle: "Weighted Interval DP",
        title: "Unit 16 Capstone Lab: Interval & DP Schedule Maximizer",
        shortGoal: "Combine interval sorting, binary search, and 1D DP to maximize total profit of non-overlapping jobs.",
        buildsOn: "Connects Unit 5",
        promptHtml: `
          <p>Given <code>int[][] jobs</code> where each job is <code>{start, end, profit}</code> (end exclusive, so <code>[1, 3]</code> and <code>[3, 5]</code> do NOT overlap), implement <code>Main.maxProfit(int[][] jobs)</code>:</p>
          <ol>
            <li>Sort jobs by <strong>start time</strong> ascending (<code>Integer.compare(a[0], b[0])</code>).</li>
            <li>For index <code>i</code> from <code>n - 1</code> down to <code>0</code>: either skip job <code>i</code> (<code>dp[i + 1]</code>) OR take job <code>i</code> + <code>dp[nextIndex]</code> where <code>nextIndex</code> is the first job with <code>start &gt;= jobs[i][1]</code> (found via Binary Search!).</li>
          </ol>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Binary searching over <code>[0..n-1]</code> instead of <code>[i + 1..n - 1]</code> or forgetting that touching endpoints (<code>start == prevEnd</code>) DO NOT overlap breaks <code>[1, 3] + [3, 6]</code>!</li>
              <li>Allocating <code>new int[n]</code> instead of <code>new int[n + 1]</code> throws <code>ArrayIndexOutOfBoundsException</code> when <code>dp[i + 1]</code> or <code>dp[n]</code> (after the last job) is read!</li>
              <li>Keep <code>lo = i + 1, hi = n</code> so when no later job fits, binary search returns <code>n</code> (and <code>dp[n] == 0</code> safely!).</li>
            </ul>
          </div>
        `,
        starterCode: `import java.util.Arrays;

public class Main {
    public static int maxProfit(int[][] jobs) {
        // TODO: sort by start time, fill dp[n..0] using binary search for next non-overlapping job
        return 0;
    }

    public static void main(String[] args) {
        int[][] jobs = {{1, 3, 50}, {2, 4, 10}, {3, 5, 40}, {3, 6, 70}};
        System.out.println(maxProfit(jobs)); // [1,3,50] + [3,6,70] = 120
    }
}`,
        hints: [
          "Helper `firstAtOrAfter(int[][] jobs, int targetStart, int lo)`: binary search in `[lo..n-1]` returning `n` if none found.",
          "`dp[i] = Math.max(dp[i + 1], jobs[i][2] + dp[nextIdx]);`"
        ],
        testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[][] j1 = {{1, 3, 50}, {2, 4, 10}, {3, 5, 40}, {3, 6, 70}};
        check("maxProfit == 120", Main.maxProfit(j1) == 120, 120, Main.maxProfit(j1));
        int[][] j2 = {{1, 2, 20}, {2, 3, 30}, {1, 3, 40}};
        check("two short beat one long (50 > 40)", Main.maxProfit(j2) == 50, 50, Main.maxProfit(j2));
    }
}`
      }
    }
  }
);
