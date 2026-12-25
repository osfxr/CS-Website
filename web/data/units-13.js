window.JAVA21_UNITS = window.JAVA21_UNITS || [];

window.JAVA21_UNITS.push(
  // =========================================================================
  // UNIT 13: GRAPH ALGORITHMS & CODING ASSESSMENT (OA) PATTERNS
  // =========================================================================
  {
    id: "u13",
    number: 13,
    title: "Graph Algorithms & OA Patterns",
    flashcards: [
      {
        id: "fc-u13-1",
        front: "When should you use Sliding Window vs. Prefix Sum + `HashMap` for subarray problems?",
        back: "Sliding Window works in `O(n)` / `O(1)` space when all values are non-negative (monotonic window sum). Prefix Sum + `HashMap` handles **negative numbers** in `O(n)` by checking `map.getOrDefault(sum - k, 0)`."
      },
      {
        id: "fc-u13-2",
        front: "In Grid BFS, WHEN must you mark a cell `visited[r][c] = true`?",
        back: "Mark visited **when enqueueing** (`offer`) into the Queue, NOT when polling! Marking on `poll` allows duplicate cells to enter the queue exponentially."
      },
      {
        id: "fc-u13-3",
        front: "Compare Kahn's Topological Sort vs. Dijkstra's Algorithm.",
        back: "Kahn's uses an `inDegree[]` array + `ArrayDeque` for unweighted DAG ordering (`O(V + E)`). Dijkstra uses a `PriorityQueue<int[]>` sorted by distance (`O((V + E) log V)`) for non-negative weighted shortest paths."
      }
    ],
    lessons: [
      {
        id: "u13-l1",
        code: "13.1",
        title: "Sliding Window, Prefix Sums & Monotonic Stacks",
        summary: "Turn quadratic `O(n^2)` subarray and next-greater problems into linear `O(n)` OA solutions using windows, prefix-sum maps, and monotonic `ArrayDeque` stacks.",
        objectives: [
          "Shrink variable sliding windows cleanly with `while` invariants",
          "Count subarrays summing to `k` with negatives via Prefix Sum + `HashMap`",
          "Solve Next Greater Element in `O(n)` using a monotonic stack"
        ],
        conceptHtml: `
          <h3>1. Fixed vs. Variable Sliding Window</h3>
          <p><strong>The Problem / Why It Exists:</strong> Testing every contiguous subarray <code>[i..j]</code> with nested loops takes <code>O(n^2)</code>—which times out immediately on <code>n = 100,000</code> coding assessment inputs.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> When a range condition is <strong>monotonic</strong> (adding elements can only grow a sum/count of duplicates, while removing from the left shrinks it), keep two pointers <code>left</code> and <code>right</code> enclosing a live window <code>[left..right]</code>. Each step moves <code>right</code> forward by 1; whenever the window breaks validity, increment <code>left</code> inside a <code>while</code> loop until valid again:</p>
<pre><code>s = "abca":
  [a]       right=0, left=0 (unique) -&gt; len 1
  [a b]     right=1, left=0 (unique) -&gt; len 2
  [a b c]   right=2, left=0 (unique) -&gt; len 3
   a [b c a] right=3 collides 'a' -&gt; shrink left to 1! -&gt; len 3</code></pre>
          <p>Because neither <code>left</code> nor <code>right</code> ever steps backward, total pointer moves across the entire loop are at most <code>2n</code> (strictly <strong>O(n)</strong>!).</p>
<pre><code class="language-java">Set&lt;Character&gt; win = new HashSet&lt;&gt;();
int left = 0, best = 0;
for (int right = 0; right &lt; s.length(); right++) {
    char c = s.charAt(right);
    while (win.contains(c)) win.remove(s.charAt(left++)); // WHY: shrink left until duplicate leaves
    win.add(c);
    best = Math.max(best, right - left + 1);               // WHY: inclusive length [left..right]
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>if (win.contains(c)) left++;</code> instead of <code>while</code> (only evicts ONE char even if the duplicate sits further right, leaving invalid duplicates inside!), or forgetting the <code>+ 1</code> in <code>right - left + 1</code>. <em>Right:</em> Shrink with <code>while</code> until the invariant is restored, then update <code>best</code>.</p>

          <h3>2. Prefix Sum + <code>HashMap</code> (When Negatives Break Sliding Window)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Suppose <code>nums = [3, -2, 5]</code> and <code>k = 3</code>. Because negative numbers exist, expanding <code>right</code> past <code>-2</code> actually <em>decreases</em> the sum and shrinking <code>left</code> past <code>-2</code> <em>increases</em> it—destroying Sliding Window's monotonic guarantee!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Any subarray <code>nums[L..R]</code> equals <code>prefixSum[R] - prefixSum[L - 1]</code>. So instead of sliding pointers, just walk once accumulating running <code>sum</code>: if we ever want a subarray ending here with sum <code>k</code>, we need an earlier prefix equal to <code>sum - k</code>! A <code>HashMap&lt;Integer, Integer&gt;</code> counts how many times each prefix sum occurred before index <code>R</code>:</p>
<pre><code>nums = [1, 1, 1], k = 2     freq = {0: 1}  (empty prefix before index 0 has sum 0!)
  x=1 -&gt; sum=1, need 1-2=-1 (0 matches),  freq={0:1, 1:1}
  x=1 -&gt; sum=2, need 2-2=0  (+1 match! [1,1]), freq={0:1, 1:1, 2:1}
  x=1 -&gt; sum=3, need 3-2=1  (+1 match! [1,1]), count = 2</code></pre>
<pre><code class="language-java">Map&lt;Integer, Integer&gt; freq = new HashMap&lt;&gt;();
freq.put(0, 1);                                  // WHY: counts subarrays starting at index 0
int sum = 0, count = 0;
for (int x : nums) {
    sum += x;
    count += freq.getOrDefault(sum - k, 0);      // WHY: check BEFORE recording current sum!
    freq.merge(sum, 1, Integer::sum);
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Forgetting <code>freq.put(0, 1)</code> (misses every valid subarray starting at index <code>0</code>!), OR calling <code>freq.merge(sum, ...)</code> <em>before</em> looking up <code>sum - k</code> (when <code>k == 0</code>, that falsely matches the empty subarray of length 0 against itself!). <em>Right:</em> Seed <code>(0 -&gt; 1)</code> before the loop and look up <code>sum - k</code> BEFORE updating <code>freq</code>.</p>

          <h3>3. Monotonic Stack (Next Greater Element in <code>O(n)</code>)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Finding the next warmer day or next larger price to the right of every element with a nested inner loop takes <code>O(n^2)</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Carry a stack of <strong>unresolved indices</strong> waiting for a larger value to arrive, kept strictly decreasing in value from bottom to top. The moment a larger <code>nums[i]</code> arrives, it answers every smaller waiting bar on top of the stack at once!</p>
<pre><code>nums = [2, 1, 4]:
  i=0 (2): stack=[0(2)]
  i=1 (1): 1 &lt; 2, keep waiting -&gt; stack=[1(1), 0(2)]
  i=2 (4): 4 &gt; nums[1]=1 -&gt; ans[1]=4!  4 &gt; nums[0]=2 -&gt; ans[0]=4!  stack=[2(4)]</code></pre>
<pre><code class="language-java">Deque&lt;Integer&gt; stack = new ArrayDeque&lt;&gt;();       // WHY: stores INDICES so we can fill ans[idx]
for (int i = 0; i &lt; nums.length; i++) {
    while (!stack.isEmpty() &amp;&amp; nums[i] &gt; nums[stack.peek()]) {
        ans[stack.pop()] = nums[i];              // WHY: nums[i] is first value &gt; nums[idx]
    }
    stack.push(i);
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Pushing element <em>values</em> onto the stack instead of <em>indices</em> (you won't know which index of <code>ans[]</code> to populate!), or using <code>&gt;=</code> instead of <code>&gt;</code> when strictly greater is required. <em>Right:</em> Store indices on the stack and fill <code>ans[stack.pop()] = nums[i]</code>.</p>
        `,
        stepper: {
          title: "Variable Sliding Window (`\"abca\"`, Longest Unique Substring)",
          code: `int left = 0, best = 0;
Set<Character> win = new HashSet<>();
for (int right = 0; right < s.length(); right++) {
    char c = s.charAt(right);
    while (win.contains(c)) {
        win.remove(s.charAt(left++));
    }
    win.add(c);
    best = Math.max(best, right - left + 1);
}`,
          steps: [
            { line: 8, vars: { right: "0 ('a')", left: "0", win: "{a}", best: "1" }, output: "", note: "`'a'` is new; add to `win`. Window `\"a\"`, `best = 1`." },
            { line: 8, vars: { right: "1 ('b')", left: "0", win: "{a, b}", best: "2" }, output: "", note: "`'b'` is new; window `\"ab\"`, `best = 2`." },
            { line: 8, vars: { right: "2 ('c')", left: "0", win: "{a, b, c}", best: "3" }, output: "", note: "`'c'` is new; window `\"abc\"`, `best = 3`." },
            { line: 6, vars: { right: "3 ('a')", left: "1", win: "{b, c}", best: "3" }, output: "", note: "`'a'` collides! `while` removes `s.charAt(0)='a'` and advances `left` to `1`." },
            { line: 9, vars: { right: "3 ('a')", left: "1", win: "{b, c, a}", best: "3" }, output: "", note: "Add `'a'` back; window `\"bca\"` (length 3), `best = 3`." }
          ]
        },
        examples: [
          {
            title: "Next Greater Element Using Monotonic `ArrayDeque`",
            code: `import java.util.*;

public class Main {
    static int[] nextGreater(int[] nums) {
        int[] ans = new int[nums.length];
        Arrays.fill(ans, -1);
        Deque<Integer> stack = new ArrayDeque<>(); // indices in decreasing value order
        for (int i = 0; i < nums.length; i++) {
            while (!stack.isEmpty() && nums[i] > nums[stack.peek()]) {
                ans[stack.pop()] = nums[i];
            }
            stack.push(i);
        }
        return ans;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(nextGreater(new int[]{2, 1, 2, 4, 3})));
    }
}`,
            predictPrompt: "Why is `nextGreater` `O(n)` despite the `while` loop inside the `for` loop?",
            expectedOutput: "[4, 2, 4, -1, -1]",
            explanation: "Step 1: `ans` starts filled with `-1`. `i=0 (2)`: stack empty -> push `0`. Step 2: `i=1 (1)`: `1 > nums[0]` is false -> push `1` (`stack=[1, 0]`). Step 3: `i=2 (2)`: `2 > nums[1]=1` pops `1` setting `ans[1]=2`; `2 > nums[0]=2` is false -> push `2` (`stack=[2, 0]`). Step 4: `i=3 (4)`: `4 > nums[2]=2` sets `ans[2]=4`, `4 > nums[0]=2` sets `ans[0]=4` -> push `3`. Step 5: `i=4 (3)`: push `4`. Indices `3, 4` never pop, keeping `-1`, yielding `[4, 2, 4, -1, -1]` in `<= 2n` total stack ops (`O(n)`)."
          }
        ],
        questions: [
          {
            id: "u13-l1-q1",
            type: "mcq",
            buildsOn: "Connects Unit 10",
            prompt: "In Prefix Sum + `HashMap` (`subarraySum(nums, k)`), why MUST we initialize `map.put(0, 1);` before the loop?",
            options: [
              "To avoid `NullPointerException` when `nums` is empty",
              "So a prefix ending at index `i` whose total equals `k` (`prefixSum - k == 0`) counts the subarray `[0..i]`",
              "Because `0` is always inside `nums`",
              "To prevent hash collisions"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`freq.getOrDefault(sum - k, 0)` already safely returns `0` for absent keys and never throws a `NullPointerException` on empty inputs.",
              "Correct! An empty prefix before index `0` has sum `0` once, matching any `[0..i]` whose sum equals `k`.",
              "`0` does not need to appear inside `nums`—`map.put(0, 1)` counts the empty prefix of zero elements BEFORE index `0`.",
              "Pre-inserting a key does not prevent hash collisions in `HashMap`."
            ],
            explanation: "`map.put(0, 1)` accounts for subarrays starting at index `0`."
          },
          {
            id: "u13-l1-q2",
            type: "mcq",
            prompt: "Why does the Sliding Window pattern FAIL on `nums = {3, -2, 5}` when counting subarrays summing to `k = 3`?",
            options: [
              "Negative numbers break monotonicity—expanding `right` can decrease the sum, and shrinking `left` can increase it",
              "Sliding window only works on Strings",
              "Java arrays cannot hold negative numbers",
              "Actually sliding window works fine"
            ],
            answerIndex: 0,
            optionExplanations: [
              "Correct! Use Prefix Sum + `HashMap` whenever negative numbers are present.",
              "Sliding window works cleanly on numeric arrays too—as long as all numbers are non-negative so adding increases and removing decreases the sum.",
              "Java primitive `int[]` arrays store negative integers seamlessly.",
              "Trap check: shrinking `left` past `-2` actually *increases* the window sum (and expanding past `-2` *decreases* it), breaking sliding window invariants!"
            ],
            explanation: "Sliding window requires monotonic window expansion/contraction."
          },
          {
            id: "u13-l1-q3",
            type: "mcq",
            buildsOn: "Connects Unit 9",
            prompt: "In a Monotonic Stack solving Next Greater Element, what do we store inside `ArrayDeque<Integer>`?",
            options: [
              "The element values directly",
              "The **indices** of unresolved elements so we can write `ans[idx] = nums[i]` when popped",
              "The prefix sums",
              "Pairs of `[min, max]`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "If you only push values (e.g. `2`), when `4` pops `2` later you won't know WHICH index in `ans[]` belonged to that `2` (especially with duplicate values)!",
              "Correct! Storing indices lets you access both `nums[idx]` and write `ans[idx]`.",
              "Prefix sums solve subarray-sum queries rather than tracking unresolved bar heights.",
              "`[min, max]` pairs aren't needed because the monotonic stack invariant already keeps elements ordered."
            ],
            explanation: "Storing indices in monotonic stacks/deques gives both value lookup and output index."
          },
          {
            id: "u13-l1-q4",
            type: "blank",
            prompt: "In a sliding window spanning indices `[left..right]` inclusive, what expression gives the current window length?",
            placeholder: "right ...",
            acceptedAnswers: ["right - left + 1"],
            explanation: "Inclusive range `[left..right]` contains `right - left + 1` elements."
          }
        ],
        challenges: [
          {
            id: "u13-l1-ch1",
            shortTitle: "Longest Unique Substr",
            title: "Lab 13.1A: Longest Substring Without Repeating Characters",
            shortGoal: "Find max length of a substring with all unique characters in `O(n)` using a sliding window.",
            buildsOn: "Connects Unit 10",
            promptHtml: `
              <p>Complete <code>public static int lengthOfLongestSubstring(String s)</code> in <code>Main</code> using the guided variable sliding-window template (<code>HashSet&lt;Character&gt;</code>).</p>
              <p>Examples: <code>"abcabcbb"</code> &rarr; <code>3</code>; <code>"bbbbb"</code> &rarr; <code>1</code>; <code>"pwwkew"</code> &rarr; <code>3</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Using <code>if (win.contains(c))</code> instead of <code>while (win.contains(c))</code> leaves earlier characters ahead of the duplicate inside the set!</li>
                  <li>Incrementing <code>left++</code> without calling <code>win.remove(s.charAt(left))</code> first forgets to evict the character leaving the window!</li>
                  <li>Forgetting <code>+ 1</code> in <code>right - left + 1</code> gives off-by-one lengths (returns <code>0</code> for <code>"b"</code> instead of <code>1</code>).</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

public class Main {
    public static int lengthOfLongestSubstring(String s) {
        Set<Character> win = new HashSet<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            // STEP 1: while win contains c, remove s.charAt(left) and increment left

            // STEP 2: add c into win

            // STEP 3: update best = Math.max(best, right - left + 1)

        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(lengthOfLongestSubstring("abcabcbb"));
    }
}`,
            hints: [
              "Inside the loop: `while (win.contains(c)) { win.remove(s.charAt(left)); left++; }`.",
              "Then `win.add(c); best = Math.max(best, right - left + 1);`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("abcabcbb -> 3", Main.lengthOfLongestSubstring("abcabcbb") == 3, 3, Main.lengthOfLongestSubstring("abcabcbb"));
        check("bbbbb -> 1", Main.lengthOfLongestSubstring("bbbbb") == 1, 1, Main.lengthOfLongestSubstring("bbbbb"));
        check("pwwkew -> 3", Main.lengthOfLongestSubstring("pwwkew") == 3, 3, Main.lengthOfLongestSubstring("pwwkew"));
        check("empty -> 0", Main.lengthOfLongestSubstring("") == 0, 0, Main.lengthOfLongestSubstring(""));
    }
}`
          },
          {
            id: "u13-l1-ch2",
            shortTitle: "Subarray Sum = K",
            title: "Lab 13.1B: Subarray Sum Equals K (Prefix Sum + `HashMap`)",
            shortGoal: "Count contiguous subarrays summing to `k` (including negative values) in `O(n)`.",
            buildsOn: "Connects Unit 10",
            promptHtml: `
              <p>Implement <code>public static int subarraySum(int[] nums, int k)</code> returning the total number of contiguous subarrays whose sum equals <code>k</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Forgetting <code>freq.put(0, 1)</code> before the loop misses every subarray starting at index <code>0</code>!</li>
                  <li>Calling <code>freq.merge(sum, 1, Integer::sum)</code> BEFORE reading <code>freq.getOrDefault(sum - k, 0)</code> breaks when <code>k == 0</code> (counting the current prefix itself!).</li>
                  <li>Sliding window does NOT work here because inputs include negatives like <code>[3, -2, 2, 1]</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

public class Main {
    public static int subarraySum(int[] nums, int k) {
        // TODO: prefixSum + HashMap seeded with (0 -> 1)
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(subarraySum(new int[]{1, 1, 1}, 2));
        System.out.println(subarraySum(new int[]{3, -2, 2, 1}, 3));
    }
}`,
            hints: [
              "Approach: keep `Map<Integer, Integer> freq = new HashMap<>(); freq.put(0, 1);`, `int sum = 0, count = 0;`.",
              "Inside the loop over `nums`: `sum += x; count += freq.getOrDefault(sum - k, 0); freq.merge(sum, 1, Integer::sum);` (order matters when `k == 0`!)."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("[1,1,1] k=2 -> 2", Main.subarraySum(new int[]{1, 1, 1}, 2) == 2, 2, Main.subarraySum(new int[]{1, 1, 1}, 2));
        check("[3,-2,2,1] k=3 -> 3", Main.subarraySum(new int[]{3, -2, 2, 1}, 3) == 3, 3, Main.subarraySum(new int[]{3, -2, 2, 1}, 3));
        check("[1,-1,0] k=0 -> 3", Main.subarraySum(new int[]{1, -1, 0}, 0) == 3, 3, Main.subarraySum(new int[]{1, -1, 0}, 0));
    }
}`
          }
        ]
      },
      {
        id: "u13-l2",
        code: "13.2",
        title: "Graphs: Adjacency Lists, Grid BFS/DFS & Cycle Detection",
        summary: "Represent sparse graphs with adjacency lists, traverse 2D grids with direction vectors, find shortest unweighted paths with BFS, and detect cycles.",
        objectives: [
          "Build adjacency lists (`List<List<Integer>>` or `Map<Integer, List<Integer>>`)",
          "Run 4-directional grid BFS/DFS using `int[][] DIRS`",
          "Detect cycles in undirected (`parent` tracking) vs. directed (3-color) graphs"
        ],
        conceptHtml: `
          <h3>1. Representing Graphs &amp; Implicit 2D Grids</h3>
          <p><strong>The Problem / Why It Exists:</strong> An adjacency matrix (<code>boolean[V][V]</code>) uses <code>O(V^2)</code> memory—so a road network with 100,000 intersections and 200,000 roads would need 10 billion booleans just to store empty zeroes!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Store only actual edges inside an <strong>Adjacency List</strong> (<code>List&lt;List&lt;Integer&gt;&gt;</code> or <code>Map&lt;Integer, List&lt;Integer&gt;&gt;</code>) taking just <code>O(V + E)</code> memory. On a 2D matrix/grid, you don't even build a neighbor list—each cell <code>(r, c)</code> connects implicitly to 4 neighbors via <code>DIRS</code>:</p>
<pre><code>Directed edges [[0,1], [1,2]]:      Undirected [0, 1] needs BOTH directions:
  adj[0] -&gt; [1]                      adj[0] -&gt; [1]
  adj[1] -&gt; [2]                      adj[1] -&gt; [0]</code></pre>
<pre><code class="language-java">List&lt;List&lt;Integer&gt;&gt; adj = new ArrayList&lt;&gt;();
for (int i = 0; i &lt; n; i++) adj.add(new ArrayList&lt;&gt;()); // WHY: 1 neighbor list per vertex 0..n-1
for (int[] e : edges) {
    adj.get(e[0]).add(e[1]);
    // adj.get(e[1]).add(e[0]);                           // WHY: uncomment ONLY if undirected!
}
static final int[][] DIRS = {{-1,0}, {1,0}, {0,-1}, {0,1}}; // WHY: clean 4-way grid offsets</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Adding both directions <code>u-&gt;v</code> and <code>v-&gt;u</code> on a <em>directed</em> dependency graph, or forgetting to reverse-guard <code>r &lt; 0 || r &gt;= R || c &lt; 0 || c &gt;= C</code> on grids. <em>Right:</em> Check grid bounds FIRST before reading <code>grid[r][c]</code>, and match edge direction carefully.</p>

          <h3>2. Grid DFS &amp; Connected Components (Flood Fill)</h3>
          <p><strong>The Problem / Why It Exists:</strong> How do you count separate islands of <code>'1'</code>s in a grid or connected clusters in a network without counting the same cell twice?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Scan every cell <code>(r, c)</code>. Whenever you hit unvisited land <code>'1'</code>, increment <code>islands++</code> and launch DFS to "sink" (mark visited / overwrite <code>'0'</code>) the entire connected landmass so future outer-loop steps skip it:</p>
<pre><code>1 1 0     hit (0,0) -&gt; islands=1, DFS sinks (0,0), (0,1), (1,0) -&gt; '0'
1 0 1     later outer loop hits (1,2) -&gt; islands=2, sinks (1,2)</code></pre>
<pre><code class="language-java">void dfs(char[][] g, int r, int c) {
    if (r &lt; 0 || r &gt;= g.length || c &lt; 0 || c &gt;= g[0].length || g[r][c] != '1') return;
    g[r][c] = '0';                                // WHY: mark visited BEFORE recursing so no cycle loops!
    for (int[] d : DIRS) dfs(g, r + d[0], c + d[1]);
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Marking <code>visited</code> <em>after</em> calling <code>dfs(...)</code> on neighbors (infinite <code>StackOverflowError</code> bouncing back and forth!). <em>Right:</em> Mark the current cell visited immediately upon entry.</p>

          <h3>3. Grid &amp; Graph BFS (Shortest Unweighted Path)</h3>
          <p><strong>The Problem / Why It Exists:</strong> DFS plunges greedily down the first corridor it sees—so it might find a 12-step detour around a maze when a 2-step route exists.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <strong>Breadth-First Search (BFS)</strong> drops a pebble in water: a FIFO Queue explores every node 1 hop away, then every node 2 hops away, then 3 hops away—so the <strong>first</strong> time BFS reaches the target, it is guaranteed to be a shortest path!</p>
<pre><code>Wave 0: (0,0) at dist=0
Wave 1: (1,0), (0,1) at dist=1
Wave 2: (1,1), (0,2) at dist=2  ... mark visited WHEN ENQUEUEING (offer), NOT on poll!</code></pre>
<pre><code class="language-java">Queue&lt;int[]&gt; q = new ArrayDeque&lt;&gt;();
vis[0][0] = true;                                 // WHY: mark BEFORE offer() so duplicates never enter queue!
q.offer(new int[]{0, 0, 0});                      // WHY: stores {row, col, distance}
while (!q.isEmpty()) {
    int[] cur = q.poll();
    if (cur[0] == R - 1 &amp;&amp; cur[1] == C - 1) return cur[2];
    for (int[] d : DIRS) {
        int nr = cur[0] + d[0], nc = cur[1] + d[1];
        if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; g[nr][nc] == 0 &amp;&amp; !vis[nr][nc]) {
            vis[nr][nc] = true;                   // WHY: prevents exponential duplicate enqueues!
            q.offer(new int[]{nr, nc, cur[2] + 1});
        }
    }
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Setting <code>vis[r][c] = true</code> <em>after</em> <code>q.poll()</code> instead of at <code>q.offer()</code> time (multiple neighbors enqueue the same shared corner cell over and over, causing exponential TLE blowup!). <em>Right:</em> Mark visited at enqueue time—no exceptions.</p>

          <h3>4. Cycle Detection: Undirected vs. Directed Graphs</h3>
          <p><strong>The Problem / Why It Exists:</strong> Detecting deadlocks or circular course prerequisites means finding cycles—yet the naive rule "seeing a visited neighbor = cycle" gives false positives on undirected edges AND on valid directed diamond DAGs!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Two different rules govern the two graph kinds:</p>
<pre><code>Undirected (0 -- 1): adj[0]=[1], adj[1]=[0]
  From 0 -&gt; 1, seeing 0 back in adj[1] is just parent=0! Cycle ONLY if visited neighbor != parent.

Directed Diamond DAG (0 -&gt; 1 -&gt; 2 AND 0 -&gt; 2): NO CYCLE!
  Need 3 states: 0=UNVISITED, 1=VISITING (on current active recursion stack), 2=DONE (finished).
  Hitting state 1 = back-edge CYCLE!   Hitting state 2 = safe already-finished DAG merge!</code></pre>
<pre><code class="language-java">boolean dfsDirected(int u, List&lt;List&lt;Integer&gt;&gt; adj, int[] state) {
    state[u] = 1;                                 // WHY: u is now active on recursion path
    for (int v : adj.get(u)) {
        if (state[v] == 1) return true;           // WHY: reached ancestor on active path -&gt; CYCLE!
        if (state[v] == 0 &amp;&amp; dfsDirected(v, adj, state)) return true;
    }
    state[u] = 2;                                 // WHY: u finished cleanly; safe for future cross-edges
    return false;
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Using a single <code>boolean[] visited</code> for a directed graph (reports a fake cycle on <code>0 -&gt; 1 -&gt; 2</code> + <code>0 -&gt; 2</code>!). <em>Right:</em> Pass <code>parent</code> for undirected cycles; use 3-color <code>state[n]</code> (<code>0, 1, 2</code>) for directed cycles.</p>
        `,
        stepper: {
          title: "Grid BFS Shortest Path (`2x3` Grid, `(0,0)` to `(1,2)`)",
          code: `Queue<int[]> q = new ArrayDeque<>();
q.offer(new int[]{0, 0, 0});
vis[0][0] = true;
while (!q.isEmpty()) {
    int[] cur = q.poll();
    if (cur[0] == tr && cur[1] == tc) return cur[2];
    for (int[] d : DIRS) { /* enqueue valid unvisited neighbors with dist+1 */ }
}`,
          steps: [
            { line: 3, vars: { queue: "[(0,0,d=0)]", visited: "(0,0)" }, output: "", note: "Enqueue start `(0,0)` at distance `0` and mark visited immediately." },
            { line: 7, vars: { polled: "(0,0,d=0)", queue: "[(1,0,d=1), (0,1,d=1)]" }, output: "", note: "Expand `(0,0)`: enqueue open neighbors `(1,0)` and `(0,1)` at `dist = 1`." },
            { line: 7, vars: { polled: "(1,0,d=1)", queue: "[(0,1,d=1), (1,1,d=2)]" }, output: "", note: "Expand `(1,0)`: `(0,0)` already visited; enqueue `(1,1)` at `dist = 2`." },
            { line: 7, vars: { polled: "(0,1,d=1)", queue: "[(1,1,d=2), (0,2,d=2)]" }, output: "", note: "Expand `(0,1)`: `(1,1)` already marked visited; enqueue `(0,2)` at `dist = 2`." },
            { line: 6, vars: { polled: "(1,1,d=2)", next: "(1,2,d=3)" }, output: "", note: "Expand `(1,1)`: enqueues target `(1,2,d=3)`. When polled, returns `3`!" }
          ]
        },
        examples: [
          {
            title: "Directed Graph Cycle Detection (3-Color DFS)",
            code: `import java.util.*;

public class Main {
    static boolean hasCycle(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) adj.get(e[0]).add(e[1]);

        int[] state = new int[n]; // 0=unvisited, 1=visiting, 2=done
        for (int i = 0; i < n; i++) {
            if (state[i] == 0 && dfsCycle(i, adj, state)) return true;
        }
        return false;
    }

    static boolean dfsCycle(int u, List<List<Integer>> adj, int[] state) {
        state[u] = 1;
        for (int v : adj.get(u)) {
            if (state[v] == 1) return true;
            if (state[v] == 0 && dfsCycle(v, adj, state)) return true;
        }
        state[u] = 2;
        return false;
    }

    public static void main(String[] args) {
        System.out.println("DAG: " + hasCycle(3, new int[][]{{0,1}, {1,2}, {0,2}}));
        System.out.println("Cyclic: " + hasCycle(3, new int[][]{{0,1}, {1,2}, {2,0}}));
    }
}`,
            predictPrompt: "Why doesn't edge `0 -> 2` after `0 -> 1 -> 2` trigger a false cycle?",
            expectedOutput: "DAG: false\nCyclic: true",
            explanation: "Step 1: `hasCycle(3, {{0,1}, {1,2}, {0,2}})` starts at `0`, sets `state[0]=1`, visits `1` (`state[1]=1`), visits `2` (`state[2]=1`). `2` has no outgoing edges, so `state[2]=2` and returns to `1` (`state[1]=2`), then back to `0`. Step 2: `0`'s next edge checks `2` and sees `state[2] == 2` (DONE, NOT on the active stack!), so no cycle -> returns `DAG: false`. Step 3: On `{{0,1}, {1,2}, {2,0}}`, `0` (`state=1`) -> `1` (`state=1`) -> `2` (`state=1`) checks edge `2 -> 0`, sees `state[0] == 1` (VISITING ancestor!), proving a cycle -> prints `Cyclic: true`."
          }
        ],
        questions: [
          {
            id: "u13-l2-q1",
            type: "mcq",
            prompt: "In Grid BFS, what bug occurs if you set `visited[r][c] = true` AFTER `q.poll()` instead of BEFORE `q.offer()`?",
            options: [
              "Throws `ArrayIndexOutOfBoundsException`",
              "The same cell gets added to the queue multiple times by different neighbors, causing `O(2^(R*C))` blowup / TLE",
              "BFS visits cells in DFS order",
              "Marks walls as visited"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Explicit row/col bounds checks still prevent `ArrayIndexOutOfBoundsException` either way.",
              "Correct! Two neighbors at distance `d` will both enqueue the shared cell `(r, c)` before either is polled.",
              "BFS still uses a FIFO queue (level order); it only wastes massive time and memory re-visiting the same cells.",
              "Wall values (`grid[nr][nc] == 1`) are filtered before enqueueing regardless of when `visited` is set."
            ],
            explanation: "Always mark `visited` at enqueue time in BFS."
          },
          {
            id: "u13-l2-q2",
            type: "mcq",
            prompt: "Why does DFS need a `parent` parameter when detecting cycles in an **undirected** graph?",
            options: [
              "To compute shortest paths",
              "Because every undirected edge `u -- v` appears in both `adj[u]` and `adj[v]`, so seeing the node you just came from is NOT a cycle",
              "Because undirected graphs have no `visited` array",
              "To avoid `NullPointerException`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "DFS finds *a* path (or cycle), not shortest paths—`parent` only stops DFS from stepping right back across the undirected edge it just walked.",
              "Correct! Only a visited neighbor `v != parent` proves a cycle in an undirected graph.",
              "You STILL need a `boolean[] visited` array; `parent` merely exempts the single node you came from on this step.",
              "Integer vertex IDs don't involve `null` references."
            ],
            explanation: "Skip the immediate `parent` edge when traversing undirected adjacency lists."
          },
          {
            id: "u13-l2-q3",
            type: "mcq",
            prompt: "Which algorithm guarantees the **shortest path** (fewest edges) in an **unweighted** graph?",
            options: ["DFS", "BFS", "Insertion Sort", "Union-Find"],
            answerIndex: 1,
            optionExplanations: [
              "DFS explores one branch all the way to a dead end before backtracking, so its first hit can be a much longer path.",
              "Correct! BFS expands level-by-level in exact hop distance.",
              "Insertion Sort sorts arrays and doesn't traverse graphs at all.",
              "Union-Find (DSU) checks whether two nodes are connected, without computing shortest paths."
            ],
            explanation: "BFS finds shortest paths in unweighted graphs in `O(V + E)`."
          },
          {
            id: "u13-l2-q4",
            type: "blank",
            prompt: "In 3-state directed cycle detection (`0 = unvisited, 1 = visiting, 2 = done`), seeing a neighbor with which state proves a cycle?",
            placeholder: "integer (0, 1, or 2)",
            acceptedAnswers: ["1", "visiting"],
            caseSensitive: false,
            explanation: "State `1` means the neighbor is currently on the active DFS recursion stack (a back-edge)."
          }
        ],
        challenges: [
          {
            id: "u13-l2-ch1",
            shortTitle: "Number of Islands",
            title: "Lab 13.2A: Number of Islands (Grid DFS)",
            shortGoal: "Count connected `'1'` land components in a 2D `char[][]` grid.",
            buildsOn: "Connects Unit 5 & 8",
            promptHtml: `
              <p>Complete <code>public static int numIslands(char[][] grid)</code> in <code>Main</code> (<code>'1'</code> = land, <code>'0'</code> = water, 4-directional adjacency) using the guided Grid DFS template to flood-fill each discovered island cleanly.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Checking <code>grid[r][c] == '1'</code> BEFORE bounds checks (<code>r &lt; 0 || r &gt;= grid.length || ...</code>) throws <code>ArrayIndexOutOfBoundsException</code>! Always put bounds checks first.</li>
                  <li>Forgetting <code>grid[r][c] = '0'</code> before recursing causes infinite recursion (<code>StackOverflowError</code>) bouncing between two adjacent land cells!</li>
                  <li>Only move 4-directionally (up/down/left/right)—diagonals do NOT connect islands (<code>{'1','0','1'},{'0','1','0'}</code> is 3 islands).</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static int numIslands(char[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                // STEP 1: if grid[r][c] == '1', increment count and call dfs(grid, r, c)

            }
        }
        return count;
    }

    private static void dfs(char[][] grid, int r, int c) {
        // STEP 2: return if out of bounds OR grid[r][c] != '1'

        // STEP 3: sink cell (grid[r][c] = '0') and recurse in 4 directions (r+/-1, c+/-1)

    }

    public static void main(String[] args) {
        char[][] g = {
            {'1','1','0','0'},
            {'1','0','0','1'},
            {'0','0','1','1'}
        };
        System.out.println(numIslands(g));
    }
}`,
            hints: [
              "In `numIslands`: `if (grid[r][c] == '1') { count++; dfs(grid, r, c); }`.",
              "In `dfs`: `if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] != '1') return; grid[r][c] = '0';` then call `dfs` on `(r-1,c)`, `(r+1,c)`, `(r,c-1)`, `(r,c+1)`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        char[][] g = {{'1','1','0','0'}, {'1','0','0','1'}, {'0','0','1','1'}};
        check("2 islands", Main.numIslands(g) == 2, 2, Main.numIslands(g));
        char[][] g2 = {{'1','0','1'}, {'0','1','0'}};
        check("3 diagonal islands", Main.numIslands(g2) == 3, 3, Main.numIslands(g2));
    }
}`
          },
          {
            id: "u13-l2-ch2",
            shortTitle: "Grid Shortest Path",
            title: "Lab 13.2B: Shortest Path in Binary Grid (BFS)",
            shortGoal: "Find shortest 4-directional path length from `(0, 0)` to `(R-1, C-1)` avoiding `1` obstacles.",
            buildsOn: "Connects Unit 9",
            promptHtml: `
              <p>Implement <code>public static int shortestPath(int[][] grid)</code> where <code>0</code> = open cell and <code>1</code> = wall. Return the minimum number of <strong>steps</strong> (edges) from <code>(0, 0)</code> to <code>(R - 1, C - 1)</code> moving 4-directionally, or <code>-1</code> if blocked or unreachable (a 1x1 open grid returns <code>0</code> steps).</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Forgetting to check if <code>grid[0][0] == 1 || grid[R - 1][C - 1] == 1</code> misses immediately blocked starts/goals!</li>
                  <li>Returning cell count (5) instead of <strong>edge steps</strong> (4): enqueue <code>(0, 0)</code> with distance <code>0</code> so a <code>1x1</code> open grid returns <code>0</code>.</li>
                  <li>Remember to mark <code>vis[nr][nc] = true</code> <em>before</em> <code>q.offer(...)</code>!</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

public class Main {
    public static int shortestPath(int[][] grid) {
        // TODO: guard start/end == 1, run BFS with Queue<int[]> {r, c, dist}
        return -1;
    }

    public static void main(String[] args) {
        int[][] g = {{0,0,0}, {1,1,0}, {0,0,0}};
        System.out.println(shortestPath(g)); // 4 steps
    }
}`,
            hints: [
              "If `grid[0][0] == 1 || grid[R-1][C-1] == 1` return `-1`.",
              "Mark `boolean[][] vis = new boolean[R][C]` at enqueue time (`vis[nr][nc] = true; q.offer(...);`)."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[][] g = {{0,0,0}, {1,1,0}, {0,0,0}};
        check("3x3 detour == 4", Main.shortestPath(g) == 4, 4, Main.shortestPath(g));
        int[][] blocked = {{0,1}, {1,0}};
        check("blocked == -1", Main.shortestPath(blocked) == -1, -1, Main.shortestPath(blocked));
        int[][] one = {{0}};
        check("1x1 open == 0", Main.shortestPath(one) == 0, 0, Main.shortestPath(one));
    }
}`
          }
        ]
      },
      {
        id: "u13-l3",
        code: "13.3",
        title: "Topological Sort, Union-Find (DSU) & Dijkstra's Algorithm",
        summary: "Order dependencies with Kahn's algorithm, merge connected components dynamically with Disjoint Set Union, and compute weighted shortest paths with Dijkstra.",
        objectives: [
          "Implement Kahn's BFS Topological Sort and detect dependency cycles",
          "Implement Disjoint Set Union (`find` with path compression + `union` by rank)",
          "Implement Dijkstra's Algorithm using `PriorityQueue<int[]>`"
        ],
        conceptHtml: `
          <h3>1. Kahn's Topological Sort (<code>O(V + E)</code>)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Suppose Course 3 depends on Course 1 and Course 2, and both depend on Course 0. How do you compute a valid build/course order where every prerequisite comes before its dependents—AND immediately detect impossible circular dependencies?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Count how many prerequisites each node still waits on (<code>inDegree[v]</code>). Only tasks with <code>inDegree == 0</code> are unlocked right now! Put unlocked tasks into an <code>ArrayDeque</code>; each time you finish one, cross it off every dependent neighbor's checklist (<code>--inDegree[v]</code>), enqueueing neighbors that drop to <code>0</code>:</p>
<pre><code>Prereqs 0-&gt;1, 0-&gt;2, 1-&gt;3, 2-&gt;3:   inDegree = [0, 1, 1, 2]
  Queue starts [0] -&gt; finish 0 (dec 1, 2 to 0!) -&gt; Queue [1, 2]
  -&gt; finish 1 (dec 3 to 1) -&gt; finish 2 (dec 3 to 0!) -&gt; Queue [3] -&gt; [0, 1, 2, 3]</code></pre>
<pre><code class="language-java">while (!q.isEmpty()) {
    int u = q.poll();
    order.add(u);
    for (int v : adj.get(u)) {
        if (--inDegree[v] == 0) q.offer(v); // WHY: all prerequisites of v are now satisfied!
    }
}
// WHY: if order.size() &lt; n, remaining nodes stay locked in a cycle!</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Wiring edge direction backwards (<code>course -&gt; prereq</code> instead of <code>prereq -&gt; course</code>), or returning the partial <code>order</code> list when a cycle exists (<code>order.size() &lt; n</code>). <em>Right:</em> Check <code>order.size() == n ? order : List.of()</code>.</p>

          <h3>2. Disjoint Set Union / Union-Find (<code>~O(1)</code> Amortized)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Checking "are computers A and B in the same network cluster yet?" as edges stream in dynamically would take <code>O(V)</code> BFS every time—way too slow for thousands of edge additions!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Represent each cluster as a miniature tree pointing up to one <strong>root representative</strong> (<code>parent[i] = i</code> initially). Calling <code>find(x)</code> walks up to the root and rewires visited nodes directly to the root (<strong>path compression</strong>), while <code>union(a, b)</code> attaches the shallower tree under the taller root (<strong>union by rank</strong>):</p>
<pre><code>parent: 0 &lt;- 1 &lt;- 2     find(2) compresses path so parent[2] points directly to 0!
union(a, b): if find(a) == find(b) -&gt; ALREADY CONNECTED (adding edge forms a cycle!)</code></pre>
<pre><code class="language-java">int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]); // WHY: path compression flattens tree!
    return parent[x];
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>if (parent[a] == parent[b])</code> instead of <code>find(a) == find(b)</code> (intermediate parents may differ even inside the same tree!), or skipping <code>parent[i] = i</code> initialization. <em>Right:</em> Always call <code>find()</code> before comparing or merging components.</p>

          <h3>3. Dijkstra's Shortest Path (<code>O((V + E) log V)</code>)</h3>
          <p><strong>The Problem / Why It Exists:</strong> BFS minimizes <em>edge count</em>, so it wrongly picks a 1-hop highway costing <code>500</code> over a 2-hop shortcut costing <code>2 + 1 = 3</code>!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Track best known cost <code>dist[v]</code> (initially infinity, <code>dist[src] = 0</code>) and pick the closest unsettled node next from a min-heap <code>PriorityQueue&lt;int[]&gt;</code> storing <code>{node, costSoFar}</code>. Since Java's <code>PriorityQueue</code> has no fast <code>decreaseKey</code>, simply push the improved <code>{v, newCost}</code> and lazily discard stale entries when popped:</p>
<pre><code>dist = [0, INF, INF]   pq = [(0, d=0)]
pop (0, d=0) -&gt; relax 0-&gt;2 (d=2), 0-&gt;1 (d=5) -&gt; pq = [(2,2), (1,5)]
pop (2, d=2) -&gt; relax 2-&gt;1 (2+1=3 &lt; 5!)       -&gt; push (1,3)!  (stale (1,5) skipped later!)</code></pre>
<pre><code class="language-java">PriorityQueue&lt;int[]&gt; pq = new PriorityQueue&lt;&gt;((a, b) -&gt; Integer.compare(a[1], b[1]));
pq.offer(new int[]{src, 0});
while (!pq.isEmpty()) {
    int[] cur = pq.poll();
    int u = cur[0], d = cur[1];
    if (d &gt; dist[u]) continue;                    // WHY: skip outdated duplicate heap entry!
    for (int[] edge : adj.get(u)) {
        if (d + edge[1] &lt; dist[edge[0]]) {
            dist[edge[0]] = d + edge[1];
            pq.offer(new int[]{edge[0], dist[edge[0]]});
        }
    }
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Omitting <code>if (d &gt; dist[u]) continue;</code> (re-relaxes slow stale entries repeatedly), OR calling <code>pq.remove(...)</code> (<code>O(n)</code> scan!) instead of lazy skipping, OR using Dijkstra with negative edge weights. <em>Right:</em> Ensure weights <code>&gt;= 0</code>, compare costs with <code>Integer.compare</code>, and keep the <code>if (d &gt; dist[u]) continue;</code> guard.</p>
        `,
        examples: [
          {
            title: "Disjoint Set Union (Path Compression + Union by Rank)",
            code: `public class Main {
    static class DSU {
        int[] parent, rank;
        DSU(int n) {
            parent = new int[n]; rank = new int[n];
            for (int i = 0; i < n; i++) parent[i] = i;
        }
        int find(int x) {
            if (parent[x] != x) parent[x] = find(parent[x]);
            return parent[x];
        }
        boolean union(int a, int b) {
            int ra = find(a), rb = find(b);
            if (ra == rb) return false;
            if (rank[ra] < rank[rb]) parent[ra] = rb;
            else if (rank[ra] > rank[rb]) parent[rb] = ra;
            else { parent[rb] = ra; rank[ra]++; }
            return true;
        }
    }

    public static void main(String[] args) {
        DSU dsu = new DSU(4);
        System.out.println("merge 0-1: " + dsu.union(0, 1));
        System.out.println("merge 1-2: " + dsu.union(1, 2));
        System.out.println("merge 0-2 (cycle!): " + dsu.union(0, 2));
    }
}`,
            predictPrompt: "Why does `dsu.union(0, 2)` return `false`?",
            expectedOutput: "merge 0-1: true\nmerge 1-2: true\nmerge 0-2 (cycle!): false",
            explanation: "Step 1: Initially `parent = [0, 1, 2, 3]` and all ranks are `0`. Step 2: `dsu.union(0, 1)` finds `find(0)=0`, `find(1)=1` (different components), sets `parent[1] = 0`, `rank[0] = 1`, and returns `true`. Step 3: `dsu.union(1, 2)` finds `find(1)=0`, `find(2)=2` (rank 0 < rank 1), sets `parent[2] = 0`, returns `true`. Step 4: `dsu.union(0, 2)` sees `find(0) == 0 == find(2)`—they are already connected, so connecting `(0, 2)` creates a cycle and returns `false`."
          }
        ],
        questions: [
          {
            id: "u13-l3-q1",
            type: "mcq",
            prompt: "After running Kahn's Topological Sort on `n` vertices, how do you know the graph contained a dependency **cycle**?",
            options: [
              "`inDegree[0] > 0`",
              "The output list contains fewer than `n` vertices (`order.size() < n`)",
              "The queue had > 1 element at the start",
              "`inDegree` contains a negative number"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Node `0` could legitimately depend on another course in an acyclic schedule (`1 -> 0` gives `inDegree[0] == 1`)—having an initial `inDegree > 0` is normal.",
              "Correct! Nodes inside or blocked by a cycle never reach `inDegree == 0`, so fewer than `n` nodes are processed.",
              "Having multiple 0-prerequisite starting courses (like Course 0 and Course 4 both open on Day 1) is completely valid in a DAG.",
              "`inDegree[v]` starts `>= 0` and only decrements while `> 0` before reaching `0`, so it never becomes negative."
            ],
            explanation: "If `order.size() != n`, at least one cycle blocked the remaining nodes."
          },
          {
            id: "u13-l3-q2",
            type: "mcq",
            prompt: "In Dijkstra's algorithm, why can't it handle **negative** edge weights reliably?",
            options: [
              "`PriorityQueue` throws on negative integers",
              "Dijkstra assumes once a node is popped as minimum distance, no later path via other nodes can reduce its distance—which negative edges violate!",
              "Negative weights cause `StackOverflowError`",
              "Actually Dijkstra works on negative weights as long as there are no cycles"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`PriorityQueue` compares integers naturally (including negatives) without throwing any exception.",
              "Correct! Greedy finalization breaks when a negative edge later lowers an already-popped node's distance (use Bellman-Ford instead).",
              "Standard Dijkstra uses an iterative `while (!pq.isEmpty())` loop rather than recursion, so it cannot overflow the call stack.",
              "Trap: even a simple 3-node acyclic graph (`0->1` cost 5, `0->2` cost 2, `1->2` cost -10) pops `2` at cost 2 before discovering `0->1->2` costs `-5`!"
            ],
            explanation: "Dijkstra requires all edge weights `>= 0`."
          },
          {
            id: "u13-l3-q3",
            type: "mcq",
            prompt: "In Dijkstra using a Java `PriorityQueue<int[]>`, why do we write `if (d > dist[u]) continue;` right after `int[] cur = pq.poll();`?",
            options: [
              "To skip nodes with distance 0",
              "Because Java's `PriorityQueue` lacks `O(log n)` `decreaseKey`, so we push improved entries and ignore stale outdated ones when popped",
              "To prevent `NullPointerException`",
              "To sort edges in reverse"
            ],
            answerIndex: 1,
            optionExplanations: [
              "At the source node, `d == 0` AND `dist[src] == 0`, so `d > dist[u]` is false and does NOT skip the source!",
              "Correct! Lazy deletion (`if (d > dist[u]) continue;`) keeps Dijkstra `O((V + E) log V)` cleanly without `pq.remove(...)` (`O(n)`).",
              "All pushed tuples `new int[]{v, dist[v]}` are non-null 2-element arrays.",
              "A min-heap always keeps smallest distances first regardless of this `continue` check."
            ],
            explanation: "Never call `pq.remove()` inside Dijkstra (`O(V)`); use lazy skipping with `if (d > dist[u]) continue;`."
          },
          {
            id: "u13-l3-q4",
            type: "blank",
            prompt: "What DSU optimization sets `parent[x] = find(parent[x])` during `find(x)` so future lookups flatten to near `O(1)`?",
            placeholder: "two words",
            acceptedAnswers: ["path compression"],
            caseSensitive: false,
            explanation: "Path compression flattens parent pointers directly toward the component root."
          }
        ],
        challenges: [
          {
            id: "u13-l3-ch1",
            shortTitle: "Course Schedule",
            title: "Lab 13.3A: Course Schedule Topological Order (Kahn's)",
            shortGoal: "Return a valid topological order of `0..numCourses-1`, or empty list if a cycle exists.",
            buildsOn: "Connects Unit 9",
            promptHtml: `
              <p>Complete <code>public static List&lt;Integer&gt; findOrder(int numCourses, int[][] prereqs)</code> using the guided Kahn's BFS template where each pair <code>[course, pre]</code> means <code>pre &rarr; course</code> (must take <code>pre</code> before <code>course</code>). Return any valid order of length <code>numCourses</code>, or <code>List.of()</code> if impossible.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Reversed edge trap: <code>[course, pre]</code> means <code>adj.get(pre).add(course)</code> and <code>inDegree[course]++</code> (<code>p[1] &rarr; p[0]</code>), NOT <code>p[0] &rarr; p[1]</code>!</li>
                  <li>Returning partial <code>order</code> when a cycle exists (<code>[0,1],[1,0]</code> returns <code>[]</code> or partial)—only return <code>order</code> if <code>order.size() == numCourses</code>, otherwise return <code>List.of()</code>!</li>
                  <li>Forgetting to push ALL initial nodes with <code>inDegree[i] == 0</code> (not just node <code>0</code>).</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

public class Main {
    public static List<Integer> findOrder(int numCourses, int[][] prereqs) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        int[] inDegree = new int[numCourses];
        for (int[] p : prereqs) {
            // STEP 1: add directed edge p[1] -> p[0] and increment inDegree[p[0]]

        }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) {
            if (inDegree[i] == 0) q.offer(i);
        }
        List<Integer> order = new ArrayList<>();
        while (!q.isEmpty()) {
            int u = q.poll();
            order.add(u);
            // STEP 2: decrement inDegree[v] for each neighbor v of u; enqueue if == 0

        }
        // STEP 3: return order if all numCourses scheduled, else List.of()
        return List.of();
    }

    public static void main(String[] args) {
        System.out.println(findOrder(4, new int[][]{{1,0}, {2,0}, {3,1}, {3,2}}));
    }
}`,
            hints: [
              "Edge direction: `adj.get(p[1]).add(p[0]); inDegree[p[0]]++;`.",
              "Return `order.size() == numCourses ? order : List.of();`."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[][] p1 = {{1,0}, {2,0}, {3,1}, {3,2}};
        var r1 = Main.findOrder(4, p1);
        check("valid order size 4 starts 0 ends 3", r1.size() == 4 && r1.get(0) == 0 && r1.get(3) == 3, "[0, ..., 3]", r1);
        int[][] cyc = {{1,0}, {0,1}};
        check("cycle -> empty list", Main.findOrder(2, cyc).isEmpty(), "[]", Main.findOrder(2, cyc));
    }
}`
          },
          {
            id: "u13-l3-ch2",
            shortTitle: "Network Delay",
            title: "Lab 13.3B: Network Delay Time (Dijkstra's Algorithm)",
            shortGoal: "Compute shortest weighted path distances from source node `k` (`1..n`) using `PriorityQueue`.",
            buildsOn: "Connects Unit 10",
            promptHtml: `
              <p>Given <code>n</code> nodes labeled <code>1..n</code>, directed weighted edges <code>times[i] = {u, v, w}</code> (<code>w &ge; 0</code>), and start node <code>k</code>, implement <code>Main.networkDelayTime(int[][] times, int n, int k)</code> returning the time for ALL <code>n</code> nodes to receive the signal (max of shortest distances), or <code>-1</code> if any node is unreachable.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>1-indexed nodes (<code>1..n</code>): allocate size <code>n + 1</code> for <code>adj</code> and <code>dist</code>, and scan ONLY <code>1..n</code> when finding the maximum (never include unused <code>dist[0] = Integer.MAX_VALUE</code>!).</li>
                  <li>Integer overflow trap: avoid <code>d + w</code> if <code>dist[u] == Integer.MAX_VALUE</code> (won't happen when popping from <code>pq</code> seeded at <code>{k, 0}</code>, as long as you check <code>if (d &gt; dist[u]) continue;</code>).</li>
                  <li>Remember to compare heap entries via <code>Integer.compare(a[1], b[1])</code>, NOT <code>a[1] - b[1]</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

public class Main {
    public static int networkDelayTime(int[][] times, int n, int k) {
        // TODO: build weighted adj list, run Dijkstra with PriorityQueue<int[]>
        return -1;
    }

    public static void main(String[] args) {
        int[][] times = {{2,1,1}, {2,3,1}, {3,4,1}};
        System.out.println(networkDelayTime(times, 4, 2)); // 2
    }
}`,
            hints: [
              "Use `PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));`.",
              "After Dijkstra finishes, take the max over `dist[1..n]`; if any `dist[i] == Integer.MAX_VALUE`, return `-1`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[][] t1 = {{2,1,1}, {2,3,1}, {3,4,1}};
        check("4 nodes from 2 -> 2", Main.networkDelayTime(t1, 4, 2) == 2, 2, Main.networkDelayTime(t1, 4, 2));
        int[][] t2 = {{1,2,1}};
        check("unreachable -> -1", Main.networkDelayTime(t2, 2, 2) == -1, -1, Main.networkDelayTime(t2, 2, 2));
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u13-capstone",
      title: "Unit 13 Capstone: Graph Algorithms & OA Patterns",
      summary: "Integrate sliding windows, graph traversals, topological ordering, DSU, and weighted shortest paths.",
      objectives: [
        "Select the optimal OA pattern by constraints (negatives, weights, DAG)",
        "Trace DSU and Dijkstra invariants",
        "Build a Delivery Route & Dependency Scheduler"
      ],
      questions: [
        {
          id: "u13-cap-q1",
          type: "mcq",
          prompt: "Match the problem to its optimal `O` algorithm: (1) Subarray sum = `k` with negative values; (2) Unweighted grid shortest path; (3) Weighted non-negative shortest path.",
          options: [
            "(1) Sliding Window, (2) DFS, (3) Kahn's",
            "(1) Prefix Sum + `HashMap`, (2) Grid BFS, (3) Dijkstra with `PriorityQueue`",
            "(1) Monotonic Stack, (2) Union-Find, (3) Prim's",
            "(1) Prefix Sum + `HashMap`, (2) Grid DFS, (3) Kahn's"
          ],
          answerIndex: 1,
          optionExplanations: [
            "Sliding window breaks whenever negative numbers exist, DFS does not guarantee shortest paths in unweighted graphs, and Kahn's doesn't compute weighted edge costs.",
            "Correct! Prefix Sum handles negatives (`O(n)`), BFS handles unweighted shortest paths (`O(R*C)`), Dijkstra handles weighted non-negative paths (`O((V+E) log V)`).",
            "None of the three problems match: Monotonic Stack finds next-greater elements, DSU checks connectivity (not path length), and Prim's builds MSTs rather than single-pair shortest paths.",
            "Even though (1) is right, DFS cannot find shortest paths and Kahn's topological sort ignores edge weights."
          ],
          explanation: "Recognizing constraints (negatives, unweighted vs weighted) immediately picks the right pattern."
        },
        {
          id: "u13-cap-q2",
          type: "blank",
          prompt: "In an undirected graph with `n` vertices and `m` edges, if `dsu.union(u, v)` returns `false` (already connected), what graph feature was just detected?",
          placeholder: "one word",
          acceptedAnswers: ["cycle", "a cycle"],
          caseSensitive: false,
          explanation: "Connecting two vertices already in the same DSU component creates a cycle."
        }
      ],
      challenge: {
        id: "u13-cap-ch",
        shortTitle: "Route & Dependency",
        title: "Unit 13 Capstone Lab: Delivery Route & Dependency Scheduler",
        shortGoal: "Verify prerequisite build order via Kahn's Topological Sort AND find cheapest weighted delivery cost via Dijkstra.",
        promptHtml: `
          <p>Implement two methods in <code>Main</code> (nodes <code>0..n-1</code>):</p>
          <ol>
            <li><code>public static boolean canCompleteAll(int n, int[][] deps)</code>: returns <code>true</code> iff all dependency pairs <code>[task, prereq]</code> form a cycle-free DAG (Kahn's algorithm).</li>
            <li><code>public static int cheapestRoute(int n, int[][] routes, int src, int dst)</code>: each route is <code>{u, v, cost}</code> (directed, <code>cost &ge; 0</code>). Return minimum cost from <code>src</code> to <code>dst</code> using Dijkstra (<code>PriorityQueue</code>), or <code>-1</code> if unreachable.</li>
          </ol>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>In <code>canCompleteAll</code>, wire <code>prereq &rarr; task</code> (<code>d[1] &rarr; d[0]</code>), and return <code>done == n</code> (counting polled nodes from Kahn's queue).</li>
              <li>In <code>cheapestRoute</code>, returning early inside the <code>for (int[] edge : adj.get(u))</code> neighbor-relaxation loop can return a suboptimal route! Only early-exit when <code>u == dst</code> is <strong>popped</strong> from the min-heap!</li>
              <li>Wait—watch directed vs. undirected: <code>routes</code> are <em>directed</em> (<code>u &rarr; v</code> only), so route <code>3 &rarr; 0</code> is unreachable (<code>-1</code>) in the test!</li>
            </ul>
          </div>
        `,
        starterCode: `import java.util.*;

public class Main {
    public static boolean canCompleteAll(int n, int[][] deps) {
        // TODO: Kahn's topological sort cycle check
        return false;
    }

    public static int cheapestRoute(int n, int[][] routes, int src, int dst) {
        // TODO: Dijkstra shortest path from src to dst
        return -1;
    }

    public static void main(String[] args) {
        System.out.println(canCompleteAll(3, new int[][]{{1,0}, {2,1}}));
        System.out.println(cheapestRoute(4, new int[][]{{0,1,5}, {0,2,2}, {2,1,1}, {1,3,3}}, 0, 3));
    }
}`,
        hints: [
          "In `canCompleteAll`: track `done = 0` as you poll 0-inDegree nodes in Kahn's BFS (`p[1] -> p[0]`), and return `done == n`.",
          "In `cheapestRoute`: use a min-heap `PriorityQueue<int[]>((a, b) -> Integer.compare(a[1], b[1]))`; when `cur[0] == dst` is popped, return `cur[1]` immediately (skip stale entries with `if (cur[1] > dist[cur[0]]) continue;`)."
        ],
        testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("DAG true", Main.canCompleteAll(3, new int[][]{{1,0}, {2,1}}), true, Main.canCompleteAll(3, new int[][]{{1,0}, {2,1}}));
        check("Cycle false", !Main.canCompleteAll(3, new int[][]{{1,0}, {2,1}, {0,2}}), false, Main.canCompleteAll(3, new int[][]{{1,0}, {2,1}, {0,2}}));
        int[][] routes = {{0,1,5}, {0,2,2}, {2,1,1}, {1,3,3}};
        check("0->2->1->3 == 6", Main.cheapestRoute(4, routes, 0, 3) == 6, 6, Main.cheapestRoute(4, routes, 0, 3));
        check("unreachable -> -1", Main.cheapestRoute(4, routes, 3, 0) == -1, -1, Main.cheapestRoute(4, routes, 3, 0));
    }
}`
      }
    }
  }
);