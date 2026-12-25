window.JAVA21_UNITS = window.JAVA21_UNITS || [];

window.JAVA21_UNITS.push(
  // =========================================================================
  // UNIT 14: PRODUCTION CORE — BIGDECIMAL, DATE/TIME, FILE I/O & TESTING
  // =========================================================================
  {
    id: "u14",
    number: 14,
    title: "Production Core: Money, Time, I/O & Testing",
    flashcards: [
      {
        id: "fc-u14-1",
        front: "Why should you NEVER construct `new BigDecimal(0.1)` or compare `BigDecimal` values with `.equals()`?",
        back: "`new BigDecimal(0.1)` inherits the exact binary float error (`0.10000000000000000555...`); use `new BigDecimal(\"0.1\")` or `BigDecimal.valueOf(0.1)`. And `.equals()` checks scale (`2.0` != `2.00`), so compare numerically with `.compareTo(...) == 0`."
      },
      {
        id: "fc-u14-2",
        front: "When should you use `Files.lines(path)` vs `Files.readAllLines(path)`, and why does `Files.lines` require `try-with-resources`?",
        back: "`readAllLines` loads the entire file into memory as a `List<String>`. `Files.lines` streams lazily for huge files and holds an open OS file handle, so it MUST be closed with `try (var lines = Files.lines(path))`."
      },
      {
        id: "fc-u14-3",
        front: "In a multi-line Java stack trace, where do you look first to find the bug in YOUR code?",
        back: "Start at the root `Caused by:` (if chained), read the exception message at the top of that trace, and scan downward for the **first frame belonging to your own package/class** (ignoring JDK/framework internals above it)."
      }
    ],
    lessons: [
      {
        id: "u14-l1",
        code: "14.1",
        title: "`BigDecimal`, `java.time` & Immutable Precision",
        summary: "Compute exact financial arithmetic with `BigDecimal` and `RoundingMode`, and manipulate dates, timestamps, and durations cleanly with `java.time`.",
        objectives: [
          "Avoid binary floating-point errors (`new BigDecimal(\"0.1\")` vs `0.1`)",
          "Apply `RoundingMode.HALF_UP` and compare `BigDecimal`s via `compareTo`",
          "Use immutable `LocalDate`, `Instant`, `ZonedDateTime`, `Period`, and `Duration`"
        ],
        conceptHtml: `
          <h3>1. Exact Financial Math with <code>BigDecimal</code></h3>
          <p><strong>The Problem / Why It Exists:</strong> Because IEEE-754 <code>double</code> stores fractions in base-2 powers of two, <code>0.1 + 0.2</code> actually equals <code>0.30000000000000004</code>. Over millions of invoices or interest calculations, floating-point drift silently loses or invents cents!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>BigDecimal</code> stores an exact arbitrary-precision integer (<em>unscaled value</em>) paired with a base-10 decimal point shift (<em>scale</em>). Always hand it exact base-10 digits via a <code>String</code>—and remember that arithmetic returns a brand-new immutable object:</p>
<pre><code>new BigDecimal(0.1)    -&gt; captures binary float noise: 0.100000000000000005551115123...
new BigDecimal("0.10") -&gt; unscaled=10, scale=2  (EXACT 10/100!)
"2.0" vs "2.00"        -&gt; scale 1 vs scale 2  =&gt; .equals() is FALSE, .compareTo() == 0 is TRUE!</code></pre>
<pre><code class="language-java">BigDecimal price = new BigDecimal("19.99");        // WHY: String constructor keeps exact cents
BigDecimal split = price.divide(new BigDecimal("3"), 2, RoundingMode.HALF_UP); // WHY: rounding prevents ArithmeticException
boolean same = new BigDecimal("2.0").compareTo(new BigDecimal("2.00")) == 0;   // WHY: numeric equality ignores scale</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>new BigDecimal(0.1)</code>, calling <code>.divide(three)</code> without a scale/<code>RoundingMode</code> (throws <code>ArithmeticException</code> on repeating decimals), or comparing amounts with <code>a.equals(b)</code>. <em>Right:</em> Construct from <code>String</code>, pass <code>(scale, RoundingMode.HALF_UP)</code> to <code>divide</code>/<code>setScale</code>, and compare via <code>a.compareTo(b) == 0</code>.</p>

          <h3>2. Modern <code>java.time</code> (Immutable &amp; Thread-Safe)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Legacy <code>java.util.Date</code> and <code>Calendar</code> were mutable (changing a shared date mutated it for callers!), numbered months starting at 0 (<code>0 = January</code>!), and weren't thread-safe for formatting.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java's modern <code>java.time</code> models time cleanly into distinct, immutable value types depending on whether you mean a human calendar date, an exact UTC machine timestamp, or a timezone-aware wall clock:</p>
          <div class="table-wrap">
            <table class="concept-table">
              <thead><tr><th>Type</th><th>Represents</th><th>Common Operations</th></tr></thead>
              <tbody>
                <tr><td><code>LocalDate</code></td><td>Calendar date (no timezone)</td><td><code>LocalDate.parse("2026-12-24")</code>, <code>.plusDays(7)</code>, <code>Period.between</code></td></tr>
                <tr><td><code>LocalDateTime</code></td><td>Date + wall-clock time (no zone)</td><td><code>.atZone(ZoneId.of("America/New_York"))</code></td></tr>
                <tr><td><code>Instant</code></td><td>UTC machine timestamp</td><td><code>Instant.now()</code>, <code>Duration.between(t1, t2)</code></td></tr>
                <tr><td><code>ZonedDateTime</code></td><td>Timezone-aware date/time</td><td>DST-safe scheduling across regions</td></tr>
                <tr><td><code>DateTimeFormatter</code></td><td>Thread-safe format/parse</td><td><code>DateTimeFormatter.ofPattern("MM/dd/yyyy")</code></td></tr>
              </tbody>
            </table>
          </div>
<pre><code class="language-java">LocalDate start = LocalDate.of(2026, 3, 1);        // WHY: human months 1..12 (3 = March!)
LocalDate due = start.plusDays(10);                // WHY: immutable; MUST assign return value!
long mins = Duration.between(t1, t2).toMinutes();  // WHY: Duration for Instants; Period for LocalDates</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>d.plusDays(10);</code> without assigning the result (silently leaves <code>d</code> unchanged!), or passing <code>LocalDate</code>s into <code>Duration.between</code> (crashes with <code>UnsupportedTemporalTypeException</code>). <em>Right:</em> Reassign every <code>plus</code>/<code>minus</code> result, use <code>Period</code> or <code>ChronoUnit.DAYS.between</code> for <code>LocalDate</code>, and use <code>Duration</code> for <code>Instant</code>/<code>LocalDateTime</code>.</p>
        `,
        examples: [
          {
            title: "`BigDecimal` Scale Trap & `HALF_UP` Division",
            code: `import java.math.BigDecimal;
import java.math.RoundingMode;

public class Main {
    public static void main(String[] args) {
        BigDecimal a = new BigDecimal("2.0");
        BigDecimal b = new BigDecimal("2.00");
        System.out.println("equals   : " + a.equals(b));
        System.out.println("compareTo: " + (a.compareTo(b) == 0));

        BigDecimal bill = new BigDecimal("100.00");
        BigDecimal split = bill.divide(new BigDecimal("3"), 2, RoundingMode.HALF_UP);
        System.out.println("Split 3 ways: $" + split);
    }
}`,
            predictPrompt: "Why does `a.equals(b)` print `false` while `a.compareTo(b) == 0` prints `true`?",
            expectedOutput: "equals   : false\ncompareTo: true\nSplit 3 ways: $33.33",
            explanation: "Step 1: `a` holds unscaled `20` with scale `1`, while `b` holds unscaled `200` with scale `2`. Step 2: `a.equals(b)` checks both value AND scale (`1 != 2`), so it prints `equals   : false`. Step 3: `a.compareTo(b)` normalizes scales and returns `0` (`compareTo: true`). Step 4: `100.00 / 3` rounds to 2 decimals with `HALF_UP` (`33.333... -> 33.33`), printing `Split 3 ways: $33.33`."
          },
          {
            title: "`java.time` Immutability, `Period` & `Duration`",
            code: `import java.time.*;
import java.time.format.DateTimeFormatter;

public class Main {
    public static void main(String[] args) {
        LocalDate start = LocalDate.of(2026, 1, 15);
        LocalDate due = start.plusMonths(2).plusDays(5); // immutable!
        System.out.println("Due: " + due.format(DateTimeFormatter.ofPattern("MMM dd, yyyy")));

        Instant t1 = Instant.parse("2026-12-24T10:00:00Z");
        Instant t2 = Instant.parse("2026-12-24T12:45:30Z");
        System.out.println("Minutes: " + Duration.between(t1, t2).toMinutes());
    }
}`,
            predictPrompt: "What happens to `start` after `start.plusMonths(2)`?",
            expectedOutput: "Due: Mar 20, 2026\nMinutes: 165",
            explanation: "Step 1: `start` is `2026-01-15` (and stays `2026-01-15` because `LocalDate` is immutable). Step 2: `.plusMonths(2)` produces `2026-03-15`, then `.plusDays(5)` produces `due = 2026-03-20`; formatting with `MMM dd, yyyy` prints `Due: Mar 20, 2026`. Step 3: `Duration.between(10:00:00Z, 12:45:30Z)` spans 2 hours 45 minutes 30 seconds -> `.toMinutes()` truncates to whole minutes (`2*60 + 45 = 165`), printing `Minutes: 165`."
          }
        ],
        questions: [
          {
            id: "u14-l1-q1",
            type: "mcq",
            buildsOn: "Connects Unit 2",
            prompt: "Which creates an EXACT `0.10` `BigDecimal` without binary floating-point drift?",
            options: [
              "`new BigDecimal(0.10)`",
              "`new BigDecimal(\"0.10\")`",
              "`BigDecimal.valueOf((float) 0.1)`",
              "`new BigDecimal(1.0 / 10.0)`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Trap: `0.10` is a binary `double` literal whose exact IEEE-754 value is `0.1000000000000000055511...`—passing it directly bakes that error straight into `BigDecimal`!",
              "Correct! Constructing from `String` parses decimal digits cleanly with exact scale `2`.",
              "Casting `0.1` to 32-bit `float` creates an even larger binary approximation error before converting to `double` inside `valueOf`.",
              "`1.0 / 10.0` evaluates as `double` arithmetic first (`0.10000000000000000555...`) before `new BigDecimal(double)` ever sees it."
            ],
            explanation: "Always construct `BigDecimal` from a `String` (or integer/long `BigDecimal.valueOf(long)`)."
          },
          {
            id: "u14-l1-q2",
            type: "mcq",
            prompt: "What happens if you run `new BigDecimal(\"10\").divide(new BigDecimal(\"3\"))` without a `RoundingMode`?",
            options: [
              "Returns `3.33`",
              "Throws `ArithmeticException` because `10/3` has a non-terminating decimal expansion",
              "Returns `3`",
              "Compile error"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`BigDecimal` deliberately refuses to guess rounding rules silently when a result has infinite decimals like `3.333333...`.",
              "Correct! Always pass `(scale, RoundingMode.HALF_UP)` to `.divide(...)`.",
              "Unlike integer division (`10 / 3 == 3`), `BigDecimal.divide` without rounding never silently truncates—it throws `ArithmeticException`.",
              "`divide(BigDecimal)` is a valid overload for exact terminating divisions (like `10 / 2`), so it compiles cleanly and throws at runtime."
            ],
            explanation: "Specify target scale and `RoundingMode` on `.divide(divisor, scale, roundingMode)`."
          },
          {
            id: "u14-l1-q3",
            type: "mcq",
            prompt: "Which `java.time` class measures a time difference in **hours/minutes/seconds** between two `Instant`s vs **years/months/days** between two `LocalDate`s?",
            options: [
              "`Period` for `Instant`s, `Duration` for `LocalDate`s",
              "`Duration` for `Instant`s/`LocalDateTime`s, `Period` for `LocalDate`s",
              "`Timer` for both",
              "`Instant` for both"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Swapped! `Duration` tracks seconds/nanoseconds (`Instant`), whereas `Period` tracks calendar years/months/days (`LocalDate`).",
              "Correct! `Duration` is time-based (seconds/nanos); `Period` is calendar-based (years/months/days).",
              "`java.util.Timer` is a legacy background task scheduler, not a `java.time` span type.",
              "`Instant` represents a single timestamp point on the timeline, not the difference between two times."
            ],
            explanation: "`Duration` = exact time units; `Period` = calendar dates."
          },
          {
            id: "u14-l1-q4",
            type: "blank",
            prompt: "Which `BigDecimal` method should you use instead of `.equals()` when checking whether `price` numerically equals `BigDecimal.ZERO` regardless of trailing zeros (`0` vs `0.00`)?",
            placeholder: "price.____(BigDecimal.ZERO) == 0",
            acceptedAnswers: ["compareTo", "price.compareTo(BigDecimal.ZERO) == 0", "compareTo()"],
            explanation: "`price.compareTo(BigDecimal.ZERO) == 0` ignores scale differences like `0` vs `0.00`."
          }
        ],
        challenges: [
          {
            id: "u14-l1-ch1",
            shortTitle: "FinTech Ledger",
            title: "Lab 14.1A: FinTech Interest & `HALF_UP` Rounding Ledger",
            shortGoal: "Compute exact tax/interest using `BigDecimal` strings and `RoundingMode.HALF_UP`.",
            promptHtml: `
              <p>Complete <code>public static BigDecimal finalBalance(String principalStr, String rateStr, int months)</code> using the guided financial ledger steps:</p>
              <ul>
                <li>Apply monthly compounding <code>months</code> times: each month, multiply current balance by <code>1 + monthlyRate</code> (where <code>monthlyRate = new BigDecimal(rateStr)</code>) and call <code>.setScale(2, RoundingMode.HALF_UP)</code> after each month!</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Ignoring the return value of <code>bal.multiply(...)</code> (writing <code>bal.multiply(factor);</code> without <code>bal = ...</code>) leaves <code>bal</code> unchanged because <code>BigDecimal</code> is immutable!</li>
                  <li>Constructing <code>new BigDecimal(0.015)</code> instead of <code>new BigDecimal(rateStr)</code> introduces binary floating-point drift.</li>
                  <li>Rounding only at the very end instead of calling <code>.setScale(2, RoundingMode.HALF_UP)</code> inside each monthly step changes compounded cents!</li>
                </ul>
              </div>
            `,
            starterCode: `import java.math.BigDecimal;
import java.math.RoundingMode;

public class Main {
    public static BigDecimal finalBalance(String principalStr, String rateStr, int months) {
        BigDecimal bal = new BigDecimal(principalStr).setScale(2, RoundingMode.HALF_UP);
        BigDecimal factor = BigDecimal.ONE.add(new BigDecimal(rateStr));
        for (int m = 0; m < months; m++) {
            // STEP 1: multiply bal by factor and reassign bal

            // STEP 2: round bal to 2 decimal places using RoundingMode.HALF_UP

        }
        return bal;
    }

    public static void main(String[] args) {
        System.out.println(finalBalance("1000.00", "0.015", 3));
    }
}`,
            hints: [
              "`BigDecimal bal = new BigDecimal(principalStr).setScale(2, RoundingMode.HALF_UP);`",
              "`BigDecimal factor = BigDecimal.ONE.add(new BigDecimal(rateStr));`"
            ],
            testHarness: `import java.math.BigDecimal;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        BigDecimal r1 = Main.finalBalance("1000.00", "0.015", 3);
        check("1000 @ 1.5% x 3 == 1045.68", new BigDecimal("1045.68").compareTo(r1) == 0 && r1.scale() == 2, "1045.68", r1);
        BigDecimal r2 = Main.finalBalance("50.00", "0.00", 2);
        check("0% rate stays 50.00", new BigDecimal("50.00").compareTo(r2) == 0, "50.00", r2);
    }
}`
          },
          {
            id: "u14-l1-ch2",
            shortTitle: "SLA Duration",
            title: "Lab 14.1B: SLA Deadline & Elapsed Minutes (`java.time`)",
            shortGoal: "Parse ISO timestamps and dates using `Instant`, `Duration`, and `LocalDate`.",
            promptHtml: `
              <p>Implement two methods in <code>Main</code>:</p>
              <ul>
                <li><code>public static boolean withinSla(String startIso, String endIso, long maxMinutes)</code>: parse both ISO-8601 instants (e.g. <code>"2026-05-01T10:00:00Z"</code>) and return <code>true</code> iff <code>0 &lt;= Duration &lt;= maxMinutes</code> (check <code>!dur.isNegative() &amp;&amp; dur.compareTo(Duration.ofMinutes(maxMinutes)) &lt;= 0</code> so 30m01s fails!).</li>
                <li><code>public static long daysBetween(String isoDate1, String isoDate2)</code> using <code>ChronoUnit.DAYS.between(LocalDate.parse(...), LocalDate.parse(...))</code>.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Checking <code>dur.toMinutes() &lt;= maxMinutes</code> alone returns <code>true</code> for <code>30m01s</code> (because <code>.toMinutes()</code> truncates seconds down to <code>30</code>!)—compare against <code>Duration.ofMinutes(maxMinutes)</code> directly.</li>
                  <li>Forgetting <code>!dur.isNegative()</code> falsely treats inverted timestamps (<code>end</code> before <code>start</code>) as passing!</li>
                </ul>
              </div>
            `,
            starterCode: `import java.time.*;
import java.time.temporal.ChronoUnit;

public class Main {
    public static boolean withinSla(String startIso, String endIso, long maxMinutes) {
        // TODO: Duration.between(Instant.parse(...), Instant.parse(...))
        return false;
    }

    public static long daysBetween(String isoDate1, String isoDate2) {
        // TODO: ChronoUnit.DAYS.between(LocalDate.parse(...), LocalDate.parse(...))
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(withinSla("2026-05-01T10:00:00Z", "2026-05-01T10:29:59Z", 30));
        System.out.println(daysBetween("2026-01-01", "2026-01-11"));
    }
}`,
            hints: [
              "For `withinSla`: `Duration d = Duration.between(Instant.parse(startIso), Instant.parse(endIso));` and verify both `!d.isNegative()` and `d.compareTo(Duration.ofMinutes(maxMinutes)) <= 0`.",
              "For `daysBetween`: `return ChronoUnit.DAYS.between(LocalDate.parse(isoDate1), LocalDate.parse(isoDate2));`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("29m59s <= 30m", Main.withinSla("2026-05-01T10:00:00Z", "2026-05-01T10:29:59Z", 30), true, Main.withinSla("2026-05-01T10:00:00Z", "2026-05-01T10:29:59Z", 30));
        check("30m01s > 30m", !Main.withinSla("2026-05-01T10:00:00Z", "2026-05-01T10:30:01Z", 30), false, Main.withinSla("2026-05-01T10:00:00Z", "2026-05-01T10:30:01Z", 30));
        check("daysBetween == 10", Main.daysBetween("2026-01-01", "2026-01-11") == 10L, 10L, Main.daysBetween("2026-01-01", "2026-01-11"));
    }
}`
          }
        ]
      },
      {
        id: "u14-l2",
        code: "14.2",
        title: "File I/O (`java.nio.file`), Streaming Parsers & `HttpClient`",
        summary: "Read and write files safely with `Path.of` and `Files`, stream large files without OOM using `try-with-resources`, and understand Java's `HttpClient`.",
        objectives: [
          "Use `Path.of`, `Files.readString`, `Files.writeString`, and `Files.lines`",
          "Stream-process CSV/log inputs with `BufferedReader` + `try-with-resources`",
          "Construct GET/POST requests using `java.net.http.HttpClient`"
        ],
        conceptHtml: `
          <h3>1. Modern NIO.2 File I/O (<code>java.nio.file</code>)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Calling <code>Files.readString(path)</code> on a 4 GB server log tries to load all 4 GB into JVM heap RAM at once—crashing your backend with <code>OutOfMemoryError</code>. Conversely, unclosed file streams leak OS file descriptors until the server refuses new connections.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Pick the NIO.2 method based on file size, and ALWAYS wrap streams/readers in <code>try-with-resources</code> so the OS handle closes even if an exception fires:</p>
<pre><code>Small config/JSON (&lt;few MB) -&gt; Files.readString(path)        (entire file in 1 String)
Huge logs / multi-GB CSV    -&gt; try (var s = Files.lines(path)) (1 line at a time = O(1) RAM!)</code></pre>
<pre><code class="language-java">Path logPath = Path.of("logs", "app.log");         // WHY: cross-platform separator (/ or \)
try (Stream&lt;String&gt; lines = Files.lines(logPath)) { // WHY: closes OS file handle automatically!
    return lines.filter(l -&gt; l.startsWith("ERROR")).count();
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>Files.lines(path).filter(...).count();</code> WITHOUT <code>try (...)</code> (leaves the underlying OS file descriptor open until GC happens—or never under load!). <em>Right:</em> Treat <code>Files.lines</code> and <code>BufferedReader</code> strictly as <code>try-with-resources</code> resources.</p>

          <h3>2. Safe CSV / Structured Line Parsing</h3>
          <p><strong>The Problem / Why It Exists:</strong> Real CSV/log inputs have blank trailing lines, headers, non-numeric typos, and missing trailing columns like <code>"102,Alice,"</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> In Java, single-argument <code>"a,b,".split(",")</code> silently <em>throws away</em> trailing empty fields, returning length 2 instead of 3! Passing <code>-1</code> as the limit preserves every column so validation checks remain accurate:</p>
<pre><code>"a,b,".split(",")     -&gt; ["a", "b"]       (length 2 -&gt; column count shifts!)
"a,b,".split(",", -1) -&gt; ["a", "b", ""]   (length 3 -&gt; preserves trailing empty col!)</code></pre>
<pre><code class="language-java">if (line.isBlank()) continue;                       // WHY: ignore empty/whitespace lines safely
String[] cols = line.split(",", -1);                // WHY: -1 keeps trailing empty columns
if (cols.length &lt; 2) continue;                      // WHY: guard before indexing cols[1]</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Calling <code>Integer.parseInt(cols[1])</code> without checking length or catching <code>NumberFormatException</code> (one bad row crashes the entire batch!). <em>Right:</em> Guard <code>cols.length</code>, strip fields, and wrap per-row parsing in <code>try/catch</code>.</p>

          <h3>3. Built-In <code>java.net.http.HttpClient</code> (Java 11–21)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Legacy <code>HttpURLConnection</code> required verbose byte streams and manual header plumbing, while leaving timeouts unset by default could hang backend threads indefinitely if a downstream API stalled.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Configure a reusable immutable <code>HttpClient</code> once (with a <code>connectTimeout</code>), build immutable <code>HttpRequest</code> objects per call (with per-request <code>timeout</code>), and inspect <code>HttpResponse.statusCode()</code> + <code>body()</code>:</p>
<pre><code class="language-java">HttpClient client = HttpClient.newBuilder()
    .connectTimeout(Duration.ofSeconds(5))          // WHY: fail fast if server unreachable
    .build();
HttpRequest req = HttpRequest.newBuilder(URI.create("https://api.example.com/items"))
    .timeout(Duration.ofSeconds(10))                // WHY: cap total response wait time
    .header("Accept", "application/json")
    .GET()
    .build();
HttpResponse&lt;String&gt; res = client.send(req, HttpResponse.BodyHandlers.ofString());</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Creating a brand-new <code>HttpClient.newHttpClient()</code> inside a loop (leaks thread pools &amp; TCP sockets!) or omitting timeouts. <em>Right:</em> Reuse one configured <code>HttpClient</code> and set both connect and request timeouts.</p>
        `,
        examples: [
          {
            title: "Temp File Write + Lazy `Files.lines` Streaming",
            code: `import java.nio.file.*;
import java.util.stream.Stream;

public class Main {
    public static void main(String[] args) throws Exception {
        Path tmp = Files.createTempFile("logs-", ".txt");
        try {
            Files.writeString(tmp, "INFO boot\\nERROR timeout\\nINFO ok\\nERROR disk\\n");
            try (Stream<String> lines = Files.lines(tmp)) {
                long errors = lines.filter(l -> l.startsWith("ERROR")).count();
                System.out.println("Error lines: " + errors);
            }
        } finally {
            Files.deleteIfExists(tmp);
        }
    }
}`,
            predictPrompt: "Why do we wrap `Files.lines(tmp)` inside `try (Stream<String> lines = ...)`?",
            expectedOutput: "Error lines: 2",
            explanation: "Step 1: `Files.createTempFile` allocates an empty temporary file `tmp`, and `Files.writeString` writes 4 lines (`INFO boot`, `ERROR timeout`, `INFO ok`, `ERROR disk`). Step 2: `Files.lines(tmp)` opens a lazy `Stream<String>` reading one line at a time; `.filter(l -> l.startsWith(\"ERROR\"))` matches 2 lines, and `.count()` returns `2`. Step 3: Exiting the inner `try (...)` closes the OS file stream deterministically before `finally` deletes `tmp`, printing `Error lines: 2`."
          }
        ],
        questions: [
          {
            id: "u14-l2-q1",
            type: "mcq",
            prompt: "You need to count matching lines in a 4 GB server log file without running out of memory (`OutOfMemoryError`). Which API is right?",
            options: [
              "`Files.readAllLines(path)`",
              "`Files.readString(path)`",
              "`try (var lines = Files.lines(path)) { ... }`",
              "`new Scanner(Files.readString(path))`"
            ],
            answerIndex: 2,
            optionExplanations: [
              "`Files.readAllLines(path)` eagerly reads every line of the 4 GB file into a `List<String>` on the heap, causing `OutOfMemoryError`.",
              "`Files.readString(path)` tries to load the entire 4 GB file into a single giant `String` (actually exceeding Java's 2 GB max string length!).",
              "Correct! `Files.lines` streams lines lazily one at a time while keeping memory `O(1)`.",
              "Passing `Files.readString(path)` to `Scanner` still loads the entire 4 GB string into RAM before `Scanner` reads a single character."
            ],
            explanation: "Stream large files lazily with `Files.lines` or `BufferedReader`."
          },
          {
            id: "u14-l2-q2",
            type: "mcq",
            prompt: "What is the difference between `\"a,b,\".split(\",\")` and `\"a,b,\".split(\",\", -1)`?",
            options: [
              "No difference",
              "`split(\",\")` drops trailing empty strings (`[\"a\", \"b\"]`), whereas `split(\",\", -1)` keeps them (`[\"a\", \"b\", \"\"]`)",
              "`split(\",\", -1)` throws `IllegalArgumentException`",
              "`split(\",\", -1)` reverses the array"
            ],
            answerIndex: 1,
            optionExplanations: [
              "There IS an important difference: 1-arg `split(\",\")` implicitly calls `split(\",\", 0)`, which strips trailing empty strings!",
              "Correct! Always pass `-1` when parsing CSV rows so empty trailing columns aren't silently lost.",
              "Passing `-1` is explicitly documented in `String.split` to disable limit trimming and preserve trailing empties—no exception is thrown.",
              "`split` always returns tokens left-to-right regardless of the limit parameter."
            ],
            explanation: "Use `line.split(\",\", -1)` for CSV parsing to preserve empty trailing columns."
          },
          {
            id: "u14-l2-q3",
            type: "mcq",
            prompt: "In `HttpClient`, why should you set `.connectTimeout(...)` and `.timeout(...)` on `HttpClient` / `HttpRequest`?",
            options: [
              "Otherwise requests fail to compile",
              "Without timeouts, a hung downstream server can block a thread indefinitely",
              "Timeouts automatically retry 5 times",
              "Only needed for POST requests"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`HttpClient.newHttpClient()` and `HttpRequest` compile completely fine without timeouts—which is why missing timeouts sneak into production.",
              "Correct! Production network calls must always bound latency with explicit timeouts.",
              "`HttpClient` does NOT automatically retry failed requests on timeouts—retries require explicit application logic.",
              "`GET`, `DELETE`, `PUT`, and `POST` requests can all hang without timeouts."
            ],
            explanation: "Always configure connect and request timeouts on production HTTP clients."
          },
          {
            id: "u14-l2-q4",
            type: "blank",
            prompt: "Which `java.nio.file` factory method replaces `Paths.get(\"dir\", \"file.txt\")` cleanly in Java 11–21?",
            placeholder: "Path.___(...)",
            acceptedAnswers: ["Path.of", "Path.of(\"dir\", \"file.txt\")", "of"],
            explanation: "`Path.of(...)` is the modern standard factory for constructing `Path` objects."
          }
        ],
        challenges: [
          {
            id: "u14-l2-ch1",
            shortTitle: "Temp File Filter",
            title: "Lab 14.2A: Temp File Writer & Streaming Log Counter",
            shortGoal: "Write lines to a temp `Path` and count matching severity lines using `Files.lines` + `try-with-resources`.",
            buildsOn: "Connects Unit 11 & 12",
            promptHtml: `
              <p>Complete <code>public static Map&lt;String, Long&gt; summarizeLogFile(Path file) throws IOException</code> using the guided streaming template:</p>
              <ul>
                <li>Stream lines via <code>try (var lines = Files.lines(file))</code></li>
                <li>Skip blank lines, extract the first space-separated token (the log level like <code>"INFO"</code>, <code>"ERROR"</code>), and count occurrences into a <code>Map&lt;String, Long&gt;</code>.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Forgetting <code>.filter(l -&gt; !l.isBlank())</code> turns empty lines into <code>""</code> keys!</li>
                  <li>Splitting with <code>l.split(" ")</code> without calling <code>l.strip()</code> first breaks if a line starts with leading spaces.</li>
                  <li>Remember <code>try (Stream&lt;String&gt; lines = Files.lines(file))</code> closes the open file handle automatically before returning!</li>
                </ul>
              </div>
            `,
            starterCode: `import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;

public class Main {
    public static Map<String, Long> summarizeLogFile(Path file) throws IOException {
        try (Stream<String> lines = Files.lines(file)) {
            return lines
                    // STEP 1: filter out blank lines (!l.isBlank())
                    // STEP 2: map each line to its first whitespace-delimited token (l.strip().split("\\s+")[0])
                    // STEP 3: collect with Collectors.groupingBy(tok -> tok, Collectors.counting())
                    .filter(l -> false)
                    .collect(Collectors.groupingBy(s -> s, Collectors.counting()));
        }
    }

    public static void main(String[] args) throws Exception {
        Path p = Files.createTempFile("app-", ".log");
        Files.writeString(p, "INFO start\\nWARN low mem\\nINFO req\\nERROR crash\\n");
        System.out.println(summarizeLogFile(p));
        Files.deleteIfExists(p);
    }
}`,
            hints: [
              "Replace `.filter(l -> false)` with `.filter(l -> !l.isBlank()).map(l -> l.strip().split(\"\\\\s+\")[0])`.",
              "Keep `.collect(Collectors.groupingBy(s -> s, Collectors.counting()))` so return type matches `Map<String, Long>`."
            ],
            testHarness: `import java.nio.file.*;
import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) throws Exception {
        Path p = Files.createTempFile("test-", ".log");
        try {
            Files.writeString(p, "INFO a\\n\\nERROR b\\nINFO c\\n");
            var res = Main.summarizeLogFile(p);
            check("INFO=2, ERROR=1", Long.valueOf(2L).equals(res.get("INFO")) && Long.valueOf(1L).equals(res.get("ERROR")), "{INFO=2, ERROR=1}", res);
        } finally {
            Files.deleteIfExists(p);
        }
    }
}`
          },
          {
            id: "u14-l2-ch2",
            shortTitle: "CSV Stream Parser",
            title: "Lab 14.2B: Resilient CSV Reader (`BufferedReader` + `StringReader`)",
            shortGoal: "Parse CSV lines from a `BufferedReader`, skipping the header and summing valid prices.",
            buildsOn: "Connects Unit 12",
            promptHtml: `
              <p>Implement <code>public static int sumValidCsvCents(Reader source) throws IOException</code> using <code>try (BufferedReader br = new BufferedReader(source))</code>:</p>
              <ul>
                <li>First line is a header (skip it).</li>
                <li>For each subsequent non-blank line, split on <code>","</code> with <code>-1</code>: format is <code>id,cents</code>.</li>
                <li>Skip malformed rows (wrong column count or non-numeric cents) without crashing, and sum valid integer cents.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Forgetting to consume the header line (<code>br.readLine()</code> once before the <code>while</code> loop) tries to parse <code>"cents"</code> as an integer! (Also check if header itself is <code>null</code> for empty input.)</li>
                  <li>Not wrapping <code>Integer.parseInt(parts[1].strip())</code> in <code>try/catch (NumberFormatException e)</code> crashes on rows like <code>2,abc</code>!</li>
                  <li>Don't forget to check <code>parts.length != 2</code> before reading <code>parts[1]</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.io.*;

public class Main {
    public static int sumValidCsvCents(Reader source) throws IOException {
        // TODO: BufferedReader readLine loop, skip header, parse valid rows
        return 0;
    }

    public static void main(String[] args) throws Exception {
        String csv = "id,cents\\n1,500\\nbad_row\\n2,250\\n";
        System.out.println(sumValidCsvCents(new StringReader(csv)));
    }
}`,
            hints: [
              "Open `try (BufferedReader br = new BufferedReader(source))`, read header once with `if (br.readLine() == null) return 0;`, then loop `while ((line = br.readLine()) != null)`.",
              "Skip `if (line.isBlank()) continue;`, split `String[] p = line.split(\",\", -1);`, check `p.length == 2`, and wrap `total += Integer.parseInt(p[1].strip());` in `try/catch (NumberFormatException ignored) {}`."
            ],
            testHarness: `import java.io.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) throws Exception {
        String csv = "id,cents\\n1,500\\nbad_row\\n2,abc\\n\\n3,250\\n";
        int s = Main.sumValidCsvCents(new StringReader(csv));
        check("sum valid rows == 750", s == 750, 750, s);
    }
}`
          }
        ]
      },
      {
        id: "u14-l3",
        code: "14.3",
        title: "Debugging, Stack Traces, Maven & JUnit 5 Mindset",
        summary: "Read stack traces like a pro, master IDE debugger workflows, understand Maven project layout, and write thorough JUnit-style tests.",
        objectives: [
          "Locate root causes in chained Java stack traces",
          "Apply IntelliJ debugging techniques (conditional breakpoints, Step Over/Into, Evaluate)",
          "Structure Maven (`pom.xml`) projects and JUnit 5 edge-case test suites"
        ],
        conceptHtml: `
          <h3>1. Reading Java Stack Traces Without Panicking</h3>
          <p><strong>The Problem / Why It Exists:</strong> Real production services often print 50-line stack traces full of Spring/Tomcat/JDK internal frames—causing beginners to stare blindly at line 1 instead of locating the actual line they wrote.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Read every Java stack trace with a fast 3-step algorithm: <strong>(1)</strong> Scroll straight to the bottom-most <code>Caused by:</code> (the root failure); <strong>(2)</strong> read the exception name + Java Helpful NPE message naming the exact null variable; <strong>(3)</strong> scan downward until the <strong>FIRST frame in your own package</strong>:</p>
<pre><code>Exception in thread "main" java.lang.NullPointerException: Cannot invoke "User.name()" because "u" is null
    at java.base/java.util.Objects.requireNonNull(...)   &lt;- skip JDK frames
    at com.app.Billing.charge(Billing.java:42)             &lt;- LOOK HERE FIRST! (your code, line 42)</code></pre>
<pre><code class="language-java">// Fix at Billing.java:42: check null BEFORE invoking u.name()!
if (u == null) throw new IllegalArgumentException("User required");</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Staring at the top Spring/reflection line instead of jumping down to the first frame in your package or the lowest <code>Caused by:</code>. <em>Right:</em> Bottom-most <code>Caused by:</code> + first frame in your package = exact bug site.</p>

          <h3>2. IDE Debugger Workflow (IntelliJ IDEA)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Scattering 20 <code>System.out.println</code> statements across loops slows you down—especially when a bug only triggers on item <code>#847</code> out of <code>1,000</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A debugger freezes the running JVM at the exact failing instruction so you inspect live heap objects directly:</p>
          <ul>
            <li><strong>Step Over (F8):</strong> Execute current line without stepping inside helper methods.</li>
            <li><strong>Step Into (F7):</strong> Enter the method call on the current line.</li>
            <li><strong>Conditional Breakpoint:</strong> Right-click a red breakpoint dot and set <code>i == 847</code> or <code>user == null</code> so execution pauses ONLY on the bad case!</li>
            <li><strong>Evaluate Expression (Alt+F8):</strong> Run test expressions live against paused variables without recompiling.</li>
          </ul>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Stepping manually 847 times through a loop or accidentally hitting Step Into (F7) into JDK <code>String</code>/<code>HashMap</code> internals. <em>Right:</em> Use Conditional Breakpoints and Step Over (F8) unless entering your own helper.</p>

          <h3>3. Maven Project Layout &amp; JUnit 5 Mindset</h3>
          <p><strong>The Problem / Why It Exists:</strong> Testing code only by clicking around manually in <code>main()</code> misses edge cases—and old bugs return silently whenever someone edits a file weeks later.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Maven standardizes build layout so every Java engineer immediately knows where production code vs. automated tests live:</p>
<pre><code>my-service/
  pom.xml                  &lt;- Java version (21), JUnit 5 / library dependencies
  src/main/java/com/app/   &lt;- Production classes
  src/test/java/com/app/   &lt;- @Test classes executed by mvn test</code></pre>
<pre><code class="language-java">// JUnit 5 mindset: test normal path + null + empty + boundaries + expected exceptions!
// assertEquals("hello-java", Main.slug(" Hello Java "));
// assertThrows(IllegalArgumentException.class, () -&gt; Main.slug(null));</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing a single happy-path test and forgetting <code>null</code>, empty/blank strings, 0/negative values, and <code>assertThrows(...)</code> checks. <em>Right:</em> Walk the 6-item edge-case checklist (<em>null, empty, single element, duplicates, boundary min/max, invalid inputs</em>) on every public method.</p>
        `,
        stepper: {
          title: "Debugging a `NullPointerException` & Off-by-One Bug",
          code: `static int countShort(String[] words, int maxLen) {
    int count = 0;
    for (int i = 0; i <= words.length; i++) { // BUG 1: <= instead of <
        if (words[i].length() <= maxLen) {   // BUG 2: what if words[i] is null?
            count++;
        }
    }
    return count;
}`,
          steps: [
            { line: 3, vars: { i: "0", "words[0]": "\"hi\"", count: "0" }, output: "", note: "`i=0`: `\"hi\".length() == 2 <= 3` -> `count` becomes `1`." },
            { line: 4, vars: { i: "1", "words[1]": "null", count: "1" }, output: "", note: "TRAP 1 (`words[1] == null`): `words[1].length()` throws `NullPointerException`! Fix: `if (words[i] != null && ...)`." },
            { line: 3, vars: { i: "2", "words.length": "2", count: "1" }, output: "", note: "TRAP 2 (`i <= words.length`): when `i == 2`, `words[2]` throws `ArrayIndexOutOfBoundsException`! Fix: `i < words.length`." }
          ]
        },
        examples: [
          {
            title: "JUnit-Style Self-Testing Pattern in Plain Java 21",
            code: `public class Main {
    static int safeIndexOf(String[] items, String target) {
        if (items == null || target == null) return -1;
        for (int i = 0; i < items.length; i++) {
            if (target.equals(items[i])) return i;
        }
        return -1;
    }

    static void assertEquals(int exp, int act, String msg) {
        if (exp != act) throw new AssertionError(msg + " expected=" + exp + " actual=" + act);
    }

    public static void main(String[] args) {
        assertEquals(-1, safeIndexOf(null, "a"), "null array");
        assertEquals(1, safeIndexOf(new String[]{null, "b"}, "b"), "finds b after null at idx 1");
        System.out.println("All assertions passed!");
    }
}`,
            predictPrompt: "Why does `target.equals(items[i])` NOT crash when `items[0]` is `null`?",
            expectedOutput: "All assertions passed!",
            explanation: "Step 1: `safeIndexOf(null, \"a\")` hits the guard `items == null || target == null` and returns `-1`, passing `assertEquals(-1, -1, ...)`. Step 2: `safeIndexOf(new String[]{null, \"b\"}, \"b\")` checks `i=0`: `\"b\".equals(null)` safely returns `false` instead of throwing `NullPointerException` because `\"b\"` is non-null. Step 3: At `i=1`, `\"b\".equals(\"b\")` is `true` and returns `1`, passing `assertEquals(1, 1, ...)` and printing `All assertions passed!`."
          }
        ],
        questions: [
          {
            id: "u14-l3-q1",
            type: "mcq",
            prompt: "In a standard Maven project, where do JUnit 5 test classes live?",
            options: [
              "`src/main/java`",
              "`src/test/java`",
              "`target/classes`",
              "`pom.xml`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`src/main/java` is exclusively for production application code that ships in your JAR.",
              "Correct! Maven compiles and runs tests from `src/test/java` during `mvn test`.",
              "`target/classes` is an auto-generated output folder for compiled `.class` bytecode (wiped on `mvn clean`).",
              "`pom.xml` is the XML configuration declaring dependencies and plugins, not a Java source file."
            ],
            explanation: "Maven separates `src/main/java` (production) and `src/test/java` (tests)."
          },
          {
            id: "u14-l3-q2",
            type: "mcq",
            prompt: "You see `Exception in thread \"main\" java.lang.NullPointerException: Cannot invoke \"User.name()\" because \"u\" is null at com.app.Billing.charge(Billing.java:42)`. What is the FIRST thing you inspect?",
            options: [
              "`User.java` line 1",
              "`Billing.java` line 42 to see why `u` was `null`",
              "`java.lang.Thread` source code",
              "Reinstall JDK 21"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`User.java` defines the record/class—`User` isn't broken; the variable `u` passed into `Billing.charge` was `null`!",
              "Correct! Java's helpful NPE pinpoints the null variable (`u`) and exact line (`Billing.java:42`).",
              "Standard library internals like `Thread` did not cause `u` to become `null`—always focus on the first frame inside your own package.",
              "Application `NullPointerException`s come from code logic bugs, not broken JDK installations."
            ],
            explanation: "Read the exact null expression and jump to the first frame in your own package."
          },
          {
            id: "u14-l3-q3",
            type: "mcq",
            prompt: "A bug ONLY triggers on iteration `847` of a `for` loop. What is the fastest debugger feature to inspect it in IntelliJ?",
            options: [
              "Press Step Over 847 times",
              "Set a **conditional breakpoint** (`i == 847`)",
              "Delete the loop",
              "Disable all breakpoints"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Pressing F8 847 times wastes minutes and makes it easy to accidentally step past iteration `847`.",
              "Correct! Conditional breakpoints pause execution only when your boolean expression evaluates to `true`.",
              "Deleting the loop removes the bug trigger rather than inspecting the root cause.",
              "Disabling breakpoints stops the debugger from pausing at all."
            ],
            explanation: "Conditional breakpoints let you jump straight to the failing state."
          },
          {
            id: "u14-l3-q4",
            type: "blank",
            prompt: "In JUnit 5, which assertion method verifies that executing a lambda `() -> service.parse(null)` throws `IllegalArgumentException.class`?",
            placeholder: "assert...",
            acceptedAnswers: ["assertThrows", "Assertions.assertThrows"],
            explanation: "`assertThrows(IllegalArgumentException.class, () -> ...)` verifies expected exceptions cleanly."
          }
        ],
        challenges: [
          {
            id: "u14-l3-ch1",
            shortTitle: "Fix 3 Bugs",
            title: "Lab 14.3A: Debug & Fix the Broken `InvoiceCalc`",
            shortGoal: "Find and fix 3 bugs (null item, off-by-one loop, integer division discount) in `InvoiceCalc`.",
            buildsOn: "Connects Unit 1 & 6",
            promptHtml: `
              <p>The guided starter code has <strong>3 real bugs</strong> in <code>InvoiceCalc.totalAfterDiscount</code>:</p>
              <ol>
                <li>Loop uses <code>i &lt;= prices.length</code> (off-by-one crash!)</li>
                <li>Does not skip <code>null</code> entries in <code>Integer[] prices</code></li>
                <li>Computes <code>discountPercent / 100</code> as integer division (always 0!)</li>
              </ol>
              <p>Follow the <code>// STEP 1..3</code> markers to fix all 3 bugs so negative or null prices are ignored and percentage discount applies accurately.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Fixing only <code>i &lt; prices.length</code> still crashes with <code>NullPointerException</code> on <code>prices[1] &gt; 0</code> when <code>prices[1]</code> is <code>null</code>!</li>
                  <li>Keeping <code>discountPercent / 100</code> with integer literals evaluates <code>20 / 100 == 0</code> BEFORE subtracting from <code>1.0</code>—use <code>100.0</code>.</li>
                  <li>Check <code>prices[i] != null</code> BEFORE <code>prices[i] &gt; 0</code> so short-circuit <code>&amp;&amp;</code> protects unboxing.</li>
                </ul>
              </div>
            `,
            starterCode: `class InvoiceCalc {
    public static double totalAfterDiscount(Integer[] prices, int discountPercent) {
        if (prices == null) return 0.0;
        int sum = 0;
        // STEP 1: fix off-by-one loop bound (i <= prices.length)
        for (int i = 0; i <= prices.length; i++) {
            // STEP 2: guard null entries before comparing > 0
            if (prices[i] > 0) {
                sum += prices[i];
            }
        }
        // STEP 3: avoid integer division (use 100.0)
        double factor = 1.0 - (discountPercent / 100);
        return sum * factor;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(InvoiceCalc.totalAfterDiscount(new Integer[]{100, null, -20, 50}, 20));
    }
}`,
            hints: [
              "Change the loop condition to `i < prices.length` and guard `if (prices[i] != null && prices[i] > 0)`.",
              "Replace `discountPercent / 100` with `discountPercent / 100.0` so floating-point division computes `0.20` instead of `0`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        double r1 = InvoiceCalc.totalAfterDiscount(new Integer[]{100, null, -20, 50}, 20);
        check("{100,null,-20,50} 20% off -> 120.0", Math.abs(r1 - 120.0) < 1e-9, 120.0, r1);
        check("null array -> 0.0", Math.abs(InvoiceCalc.totalAfterDiscount(null, 10)) < 1e-9, 0.0, InvoiceCalc.totalAfterDiscount(null, 10));
    }
}`
          },
          {
            id: "u14-l3-ch2",
            shortTitle: "Assertion Suite",
            title: "Lab 14.3B: Write Edge-Case Verification Tests (`assertThrows` Style)",
            shortGoal: "Implement `assertEquals` and `assertThrows` helpers and a `Slugifier` method passing all edge cases.",
            promptHtml: `
              <p>Implement:</p>
              <ul>
                <li><code>Main.slug(String title)</code>: throws <code>IllegalArgumentException</code> if <code>title == null || title.isBlank()</code>; otherwise strips, lowercases, and replaces runs of whitespace (<code>"\\\\s+"</code>) with <code>"-"</code>.</li>
                <li><code>Main.runSelfTests()</code>: returns <code>true</code> after verifying <code>slug("  Hello   Java 21 ")</code> equals <code>"hello-java-21"</code> AND confirming <code>IllegalArgumentException</code> is thrown on <code>null</code> and <code>"   "</code>.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>title.isBlank()</code> BEFORE checking <code>title == null</code> throws <code>NullPointerException</code> instead of <code>IllegalArgumentException</code>!</li>
                  <li>Calling <code>.replaceAll("\\\\s+", "-")</code> BEFORE <code>.strip()</code> leaves leading/trailing hyphens like <code>"-hello-java-21-"</code>!</li>
                  <li>In <code>runSelfTests()</code>, ensure BOTH <code>slug(null)</code> and <code>slug("   ")</code> actually enter their <code>catch</code> blocks (use two boolean flags).</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static String slug(String title) {
        // TODO: validate non-null/non-blank, strip, lowercase, replaceAll("\\s+", "-")
        return "";
    }

    public static boolean runSelfTests() {
        // TODO: verify normal case + blank/null exception cases, return true if all hold
        return false;
    }

    public static void main(String[] args) {
        System.out.println("Self tests passed: " + runSelfTests());
    }
}`,
            hints: [
              "In `slug`: check `if (title == null || title.isBlank()) throw new IllegalArgumentException(\"Empty\");`, then return `title.strip().toLowerCase().replaceAll(\"\\\\s+\", \"-\")`.",
              "In `runSelfTests`: verify `\"hello-java-21\".equals(slug(\"  Hello   Java 21 \"))` AND catch `IllegalArgumentException` on both `slug(null)` and `slug(\"   \")`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("slug('  Hello   Java 21 ')", "hello-java-21".equals(Main.slug("  Hello   Java 21 ")), "hello-java-21", Main.slug("  Hello   Java 21 "));
        boolean threw = false;
        try { Main.slug("   "); } catch (IllegalArgumentException e) { threw = true; }
        check("blank throws IllegalArgumentException", threw, true, threw);
        check("runSelfTests() returns true", Main.runSelfTests(), true, Main.runSelfTests());
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u14-capstone",
      title: "Unit 14 Capstone: Production Core, I/O & Testing",
      summary: "Integrate exact `BigDecimal` money math, `java.time` parsing, streaming file/reader I/O, and exception validation.",
      objectives: [
        "Avoid `BigDecimal` scale and double constructor bugs",
        "Diagnose production stack traces & NIO resource leaks",
        "Build a CSV Financial Statement Validator & Summary Engine"
      ],
      questions: [
        {
          id: "u14-cap-q1",
          type: "mcq",
          prompt: "What prints here?",
          code: `BigDecimal x = new BigDecimal("10.0");
BigDecimal y = new BigDecimal("10.00");
LocalDate d = LocalDate.of(2026, 3, 1);
d.plusDays(10);
System.out.println(x.equals(y) + ":" + (x.compareTo(y) == 0) + ":" + d);`,
          options: [
            "`true:true:2026-03-11`",
            "`false:true:2026-03-01`",
            "`false:true:2026-03-11`",
            "`true:false:2026-03-01`"
          ],
          answerIndex: 1,
          optionExplanations: [
            "Two traps caught people here: `BigDecimal.equals` checks scale (`1 != 2`, so `false`), AND `LocalDate` is immutable so `d.plusDays(10)` without assignment leaves `d` unchanged!",
            "Correct! `x.equals(y)` is `false` (different scale), `x.compareTo(y) == 0` is `true`, and `d.plusDays(10)` was not assigned so `d` stays `2026-03-01`.",
            "`LocalDate` is immutable—calling `d.plusDays(10)` returns a brand-new `LocalDate` that was discarded without `d = ...`.",
            "Swapped the two `BigDecimal` results: `equals` is `false` (scales 1 vs 2) and `compareTo == 0` is `true` (numeric value 10)."
          ],
          explanation: "Both `BigDecimal` and `java.time.LocalDate` are immutable, and `BigDecimal.equals` is scale-sensitive."
        },
        {
          id: "u14-cap-q2",
          type: "blank",
          prompt: "In `try (Stream<String> s = Files.lines(p))`, why is `try-with-resources` required around `Files.lines(p)` even though `Stream` looks like a collection stream?",
          placeholder: "short phrase (closes ...)",
          acceptedAnswers: ["closes file handle", "closes the file", "AutoCloseable", "releases file descriptor", "prevents file handle leak"],
          caseSensitive: false,
          explanation: "Unlike `list.stream()`, `Files.lines(p)` holds an open OS file descriptor that must be closed."
        }
      ],
      challenge: {
        id: "u14-cap-ch",
        shortTitle: "Financial Validator",
        title: "Unit 14 Capstone Lab: CSV Financial Statement Validator",
        shortGoal: "Combine `BufferedReader`, `LocalDate`, `BigDecimal`, and custom validation exceptions.",
        promptHtml: `
          <p>Implement <code>Main.summarizeLedger(Reader csv, LocalDate cutoffDate) throws IOException</code> returning a <code>record LedgerSummary(BigDecimal netTotal, int validRows, int skippedRows) {}</code>:</p>
          <ul>
            <li>Skip the first header line and any blank lines.</li>
            <li>Each row has <code>date,type,amount</code> (split with <code>-1</code>): <code>date</code> in ISO <code>YYYY-MM-DD</code>, <code>type</code> is <code>"CREDIT"</code> or <code>"DEBIT"</code>, <code>amount</code> is positive <code>BigDecimal</code>.</li>
            <li>Count malformed rows (wrong cols, invalid date, invalid type, non-positive/bad amount) in <code>skippedRows</code>.</li>
            <li>Include only valid rows with <code>!date.isBefore(cutoffDate)</code> in <code>validRows</code> and <code>netTotal</code> (credits add, debits subtract, scaled to 2 decimal places <code>RoundingMode.HALF_UP</code>).</li>
          </ul>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Rows before <code>cutoffDate</code> (like <code>2026-05-20</code>) are valid dates, NOT malformed—do NOT add them to <code>skippedRows</code> or <code>validRows</code>!</li>
              <li>Non-positive amounts (<code>amount.compareTo(BigDecimal.ZERO) &lt;= 0</code>, e.g. <code>-5</code>) MUST increment <code>skippedRows</code>.</li>
              <li>Always return <code>netTotal.setScale(2, RoundingMode.HALF_UP)</code> and ignore blank lines without incrementing <code>skippedRows</code>.</li>
            </ul>
          </div>
        `,
        starterCode: `import java.io.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

record LedgerSummary(BigDecimal netTotal, int validRows, int skippedRows) {}

public class Main {
    public static LedgerSummary summarizeLedger(Reader csv, LocalDate cutoffDate) throws IOException {
        // TODO: parse CSV safely with BufferedReader, LocalDate, BigDecimal
        return new LedgerSummary(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP), 0, 0);
    }

    public static void main(String[] args) throws Exception {
        String data = "date,type,amount\\n2026-06-01,CREDIT,100.50\\n2026-06-02,DEBIT,25.25\\nbad,row\\n";
        System.out.println(summarizeLedger(new StringReader(data), LocalDate.of(2026, 6, 1)));
    }
}`,
        hints: [
          "Consume the header once with `br.readLine()`. For each non-blank row, split `line.split(\",\", -1)`—if length != 3, increment `skippedRows` and `continue`.",
          "Wrap parsing (`LocalDate.parse`, `" + "\"CREDIT\"/\"DEBIT\"" + "` validation, `new BigDecimal`, and `amount.compareTo(BigDecimal.ZERO) > 0`) in `try/catch (RuntimeException e)` incrementing `skippedRows++`; only rows passing AND `!date.isBefore(cutoffDate)` update `validRows` and `netTotal`."
        ],
        testHarness: `import java.io.*;
import java.math.BigDecimal;
import java.time.LocalDate;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) throws Exception {
        String data = "date,type,amount\\n2026-05-20,CREDIT,999.00\\n2026-06-01,CREDIT,100.50\\n2026-06-02,DEBIT,25.25\\nbad,row\\n2026-06-03,DEBIT,-5\\n";
        LedgerSummary res = Main.summarizeLedger(new StringReader(data), LocalDate.of(2026, 6, 1));
        check("netTotal == 75.25", new BigDecimal("75.25").compareTo(res.netTotal()) == 0, "75.25", res.netTotal());
        check("validRows == 2, skipped == 2", res.validRows() == 2 && res.skippedRows() == 2, "2/2", res.validRows() + "/" + res.skippedRows());
    }
}`
      }
    }
  }
);
