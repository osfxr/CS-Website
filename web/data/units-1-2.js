window.JAVA21_UNITS = window.JAVA21_UNITS || [];

window.JAVA21_UNITS.push(
  // =========================================================================
  // UNIT 1: VARIABLES, PRIMITIVE TYPES & MEMORY
  // =========================================================================
  {
    id: "u1",
    number: 1,
    title: "Variables, Primitive Types & Memory",
    flashcards: [
      {
        id: "fc-u1-1",
        front: "Why does `7 / 2` evaluate to `3` while `7 / 2.0` evaluates to `3.5` in Java 21?",
        back: "When both operands are integers, `/` performs integer division and truncates toward zero. When either operand is `double`, Java widens the `int` to `double` before dividing."
      },
      {
        id: "fc-u1-2",
        front: "What is the exact rule for Java 21 `var` local variable type inference?",
        back: "`var` works only for local variables with an initializer on the same line (plus enhanced-for/try-with-resources variables). The compiler locks the static type once at compile time."
      },
      {
        id: "fc-u1-3",
        front: "How do String immutability and Text Block (`\"\"\"`) indentation stripping work?",
        back: "String methods return new String objects rather than mutating the original. Text blocks strip common leading whitespace up to the column of the closing `\"\"\"` delimiter."
      }
    ],
    lessons: [
      {
        id: "u1-l1",
        code: "1.1",
        title: "Java Program Anatomy, Primitives & `var`",
        summary: "Understand how the JVM compiles and runs `.java` files, how primitive types occupy fixed stack slots, and how Java 21 `var` works.",
        objectives: [
          "Trace compilation (`javac`) and execution (`java`) from `main`",
          "Choose between `int`, `long`, `double`, `boolean`, and `char`",
          "Use `final` constants and Java 21 `var` without type surprises"
        ],
        conceptHtml: `
          <h3>1. From Source Code to JVM Execution</h3>
          <p><strong>The Problem:</strong> Computers only execute raw binary machine instructions, which differ across Windows, macOS, and Linux CPUs. If every program had to be rewritten per CPU, software wouldn't be portable; if errors were only discovered while running, tiny typos could crash production apps.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java splits running a program into two phases using an intermediate universal language called <strong>bytecode</strong>:</p>
          <pre class="code-block">Main.java  --[ javac --release 21 ]--&gt;  Main.class (bytecode)  --[ java JVM ]--&gt;  CPU Execution</pre>
          <p>First, the compiler (<code>javac</code>) checks every type and syntax rule up front. Only if compilation succeeds does the Java Virtual Machine (<strong>JVM</strong>) start at <code>main</code>.</p>
          <pre class="code-block"><code>public class Main {                      // WHY: file name Main.java must match public class name
    public static void main(String[] args) { // WHY: exact entry signature the JVM looks for
        System.out.println("Ready!");    // WHY: sends a full line of text to standard output
    }
}</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Mismatched Class Name or Missing Entry Signature</strong>
            Writing <code>public static void Main(String[] args)</code> (capital <code>M</code>) compiles as an ordinary method, then fails at runtime because the JVM specifically looks for lowercase <code>main</code>.
          </div>

          <h3>2. Primitive Variables as Typed Stack Boxes</h3>
          <p><strong>The Problem:</strong> Programs need to remember inputs and intermediate values in RAM while running. Without fixed sizes and types, the CPU wouldn't know how many bytes to allocate or whether bits represent a whole number, decimal, letter, or true/false flag.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Picture a method's memory (its <strong>stack frame</strong>) as a shelf of labeled, locked boxes. Declaring <code>int count = 42;</code> builds a 32-bit box named <code>count</code> and stores <code>42</code> inside it. Assigning <code>int copy = count;</code> builds a second box and copies the number <code>42</code>—changing one box later never touches the other.</p>
          <pre class="code-block">[ count : int (32-bit) = 42 ]    [ copy : int (32-bit) = 42 ]   &lt;-- independent boxes</pre>
          <table class="concept-table">
            <thead>
              <tr><th>Type</th><th>Width</th><th>Range / Precision</th><th>Literal Rules &amp; Example</th></tr>
            </thead>
            <tbody>
              <tr><td><code>int</code></td><td>32-bit</td><td>-2,147,483,648 to 2,147,483,647</td><td>Default whole-number literal: <code>int n = 10_000;</code></td></tr>
              <tr><td><code>long</code></td><td>64-bit</td><td>&plusmn;9.22 &times; 10<sup>18</sup></td><td>Requires <code>L</code> suffix above 2.1B: <code>long id = 8_500_000_000L;</code></td></tr>
              <tr><td><code>double</code></td><td>64-bit</td><td>~15–17 decimal digits (IEEE-754)</td><td>Default decimal literal: <code>double tax = 0.0825;</code></td></tr>
              <tr><td><code>boolean</code></td><td>JVM-dep.</td><td>Strictly <code>true</code> or <code>false</code></td><td>Cannot be <code>0</code> or <code>1</code>: <code>boolean ok = true;</code></td></tr>
              <tr><td><code>char</code></td><td>16-bit</td><td>UTF-16 code unit (<code>0..65535</code>)</td><td>Single quotes only: <code>char grade = 'A';</code></td></tr>
            </tbody>
          </table>

          <h3>3. Integer Overflow Wraparound</h3>
          <p><strong>The Problem:</strong> A 32-bit <code>int</code> maxes out around <code>2.14 billion</code>. Multiplying everyday numbers like <code>365 * 86_400_000</code> (milliseconds in a year = 31.5 billion) silently overflows 32 bits instead of throwing an error.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> An <code>int</code> behaves like a car odometer stuck at <code>2,147,483,647</code>: adding <code>1</code> rolls over to the very bottom (<code>-2,147,483,648</code>) in two's complement binary arithmetic.</p>
          <pre class="code-block"><code>int msPerYearWrong = 365 * 86_400_000;       // WHY bad: both ints -&gt; 32-bit overflow -> 1471228928!
long msPerYearRight = 365L * 86_400_000;     // WHY good: L suffix widens multiplication to 64-bit long</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Assigning Overflowed <code>int</code> Math to a <code>long</code></strong>
            <code>long total = 365 * 86_400_000;</code> STILL overflows! Java evaluates the right-hand <code>int * int</code> first in 32 bits and only widens the broken result into <code>long</code> afterward. Put <code>L</code> or <code>(long)</code> on one operand before multiplying.
          </div>

          <h3>4. Constants (<code>final</code>) &amp; Local Type Inference (<code>var</code>)</h3>
          <p><strong>The Problem:</strong> Magic numbers like <code>0.0825</code> scattered through code are easy to mistype, and repeating long type names on both sides of <code>=</code> adds visual noise.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>final</code> seals a variable's box after its first write so accidental reassignment fails to compile. <code>var</code> lets the compiler read the right-hand side once and stamp that exact static type onto the box permanently.</p>
          <pre class="code-block"><code>final int MAX_RETRIES = 3;      // WHY: constant lock; MAX_RETRIES = 4 will fail compilation
var latency = 14.5;             // WHY: compiler infers double from 14.5 permanently</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Treating <code>var</code> Like Python/JavaScript Dynamic Typing</strong>
            <ul>
              <li><strong>No initializer:</strong> <code>var count;</code> fails—there is no right-hand value to inspect.</li>
              <li><strong><code>null</code> initializer:</strong> <code>var name = null;</code> fails—<code>null</code> fits any object type.</li>
              <li><strong>Reassigning type:</strong> <code>var x = 10; x = 10.5;</code> fails—<code>x</code> is permanently <code>int</code>.</li>
            </ul>
          </div>
        `,
        stepper: {
          title: "Stack Variable Assignment & Overflow",
          code: `int a = 10;
int b = a;
a = 25;
var ratio = 0.5;
int max = Integer.MAX_VALUE;
int wrapped = max + 1;`,
          steps: [
            { line: 1, vars: { a: "10 (int)" }, output: "", note: "Allocates 32-bit slot `a` on the stack with value `10`." },
            { line: 2, vars: { a: "10", b: "10 (int)" }, output: "", note: "`b` receives a copy of `a`'s primitive value (`10`)." },
            { line: 3, vars: { a: "25", b: "10" }, output: "", note: "Reassigning `a` does NOT affect `b`; primitives copy by value." },
            { line: 4, vars: { a: "25", b: "10", ratio: "0.5 (double)" }, output: "", note: "`var` infers `double` permanently from literal `0.5`." },
            { line: 5, vars: { a: "25", b: "10", ratio: "0.5", max: "2147483647" }, output: "", note: "`max` holds the largest signed 32-bit integer." },
            { line: 6, vars: { a: "25", b: "10", ratio: "0.5", max: "2147483647", wrapped: "-2147483648" }, output: "", note: "Adding 1 overflows 32 bits and wraps around to `Integer.MIN_VALUE`." }
          ]
        },
        examples: [
          {
            title: "Numeric Underscores, `long` Suffix & `var`",
            code: `public class Main {
    public static void main(String[] args) {
        int users = 12_500;
        long bytes = 9_000_000_000L;
        var ratio = 0.75;
        char tier = 'S';
        System.out.println(users + " | " + bytes + " | " + ratio + " | " + tier);
    }
}`,
            predictPrompt: "What prints when underscores appear in numeric literals?",
            expectedOutput: "12500 | 9000000000 | 0.75 | S",
            explanation: "Step 1: `users` stores `12500` (`int`), and `bytes` stores `9000000000` (`long`, requiring `L` above 2.14B). -> Step 2: `var ratio = 0.75` infers `double` (`0.75`), and `tier` holds `'S'` (`char`). -> Step 3: `println` strips all numeric underscores and concatenates into `12500 | 9000000000 | 0.75 | S`."
          },
          {
            title: "Preventing Overflow with `long` Promotion",
            code: `public class Main {
    public static void main(String[] args) {
        int days = 365;
        int msPerDay = 86_400_000;
        int wrong = days * msPerDay;
        long right = (long) days * msPerDay;
        System.out.println("wrong=" + wrong + ", right=" + right);
    }
}`,
            predictPrompt: "Why does `wrong` become 1471228928 even though 365 * 86,400,000 = 31,536,000,000?",
            expectedOutput: "wrong=1471228928, right=31536000000",
            explanation: "Step 1: `days = 365` and `msPerDay = 86400000` are both 32-bit `int`s. -> Step 2: `days * msPerDay` computes `31,536,000,000` mod `2^32`, overflowing 32 bits to `1471228928`. -> Step 3: `(long) days` promotes `365` to 64-bit `long` BEFORE multiplying, so `msPerDay` also widens to `long` and `right` stores exact `31536000000`."
          }
        ],
        questions: [
          {
            id: "u1-l1-q1",
            type: "mcq",
            prompt: "Which statement fails to compile in Java 21?",
            options: [
              "`final double PI = 3.14159;`",
              "`long population = 8_000_000_000L;`",
              "`var total;`",
              "`int hex = 0xFF;`"
            ],
            answerIndex: 2,
            optionExplanations: [
              "Valid `final` constant declaration.",
              "Valid `long` literal with `L` suffix.",
              "Correct! `var` requires an immediate initializer so the compiler can infer its static type.",
              "Valid hexadecimal integer literal (`255`)."
            ],
            explanation: "Local type inference (`var`) always requires an initializer on the declaration line."
          },
          {
            id: "u1-l1-q2",
            type: "mcq",
            prompt: "What happens if a method runs `var x = 10; x = 10.5;`?",
            options: [
              "`x` dynamically changes type from `int` to `double`",
              "Compile error: `x` was locked to `int` at initialization",
              "`10.5` is silently truncated to `10`",
              "Throws `ClassCastException` at runtime"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Java `var` is statically typed, never dynamic.",
              "Correct! `var x = 10` fixes `x`'s type to `int`, so assigning a `double` fails compilation.",
              "Implicit narrowing from `double` to `int` is illegal in Java.",
              "Type mismatch is caught at compile time."
            ],
            explanation: "`var` only omits writing the type name—the variable remains strictly statically typed."
          },
          {
            id: "u1-l1-q3",
            type: "mcq",
            prompt: "Which value CANNOT be stored in a `char` without an explicit cast or escape?",
            options: ["`'7'`", "`'\\n'`", "`\"A\"`", "`65`"],
            answerIndex: 2,
            optionExplanations: [
              "`'7'` is a valid character literal.",
              "`'\\n'` is a single newline character escape.",
              "Correct! Double quotes create a `String`, not a `char`.",
              "Integer literals in `0..65535` fit in 16-bit unsigned `char`."
            ],
            explanation: "Single quotes `'A'` denote `char`; double quotes `\"A\"` denote a `String` object."
          },
          {
            id: "u1-l1-q4",
            type: "blank",
            prompt: "What type does Java 21 infer for `var flag = 'a' < 'b';`?",
            placeholder: "primitive type",
            acceptedAnswers: ["boolean"],
            explanation: "Relational comparisons always yield `boolean` (`true` or `false`)."
          },
          {
            id: "u1-l1-q5",
            type: "mcq",
            prompt: "Given `int a = 5; int b = a; a = 9;`, what is `b`?",
            options: ["`9`", "`5`", "`0`", "Compile error"],
            answerIndex: 1,
            optionExplanations: [
              "Primitive assignment copies the value, not a reference.",
              "Correct! `b` holds its own independent copy (`5`).",
              "`b` was initialized to `5`.",
              "Valid code."
            ],
            explanation: "Primitive variables store values directly; `b = a` copies `5` into `b`'s separate memory box."
          }
        ],
        challenges: [
          {
            id: "u1-l1-ch1",
            shortTitle: "Telemetry Packet",
            title: "Lab 1.1A: Telemetry Packet Printer",
            shortGoal: "Declare long, double, char, and boolean variables and print the exact summary line.",
            promptHtml: `
              <p>In <code>Main</code>, complete the 3 guided steps to declare typed variables and print:</p>
              <pre class="code-block">Packet 9000000005 [W] 14.5ms ok=true</pre>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Omitting <code>L</code> on <code>9000000005L</code> causes an <code>integer number too large</code> compile error.</li>
                  <li>Using double quotes <code>"W"</code> makes a <code>String</code> instead of a <code>char</code>.</li>
                  <li>Check exact spacing around <code>[W]</code>, <code>ms</code> (no space before <code>ms</code>), and <code>ok=</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static void main(String[] args) {
        // STEP 1: Declare long packetId = 9000000005L and double latencyMs = 14.5
        
        // STEP 2: Declare char region = 'W' and boolean ok = true
        
        // STEP 3: Print "Packet " + packetId + " [" + region + "] " + latencyMs + "ms ok=" + ok
        
    }
}`,
            hints: [
              "Use `long` with `L` suffix for `9000000005L` and single quotes `'W'` for `char`.",
              "`System.out.println(\"Packet \" + packetId + \" [\" + region + \"] \" + latencyMs + \"ms ok=\" + ok);`"
            ],
            testCases: [
              { name: "Exact telemetry summary", stdin: "", expectedOutput: "Packet 9000000005 [W] 14.5ms ok=true", matchMode: "trimmed" }
            ]
          },
          {
            id: "u1-l1-ch2",
            shortTitle: "Overflow Fix",
            title: "Lab 1.1B: Milliseconds in Years (64-bit Math)",
            shortGoal: "Read integer years and compute total milliseconds without 32-bit int overflow.",
            promptHtml: `
              <p>Read an integer <code>years</code> from <code>Scanner</code>. Compute the exact number of milliseconds in <code>years</code> (assuming 365 days/year, 24 hours/day, 60 min/hr, 60 sec/min, 1000 ms/sec) as a <code>long</code>.</p>
              <p>Print <code>ms=VALUE</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Writing <code>long total = years * 365 * 24 * 60 * 60 * 1000;</code> overflows 32-bit <code>int</code> before assigning to <code>long</code>.</li>
                  <li>Fix it by using <code>1000L</code> or casting <code>(long) years</code> at the start of the multiplication.</li>
                </ul>
              </div>
            `,
            defaultStdin: "2\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int years = sc.nextInt();
        // TODO: compute milliseconds in 64-bit long without overflow
        
    }
}`,
            hints: [
              "365 * 24 * 60 * 60 * 1000L = 31_536_000_000L.",
              "Multiply using `long total = years * 31_536_000_000L;` so the multiplication happens in 64-bit `long`."
            ],
            testCases: [
              { name: "2 years", stdin: "2\n", expectedOutput: "ms=63072000000", matchMode: "trimmed" },
              { name: "10 years", stdin: "10\n", expectedOutput: "ms=315360000000", matchMode: "trimmed" }
            ]
          }
        ]
      },
      {
        id: "u1-l2",
        code: "1.2",
        title: "Arithmetic, Type Promotion, Casting & `Scanner`",
        summary: "Master operator precedence, mixed-type promotion, explicit narrowing casts, `%` remainder math, and buffered `Scanner` input.",
        objectives: [
          "Predict exact types and values of mixed `int`/`double` expressions",
          "Apply explicit `(int)` and `(double)` casts correctly",
          "Use `/` and `%` to decompose digits, currency, and time"
        ],
        conceptHtml: `
          <h3>1. Operator Precedence &amp; Associativity</h3>
          <p><strong>The Problem:</strong> A single expression like <code>(double) 5 / 2</code> or <code>1 + 2 + "3"</code> can mean completely different things depending on which operator runs first.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java evaluates unary operators (<code>-x</code>, <code>(double) x</code>) <em>before</em> multiplicative (<code>*</code>, <code>/</code>, <code>%</code>), and multiplicative <em>before</em> additive (<code>+</code>, <code>-</code>), breaking ties left-to-right.</p>
          <pre class="code-block"><code>double right = (double) 5 / 2;   // WHY: (double) runs FIRST -> 5.0 / 2 -> 2.5
double wrong = (double) (5 / 2); // WHY bad: () runs 5 / 2 -> 2 FIRST, then casts to 2.0</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Left-to-Right String Concatenation</strong>
            <code>1 + 2 + "A"</code> adds <code>1 + 2 = 3</code> first and prints <code>"3A"</code>, whereas <code>"A" + 1 + 2</code> turns <code>"A" + 1</code> into <code>"A1"</code> and prints <code>"A12"</code>!
          </div>

          <h3>2. Integer Division, Widening &amp; Explicit Narrowing</h3>
          <p><strong>The Problem:</strong> Beginners expect <code>7 / 2</code> to equal <code>3.5</code>, or try assigning a <code>double</code> price into an <code>int</code> and hit a compile error.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> When both operands are whole numbers, <code>/</code> discards the fractional remainder completely (truncates toward zero). Java follows a one-way safe widening ladder:</p>
          <pre class="code-block">Safe Widening (automatic):   int  --&gt;  long  --&gt;  float  --&gt;  double
Narrowing (manual cast):     double  --[(int)]--&gt;  int  (drops fraction toward 0)</pre>
          <pre class="code-block"><code>double avg = 15 / 4;             // WHY bad: 15 / 4 is 3 FIRST, then widened to 3.0!
int whole = (int) -3.9;          // WHY: explicit cast truncates toward 0 -> -3 (never -4!)</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Assuming <code>(int)</code> Rounds</strong>
            Casting <code>(int) 9.99</code> produces <code>9</code>, not <code>10</code>! To round positive values to the nearest integer with casting, use <code>(int) (val + 0.5)</code> or <code>Math.round(val)</code>.
          </div>

          <h3>3. Remainder (<code>%</code>) &amp; Digit / Unit Decomposition</h3>
          <p><strong>The Problem:</strong> How do you split <code>3725</code> seconds into hours, minutes, and remaining seconds, or peel digits off <code>582</code> without converting to a <code>String</code>?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Think of <code>/</code> as "how many whole groups fit" and <code>%</code> as "what is left over after removing full groups." For base-10 integer <code>582</code>:</p>
          <pre class="code-block">582 / 100 = 5   (whole hundreds)
582 % 100 = 82  (remaining tens &amp; ones)
82 / 10   = 8   (whole tens)
582 % 10  = 2   (leftover ones digit)</pre>
          <pre class="code-block"><code>int ones = num % 10;             // WHY: remainder mod 10 always isolates the last digit
int stripped = num / 10;         // WHY: dividing by 10 shifts all remaining digits right</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Compound Assignment Hidden Narrowing</strong>
            In Java, <code>int x = 3; x += 2.8;</code> compiles without error (silently casting <code>5.8</code> to <code>5</code>), whereas <code>x = x + 2.8;</code> fails to compile. Don't mix fractional math into <code>+=</code> on an <code>int</code> unintentionally!
          </div>

          <h3>4. Reading Input Safely with <code>Scanner</code></h3>
          <p><strong>The Problem:</strong> Reading a number with <code>sc.nextInt()</code> and then reading a line of text with <code>sc.nextLine()</code> often skips the text completely.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Picture input as a character stream: <code>42\\nAda Lovelace\\n</code>. Calling <code>nextInt()</code> eats only <code>42</code> and leaves <code>\\n</code> sitting at the front of the buffer; the next <code>nextLine()</code> stops at that leftover <code>\\n</code> and returns <code>""</code>.</p>
          <pre class="code-block"><code>int id = sc.nextInt();
sc.nextLine();                   // WHY: consume the leftover newline '\\n' after the integer
String fullName = sc.nextLine(); // WHY: now reads "Ada Lovelace" cleanly</code></pre>
        `,
        stepper: {
          title: "Precedence, Casting & Modulo Trace",
          code: `int a = 7, b = 2;
double x = a / b;
double y = (double) a / b;
int rem = a % b;
int roundPos = (int) (y + 0.5);`,
          steps: [
            { line: 1, vars: { a: "7", b: "2" }, output: "", note: "Both `a` and `b` are `int`." },
            { line: 2, vars: { a: "7", b: "2", x: "3.0" }, output: "", note: "`a / b` performs integer division (`3`) BEFORE widening to `double` (`3.0`)." },
            { line: 3, vars: { a: "7", b: "2", x: "3.0", y: "3.5" }, output: "", note: "`(double) a` converts `7` to `7.0` first, so `7.0 / 2` yields `3.5`." },
            { line: 4, vars: { a: "7", b: "2", x: "3.0", y: "3.5", rem: "1" }, output: "", note: "`7 = 3 * 2 + 1`, so remainder `7 % 2` is `1`." },
            { line: 5, vars: { a: "7", b: "2", x: "3.0", y: "3.5", rem: "1", roundPos: "4" }, output: "", note: "Adding `0.5` (`4.0`) then truncating with `(int)` rounds positive numbers to nearest int." }
          ]
        },
        examples: [
          {
            title: "Where `(double)` Placement Changes the Answer",
            code: `public class Main {
    public static void main(String[] args) {
        int sum = 15, count = 4;
        double a = (double) (sum / count);
        double b = (double) sum / count;
        System.out.println("a=" + a + ", b=" + b);
    }
}`,
            predictPrompt: "What are `a` and `b`?",
            expectedOutput: "a=3.0, b=3.75",
            explanation: "Step 1: `sum = 15`, `count = 4`. -> Step 2: For `a`, parentheses force `(sum / count)` = `15 / 4` = `3` first, then `(double) 3` widens to `3.0`. -> Step 3: For `b`, `(double)` binds tighter than `/`, turning `sum` into `15.0` first, so `15.0 / 4` divides in floating-point to `3.75`."
          },
          {
            title: "Extracting All 3 Digits of an Integer",
            code: `public class Main {
    public static void main(String[] args) {
        int num = 582;
        int hundreds = num / 100;
        int tens = (num / 10) % 10;
        int ones = num % 10;
        System.out.println(hundreds + " + " + tens + " + " + ones + " = " + (hundreds + tens + ones));
    }
}`,
            predictPrompt: "What prints for `num = 582`?",
            expectedOutput: "5 + 8 + 2 = 15",
            explanation: "Step 1: `hundreds = 582 / 100 = 5`. -> Step 2: `num / 10` truncates to `58`, then `58 % 10 = 8` gives `tens`. -> Step 3: `ones = 582 % 10 = 2`. -> Step 4: Parentheses force `(5 + 8 + 2) = 15` instead of string concatenation `\"5 + 8 + 2 = 582\"`."
          }
        ],
        questions: [
          {
            id: "u1-l2-q1",
            type: "mcq",
            prompt: "What does `System.out.println(1 + 2 + \"3\" + 4 + 5);` print?",
            options: ["`3345`", "`12345`", "`339`", "`15`"],
            answerIndex: 0,
            optionExplanations: [
              "Correct! `+` associates left-to-right: `1+2` is `3`, `3+\"3\"` is `\"33\"`, then `\"33\"+4+5` concatenates as `\"3345\"`.",
              "`1 + 2` happens before any String is encountered.",
              "Once `\"33\"` is a String, `+ 4` performs string concatenation, not addition.",
              "`\"3\"` triggers string concatenation from the middle onward."
            ],
            explanation: "Before a `String` appears, `+` adds numbers; once a `String` appears, all subsequent `+` operations concatenate."
          },
          {
            id: "u1-l2-q2",
            type: "mcq",
            prompt: "What is the value of `int k = (int) -3.9;`?",
            options: ["`-4`", "`-3`", "`3`", "Compile error"],
            answerIndex: 1,
            optionExplanations: [
              "`(int)` truncates toward zero, NOT floor (`Math.floor`).",
              "Correct! Dropping the `.9` fractional part toward zero yields `-3`.",
              "The negative sign is preserved.",
              "Explicit cast from `double` to `int` is valid."
            ],
            explanation: "Casting floating-point to `int` always truncates toward zero (`-3.9` becomes `-3`)."
          },
          {
            id: "u1-l2-q3",
            type: "mcq",
            prompt: "Which expression equals `17 % 5 * 2 + 1`?",
            options: ["`5`", "`2`", "`1`", "`7`"],
            answerIndex: 0,
            optionExplanations: [
              "Correct! `%` and `*` share precedence left-to-right: `(17 % 5) * 2 + 1` = `2 * 2 + 1` = `5`.",
              "`17 % (5 * 2) + 1` would be `8`, not `2`.",
              "`17 % (5 * 2 + 1)` would be `6`.",
              "`%` is evaluated before `*` because `%` appears to the left."
            ],
            explanation: "`%` and `*` have equal precedence and evaluate left-to-right: `(17 % 5) = 2`, `2 * 2 = 4`, `4 + 1 = 5`."
          },
          {
            id: "u1-l2-q4",
            type: "blank",
            prompt: "Given `int totalCents = 489;`, write a single Java expression (no variables other than `totalCents`) that evaluates to the remaining cents (`89`):",
            placeholder: "totalCents ...",
            acceptedAnswers: ["totalCents % 100"],
            explanation: "`totalCents % 100` gives the remainder after dividing out whole dollars (`489 % 100 == 89`)."
          }
        ],
        challenges: [
          {
            id: "u1-l2-ch1",
            shortTitle: "Time Converter",
            title: "Lab 1.2A: Seconds to H:M:S Breakdown",
            shortGoal: "Read totalSeconds and print hours, minutes, and remaining seconds.",
            promptHtml: `
              <p>Read a non-negative integer <code>totalSeconds</code> from <code>Scanner</code> and complete the 3 guided steps to print <code>Xh Ym Zs</code> (e.g., <code>3725</code> &rarr; <code>1h 2m 5s</code>).</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Dividing <code>totalSeconds / 60</code> directly gives total minutes (<code>62</code>), forgetting to strip whole hours first via <code>totalSeconds % 3600</code>.</li>
                  <li>Forgetting <code>secs = rem % 60</code> leaves leftover minutes mixed into seconds.</li>
                </ul>
              </div>
            `,
            defaultStdin: "3725\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int totalSeconds = sc.nextInt();
        // STEP 1: Compute whole hours (totalSeconds / 3600) and leftover seconds rem (totalSeconds % 3600)
        int hours = 0;
        int rem = 0;
        // STEP 2: Compute mins (rem / 60) and secs (rem % 60)
        int mins = 0;
        int secs = 0;
        // STEP 3: Print hours + "h " + mins + "m " + secs + "s"
        
    }
}`,
            hints: [
              "`int hours = totalSeconds / 3600;` and `int rem = totalSeconds % 3600;`",
              "`int mins = rem / 60;` and `int secs = rem % 60;`"
            ],
            testCases: [
              { name: "3725s", stdin: "3725\n", expectedOutput: "1h 2m 5s", matchMode: "trimmed" },
              { name: "59s", stdin: "59\n", expectedOutput: "0h 0m 59s", matchMode: "trimmed" },
              { name: "7200s", stdin: "7200\n", expectedOutput: "2h 0m 0s", matchMode: "trimmed" }
            ]
          },
          {
            id: "u1-l2-ch2",
            shortTitle: "Coin Change",
            title: "Lab 1.2B: Minimum Coins Calculator",
            shortGoal: "Break cents (0-99) into quarters, dimes, nickels, and pennies.",
            promptHtml: `
              <p>Read an integer <code>cents</code> (0–99) and greedily break it into quarters (25), dimes (10), nickels (5), and pennies (1).</p>
              <p>Print: <code>Q=a D=b N=c P=d</code></p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Forgetting to reduce <code>cents %= coinValue</code> after each coin counts the same money twice.</li>
                  <li>Watch the exact spacing and uppercase keys: <code>Q=2 D=1 N=1 P=2</code>.</li>
                </ul>
              </div>
            `,
            defaultStdin: "67\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int cents = sc.nextInt();
        // TODO: compute q, d, n, p using / and %
        
    }
}`,
            hints: [
              "`int q = cents / 25; cents %= 25;`",
              "Repeat the same `/=` and `%=` pattern for `10` and `5`."
            ],
            testCases: [
              { name: "67 cents", stdin: "67\n", expectedOutput: "Q=2 D=1 N=1 P=2", matchMode: "trimmed" },
              { name: "41 cents", stdin: "41\n", expectedOutput: "Q=1 D=1 N=1 P=1", matchMode: "trimmed" }
            ]
          }
        ]
      },
      {
        id: "u1-l3",
        code: "1.3",
        title: "Strings, Immutability, Formatting & Text Blocks",
        summary: "Understand reference types vs primitives, why `String` objects are immutable, key indexing methods, and Java 21 Text Blocks.",
        objectives: [
          "Contrast primitive stack values with heap String references",
          "Chain String methods without falling into immutability bugs",
          "Format output using `printf`, `.formatted()`, and Text Blocks (`\"\"\"`)"
        ],
        conceptHtml: `
          <h3>1. Stack References vs. Heap Objects</h3>
          <p><strong>The Problem:</strong> A <code>int</code> always fits in 32 bits, so its box holds its value directly. Text can be 0 characters or 100,000 characters—it cannot squeeze into a fixed stack slot.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Every <code>String</code> variable sits on the stack holding a <strong>memory address (reference arrow)</strong> pointing to the character array stored on the <strong>Heap</strong>.</p>
          <pre class="code-block">Stack Frame                     Heap Memory
[ title : ref 0x4A ] --------&gt;  String("Java 21")</pre>

          <h3>2. String Immutability (Why Methods Never Modify in Place)</h3>
          <p><strong>The Problem:</strong> Beginners call <code>raw.strip();</code> or <code>s.toUpperCase();</code> on a line by itself and wonder why printing <code>raw</code> still prints the old text.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Once constructed on the heap, a Java <code>String</code> is <strong>read-only (immutable)</strong> forever. Any method that transforms text allocates a <em>brand-new</em> <code>String</code> and returns its reference—if you don't assign that return value, it vanishes.</p>
          <pre class="code-block"><code>String raw = "  java  ";
raw.strip();                    // WHY broken: creates "java" then throws away the reference!
raw = raw.strip().toUpperCase(); // WHY fixed: redirects raw to point at the new "JAVA" object</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Discarding Return Values</strong>
            Strings have zero void mutator methods. Always capture or chain the returned String: <code>s = s.replace("-", " ");</code>.
          </div>

          <h3>3. Zero-Based Indexing &amp; Exclusive End Ranges</h3>
          <p><strong>The Problem:</strong> Off-by-one crashes (<code>StringIndexOutOfBoundsException</code>) happen when learners pass <code>s.length()</code> to <code>charAt</code> or miscount <code>substring(a, b)</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Characters sit at slots <code>0 .. length - 1</code>. Think of slice indices as the <em>dividers between characters</em>: <code>substring(start, end)</code> includes <code>start</code>, excludes <code>end</code>, and always has exact length <code>end - start</code>.</p>
          <pre class="code-block">Index:    0   1   2   3   4   5   6   7
Chars:  | C | o | m | p | i | l | e | r |
          substring(3, 7) --&gt; "pile"  (length = 7 - 3 = 4)</pre>
          <table class="concept-table">
            <thead><tr><th>Method</th><th>Returns</th><th>Notes &amp; Edge Cases</th></tr></thead>
            <tbody>
              <tr><td><code>s.length()</code></td><td><code>int</code></td><td>Count of chars (<code>0</code> for <code>""</code>)</td></tr>
              <tr><td><code>s.charAt(i)</code></td><td><code>char</code></td><td>Valid indices: <code>0 .. s.length() - 1</code></td></tr>
              <tr><td><code>s.substring(a, b)</code></td><td><code>String</code></td><td>Includes <code>a</code>, excludes <code>b</code>; length is <code>b - a</code></td></tr>
              <tr><td><code>s.indexOf(sub)</code></td><td><code>int</code></td><td>First index, or <code>-1</code> if not found (check <code>!= -1</code>!)</td></tr>
              <tr><td><code>s.strip()</code></td><td><code>String</code></td><td>Removes leading &amp; trailing whitespace</td></tr>
              <tr><td><code>s.formatted(args...)</code></td><td><code>String</code></td><td>Instance version of <code>String.format</code></td></tr>
            </tbody>
          </table>

          <h3>4. Java 21 Text Blocks (<code>"""</code>) &amp; Format Specifiers</h3>
          <p><strong>The Problem:</strong> Writing multi-line templates with <code>"...\\n" + "..."</code> and escaped <code>\\"</code> quotes is ugly and hard to align visually.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Start a Text Block with <code>"""</code> + a newline. Java finds the leftmost column of the closing <code>"""</code> (or text lines) and trims that shared left margin automatically.</p>
          <pre class="code-block"><code>String card = """
        User: %s          // WHY: 8 leading spaces align with closing """ and get stripped
        Score: %5d        // WHY: %5d right-aligns integer in 5 columns
        """.formatted("Ada", 98);</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Single-Line <code>"""Hi"""</code></strong>
            A Text Block's opening <code>"""</code> MUST be followed by a newline before any characters begin—writing <code>String s = """Hi""";</code> fails to compile.
          </div>
        `,
        examples: [
          {
            title: "Immutability & Method Chaining",
            code: `public class Main {
    public static void main(String[] args) {
        String raw = "  Java-21  ";
        raw.strip(); // return value ignored!
        System.out.println("Still raw: [" + raw + "]");

        String clean = raw.strip().toUpperCase().replace("-", " ");
        System.out.println("Clean: [" + clean + "] len=" + clean.length());
    }
}`,
            predictPrompt: "Why is `raw` unchanged after `raw.strip()`?",
            expectedOutput: "Still raw: [  Java-21  ]\nClean: [JAVA 21] len=7",
            explanation: "Step 1: `raw` points to heap object `\"  Java-21  \"` (length 11). -> Step 2: `raw.strip()` returns a new String `\"Java-21\"`, which is discarded because nothing assigns it; `raw` stays unchanged. -> Step 3: `raw.strip()` -> `\"Java-21\"` -> `.toUpperCase()` -> `\"JAVA-21\"` -> `.replace(\"-\", \" \")` -> `\"JAVA 21\"` (length 7), stored in `clean`."
          },
          {
            title: "Text Block Indentation & `.formatted()`",
            code: `public class Main {
    public static void main(String[] args) {
        String badge = """
                +--------------+
                | %-12s |
                | Score: %5d |
                +--------------+
                """.formatted("Ada", 980);
        System.out.print(badge);
    }
}`,
            predictPrompt: "What does `%-12s` vs `%5d` do to alignment?",
            expectedOutput: "+--------------+\n| Ada          |\n| Score:   980 |\n+--------------+",
            explanation: "Step 1: Closing `\"\"\"` sits at column 16, so Java strips 16 leading spaces from every line inside the Text Block. -> Step 2: `%-12s` left-aligns `\"Ada\"` padded with 9 trailing spaces to fill 12 characters. -> Step 3: `%5d` right-aligns `980` with 2 leading spaces to fill 5 characters."
          }
        ],
        questions: [
          {
            id: "u1-l3-q1",
            type: "mcq",
            prompt: "Given `String s = \"Compiler\";`, what does `s.substring(3, 7)` return?",
            options: ["`\"pile\"`", "`\"pil\"`", "`\"mpil\"`", "`\"piler\"`"],
            answerIndex: 0,
            optionExplanations: [
              "Correct! Indices: 0=C, 1=o, 2=m, 3=p, 4=i, 5=l, 6=e, 7=r (excluded) &rarr; `\"pile\"`.",
              "Length is `7 - 3 = 4` characters, not 3.",
              "Index 2 is `'m'`, while `3` is `'p'`.",
              "End index `7` is exclusive."
            ],
            explanation: "`substring(start, end)` always extracts `end - start` characters starting at `start`."
          },
          {
            id: "u1-l3-q2",
            type: "mcq",
            prompt: "What happens when `\"hello\".charAt(5)` executes?",
            options: [
              "Returns `'o'`",
              "Returns `''`",
              "Throws `StringIndexOutOfBoundsException`",
              "Returns `-1`"
            ],
            answerIndex: 2,
            optionExplanations: [
              "`'o'` is at index `4` (`length - 1`).",
              "Java has no empty char literal.",
              "Correct! Valid indices for length 5 are `0..4`, so index `5` throws `StringIndexOutOfBoundsException`.",
              "`charAt` does not return `-1`."
            ],
            explanation: "String indices are 0-based up to `length() - 1`."
          },
          {
            id: "u1-l3-q3",
            type: "mcq",
            prompt: "Which Text Block declaration causes a COMPILE ERROR?",
            options: [
              "`String a = \"\"\"\nHi\n\"\"\";`",
              "`String b = \"\"\"Hi\"\"\";`",
              "`String c = \"\"\"\n    Line 1\n    \"\"\";`",
              "`String d = \"\"\"\n    \"quoted\"\n    \"\"\";`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Valid: opening `\"\"\"` is followed by a newline.",
              "Correct! The opening `\"\"\"` MUST be followed by a line terminator (optional trailing spaces, then newline) before text begins.",
              "Valid: 4 spaces stripped from `Line 1`.",
              "Valid: single/double quotes inside a Text Block don't need escaping."
            ],
            explanation: "A Text Block's content always begins on the line *after* the opening `\"\"\"`."
          },
          {
            id: "u1-l3-q4",
            type: "blank",
            prompt: "What does `\"banana\".indexOf(\"na\")` return?",
            placeholder: "integer",
            acceptedAnswers: ["2"],
            explanation: "`\"na\"` first begins at index `2` (`b=0, a=1, n=2, a=3...`)."
          }
        ],
        challenges: [
          {
            id: "u1-l3-ch1",
            shortTitle: "Handle Builder",
            title: "Lab 1.3A: Clean Handle & Initials Extractor",
            shortGoal: "Strip a full name, lowercase to snake_case handle, and extract initials.",
            promptHtml: `
              <p>Read a two-word full name line (e.g., <code>"  Ada Lovelace  "</code>) via <code>sc.nextLine()</code> and complete the 3 guided steps to print:</p>
              <ol>
                <li><code>handle=ada_lovelace</code> (stripped, lowercased, space replaced with <code>_</code>)</li>
                <li><code>initials=AL</code> (uppercase first letter + uppercase first letter after the space)</li>
              </ol>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>In Java, adding two <code>char</code> values with <code>char1 + char2</code> adds their ASCII numbers (<code>65 + 76 = 141</code>) unless you start with <code>"" + ...</code>!</li>
                  <li>Calling <code>clean.toLowerCase()</code> without assigning or concatenating throws away the lowercased string.</li>
                </ul>
              </div>
            `,
            defaultStdin: "  Ada Lovelace  \n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String clean = sc.nextLine().strip();
        // STEP 1: Build handle by lowercasing clean and replacing ' ' with '_'
        String handle = "";
        // STEP 2: Find space index sp = clean.indexOf(' ') and extract uppercased initials at 0 and sp + 1
        String initials = "";
        // STEP 3: Print "handle=" + handle and "initials=" + initials on separate lines
        
    }
}`,
            hints: [
              "Find the space with `int sp = clean.indexOf(' ');`.",
              "Initials are `\"\" + Character.toUpperCase(clean.charAt(0)) + Character.toUpperCase(clean.charAt(sp + 1))`."
            ],
            testCases: [
              { name: "Ada Lovelace", stdin: "  Ada Lovelace  \n", expectedOutput: "handle=ada_lovelace\ninitials=AL", matchMode: "trimmed" },
              { name: "alan turing", stdin: "alan turing\n", expectedOutput: "handle=alan_turing\ninitials=AT", matchMode: "trimmed" }
            ]
          },
          {
            id: "u1-l3-ch2",
            shortTitle: "URL Parser",
            title: "Lab 1.3B: Domain & Path Extractor",
            shortGoal: "Use `indexOf` and `substring` to split a URL like `https://docs.oracle.com/en/java`.",
            promptHtml: `
              <p>Read a URL string starting with <code>https://</code> and containing at least one path slash after the host (e.g., <code>https://docs.oracle.com/en/java</code>).</p>
              <p>Extract and print:</p>
              <pre class="code-block">host=docs.oracle.com
path=/en/java</pre>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>url.indexOf('/')</code> from index <code>0</code> hits the slashes inside <code>https://</code> (index <code>6</code>)! Pass starting index <code>8</code>: <code>url.indexOf('/', 8)</code>.</li>
                  <li>Notice <code>path</code> keeps the leading slash (start at <code>slash</code>, not <code>slash + 1</code>).</li>
                </ul>
              </div>
            `,
            defaultStdin: "https://docs.oracle.com/en/java\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String url = sc.nextLine().strip();
        // TODO: find start after "https://" (index 8), then find next '/'
        
    }
}`,
            hints: [
              "Start after `\"https://\"` at index `8`: `int slash = url.indexOf('/', 8);`",
              "`host = url.substring(8, slash);` and `path = url.substring(slash);`"
            ],
            testCases: [
              { name: "Oracle docs URL", stdin: "https://docs.oracle.com/en/java\n", expectedOutput: "host=docs.oracle.com\npath=/en/java", matchMode: "trimmed" },
              { name: "Localhost URL", stdin: "https://example.org/api/v1\n", expectedOutput: "host=example.org\npath=/api/v1", matchMode: "trimmed" }
            ]
          }
        ]
      }
    ],
    capstone: {
      id: "u1-capstone",
      title: "Unit 1 Capstone: Variables, Types, Expressions & Strings",
      summary: "Synthesize stack primitives, overflow prevention, casting, modulo arithmetic, String slicing, and Text Block formatting.",
      objectives: [
        "Trace mixed arithmetic, casting, and String immutability together",
        "Compute exact unit conversions without integer truncation",
        "Build a formatted Split-Bill Receipt Generator in the terminal"
      ],
      questions: [
        {
          id: "u1-cap-q1",
          type: "mcq",
          prompt: "What does this snippet print?",
          code: `String s = "  java21  ";
s.strip();
var a = 9 / 2;
double b = (double) 9 / 2;
System.out.println(s.length() + ":" + a + ":" + b + ":" + (2 + 3 + "A"));`,
          options: ["`6:4:4.5:5A`", "`10:4:4.5:5A`", "`10:4.5:4.5:23A`", "`10:4:4.5:23A`"],
          answerIndex: 1,
          optionExplanations: [
            "`s.strip()` was not assigned back to `s`, so `s` still has length `10`.",
            "Correct! `s` stays length `10`, `a` is `4`, `b` is `4.5`, and `2+3+\"A\"` evaluates to `\"5A\"`.",
            "`var a = 9 / 2` infers `int` (`4`).",
            "`2 + 3` adds first because no String has appeared yet."
          ],
          explanation: "Tests String immutability, `var` integer division, cast precedence, and left-to-right `+`."
        },
        {
          id: "u1-cap-q2",
          type: "blank",
          prompt: "Given `String code = \"INV-0492\";`, write a single expression converting the numeric suffix `\"0492\"` into an `int` (`492`) using `Integer.parseInt` and `substring`:",
          placeholder: "Integer.parseInt(...)",
          acceptedAnswers: ["Integer.parseInt(code.substring(4))", "Integer.parseInt(code.substring(4, 8))"],
          explanation: "`code.substring(4)` extracts `\"0492\"` and `Integer.parseInt` parses it to `492`."
        }
      ],
      challenge: {
        id: "u1-cap-ch",
        shortTitle: "Split Receipt",
        title: "Unit 1 Capstone Lab: Split Receipt & Tip Formatter",
        shortGoal: "Combine Scanner input, casting, modulo/division, and Text Block `.formatted()`.",
        promptHtml: `
          <p>Read three inputs from <code>Scanner</code>:</p>
          <ol>
            <li><code>String server</code> (full line via <code>nextLine()</code>, strip outer spaces)</li>
            <li><code>int subtotalCents</code> (e.g., <code>4550</code> for $45.50)</li>
            <li><code>int tipPercent</code> (e.g., <code>20</code> for 20%)</li>
          </ol>
          <p>Compute <code>subtotal = subtotalCents / 100.0</code>, <code>tip = subtotal * (tipPercent / 100.0)</code>, and <code>total = subtotal + tip</code>. Print via a Text Block:</p>
          <pre class="code-block">Server: Elena
Tip (20%): $9.10
Total: $54.60</pre>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Dividing <code>subtotalCents / 100</code> or <code>tipPercent / 100</code> performs integer division and drops cents (<code>20 / 100 == 0</code>)—always divide by <code>100.0</code>!</li>
              <li>Inside <code>.formatted(...)</code> or <code>printf</code>, a literal percent sign must be written as <code>%%</code>.</li>
            </ul>
          </div>
        `,
        defaultStdin: "  Elena  \n4550\n20\n",
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String server = sc.nextLine().strip();
        int subtotalCents = sc.nextInt();
        int tipPercent = sc.nextInt();

        // TODO: compute double subtotal, tip, total and print formatted 3-line block
        
    }
}`,
        hints: [
          "Remember to divide by `100.0` so you don't get integer division.",
          "In `.formatted(...)`, escape literal `%` as `%%`: `\"Tip (%d%%): $%.2f\"`."
        ],
        testCases: [
          { name: "Elena $45.50 + 20%", stdin: "  Elena  \n4550\n20\n", expectedOutput: "Server: Elena\nTip (20%): $9.10\nTotal: $54.60", matchMode: "trimmed" },
          { name: "Marcus $100.00 + 15%", stdin: "Marcus\n10000\n15\n", expectedOutput: "Server: Marcus\nTip (15%): $15.00\nTotal: $115.00", matchMode: "trimmed" }
        ]
      }
    }
  },

  // =========================================================================
  // UNIT 2: BOOLEAN LOGIC, BRANCHING & PATTERN SWITCH
  // =========================================================================
  {
    id: "u2",
    number: 2,
    title: "Boolean Logic, Branching & Switch",
    flashcards: [
      {
        id: "fc-u2-1",
        front: "How do `&&` and `||` short-circuit evaluation prevent crashes?",
        back: "In `A && B`, `B` is skipped if `A` is `false`. In `A || B`, `B` is skipped if `A` is `true`—allowing safe null/bounds checks like `s != null && s.length() > 0`."
      },
      {
        id: "fc-u2-2",
        front: "Why does `0.1 + 0.2 == 0.3` evaluate to `false`, and how do you compare `double`s safely?",
        back: "IEEE-754 binary floating point cannot represent `0.1` or `0.2` exactly (`0.1 + 0.2 == 0.30000000000000004`). Compare using `Math.abs(a - b) < 1e-9`."
      },
      {
        id: "fc-u2-3",
        front: "How does Java 21's arrow `switch` expression differ from a classic `switch` statement?",
        back: "Arrow labels (`case A -> ...`) never fall through, can return a value directly (using `yield` inside multi-line blocks), and require exhaustiveness."
      }
    ],
    lessons: [
      {
        id: "u2-l1",
        code: "2.1",
        title: "Boolean Algebra, Short-Circuiting & De Morgan's Laws",
        summary: "Evaluate complex boolean expressions with precedence rules, guard expressions with short-circuiting, and invert conditions accurately.",
        objectives: [
          "Apply precedence: `!` before relational (`<`, `==`) before `&&` before `||`",
          "Write crash-proof short-circuit guards for `null` and division",
          "Simplify negated logic using De Morgan's Laws"
        ],
        conceptHtml: `
          <h3>1. Boolean Precedence &amp; Chained Comparisons</h3>
          <p><strong>The Problem:</strong> Beginners coming from algebra write <code>1 &lt; x &lt; 10</code> to check whether <code>x</code> lies between 1 and 10—only to hit a confusing compiler error.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Every comparison operator (<code>&lt;</code>, <code>==</code>, <code>!=</code>) produces a <code>boolean</code> (<code>true</code> or <code>false</code>), never a number! So Java parses <code>1 &lt; x &lt; 10</code> left-to-right as <code>(1 &lt; x) &lt; 10</code>, trying to ask <code>true &lt; 10</code>. Always join two separate comparisons using <code>&amp;&amp;</code> or <code>||</code>. Precedence runs: <strong><code>!</code> &rarr; relational (<code>&lt;, ==</code>) &rarr; <code>&amp;&amp;</code> &rarr; <code>||</code></strong>.</p>
          <pre class="code-block"><code>boolean valid = x &gt; 1 &amp;&amp; x &lt; 10;          // WHY: compare x twice, combine booleans with &amp;&amp;
boolean trap  = true || false &amp;&amp; false;   // WHY true: &amp;&amp; binds tighter than || -> true || (false &amp;&amp; false)</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Assuming <code>||</code> and <code>&amp;&amp;</code> Run Left-to-Right Equally</strong>
            Because <code>&amp;&amp;</code> has higher precedence than <code>||</code> (like <code>*</code> before <code>+</code>), always add parentheses when mixing <code>||</code> and <code>&amp;&amp;</code> so your intent is unmistakable.
          </div>

          <h3>2. Short-Circuit Evaluation (<code>&amp;&amp;</code> and <code>||</code>)</h3>
          <p><strong>The Problem:</strong> Checking <code>s.length() &gt; 0</code> when <code>s</code> might be <code>null</code> (or dividing <code>10 / n</code> when <code>n</code> might be <code>0</code>) crashes the entire program with an exception.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java evaluates boolean gates lazily from left to right and stops the instant the overall truth value is already locked in:</p>
          <pre class="code-block">A &amp;&amp; B  --&gt; if A is false, whole result MUST be false  --&gt; skip B!
A || B  --&gt; if A is true,  whole result MUST be true   --&gt; skip B!</pre>
          <pre class="code-block"><code>if (s != null &amp;&amp; s.length() &gt; 0) { ... }  // WHY: s != null runs FIRST; if null, length() is skipped!
if (n == 0 || 10 / n &gt; 2) { ... }         // WHY: n == 0 runs FIRST; if 0, 10 / n is skipped!</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Putting the Crash-Prone Check First</strong>
            Swapping the operands to <code>s.length() &gt; 0 &amp;&amp; s != null</code> defeats short-circuiting—<code>s.length()</code> runs first on <code>null</code> and throws <code>NullPointerException</code>!
          </div>

          <h3>3. De Morgan's Laws (Inverting Conditions)</h3>
          <p><strong>The Problem:</strong> When negating a compound range check like "NOT (between 32 and 100)", distributing <code>!</code> without flipping <code>&amp;&amp;</code> / <code>||</code> produces logic that is always true or always false.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Picture distributing <code>!</code> across parentheses: it flips <code>&amp;&amp;</code> into <code>||</code> (and vice versa), AND flips every boundary operator strictly to its opposite (<code>&gt;=</code> flips to <code>&lt;</code>, never <code>&lt;=</code>!).</p>
          <pre class="code-block"><code>!(temp &gt;= 32 &amp;&amp; temp &lt;= 100)   ===   temp &lt; 32 || temp &gt; 100</code></pre>
          <table class="concept-table">
            <thead><tr><th>Negated Form</th><th>Equivalent Simplified Form</th><th>Inequality Flip Rule</th></tr></thead>
            <tbody>
              <tr><td><code>!(A &amp;&amp; B)</code></td><td><code>!A || !B</code></td><td><code>!(x &gt;= 0)</code> &rarr; <code>x &lt; 0</code></td></tr>
              <tr><td><code>!(A || B)</code></td><td><code>!A &amp;&amp; !B</code></td><td><code>!(x == 5)</code> &rarr; <code>x != 5</code></td></tr>
            </tbody>
          </table>
        `,
        stepper: {
          title: "Short-Circuit Order & Operator Precedence",
          code: `String s = null;
int n = 0;
boolean a = true || false && false;
boolean b = (s != null) && (s.length() > 3);
boolean c = (n == 0) || (10 / n > 2);`,
          steps: [
            { line: 1, vars: { s: "null" }, output: "", note: "`s` is a null reference." },
            { line: 2, vars: { s: "null", n: "0" }, output: "", note: "`n` is `0`." },
            { line: 3, vars: { s: "null", n: "0", a: "true" }, output: "", note: "`&&` binds tighter than `||`: `true || (false && false)` &rarr; `true || false` &rarr; `true`." },
            { line: 4, vars: { s: "null", n: "0", a: "true", b: "false" }, output: "", note: "`s != null` is `false`, so `s.length()` is skipped—no `NullPointerException`!" },
            { line: 5, vars: { s: "null", n: "0", a: "true", b: "false", c: "true" }, output: "", note: "`n == 0` is `true`, so `10 / n` is skipped—no `ArithmeticException`!" }
          ]
        },
        examples: [
          {
            title: "Precedence Trap: `true || false && false`",
            code: `public class Main {
    public static void main(String[] args) {
        boolean r1 = true || false && false;
        boolean r2 = (true || false) && false;
        System.out.println("r1=" + r1 + ", r2=" + r2);
    }
}`,
            predictPrompt: "Does `r1` evaluate left-to-right or `&&` first?",
            expectedOutput: "r1=true, r2=false",
            explanation: "Step 1: In `r1`, `&&` binds tighter than `||`, so Java groups `false && false` first (`false`). -> Step 2: `true || false` reduces `r1` to `true`. -> Step 3: In `r2`, parentheses force `(true || false)` first (`true`), then `true && false` yields `false`."
          },
          {
            title: "Verifying De Morgan's Law on Range Guards",
            code: `public class Main {
    public static void main(String[] args) {
        int temp = 105;
        boolean unsafe1 = !(temp >= 32 && temp <= 100);
        boolean unsafe2 = temp < 32 || temp > 100;
        System.out.println(unsafe1 + " == " + unsafe2);
    }
}`,
            predictPrompt: "Will `unsafe1` and `unsafe2` always match for any `int temp`?",
            expectedOutput: "true == true",
            explanation: "Step 1: With `temp = 105`, `temp >= 32` is `true` and `temp <= 100` is `false`, so `true && false` is `false`, and `!false` sets `unsafe1 = true`. -> Step 2: `temp < 32` is `false`, `temp > 100` is `true`, so `false || true` sets `unsafe2 = true`. -> Step 3: By De Morgan's Law, both expressions agree for every possible integer!"
          }
        ],
        questions: [
          {
            id: "u2-l1-q1",
            type: "mcq",
            prompt: "What happens if `int x = 0;` and you evaluate `x > 0 && 10 / x == 2`?",
            options: [
              "Throws `ArithmeticException: / by zero`",
              "Evaluates to `false` without dividing by zero",
              "Evaluates to `true`",
              "Compile error"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`x > 0` is `false`, so the right-hand side of `&&` never runs.",
              "Correct! Short-circuiting stops immediately after `x > 0` returns `false`.",
              "`false && anything` is `false`.",
              "Valid Java boolean expression."
            ],
            explanation: "Short-circuit `&&` evaluates the right operand only when the left operand is `true`."
          },
          {
            id: "u2-l1-q2",
            type: "mcq",
            prompt: "Which expression is equivalent to `!(isAdmin || hasToken)`?",
            options: [
              "`!isAdmin || !hasToken`",
              "`!isAdmin && !hasToken`",
              "`isAdmin && !hasToken`",
              "`!(isAdmin && hasToken)`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "You forgot to flip `||` to `&&`.",
              "Correct! De Morgan's Law flips `||` to `&&` and negates each operand.",
              "Both operands must be negated.",
              "Negating `&&` is not equivalent to negating `||`."
            ],
            explanation: "`!(A || B)` simplifies to `!A && !B`."
          },
          {
            id: "u2-l1-q3",
            type: "mcq",
            buildsOn: "Connects Unit 1",
            prompt: "Given `String s = \"Java21\";`, what does `s.length() == 6 && s.charAt(5) == '1'` evaluate to?",
            options: ["`true`", "`false`", "Throws `StringIndexOutOfBoundsException`", "Compile error"],
            answerIndex: 0,
            optionExplanations: [
              "Correct! `s.length()` is `6`, and `s.charAt(5)` is `'1'` (since indices are `0..5`).",
              "Both conditions are true.",
              "Index `5` is valid for length `6`.",
              "Both sides compare `int` and `char` cleanly."
            ],
            explanation: "Combines Unit 1 String indexing (`0..length-1`) with short-circuit `&&`."
          },
          {
            id: "u2-l1-q4",
            type: "blank",
            prompt: "Rewrite `!(score >= 60 && score <= 100)` without using `!` or parentheses:",
            placeholder: "score < 60 ...",
            acceptedAnswers: ["score < 60 || score > 100", "score > 100 || score < 60"],
            explanation: "Flip `>=` to `<`, `<=` to `>`, and `&&` to `||`."
          }
        ],
        challenges: [
          {
            id: "u2-l1-ch1",
            shortTitle: "Leap Year",
            title: "Lab 2.1A: Leap Year Predicate",
            shortGoal: "Compute leap year boolean logic using `%` and short-circuit operators.",
            buildsOn: "Connects Unit 1",
            promptHtml: `
              <p>Read an integer <code>year</code> from <code>Scanner</code> and complete the 3 guided steps to print <code>true</code> if it is a leap year (divisible by 4 and not 100, OR divisible by 400), and <code>false</code> otherwise.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Century years like <code>1900</code> are divisible by 4 AND 100, so they are NOT leap years—only multiples of <code>400</code> (like <code>2000</code>) survive!</li>
                  <li>Remember <code>&amp;&amp;</code> binds tighter than <code>||</code>, though parentheses make the grouping crystal clear.</li>
                </ul>
              </div>
            `,
            defaultStdin: "2024\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int year = sc.nextInt();
        // STEP 1: Check regular 4-year rule: divisible by 4 AND not divisible by 100
        boolean div4Not100 = false;
        // STEP 2: Check 400-year exception: divisible by 400
        boolean div400 = false;
        // STEP 3: Combine with || and print boolean result
        
    }
}`,
            hints: [
              "Divisible by `k` means `year % k == 0`.",
              "`System.out.println((year % 4 == 0 && year % 100 != 0) || (year % 400 == 0));`"
            ],
            testCases: [
              { name: "2024", stdin: "2024\n", expectedOutput: "true", matchMode: "trimmed" },
              { name: "1900", stdin: "1900\n", expectedOutput: "false", matchMode: "trimmed" },
              { name: "2000", stdin: "2000\n", expectedOutput: "true", matchMode: "trimmed" }
            ]
          },
          {
            id: "u2-l1-ch2",
            shortTitle: "Triangle Check",
            title: "Lab 2.1B: Valid Triangle Inequality",
            shortGoal: "Verify positive side lengths and triangle inequality with compound `&&`.",
            promptHtml: `
              <p>Read three integers <code>a</code>, <code>b</code>, <code>c</code>. Print <code>true</code> if all three are strictly positive AND the sum of any two sides is strictly greater than the third side; otherwise print <code>false</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Using <code>&gt;=</code> instead of strict <code>&gt;</code> wrongly accepts degenerate flat triangles like <code>1, 2, 3</code>.</li>
                  <li>Checking only <code>a + b &gt; c</code> misses cases where <code>a</code> or <code>b</code> is the longest side—check all 3 pair sums!</li>
                </ul>
              </div>
            `,
            defaultStdin: "3 4 5\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        // TODO: print boolean validTriangle
        
    }
}`,
            hints: [
              "Require `a > 0 && b > 0 && c > 0` first.",
              "Also require `a + b > c && a + c > b && b + c > a`."
            ],
            testCases: [
              { name: "3-4-5 triangle", stdin: "3 4 5\n", expectedOutput: "true", matchMode: "trimmed" },
              { name: "Degenerate 1-2-3", stdin: "1 2 3\n", expectedOutput: "false", matchMode: "trimmed" },
              { name: "Negative side", stdin: "-3 4 5\n", expectedOutput: "false", matchMode: "trimmed" }
            ]
          }
        ]
      },
      {
        id: "u2-l2",
        code: "2.2",
        title: "`if / else if / else`, Guard Clauses & Equality",
        summary: "Structure ordered decision trees, prevent dangling-`else` and stray-semicolon bugs, and compare Strings and doubles reliably.",
        objectives: [
          "Order `if / else if` thresholds so every branch is reachable",
          "Distinguish reference identity (`==`) from value equality (`.equals()`)",
          "Compare floating-point `double`s within an epsilon tolerance"
        ],
        conceptHtml: `
          <h3>1. Guard Clauses &amp; Mutually Exclusive <code>else if</code> Chains</h3>
          <p><strong>The Problem:</strong> Deeply nested <code>if { if { if ... } }</code> blocks bury the real logic inside 4 levels of indentation, and misordered <code>else if</code> branches make higher tiers unreachable.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> An <code>if / else if / else</code> chain acts like a waterfall filter—the <strong>very first</strong> condition that evaluates to <code>true</code> wins and skips every branch below it. Therefore: handle invalid edge cases at the top as early-exit <strong>guard clauses</strong>, then order overlapping thresholds from tightest to broadest.</p>
          <pre class="code-block"><code>if (score &lt; 0 || score &gt; 100) return "INVALID"; // WHY: reject bad input first (guard clause)
if (score &gt;= 90) return "A";                      // WHY: check tightest threshold (>= 90) BEFORE >= 60!
if (score &gt;= 60) return "D";</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Trailing Semicolon or <code>=</code> in <code>if</code></strong>
            <code>if (x &gt; 0); { run(); }</code> ends the <code>if</code> at the semicolon and runs <code>run()</code> ALWAYS. Similarly, <code>if (flag = true)</code> assigns <code>true</code> instead of comparing with <code>==</code>!
          </div>

          <h3>2. Value Equality (<code>.equals()</code>) vs. Reference Identity (<code>==</code>)</h3>
          <p><strong>The Problem:</strong> Two Strings with identical text like <code>"java"</code> and <code>new String("java")</code> often return <code>false</code> under <code>==</code>, breaking login checks and menu commands.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Recall from Unit 1.3 that object variables hold memory addresses (arrows), not characters directly:</p>
          <pre class="code-block">a ---&gt; 0x10 ("java" in String Pool)
c ---&gt; 0x8F ("java" separate heap object)   == checks 0x10 == 0x8F (false!)
                                            a.equals(c) checks characters 'j','a','v','a' (true!)</pre>
          <pre class="code-block"><code>if ("ADMIN".equalsIgnoreCase(role)) { ... } // WHY: literal on left prevents NullPointerException if role is null!</code></pre>

          <h3>3. Floating-Point Epsilon &amp; Wrapper Caching Traps</h3>
          <p><strong>The Problem:</strong> Both <code>0.1 + 0.2 == 0.3</code> and <code>Integer.valueOf(128) == Integer.valueOf(128)</code> evaluate to <code>false</code> in Java!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Binary IEEE-754 floats cannot represent base-10 <code>0.1</code> cleanly, leaving a <code>5.5e-17</code> rounding speck. Meanwhile, boxed <code>Integer</code> wrappers only reuse cached objects for <code>-128..127</code>; values like <code>128</code> allocate distinct heap boxes.</p>
          <pre class="code-block"><code>boolean doubleMatch = Math.abs(total - 0.3) &lt; 1e-9; // WHY: measure closeness instead of exact bits
Integer c = 128, d = 128;
boolean intMatch = Objects.equals(c, d);            // WHY: safe even if c or d is null!</code></pre>
          <div class="callout warn">
            <strong>Wrapper <code>Integer</code> Caching Trap &amp; Null Unboxing</strong>
            <code>Integer a = 127, b = 127; a == b</code> is <code>true</code>, whereas <code>Integer c = 128, d = 128; c == d</code> is <strong><code>false</code></strong>! Always compare wrappers with <code>.equals()</code> or <code>Objects.equals()</code>, and check <code>!= null</code> before unboxing (<code>count &gt; 0</code> throws <code>NullPointerException</code> if <code>count</code> is <code>null</code>).
          </div>
        `,
        examples: [
          {
            title: "String Pool `==` Trap vs `.equals()`",
            code: `public class Main {
    public static void main(String[] args) {
        String a = "java";
        String b = "ja" + "va";           // compile-time constant -> pooled
        String c = new String("java");    // explicit new heap object
        System.out.println("a==b: " + (a == b));
        System.out.println("a==c: " + (a == c));
        System.out.println("a.equals(c): " + a.equals(c));
    }
}`,
            predictPrompt: "Why is `a == b` true while `a == c` is false?",
            expectedOutput: "a==b: true\na==c: false\na.equals(c): true",
            explanation: "Step 1: Compiler folds `\"ja\" + \"va\"` at compile time so `a` and `b` point to the exact same pooled object (`a == b` is `true`). -> Step 2: `new String(\"java\")` forces a fresh heap allocation, so `c` holds a different memory address (`a == c` is `false`). -> Step 3: `a.equals(c)` compares characters one by one and returns `true`."
          },
          {
            title: "Epsilon Comparison for Computed `double`s",
            code: `public class Main {
    public static void main(String[] args) {
        double total = 0.1 + 0.2;
        System.out.println("Exact == : " + (total == 0.3));
        System.out.println("Epsilon  : " + (Math.abs(total - 0.3) < 1e-9));
    }
}`,
            predictPrompt: "What does `0.1 + 0.2 == 0.3` evaluate to?",
            expectedOutput: "Exact == : false\nEpsilon  : true",
            explanation: "Step 1: In IEEE-754 binary, `0.1 + 0.2` computes `0.30000000000000004`. -> Step 2: Exact `total == 0.3` fails (`false`) because the bits differ in the 17th decimal place. -> Step 3: `Math.abs(total - 0.3)` is `~5.55e-17`, well below `1e-9`, so epsilon comparison returns `true`."
          }
        ],
        questions: [
          {
            id: "u2-l2-q1",
            type: "mcq",
            prompt: "What is wrong with `if (score >= 60) grade = 'D'; else if (score >= 90) grade = 'A';`?",
            options: [
              "Syntax error",
              "A score of `95` matches `>= 60` first and receives `'D'` instead of `'A'`",
              "Scores below 60 throw an exception",
              "Only `switch` can assign `char` grades"
            ],
            answerIndex: 1,
            optionExplanations: [
              "It compiles cleanly.",
              "Correct! Because `else if` takes the FIRST matching branch, `score >= 90` becomes unreachable for any score >= 60.",
              "No exception is thrown; `grade` simply isn't assigned in that snippet.",
              "`if/else` works for any condition."
            ],
            explanation: "Order overlapping range checks from tightest (`>= 90`) to broadest (`>= 60`)."
          },
          {
            id: "u2-l2-q2",
            type: "mcq",
            prompt: "If `boolean active = false;`, what does `if (active = true) { System.out.print(\"ON\"); }` print?",
            options: ["Nothing", "`ON`", "Compile error", "`true`"],
            answerIndex: 1,
            optionExplanations: [
              "Notice the single `=`, not `==`!",
              "Correct! `active = true` is an assignment expression that sets `active` to `true` and evaluates to `true`.",
              "Java allows assignment expressions inside `if (...)` only when the assigned variable is `boolean`.",
              "It prints `\"ON\"`."
            ],
            explanation: "Single `=` assigns `true` to `active` and yields `true`; prefer `if (active)` for booleans."
          },
          {
            id: "u2-l2-q3",
            type: "mcq",
            buildsOn: "Connects Unit 1",
            prompt: "Given `String a = \"Hi\"; String b = \"HI\".toLowerCase();`, what is `(a == b)` vs `a.equalsIgnoreCase(b)`?",
            options: [
              "`true` and `true`",
              "`false` and `true`",
              "`true` and `false`",
              "`false` and `false`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`.toLowerCase()` creates a new String at runtime, not from the compile-time pool, and `'i' != 'I'` anyway (`\"Hi\"` vs `\"hi\"`).",
              "Correct! `a` and `b` are different objects (`==` is `false`), and `equalsIgnoreCase` ignores case (`true`).",
              "Both `==` and case differ.",
              "`equalsIgnoreCase` matches `\"Hi\"` and `\"hi\"`."
            ],
            explanation: "Runtime String methods return distinct objects, and `equalsIgnoreCase` compares characters case-insensitively."
          },
          {
            id: "u2-l2-q4",
            type: "blank",
            prompt: "Write a null-safe condition checking whether `String mode` equals `\"FAST\"` (exact case):",
            placeholder: "\"FAST\".___(mode)",
            acceptedAnswers: ["\"FAST\".equals(mode)"],
            explanation: "Calling `.equals` on the non-null literal `\"FAST\"` safely returns `false` if `mode` is `null`."
          },
          {
            id: "u2-l2-q5",
            type: "mcq",
            prompt: "What does this print in Java 21?",
            code: `Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println((a == b) + ":" + (c == d) + ":" + c.equals(d));`,
            options: [
              "`true:true:true`",
              "`true:false:true`",
              "`false:false:true`",
              "`true:false:false`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`128` is outside Java's `-128..127` Integer cache, so `c` and `d` are distinct heap objects.",
              "Correct! `127` hits the cache (`a == b` is `true`), `128` allocates two separate `Integer` objects (`c == d` is `false`), and `c.equals(d)` compares values (`true`).",
              "`-128..127` are cached by `Integer.valueOf`.",
              "`c.equals(d)` compares the underlying `int` values (`128 == 128`)."
            ],
            explanation: "Always compare boxed wrappers (`Integer`, `Long`) with `.equals()` or `Objects.equals()`, never `==`."
          }
        ],
        challenges: [
          {
            id: "u2-l2-ch1",
            shortTitle: "Grade Evaluator",
            title: "Lab 2.2A: Guarded Letter Grade Evaluator",
            shortGoal: "Validate 0..100 bounds first, then map score to A/B/C/D/F.",
            promptHtml: `
              <p>Read an integer <code>score</code> and complete the 3 guided steps: print <code>INVALID</code> if <code>score &lt; 0 || score &gt; 100</code>, otherwise print <code>A</code> (90+), <code>B</code> (80–89), <code>C</code> (70–79), <code>D</code> (60–69), or <code>F</code> (&lt; 60).</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Checking <code>score &gt;= 60</code> before <code>score &gt;= 90</code> makes <code>A</code>, <code>B</code>, and <code>C</code> unreachable!</li>
                  <li>Using independent <code>if</code> statements instead of <code>else if</code> causes a score of <code>95</code> to print <code>A</code>, <code>B</code>, <code>C</code>, and <code>D</code>.</li>
                </ul>
              </div>
            `,
            defaultStdin: "88\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int score = sc.nextInt();
        // STEP 1: Guard out-of-range scores (< 0 or > 100) by printing "INVALID"
        
        // STEP 2: Chain else if branches from highest (>= 90) down to >= 60
        
        // STEP 3: Handle scores below 60 in a final else branch ("F")
        
    }
}`,
            hints: [
              "Start with `if (score < 0 || score > 100) System.out.println(\"INVALID\");`.",
              "Chain `else if (score >= 90)`, `>= 80`, `>= 70`, `>= 60`, `else`."
            ],
            testCases: [
              { name: "Invalid 105", stdin: "105\n", expectedOutput: "INVALID", matchMode: "trimmed" },
              { name: "Boundary 90", stdin: "90\n", expectedOutput: "A", matchMode: "trimmed" },
              { name: "Score 73", stdin: "73\n", expectedOutput: "C", matchMode: "trimmed" },
              { name: "Score 42", stdin: "42\n", expectedOutput: "F", matchMode: "trimmed" }
            ]
          },
          {
            id: "u2-l2-ch2",
            shortTitle: "Command Auth",
            title: "Lab 2.2B: Role & Command Validator",
            shortGoal: "Compare String inputs with `.equalsIgnoreCase()` and check access rules.",
            buildsOn: "Connects Unit 1",
            promptHtml: `
              <p>Read two tokens via <code>sc.next()</code>: <code>role</code> and <code>action</code>.</p>
              <ul>
                <li>If <code>action</code> equals <code>"DELETE"</code> (any case): print <code>ALLOWED</code> only if <code>role</code> is <code>"ADMIN"</code> (any case); otherwise print <code>DENIED</code>.</li>
                <li>If <code>action</code> equals <code>"READ"</code> (any case): print <code>ALLOWED</code> for any role.</li>
                <li>Otherwise print <code>UNKNOWN</code>.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Using <code>action == "DELETE"</code> compares object addresses and fails on <code>Scanner</code> input—use <code>.equalsIgnoreCase()</code>!</li>
                  <li>Input may arrive in lowercase (<code>"delete"</code>, <code>"admin"</code>), so case-sensitive <code>.equals()</code> will fail tests.</li>
                </ul>
              </div>
            `,
            defaultStdin: "admin delete\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String role = sc.next();
        String action = sc.next();
        // TODO: use equalsIgnoreCase to print ALLOWED, DENIED, or UNKNOWN
        
    }
}`,
            hints: [
              "Put string literals first: `if (\"DELETE\".equalsIgnoreCase(action))`.",
              "Inside `DELETE`, check `\"ADMIN\".equalsIgnoreCase(role)`."
            ],
            testCases: [
              { name: "Admin delete", stdin: "admin delete\n", expectedOutput: "ALLOWED", matchMode: "trimmed" },
              { name: "Guest delete", stdin: "guest DELETE\n", expectedOutput: "DENIED", matchMode: "trimmed" },
              { name: "Guest read", stdin: "guest read\n", expectedOutput: "ALLOWED", matchMode: "trimmed" },
              { name: "Unknown action", stdin: "admin ping\n", expectedOutput: "UNKNOWN", matchMode: "trimmed" }
            ]
          }
        ]
      },
      {
        id: "u2-l3",
        code: "2.3",
        title: "Java 21 `switch` Expressions, `yield` & `enum`s",
        summary: "Replace fall-through `switch` statements with exhaustive Java 21 arrow `switch` expressions, `yield` blocks, and type-safe `enum` constants.",
        objectives: [
          "Write arrow `switch` expressions that return values cleanly",
          "Use `yield` inside multi-statement `case` blocks",
          "Define `enum` types and get compile-time exhaustiveness in `switch`"
        ],
        conceptHtml: `
          <h3>1. Why Modern Java Prefers Arrow <code>switch</code> Expressions</h3>
          <p><strong>The Problem:</strong> Classic colon <code>switch</code> statements silently "fall through" into the next case if you forget <code>break;</code>—one of Java's oldest sources of subtle bugs—and require declaring an unassigned temporary variable outside the <code>switch</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java 21's arrow syntax (<code>case A, B -&gt; expr;</code>) behaves like a clean lookup table: <strong>no fall-through</strong>, comma-separated labels on one arm, and the whole <code>switch</code> directly returns a value.</p>
          <pre class="code-block"><code>int days = switch (month) {
    case "APR", "JUN", "SEP", "NOV" -&gt; 30;  // WHY: groups matching labels; automatically exits after 30
    case "FEB" -&gt; 28;
    default -&gt; 31;                        // WHY: switch expressions must cover every possible String
};                                        // WHY ';': whole switch is the RHS of an assignment</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Forgetting the Semicolon After <code>};</code></strong>
            When a <code>switch</code> assigns to a variable (<code>int x = switch (...) { ... };</code>), the closing brace ends an expression, so Java requires a trailing <code>;</code>!
          </div>

          <h3>2. <code>yield</code> Inside Multi-Statement Case Blocks</h3>
          <p><strong>The Problem:</strong> What if one arrow branch needs to log a message or declare a helper variable before returning a value? You can't use <code>return</code> because <code>return</code> exits the whole method!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Open a brace block <code>{ ... }</code> after <code>-&gt;</code> and end it with <code>yield value;</code> to hand that value back to the <code>switch</code> expression.</p>
          <pre class="code-block"><code>case YELLOW -&gt; {
    System.out.println("Slow down");
    yield 5;                              // WHY yield: hands 5 back as the value of this switch
}</code></pre>

          <h3>3. Enumerations (<code>enum</code>) &amp; Compile-Time Exhaustiveness</h3>
          <p><strong>The Problem:</strong> Passing magic strings like <code>"SHIPED"</code> (typo!) compiles fine and fails silently in <code>default</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> An <code>enum</code> locks a type down to a fixed closed set of constants (e.g., <code>RED, YELLOW, GREEN</code>). Switching on an <code>enum</code> checks completeness at compile time: if all constants have a <code>case</code>, no <code>default</code> is needed—and if someone later adds a 4th enum constant, <code>javac</code> catches every incomplete <code>switch</code> automatically!</p>
        `,
        examples: [
          {
            title: "`switch` Expression over an `enum` (No `default` Needed)",
            code: `enum Light { RED, YELLOW, GREEN }

public class Main {
    public static void main(String[] args) {
        Light signal = Light.YELLOW;
        int waitSec = switch (signal) {
            case RED -> 30;
            case YELLOW -> {
                System.out.println("Prepare to stop");
                yield 5;
            }
            case GREEN -> 0;
        };
        System.out.println("Wait: " + waitSec + "s");
    }
}`,
            predictPrompt: "Why does this `switch` compile without a `default` branch?",
            expectedOutput: "Prepare to stop\nWait: 5s",
            explanation: "Step 1: `signal` is set to `Light.YELLOW`. -> Step 2: `switch` jumps straight to `case YELLOW -> { ... }`, prints `Prepare to stop`, and `yield 5` produces `5` for `waitSec` without falling into `GREEN`. -> Step 3: Because `Light` only has 3 enum constants and all 3 are handled, the compiler proves exhaustiveness without `default`."
          },
          {
            title: "Multi-Label String `switch` Expression",
            code: `public class Main {
    public static void main(String[] args) {
        String month = "FEB";
        int days = switch (month) {
            case "APR", "JUN", "SEP", "NOV" -> 30;
            case "FEB" -> 28;
            default -> 31;
        };
        System.out.println(month + " has " + days + " days");
    }
}`,
            predictPrompt: "What happens if `month` is `\"JAN\"`?",
            expectedOutput: "FEB has 28 days",
            explanation: "Step 1: `month` equals `\"FEB\"`. -> Step 2: First multi-label case misses; `case \"FEB\"` matches and evaluates to `28`. -> Step 3: If `month` were `\"JAN\"`, neither explicit case matches, so `default` evaluates to `31`."
          }
        ],
        questions: [
          {
            id: "u2-l3-q1",
            type: "mcq",
            prompt: "Which types are valid targets for a basic constant `switch` expression in Java 21 (besides pattern matching)?",
            options: [
              "`double` and `boolean`",
              "`int`, `char`, `String`, and `enum`",
              "`long` and `double`",
              "`String` only"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Constant `switch` does NOT support `double` or `boolean` (though Java 21 pattern matching supports `Boolean` wrapper objects).",
              "Correct! `byte`, `short`, `char`, `int` (plus wrappers), `String`, and `enum` are supported.",
              "`long` and `double` are rejected by constant `switch`.",
              "Enums and integer primitives/chars are also supported."
            ],
            explanation: "Constant `switch` accepts `byte/short/char/int`, `String`, and `enum` types."
          },
          {
            id: "u2-l3-q2",
            type: "mcq",
            prompt: "Inside `int x = switch (n) { case 1 -> { int t = 5; ____ t * 2; } default -> 0; };`, what keyword belongs in the blank?",
            options: ["`return`", "`break`", "`yield`", "`continue`"],
            answerIndex: 2,
            optionExplanations: [
              "`return` exits the enclosing method, not the `switch` expression.",
              "`break value;` is illegal syntax in Java.",
              "Correct! `yield` produces the value of the `switch` block branch.",
              "`continue` is only for loops."
            ],
            explanation: "Block arms inside a `switch` expression must finish with `yield <expr>;`."
          },
          {
            id: "u2-l3-q3",
            type: "mcq",
            prompt: "When switching on an `enum Mode { FAST, ECO, TURBO }`, you cover `FAST` and `ECO` without `default`. What happens?",
            options: [
              "Compiles and returns `null` for `TURBO`",
              "Compile error: the `switch` expression does not cover all possible input values",
              "Throws `NullPointerException` at runtime",
              "Falls through to `FAST`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "A `switch` expression must be exhaustive at compile time.",
              "Correct! Missing `TURBO` (with no `default`) fails compilation immediately.",
              "Caught at compile time.",
              "Arrow `switch` never falls through."
            ],
            explanation: "Exhaustiveness checking catches missing `enum` cases at compile time."
          },
          {
            id: "u2-l3-q4",
            type: "blank",
            prompt: "What happens if `String s = null;` is passed into `switch (s) { case \"A\" -> 1; default -> 0; }` WITHOUT `case null`?",
            placeholder: "Exception name",
            acceptedAnswers: ["NullPointerException", "throws NullPointerException"],
            explanation: "Unless `case null` is explicitly included (a Java 21 feature!), switching on a `null` reference throws `NullPointerException`."
          }
        ],
        challenges: [
          {
            id: "u2-l3-ch1",
            shortTitle: "HTTP Classifier",
            title: "Lab 2.3A: HTTP Status Classifier (`switch` Expression)",
            shortGoal: "Map HTTP codes using multi-label arrow cases.",
            promptHtml: `
              <p>Read integer <code>status</code> and complete the 3 guided steps inside the <code>switch</code> expression to assign <code>String label</code>:</p>
              <ul>
                <li><code>200, 201, 204</code> &rarr; <code>"Success"</code></li>
                <li><code>301, 302</code> &rarr; <code>"Redirect"</code></li>
                <li><code>400, 401, 403, 404</code> &rarr; <code>"Client Error"</code></li>
                <li><code>500, 502, 503</code> &rarr; <code>"Server Error"</code></li>
                <li><code>default</code> &rarr; <code>"Other: " + status</code></li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Mixing colon syntax (<code>case 200:</code>) with arrow syntax (<code>case 301 -&gt;</code>) in the same <code>switch</code> fails to compile.</li>
                  <li>Verify exact capitalization (e.g. <code>"Client Error"</code>) and space in <code>"Other: " + status</code>.</li>
                </ul>
              </div>
            `,
            defaultStdin: "404\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int status = sc.nextInt();
        String label = switch (status) {
            // STEP 1: Add comma-separated arrow cases for 2xx ("Success") and 3xx ("Redirect")
            
            // STEP 2: Add comma-separated arrow cases for 4xx ("Client Error") and 5xx ("Server Error")
            
            // STEP 3: Keep default fallback below
            default -> "Other: " + status;
        };
        System.out.println(label);
    }
}`,
            hints: [
              "Example arm: `case 200, 201, 204 -> \"Success\";`",
              "Keep `default -> \"Other: \" + status;` at the bottom."
            ],
            testCases: [
              { name: "201", stdin: "201\n", expectedOutput: "Success", matchMode: "trimmed" },
              { name: "403", stdin: "403\n", expectedOutput: "Client Error", matchMode: "trimmed" },
              { name: "418", stdin: "418\n", expectedOutput: "Other: 418", matchMode: "trimmed" }
            ]
          },
          {
            id: "u2-l3-ch2",
            shortTitle: "Enum Calculator",
            title: "Lab 2.3B: Arithmetic `switch` with `yield`",
            shortGoal: "Parse an operator token and compute the result using an arrow `switch` expression.",
            buildsOn: "Connects Unit 1",
            promptHtml: `
              <p>Read two integers <code>a</code> and <code>b</code>, then an operator token <code>op</code> (<code>"+"</code>, <code>"-"</code>, <code>"*"</code>, <code>"/"</code>, or <code>"%"</code>).</p>
              <p>If <code>op</code> is <code>"/"</code> or <code>"%"</code> and <code>b == 0</code>, print <code>DIV_ZERO</code>. Otherwise compute the exact integer result using a <code>switch</code> expression and print it.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>If you put the <code>switch</code> BEFORE checking <code>b == 0</code>, <code>a / 0</code> or <code>a % 0</code> throws <code>ArithmeticException</code>!</li>
                  <li>Remember to compare <code>op</code> using <code>"/".equals(op)</code> (or inside <code>switch (op)</code>), never <code>op == "/"</code>.</li>
                </ul>
              </div>
            `,
            defaultStdin: "17 5 %\n",
            starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        String op = sc.next();
        // TODO: handle divide/mod by zero guard + switch expression
        
    }
}`,
            hints: [
              "Check `if ((\"/\".equals(op) || \"%\".equals(op)) && b == 0)` first.",
              "Use `int res = switch (op) { case \"+\" -> a + b; ... default -> 0; };`"
            ],
            testCases: [
              { name: "17 % 5", stdin: "17 5 %\n", expectedOutput: "2", matchMode: "trimmed" },
              { name: "Divide by zero", stdin: "10 0 /\n", expectedOutput: "DIV_ZERO", matchMode: "trimmed" },
              { name: "Multiply", stdin: "6 7 *\n", expectedOutput: "42", matchMode: "trimmed" }
            ]
          }
        ]
      }
    ],
    capstone: {
      id: "u2-capstone",
      title: "Unit 2 Capstone: Logic, Branching & Switch",
      summary: "Combine boolean short-circuiting, De Morgan's Laws, String equality, and Java 21 `switch` expressions with Unit 1 arithmetic & formatting.",
      objectives: [
        "Trace multi-layer boolean + String + switch code",
        "Invert compound range guards accurately",
        "Build a Shipping & Discount Engine using Java 21 switch expressions"
      ],
      questions: [
        {
          id: "u2-cap-q1",
          type: "mcq",
          buildsOn: "Connects Unit 1",
          prompt: "What does this snippet output?",
          code: `String tier = new String("PRO");
int credits = 0;
boolean bonus = "pro".equalsIgnoreCase(tier) && (credits == 0 || 10 / credits > 1);
String badge = switch (tier) {
    case "FREE" -> "Standard";
    case "PRO", "VIP" -> bonus ? "Pro+" : "Pro";
    default -> "Guest";
};
System.out.println(badge);`,
          options: ["`Standard`", "`Pro`", "`Pro+`", "Throws `ArithmeticException`"],
          answerIndex: 2,
          optionExplanations: [
            "`tier` is `\"PRO\"`.",
            "`credits == 0` short-circuits `||` to `true`, so `bonus` is `true`.",
            "Correct! `.equalsIgnoreCase` succeeds, short-circuit `||` prevents `/ 0`, and `switch` resolves to `\"Pro+\"`.",
            "`credits == 0` is `true`, skipping `10 / credits`."
          ],
          explanation: "Integrates String equality, short-circuit `||`, and ternary logic inside a `switch` expression."
        },
        {
          id: "u2-cap-q2",
          type: "mcq",
          prompt: "Which `if` condition is logically identical to `!(age >= 18 && (hasId || hasPermit))`?",
          options: [
            "`age < 18 && !hasId && !hasPermit`",
            "`age < 18 || (!hasId && !hasPermit)`",
            "`age <= 18 || (!hasId || !hasPermit)`",
            "`age < 18 || !hasId || !hasPermit`"
          ],
          answerIndex: 1,
          optionExplanations: [
            "Outer `&&` flips to `||`.",
            "Correct! Outer `!(A && B)` becomes `!A || !B`, and inner `!(hasId || hasPermit)` becomes `!hasId && !hasPermit`.",
            "`>= 18` negates strictly to `< 18`.",
            "Inner `||` must flip to `&&`."
          ],
          explanation: "Apply De Morgan's Law twice: once on the outer `&&`, once on the inner `||`."
        }
      ],
      challenge: {
        id: "u2-cap-ch",
        shortTitle: "Shipping Engine",
        title: "Unit 2 Capstone Lab: Smart Shipping & Tier Engine",
        shortGoal: "Combine Scanner parsing, guard clauses, String normalization, and a Java 21 `switch` expression.",
        promptHtml: `
          <p>Read <code>String membership</code> (<code>sc.next()</code>), <code>double orderAmount</code> (<code>sc.nextDouble()</code>), and <code>boolean express</code> (<code>sc.nextBoolean()</code>).</p>
          <ul>
            <li>If <code>orderAmount &lt;= 0</code>, print <code>INVALID ORDER</code> and exit.</li>
            <li>Compute base shipping via a <code>switch</code> expression on <code>membership.toUpperCase()</code>:
              <ul>
                <li><code>"GOLD"</code> &rarr; <code>0.0</code></li>
                <li><code>"SILVER"</code> &rarr; <code>orderAmount >= 50.0 ? 0.0 : 5.0</code></li>
                <li><code>default</code> &rarr; <code>orderAmount >= 75.0 ? 0.0 : 10.0</code></li>
              </ul>
            </li>
            <li>If <code>express</code> is <code>true</code>, add <code>12.0</code> to shipping.</li>
            <li>Print <code>Shipping: $X.XX | Total: $Y.YY</code>.</li>
          </ul>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Normalize <code>membership.toUpperCase()</code> before switching, otherwise <code>"gold"</code> or <code>"Silver"</code> hits <code>default</code>!</li>
              <li>Use <code>return;</code> after printing <code>INVALID ORDER</code> so it doesn't also print a shipping line.</li>
            </ul>
          </div>
        `,
        defaultStdin: "gold\n40.00\ntrue\n",
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String membership = sc.next();
        double orderAmount = sc.nextDouble();
        boolean express = sc.nextBoolean();

        // TODO: guard clause + switch expression + printf output
        
    }
}`,
        hints: [
          "Guard first: `if (orderAmount <= 0) { System.out.println(\"INVALID ORDER\"); return; }`",
          "Use `System.out.printf(\"Shipping: $%.2f | Total: $%.2f%n\", shipping, orderAmount + shipping);`"
        ],
        testCases: [
          { name: "GOLD express", stdin: "gold\n40.00\ntrue\n", expectedOutput: "Shipping: $12.00 | Total: $52.00", matchMode: "trimmed" },
          { name: "SILVER free standard", stdin: "Silver\n55.00\nfalse\n", expectedOutput: "Shipping: $0.00 | Total: $55.00", matchMode: "trimmed" },
          { name: "GUEST under 75", stdin: "basic\n30.00\nfalse\n", expectedOutput: "Shipping: $10.00 | Total: $40.00", matchMode: "trimmed" },
          { name: "Invalid 0", stdin: "GOLD\n0\nfalse\n", expectedOutput: "INVALID ORDER", matchMode: "trimmed" }
        ]
      }
    }
  }
);
