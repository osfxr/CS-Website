window.JAVA21_UNITS = window.JAVA21_UNITS || [];

window.JAVA21_UNITS.push(
  // =========================================================================
  // UNIT 3: LOOPS & ITERATIVE PROBLEM SOLVING
  // =========================================================================
  {
    id: "u3",
    number: 3,
    title: "Loops & Iterative Problem Solving",
    flashcards: [
      {
        id: "fc-u3-1",
        front: "When is `while` the right choice over `for`, and why does the sentinel pattern use a priming read?",
        back: "Use `while` when iteration count is unknown beforehand. Reading the first item before `while (val != sentinel)` prevents processing the sentinel value itself."
      },
      {
        id: "fc-u3-2",
        front: "How many times does `for (int i = a; i < b; i++)` run vs `i <= b`?",
        back: "`i < b` runs `b - a` times (`a` through `b - 1`). `i <= b` runs `b - a + 1` times (`a` through `b`)."
      },
      {
        id: "fc-u3-3",
        front: "What is the time complexity difference between `String` concatenation (`s += ch`) in a loop vs `StringBuilder`?",
        back: "Because Strings are immutable (Unit 1), `s += ch` copies the entire string each step (`O(n^2)`), whereas `StringBuilder.append()` runs in `O(n)` amortized time."
      }
    ],
    lessons: [
      {
        id: "u3-l1",
        code: "3.1",
        title: "`while` & `do-while` Loops, Sentinels & Digit Math",
        summary: "Control indeterminate repetition, validate user input safely, and decompose numbers digit-by-digit using `%` and `/`.",
        objectives: [
          "Trace `while` vs `do-while` boundary behavior",
          "Implement the priming-read sentinel pattern without off-by-one bugs",
          "Use `% 10` and `/ 10` inside `while (n > 0)` loops"
        ],
        conceptHtml: `
          <h3>1. Anatomy of a Correct <code>while</code> Loop</h3>
          <p><strong>The Problem:</strong> Copying and pasting the same 4 lines 50 times doesn't work when you don't even know at compile time how many inputs a user will enter.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Every working <code>while</code> loop is a cycle built on <strong>3 pillars</strong>: <em>Initialization</em> before the loop, a <em>Continuation Test</em> checked before every pass, and <em>Progress</em> inside the body so the condition eventually becomes <code>false</code>.</p>
          <pre class="code-block"><code>int x = 1;                      // WHY (1 Init): sets starting state before first check
while (x &lt;= 4) {                // WHY (2 Test): keeps repeating while x is 1, 2, 3, or 4
    System.out.print(x + " ");
    x++;                        // WHY (3 Progress): pushes x closer to stopping condition (5)
}</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Forgetting Progress (Infinite Loop)</strong>
            Omitting <code>x++;</code> makes <code>1 &lt;= 4</code> stay <code>true</code> forever—your program freezes printing <code>1 1 1 ...</code> until it times out.
          </div>

          <h3>2. <code>while</code> vs. <code>do-while</code></h3>
          <p><strong>The Problem:</strong> Sometimes an operation MUST execute at least once before you even know whether to repeat—like counting digits when <code>n = 0</code> (which has 1 digit, not 0!) or prompting a menu once.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>while</code> checks the gate <em>before</em> entering (runs <strong>0 or more</strong> times). <code>do-while</code> runs the body <em>first</em> and checks the exit gate <em>at the bottom</em> (runs <strong>1 or more</strong> times).</p>
          <pre class="code-block"><code>int n = 0, digits = 0;
do {
    digits++;                   // WHY: runs ONCE even for n = 0 so digits becomes 1
    n /= 10;
} while (n &gt; 0);                // WHY ';': do-while ends with a required semicolon!</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Missing the Semicolon After <code>while (cond);</code></strong>
            A regular <code>while</code> header never takes a semicolon; a <code>do-while</code> footer ALWAYS requires <code>;</code> after the condition.
          </div>

          <h3>3. Sentinel Input &amp; The Priming-Read Pattern</h3>
          <p><strong>The Problem:</strong> Suppose the user types exam scores ending with <code>-1</code>: <code>80 90 100 -1</code>. Beginners read inside the loop first (<code>val = sc.nextInt(); sum += val;</code>), which accidentally adds <code>-1</code> into <code>sum</code> before exiting!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Use a <strong>priming read</strong> before the loop so the loop condition tests each value <em>before</em> processing it, then fetch the next value at the very bottom of the body:</p>
          <pre class="code-block">Input stream: [80] -&gt; [90] -&gt; [100] -&gt; [-1] (sentinel stops BEFORE sum += val)</pre>
          <pre class="code-block"><code>int val = sc.nextInt();         // WHY priming read: inspect first value BEFORE entering loop
while (val &gt;= 0) {              // WHY: if first value is -1, loop body runs 0 times!
    sum += val;
    val = sc.nextInt();         // WHY at bottom: immediately re-tests condition before next add
}</code></pre>

          <h3>4. Digit Extraction Loop (<code>% 10</code> and <code>/ 10</code>)</h3>
          <p><strong>The Problem:</strong> Beginners reach for <code>String.valueOf(n)</code> to count or reverse digits, which struggles with leading/trailing zeros and extra allocations.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Trace <code>n = 407</code>: <code>n % 10</code> grabs the rightmost digit, and <code>n /= 10</code> chops it off:</p>
          <pre class="code-block">Pass 1: n=407  -&gt; digit = 407 % 10 = 7   -&gt; rev = 0*10 + 7   = 7     -&gt; n = 407 / 10 = 40
Pass 2: n=40   -&gt; digit = 40  % 10 = 0   -&gt; rev = 7*10 + 0   = 70    -&gt; n = 40  / 10 = 4
Pass 3: n=4    -&gt; digit = 4   % 10 = 4   -&gt; rev = 70*10 + 4  = 704   -&gt; n = 4   / 10 = 0 (stop!)</pre>
        `,
        stepper: {
          title: "Digit Reversal with `while (n > 0)`",
          code: `int n = 407;
int rev = 0;
while (n > 0) {
    int digit = n % 10;
    rev = rev * 10 + digit;
    n /= 10;
}`,
          steps: [
            { line: 1, vars: { n: "407" }, output: "", note: "Initialize `n` to `407`." },
            { line: 2, vars: { n: "407", rev: "0" }, output: "", note: "`rev` starts at `0` as the reversed-number accumulator." },
            { line: 4, vars: { n: "407", rev: "0", digit: "7" }, output: "", note: "Pass 1 (`407 > 0`): extract ones digit `407 % 10 = 7`." },
            { line: 5, vars: { n: "407", rev: "7", digit: "7" }, output: "", note: "Shift `rev` left (`0 * 10`) and append `7`." },
            { line: 6, vars: { n: "40", rev: "7", digit: "7" }, output: "", note: "Integer division `407 / 10` drops the `7`, leaving `40`." },
            { line: 5, vars: { n: "40", rev: "70", digit: "0" }, output: "", note: "Pass 2 (`40 > 0`): `digit = 0`, `rev = 7 * 10 + 0 = 70`, then `n` becomes `4`." },
            { line: 6, vars: { n: "0", rev: "704", digit: "4" }, output: "", note: "Pass 3 (`4 > 0`): `digit = 4`, `rev = 704`, `n` becomes `0` &rarr; loop exits!" }
          ]
        },
        examples: [
          {
            title: "Priming-Read Sentinel Loop (Average Until Negative)",
            code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int sum = 0, count = 0;
        int val = sc.nextInt(); // priming read
        while (val >= 0) {
            sum += val;
            count++;
            val = sc.nextInt();
        }
        System.out.printf("count=%d avg=%.1f%n", count, count == 0 ? 0.0 : (double) sum / count);
    }
}`,
            stdin: "80 90 100 -1\n",
            predictPrompt: "What prints for input `80 90 100 -1`, and why isn't `-1` counted?",
            expectedOutput: "count=3 avg=90.0",
            explanation: "Step 1: Priming read sets `val = 80`. `80 >= 0` is `true` -> `sum = 80, count = 1`, reads `90`. -> Step 2: `90 >= 0` -> `sum = 170, count = 2`, reads `100`. -> Step 3: `100 >= 0` -> `sum = 270, count = 3`, reads `-1`. -> Step 4: `-1 >= 0` is `false`, so loop exits immediately and prints `count=3 avg=90.0`."
          },
          {
            title: "Integer Square Root Search (`while`)",
            code: `public class Main {
    public static void main(String[] args) {
        int n = 50;
        int k = 0;
        while ((k + 1) * (k + 1) <= n) {
            k++;
        }
        System.out.println("floor(sqrt(50)) = " + k);
    }
}`,
            predictPrompt: "What is the largest `k` where `k * k <= 50`?",
            expectedOutput: "floor(sqrt(50)) = 7",
            explanation: "Step 1: `k` starts at `0`, testing `(0+1)^2 = 1 <= 50` (`k` becomes `1`). -> Step 2: Passes continue through `k = 6`, where `(6+1)^2 = 49 <= 50` increments `k` to `7`. -> Step 3: At `k = 7`, `(7+1)^2 = 64 <= 50` is `false`, so the loop stops with `k = 7`."
          }
        ],
        questions: [
          {
            id: "u3-l1-q1",
            type: "mcq",
            prompt: "What happens if `int x = 1; while (x < 10) { System.out.print(x); }` runs?",
            options: [
              "Prints `123456789`",
              "Prints `1` once and stops",
              "Infinite loop printing `1` repeatedly because `x` never changes",
              "Compile error"
            ],
            answerIndex: 2,
            optionExplanations: [
              "`x` is never incremented inside the body.",
              "`x < 10` remains `true` forever.",
              "Correct! Without updating `x`, the condition stays `1 < 10` forever.",
              "Java compiles infinite loops without error."
            ],
            explanation: "A `while` loop must make progress toward making its condition `false`."
          },
          {
            id: "u3-l1-q2",
            type: "mcq",
            buildsOn: "Connects Unit 2",
            prompt: "In `int x = 0; while (x != 0 && 10 / x > 1) { x--; }`, how many times does the loop body run?",
            options: ["`0` times (no exception)", "`1` time", "Infinite loop", "Throws `ArithmeticException`"],
            answerIndex: 0,
            optionExplanations: [
              "Correct! `x != 0` is `false`, so short-circuit `&&` skips `10 / x` and exits immediately.",
              "Condition is `false` initially.",
              "Condition fails on the first check.",
              "Short-circuit evaluation protects against `/ 0`."
            ],
            explanation: "Short-circuit guards (Unit 2) work identically inside `while` loop conditions."
          },
          {
            id: "u3-l1-q3",
            type: "mcq",
            prompt: "What is the exact output of `int n = 5; do { System.out.print(n + \" \"); n += 3; } while (n < 5);`?",
            options: ["Nothing", "`5 `", "`5 8 `", "Infinite loop"],
            answerIndex: 1,
            optionExplanations: [
              "`do-while` runs the body once BEFORE testing the condition.",
              "Correct! It prints `5 `, increments `n` to `8`, then `8 < 5` is `false`.",
              "Condition `8 < 5` stops after the first iteration.",
              "`8 < 5` is `false`."
            ],
            explanation: "`do-while` always executes its body at least once before evaluating the loop condition."
          },
          {
            id: "u3-l1-q4",
            type: "blank",
            buildsOn: "Connects Unit 1",
            prompt: "To reverse an integer `n` or sum its digits, what expression extracts the rightmost digit of `n`?",
            placeholder: "n ...",
            acceptedAnswers: ["n % 10"],
            explanation: "Modulo 10 (`n % 10`) extracts the ones digit; `n /= 10` then removes it."
          }
        ],
        challenges: [
          {
            id: "u3-l1-ch1",
            shortTitle: "Digit Stats",
            title: "Lab 3.1A: Digit Count & Reverse Integer",
            shortGoal: "Count digits and reverse a positive integer without converting to String.",
            buildsOn: "Connects Unit 1",
            promptHtml: `
              <p>Read a non-negative integer <code>n</code> (handle <code>n == 0</code> as 1 digit, reversed <code>0</code>!) and complete the 3 guided steps using pure integer math (<code>% 10</code>, <code>/ 10</code>) to print:</p>
              <pre class="code-block">digits=D reversed=R</pre>
              <p>Example: <code>1200</code> &rarr; <code>digits=4 reversed=21</code> (leading zeros drop naturally in <code>int</code>).</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Using <code>while (n &gt; 0)</code> skips the loop completely for <code>n == 0</code>, wrongly printing <code>digits=0</code> instead of <code>digits=1</code>!</li>
                  <li>Forgetting <code>n /= 10</code> inside the loop creates an infinite loop.</li>
                </ul>
              </div>
            `,
            defaultStdin: "4075\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int digits = 0;
        int rev = 0;
        do {
            // STEP 1: Extract rightmost digit (n % 10) and shift into rev (rev * 10 + digit)
            
            // STEP 2: Increment digits and chop off last digit (n /= 10)
            
        } while (n > 0);
        // STEP 3: Print "digits=" + digits + " reversed=" + rev
        
    }
}`,
            hints: [
              "A `do { ... } while (n > 0);` loop executes once even when `n == 0`, giving `digits = 1, rev = 0`!",
              "`rev = rev * 10 + (n % 10); digits++; n /= 10;`"
            ],
            testCases: [
              { name: "4075", stdin: "4075\n", expectedOutput: "digits=4 reversed=5704", matchMode: "trimmed" },
              { name: "Zero", stdin: "0\n", expectedOutput: "digits=1 reversed=0", matchMode: "trimmed" },
              { name: "1200", stdin: "1200\n", expectedOutput: "digits=4 reversed=21", matchMode: "trimmed" }
            ]
          },
          {
            id: "u3-l1-ch2",
            shortTitle: "Sentinel Max",
            title: "Lab 3.1B: Sentinel Positive Counter & Max",
            shortGoal: "Read integers until `0`, ignoring negatives, and track positive count and max.",
            promptHtml: `
              <p>Read integers from <code>Scanner</code> until <code>0</code> appears. Ignore negative values. Print <code>count=X max=Y</code>, or <code>count=0 max=NONE</code> if no positive numbers appeared.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>If no positive values appear (e.g., <code>-5 -2 0</code>), printing raw <code>Integer.MIN_VALUE</code> instead of <code>NONE</code> fails tests.</li>
                  <li>Remember to ignore negatives with <code>if (val &gt; 0)</code> while still keeping the loop alive until <code>val == 0</code>!</li>
                </ul>
              </div>
            `,
            defaultStdin: "4 -3 19 7 0\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // TODO: priming read + while (val != 0)
        
    }
}`,
            hints: [
              "Track `int count = 0; int max = Integer.MIN_VALUE;`.",
              "After the loop, print `count == 0 ? \"NONE\" : String.valueOf(max)`."
            ],
            testCases: [
              { name: "Mixed input", stdin: "4 -3 19 7 0\n", expectedOutput: "count=3 max=19", matchMode: "trimmed" },
              { name: "No positives", stdin: "-5 -2 0\n", expectedOutput: "count=0 max=NONE", matchMode: "trimmed" }
            ]
          }
        ]
      },
      {
        id: "u3-l2",
        code: "3.2",
        title: "`for` Loops, Accumulators & `StringBuilder`",
        summary: "Write exact counting loops, trace iteration counts, compute running statistics, and build strings efficiently with `StringBuilder`.",
        objectives: [
          "Calculate exact iteration counts for any `for (init; cond; step)` header",
          "Implement sum, product, min/max, and counting accumulators",
          "Use `StringBuilder` inside loops instead of `+=` String concatenation"
        ],
        conceptHtml: `
          <h3>1. Exact 4-Phase Execution of a <code>for</code> Loop</h3>
          <p><strong>The Problem:</strong> When you know upfront how many steps to run (like indices <code>0..n-1</code>), splitting init, test, and step across 3 lines of a <code>while</code> loop is noisy and makes forgetting <code>i++</code> (or skipping it on <code>continue</code>) way too easy.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A <code>for</code> header bundles all 3 pillars cleanly, running in 4 strict phases:</p>
          <pre class="code-block">(1) int i = 0   --&gt;   (2) i &lt; n?  --(true)--&gt;  (3) { body }  --&gt;  (4) i++  --&gt; back to (2)</pre>
          <p>Notice: <code>i &lt; n</code> runs <code>n</code> times (<code>0..n-1</code>), while <code>i &lt;= n</code> runs <code>n + 1</code> times (<code>0..n</code>). Also, <code>i</code> only exists inside that loop's braces.</p>
          <pre class="code-block"><code>for (int i = 10; i &gt; 0; i -= 3) { // WHY: traces i = 10, 7, 4, 1 (stops at -2) -&gt; 4 passes
    System.out.print(i + " ");
}</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Trailing Semicolon <code>for (...);</code></strong>
            Writing <code>for (int i = 0; i &lt; 5; i++);</code> runs an empty body 5 times, and then trying to use <code>i</code> on the next line fails to compile because <code>i</code>'s scope ended at the semicolon!
          </div>

          <h3>2. Accumulator Patterns &amp; Initialization</h3>
          <p><strong>The Problem:</strong> A loop's running result is only right if its starting accumulator is a true identity element for that operation.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Ask: "What starting value won't bias the answer?" For adding, <code>0</code> leaves sums unchanged; for multiplying, <code>1</code> (never <code>0</code>!); for finding maximum over possibly negative data like <code>[-12, -4, -99]</code>, start at <code>Integer.MIN_VALUE</code> or the first element (starting at <code>0</code> wrongly returns <code>0</code>!).</p>
          <table class="concept-table">
            <thead><tr><th>Goal</th><th>Initial Value</th><th>Trap to Avoid</th></tr></thead>
            <tbody>
              <tr><td>Sum / Count</td><td><code>0</code></td><td>Integer division when computing average at end</td></tr>
              <tr><td>Product / Factorial</td><td><code>1</code></td><td>Initializing to <code>0</code> keeps product <code>0</code> forever; overflow above <code>12!</code> for <code>int</code></td></tr>
              <tr><td>Max / Min</td><td>First element (or <code>Integer.MIN_VALUE</code>)</td><td>Initializing <code>max = 0</code> fails when all inputs are negative!</td></tr>
              <tr><td>Building text</td><td><code>new StringBuilder()</code></td><td><code>s += ch</code> in a loop is O(n<sup>2</sup>) due to String immutability</td></tr>
            </tbody>
          </table>

          <h3>3. <code>StringBuilder</code> (O(n)) vs. <code>String +=</code> (O(n<sup>2</sup>))</h3>
          <p><strong>The Problem:</strong> Building a 50,000-character output with <code>out += ch</code> inside a loop silently copies <code>1 + 2 + ... + 50,000 = 1.25 billion</code> characters because <code>String</code> objects are immutable!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Imagine writing a letter vs. retyping the entire essay from scratch on a fresh sheet every time you add one word:</p>
          <pre class="code-block">String += ch:      "a" -&gt; copy "ab" -&gt; copy "abc" -&gt; copy "abcd" ...  (O(n^2) trash!)
StringBuilder:     [ 'a' | 'b' | 'c' | 'd' | _ | _ ]  grows in-place  (O(n) fast!)</pre>
          <pre class="code-block"><code>StringBuilder sb = new StringBuilder(); // WHY: mutable resizable char buffer
for (int i = src.length() - 1; i &gt;= 0; i--) {
    sb.append(src.charAt(i));           // WHY append: mutates buffer in O(1) amortized time
}
String result = sb.toString();          // WHY toString: freezes final String once at the end</code></pre>
        `,
        examples: [
          {
            title: "Palindrome Check with Two-Index `for` Loop",
            code: `public class Main {
    public static void main(String[] args) {
        String s = "level";
        boolean pal = true;
        for (int i = 0; i < s.length() / 2; i++) {
            if (s.charAt(i) != s.charAt(s.length() - 1 - i)) {
                pal = false;
                break;
            }
        }
        System.out.println(s + " -> " + pal);
    }
}`,
            predictPrompt: "Why does the loop only need to run up to `s.length() / 2`?",
            expectedOutput: "level -> true",
            explanation: "Step 1: `s = \"level\"` (`length = 5`, `5 / 2 = 2`), `pal = true`. -> Step 2: `i = 0` checks `charAt(0)` (`'l'`) vs `charAt(4)` (`'l'`) -> match. -> Step 3: `i = 1` checks `charAt(1)` (`'e'`) vs `charAt(3)` (`'e'`) -> match; middle index `2` (`'v'`) always equals itself, so loop finishes and prints `level -> true`."
          },
          {
            title: "`StringBuilder` Reverse & Filter",
            code: `public class Main {
    public static void main(String[] args) {
        String src = "J21-Code!";
        StringBuilder lettersOnly = new StringBuilder();
        for (int i = src.length() - 1; i >= 0; i--) {
            char c = src.charAt(i);
            if (Character.isLetter(c)) {
                lettersOnly.append(c);
            }
        }
        System.out.println(lettersOnly.toString());
    }
}`,
            predictPrompt: "What prints after reversing and keeping only letters?",
            expectedOutput: "edoCJ",
            explanation: "Step 1: `i = 8` (`'!'`) skipped -> `i = 7..4` (`'e','d','o','C'`) appended -> `lettersOnly = \"edoC\"`. -> Step 2: `i = 3..1` (`'-','1','2'`) skipped by `Character.isLetter`. -> Step 3: `i = 0` (`'J'`) appended -> prints `edoCJ` in O(n) time."
          }
        ],
        questions: [
          {
            id: "u3-l2-q1",
            type: "mcq",
            prompt: "How many times does `for (int i = 10; i > 0; i -= 3)` execute its body?",
            options: ["`3` times", "`4` times", "`5` times", "`0` times"],
            answerIndex: 1,
            optionExplanations: [
              "Count each value: 10, 7, 4, 1—that's 4 iterations.",
              "Correct! `i` takes values `10, 7, 4, 1`, then `-2 > 0` is `false`.",
              "`-2` fails `i > 0`.",
              "`10 > 0` is `true`."
            ],
            explanation: "Trace `i`: `10 -> 7 -> 4 -> 1 -> -2` (4 passes)."
          },
          {
            id: "u3-l2-q2",
            type: "mcq",
            prompt: "Why does initializing `int max = 0;` break a loop finding the maximum of `[-12, -4, -99]`?",
            options: [
              "Compile error",
              "`max` remains `0`, which wasn't even in the input",
              "Throws `ArithmeticException`",
              "Actually it returns `-4`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Compiles cleanly.",
              "Correct! Since no input exceeds `0`, `max` stays `0` instead of `-4`. Always initialize `max` to the first input or `Integer.MIN_VALUE`.",
              "No exception occurs.",
              "`-4 > 0` is `false`."
            ],
            explanation: "Never assume inputs are positive—seed `min`/`max` from the first element or `Integer.MAX_VALUE`/`MIN_VALUE`."
          },
          {
            id: "u3-l2-q3",
            type: "mcq",
            buildsOn: "Connects Unit 1",
            prompt: "What happens if you write `for (int i = 0; i < 5; i++); System.out.print(i);`?",
            options: [
              "Prints `01234`",
              "Prints `5`",
              "Compile error: `i` is out of scope after the `;`",
              "Prints `4`"
            ],
            answerIndex: 2,
            optionExplanations: [
              "The trailing `;` terminates the loop body, AND `i` is scoped strictly inside the `for` loop!",
              "Because `i` was declared in the `for` header, it does not exist after `;`.",
              "Correct! The stray `;` ends the loop, and `i` cannot be referenced outside the `for` scope.",
              "`i` is out of scope."
            ],
            explanation: "A `for`-loop variable lives only within that `for` statement."
          },
          {
            id: "u3-l2-q4",
            type: "blank",
            prompt: "Which mutable Java class should replace `String res = \"\"; res += ch;` inside a loop to avoid O(n^2) copying?",
            placeholder: "Class name",
            acceptedAnswers: ["StringBuilder"],
            explanation: "`StringBuilder` mutates an internal resizable character buffer in O(1) amortized time per `.append()`."
          }
        ],
        challenges: [
          {
            id: "u3-l2-ch1",
            shortTitle: "Run-Length Encode",
            title: "Lab 3.2A: String Run-Length Compressor",
            shortGoal: "Use a `for` loop and `StringBuilder` to compress consecutive identical characters (e.g. `aaabbc` -> `a3b2c1`).",
            buildsOn: "Connects Unit 1",
            promptHtml: `
              <p>Read a non-empty word via <code>sc.next()</code> and complete the 3 guided steps using a <code>for</code> loop and <code>StringBuilder</code> to compress consecutive identical characters into <code>char + count</code>.</p>
              <p>Example: <code>aaabbc</code> &rarr; <code>a3b2c1</code>; <code>java</code> &rarr; <code>j1a1v1a1</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Forgetting to flush the <strong>last</strong> run after the loop finishes drops the trailing characters (e.g., <code>c1</code> in <code>aaabbc</code>, or all of single-char <code>"z"</code>)!</li>
                  <li>Inside <code>append(s.charAt(i - 1) + count)</code>, adding a <code>char</code> and an <code>int</code> with <code>+</code> adds their ASCII integer codes (<code>'a' + 3 = 100</code>)! Call <code>.append(ch).append(count)</code> separately.</li>
                </ul>
              </div>
            `,
            defaultStdin: "aaabbc\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        StringBuilder sb = new StringBuilder();
        int count = 1;
        for (int i = 1; i < s.length(); i++) {
            // STEP 1: If s.charAt(i) equals s.charAt(i - 1), increment count
            
            // STEP 2: Otherwise append s.charAt(i - 1) then count, and reset count = 1
            
        }
        // STEP 3: Append final char s.charAt(s.length() - 1) and count, then print sb
        
    }
}`,
            hints: [
              "Track `int count = 1;` starting from index `i = 1`.",
              "If `s.charAt(i) == s.charAt(i - 1)`, increment `count`; else append `s.charAt(i - 1)` and `count`, and reset `count = 1`. Don't forget the final run after the loop!"
            ],
            testCases: [
              { name: "aaabbc", stdin: "aaabbc\n", expectedOutput: "a3b2c1", matchMode: "trimmed" },
              { name: "java", stdin: "java\n", expectedOutput: "j1a1v1a1", matchMode: "trimmed" },
              { name: "Single char z", stdin: "z\n", expectedOutput: "z1", matchMode: "trimmed" }
            ]
          },
          {
            id: "u3-l2-ch2",
            shortTitle: "Fibonacci Sequence",
            title: "Lab 3.2B: Iterative Fibonacci & Even Sum",
            shortGoal: "Print the first N Fibonacci numbers (starting 0, 1, 1, 2, ...) and the sum of even terms.",
            promptHtml: `
              <p>Read <code>n</code> (&ge; 1). Compute the first <code>n</code> Fibonacci terms (<code>F(0)=0, F(1)=1, F(2)=1, ...</code>) using <code>long</code> variables in a <code>for</code> loop.</p>
              <p>Print the terms space-separated on line 1, and <code>evenSum=X</code> on line 2.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Watch edge case <code>n = 1</code>: line 1 must be <code>0</code> (no trailing space) and line 2 must be <code>evenSum=0</code>.</li>
                  <li>Use <code>long</code> for <code>a</code>, <code>b</code>, and <code>evenSum</code> so larger <code>n</code> doesn't overflow.</li>
                </ul>
              </div>
            `,
            defaultStdin: "7\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        // TODO: generate n Fibonacci numbers with long a = 0, b = 1
        
    }
}`,
            hints: [
              "Start `long a = 0, b = 1, evenSum = 0;` and build line 1 in a `StringBuilder` appending `\" \"` when `i > 0`.",
              "On each iteration `0..n-1`: append `a`, check `if (a % 2 == 0) evenSum += a;`, then advance `long next = a + b; a = b; b = next;`."
            ],
            testCases: [
              { name: "n=7", stdin: "7\n", expectedOutput: "0 1 1 2 3 5 8\nevenSum=10", matchMode: "trimmed" },
              { name: "n=1", stdin: "1\n", expectedOutput: "0\nevenSum=0", matchMode: "trimmed" }
            ]
          }
        ]
      },
      {
        id: "u3-l3",
        code: "3.3",
        title: "Nested Loops, `break`/`continue` & Complexity Intuition",
        summary: "Master 2D iteration, labeled loop exits, early termination, and why nested loops scale quadratically (`O(n^2)`).",
        objectives: [
          "Trace dependent and independent nested loop bounds",
          "Contrast `break`, `continue`, and labeled `break outer;`",
          "Estimate total iteration counts for nested loops"
        ],
        conceptHtml: `
          <h3>1. Nested Execution &amp; Multiplication of Bounds</h3>
          <p><strong>The Problem:</strong> Grids, pairs of items, and multi-row patterns require stepping through rows <em>and</em> columns simultaneously—and beginners often miscount how fast nested loops scale.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Think of an analog clock: for every single click of the hour hand (outer loop <code>r</code>), the minute hand (inner loop <code>c</code>) completes an entire full lap from start to finish:</p>
          <pre class="code-block">Outer r = 1  --&gt;  c = 1, 2, 3   (3 inner steps)
Outer r = 2  --&gt;  c = 1, 2, 3   (3 inner steps)
Outer r = 3  --&gt;  c = 1, 2, 3   (3 inner steps)   Total = 3 * 3 = 9 steps (N * M)</pre>
          <p>When the inner loop starts at <code>j = i + 1</code> (checking unique pairs), total steps shrink by half to <code>N * (N - 1) / 2</code>—still quadratic <code>O(N<sup>2</sup>)</code> growth.</p>

          <h3>2. Controlling Flow with <code>break</code> &amp; <code>continue</code></h3>
          <p><strong>The Problem:</strong> Sometimes you want to skip invalid values early or stop searching once a match is found, without wrapping everything in deep <code>if</code> blocks.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>break</code> exits ONLY the innermost enclosing loop immediately. <code>continue</code> skips the remaining lines of the current pass and jumps to the loop's next check.</p>
          <pre class="code-block"><code>for (int i = 0; i &lt; 5; i++) {
    if (i == 2) continue;        // WHY ok in for: i++ in header STILL runs before i &lt; 5!
    System.out.print(i + " ");
}</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Using <code>continue</code> Before <code>i++</code> in a <code>while</code> Loop</strong>
            <code>int i = 0; while (i &lt; 5) { if (i == 2) continue; i++; }</code> causes an infinite loop at <code>i == 2</code> because <code>continue</code> jumps past <code>i++</code>! Always update the <code>while</code> counter before calling <code>continue</code>.
          </div>

          <h3>3. Labeled <code>break outer;</code> for Nested Searches</h3>
          <p><strong>The Problem:</strong> In a 2D search, calling <code>break;</code> inside the inner loop only exits the inner loop—the outer loop keeps checking remaining rows!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Attach a label (like <code>outer:</code>) right above the outer loop and execute <code>break outer;</code> to jump straight past both loops at once.</p>
          <pre class="code-block"><code>outer:
for (int a = 1; a &lt;= 6; a++) {
    for (int b = a + 1; b &lt;= 6; b++) {
        if (a * b == 10) break outer; // WHY label: exits BOTH loops immediately on first hit
    }
}</code></pre>
        `,
        stepper: {
          title: "Nested Loop with `continue` and Inner `break`",
          code: `int hits = 0;
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) {
        if (j == i) continue;
        if (i + j > 4) break;
        hits++;
    }
}`,
          steps: [
            { line: 1, vars: { hits: "0" }, output: "", note: "Start `hits = 0`." },
            { line: 4, vars: { i: "1", j: "1", hits: "0" }, output: "", note: "`i=1, j=1`: `j == i` triggers `continue` (skip to `j=2`)." },
            { line: 6, vars: { i: "1", j: "2", hits: "1" }, output: "", note: "`i=1, j=2`: `1+2 <= 4`, so `hits` becomes `1`." },
            { line: 6, vars: { i: "1", j: "3", hits: "2" }, output: "", note: "`i=1, j=3`: `1+3 <= 4`, so `hits` becomes `2`." },
            { line: 6, vars: { i: "2", j: "1", hits: "3" }, output: "", note: "`i=2, j=1`: `hits` becomes `3` (`j=2` skipped; `j=3` has `2+3 > 4` -> `break`)." },
            { line: 6, vars: { i: "3", j: "1", hits: "4" }, output: "", note: "`i=3, j=1`: `hits` becomes `4` (`j=2` has `3+2 > 4` -> `break`). Final `hits = 4`." }
          ]
        },
        examples: [
          {
            title: "Labeled `break outer` to Find First Pair",
            code: `public class Main {
    public static void main(String[] args) {
        int target = 10;
        outer:
        for (int a = 1; a <= 6; a++) {
            for (int b = a + 1; b <= 6; b++) {
                if (a * b == target) {
                    System.out.println("Found: " + a + " * " + b);
                    break outer;
                }
            }
        }
    }
}`,
            predictPrompt: "Which pair prints, and why doesn't `5 * 2` also print?",
            expectedOutput: "Found: 2 * 5",
            explanation: "Step 1: `a = 1` tests `b = 2..6` (`1*6 = 6 != 10`), no match. -> Step 2: `a = 2` tests `b = 3, 4, 5`; at `b = 5`, `2 * 5 == 10` prints `Found: 2 * 5`. -> Step 3: `break outer;` exits the `a` loop too instead of continuing to `a = 3..6`."
          }
        ],
        questions: [
          {
            id: "u3-l3-q1",
            type: "mcq",
            prompt: "How many times does `count++` execute?",
            code: `int count = 0;
for (int i = 0; i < 5; i++) {
    for (int j = i + 1; j < 5; j++) {
        count++;
    }
}`,
            options: ["`25`", "`20`", "`15`", "`10`"],
            answerIndex: 3,
            optionExplanations: [
              "`j` starts at `i + 1`, not `0`.",
              "Check each `i`: 4 + 3 + 2 + 1 + 0.",
              "`15` would include `j == i`.",
              "Correct! `4 + 3 + 2 + 1 + 0 = 10` pairs (`5 * 4 / 2`)."
            ],
            explanation: "`j` iterates `i+1 .. 4`, yielding `4 + 3 + 2 + 1 + 0 = 10`."
          },
          {
            id: "u3-l3-q2",
            type: "mcq",
            prompt: "What bug occurs in `int i = 0; while (i < 5) { if (i == 2) continue; System.out.print(i); i++; }`?",
            options: [
              "Prints `0134`",
              "Infinite loop at `i == 2` because `continue` skips `i++`",
              "Prints `01234`",
              "Compile error"
            ],
            answerIndex: 1,
            optionExplanations: [
              "It never gets past `i == 2`!",
              "Correct! Unlike a `for` loop (where the update clause still runs), `continue` in a `while` loop jumps straight to `while (i < 5)` without running `i++`.",
              "`2` triggers `continue`.",
              "Syntactically valid, runtime infinite loop."
            ],
            explanation: "In a `while` loop, `continue` skips everything below it in the body, including the counter increment!"
          },
          {
            id: "u3-l3-q3",
            type: "mcq",
            prompt: "If an outer loop runs `N` times and an inner loop runs `M` times, roughly how many inner iterations occur if `N = 1000` and `M = 1000`?",
            options: ["`2,000`", "`10,000`", "`1,000,000`", "`1,000`"],
            answerIndex: 2,
            optionExplanations: [
              "Nested loops multiply (`N * M`), not add (`N + M`).",
              "`1000 * 1000` is one million.",
              "Correct! `1000 * 1000 = 1,000,000` operations.",
              "The inner loop runs `M` times per outer step."
            ],
            explanation: "Nested loop iteration counts multiply (`N * M`)."
          },
          {
            id: "u3-l3-q4",
            type: "blank",
            prompt: "Given a labeled loop `search: for (...) { for (...) { ... } }`, write the exact statement to exit the outer `search` loop:",
            placeholder: "statement;",
            acceptedAnswers: ["break search;", "break search"],
            explanation: "`break <label>;` terminates the labeled enclosing loop."
          }
        ],
        challenges: [
          {
            id: "u3-l3-ch1",
            shortTitle: "Diamond / Grid",
            title: "Lab 3.3A: Multiplication Grid",
            shortGoal: "Print an N x N multiplication table without trailing spaces.",
            promptHtml: `
              <p>Read integer <code>n</code> (1 &le; n &le; 9) and complete the 3 guided steps to print an <code>n &times; n</code> multiplication grid with single spaces between columns and no trailing spaces at line ends.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Printing <code>(r * c) + " "</code> leaves an extra trailing space at the end of every row—print the space <em>before</em> column <code>c</code> when <code>c &gt; 1</code> instead.</li>
                  <li>Forgetting <code>System.out.println()</code> after the inner column loop glues all rows onto one line.</li>
                </ul>
              </div>
            `,
            defaultStdin: "3\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                // STEP 1: Print a leading space " " only if c > 1
                
                // STEP 2: Print r * c (without newline)
                
            }
            // STEP 3: Finish the row with println()
            
        }
    }
}`,
            hints: [
              "Inside the inner loop `for (int c = 1; c <= n; c++)`, print `if (c > 1) System.out.print(\" \"); System.out.print(r * c);`."
            ],
            testCases: [
              { name: "3x3", stdin: "3\n", expectedOutput: "1 2 3\n2 4 6\n3 6 9", matchMode: "trimmed" },
              { name: "1x1", stdin: "1\n", expectedOutput: "1", matchMode: "trimmed" }
            ]
          },
          {
            id: "u3-l3-ch2",
            shortTitle: "Right-Aligned Pyramid",
            title: "Lab 3.3B: Right-Aligned Staircase",
            shortGoal: "Use nested loops for spaces + stars on each row.",
            promptHtml: `
              <p>Read integer <code>h</code> (&ge; 1). Print a right-aligned staircase of height <code>h</code> using spaces and <code>#</code>:</p>
              <pre class="code-block">  #
 ##
###</pre>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Notice this lab checks <strong>exact</strong> whitespace: on row <code>r</code> (<code>1..h</code>), print exactly <code>h - r</code> leading spaces and NO trailing spaces after <code>#</code>!</li>
                  <li>Use two separate inner loops inside the row loop: one for spaces, one for <code>#</code>, followed by <code>println()</code>.</li>
                </ul>
              </div>
            `,
            defaultStdin: "3\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int h = sc.nextInt();
        // TODO: for each row 1..h, print (h - row) spaces then (row) '#'
        
    }
}`,
            hints: [
              "Outer loop `for (int r = 1; r <= h; r++)`: each row always has width `h` (`h - r` spaces + `r` hashes).",
              "Run `for (int s = 0; s < h - r; s++) System.out.print(' ');`, then `for (int k = 0; k < r; k++) System.out.print('#');`, then `System.out.println();`."
            ],
            testCases: [
              { name: "Height 3", stdin: "3\n", expectedOutput: "  #\n ##\n###", matchMode: "exact" },
              { name: "Height 1", stdin: "1\n", expectedOutput: "#", matchMode: "trimmed" }
            ]
          }
        ]
      }
    ],
    capstone: {
      id: "u3-capstone",
      title: "Unit 3 Capstone: Loops & Iterative Problem Solving",
      summary: "Combine nested loops, `while`/`for` control, modulo digit math, and `StringBuilder` / `switch` logic.",
      objectives: [
        "Trace multi-loop interactions with `continue` and `break`",
        "Diagnose loop update direction bugs",
        "Build a Range Prime & Digit-Sum Analyzer"
      ],
      questions: [
        {
          id: "u3-cap-q1",
          type: "mcq",
          buildsOn: "Connects Unit 2",
          prompt: "What is the final value of `sum`?",
          code: `int sum = 0;
for (int i = 1; i <= 4; i++) {
    int j = i;
    while (j > 0) {
        if (j == 2) {
            j--;
            continue;
        }
        sum += j;
        j--;
    }
}`,
          options: ["`10`", "`14`", "`16`", "`20`"],
          answerIndex: 1,
          optionExplanations: [
            "Trace each `i`: i=1 adds 1; i=2 adds 1; i=3 adds 3+1=4; i=4 adds 4+3+1=8.",
            "Correct! `1 + 1 + 4 + 8 = 14`.",
            "`j == 2` is skipped 3 times (`i = 2, 3, 4`).",
            "Without skipping `2`, sum would be `20`."
          ],
          explanation: "`20 - (2 * 3) = 14`."
        },
        {
          id: "u3-cap-q2",
          type: "blank",
          prompt: "How many `*` characters print when `for (int i = 0; i < 4; i++) for (int j = 0; j <= i; j++) System.out.print('*');` runs?",
          placeholder: "integer",
          acceptedAnswers: ["10"],
          explanation: "Row counts are `1 + 2 + 3 + 4 = 10`."
        }
      ],
      challenge: {
        id: "u3-cap-ch",
        shortTitle: "Prime Analyzer",
        title: "Unit 3 Capstone Lab: Range Prime & Digit-Sum Analyzer",
        shortGoal: "Combine nested divisor loops, `break`, and `while` digit extraction.",
        promptHtml: `
          <p>Read <code>low</code> and <code>high</code> (2 &le; low &le; high). For every prime <code>n</code> in <code>[low, high]</code>, count it and add the sum of its digits.</p>
          <p>Print:</p>
          <pre class="code-block">primes=COUNT
digitSumOfPrimes=TOTAL</pre>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Do NOT mutate the loop variable <code>n</code> when summing digits—copy it into a temporary variable <code>int t = n;</code> first!</li>
              <li>Dividing only while <code>d * d &lt; n</code> (strict <code>&lt;</code>) misses squares of primes like <code>9</code> (<code>3*3</code>) and <code>25</code> (<code>5*5</code>)—always use <code>d * d &lt;= n</code>!</li>
            </ul>
          </div>
        `,
        defaultStdin: "10 20\n",
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int low = sc.nextInt();
        int high = sc.nextInt();
        // TODO: loop low..high, check primality up to d*d <= n, sum digits of primes
        
    }
}`,
        hints: [
          "Test divisors `d` from `2` while `d * d <= n`: if `n % d == 0`, mark not prime and `break`.",
          "When prime, `int t = n; while (t > 0) { digitSum += t % 10; t /= 10; }`."
        ],
        testCases: [
          { name: "10..20", stdin: "10 20\n", expectedOutput: "primes=4\ndigitSumOfPrimes=24", matchMode: "trimmed" },
          { name: "2..10", stdin: "2 10\n", expectedOutput: "primes=4\ndigitSumOfPrimes=17", matchMode: "trimmed" },
          { name: "24..27", stdin: "24 27\n", expectedOutput: "primes=0\ndigitSumOfPrimes=0", matchMode: "trimmed" }
        ]
      }
    }
  },

  // =========================================================================
  // UNIT 4: METHODS, PARAMETERS & CALL STACK
  // =========================================================================
  {
    id: "u4",
    number: 4,
    title: "Methods, Parameters & Call Stack",
    flashcards: [
      {
        id: "fc-u4-1",
        front: "Distinguish a formal parameter from an argument in Java.",
        back: "A *parameter* is the variable declared in the method signature (`int x`); an *argument* is the actual expression value passed at the call site (`foo(a + 1)`)."
      },
      {
        id: "fc-u4-2",
        front: "Why can a method mutate `StringBuilder` or `int[]` contents passed to it, yet `swap(a, b)` cannot swap two `int` or `String` variables?",
        back: "Java is strictly pass-by-value. For objects/arrays, the copied value is the reference—so mutating the target object works, but reassigning the parameter only changes the local stack slot."
      },
      {
        id: "fc-u4-3",
        front: "How does Java varargs (`int... values`) work under the hood?",
        back: "Varargs compiles to an array (`int[] values`) and must be the LAST parameter in the method signature."
      }
    ],
    lessons: [
      {
        id: "u4-l1",
        code: "4.1",
        title: "Method Contracts, Return Values & Stack Frames",
        summary: "Decompose programs into single-purpose methods, trace JVM call stack frames, and avoid missing-return compilation errors.",
        objectives: [
          "Write clean method signatures with explicit return contracts",
          "Trace call stack frame creation and cleanup across nested calls",
          "Guarantee every execution path returns a value in non-void methods"
        ],
        conceptHtml: `
          <h3>1. Method Contracts &amp; Single Responsibility</h3>
          <p><strong>The Problem:</strong> Putting an entire 200-line program inside <code>main</code> makes bugs impossible to isolate and forces you to duplicate logic like prime checking or input validation.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Think of a method as a mini-machine with a clear contract: it accepts typed inputs (<strong>parameters</strong> in its header, receiving <strong>arguments</strong> at the call site), performs one focused job, and outputs a single typed result via <code>return</code>—without hardcoding <code>Scanner</code> reads inside reusable logic.</p>
          <pre class="code-block"><code>// WHY clean signature: takes plain ints (testable!), returns boolean instead of printing
public static boolean isPrime(int n) {
    if (n &lt; 2) return false;         // WHY: guard clause rejects 0, 1, and negatives first
    for (int d = 2; d * d &lt;= n; d++) {
        if (n % d == 0) return false; // WHY early return: exits both loop and method immediately
    }
    return true;
}</code></pre>

          <h3>2. How the JVM Call Stack Works</h3>
          <p><strong>The Problem:</strong> How does Java keep two methods with identically named variables (like <code>int n</code> in <code>main</code> and <code>int n</code> in <code>square</code>) from overwriting each other?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Every method call pushes its own private <strong>stack frame</strong> onto the top of the call stack. While <code>square(3)</code> runs, <code>sumSquares</code> pauses underneath it; the instant <code>square</code> hits <code>return</code>, its frame is popped (destroyed) and its locals vanish:</p>
          <pre class="code-block">| [ square: n = 3 ]          | &lt;-- active top frame (destroyed on return 9)
| [ sumSquares: a=3, b=4 ]   | &lt;-- paused waiting for square(3)
| [ main: args=[...] ]       | &lt;-- paused waiting for sumSquares(3, 4)
+----------------------------+</pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Expecting Local Variables to Persist Between Calls</strong>
            Each call creates a brand-new stack frame with fresh local slots; values from an earlier call never carry over unless explicitly returned or stored on an object.
          </div>

          <h3>3. Definite Return Paths &amp; Void Guard Exits</h3>
          <p><strong>The Problem:</strong> Writing <code>if (x &gt; 0) return 1; if (x &lt;= 0) return -1;</code> looks complete to human eyes—yet fails to compile with <code>missing return statement</code>!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> The compiler checks structure, not algebra. If every branch is inside an <code>if (...)</code> without an unconditional final <code>else</code> or trailing <code>return</code>, Java sees a potential fall-off-the-bottom path and refuses to compile. In <code>void</code> methods, bare <code>return;</code> acts as a clean early-exit guard.</p>
          <pre class="code-block"><code>static int sign(int x) {
    if (x &gt; 0) return 1;
    if (x == 0) return 0;
    return -1;                       // WHY unconditional: proves to javac NO path misses return!
}</code></pre>
        `,
        stepper: {
          title: "Call Stack Frames Across Nested Calls",
          code: `static int square(int n) {
    return n * n;
}
static int sumSquares(int a, int b) {
    int s1 = square(a);
    int s2 = square(b);
    return s1 + s2;
}
public static void main(String[] args) {
    int ans = sumSquares(3, 4);
}`,
          steps: [
            { line: 10, vars: { "main.args": "[...]" }, output: "", note: "`main` calls `sumSquares(3, 4)`. `main`'s frame pauses." },
            { line: 5, vars: { "sumSquares.a": "3", "sumSquares.b": "4" }, output: "", note: "Pushed `sumSquares` frame (`a=3, b=4`). Now calls `square(3)`." },
            { line: 2, vars: { "sumSquares.a": "3", "square.n": "3" }, output: "", note: "Pushed `square` frame (`n=3`). Computes `9` and returns." },
            { line: 6, vars: { "sumSquares.a": "3", "sumSquares.b": "4", "s1": "9" }, output: "", note: "`square(3)` frame popped! `s1 = 9`. Next calls `square(4)`." },
            { line: 2, vars: { "s1": "9", "square.n": "4" }, output: "", note: "Fresh `square` frame (`n=4`) computes `16` and returns." },
            { line: 7, vars: { "s1": "9", "s2": "16" }, output: "", note: "`sumSquares` computes `9 + 16 = 25` and returns to `main`." },
            { line: 10, vars: { "main.ans": "25" }, output: "", note: "`sumSquares` frame popped; `main.ans` receives `25`." }
          ]
        },
        examples: [
          {
            title: "Decomposing Helper Predicates (Prime Check)",
            code: `public class Main {
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) return false; // early exit!
        }
        return true;
    }

    public static void main(String[] args) {
        for (int i = 1; i <= 15; i++) {
            if (isPrime(i)) System.out.print(i + " ");
        }
    }
}`,
            predictPrompt: "Why does returning `false` inside the loop eliminate the need for a `boolean flag` and `break`?",
            expectedOutput: "2 3 5 7 11 13 ",
            explanation: "Step 1: `main` loops `i = 1..15`. `isPrime(1)` hits `n < 2` -> returns `false`. -> Step 2: `isPrime(2)` skips the `for` loop (`2*2 <= 2` is false) and returns `true` (prints `2 `). -> Step 3: `isPrime(9)` checks `d=2` (`9%2!=0`), then `d=3` (`9%3==0`) immediately executes `return false;` popping `isPrime`'s frame without needing `break`. -> Step 4: Prints `2 3 5 7 11 13 `."
          }
        ],
        questions: [
          {
            id: "u4-l1-q1",
            type: "mcq",
            prompt: "Why does `static int sign(int x) { if (x > 0) return 1; if (x == 0) return 0; if (x < 0) return -1; }` fail to compile?",
            options: [
              "You cannot have three `return` statements in one method",
              "The compiler requires an unconditional fallback `return` or `else` because it cannot prove the three `if` conditions cover all integers",
              "`int` methods cannot return `-1`",
              "`x == 0` is invalid inside methods"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Multiple `return` statements are completely valid.",
              "Correct! Java's definite-return analysis sees a theoretical path where all three `if` conditions are `false`.",
              "`-1` is a valid `int`.",
              "Valid comparison."
            ],
            explanation: "Replace the final `if (x < 0)` with an unconditional `return -1;` (or `else`)."
          },
          {
            id: "u4-l1-q2",
            type: "mcq",
            prompt: "What happens to local variables declared inside a method when that method returns?",
            options: [
              "They stay alive until the program ends",
              "Their stack frame is popped and those local variables are destroyed",
              "They become `static` fields",
              "They reset to `0` for the next call"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Only `static` fields live for the entire program.",
              "Correct! Each call gets a fresh stack frame that is discarded upon return.",
              "Local variables are never `static`.",
              "New calls allocate brand-new uninitialized slots."
            ],
            explanation: "Local variables live strictly for the duration of their stack frame."
          },
          {
            id: "u4-l1-q3",
            type: "mcq",
            prompt: "Can a `void` method contain `return;` (with no value)?",
            options: [
              "No, compile error",
              "Yes—it exits the `void` method early",
              "Yes, but only at the very last line",
              "Only if the method has no parameters"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Bare `return;` is completely valid in `void` methods.",
              "Correct! Bare `return;` acts as a clean guard-clause early exit in `void` methods.",
              "It can appear anywhere inside the body.",
              "Works regardless of parameters."
            ],
            explanation: "Use `if (invalid) return;` as an early-exit guard in `void` methods."
          },
          {
            id: "u4-l1-q4",
            type: "blank",
            prompt: "In `int x = Math.max(a + 2, 10);`, are `a + 2` and `10` called *parameters* or *arguments*?",
            placeholder: "one word",
            acceptedAnswers: ["arguments", "actual parameters"],
            caseSensitive: false,
            explanation: "Values passed at the call site are *arguments*; the variables declared in the method header are *parameters*."
          }
        ],
        challenges: [
          {
            id: "u4-l1-ch1",
            shortTitle: "Clamp & GCD",
            title: "Lab 4.1A: `clamp` & Euclidean `gcd` Methods",
            shortGoal: "Implement `clamp(int val, int min, int max)` and `gcd(int a, int b)` using loops.",
            buildsOn: "Connects Unit 3",
            promptHtml: `
              <p>Complete the guided steps in two <code>public static</code> methods inside <code>Main</code>:</p>
              <ul>
                <li><code>int clamp(int val, int min, int max)</code>: returns <code>min</code> if <code>val &lt; min</code>, <code>max</code> if <code>val &gt; max</code>, else <code>val</code>.</li>
                <li><code>int gcd(int a, int b)</code>: computes the greatest common divisor of two positive ints using Euclid's loop.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>In <code>gcd</code>, returning <code>b</code> instead of <code>a</code> after <code>while (b != 0)</code> returns <code>0</code>! Once <code>b == 0</code>, the divisor sits in <code>a</code>.</li>
                  <li>In <code>clamp</code>, test both <code>val &lt; min</code> and <code>val &gt; max</code> before falling back to <code>return val;</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static int clamp(int val, int min, int max) {
        // STEP 1: Guard lower bound (if val < min return min) and upper bound (if val > max return max)
        
        // STEP 2: Return val when it lies inside [min, max]
        return 0;
    }

    public static int gcd(int a, int b) {
        // STEP 3: Loop while (b != 0): int t = a % b; a = b; b = t; then return a
        return 1;
    }

    public static void main(String[] args) {
        System.out.println(clamp(150, 0, 100) + " | " + gcd(48, 18));
    }
}`,
            hints: [
              "`clamp`: `if (val < min) return min; if (val > max) return max; return val;`",
              "`gcd`: use `Math.abs` if needed, then `while (b != 0) { int r = a % b; a = b; b = r; } return a;`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("clamp(150,0,100)", Main.clamp(150, 0, 100) == 100, 100, Main.clamp(150, 0, 100));
        check("clamp(-5,0,100)", Main.clamp(-5, 0, 100) == 0, 0, Main.clamp(-5, 0, 100));
        check("clamp(42,0,100)", Main.clamp(42, 0, 100) == 42, 42, Main.clamp(42, 0, 100));
        check("gcd(48,18)", Main.gcd(48, 18) == 6, 6, Main.gcd(48, 18));
        check("gcd(17,5)", Main.gcd(17, 5) == 1, 1, Main.gcd(17, 5));
    }
}`
          },
          {
            id: "u4-l1-ch2",
            shortTitle: "Leap & Days",
            title: "Lab 4.1B: Composing `isLeapYear` into `daysInMonth`",
            shortGoal: "Compose a boolean helper method inside a Java 21 `switch` expression.",
            buildsOn: "Connects Unit 2",
            promptHtml: `
              <p>Implement in <code>Main</code>:</p>
              <ul>
                <li><code>public static boolean isLeapYear(int year)</code></li>
                <li><code>public static int daysInMonth(int month, int year)</code>: returns days in month <code>1..12</code> (returning <code>29</code> for month <code>2</code> if <code>isLeapYear(year)</code>, else <code>28</code>; return <code>-1</code> for invalid month).</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Remember century rule in <code>isLeapYear</code>: <code>1900</code> is NOT a leap year (<code>% 100 == 0</code>), while <code>2000</code> IS (<code>% 400 == 0</code>).</li>
                  <li>Invalid months like <code>0</code> or <code>13</code> must hit <code>default -&gt; -1</code>, not <code>31</code>!</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static boolean isLeapYear(int year) {
        // TODO
        return false;
    }

    public static int daysInMonth(int month, int year) {
        // TODO: use Java 21 switch expression calling isLeapYear(year)
        return -1;
    }

    public static void main(String[] args) {
        System.out.println("Feb 2024: " + daysInMonth(2, 2024));
    }
}`,
            hints: [
              "`case 4, 6, 9, 11 -> 30;`",
              "`case 2 -> isLeapYear(year) ? 29 : 28;`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("Feb 2024 -> 29", Main.daysInMonth(2, 2024) == 29, 29, Main.daysInMonth(2, 2024));
        check("Feb 1900 -> 28", Main.daysInMonth(2, 1900) == 28, 28, Main.daysInMonth(2, 1900));
        check("Apr 2025 -> 30", Main.daysInMonth(4, 2025) == 30, 30, Main.daysInMonth(4, 2025));
        check("Month 13 -> -1", Main.daysInMonth(13, 2025) == -1, -1, Main.daysInMonth(13, 2025));
    }
}`
          }
        ]
      },
      {
        id: "u4-l2",
        code: "4.2",
        title: "Parameters, Pass-by-Value & Mutating References",
        summary: "Master Java's single parameter-passing rule: every argument—primitive or object reference—is passed strictly by value.",
        objectives: [
          "Predict why primitive parameters never mutate caller variables",
          "Distinguish mutating a passed mutable object (`StringBuilder`, `int[]`) vs reassigning its parameter",
          "Explain why `String` parameters behave like primitives for callers"
        ],
        conceptHtml: `
          <h3>1. The Myth of Pass-by-Reference in Java</h3>
          <p><strong>The Problem:</strong> Almost every Java beginner writes <code>void swap(int a, int b) { int t = a; a = b; b = t; }</code>—or tries swapping two <code>String</code>s—and is shocked when the caller's variables don't swap at all.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java has <strong>ONLY pass-by-value</strong>, for every type in the language without exception. Passing an argument literally photocopies the bits stored in the caller's variable box into a brand-new parameter box on the callee's stack frame.</p>

          <h3>2. Primitive Parameters Copy the Numeric Value</h3>
          <p><strong>Intuition &amp; Mental Model:</strong> For primitives (<code>int</code>, <code>double</code>, <code>boolean</code>), the copied bits ARE the number itself:</p>
          <pre class="code-block">main frame:   [ n : 5 ]   ---copy 5---&gt;   modify frame: [ x : 5 -&gt; 99 ]
(n stays 5 forever because x is a completely separate stack box!)</pre>
          <pre class="code-block"><code>static void bump(int x) { x += 10; } // WHY futile alone: only adds 10 to callee's private copy x</code></pre>

          <h3>3. Reference Parameters Copy the Memory Arrow</h3>
          <p><strong>The Problem:</strong> If Java only copies values, why CAN a method modify a <code>StringBuilder</code> or <code>int[]</code> passed into it?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Remember: an object variable doesn't hold the object—it holds a <em>memory address arrow</em>! Passing an object copies that arrow, so BOTH caller and callee hold arrows aiming at the <strong>exact same heap object</strong>:</p>
          <pre class="code-block">main frame:   [ b : ref 0x7F ] ----+
                                   v
modify frame: [ sb: ref 0x7F ] --&gt; Heap: StringBuilder("Hi" -&gt; "Hi!")  &lt;-- shared target!</pre>
          <pre class="code-block"><code>static void addBang(StringBuilder sb) {
    sb.append("!");                 // WHY visible to caller: follows copied arrow 0x7F to shared Heap!
}</code></pre>

          <h3>4. Mutating Target State vs. Reassigning the Parameter (and <code>String</code>)</h3>
          <p><strong>The Problem:</strong> Why does <code>sb.append("!")</code> change the caller's buffer, while <code>sb = new StringBuilder("New");</code> does NOT?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Follow the arrow vs. bend the arrow! Calling <code>sb.append(...)</code> travels across the arrow to edit the shared heap object. Writing <code>sb = new ...</code> only points the callee's <em>local parameter arrow</em> to a new heap box—leaving <code>main</code>'s <code>b</code> pointing right where it was! And because <code>String</code> has zero mutators (Unit 1.3), any operation like <code>s = s.toUpperCase()</code> merely bends the local arrow.</p>
          <pre class="code-block"><code>static void reset(StringBuilder sb, String s) {
    sb = new StringBuilder("New"); // WHY invisible to caller: only redirects local arrow sb!
    s = s.toUpperCase();           // WHY invisible to caller: String is immutable -> new object, local arrow!
}</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Trying to Write <code>swap(a, b)</code> in Java</strong>
            Since you can never bend the caller's stack arrow from inside a callee method, Java cannot swap two primitive or <code>String</code> variables inside a helper method. To return modified primitive/String results, return the new value (or mutate an array/object wrapper!).
          </div>
        `,
        stepper: {
          title: "Mutating vs Reassigning Reference Parameters",
          code: `static void modify(StringBuilder sb, String str, int x) {
    sb.append("!");
    sb = new StringBuilder("Replaced");
    str = str.toUpperCase();
    x = 99;
}
public static void main(String[] args) {
    StringBuilder b = new StringBuilder("Hi");
    String s = "java";
    int n = 5;
    modify(b, s, n);
}`,
          steps: [
            { line: 10, vars: { "b": "-> \"Hi\"", "s": "-> \"java\"", "n": "5" }, output: "", note: "Before call: `b` points to mutable `StringBuilder(\"Hi\")`; `s` points to immutable `\"java\"`." },
            { line: 2, vars: { "b / sb": "-> \"Hi!\"", "s / str": "-> \"java\"", "n / x": "5" }, output: "", note: "`sb.append(\"!\")` mutates the shared heap object! Caller's `b` now sees `\"Hi!\"`." },
            { line: 3, vars: { "b": "-> \"Hi!\"", "sb (local)": "-> \"Replaced\"" }, output: "", note: "`sb = new ...` redirects ONLY the local parameter `sb`. Caller's `b` still points to `\"Hi!\"`." },
            { line: 4, vars: { "s": "-> \"java\"", "str (local)": "-> \"JAVA\"" }, output: "", note: "`str.toUpperCase()` creates a new String assigned to local `str`; `s` stays `\"java\"`." },
            { line: 5, vars: { "n": "5", "x (local)": "99" }, output: "", note: "`x = 99` changes only local primitive `x`; caller's `n` remains `5`." }
          ]
        },
        examples: [
          {
            title: "In-Place `StringBuilder` Normalization vs `String` Return",
            code: `public class Main {
    static void censorDigits(StringBuilder sb) {
        for (int i = 0; i < sb.length(); i++) {
            if (Character.isDigit(sb.charAt(i))) {
                sb.setCharAt(i, '*');
            }
        }
    }

    public static void main(String[] args) {
        StringBuilder code = new StringBuilder("PIN-4829");
        censorDigits(code);
        System.out.println(code);
    }
}`,
            predictPrompt: "Why does `censorDigits` work with a `void` return type?",
            expectedOutput: "PIN-****",
            explanation: "Step 1: `main` creates `StringBuilder(\"PIN-4829\")` on the heap and passes a copy of its memory reference into `sb`. -> Step 2: Indices `0..3` (`'P','I','N','-'`) skip `Character.isDigit`. -> Step 3: Indices `4..7` (`'4','8','2','9'`) mutate in place via `sb.setCharAt(i, '*')` on the shared heap buffer. -> Step 4: `censorDigits` returns `void`, and `main` prints the mutated buffer `PIN-****`."
          }
        ],
        questions: [
          {
            id: "u4-l2-q1",
            type: "mcq",
            prompt: "What does this program print?",
            code: `static void bump(int x, StringBuilder sb) {
    x += 10;
    sb.append("21");
    sb = new StringBuilder("Reset");
}
public static void main(String[] args) {
    int n = 5;
    StringBuilder s = new StringBuilder("Java");
    bump(n, s);
    System.out.println(n + " " + s);
}`,
            options: ["`15 Reset`", "`5 Reset`", "`5 Java21`", "`15 Java21`"],
            answerIndex: 2,
            optionExplanations: [
              "Neither primitive `x` nor parameter reassignment `sb = new ...` affects the caller.",
              "`sb = new ...` only rebinds the local parameter after `append` already mutated `s`.",
              "Correct! `n` stays `5`, `sb.append(\"21\")` mutates `s` to `\"Java21\"`, and `sb = new ...` is local.",
              "`n` is passed by value, so `x += 10` does not change `n`."
            ],
            explanation: "Mutating via the copied reference affects the caller's object; reassigning the parameter does not."
          },
          {
            id: "u4-l2-q2",
            type: "mcq",
            prompt: "If you write `static void swap(String a, String b) { String t = a; a = b; b = t; }`, what happens to caller variables `x = \"A\"` and `y = \"B\"` after `swap(x, y)`?",
            options: [
              "`x` becomes `\"B\"`, `y` becomes `\"A\"`",
              "`x` and `y` remain `\"A\"` and `\"B\"`",
              "Compile error",
              "Only `x` changes"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Reassigning parameter references `a` and `b` inside `swap` never rebinds caller variables `x` and `y`.",
              "Correct! Because Java passes references by value, swapping local parameters cannot swap caller variables.",
              "Valid Java syntax.",
              "Neither changes."
            ],
            explanation: "Java has no pass-by-reference (`&` / `ref`) parameters for rebinding caller variables."
          },
          {
            id: "u4-l2-q3",
            type: "mcq",
            prompt: "Which parameter type allows a `void` method to visibly alter the caller's data without returning anything?",
            options: [
              "`int`",
              "`double`",
              "`String`",
              "`StringBuilder`"
            ],
            answerIndex: 3,
            optionExplanations: [
              "`int` is an immutable primitive copy.",
              "`double` is an immutable primitive copy.",
              "`String` is an immutable reference type.",
              "Correct! `StringBuilder` (like arrays and `ArrayList`) is a mutable object whose internal state can be altered through its reference."
            ],
            explanation: "A `void` method can only mutate caller-visible state if passed a *mutable* object reference."
          },
          {
            id: "u4-l2-q4",
            type: "blank",
            prompt: "True or False: Java uses pass-by-reference for objects and pass-by-value for primitives.",
            placeholder: "true or false",
            acceptedAnswers: ["false"],
            caseSensitive: false,
            explanation: "False! Java uses pass-by-value for EVERYTHING—for objects, the value passed is a copy of the reference."
          }
        ],
        challenges: [
          {
            id: "u4-l2-ch1",
            shortTitle: "In-Place Scrubber",
            title: "Lab 4.2A: In-Place `StringBuilder` Whitespace Collapser",
            shortGoal: "Mutate a `StringBuilder` parameter in place to collapse spaces into single underscores.",
            buildsOn: "Connects Unit 3",
            promptHtml: `
              <p>Complete the guided steps in <code>public static void slugify(StringBuilder sb)</code> inside <code>Main</code>:</p>
              <ul>
                <li>Convert all uppercase letters in <code>sb</code> to lowercase directly in place.</li>
                <li>Replace every space <code>' '</code> with <code>'_'</code> directly inside <code>sb</code> (do NOT reassign <code>sb = ...</code>!).</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Writing <code>sb = new StringBuilder(...);</code> redirects only the local parameter—the caller's original <code>StringBuilder</code> stays untouched!</li>
                  <li>Remember <code>Character.toLowerCase(c)</code> works safely on digits too (leaving <code>'2'</code>, <code>'1'</code> unchanged).</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static void slugify(StringBuilder sb) {
        for (int i = 0; i < sb.length(); i++) {
            char c = sb.charAt(i);
            // STEP 1: If c == ' ', mutate index i to '_' using sb.setCharAt(i, '_')
            
            // STEP 2: Otherwise mutate index i to Character.toLowerCase(c)
            
        }
    }

    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("Java 21 Guide");
        slugify(sb);
        System.out.println(sb);
    }
}`,
            hints: [
              "Loop `i = 0 .. sb.length() - 1`: read `char c = sb.charAt(i);`.",
              "If `c == ' '` set `'_'`; else `sb.setCharAt(i, Character.toLowerCase(c));`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        StringBuilder s1 = new StringBuilder("Java 21 Guide");
        Main.slugify(s1);
        check("slugify('Java 21 Guide')", "java_21_guide".equals(s1.toString()), "java_21_guide", s1.toString());
        StringBuilder s2 = new StringBuilder("HELLO WORLD");
        Main.slugify(s2);
        check("slugify('HELLO WORLD')", "hello_world".equals(s2.toString()), "hello_world", s2.toString());
    }
}`
          },
          {
            id: "u4-l2-ch2",
            shortTitle: "Balance Transfer",
            title: "Lab 4.2B: Mutating Two-Element Counter Wrapper",
            shortGoal: "Return a new String while mutating an `int[]` stats counter passed as a parameter.",
            promptHtml: `
              <p>Implement <code>public static String maskVowels(String input, int[] stats)</code>:</p>
              <ul>
                <li>Assume <code>stats</code> has length &ge; 1. Increment <code>stats[0]</code> for every vowel (<code>a,e,i,o,u</code>, any case) replaced by <code>'*'</code>.</li>
                <li>Return the masked <code>String</code>.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Do NOT reset <code>stats[0] = 0;</code> at the start of <code>maskVowels</code>—the caller may accumulate counts across multiple calls!</li>
                  <li>Make sure uppercase vowels (<code>A, E, I, O, U</code>) are masked too.</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static String maskVowels(String input, int[] stats) {
        // TODO: build masked string and increment stats[0] per vowel replaced
        return input;
    }

    public static void main(String[] args) {
        int[] counts = {0};
        System.out.println(maskVowels("Java", counts) + " count=" + counts[0]);
    }
}`,
            hints: [
              "Check vowel with `\"aeiouAEIOU\".indexOf(c) >= 0`.",
              "Append `'*'` and run `stats[0]++` whenever a vowel is matched."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[] c = {0};
        String r1 = Main.maskVowels("Java", c);
        check("maskVowels('Java')", "J*v*".equals(r1) && c[0] == 2, "J*v* / 2", r1 + " / " + c[0]);
        String r2 = Main.maskVowels("AEi", c);
        check("accumulates stats[0]", "***".equals(r2) && c[0] == 5, "*** / 5", r2 + " / " + c[0]);
    }
}`
          }
        ]
      },
      {
        id: "u4-l3",
        code: "4.3",
        title: "Scope, Shadowing, Varargs (`...`) & Overloading",
        summary: "Master lexical scope rules, avoid variable shadowing, accept flexible argument counts with varargs, and overload methods cleanly.",
        objectives: [
          "Determine variable lifetimes across method, block, and class scopes",
          "Write varargs (`Type... args`) methods and know their constraints",
          "Design unambiguous overloaded methods"
        ],
        conceptHtml: `
          <h3>1. Lexical Block Scope &amp; Field Shadowing</h3>
          <p><strong>The Problem:</strong> Why does declaring <code>int x = 2;</code> inside an <code>if</code> block fail if <code>int x = 1;</code> already exists above it, yet a method parameter named <code>x</code> compiles fine alongside a class field named <code>x</code>?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A local variable lives from its declaration until its enclosing <code>}</code>. Java forbids two overlapping local variables with the same name in the same stack frame. However, a parameter or local variable lives in a <em>inner</em> stack scope that temporarily hides (<strong>shadows</strong>) a class-level field—use <code>this.x</code> (for instance fields) or <code>Main.x</code> (for static fields) to reach the shadowed field.</p>
          <pre class="code-block"><code>static int limit = 10;
static void check(int limit) {     // WHY compiles: parameter shadows static field limit
    System.out.println(limit);     // prints parameter
    System.out.println(Main.limit);// WHY Main.limit: bypasses shadow to read class field (10)
}</code></pre>

          <h3>2. Variable-Length Arguments (Varargs: <code>T...</code>)</h3>
          <p><strong>The Problem:</strong> Writing <code>sum(a)</code>, <code>sum(a, b)</code>, <code>sum(a, b, c)</code>, and <code>sum(a, b, c, d)</code> as separate overloads doesn't scale to arbitrary counts.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A varargs parameter like <code>int... nums</code> automatically bundles 0, 1, or many comma-separated arguments into a regular <code>int[] nums</code> array at the call site. Two strict rules apply: <strong>at most one</strong> varargs parameter per method, and it MUST be the <strong>last</strong> parameter.</p>
          <pre class="code-block"><code>static int maxOf(int first, int... rest) { // WHY (first, rest...): forces at least 1 arg at compile time!
    int best = first;
    for (int v : rest) if (v &gt; best) best = v; // WHY loop rest: varargs rest is just an int[] array
    return best;
}</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Varargs Before Fixed Parameters</strong>
            <code>void log(int... codes, String tag)</code> fails to compile—Java wouldn't know where the variable list stops and <code>tag</code> begins.
          </div>

          <h3>3. Method Overloading Resolution Ladder</h3>
          <p><strong>The Problem:</strong> If a class defines both <code>f(double x)</code> and <code>f(Integer x)</code>, which method actually runs when you call <code>f(5)</code>?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Overloaded methods share a name but must differ in parameter count, types, or order (changing only the return type fails to compile!). Java picks the tightest match in 4 strict steps:</p>
          <pre class="code-block">1. Exact match (int)  --&gt;  2. Widening (long, double)  --&gt;  3. Autoboxing (Integer)  --&gt;  4. Varargs (int...)</pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Overloading by Return Type Only</strong>
            <code>int calc(int a)</code> and <code>double calc(int a)</code> cannot coexist—when someone calls <code>calc(5);</code> without assigning it, Java can't tell which one to invoke!
          </div>
        `,
        examples: [
          {
            title: "Varargs + Overloading Priority",
            code: `public class Main {
    static String join(String sep, String... items) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < items.length; i++) {
            if (i > 0) sb.append(sep);
            sb.append(items[i]);
        }
        return sb.toString();
    }

    static String join(String single) {
        return "[1]:" + single;
    }

    public static void main(String[] args) {
        System.out.println(join("Hi"));
        System.out.println(join("-", "A", "B", "C"));
    }
}`,
            predictPrompt: "Why does `join(\"Hi\")` call the 1-arg method instead of varargs?",
            expectedOutput: "[1]:Hi\nA-B-C",
            explanation: "Step 1: `join(\"Hi\")` checks fixed-arity `join(String)` first (step 1 Exact Match) before considering varargs `join(String, String...)` (step 4 Varargs), printing `[1]:Hi`. -> Step 2: `join(\"-\", \"A\", \"B\", \"C\")` passes 4 Strings, matching `join(String sep, String... items)` with `sep = \"-\"` and `items = [\"A\", \"B\", \"C\"]`. -> Step 3: Loop skips separator at `i=0`, inserts `\"-\"` at `i=1, 2`, returning `A-B-C`."
          }
        ],
        questions: [
          {
            id: "u4-l3-q1",
            type: "mcq",
            prompt: "Which method signature is ILLEGAL in Java?",
            options: [
              "`void log(String tag, int... codes)`",
              "`void log(int... codes, String tag)`",
              "`void log(int... codes)`",
              "`void log(String a)` and `void log(String a, int b)`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Valid: varargs is last.",
              "Correct! A varargs parameter MUST be the very last parameter in the parameter list.",
              "Valid: single varargs parameter.",
              "Valid overloading."
            ],
            explanation: "Only one varargs parameter is allowed, and it must appear last."
          },
          {
            id: "u4-l3-q2",
            type: "mcq",
            prompt: "Given `static void f(double x) { System.out.print(\"D\"); }` and `static void f(Integer x) { System.out.print(\"I\"); }`, what does `f(5)` print?",
            options: ["`I`", "`D`", "Compile error (ambiguous)", "Nothing"],
            answerIndex: 1,
            optionExplanations: [
              "Primitive widening (`int -> double`) beats autoboxing (`int -> Integer`).",
              "Correct! Java prefers primitive widening (`double`) before autoboxing (`Integer`).",
              "Resolution order is deterministic, not ambiguous.",
              "Calls `f(double)`."
            ],
            explanation: "Overload resolution priority: Exact &rarr; Widening &rarr; Autoboxing &rarr; Varargs."
          },
          {
            id: "u4-l3-q3",
            type: "mcq",
            prompt: "Which pair of methods CANNOT coexist in the same class?",
            options: [
              "`int parse(String s)` and `int parse(String s, int base)`",
              "`double area(int r)` and `double area(double r)`",
              "`int calc(int a)` and `double calc(int a)`",
              "`void show(int a, String b)` and `void show(String b, int a)`"
            ],
            answerIndex: 2,
            optionExplanations: [
              "Different arity (1 vs 2).",
              "Different parameter types (`int` vs `double`).",
              "Correct! Return type is NOT part of overload signatures; identical `(int a)` fails to compile.",
              "Different parameter order (`int, String` vs `String, int`)."
            ],
            explanation: "Overloaded methods must differ in parameter count, types, or order—never just return type."
          },
          {
            id: "u4-l3-q4",
            type: "blank",
            prompt: "Inside `static int countArgs(String... items)`, what array property gives the number of arguments passed?",
            placeholder: "items.___",
            acceptedAnswers: ["items.length", "length"],
            explanation: "Inside the method body, a varargs parameter `String... items` is literally a `String[]` array, so `items.length` gives the count."
          }
        ],
        challenges: [
          {
            id: "u4-l3-ch1",
            shortTitle: "Varargs Stats",
            title: "Lab 4.3A: Varargs `maxOf` & `average`",
            shortGoal: "Implement varargs methods handling 0 or more arguments safely.",
            promptHtml: `
              <p>Complete the guided steps in two <code>public static</code> varargs methods inside <code>Main</code>:</p>
              <ul>
                <li><code>int maxOf(int first, int... rest)</code>: requiring at least 1 argument (<code>first</code>) prevents empty-max bugs! Return the maximum across <code>first</code> and all elements of <code>rest</code>.</li>
                <li><code>double average(double... vals)</code>: return <code>0.0</code> if <code>vals.length == 0</code>, else the exact mean.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Initializing <code>best = 0</code> in <code>maxOf</code> fails on all-negative inputs like <code>maxOf(-9, -2, -15)</code>—initialize <code>best = first</code>!</li>
                  <li>Dividing by <code>vals.length</code> without checking <code>vals.length == 0</code> returns <code>NaN</code> (<code>0.0 / 0</code>) instead of <code>0.0</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static int maxOf(int first, int... rest) {
        int best = first;
        // STEP 1: Loop over each int x in rest; if x > best update best = x
        
        return best;
    }

    public static double average(double... vals) {
        // STEP 2: Guard empty varargs array: if vals.length == 0 return 0.0
        
        // STEP 3: Sum all values in vals and return sum / vals.length
        return 0.0;
    }

    public static void main(String[] args) {
        System.out.println(maxOf(4, 19, 7, 2) + " | " + average(10, 20, 30));
    }
}`,
            hints: [
              "In `maxOf`, start with `int best = first;` and loop `for (int x : rest)`.",
              "Notice requiring `(int first, int... rest)` guarantees at compile time that callers pass at least one argument!"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("maxOf(4,19,7,2)", Main.maxOf(4, 19, 7, 2) == 19, 19, Main.maxOf(4, 19, 7, 2));
        check("maxOf(-9,-2,-15)", Main.maxOf(-9, -2, -15) == -2, -2, Main.maxOf(-9, -2, -15));
        check("average(10,20,30)", Math.abs(Main.average(10, 20, 30) - 20.0) < 1e-9, 20.0, Main.average(10, 20, 30));
        check("average() empty", Math.abs(Main.average()) < 1e-9, 0.0, Main.average());
    }
}`
          },
          {
            id: "u4-l3-ch2",
            shortTitle: "Overloaded Formatter",
            title: "Lab 4.3B: Overloaded `padRight` Utility",
            shortGoal: "Overload `padRight` with a 2-arg default space overload and a 3-arg custom character overload.",
            buildsOn: "Connects Unit 3",
            promptHtml: `
              <p>Implement two overloaded <code>public static</code> methods in <code>Main</code>:</p>
              <ul>
                <li><code>String padRight(String s, int width, char fill)</code>: if <code>s.length() &gt;= width</code>, return <code>s</code>; otherwise append <code>fill</code> using <code>StringBuilder</code> until length equals <code>width</code>.</li>
                <li><code>String padRight(String s, int width)</code>: delegates to <code>padRight(s, width, ' ')</code>.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>If <code>s</code> is already longer than <code>width</code> (e.g., <code>"Longer", width 3</code>), return <code>s</code> unchanged—do NOT truncate!</li>
                  <li>Remember single quotes <code>' '</code> for the space character in the 2-arg delegating overload.</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static String padRight(String s, int width) {
        // TODO: delegate
        return s;
    }

    public static String padRight(String s, int width, char fill) {
        // TODO: pad with StringBuilder up to width
        return s;
    }

    public static void main(String[] args) {
        System.out.println("[" + padRight("Java", 7, '.') + "]");
    }
}`,
            hints: [
              "In the 2-arg overload, simply write `return padRight(s, width, ' ');` to avoid duplicating padding logic.",
              "In the 3-arg overload, seed `StringBuilder sb = new StringBuilder(s);` and `while (sb.length() < width) sb.append(fill);`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("padRight('Java',7,'.')", "Java...".equals(Main.padRight("Java", 7, '.')), "Java...", Main.padRight("Java", 7, '.'));
        check("padRight('Hi',4)", "Hi  ".equals(Main.padRight("Hi", 4)), "Hi  ", Main.padRight("Hi", 4));
        check("padRight('Longer',3,'0')", "Longer".equals(Main.padRight("Longer", 3, '0')), "Longer", Main.padRight("Longer", 3, '0'));
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u4-capstone",
      title: "Unit 4 Capstone: Methods, Parameters & Call Stack",
      summary: "Integrate call-stack behavior, pass-by-value reference mutation, overloading resolution, and varargs.",
      objectives: [
        "Trace pass-by-value + overloading interactions",
        "Design varargs + helper decompositions cleanly",
        "Build a Log & Metric Helper Library"
      ],
      questions: [
        {
          id: "u4-cap-q1",
          type: "mcq",
          buildsOn: "Connects Unit 1 & 3",
          prompt: "What does this program print?",
          code: `static int combine(int a) { return combine(a, 1); }
static int combine(int a, int... more) {
    int sum = a;
    for (int m : more) sum += m;
    return sum;
}
static void tweak(StringBuilder sb, int v) {
    sb.append(combine(v));
    v = 0;
}
public static void main(String[] args) {
    var sb = new StringBuilder("R:");
    int x = 4;
    tweak(sb, x);
    System.out.println(sb + "|" + x + "|" + combine(2, 3, 4));
}`,
          options: ["`R:5|4|9`", "`R:5|0|9`", "`R:4|4|9`", "Compile error (ambiguous `combine(4)`)"],
          answerIndex: 0,
          optionExplanations: [
            "Correct! `combine(4)` picks the exact 1-arg overload (`4+1=5`), `x` stays `4`, and `combine(2, 3, 4)` hits varargs (`2+3+4=9`).",
            "`v = 0` only mutates the local primitive parameter.",
            "`combine(4)` matches the fixed 1-arg method over varargs.",
            "Fixed-arity `combine(int)` beats varargs `combine(int, int...)` without ambiguity."
          ],
          explanation: "Exact fixed-arity overloads always beat varargs; `sb.append` mutates the caller's buffer while `v = 0` stays local."
        },
        {
          id: "u4-cap-q2",
          type: "blank",
          prompt: "In `static void f(int a, double... vals)`, what is the minimum number of arguments a caller MUST provide to call `f`?",
          placeholder: "integer",
          acceptedAnswers: ["1"],
          explanation: "The fixed parameter `a` requires 1 argument, while varargs `vals` accepts 0 or more additional arguments."
        }
      ],
      challenge: {
        id: "u4-cap-ch",
        shortTitle: "Text & Metric Kit",
        title: "Unit 4 Capstone Lab: Overloaded Text & Metric Toolkit",
        shortGoal: "Combine varargs, overloading, pass-by-value `StringBuilder` mutation, and return contracts.",
        promptHtml: `
          <p>In <code>Main</code>, implement three <code>public static</code> methods:</p>
          <ol>
            <li><code>int sumPositive(int... nums)</code>: returns the sum of only the strictly positive values in <code>nums</code>.</li>
            <li><code>void appendLine(StringBuilder log, String level, String msg)</code>: appends <code>"[LEVEL] msg\\n"</code> (with <code>level</code> uppercased) directly onto <code>log</code>.</li>
            <li><code>void appendLine(StringBuilder log, String msg)</code>: overloaded shortcut defaulting <code>level</code> to <code>"INFO"</code>.</li>
          </ol>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Don't forget the trailing newline <code>\\n</code> inside <code>appendLine</code>, and don't add extra spaces around <code>[LEVEL]</code>.</li>
              <li>In <code>sumPositive</code>, skip <code>0</code> and negative ints (<code>if (n &gt; 0)</code>), and return <code>0</code> when <code>nums</code> is empty.</li>
            </ul>
          </div>
        `,
        starterCode: `public class Main {
    public static int sumPositive(int... nums) {
        // TODO
        return 0;
    }

    public static void appendLine(StringBuilder log, String level, String msg) {
        // TODO
        
    }

    public static void appendLine(StringBuilder log, String msg) {
        // TODO: delegate to 3-arg overload with "INFO"
        
    }

    public static void main(String[] args) {
        var log = new StringBuilder();
        appendLine(log, "Server started");
        appendLine(log, "warn", "High latency");
        System.out.print(log);
        System.out.println("posSum=" + sumPositive(-3, 10, 0, 5));
    }
}`,
        hints: [
          "In `appendLine(log, level, msg)`: `log.append('[').append(level.toUpperCase()).append(\"] \").append(msg).append('\\n');`",
          "In `sumPositive`: loop `for (int n : nums) if (n > 0) sum += n;`."
        ],
        testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("sumPositive(-3,10,0,5)", Main.sumPositive(-3, 10, 0, 5) == 15, 15, Main.sumPositive(-3, 10, 0, 5));
        check("sumPositive() empty", Main.sumPositive() == 0, 0, Main.sumPositive());
        var log = new StringBuilder();
        Main.appendLine(log, "Boot");
        Main.appendLine(log, "error", "Timeout");
        String expected = "[INFO] Boot\\n[ERROR] Timeout\\n";
        check("appendLine overloads", expected.equals(log.toString()), expected.replace("\\n", "\\\\n"), log.toString().replace("\\n", "\\\\n"));
    }
}`
      }
    }
  }
);
