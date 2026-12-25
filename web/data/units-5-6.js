window.JAVA21_UNITS = window.JAVA21_UNITS || [];

window.JAVA21_UNITS.push(
  // =========================================================================
  // UNIT 5: ARRAYS, 2D MATRICES & SEARCHING/SORTING
  // =========================================================================
  {
    id: "u5",
    number: 5,
    title: "Arrays, 2D Matrices & Searching/Sorting",
    flashcards: [
      {
        id: "fc-u5-1",
        front: "Why does `int[] b = a;` create an alias rather than a copy, and how do you create an independent copy?",
        back: "`b = a` copies only the heap reference, so `b[0] = 9` mutates `a[0]`. Use `Arrays.copyOf(a, a.length)` (or `a.clone()`) to allocate a separate array."
      },
      {
        id: "fc-u5-2",
        front: "Compare the time complexity of Linear Search vs Binary Search, and state Binary Search's precondition.",
        back: "Linear search checks every element (`O(n)`) on any array. Binary search halves the search space each step (`O(log n)`), but ONLY works on a **sorted** array."
      },
      {
        id: "fc-u5-3",
        front: "How is a 2D array `int[][] m` represented in Java memory?",
        back: "As a 1D array of references to 1D row arrays (`m.length` = rows; `m[r].length` = columns in row `r`). Rows can even have differing lengths (jagged arrays)."
      }
    ],
    lessons: [
      {
        id: "u5-l1",
        code: "5.1",
        title: "1D Arrays, Heap Layout, Aliasing & `for-each`",
        summary: "Understand contiguous array allocation, default initialization, reference aliasing, bounds safety, and when to use indexed vs enhanced `for` loops.",
        objectives: [
          "Trace stack references pointing to contiguous heap array elements",
          "Distinguish `a == b` from `Arrays.equals(a, b)`",
          "Choose indexed `for` vs enhanced `for-each` appropriately"
        ],
        conceptHtml: `
          <h3>1. Contiguous Heap Allocation &amp; Default Values</h3>
          <p><strong>The Problem:</strong> Holding 50 test scores in 50 separate variables (<code>score0, score1, ...</code>) makes looping impossible. You need one indexed block of contiguous memory.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>int[] scores = new int[4];</code> reserves 4 adjacent slots on the <strong>heap</strong> and stores the starting address in <code>scores</code> on the stack. Every slot starts auto-initialized (<code>0</code> for numbers, <code>false</code> for booleans, <code>null</code> for object arrays like <code>String[]</code>):</p>
          <pre class="code-block">Stack: [ scores : ref 0x30 ]  ---&gt;  Heap: [ 0 | 0 | 0 | 0 ]   (indices 0, 1, 2, 3)</pre>
          <pre class="code-block"><code>int[] scores = new int[4];      // WHY: allocates 4 zeroed ints; length is fixed at 4 forever
scores[3] = 95;                 // WHY [3]: valid indices run 0 .. scores.length - 1</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Calling <code>scores[4]</code> or Leaving <code>String[]</code> Uninitialized</strong>
            Valid indices stop at <code>length - 1</code>; touching <code>scores[4]</code> crashes with <code>ArrayIndexOutOfBoundsException</code>. And in <code>String[] names = new String[3]</code>, every slot starts as <code>null</code> (NOT <code>""</code>), so <code>names[0].length()</code> throws <code>NullPointerException</code> until you store real Strings!
          </div>

          <h3>2. Array Aliasing, Equality (<code>==</code> vs. <code>Arrays.equals</code>) &amp; Copying</h3>
          <p><strong>The Problem:</strong> Writing <code>int[] backup = a;</code> or checking <code>a == b</code> quietly breaks programs because arrays are heap objects, not primitive values.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Assigning <code>int[] backup = a;</code> copies ONLY the address arrow, creating two names for the <em>exact same</em> array (an <strong>alias</strong>). Checking <code>a == b</code> only compares arrows, never the numbers inside!</p>
          <pre class="code-block">a      ---&gt;  [ 10 | 20 | 30 ]  &lt;--- backup   (same heap block: backup[1]=99 changes a[1]!)
copy   ---&gt;  [ 10 | 20 | 30 ]                 (Arrays.copyOf makes a separate heap block)</pre>
          <pre class="code-block"><code>int[] copy = Arrays.copyOf(a, a.length); // WHY: allocates an independent array copy
boolean same = Arrays.equals(a, copy);   // WHY: compares length + each element (a == copy is false!)</code></pre>

          <h3>3. Indexed <code>for</code> vs. Enhanced <code>for-each</code></h3>
          <p><strong>The Problem:</strong> Beginners write <code>for (int x : arr) { x *= 2; }</code> expecting to double every element in <code>arr</code>—yet <code>arr</code> stays completely unchanged.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> The enhanced <code>for-each</code> loop copies each element into a temporary local variable <code>x</code>. Reassigning <code>x</code> updates only that local variable, never the array slot! Use <code>for-each</code> when reading sequentially, and an indexed <code>for (int i = 0; i &lt; arr.length; i++)</code> whenever you write back to <code>arr[i]</code>, need index <code>i</code>, or inspect neighbors like <code>arr[i - 1]</code>.</p>
          <pre class="code-block"><code>for (int i = 0; i &lt; arr.length; i++) {
    arr[i] *= 2;                // WHY indexed: writes directly back into heap slot arr[i]
}</code></pre>
        `,
        stepper: {
          title: "Array Aliasing vs `Arrays.copyOf` + Method Mutation",
          code: `int[] a = {10, 20, 30};
int[] alias = a;
int[] copy = Arrays.copyOf(a, 3);
alias[1] = 99;
for (int v : copy) {
    v = 0; // local loop var only!
}`,
          steps: [
            { line: 1, vars: { a: "[10, 20, 30]" }, output: "", note: "Allocates heap array `{10, 20, 30}` referenced by `a`." },
            { line: 2, vars: { a: "[10, 20, 30]", alias: "same ref as a" }, output: "", note: "`alias` points to the exact same heap array as `a`." },
            { line: 3, vars: { a: "[10, 20, 30]", copy: "[10, 20, 30] (new)" }, output: "", note: "`Arrays.copyOf` allocates an independent 3-element array." },
            { line: 4, vars: { a: "[10, 99, 30]", alias: "[10, 99, 30]", copy: "[10, 20, 30]" }, output: "", note: "Writing `alias[1] = 99` mutates `a[1]` too, leaving `copy` untouched." },
            { line: 6, vars: { a: "[10, 99, 30]", copy: "[10, 20, 30]" }, output: "", note: "Setting `v = 0` inside `for-each` modifies only `v`, NOT `copy`!" }
          ]
        },
        examples: [
          {
            title: "`==` vs `Arrays.equals` & `Arrays.toString`",
            code: `import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        int[] b = {1, 2, 3};
        System.out.println("a == b          : " + (a == b));
        System.out.println("Arrays.equals   : " + Arrays.equals(a, b));
        System.out.println("a.toString()    : " + a);
        System.out.println("Arrays.toString : " + Arrays.toString(a));
    }
}`,
            predictPrompt: "Why shouldn't you print an array directly with `System.out.println(a)`?",
            expectedOutput: "a == b          : false\nArrays.equals   : true\na.toString()    : [I@...\nArrays.toString : [1, 2, 3]",
            explanation: "Step 1: `a` and `b` are two separate heap arrays holding `{1, 2, 3}`, so `a == b` compares two different addresses and prints `false`. -> Step 2: `Arrays.equals(a, b)` checks lengths (both 3) and compares `1==1, 2==2, 3==3`, returning `true`. -> Step 3: `println(a)` invokes default `Object.toString()` printing type+hash (`[I@...`), whereas `Arrays.toString(a)` formats `[1, 2, 3]`."
          }
        ],
        questions: [
          {
            id: "u5-l1-q1",
            type: "mcq",
            prompt: "What are the initial values inside `String[] names = new String[3];`?",
            options: [
              "`\"\"` (empty strings)",
              "`null` in all 3 slots",
              "Throws `NullPointerException` at creation",
              "Undefined garbage values"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Object reference arrays default to `null`, not `\"\"`.",
              "Correct! Every slot in a newly allocated object array starts as `null`.",
              "Creation succeeds; calling `names[0].length()` before assigning a String throws `NullPointerException`.",
              "Java always zero/null-initializes arrays."
            ],
            explanation: "Uninitialized object array elements default to `null`."
          },
          {
            id: "u5-l1-q2",
            type: "mcq",
            buildsOn: "Connects Unit 4",
            prompt: "Given `static void f(int[] a) { a[0] = 7; a = new int[]{1, 2}; }` and `int[] x = {5, 6}; f(x);`, what is `x[0]`?",
            options: ["`5`", "`7`", "`1`", "`0`"],
            answerIndex: 1,
            optionExplanations: [
              "`a[0] = 7` mutated the shared array before `a` was reassigned.",
              "Correct! Remember Unit 4 pass-by-value: `a[0] = 7` mutates `x[0]`, while `a = new int[]{1, 2}` only repoints the local parameter `a`.",
              "`a = new int[]{1, 2}` does not change `x`.",
              "`x[0]` became `7`."
            ],
            explanation: "Pass-by-value copies the array reference: element mutations persist, parameter reassignments do not."
          },
          {
            id: "u5-l1-q3",
            type: "mcq",
            prompt: "What happens when `int[] a = {10, 20, 30}; for (int x : a) { x *= 2; } System.out.println(a[1]);` runs?",
            options: ["Prints `40`", "Prints `20`", "Prints `0`", "Compile error"],
            answerIndex: 1,
            optionExplanations: [
              "Enhanced `for-each` copies each value into `x`; `x *= 2` never writes back to `a[1]`.",
              "Correct! `a[1]` stays `20`.",
              "`a[1]` is unchanged.",
              "Legal Java code, just a common logic bug."
            ],
            explanation: "Use an indexed `for (int i = 0; i < a.length; i++)` loop to modify array elements."
          },
          {
            id: "u5-l1-q4",
            type: "blank",
            prompt: "Which method in `java.util.Arrays` compares the contents of two 1D `int[]` arrays `a` and `b`?",
            placeholder: "Arrays.____(a, b)",
            acceptedAnswers: ["Arrays.equals(a, b)", "Arrays.equals", "equals"],
            explanation: "`Arrays.equals(a, b)` checks length and element-by-element equality."
          }
        ],
        challenges: [
          {
            id: "u5-l1-ch1",
            shortTitle: "Above Average",
            title: "Lab 5.1A: Above-Average & Range Spread",
            shortGoal: "Read N ints into an array and compute average, min/max spread, and count above average.",
            buildsOn: "Connects Unit 1 & 3",
            promptHtml: `
              <p>Read integer <code>n</code> (&ge; 1), followed by <code>n</code> integers into an <code>int[]</code>, and complete the 3 guided steps to print <code>avg=X.XX spread=S above=C</code> where <code>spread = max - min</code> and <code>above</code> is the count strictly greater than <code>avg</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Initializing <code>min = 0</code> or <code>max = 0</code> breaks on negative inputs like <code>{-10, 0, 10}</code> or all-negative arrays! Always seed both with <code>nums[0]</code>.</li>
                  <li>Computing <code>sum / n</code> before casting to <code>double</code> drops the decimal part via integer division.</li>
                </ul>
              </div>
            `,
            defaultStdin: "5\n10 20 30 40 50\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) {
            nums[i] = sc.nextInt();
        }
        // STEP 1: Track sum, min = nums[0], max = nums[0] across nums
        long sum = 0;
        int min = nums[0], max = nums[0];
        
        // STEP 2: Compute double avg = (double) sum / n, then count elements strictly > avg
        
        // STEP 3: Print formatted "avg=%.2f spread=%d above=%d%n"
        
    }
}`,
            hints: [
              "Seed `min = nums[0]` and `max = nums[0]` after reading `nums`.",
              "Compute `double avg = (double) sum / n;` before counting `x > avg`."
            ],
            testCases: [
              { name: "10..50", stdin: "5\n10 20 30 40 50\n", expectedOutput: "avg=30.00 spread=40 above=2", matchMode: "trimmed" },
              { name: "Negatives", stdin: "3\n-10 0 10\n", expectedOutput: "avg=0.00 spread=20 above=1", matchMode: "trimmed" }
            ]
          },
          {
            id: "u5-l1-ch2",
            shortTitle: "Filtered Copy",
            title: "Lab 5.1B: Method Returning Filtered Array",
            shortGoal: "Implement `filterEven(int[] arr)` returning a new compact `int[]` of only even values.",
            buildsOn: "Connects Unit 4",
            promptHtml: `
              <p>In <code>Main</code>, implement <code>public static int[] filterEven(int[] arr)</code>:</p>
              <ul>
                <li>First count how many elements in <code>arr</code> are even (<code>x % 2 == 0</code>).</li>
                <li>Allocate <code>new int[evenCount]</code> and copy only even values in original order without mutating <code>arr</code>.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>If all elements are odd (<code>{1, 3, 5}</code>), return an empty <code>new int[0]</code>, NOT <code>null</code>!</li>
                  <li>Use a separate write pointer <code>idx</code> for the output array rather than loop index <code>i</code> (which would leave gaps or crash out of bounds).</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.Arrays;

public class Main {
    public static int[] filterEven(int[] arr) {
        // TODO: 2-pass count then copy evens into exact-sized array
        return new int[0];
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(filterEven(new int[]{3, 4, 7, 8, 10})));
    }
}`,
            hints: [
              "Pass 1: count `evenCount`.",
              "Pass 2: track write index `int idx = 0;` and assign `out[idx++] = x;`."
            ],
            testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[] src = {3, 4, 7, 8, 10};
        int[] res = Main.filterEven(src);
        check("filterEven({3,4,7,8,10})", Arrays.equals(res, new int[]{4, 8, 10}), "[4, 8, 10]", Arrays.toString(res));
        int[] none = Main.filterEven(new int[]{1, 3, 5});
        check("all odd -> empty", none.length == 0, "[]", Arrays.toString(none));
    }
}`
          }
        ]
      },
      {
        id: "u5-l2",
        code: "5.2",
        title: "Core Array Algorithms: Two-Pointer, Rotation & Partition",
        summary: "Master in-place two-pointer reversal, k-step cyclic rotation using the 3-reverse trick, and in-place partitioning.",
        objectives: [
          "Reverse a subarray `[l..r]` in place in O(n) time and O(1) space",
          "Rotate an array right by `k` steps cleanly (handling `k >= length`)",
          "Partition arrays with read/write two-pointer invariants"
        ],
        conceptHtml: `
          <h3>1. Two-Pointer In-Place Swapping</h3>
          <p><strong>The Problem:</strong> Reversing an array by creating a second <code>new int[n]</code> wastes <code>O(n)</code> extra memory. How do you reverse in place using <code>O(1)</code> extra space?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Place one finger at <code>left = 0</code> and one at <code>right = n - 1</code>. Swap their elements and march inward toward the center until they meet (<code>left &lt; right</code>):</p>
          <pre class="code-block">[ 10, 20, 30, 40 ]   l=0, r=3 -&gt; swap 10 &amp; 40 -&gt; [ 40, 20, 30, 10 ]
                     l=1, r=2 -&gt; swap 20 &amp; 30 -&gt; [ 40, 30, 20, 10 ]   (l=2, r=1 stop!)</pre>
          <pre class="code-block"><code>while (left &lt; right) {
    int tmp = arr[left];        // WHY tmp: saving arr[left] before overwriting prevents data loss
    arr[left++] = arr[right];
    arr[right--] = tmp;
}</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Missing the Temporary Variable or Running Too Far</strong>
            Writing <code>arr[left] = arr[right]; arr[right] = arr[left];</code> sets both ends to <code>arr[right]</code>! And looping <code>for (int i = 0; i &lt; n; i++)</code> instead of stopping at the middle swaps everything twice—undoing the reversal!
          </div>

          <h3>2. Rotating an Array Right by <code>k</code> Steps (The 3-Reverse Trick)</h3>
          <p><strong>The Problem:</strong> Shifting elements right 1 slot at a time <code>k</code> times takes <code>O(n &middot; k)</code> operations, and shifting left-to-right overwrites unread values.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Rotating <code>[1, 2, 3 | 4, 5]</code> right by <code>k = 2</code> wants the suffix <code>[4, 5]</code> moved to the front as <code>[4, 5, 1, 2, 3]</code>. Notice what happens when you reverse the whole array, then flip each piece back right-side up:</p>
          <pre class="code-block">Start:        [ 1, 2, 3, 4, 5 ]   (k = 2 % 5 = 2)
1. All:       [ 5, 4 | 3, 2, 1 ]  --&gt; brings last k items to front, backwards
2. [0..k-1]:  [ 4, 5 | 3, 2, 1 ]  --&gt; fixes order of front k items
3. [k..n-1]:  [ 4, 5 | 1, 2, 3 ]  --&gt; fixes order of remaining n-k items! (O(n) time, O(1) space)</pre>
          <pre class="code-block"><code>k = k % arr.length;             // WHY mod: rotating by length returns home &amp; prevents out-of-bounds!
reverse(arr, 0, n - 1);
reverse(arr, 0, k - 1);
reverse(arr, k, n - 1);</code></pre>

          <h3>3. Read/Write Two-Pointer Compaction</h3>
          <p><strong>The Problem:</strong> How do you remove zeros or duplicates from an array <em>in place</em> in one pass without creating a new array?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Split one array into two roles using two forward pointers: <code>read</code> scouts ahead scanning every item, while <code>write</code> marks the boundary of the clean kept prefix. Whenever <code>nums[read]</code> deserves to stay, drop/swap it at <code>nums[write++]</code>!</p>
        `,
        examples: [
          {
            title: "In-Place Move Zeros to End (Read/Write Pointers)",
            code: `import java.util.Arrays;

public class Main {
    static void moveZeros(int[] nums) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (nums[read] != 0) {
                int tmp = nums[write];
                nums[write] = nums[read];
                nums[read] = tmp;
                write++;
            }
        }
    }

    public static void main(String[] args) {
        int[] a = {0, 1, 0, 3, 12};
        moveZeros(a);
        System.out.println(Arrays.toString(a));
    }
}`,
            predictPrompt: "What happens when `read` finds `1` and `write` is `0`?",
            expectedOutput: "[1, 3, 12, 0, 0]",
            explanation: "Step 1: `read=0` sees `0` -> skipped (`write` stays `0`). -> Step 2: `read=1` sees `1` -> swaps with `write=0` (`[1, 0, 0, 3, 12]`, `write=1`). -> Step 3: `read=2` skips `0`; `read=3` swaps `3` with `write=1` (`[1, 3, 0, 0, 12]`, `write=2`). -> Step 4: `read=4` swaps `12` with `write=2` (`[1, 3, 12, 0, 0]`)."
          }
        ],
        questions: [
          {
            id: "u5-l2-q1",
            type: "mcq",
            prompt: "Why must a right-shift-by-1 loop (`arr[i] = arr[i - 1]`) run from `i = arr.length - 1` down to `1` instead of `i = 1` up to `arr.length - 1`?",
            options: [
              "Running upwards throws `ArrayIndexOutOfBoundsException`",
              "Running upwards overwrites `arr[1]` with `arr[0]` before `arr[1]` was saved, smearing `arr[0]` across the whole array",
              "Downwards is faster for the CPU",
              "Both directions give identical results"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Indices `1..length-1` are in bounds either way.",
              "Correct! Always shift opposite the direction of movement so you read a slot before overwriting it.",
              "Correctness, not CPU speed, dictates the direction.",
              "Left-to-right corrupts the data."
            ],
            explanation: "Shift right-to-left when moving elements right; left-to-right when moving elements left."
          },
          {
            id: "u5-l2-q2",
            type: "mcq",
            prompt: "In the 3-reverse rotation of `{1, 2, 3, 4, 5}` right by `k = 2`, what is the array immediately after Step 2 (reverse whole array) and Step 3 (reverse first `k = 2`)?",
            options: [
              "`[5, 4, 3, 2, 1]` then `[4, 5, 3, 2, 1]`",
              "`[5, 4, 3, 2, 1]` then `[5, 4, 1, 2, 3]`",
              "`[3, 4, 5, 1, 2]` immediately",
              "`[4, 5, 1, 2, 3]` after Step 3"
            ],
            answerIndex: 0,
            optionExplanations: [
              "Correct! Whole reverse gives `[5,4,3,2,1]`, reversing `[0..1]` gives `[4,5,3,2,1]`, then reversing `[2..4]` gives `[4,5,1,2,3]`.",
              "Step 3 reverses the first `k = 2` elements (`0..1`), not the last 3.",
              "Left rotation vs right rotation.",
              "Step 4 finishes `[4,5,1,2,3]`."
            ],
            explanation: "Trace all 3 reversals: `[1,2,3,4,5]` &rarr; `[5,4,3,2,1]` &rarr; `[4,5,3,2,1]` &rarr; `[4,5,1,2,3]`."
          },
          {
            id: "u5-l2-q3",
            type: "mcq",
            buildsOn: "Connects Unit 1",
            prompt: "Why do we compute `k = k % arr.length` before rotating an array of length `5` by `k = 12` steps?",
            options: [
              "To avoid integer overflow",
              "Rotating by `5` returns to the original state, so rotating by `12` is identical to rotating by `12 % 5 = 2`",
              "Because `%` prevents `ArrayIndexOutOfBoundsException` in `reverse(arr, 0, k - 1)`",
              "Both B and C"
            ],
            answerIndex: 3,
            optionExplanations: [
              "Overflow isn't the issue.",
              "True, and `k >= length` would ALSO fail `reverse(arr, 0, k - 1)` out of bounds!",
              "True, if `k = 12` without `% 5`, `k - 1 = 11` exceeds index `4`!",
              "Correct! Modulo 5 reduces cyclic shifts AND keeps `k - 1` strictly within array bounds."
            ],
            explanation: "Modulo arithmetic normalizes cyclic rotations and guarantees valid index bounds."
          },
          {
            id: "u5-l2-q4",
            type: "blank",
            prompt: "In `while (left < right)` for reversing an array, what happens if you accidentally write `while (left <= right)`?",
            placeholder: "one short phrase (e.g., works / breaks / swaps middle with itself)",
            acceptedAnswers: ["swaps middle with itself", "still works", "works", "unnecessary swap on middle"],
            caseSensitive: false,
            explanation: "When `left == right`, it harmlessly swaps the middle element with itself; `<` simply avoids that redundant swap."
          }
        ],
        challenges: [
          {
            id: "u5-l2-ch1",
            shortTitle: "Rotate by K",
            title: "Lab 5.2A: In-Place Array Rotate Right by K",
            shortGoal: "Implement `reverseRange` helper and use the 3-reverse algorithm to rotate `arr` right by `k`.",
            buildsOn: "Connects Unit 4",
            promptHtml: `
              <p>Complete the guided steps in <code>Main</code> to implement the 3-reverse right rotation:</p>
              <ul>
                <li><code>public static void reverseRange(int[] arr, int left, int right)</code> (reverses indices <code>left..right</code> inclusive)</li>
                <li><code>public static void rotateRight(int[] arr, int k)</code> (handle empty array and <code>k &gt;= arr.length</code> via <code>k %= arr.length</code>)</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Modulo by <code>0</code> on an empty array (<code>arr.length == 0</code>) throws <code>ArithmeticException: / by zero</code>—always guard <code>if (arr.length &lt;= 1) return;</code> first!</li>
                  <li>Forgetting <code>k %= arr.length</code> crashes with <code>ArrayIndexOutOfBoundsException</code> when <code>k = 7</code> on a 3-element array.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.Arrays;

public class Main {
    public static void reverseRange(int[] arr, int left, int right) {
        while (left < right) {
            // STEP 1: Swap arr[left] and arr[right], then advance left++ and right--
            
        }
    }

    public static void rotateRight(int[] arr, int k) {
        if (arr.length <= 1) return;
        // STEP 2: Normalize k = k % arr.length; return early if k == 0
        
        // STEP 3: Call reverseRange 3 times: [0..n-1], [0..k-1], and [k..n-1]
        
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 3, 4, 5};
        rotateRight(a, 2);
        System.out.println(Arrays.toString(a));
    }
}`,
            hints: [
              "If `arr.length <= 1` return early; `k %= arr.length; if (k == 0) return;`.",
              "Call `reverseRange(arr, 0, arr.length - 1); reverseRange(arr, 0, k - 1); reverseRange(arr, k, arr.length - 1);`."
            ],
            testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[] a = {1, 2, 3, 4, 5};
        Main.rotateRight(a, 2);
        check("rotateRight by 2", Arrays.equals(a, new int[]{4, 5, 1, 2, 3}), "[4, 5, 1, 2, 3]", Arrays.toString(a));
        int[] b = {10, 20, 30};
        Main.rotateRight(b, 7);
        check("rotateRight by 7 (mod 3 = 1)", Arrays.equals(b, new int[]{30, 10, 20}), "[30, 10, 20]", Arrays.toString(b));
        int[] empty = {};
        Main.rotateRight(empty, 3);
        check("empty array safe", empty.length == 0, "[]", Arrays.toString(empty));
    }
}`
          },
          {
            id: "u5-l2-ch2",
            shortTitle: "Dedup Sorted",
            title: "Lab 5.2B: Remove Duplicates from Sorted Array In-Place",
            shortGoal: "Use read/write pointers to compact unique elements to the front and return the new count.",
            promptHtml: `
              <p>Given a <strong>sorted</strong> array <code>int[] nums</code>, implement <code>public static int removeDuplicates(int[] nums)</code> that moves each unique element once to the front in place and returns the count <code>k</code> of unique elements.</p>
              <p>Example: <code>{1, 1, 2, 2, 3}</code> &rarr; first <code>3</code> elements become <code>1, 2, 3</code>, returns <code>3</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>On an empty array <code>{}</code>, initializing <code>write = 1</code> without guarding <code>nums.length == 0</code> returns <code>1</code> instead of <code>0</code>!</li>
                  <li>Compare <code>nums[read] != nums[write - 1]</code> (latest kept unique value), not <code>nums[read] != nums[read - 1]</code> if slots shift.</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static int removeDuplicates(int[] nums) {
        // TODO: handle empty, then two-pointer compact
        return 0;
    }

    public static void main(String[] args) {
        int[] a = {1, 1, 2, 2, 3};
        int k = removeDuplicates(a);
        System.out.println("unique=" + k);
    }
}`,
            hints: [
              "If `nums.length == 0` return `0`.",
              "Start `int write = 1;` and loop `read = 1 .. nums.length - 1`: whenever `nums[read] != nums[write - 1]`, set `nums[write++] = nums[read];`."
            ],
            testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[] a = {1, 1, 2, 2, 3};
        int k = Main.removeDuplicates(a);
        check("k == 3 and prefix [1,2,3]", k == 3 && Arrays.equals(Arrays.copyOf(a, k), new int[]{1, 2, 3}), "3 / [1, 2, 3]", k + " / " + Arrays.toString(Arrays.copyOf(a, Math.max(0, k))));
        check("empty -> 0", Main.removeDuplicates(new int[]{}) == 0, 0, Main.removeDuplicates(new int[]{}));
    }
}`
          }
        ]
      },
      {
        id: "u5-l3",
        code: "5.3",
        title: "2D Arrays, Binary Search & Classic O(n^2) Sorts",
        summary: "Traverse 2D matrices in row-major vs column-major order, implement Binary Search (`O(log n)`), and understand Selection & Insertion Sort.",
        objectives: [
          "Compute row sums, column sums, and transposes on 2D arrays",
          "Implement iterative Binary Search without midpoint overflow",
          "Compare Selection Sort and Insertion Sort mechanics"
        ],
        conceptHtml: `
          <h3>1. 2D Matrices: Row-Major vs. Column-Major</h3>
          <p><strong>The Problem:</strong> Grids (images, game boards, gradebooks) are 2D tables, yet memory is 1D. How does Java store <code>int[3][4]</code> and why do beginners mix up <code>m.length</code> vs. <code>m[0].length</code>?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java represents a 2D array as a 1D outer array of references, where each slot points to an individual 1D row array:</p>
          <pre class="code-block">m --&gt; [ row0 ] --&gt; [ 1, 2, 3 ]     m.length    = 2 (number of rows)
      [ row1 ] --&gt; [ 4, 5, 6 ]     m[0].length = 3 (columns in row 0)</pre>
          <pre class="code-block"><code>for (int c = 0; c &lt; m[0].length; c++) {     // WHY c outer: fixes one column at a time
    int colSum = 0;
    for (int r = 0; r &lt; m.length; r++) colSum += m[r][c];
}</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Indexing <code>m[c][r]</code> Inside a Non-Square Matrix</strong>
            Always keep row index first (<code>m[r][c]</code>): swapping indices on a <code>2 &times; 3</code> matrix immediately crashes with <code>ArrayIndexOutOfBoundsException: Index 2 out of bounds for length 2</code>!
          </div>

          <h3>2. Binary Search (<code>O(log n)</code>)</h3>
          <p><strong>The Problem:</strong> Checking every item one-by-one (Linear Search) takes up to 1,000,000 steps on 1,000,000 items. On a <strong>sorted</strong> array, we can eliminate half the array every single step (~20 steps max!).</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Searching for <code>21</code> in <code>[3, 8, 14, 21, 35, 42]</code> keeps an active inclusive window <code>[lo..hi]</code>:</p>
          <pre class="code-block">lo=0, hi=5 -&gt; mid=2 (val 14 &lt; 21) -&gt; discard left half! lo = mid + 1 = 3
lo=3, hi=5 -&gt; mid=4 (val 35 &gt; 21) -&gt; discard right half! hi = mid - 1 = 3
lo=3, hi=3 -&gt; mid=3 (val 21 == 21) -&gt; return 3!</pre>
          <pre class="code-block"><code>while (lo &lt;= hi) {                      // WHY &lt;=: must check single-element window lo == hi!
    int mid = lo + (hi - lo) / 2;       // WHY formula: avoids lo + hi overflow past 2.14B
    if (arr[mid] == key) return mid;
    if (arr[mid] &lt; key) lo = mid + 1;   // WHY +1/-1: mid already checked; guarantees window shrinks
    else hi = mid - 1;
}</code></pre>

          <h3>3. Selection Sort vs. Insertion Sort (<code>O(n<sup>2</sup>)</code>)</h3>
          <p><strong>The Problem:</strong> Before you can run Binary Search, data must be sorted. Simple <code>O(n<sup>2</sup>)</code> sorts build a sorted prefix one slot at a time—in two opposite ways.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <strong>Selection Sort</strong> scans the whole unsorted suffix to find the smallest card and swaps it into slot <code>i</code> (always <code>n(n-1)/2</code> comparisons). <strong>Insertion Sort</strong> picks up the next card <code>key = arr[i]</code> and slides larger cards in the already-sorted left prefix rightwards until <code>key</code> drops into its spot—finishing in <strong><code>O(n)</code></strong> if the array is already nearly sorted!</p>
          <pre class="code-block"><code>for (int i = 1; i &lt; arr.length; i++) {
    int key = arr[i], j = i - 1;        // WHY save key: shifting arr[j] right overwrites arr[i]
    while (j &gt;= 0 &amp;&amp; arr[j] &gt; key) { arr[j + 1] = arr[j]; j--; }
    arr[j + 1] = key;                   // WHY j + 1: j stopped one step left of insertion spot
}</code></pre>

          <h3>4. Production <code>O(n log n)</code> Sorts &amp; Comparator Overflow Trap</h3>
          <p><strong>The Problem:</strong> <code>O(n<sup>2</sup>)</code> sorts stall on 100,000+ elements, and custom comparators written with <code>a - b</code> silently flip order on large integers.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Standard library <code>Arrays.sort</code> automatically runs <strong>Dual-Pivot Quicksort</strong> on primitive arrays (<code>int[]</code>: fast in-place <code>O(n log n)</code> average) and <strong>TimSort</strong> (hybrid Merge Sort + Insertion Sort: stable <code>O(n log n)</code> worst-case) on object arrays like <code>String[]</code> or <code>List&lt;T&gt;</code>. Classic Merge Sort splits arrays recursively and merges sorted halves in <code>O(n log n)</code> time using <code>O(n)</code> extra memory.</p>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Comparator Subtraction Overflow Trap</strong>
            Never sort integers with <code>(a, b) -&gt; a - b</code>! For <code>a = -2_000_000_000</code> and <code>b = 2_000_000_000</code>, <code>a - b</code> overflows positive to <code>+294,967,296</code>, reversing the sort! Always write <code>(a, b) -&gt; Integer.compare(a, b)</code>.
          </div>
        `,
        examples: [
          {
            title: "Iterative Binary Search & Column Sums",
            code: `public class Main {
    static int binarySearch(int[] arr, int target) {
        int lo = 0, hi = arr.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] sorted = {3, 8, 14, 21, 35, 42};
        System.out.println("Index of 21: " + binarySearch(sorted, 21));
        System.out.println("Index of 15: " + binarySearch(sorted, 15));
    }
}`,
            predictPrompt: "How many comparisons does binarySearch make to find `21` in a 6-element array?",
            expectedOutput: "Index of 21: 3\nIndex of 15: -1",
            explanation: "Step 1: `lo=0, hi=5 -> mid=2` (`14 < 21`), so `lo` jumps to `3`. -> Step 2: `lo=3, hi=5 -> mid=4` (`35 > 21`), so `hi` drops to `3`. -> Step 3: `lo=3, hi=3 -> mid=3` (`21 == 21`), returns `3`. For `15`, window shrinks past `lo > hi` and returns `-1`."
          },
          {
            title: "`Arrays.sort` Custom `Integer.compare` vs Subtraction Overflow",
            code: `import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        Integer[] extreme = { 2_000_000_000, -2_000_000_000 };
        // Unsafe (a, b) -> a - b would overflow to +294967296 and get the order backwards!
        Arrays.sort(extreme, (a, b) -> Integer.compare(a, b));
        System.out.println("Safe sort: " + Arrays.toString(extreme));
    }
}`,
            predictPrompt: "What does `(-2_000_000_000) - 2_000_000_000` evaluate to in 32-bit `int`?",
            expectedOutput: "Safe sort: [-2000000000, 2000000000]",
            explanation: "Step 1: Naive `(-2B) - 2B` tries to compute `-4B`, overflowing 32 bits to `+294,967,296` (positive -> claims `-2B > 2B`!). -> Step 2: `Integer.compare(a, b)` compares directly using `<` and `==` without subtracting, returning `-1`. -> Step 3: `Arrays.sort` places `-2000000000` before `2000000000`."
          }
        ],
        questions: [
          {
            id: "u5-l3-q1",
            type: "mcq",
            prompt: "Roughly how many comparisons does Binary Search need in the worst case on a sorted array of `1,000,000` integers?",
            options: ["`500,000`", "`1,000`", "`20`", "`100`"],
            answerIndex: 2,
            optionExplanations: [
              "`500,000` is the average case for Linear Search.",
              "`sqrt(1,000,000)` is 1,000, not `log2`.",
              "Correct! Since `2^20 = 1,048,576`, halving the array takes at most ~20 iterations!",
              "Much faster than 100."
            ],
            explanation: "Binary search runs in `O(log2 n)`: `log2(1,000,000) ≈ 20`."
          },
          {
            id: "u5-l3-q2",
            type: "mcq",
            prompt: "Which sorting algorithm finishes in linear `O(n)` time when given an array that is ALREADY sorted?",
            options: ["Selection Sort", "Insertion Sort", "Both Selection and Insertion Sort", "Neither"],
            answerIndex: 1,
            optionExplanations: [
              "Selection Sort still scans the entire unsorted suffix on every pass (`O(n^2)` comparisons).",
              "Correct! Insertion Sort's inner `while` loop immediately stops on each element when `arr[j] <= key`, taking `n - 1` comparisons total.",
              "Selection Sort does not adapt to existing order.",
              "Insertion Sort adapts to pre-sorted data."
            ],
            explanation: "Insertion Sort is adaptive (`O(n)` best case), whereas Selection Sort is always `O(n^2)`."
          },
          {
            id: "u5-l3-q3",
            type: "mcq",
            buildsOn: "Connects Unit 1",
            prompt: "Why is `int mid = lo + (hi - lo) / 2;` preferred over `(lo + hi) / 2`?",
            options: [
              "It rounds up instead of down",
              "It avoids `int` overflow if `lo + hi` exceeds `Integer.MAX_VALUE`",
              "`(lo + hi)` is a syntax error",
              "It prevents `ArrayIndexOutOfBoundsException` on empty arrays"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Both compute the exact same mathematical floor when there is no overflow.",
              "Correct! Subtracting `hi - lo` first never overflows positive indices.",
              "`(lo + hi) / 2` compiles fine.",
              "`lo <= hi` handles empty arrays (`hi = -1`)."
            ],
            explanation: "Remember Unit 1 overflow: `lo + hi` can wrap negative on massive arrays (`> 1 billion` elements)."
          },
          {
            id: "u5-l3-q4",
            type: "blank",
            prompt: "Given a rectangular 2D array `int[][] grid` with at least 1 row, write the expression for the number of COLUMNS:",
            placeholder: "grid...",
            acceptedAnswers: ["grid[0].length"],
            explanation: "`grid.length` is the number of rows; `grid[0].length` is the length of row 0 (number of columns)."
          }
        ],
        challenges: [
          {
            id: "u5-l3-ch1",
            shortTitle: "Insertion Sort",
            title: "Lab 5.3A: Implement Insertion Sort & Binary Search",
            shortGoal: "Sort an array with Insertion Sort, then locate a target with Binary Search.",
            promptHtml: `
              <p>Complete the guided steps in <code>Main</code> to implement Insertion Sort and Binary Search:</p>
              <ul>
                <li><code>public static void insertionSort(int[] arr)</code> (sorts ascending in place)</li>
                <li><code>public static int binarySearch(int[] sorted, int target)</code> (returns index or <code>-1</code>)</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>In <code>insertionSort</code>, write <code>while (j &gt;= 0 &amp;&amp; arr[j] &gt; key)</code> with <code>j &gt;= 0</code> FIRST so short-circuiting prevents <code>arr[-1]</code>!</li>
                  <li>In <code>binarySearch</code>, using <code>while (lo &lt; hi)</code> instead of <code>while (lo &lt;= hi)</code> skips the last remaining candidate when <code>lo == hi</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.Arrays;

public class Main {
    public static void insertionSort(int[] arr) {
        for (int i = 1; i < arr.length; i++) {
            int key = arr[i];
            int j = i - 1;
            // STEP 1: Shift elements > key rightwards while j >= 0 && arr[j] > key
            
            // STEP 2: Place key into slot arr[j + 1]
            
        }
    }

    public static int binarySearch(int[] sorted, int target) {
        int lo = 0, hi = sorted.length - 1;
        while (lo <= hi) {
            // STEP 3: Compute overflow-safe mid, compare sorted[mid] to target, and shrink lo or hi
            
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] data = {35, 12, 8, 42, 19};
        insertionSort(data);
        System.out.println(Arrays.toString(data) + " -> 19 at " + binarySearch(data, 19));
    }
}`,
            hints: [
              "Insertion sort: `while (j >= 0 && arr[j] > key) { arr[j + 1] = arr[j]; j--; } arr[j + 1] = key;`",
              "Binary search: `int mid = lo + (hi - lo) / 2; if (sorted[mid] == target) return mid; if (sorted[mid] < target) lo = mid + 1; else hi = mid - 1;`"
            ],
            testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[] d = {35, 12, 8, 42, 19};
        Main.insertionSort(d);
        check("insertionSort", Arrays.equals(d, new int[]{8, 12, 19, 35, 42}), "[8, 12, 19, 35, 42]", Arrays.toString(d));
        check("binarySearch found 19", Main.binarySearch(d, 19) == 2, 2, Main.binarySearch(d, 19));
        check("binarySearch missing 20", Main.binarySearch(d, 20) == -1, -1, Main.binarySearch(d, 20));
    }
}`
          },
          {
            id: "u5-l3-ch2",
            shortTitle: "Matrix Transpose",
            title: "Lab 5.3B: 2D Matrix Transpose",
            shortGoal: "Return a new `cols x rows` transposed matrix from an `R x C` 2D array.",
            promptHtml: `
              <p>Implement <code>public static int[][] transpose(int[][] m)</code> in <code>Main</code>. Given an <code>R &times; C</code> rectangular matrix, return a new <code>C &times; R</code> matrix where <code>out[c][r] == m[r][c]</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Allocating <code>new int[rows][cols]</code> instead of swapping dimensions <code>new int[cols][rows]</code> throws <code>ArrayIndexOutOfBoundsException</code> on non-square matrices like <code>2 &times; 3</code>!</li>
                  <li>Guard <code>if (m.length == 0) return new int[0][0];</code> before reading <code>m[0].length</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.Arrays;

public class Main {
    public static int[][] transpose(int[][] m) {
        // TODO: allocate [cols][rows] and copy m[r][c] -> out[c][r]
        return new int[0][0];
    }

    public static void main(String[] args) {
        int[][] t = transpose(new int[][]{{1, 2, 3}, {4, 5, 6}});
        System.out.println(Arrays.deepToString(t));
    }
}`,
            hints: [
              "If `m.length == 0` return `new int[0][0]`.",
              "`int rows = m.length, cols = m[0].length; int[][] out = new int[cols][rows];`"
            ],
            testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[][] res = Main.transpose(new int[][]{{1, 2, 3}, {4, 5, 6}});
        int[][] exp = {{1, 4}, {2, 5}, {3, 6}};
        check("2x3 -> 3x2 transpose", Arrays.deepEquals(res, exp), Arrays.deepToString(exp), Arrays.deepToString(res));
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u5-capstone",
      title: "Unit 5 Capstone: Arrays, Matrices & Algorithms",
      summary: "Integrate 1D/2D reference semantics, sorting/searching preconditions, and multi-pass array processing.",
      objectives: [
        "Trace 2D row aliasing and sorting side effects",
        "Select optimal search/sort algorithms by data state",
        "Build a 2D Classroom Gradebook Analytics Engine"
      ],
      questions: [
        {
          id: "u5-cap-q1",
          type: "mcq",
          buildsOn: "Connects Unit 4",
          prompt: "What does this snippet print?",
          code: `int[][] m = {{10, 5}, {20, 15}};
int[] row = m[0];
Arrays.sort(row);
System.out.println(m[0][0] + ":" + m[0][1] + ":" + Arrays.binarySearch(m[0], 10));`,
          options: ["`10:5:0`", "`5:10:1`", "`5:10:0`", "`10:5:-1`"],
          answerIndex: 1,
          optionExplanations: [
            "`row` is an alias for `m[0]`, so `Arrays.sort(row)` mutates `m[0]` in place!",
            "Correct! `m[0]` becomes `{5, 10}`, and `binarySearch` finds `10` at index `1`.",
            "`10` moved to index `1` after sorting.",
            "Sorted `{5, 10}` puts `10` at index `1`."
          ],
          explanation: "Sorting a row reference `m[0]` sorts that row inside the 2D array, making `binarySearch` valid."
        },
        {
          id: "u5-cap-q2",
          type: "blank",
          prompt: "You call `Arrays.binarySearch(new int[]{40, 10, 30, 20}, 30)`. What must you call BEFORE `binarySearch` to guarantee a valid index?",
          placeholder: "Arrays.___(...);",
          acceptedAnswers: ["Arrays.sort", "Arrays.sort(arr)", "sort"],
          explanation: "Binary search requires the array to be sorted first via `Arrays.sort(...)`."
        }
      ],
      challenge: {
        id: "u5-cap-ch",
        shortTitle: "Gradebook Matrix",
        title: "Unit 5 Capstone Lab: Gradebook Matrix Analyzer",
        shortGoal: "Compute per-student averages, overall top score, and sorted honor-roll IDs.",
        promptHtml: `
          <p>Read <code>students</code> and <code>exams</code>, followed by <code>students &times; exams</code> integer scores into a 2D array.</p>
          <p>For each student <code>r</code> (0-indexed), print <code>Student r: AVG</code> formatted to 1 decimal place. On the final line, print <code>MaxScore=M</code> (highest individual exam score across the entire grid).</p>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Reset <code>rowSum = 0</code> inside the outer <code>r</code> loop so Student 0's points don't leak into Student 1's average!</li>
              <li>Initialize <code>globalMax = Integer.MIN_VALUE</code> (not <code>0</code>) before scanning the matrix.</li>
            </ul>
          </div>
        `,
        defaultStdin: "3 2\n90 95\n70 80\n100 84\n",
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int students = sc.nextInt();
        int exams = sc.nextInt();
        int[][] scores = new int[students][exams];
        // TODO: read grid, print each student's %.1f average, track global max
        
    }
}`,
        hints: [
          "Compute `double avg = (double) rowSum / exams;` inside the outer loop over `r`.",
          "Track `int globalMax = Integer.MIN_VALUE;` across all cells."
        ],
        testCases: [
          { name: "3x2 Gradebook", stdin: "3 2\n90 95\n70 80\n100 84\n", expectedOutput: "Student 0: 92.5\nStudent 1: 75.0\nStudent 2: 92.0\nMaxScore=100", matchMode: "trimmed" },
          { name: "2x3 Gradebook", stdin: "2 3\n60 70 80\n85 88 89\n", expectedOutput: "Student 0: 70.0\nStudent 1: 87.3\nMaxScore=89", matchMode: "trimmed" }
        ]
      }
    }
  },

  // =========================================================================
  // UNIT 6: OBJECT-ORIENTED DESIGN — CLASSES, ENCAPSULATION & RECORDS
  // =========================================================================
  {
    id: "u6",
    number: 6,
    title: "Classes, Encapsulation & Records",
    flashcards: [
      {
        id: "fc-u6-1",
        front: "Explain how `this(...)` constructor chaining works and where it must appear.",
        back: "`this(args...)` delegates initialization to another constructor in the same class and MUST be the very first statement of the constructor body."
      },
      {
        id: "fc-u6-2",
        front: "What is defensive copying in an encapsulated class?",
        back: "Copying mutable inputs (`Arrays.copyOf`) on construction and copying mutable fields on getter return so external callers cannot mutate internal invariants."
      },
      {
        id: "fc-u6-3",
        front: "What 5 things does Java 21 automatically generate for `record Vec2(double x, double y) {}`?",
        back: "1) `private final` fields, 2) canonical constructor, 3) component accessors `x()` & `y()`, 4) value-based `equals()` & `hashCode()`, and 5) readable `toString()`."
      }
    ],
    lessons: [
      {
        id: "u6-l1",
        code: "6.1",
        title: "Classes, Heap Objects, Constructors & `this`",
        summary: "Design blueprints with fields and methods, understand `new` heap allocation, and chain overloaded constructors cleanly with `this(...)`.",
        objectives: [
          "Trace object instantiation (`new`) between stack references and heap fields",
          "Disambiguate fields from parameters using `this.field`",
          "Eliminate duplicate initialization via `this(...)` chaining"
        ],
        conceptHtml: `
          <h3>1. Blueprints vs. Heap Instances (<code>new</code>)</h3>
          <p><strong>The Problem:</strong> Managing a game character's name and HP with parallel arrays or loose local variables scatters related data and offers zero protection against invalid state.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A <code>class</code> is a factory blueprint; calling <code>new Player("Aria")</code> allocates a dedicated object on the <strong>heap</strong> and stores its address in a stack variable. Two instances hold completely separate field boxes:</p>
          <pre class="code-block">Stack                        Heap Objects
[ p1 : ref 0x10 ] --------&gt;  Player { name: "Aria", hp: 100 }
[ p2 : ref 0x24 ] --------&gt;  Player { name: "Zed",  hp: 60  }</pre>
          <pre class="code-block"><code>class Player {
    private final String name;  // WHY private: prevents outside code from corrupting state
    private int hp;
    public Player(String name, int hp) {
        this.name = name;       // WHY this.name: disambiguates field from parameter name
        this.hp = Math.max(0, hp);
    }
}</code></pre>

          <h3>2. Constructor Rules &amp; the Hidden <code>void</code> Trap</h3>
          <p><strong>The Problem:</strong> Beginners add a return type to constructors or expect Java's implicit 0-arg constructor to stay around after writing a parameterized one.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A constructor has the <em>exact</em> class name and <strong>no return type at all</strong> (not even <code>void</code>!). Java auto-generates a 0-arg constructor ONLY when you define zero constructors yourself.</p>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Writing <code>public void Box(int size)</code></strong>
            Putting <code>void</code> turns <code>Box(int)</code> into a regular method named <code>Box</code>! Calling <code>new Box(5)</code> then fails compilation because no 1-arg constructor exists.
          </div>

          <h3>3. Eliminating Duplication with <code>this(...)</code> Chaining</h3>
          <p><strong>The Problem:</strong> Copying field assignments and validation checks across 3 overloaded constructors means fixing a bug in one place leaves the others broken.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Have shorter constructors funnel straight into your primary canonical constructor via <code>this(args...)</code>, which MUST sit on <strong>statement #1</strong> so the object finishes canonical setup first:</p>
          <pre class="code-block"><code>public Player(String name) {
    this(name, 100);            // WHY line 1: delegates to Player(name, hp) so validation runs once
}</code></pre>
        `,
        stepper: {
          title: "Object Instantiation & `this(...)` Chaining",
          code: `class Timer {
    int seconds;
    Timer() { this(60); }
    Timer(int seconds) { this.seconds = seconds; }
    void tick() { this.seconds--; }
}
Timer a = new Timer();
Timer b = new Timer(10);
a.tick();`,
          steps: [
            { line: 7, vars: { "a": "allocating..." }, output: "", note: "`new Timer()` calls the 0-arg constructor on line 3." },
            { line: 3, vars: { "this": "a", "call": "this(60)" }, output: "", note: "Line 3 delegates immediately to `Timer(int seconds)` with `60`." },
            { line: 4, vars: { "a.seconds": "60" }, output: "", note: "`this.seconds = 60` initializes `a`'s heap field." },
            { line: 8, vars: { "a.seconds": "60", "b.seconds": "10" }, output: "", note: "`new Timer(10)` allocates a separate heap object `b` with `seconds = 10`." },
            { line: 9, vars: { "a.seconds": "59", "b.seconds": "10" }, output: "", note: "`a.tick()` passes `a` implicitly as `this`, decrementing only `a.seconds`." }
          ]
        },
        examples: [
          {
            title: "Overloaded Constructors with `this(...)`",
            code: `class Player {
    private final String name;
    private int hp;

    public Player(String name) {
        this(name, 100);
    }

    public Player(String name, int hp) {
        this.name = name;
        this.hp = Math.max(0, hp);
    }

    public void damage(int amt) { hp = Math.max(0, hp - amt); }
    public String status() { return name + " (" + hp + " HP)"; }
}

public class Main {
    public static void main(String[] args) {
        Player p1 = new Player("Aria");
        Player p2 = new Player("Zed", 60);
        p1.damage(25);
        System.out.println(p1.status() + " | " + p2.status());
    }
}`,
            predictPrompt: "What happens if `hp` is passed as `-10` to `new Player(\"Zed\", -10)`?",
            expectedOutput: "Aria (75 HP) | Zed (60 HP)",
            explanation: "Step 1: `new Player(\"Aria\")` invokes the 1-arg constructor, which chains via `this(\"Aria\", 100)` into the 2-arg constructor (`p1.hp = 100`). -> Step 2: `new Player(\"Zed\", 60)` enters the 2-arg constructor directly (`p2.hp = 60`; if `-10` were passed, `Math.max(0, -10)` would clamp to `0`). -> Step 3: `p1.damage(25)` reduces `p1.hp` to `75`, printing `Aria (75 HP) | Zed (60 HP)`."
          }
        ],
        questions: [
          {
            id: "u6-l1-q1",
            type: "mcq",
            prompt: "A student writes `public void Box(int size) { this.size = size; }` inside `class Box`. What happens when calling `new Box(5)`?",
            options: [
              "Initializes `size` to `5`",
              "Compile error: adding `void` makes `Box(int)` a regular method, so `new Box(5)` finds no matching constructor",
              "Throws `NullPointerException`",
              "Sets `size` to `0`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Constructors NEVER have a return type, not even `void`.",
              "Correct! `public void Box(int)` is a method named `Box`, leaving only the default 0-arg constructor.",
              "Caught at compile time.",
              "`new Box(5)` fails to compile."
            ],
            explanation: "Constructors never declare a return type."
          },
          {
            id: "u6-l1-q2",
            type: "mcq",
            prompt: "Where MUST `this(...)` appear when chaining to another constructor in the same class?",
            options: [
              "Anywhere in the constructor body",
              "As the very first statement of the constructor",
              "Only at the end of the constructor",
              "Inside a helper method"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Calling `this(...)` after other statements fails compilation.",
              "Correct! `this(...)` must be the very first statement in the constructor.",
              "Fails compilation.",
              "Methods cannot call `this(...)`."
            ],
            explanation: "Constructor delegation (`this(...)`) must be statement #1 in a constructor."
          },
          {
            id: "u6-l1-q3",
            type: "mcq",
            buildsOn: "Connects Unit 4",
            prompt: "Inside `Counter c = new Counter(); c.inc();`, how does `inc()` know which `Counter`'s field to increment?",
            options: [
              "Via a global static variable",
              "Java implicitly passes `c`'s reference as the hidden `this` parameter",
              "By searching all `Counter` objects in memory",
              "It always updates the most recently created object"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Instance methods receive `this`, not a static global.",
              "Correct! Every instance method receives `this` as an implicit parameter pointing to the receiver object.",
              "No search occurs.",
              "Any instance can be invoked at any time."
            ],
            explanation: "Instance methods implicitly pass the receiver reference as `this`."
          },
          {
            id: "u6-l1-q4",
            type: "blank",
            prompt: "What keyword allocates a new object instance on the heap and invokes its constructor?",
            placeholder: "keyword",
            acceptedAnswers: ["new"],
            explanation: "`new ClassName(args)` allocates heap memory and executes the matching constructor."
          }
        ],
        challenges: [
          {
            id: "u6-l1-ch1",
            shortTitle: "Rectangle Class",
            title: "Lab 6.1A: `Rectangle` with Constructor Chaining",
            shortGoal: "Implement `class Rectangle` with 1-arg square chaining, `area()`, and `perimeter()`.",
            promptHtml: `
              <p>Complete the guided steps in <code>class Rectangle</code> with <code>private final double width, height</code>:</p>
              <ul>
                <li><code>public Rectangle(double width, double height)</code></li>
                <li><code>public Rectangle(double side)</code> chaining via <code>this(side, side)</code></li>
                <li><code>public double area()</code> and <code>public double perimeter()</code></li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Never put <code>void</code> on a constructor signature (<code>public void Rectangle(...)</code> makes it a method!).</li>
                  <li><code>this(side, side);</code> MUST be the very first statement inside the 1-arg constructor.</li>
                </ul>
              </div>
            `,
            starterCode: `class Rectangle {
    private double width;
    private double height;

    public Rectangle(double side) {
        // STEP 1: Replace with this(side, side); to chain to the 2-arg constructor
    }

    public Rectangle(double width, double height) {
        // STEP 2: Assign this.width = width; and this.height = height;
    }

    // STEP 3: Implement area() -> width * height and perimeter() -> 2 * (width + height)
    public double area() { return 0; }
    public double perimeter() { return 0; }
}

public class Main {
    public static void main(String[] args) {
        Rectangle sq = new Rectangle(5);
        System.out.println("sq area=" + sq.area() + " perim=" + sq.perimeter());
    }
}`,
            hints: [
              "`public Rectangle(double side) { this(side, side); }`",
              "Perimeter is `2.0 * (width + height)` and area is `width * height`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        Rectangle r = new Rectangle(4, 5);
        check("area(4,5)", Math.abs(r.area() - 20.0) < 1e-9, 20.0, r.area());
        check("perimeter(4,5)", Math.abs(r.perimeter() - 18.0) < 1e-9, 18.0, r.perimeter());
        Rectangle sq = new Rectangle(6);
        check("square area(6)", Math.abs(sq.area() - 36.0) < 1e-9, 36.0, sq.area());
    }
}`
          },
          {
            id: "u6-l1-ch2",
            shortTitle: "Fraction Class",
            title: "Lab 6.1B: Auto-Simplifying `Fraction` Class",
            shortGoal: "Combine OOP constructors with Euclidean `gcd` from Unit 4.",
            buildsOn: "Connects Unit 4",
            promptHtml: `
              <p>Implement <code>class Fraction</code> storing reduced <code>private final int num, den</code> (always keep <code>den &gt; 0</code>; throw <code>IllegalArgumentException</code> if <code>den == 0</code>):</p>
              <ul>
                <li><code>public Fraction(int num, int den)</code>: reduce using Euclidean GCD!</li>
                <li><code>public Fraction(int whole)</code>: chains via <code>this(whole, 1)</code></li>
                <li><code>public Fraction add(Fraction other)</code>: returns a new simplified <code>Fraction</code></li>
                <li><code>@Override public String toString()</code>: returns <code>num + "/" + den</code></li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>gcd(num, den)</code> when <code>num</code> is negative yields a negative GCD unless you pass <code>Math.abs(num)</code>!</li>
                  <li>Notice <code>num</code> and <code>den</code> are <code>final</code>, so normalize sign and divide by <code>g</code> in local variables BEFORE assigning <code>this.num = ...; this.den = ...;</code> (or mutate parameters first).</li>
                </ul>
              </div>
            `,
            starterCode: `class Fraction {
    private final int num;
    private final int den;

    public Fraction(int whole) {
        this(whole, 1);
    }

    public Fraction(int num, int den) {
        // TODO: reject den==0, normalize sign to num, divide by gcd
        this.num = num;
        this.den = den;
    }

    public Fraction add(Fraction other) {
        // TODO: a/b + c/d = (a*d + c*b) / (b*d)
        return this;
    }

    @Override
    public String toString() { return num + "/" + den; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Fraction(2, 4).add(new Fraction(1, 6)));
    }
}`,
            hints: [
              "If `den < 0`, negate both `num = -num; den = -den;`.",
              "Compute `int g = gcd(Math.abs(num), den);` and divide both `num /= g; den /= g;`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("reduce 6/8 -> 3/4", "3/4".equals(new Fraction(6, 8).toString()), "3/4", new Fraction(6, 8).toString());
        check("negative den 2/-4 -> -1/2", "-1/2".equals(new Fraction(2, -4).toString()), "-1/2", new Fraction(2, -4).toString());
        check("1/2 + 1/6 -> 2/3", "2/3".equals(new Fraction(2, 4).add(new Fraction(1, 6)).toString()), "2/3", new Fraction(2, 4).add(new Fraction(1, 6)).toString());
    }
}`
          }
        ]
      },
      {
        id: "u6-l2",
        code: "6.2",
        title: "Encapsulation, Invariants, Defensive Copying & Composition",
        summary: "Guard class invariants with `private` visibility, protect mutable fields with defensive copies, and compose objects (`has-a`).",
        objectives: [
          "Enforce invariants across constructors and mutators",
          "Prevent aliasing leaks using defensive copying on arrays",
          "Compose objects (`Order` has-a `Customer`) cleanly"
        ],
        conceptHtml: `
          <h3>1. Encapsulation &amp; Class Invariants</h3>
          <p><strong>The Problem:</strong> Making fields <code>public</code> lets any caller execute <code>account.balance = -5000;</code> or <code>date.month = 99;</code>, bypassing all validation checks.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Hide data behind <code>private</code> fields and expose only validated constructors and methods. Every rule that must always stay true (like <code>balance &gt;= 0</code>) is an <strong>invariant</strong> enforced at every entry point.</p>
          <pre class="code-block"><code>public boolean sell(int amt) {
    if (amt &lt;= 0 || amt &gt; stock) return false; // WHY guard: enforces invariant stock &gt;= 0
    stock -= amt;
    return true;
}</code></pre>

          <h3>2. Defensive Copying (Closing Reference Backdoors)</h3>
          <p><strong>The Problem:</strong> Even with <code>private int[] scores;</code>, storing <code>this.scores = raw;</code> or returning <code>return scores;</code> leaves a live backdoor—the caller still holds an alias to your internal heap array!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Look at what happens without vs. with <code>Arrays.copyOf</code>:</p>
          <pre class="code-block">NO copy:   caller raw ---&gt; [ 10, 20 ] &lt;--- sb.scores   (raw[0] = 999 corrupts sb!)
WITH copy: caller raw ---&gt; [ 999, 20 ]   |   sb.scores ---&gt; [ 10, 20 ] (isolated!)</pre>
          <pre class="code-block"><code>public ScoreBoard(int[] initial) {
    this.scores = Arrays.copyOf(initial, initial.length); // WHY: isolates constructor from caller
}
public int[] getScores() {
    return Arrays.copyOf(scores, scores.length);          // WHY: isolates getter from caller writes
}</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Thinking <code>private final</code> Prevents Contents Mutation</strong>
            <code>private final int[] scores</code> prevents reassigning <code>this.scores = otherArray</code>, NOT mutating <code>scores[0] = -1</code>! Pair <code>final</code> with defensive copies (or <code>List.copyOf</code>) for true immutability.
          </div>

          <h3>3. Composition (<code>has-a</code> Ownership)</h3>
          <p><strong>The Problem:</strong> Beginners overuse inheritance (making <code>Car extends Engine</code> just to reuse fields), creating nonsensical type hierarchies.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Ask: "Is A a kind of B (<code>is-a</code>), or does A own/use B (<code>has-a</code>)?" A <code>Car</code> has an <code>Engine</code> and an <code>Order</code> has a <code>Customer</code>—model ownership with private fields inside the parent class rather than inheritance.</p>
        `,
        examples: [
          {
            title: "Defensive Copying Protects Private Array Invariant",
            code: `import java.util.Arrays;

class ScoreBoard {
    private final int[] scores;

    public ScoreBoard(int[] initial) {
        this.scores = Arrays.copyOf(initial, initial.length);
    }

    public int[] getScores() {
        return Arrays.copyOf(scores, scores.length);
    }
}

public class Main {
    public static void main(String[] args) {
        int[] raw = {10, 20};
        ScoreBoard sb = new ScoreBoard(raw);
        raw[0] = 999;              // caller mutates input array
        sb.getScores()[1] = -500;  // caller mutates returned array
        System.out.println(Arrays.toString(sb.getScores()));
    }
}`,
            predictPrompt: "Why does `sb` still hold `[10, 20]` despite both external mutations?",
            expectedOutput: "[10, 20]",
            explanation: "Step 1: `new ScoreBoard(raw)` copies `{10, 20}` into a new heap array owned privately by `sb`. -> Step 2: `raw[0] = 999` mutates only the caller's original array (`sb.scores` stays `[10, 20]`). -> Step 3: `sb.getScores()[1] = -500` mutates only the temporary copy returned by `getScores()`, so `sb`'s second `getScores()` still prints `[10, 20]`."
          }
        ],
        questions: [
          {
            id: "u6-l2-q1",
            type: "mcq",
            buildsOn: "Connects Unit 5",
            prompt: "A class stores `private int[] data;` and implements `public int[] getData() { return data; }`. What risk exists?",
            options: [
              "Compile error returning a private field",
              "External code can mutate `obj.getData()[0] = -1`, corrupting `obj`'s internal state",
              "Array length doubles",
              "Throws `IllegalAccessException`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Returning a reference to a private field compiles fine.",
              "Correct! Returning the internal array reference leaks mutability; return `Arrays.copyOf(data, data.length)` instead.",
              "Length stays fixed.",
              "No exception occurs."
            ],
            explanation: "Always defensively copy mutable fields on input and output."
          },
          {
            id: "u6-l2-q2",
            type: "mcq",
            prompt: "Which relationship is best modeled with **Composition** (`has-a`) rather than Inheritance (`is-a`)?",
            options: [
              "`SavingsAccount` and `BankAccount`",
              "`Car` and `Engine`",
              "`Square` and `Shape`",
              "`Manager` and `Employee`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "A SavingsAccount IS-A BankAccount.",
              "Correct! A `Car` HAS-A `Engine` (composition), it is not a subtype of `Engine`.",
              "A Square IS-A Shape.",
              "A Manager IS-A Employee."
            ],
            explanation: "Use composition for `has-a` ownership (`Car` has an `Engine`)."
          },
          {
            id: "u6-l2-q3",
            type: "mcq",
            prompt: "What does `private final List<String> tags;` mean in Java?",
            options: [
              "The `List` elements can never be modified",
              "The `tags` field reference cannot be reassigned to a different `List`, though the list contents could still mutate unless unmodifiable",
              "Only one `tags` list exists across all objects",
              "Compile error on `List`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`final` locks the reference variable, NOT the object's mutability.",
              "Correct! `final` prevents `this.tags = otherList`, so pair `final` with `List.copyOf(...)` for true immutability.",
              "Without `static`, each instance has its own `tags` field.",
              "Completely valid."
            ],
            explanation: "`final` makes the reference constant, not the underlying mutable object."
          },
          {
            id: "u6-l2-q4",
            type: "blank",
            prompt: "Which Java access modifier grants visibility to classes in the same package AND subclasses, while hiding from unrelated external packages?",
            placeholder: "modifier",
            acceptedAnswers: ["protected"],
            explanation: "`protected` allows access within the same package and by subclasses."
          }
        ],
        challenges: [
          {
            id: "u6-l2-ch1",
            shortTitle: "InventoryItem",
            title: "Lab 6.2A: Encapsulated `InventoryItem`",
            shortGoal: "Enforce stock invariants in `InventoryItem`.",
            promptHtml: `
              <p>Complete the guided steps in <code>class InventoryItem</code> with <code>private final String name</code> and <code>private int stock</code>:</p>
              <ul>
                <li>Constructor clamps negative <code>initialStock</code> to <code>0</code></li>
                <li><code>restock(int amt)</code> adds only if <code>amt &gt; 0</code></li>
                <li><code>sell(int amt)</code> subtracts and returns <code>true</code> only if <code>amt &gt; 0 &amp;&amp; amt &lt;= stock</code></li>
                <li><code>getStock()</code></li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Allowing <code>sell(-5)</code> when checking only <code>amt &lt;= stock</code> actually ADDS 5 to stock (<code>stock - (-5)</code>)! Guard <code>amt &lt;= 0</code> in both <code>restock</code> and <code>sell</code>.</li>
                  <li>Verify <code>sell(stock)</code> (selling exact remaining stock) succeeds and leaves <code>stock == 0</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `class InventoryItem {
    private final String name;
    private int stock;

    public InventoryItem(String name, int initialStock) {
        this.name = name;
        this.stock = Math.max(0, initialStock);
    }

    public void restock(int amt) {
        // STEP 1: Add amt to stock only when amt > 0
        
    }

    public boolean sell(int amt) {
        // STEP 2: Return false if amt <= 0 or amt > stock; otherwise subtract amt and return true
        return false;
    }

    // STEP 3: Return current stock from getStock()
    public int getStock() { return 0; }
}

public class Main {
    public static void main(String[] args) {
        InventoryItem item = new InventoryItem("Keycap", 5);
        System.out.println(item.sell(3) + " left=" + item.getStock());
    }
}`,
            hints: [
              "In `restock`: `if (amt > 0) stock += amt;`",
              "In `sell`: `if (amt <= 0 || amt > stock) return false; stock -= amt; return true;`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        InventoryItem item = new InventoryItem("Mouse", -4);
        check("negative init -> 0", item.getStock() == 0, 0, item.getStock());
        item.restock(10);
        item.restock(-3);
        check("restock ignores <=0", item.getStock() == 10, 10, item.getStock());
        check("sell 4 -> true", item.sell(4) && item.getStock() == 6, "true/6", "ok/" + item.getStock());
        check("sell 8 -> false", !item.sell(8) && item.getStock() == 6, "false/6", "ok/" + item.getStock());
    }
}`
          },
          {
            id: "u6-l2-ch2",
            shortTitle: "Defensive Gradebook",
            title: "Lab 6.2B: Defensive-Copied `QuizScores` Class",
            shortGoal: "Protect internal `int[]` state from external mutations in constructor and getter.",
            buildsOn: "Connects Unit 5",
            promptHtml: `
              <p>Implement <code>class QuizScores</code> wrapping a <code>private final int[] scores</code>:</p>
              <ul>
                <li><code>public QuizScores(int[] raw)</code>: defensively copy <code>raw</code> using <code>Arrays.copyOf</code></li>
                <li><code>public int[] getScores()</code>: return a defensive copy</li>
                <li><code>public double average()</code>: return mean (or <code>0.0</code> if empty)</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Copying inside the constructor ONLY (and returning <code>return scores;</code> directly from <code>getScores()</code>) still fails the test when callers mutate the returned array!</li>
                  <li>Remember floating-point division <code>(double) sum / scores.length</code> inside <code>average()</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.Arrays;

class QuizScores {
    private final int[] scores;

    public QuizScores(int[] raw) {
        // TODO: defensive copy
        this.scores = new int[0];
    }

    public int[] getScores() {
        // TODO: defensive copy
        return new int[0];
    }

    public double average() {
        // TODO
        return 0.0;
    }
}

public class Main {
    public static void main(String[] args) {
        int[] raw = {80, 90};
        QuizScores qs = new QuizScores(raw);
        raw[0] = 0;
        System.out.println(qs.average());
    }
}`,
            hints: [
              "Copy on both boundaries: `this.scores = Arrays.copyOf(raw, raw.length);` in the constructor and `return Arrays.copyOf(scores, scores.length);` in the getter.",
              "In `average()`: guard `if (scores.length == 0) return 0.0;`, then sum as `long` or `double` and divide by `scores.length`."
            ],
            testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[] raw = {80, 90};
        QuizScores qs = new QuizScores(raw);
        raw[0] = 0;
        qs.getScores()[1] = 0;
        check("immune to caller mutation", Arrays.equals(qs.getScores(), new int[]{80, 90}), "[80, 90]", Arrays.toString(qs.getScores()));
        check("average == 85.0", Math.abs(qs.average() - 85.0) < 1e-9, 85.0, qs.average());
    }
}`
          }
        ]
      },
      {
        id: "u6-l3",
        code: "6.3",
        title: "`static` Members, `equals`/`hashCode` & Java 21 `record`s",
        summary: "Separate class-wide `static` members from instance state, implement value equality cleanly, and model immutable data with Java 21 `record`s.",
        objectives: [
          "Explain why `static` methods have no `this` reference",
          "Override `toString()` and understand `equals()`/`hashCode()`",
          "Write Java 21 `record` types with compact validation constructors"
        ],
        conceptHtml: `
          <h3>1. <code>static</code> (Class-Wide) vs. Instance Members</h3>
          <p><strong>The Problem:</strong> How do you track how many <code>Ticket</code> objects have been created across the whole app, or write a helper like <code>Math.max</code> that needs no object instance?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Normal fields live inside <em>each</em> heap instance; <code>static</code> fields live once on the <strong>class itself</strong> and are shared by every object of that type. Because a <code>static</code> method can run without any instance, it has <strong>no <code>this</code></strong> pointer and cannot read instance fields directly:</p>
          <pre class="code-block">Class Ticket:  [ static nextId = 1002 ]  &lt;-- ONE shared slot
Instance t1:   { id: 1000, title: "Auth" }
Instance t2:   { id: 1001, title: "UI"   }</pre>
          <pre class="code-block"><code>static int totalIssued() {
    return nextId - 1000;       // WHY works: only reads static class field (no 'this' needed)
}</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Calling an Instance Field from <code>static</code> Context</strong>
            Writing <code>System.out.println(title);</code> inside a <code>static</code> method fails with <code>non-static variable title cannot be referenced from a static context</code>—pass an instance parameter or make the method non-static!
          </div>

          <h3>2. The <code>Object</code> Contract: <code>toString</code>, <code>equals</code> &amp; <code>hashCode</code></h3>
          <p><strong>The Problem:</strong> Without overrides, printing your class shows <code>Ticket@4f023edb</code> and <code>t1.equals(t2)</code> checks memory addresses (<code>==</code>) just like arrays.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Every class inherits default identity behavior from <code>java.lang.Object</code>. Override <code>toString()</code> for human-readable output, and whenever you override <code>equals(Object o)</code> for logical value equality, <em>always</em> override <code>hashCode()</code> consistently so HashMaps/HashSets (Unit 10) don't break.</p>

          <h3>3. Java 21 <code>record</code> Data Carriers &amp; Compact Constructors</h3>
          <p><strong>The Problem:</strong> Writing immutable data classes by hand requires ~50 lines of <code>private final</code> fields, constructor, getters, <code>equals</code>, <code>hashCode</code>, and <code>toString</code>—prone to copy-paste bugs when a field changes.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> One line—<code>record Money(String currency, int cents) {}</code>—asks Java 21 to generate all 5 parts automatically (with zero-prefix accessors like <code>m.cents()</code> instead of <code>getCents()</code>). To validate or normalize inputs, add a <strong>compact constructor</strong> (no parameter parentheses!) that transforms parameters before Java locks them into the <code>final</code> fields:</p>
          <pre class="code-block"><code>record Money(String currency, int cents) {
    Money {                                       // WHY no params: compact constructor shares header
        if (cents &lt; 0) throw new IllegalArgumentException();
        currency = currency.strip().toUpperCase();// WHY assign param: sets final field afterward!
    }
}</code></pre>
        `,
        examples: [
          {
            title: "Java 21 `record` with Compact Normalization + `static` Method",
            code: `record Money(String currency, int cents) {
    Money {
        if (cents < 0) throw new IllegalArgumentException("Negative cents");
        currency = currency.strip().toUpperCase();
    }

    public static Money dollars(int d) {
        return new Money("USD", d * 100);
    }

    public String display() {
        return "%s %.2f".formatted(currency, cents / 100.0);
    }
}

public class Main {
    public static void main(String[] args) {
        Money m1 = new Money(" usd ", 1250);
        Money m2 = new Money("USD", 1250);
        System.out.println(m1 + " | eq=" + m1.equals(m2));
        System.out.println(Money.dollars(5).display());
    }
}`,
            predictPrompt: "What does `m1.equals(m2)` return after `m1`'s compact constructor normalizes `\" usd \"`?",
            expectedOutput: "Money[currency=USD, cents=1250] | eq=true\nUSD 5.00",
            explanation: "Step 1: `new Money(\" usd \", 1250)` enters the compact constructor (`cents >= 0` passes), which strips and uppercases `currency` to `\"USD\"` before storing it in `m1`'s final field. -> Step 2: `m2` stores `\"USD\", 1250`. Auto-generated `equals()` compares field values and returns `true`, while `toString()` formats `Money[currency=USD, cents=1250]`. -> Step 3: `Money.dollars(5)` calls the static factory returning `Money(\"USD\", 500)`, whose `.display()` formats `USD 5.00`."
          }
        ],
        questions: [
          {
            id: "u6-l3-q1",
            type: "mcq",
            prompt: "Given `record User(String name, int level) {}` and `var u = new User(\"Kai\", 4);`, how do you access `level`?",
            options: ["`u.getLevel()`", "`u.level()`", "`u.level`", "`User.level(u)`"],
            answerIndex: 1,
            optionExplanations: [
              "Record accessors do not use a `get` prefix.",
              "Correct! Record accessors share the exact component name: `u.level()`.",
              "`level` is `private final`, inaccessible directly outside `User`.",
              "Accessors are instance methods."
            ],
            explanation: "Java records generate `u.name()` and `u.level()`."
          },
          {
            id: "u6-l3-q2",
            type: "mcq",
            prompt: "Why does calling an instance field `balance` directly from inside `public static void printInfo()` fail to compile?",
            options: [
              "Static methods cannot have `void` return type",
              "Static methods belong to the class and have no `this` instance reference",
              "`balance` must be `public`",
              "Static methods cannot print"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`main` itself is `public static void`.",
              "Correct! Without an object instance (`this`), Java doesn't know which object's `balance` you mean.",
              "Visibility isn't the issue.",
              "Static methods can print freely."
            ],
            explanation: "A `static` context has no `this` reference."
          },
          {
            id: "u6-l3-q3",
            type: "mcq",
            prompt: "Which feature is ALLOWED inside a Java 21 `record`?",
            options: [
              "Adding mutable instance fields like `private int count;` inside the body",
              "Extending another class (`record Dog() extends Animal`)",
              "Adding custom methods, static fields/methods, and implementing interfaces",
              "Writing setter methods that reassign record components"
            ],
            answerIndex: 2,
            optionExplanations: [
              "Records forbid non-static instance fields outside the header.",
              "Records implicitly extend `java.lang.Record` and cannot extend any class.",
              "Correct! Records can declare methods, `static` members, compact constructors, and implement interfaces.",
              "Record components are `final`."
            ],
            explanation: "Records are shallowly immutable data carriers that can implement interfaces and define methods/static helpers."
          },
          {
            id: "u6-l3-q4",
            type: "blank",
            prompt: "Which annotation should you place above `public String toString()` to catch typos at compile time?",
            placeholder: "@...",
            acceptedAnswers: ["@Override"],
            explanation: "`@Override` asks the compiler to verify you truly overrode `Object.toString()`."
          }
        ],
        challenges: [
          {
            id: "u6-l3-ch1",
            shortTitle: "Record Temperature",
            title: "Lab 6.3A: Java 21 `record Temperature`",
            shortGoal: "Define a validated `record Temperature(double celsius)` with `toFahrenheit()`.",
            promptHtml: `
              <p>Complete the guided steps in <code>record Temperature(double celsius)</code>:</p>
              <ul>
                <li>A compact constructor throwing <code>IllegalArgumentException</code> if <code>celsius &lt; -273.15</code></li>
                <li><code>public double toFahrenheit()</code> returning <code>celsius * 9.0 / 5.0 + 32.0</code></li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Inside a compact constructor, write <code>Temperature { ... }</code> WITHOUT parentheses <code>(double celsius)</code>, and never assign <code>this.celsius = celsius;</code> (Java does that automatically!).</li>
                  <li>Writing <code>9 / 5</code> instead of <code>9.0 / 5.0</code> performs integer division (<code>1</code> instead of <code>1.8</code>!).</li>
                </ul>
              </div>
            `,
            starterCode: `record Temperature(double celsius) {
    // STEP 1: Write compact constructor Temperature { ... } throwing IllegalArgumentException if celsius < -273.15
    Temperature {
        
    }

    // STEP 2: Return celsius * 9.0 / 5.0 + 32.0 from toFahrenheit()
    public double toFahrenheit() {
        return 0.0;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Temperature(100).toFahrenheit());
    }
}`,
            hints: [
              "`Temperature { if (celsius < -273.15) throw new IllegalArgumentException(\"Too cold\"); }`",
              "Inside `toFahrenheit()`, compute `celsius * 9.0 / 5.0 + 32.0`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        Temperature t = new Temperature(100.0);
        check("100C -> 212F", Math.abs(t.toFahrenheit() - 212.0) < 1e-9, 212.0, t.toFahrenheit());
        check("value equals", t.equals(new Temperature(100.0)), true, t.equals(new Temperature(100.0)));
        boolean threw = false;
        try { new Temperature(-300.0); } catch (IllegalArgumentException e) { threw = true; }
        check("rejects < -273.15", threw, "IllegalArgumentException", threw);
    }
}`
          },
          {
            id: "u6-l3-ch2",
            shortTitle: "Static ID Tickets",
            title: "Lab 6.3B: Auto-ID `Ticket` Class",
            shortGoal: "Use a `static` counter to assign unique sequential IDs and override `toString()`.",
            promptHtml: `
              <p>Implement <code>class Ticket</code>:</p>
              <ul>
                <li><code>private static int nextId = 1000;</code></li>
                <li><code>public Ticket(String title)</code> assigns <code>id = nextId++</code> and stores <code>title</code></li>
                <li><code>public int getId()</code> and <code>public static int totalIssued()</code> (returns <code>nextId - 1000</code>)</li>
                <li><code>@Override public String toString()</code> returning <code>"#" + id + ":" + title</code></li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Using pre-increment <code>++nextId</code> assigns <code>1001</code> to the first ticket instead of <code>1000</code>—use post-increment <code>nextId++</code>!</li>
                  <li>Verify <code>totalIssued()</code> is declared <code>static</code> so tests can call <code>Ticket.totalIssued()</code> without an instance.</li>
                </ul>
              </div>
            `,
            starterCode: `class Ticket {
    private static int nextId = 1000;
    private final int id;
    private final String title;

    // TODO: constructor, getId(), static totalIssued(), toString()
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Ticket("Bug") + " total=" + Ticket.totalIssued());
    }
}`,
            hints: [
              "Assign `this.id = nextId++;` and `this.title = title;` inside `public Ticket(String title)`.",
              "Declare `public static int totalIssued() { return nextId - 1000; }` and `@Override public String toString() { return \"#\" + id + \":\" + title; }`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int before = Ticket.totalIssued();
        Ticket t1 = new Ticket("Auth");
        Ticket t2 = new Ticket("UI");
        check("sequential IDs", t2.getId() == t1.getId() + 1, t1.getId() + 1, t2.getId());
        check("totalIssued +2", Ticket.totalIssued() == before + 2, before + 2, Ticket.totalIssued());
        check("toString format", ("#" + t1.getId() + ":Auth").equals(t1.toString()), "#" + t1.getId() + ":Auth", t1.toString());
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u6-capstone",
      title: "Unit 6 Capstone: Classes, Encapsulation & Records",
      summary: "Integrate `static` state, heap references, invariants, `toString()`, and Java 21 `record`s.",
      objectives: [
        "Trace `static` vs instance state alongside record equality",
        "Verify immutability & defensive encapsulation rules",
        "Build a `BankAccount` + `Receipt` record system"
      ],
      questions: [
        {
          id: "u6-cap-q1",
          type: "mcq",
          buildsOn: "Connects Unit 2",
          prompt: "What does this program print?",
          code: `record Tag(String code) {}
class Badge {
    static int total = 0;
    private final Tag tag;
    Badge(String s) { this.tag = new Tag(s); total++; }
    Tag getTag() { return tag; }
}
public class Main {
    public static void main(String[] args) {
        Badge b1 = new Badge("VIP");
        Badge b2 = new Badge("VIP");
        System.out.println(Badge.total + ":" + (b1 == b2) + ":" + b1.getTag().equals(b2.getTag()));
    }
}`,
          options: ["`2:false:false`", "`2:false:true`", "`1:false:true`", "`2:true:true`"],
          answerIndex: 1,
          optionExplanations: [
            "Record `Tag` generates value-based `equals()`, so two `Tag(\"VIP\")` values are `.equals()`.",
            "Correct! `total` is `2`, `b1 == b2` is `false` (distinct objects), and `Tag.equals()` is `true`.",
            "`total` is `static`, shared across both `Badge` creations.",
            "`b1` and `b2` are separate objects."
          ],
          explanation: "Tests `static` state, `==` object identity, and record value equality."
        },
        {
          id: "u6-cap-q2",
          type: "blank",
          prompt: "If a class declares `private final int[] items;` and returns `items` directly from `getItems()`, what defensive method from `java.util.Arrays` fixes the encapsulation leak?",
          placeholder: "Arrays.___(...)",
          acceptedAnswers: ["Arrays.copyOf", "Arrays.copyOf(items, items.length)", "copyOf"],
          explanation: "`Arrays.copyOf(items, items.length)` returns an independent copy."
        }
      ],
      challenge: {
        id: "u6-cap-ch",
        shortTitle: "BankAccount + Receipt",
        title: "Unit 6 Capstone Lab: `BankAccount` & `Receipt` Record System",
        shortGoal: "Combine an encapsulated `BankAccount` class, `static` tracking, and a Java 21 `record`.",
        promptHtml: `
          <p>Implement:</p>
          <ul>
            <li><code>record Receipt(String owner, double amount, double balanceAfter) {}</code></li>
            <li><code>class BankAccount</code> with <code>static int getAccountCount()</code>, <code>BankAccount(String owner, double initialBalance)</code> (clamp negative balance to 0), <code>Receipt deposit(double amt)</code>, <code>boolean withdraw(double amt)</code>, and <code>double getBalance()</code>.</li>
          </ul>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Notice <code>deposit(double amt)</code> returns a <code>Receipt</code> record even if <code>amt &lt;= 0</code> (leaving balance unchanged and passing <code>0</code> or clamped amount), whereas <code>withdraw</code> returns <code>boolean</code>!</li>
              <li>Do NOT reset <code>accountCount</code> anywhere—only increment <code>accountCount++</code> inside the constructor.</li>
            </ul>
          </div>
        `,
        starterCode: `record Receipt(String owner, double amount, double balanceAfter) {}

class BankAccount {
    private static int accountCount = 0;
    private final String owner;
    private double balance;

    // TODO: constructor, static getAccountCount(), deposit(), withdraw(), getBalance()
}

public class Main {
    public static void main(String[] args) {
        BankAccount acc = new BankAccount("Sam", 100.0);
        System.out.println(acc.deposit(50.0));
        System.out.println(acc.withdraw(40.0) + " bal=" + acc.getBalance());
    }
}`,
        hints: [
          "Increment `accountCount++` inside the `BankAccount` constructor.",
          "`deposit(amt)` adds `amt` if `amt > 0` and returns `new Receipt(owner, Math.max(0, amt), balance)`."
        ],
        testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int before = BankAccount.getAccountCount();
        BankAccount a1 = new BankAccount("Ada", 100.0);
        BankAccount a2 = new BankAccount("Lin", -50.0);
        check("accountCount +2", BankAccount.getAccountCount() == before + 2, before + 2, BankAccount.getAccountCount());
        check("negative init -> 0", Math.abs(a2.getBalance()) < 1e-9, 0.0, a2.getBalance());
        Receipt r = a1.deposit(25.0);
        check("deposit Receipt", "Ada".equals(r.owner()) && Math.abs(r.balanceAfter() - 125.0) < 1e-9, 125.0, r.balanceAfter());
        check("overdraw false", !a1.withdraw(200.0) && Math.abs(a1.getBalance() - 125.0) < 1e-9, false, a1.withdraw(200.0));
        check("valid withdraw", a1.withdraw(25.0) && Math.abs(a1.getBalance() - 100.0) < 1e-9, 100.0, a1.getBalance());
    }
}`
      }
    }
  }
);
