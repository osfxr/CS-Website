window.JAVA21_UNITS = window.JAVA21_UNITS || [];

window.JAVA21_UNITS.push(
  // =========================================================================
  // UNIT 15: CONCURRENCY DEPTH & BACKEND / SPRING BOOT ARCHITECTURE BRIDGE
  // =========================================================================
  {
    id: "u15",
    number: 15,
    title: "Concurrency Depth & Backend Architecture",
    flashcards: [
      {
        id: "fc-u15-1",
        front: "Why does `if (!map.containsKey(k)) map.put(k, v);` still have a race condition even on `ConcurrentHashMap`?",
        back: "Two separate calls (`containsKey` then `put`) are NOT atomic together—another thread can insert between them. Always use atomic compound methods like `compute`, `computeIfAbsent`, `putIfAbsent`, or `merge`."
      },
      {
        id: "fc-u15-2",
        front: "How do you guarantee deadlock-free acquisition when transferring funds between two locked `Account` objects `from` and `to`?",
        back: "Break circular wait via **global lock ordering**: always lock the account with the smaller unique `id` first (`Account first = from.id < to.id ? from : to`), then the larger `id`."
      },
      {
        id: "fc-u15-3",
        front: "Why does Spring / modern backend Java strongly prefer **Constructor Injection** over field injection or `new Repository()` inside services?",
        back: "Constructor injection allows `private final` dependencies, makes required dependencies explicit at compile time, prevents `NullPointerException`, and lets unit tests pass mock/in-memory repositories directly with zero framework!"
      }
    ],
    lessons: [
      {
        id: "u15-l1",
        code: "15.1",
        title: "`ConcurrentHashMap`, `CompletableFuture` & Deadlocks",
        summary: "Scale concurrent maps safely, wire producer-consumer queues, compose async pipelines with `CompletableFuture`, and prevent deadlocks via lock ordering.",
        objectives: [
          "Use atomic `ConcurrentHashMap` methods (`compute`, `merge`) instead of check-then-act",
          "Compose non-blocking async stages with `CompletableFuture` (`thenApply`, `thenCompose`, `exceptionally`)",
          "Diagnose the 4 deadlock conditions and eliminate circular wait via lock ordering"
        ],
        conceptHtml: `
          <h3>1. Thread-Safe Collections: <code>ConcurrentHashMap</code> &amp; <code>BlockingQueue</code></h3>
          <p><strong>The Problem / Why It Exists:</strong> Using a plain <code>HashMap</code> across multiple threads causes lost entries, infinite resize loops, or <code>ConcurrentModificationException</code>. Even with <code>ConcurrentHashMap</code>, writing <code>if (!map.containsKey(k)) map.put(k, 1);</code> still races between the two method calls!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>ConcurrentHashMap</code> locks only individual hash buckets (not the entire map!) AND gives you <strong>atomic compound methods</strong> (<code>merge</code>, <code>compute</code>, <code>computeIfAbsent</code>, <code>putIfAbsent</code>) that read and update inside a single indivisible lock step. Meanwhile, <code>BlockingQueue</code> connects producers and consumers like a bounded conveyor belt—<code>put()</code> pauses when full, <code>take()</code> pauses when empty:</p>
<pre><code>Thread A: containsKey("x") -&gt; false \
                                      (RACE: both insert or overwrite!)
Thread B: containsKey("x") -&gt; false /
FIX: counts.merge("x", 1, Integer::sum);  // Single atomic bucket lock!</code></pre>
<pre><code class="language-java">ConcurrentHashMap&lt;String, Integer&gt; counts = new ConcurrentHashMap&lt;&gt;();
counts.merge(word, 1, Integer::sum);         // WHY: atomic read+add+write in 1 call (never get+put!)</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>counts.put(k, counts.getOrDefault(k, 0) + 1)</code> on a <code>ConcurrentHashMap</code> (two separate calls = lost updates under concurrency!). <em>Right:</em> Always use atomic <code>merge</code>, <code>compute</code>, or <code>computeIfAbsent</code>.</p>

          <h3>2. Deadlocks &amp; Global Lock Ordering</h3>
          <p><strong>The Problem / Why It Exists:</strong> When two threads transfer funds simultaneously (<code>T1: acc1 -&gt; acc2</code>, <code>T2: acc2 -&gt; acc1</code>), <code>T1</code> locks <code>acc1</code> and waits for <code>acc2</code> while <code>T2</code> locks <code>acc2</code> and waits for <code>acc1</code>—both threads freeze forever!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Deadlock requires all 4 Coffman conditions: Mutual Exclusion, Hold-and-Wait, No Preemption, and <strong>Circular Wait</strong>. Break circular wait by imposing a <strong>global lock order</strong>—always acquire the smaller ID lock BEFORE the larger ID lock—and ALWAYS unlock <code>ReentrantLock</code> inside <code>finally</code>:</p>
<pre><code>Without ordering: T1 holds acc1 -&gt; wants acc2 | T2 holds acc2 -&gt; wants acc1  (DEADLOCK!)
With ID ordering: T1 wants acc1, then acc2     | T2 ALSO asks for acc1 FIRST! (NO CYCLE!)</code></pre>
<pre><code class="language-java">Account first = a.id() &lt; b.id() ? a : b;       // WHY: both threads pick SAME first lock
Account second = a.id() &lt; b.id() ? b : a;
first.lock.lock();
try {
    second.lock.lock();
    try { /* safe transfer */ } finally { second.lock.unlock(); } // WHY: unlock even on exception!
} finally { first.lock.unlock(); }</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Calling <code>lock.unlock()</code> at the end of a method without <code>try ... finally</code> (any thrown exception leaves the lock stuck locked forever!), or locking arguments in parameter order <code>from</code> then <code>to</code>. <em>Right:</em> Pair every <code>lock.lock()</code> immediately with <code>try { ... } finally { lock.unlock(); }</code> and lock in canonical ID order.</p>

          <h3>3. Composing Async Pipelines with <code>CompletableFuture</code></h3>
          <p><strong>The Problem / Why It Exists:</strong> Calling <code>f1.get(); f2.get();</code> sequentially blocks your thread waiting for step 1 before step 2 even begins, and propagating errors cleanly across async callbacks gets messy fast.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>CompletableFuture&lt;T&gt;</code> is an async promise you can attach non-blocking pipeline stages to—mirroring <code>Optional</code> and <code>Stream</code>:</p>
          <ul>
            <li><code>CompletableFuture.supplyAsync(() -&gt; fetch(), exec)</code> — starts background work returning a value.</li>
            <li><code>thenApply(fn)</code> — transforms <code>T -&gt; R</code> (like <code>map</code>).</li>
            <li><code>thenCompose(fn)</code> — chains dependent async stage <code>T -&gt; CompletableFuture&lt;R&gt;</code> (like <code>flatMap</code>).</li>
            <li><code>thenCombine(other, (a, b) -&gt; ...)</code> — waits for TWO independent futures concurrently and merges both results.</li>
            <li><code>exceptionally(ex -&gt; fallback)</code> — recovers gracefully if any earlier stage threw.</li>
          </ul>
<pre><code class="language-java">var userF = CompletableFuture.supplyAsync(fetchName, exec);
var scoreF = CompletableFuture.supplyAsync(fetchScore, exec); // WHY: runs concurrently with userF!
String out = userF.thenCombine(scoreF, (u, s) -&gt; u + ":" + s)
                  .exceptionally(ex -&gt; "FALLBACK")           // WHY: catches failures in either branch
                  .join();</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Using <code>thenApply</code> when the callback itself returns a <code>CompletableFuture&lt;R&gt;</code> (creates nested <code>CompletableFuture&lt;CompletableFuture&lt;R&gt;&gt;</code>!). <em>Right:</em> Use <code>thenApply</code> for plain values and <code>thenCompose</code> when returning another <code>CompletableFuture</code>.</p>
        `,
        stepper: {
          title: "Deadlock (Opposite Order) vs. Lock-Ordering Fix",
          code: `// Thread 1: transfer(acc1, acc2, 50)
// Thread 2: transfer(acc2, acc1, 20)
Account first = from.id() < to.id() ? from : to;
Account second = from.id() < to.id() ? to : from;
first.lock.lock();
try {
    second.lock.lock();
    try { /* safe transfer! */ } finally { second.lock.unlock(); }
} finally { first.lock.unlock(); }`,
          steps: [
            { line: 3, vars: { "T1 (1->2)": "first=acc1", "T2 (2->1)": "first=acc1" }, output: "", note: "Both threads compare IDs (`1 < 2`) and choose `acc1` as `first`!" },
            { line: 5, vars: { "T1": "acquired acc1", "T2": "waits for acc1" }, output: "", note: "Thread 1 acquires `acc1`; Thread 2 waits cleanly for `acc1` without holding `acc2`." },
            { line: 7, vars: { "T1": "acquired acc1 & acc2", "T2": "waits for acc1" }, output: "", note: "Thread 1 acquires `acc2` immediately (nobody holds it!), finishes transfer, and releases both in `finally`." },
            { line: 8, vars: { "T1": "done", "T2": "acquired acc1 & acc2" }, output: "", note: "Thread 2 now acquires `acc1` then `acc2` cleanly—circular wait is mathematically impossible!" }
          ]
        },
        examples: [
          {
            title: "`CompletableFuture` Pipeline with `thenCompose` & `exceptionally`",
            code: `import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) {
        try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
            CompletableFuture<String> pipeline = CompletableFuture
                .supplyAsync(() -> "user-42", exec)
                .thenCompose(id -> CompletableFuture.supplyAsync(() -> id.toUpperCase() + ":ACTIVE", exec))
                .exceptionally(ex -> "FALLBACK");

            System.out.println(pipeline.join());
        }
    }
}`,
            predictPrompt: "Why did we use `thenCompose` instead of `thenApply` for the second stage?",
            expectedOutput: "USER-42:ACTIVE",
            explanation: "Step 1: `supplyAsync(() -> \"user-42\", exec)` spawns virtual thread 1 returning `\"user-42\"`. Step 2: `.thenCompose(...)` waits for `\"user-42\"` and launches virtual thread 2 returning a dependent `CompletableFuture<String>` (`\"USER-42:ACTIVE\"`), flattening the nested future instead of wrapping `CompletableFuture<CompletableFuture<String>>`. Step 3: No exception occurred so `.exceptionally(...)` passes the result straight through, and `.join()` returns `USER-42:ACTIVE` after the `try` block closes `exec`."
          }
        ],
        questions: [
          {
            id: "u15-l1-q1",
            type: "mcq",
            prompt: "Two threads run `map.put(k, map.getOrDefault(k, 0) + 1);` concurrently on a `ConcurrentHashMap`. What can go wrong?",
            options: [
              "Throws `UnsupportedOperationException`",
              "Lost updates: both threads can read `0` simultaneously before either calls `put(k, 1)`; use `map.merge(k, 1, Integer::sum)` instead",
              "`ConcurrentHashMap` deadlocks",
              "Everything is thread-safe because `ConcurrentHashMap` locks the whole map"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`ConcurrentHashMap.put` is fully supported at runtime—no `UnsupportedOperationException` is thrown.",
              "Correct! Individual `get` and `put` calls are thread-safe, NOT their combination. Use atomic `merge` or `compute`.",
              "Single-key `getOrDefault` + `put` never acquires multiple locks circularly, so it cannot deadlock—it silently loses updates.",
              "`ConcurrentHashMap` only synchronizes individual operations, NOT multi-call `get` followed by `put` sequences."
            ],
            explanation: "Replace check-then-act sequences on `ConcurrentHashMap` with atomic `merge` / `compute`."
          },
          {
            id: "u15-l1-q2",
            type: "mcq",
            prompt: "What happens if a thread acquires a `ReentrantLock` with `lock.lock()` and throws an exception BEFORE `lock.unlock()` without a `finally` block?",
            options: [
              "The JVM automatically unlocks `ReentrantLock` on exception",
              "The lock stays permanently locked, starving all other threads forever",
              "Compile error",
              "Throws `IllegalMonitorStateException`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Unlike `synchronized (obj) { ... }` blocks, `ReentrantLock` is a regular heap object and NEVER auto-unlocks when an exception exits!",
              "Correct! Always pair `lock.lock(); try { ... } finally { lock.unlock(); }`.",
              "Missing a `try/finally` around `lock.unlock()` compiles cleanly and creates a production hang bug.",
              "`IllegalMonitorStateException` only throws if a thread calls `unlock()` on a lock it doesn't hold."
            ],
            explanation: "Always unlock `ReentrantLock` inside a `finally` block."
          },
          {
            id: "u15-l1-q3",
            type: "mcq",
            buildsOn: "Connects Unit 11",
            prompt: "In `CompletableFuture`, what is the difference between `thenApply` and `thenCompose`?",
            options: [
              "`thenApply` runs on a new thread; `thenCompose` doesn't",
              "`thenApply` maps `T -> R` (like `Optional.map`), whereas `thenCompose` flattens `T -> CompletableFuture<R>` (like `Optional.flatMap`)",
              "`thenCompose` handles exceptions",
              "No difference"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Neither `thenApply` nor `thenCompose` guarantees a new thread—they run on the completing thread unless `*Async` is used.",
              "Correct! Just like `Optional` and `Stream`, `thenApply` = `map` and `thenCompose` = `flatMap`.",
              "Exception recovery in `CompletableFuture` uses `.exceptionally(...)` or `.handle(...)`, not `thenCompose`.",
              "Using `thenApply` on a function returning `CompletableFuture<R>` yields `CompletableFuture<CompletableFuture<R>>`, whereas `thenCompose` unwraps it to `CompletableFuture<R>`."
            ],
            explanation: "`thenApply` transforms plain values; `thenCompose` chains dependent `CompletableFuture`s."
          },
          {
            id: "u15-l1-q4",
            type: "blank",
            prompt: "Which `java.util.concurrent` queue interface blocks a consumer thread cleanly when empty (`take()`) and a producer when bounded-full (`put()`)?",
            placeholder: "InterfaceName",
            acceptedAnswers: ["BlockingQueue", "java.util.concurrent.BlockingQueue"],
            explanation: "`BlockingQueue` is the standard thread-safe producer-consumer channel."
          }
        ],
        challenges: [
          {
            id: "u15-l1-ch1",
            shortTitle: "Concurrent Word Map",
            title: "Lab 15.1A: Parallel Word Aggregator (`ConcurrentHashMap` + Virtual Threads)",
            shortGoal: "Aggregate word counts across concurrent chunks safely using `ConcurrentHashMap.merge`.",
            buildsOn: "Connects Unit 12",
            promptHtml: `
              <p>Complete <code>public static Map&lt;String, Integer&gt; countWordsParallel(List&lt;List&lt;String&gt;&gt; batches)</code> using the guided concurrent map template:</p>
              <ul>
                <li>Create a <code>ConcurrentHashMap&lt;String, Integer&gt; counts = new ConcurrentHashMap&lt;&gt;();</code></li>
                <li>Submit one task per batch to <code>Executors.newVirtualThreadPerTaskExecutor()</code> that atomically counts every lowercase stripped word via <code>counts.merge(w, 1, Integer::sum)</code>.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Replacing <code>counts.merge(...)</code> with <code>counts.put(w, counts.getOrDefault(w, 0) + 1)</code> causes race conditions and lost increments across the 20 concurrent batches!</li>
                  <li>Forgetting to normalize words with <code>s.strip().toLowerCase()</code> counts <code>"Java"</code> and <code>"java"</code> separately!</li>
                  <li>Returning <code>counts</code> outside <code>try (var exec = ...)</code> ensures all submitted tasks finish before returning—never read <code>counts</code> before the <code>try</code> block closes.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static Map<String, Integer> countWordsParallel(List<List<String>> batches) {
        ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();
        try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
            for (List<String> batch : batches) {
                exec.submit(() -> {
                    for (String s : batch) {
                        // STEP 1: normalize s (strip().toLowerCase()) and merge into counts atomically

                    }
                });
            }
        }
        return counts;
    }

    public static void main(String[] args) {
        var batches = List.of(List.of("Java", "code"), List.of("java", "21"));
        System.out.println(countWordsParallel(batches));
    }
}`,
            hints: [
              "Inside the inner loop over `batch`: normalize with `String w = s.strip().toLowerCase();`.",
              "Atomically increment using `counts.merge(w, 1, Integer::sum);` — because `try (var exec = ...)` auto-awaits all tasks before exiting, `counts` holds final totals safely."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        List<List<String>> batches = new ArrayList<>();
        for (int i = 0; i < 20; i++) batches.add(List.of("Java", "Scale", "java"));
        var res = Main.countWordsParallel(batches);
        check("java == 40, scale == 20", Integer.valueOf(40).equals(res.get("java")) && Integer.valueOf(20).equals(res.get("scale")), "{java=40, scale=20}", res);
    }
}`
          },
          {
            id: "u15-l1-ch2",
            shortTitle: "Async Pipeline",
            title: "Lab 15.1B: `CompletableFuture` Parallel Fetch & Combine",
            shortGoal: "Combine two concurrent `CompletableFuture` calls with `thenCombine` and fallback with `exceptionally`.",
            promptHtml: `
              <p>Implement <code>public static CompletableFuture&lt;String&gt; buildProfileSummary(Supplier&lt;String&gt; fetchName, Supplier&lt;Integer&gt; fetchScore)</code>:</p>
              <ul>
                <li>Run <code>fetchName</code> and <code>fetchScore</code> concurrently via <code>CompletableFuture.supplyAsync(...)</code>.</li>
                <li>Combine both with <code>.thenCombine(...)</code> into <code>"Name=" + name + ",Score=" + score</code>.</li>
                <li>Attach <code>.exceptionally(ex -&gt; "ERROR")</code> so failures recover cleanly.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>f1.join()</code> BEFORE <code>CompletableFuture.supplyAsync(fetchScore)</code> runs them sequentially instead of concurrently (and prevents <code>.exceptionally(...)</code> from catching exceptions thrown by <code>f1.join()</code>!).</li>
                  <li>Format must match exactly <code>"Name=" + name + ",Score=" + score</code> (no spaces after comma).</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.concurrent.*;
import java.util.function.Supplier;

public class Main {
    public static CompletableFuture<String> buildProfileSummary(Supplier<String> fetchName, Supplier<Integer> fetchScore) {
        // TODO: two supplyAsync calls -> thenCombine -> exceptionally
        return CompletableFuture.completedFuture("");
    }

    public static void main(String[] args) {
        System.out.println(buildProfileSummary(() -> "Ada", () -> 99).join());
    }
}`,
            hints: [
              "Launch both tasks immediately: `var f1 = CompletableFuture.supplyAsync(fetchName); var f2 = CompletableFuture.supplyAsync(fetchScore);`.",
              "Chain `return f1.thenCombine(f2, (name, score) -> \"Name=\" + name + \",Score=\" + score).exceptionally(ex -> \"ERROR\");`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        String ok = Main.buildProfileSummary(() -> "Ada", () -> 99).join();
        check("combined output", "Name=Ada,Score=99".equals(ok), "Name=Ada,Score=99", ok);
        String err = Main.buildProfileSummary(() -> { throw new RuntimeException("boom"); }, () -> 10).join();
        check("exceptionally -> ERROR", "ERROR".equals(err), "ERROR", err);
    }
}`
          }
        ]
      },
      {
        id: "u15-l2",
        code: "15.2",
        title: "Clean Multi-File OOP, Constructor DI & Design Patterns",
        summary: "Structure layered packages, decouple code with Constructor Dependency Injection and the Repository pattern, and apply Strategy & Builder.",
        objectives: [
          "Organize Java applications into `model/`, `repository/`, `service/`, and `exception/` layers",
          "Apply Constructor Injection to keep services testable without frameworks",
          "Implement Strategy and fluent Builder patterns cleanly"
        ],
        conceptHtml: `
          <h3>1. Layered Package Architecture</h3>
          <p><strong>The Problem / Why It Exists:</strong> Dumping SQL queries, HTTP parsing, and pricing math inside one giant 500-line controller class makes it impossible to swap databases, reuse pricing rules, or test logic without booting a full web server.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Real Java backends split responsibilities into four clean layers where outer layers depend on inner domain contracts:</p>
<pre><code>controller/  -&gt; translates HTTP JSON &lt;-&gt; record DTOs
service/     -&gt; enforces validation, transactions &amp; business rules
repository/  -&gt; saves &amp; loads domain models (interface + DB/memory impl)
model/ + exception/  -&gt; pure records &amp; domain error types</code></pre>
<pre><code class="language-java">// Clean boundary: repository holds storage details; service enforces business invariants
interface InvoiceRepo { void save(String id, double total); }</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Putting business validation (e.g., overdraft checks) inside database repositories or calling SQL directly from controllers. <em>Right:</em> Keep controllers thin, put business rules in services, and isolate persistence behind repository interfaces.</p>

          <h3>2. Dependency Injection (DI) &amp; The Repository Pattern</h3>
          <p><strong>The Problem / Why It Exists:</strong> If <code>BillingService</code> hardcodes <code>private final InvoiceRepo repo = new PostgresInvoiceRepo();</code> inside the class, every single unit test forces a live PostgreSQL database connection!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Accept dependencies through the <strong>constructor</strong> (<strong>Constructor DI</strong>) typed as interfaces! In production, <code>main()</code> or Spring injects <code>PostgresInvoiceRepo</code>; in fast tests, your test passes an <code>InMemoryInvoiceRepo</code> backed by a plain <code>HashMap</code>:</p>
<pre><code>Production:  new BillingService(new PostgresInvoiceRepo(), vipDiscount)
Unit Test:   new BillingService(new InMemoryInvoiceRepo(), amt -&gt; amt)  // 0ms, zero DB!</code></pre>
<pre><code class="language-java">class BillingService {
    private final InvoiceRepo repo;              // WHY: final guarantees initialized &amp; immutable!
    public BillingService(InvoiceRepo repo) {    // WHY: explicit dependency injected from outside
        this.repo = Objects.requireNonNull(repo);
    }
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Hardcoding <code>new ConcreteRepo()</code> inside services or relying on mutable setters/field injection where fields can stay <code>null</code> in tests. <em>Right:</em> Inject interfaces via constructor parameters into <code>private final</code> fields.</p>

          <h3>3. Strategy &amp; Builder Patterns</h3>
          <p><strong>The Problem / Why It Exists:</strong> Hardcoding <code>if (tier.equals("VIP")) ... else if ...</code> forces you to rewrite tested service code for every promo rule; meanwhile constructors with 6 parameters like <code>new Config(url, null, 5000, 0, true, false)</code> become unreadable bug magnets.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> The <strong>Strategy</strong> pattern passes interchangeable rules behind a 1-method interface (or lambda!). The <strong>Builder</strong> pattern separates step-by-step readable configuration from final invariant validation inside <code>build()</code>:</p>
<pre><code class="language-java">interface FeeStrategy { double feeFor(double amount); } // WHY: lambda-friendly Strategy interface
HttpConfig cfg = HttpConfig.builder("https://api.dev")
    .timeoutMs(2000).retries(3).build();                // WHY: named options + central validation</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Allowing half-built mutable config objects with public setters, or forgetting invariants inside <code>build()</code>. <em>Right:</em> Keep the target constructor <code>private</code> and validate every constraint inside <code>build()</code> before returning an immutable object.</p>
        `,
        examples: [
          {
            title: "Manual Constructor DI with Repository & Strategy",
            code: `import java.util.*;

interface DiscountStrategy { double apply(double amount); }
interface InvoiceRepo { void save(String id, double total); double find(String id); }

class InMemoryInvoiceRepo implements InvoiceRepo {
    private final Map<String, Double> db = new HashMap<>();
    @Override public void save(String id, double total) { db.put(id, total); }
    @Override public double find(String id) { return db.getOrDefault(id, 0.0); }
}

class BillingService {
    private final InvoiceRepo repo;
    private final DiscountStrategy discount;

    public BillingService(InvoiceRepo repo, DiscountStrategy discount) {
        this.repo = repo;
        this.discount = discount;
    }

    public double checkout(String id, double rawAmount) {
        double finalAmt = discount.apply(rawAmount);
        repo.save(id, finalAmt);
        return finalAmt;
    }
}

public class Main {
    public static void main(String[] args) {
        var repo = new InMemoryInvoiceRepo();
        var svc = new BillingService(repo, amt -> amt * 0.9); // 10% off strategy
        System.out.println("Charged: " + svc.checkout("INV-1", 100.0) + " stored=" + repo.find("INV-1"));
    }
}`,
            predictPrompt: "Why can `BillingService` work seamlessly with both an `InMemoryInvoiceRepo` in tests and a `JdbcInvoiceRepo` in production?",
            expectedOutput: "Charged: 90.0 stored=90.0",
            explanation: "Step 1: `Main` creates an `InMemoryInvoiceRepo` and injects both it and the lambda `DiscountStrategy` (`amt -> amt * 0.9`) into `BillingService` via its constructor. Step 2: `svc.checkout(\"INV-1\", 100.0)` delegates to `discount.apply(100.0)` -> `90.0`, saves `(\"INV-1\", 90.0)` in `repo`, and returns `90.0`. Step 3: `repo.find(\"INV-1\")` retrieves `90.0`, printing `Charged: 90.0 stored=90.0`—swap `InMemoryInvoiceRepo` for `JdbcInvoiceRepo` without editing a single line of `BillingService`."
          }
        ],
        questions: [
          {
            id: "u15-l2-q1",
            type: "mcq",
            prompt: "Why is Constructor Injection (`public UserService(UserRepo repo)`) preferred over creating `new SqlUserRepo()` inside `UserService`?",
            options: [
              "It runs 10x faster at runtime",
              "It decouples business logic from storage details, allows `final` fields, and lets tests inject fast in-memory/mock repos",
              "Java forbids `new` inside services",
              "It eliminates interfaces"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Runtime dispatch speed is essentially identical; the breakthrough is decoupling, immutability (`final` fields), and effortless unit testing.",
              "Correct! Constructor injection guarantees non-null `final` dependencies and effortless unit testing.",
              "Java certainly permits `new SqlUserRepo()` inside classes—it simply creates tight coupling that blocks swapping in test repositories.",
              "Constructor injection relies *directly* on programming to interfaces rather than eliminating them."
            ],
            explanation: "Constructor injection enforces explicit dependencies and clean unit testability."
          },
          {
            id: "u15-l2-q2",
            type: "mcq",
            prompt: "When is the **Builder** pattern most valuable compared to a 6-parameter constructor?",
            options: [
              "When a class has only 1 field",
              "When constructing immutable objects with several optional parameters or readable named configuration steps",
              "When you want mutable setters everywhere",
              "Only in `abstract` classes"
            ],
            answerIndex: 1,
            optionExplanations: [
              "For 1–3 required fields, a plain constructor or Java `record` is much simpler and cleaner than a Builder.",
              "Correct! Avoids telescoping constructors like `new Config(a, b, null, 0, true, null)`.",
              "Builders construct *immutable* objects whose fields stay `final` once `.build()` finishes (unlike JavaBean mutable setters).",
              "Builders work cleanly on normal concrete classes, records, and library types (`HttpRequest.newBuilder()`)."
            ],
            explanation: "Builders solve telescoping constructors and improve call-site readability."
          },
          {
            id: "u15-l2-q3",
            type: "mcq",
            prompt: "Which OOP design principle does the **Strategy** pattern (injecting a `FeePolicy` interface) directly uphold?",
            options: [
              "Open/Closed Principle — open for new strategies without modifying existing service code",
              "Eliminating all interfaces",
              "Replacing classes with `static` globals",
              "Avoiding polymorphism"
            ],
            answerIndex: 0,
            optionExplanations: [
              "Correct! Add new pricing/fee rules by supplying a new `FeePolicy` implementation (or lambda!) without editing the service.",
              "Strategy actively uses interfaces so different implementations remain swappable.",
              "Strategy passes explicit instances/lambdas via injection, avoiding mutable global state.",
              "Strategy is literally built around runtime polymorphism across a shared interface."
            ],
            explanation: "Strategy swaps algorithms cleanly through polymorphism."
          },
          {
            id: "u15-l2-q4",
            type: "blank",
            prompt: "In layered backend design, what layer name holds data-access interfaces/implementations that save and load domain models?",
            placeholder: "one word",
            acceptedAnswers: ["repository", "repositories", "dao"],
            caseSensitive: false,
            explanation: "The Repository layer encapsulates persistence behind domain-oriented methods (`findById`, `save`)."
          }
        ],
        challenges: [
          {
            id: "u15-l2-ch1",
            shortTitle: "DI Fee Service",
            title: "Lab 15.2A: Pluggable Fee Strategy & Repository Injection",
            shortGoal: "Wire `PaymentService` via Constructor DI using a `FeeStrategy` and `PaymentRepo`.",
            buildsOn: "Connects Unit 7",
            promptHtml: `
              <p>Complete <code>InMemoryPaymentRepo</code> and <code>PaymentService</code> using the guided Constructor DI template:</p>
              <ul>
                <li><code>record PaymentRecord(String id, double gross, double fee) {}</code></li>
                <li><code>interface FeeStrategy { double feeFor(double amount); }</code></li>
                <li><code>interface PaymentRepo { void save(PaymentRecord rec); Optional&lt;PaymentRecord&gt; findById(String id); }</code></li>
                <li><code>class InMemoryPaymentRepo implements PaymentRepo</code> backed by a <code>HashMap&lt;String, PaymentRecord&gt;</code></li>
                <li><code>class PaymentService</code> taking <code>(PaymentRepo repo, FeeStrategy strategy)</code> with <code>PaymentRecord process(String id, double amount)</code> (throw <code>IllegalArgumentException</code> if <code>amount &lt;= 0</code>, compute fee via strategy, save to repo, return record).</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Returning <code>null</code> from <code>findById</code> instead of <code>Optional.ofNullable(db.get(id))</code> crashes callers expecting an <code>Optional</code>!</li>
                  <li>Forgetting <code>if (amount &lt;= 0) throw new IllegalArgumentException(...)</code> fails validation tests (and might accidentally persist invalid records!).</li>
                  <li>Hardcoding a percentage like <code>amount * 0.03</code> instead of calling <code>strategy.feeFor(amount)</code> ignores the injected strategy!</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

record PaymentRecord(String id, double gross, double fee) {}
interface FeeStrategy { double feeFor(double amount); }
interface PaymentRepo {
    void save(PaymentRecord rec);
    Optional<PaymentRecord> findById(String id);
}

class InMemoryPaymentRepo implements PaymentRepo {
    private final Map<String, PaymentRecord> db = new HashMap<>();

    @Override
    public void save(PaymentRecord rec) {
        // STEP 1: store rec keyed by rec.id()
    }

    @Override
    public Optional<PaymentRecord> findById(String id) {
        // STEP 2: return Optional.ofNullable(db.get(id))
        return Optional.empty();
    }
}

class PaymentService {
    private final PaymentRepo repo;
    private final FeeStrategy strategy;

    public PaymentService(PaymentRepo repo, FeeStrategy strategy) {
        this.repo = repo;
        this.strategy = strategy;
    }

    public PaymentRecord process(String id, double amount) {
        // STEP 3: validate amount > 0, compute fee via strategy, save to repo, return PaymentRecord
        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        PaymentRepo repo = new InMemoryPaymentRepo();
        PaymentService svc = new PaymentService(repo, amt -> amt * 0.03);
        System.out.println(svc.process("TX-1", 200.0));
    }
}`,
            hints: [
              "In `InMemoryPaymentRepo`: `db.put(rec.id(), rec);` and `return Optional.ofNullable(db.get(id));`.",
              "In `PaymentService.process`: `if (amount <= 0) throw new IllegalArgumentException(\"Invalid amount\");` -> `PaymentRecord rec = new PaymentRecord(id, amount, strategy.feeFor(amount)); repo.save(rec); return rec;`."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        PaymentRepo repo = new InMemoryPaymentRepo();
        PaymentService svc = new PaymentService(repo, amt -> amt * 0.02 + 0.50);
        PaymentRecord r = svc.process("P1", 100.0);
        check("fee == 2.50 & saved in repo", Math.abs(r.fee() - 2.50) < 1e-9 && repo.findById("P1").isPresent(), "2.50 / saved", r.fee() + " / " + repo.findById("P1").isPresent());
        boolean threw = false;
        try { svc.process("P2", -10); } catch (IllegalArgumentException e) { threw = true; }
        check("negative rejects", threw, "IllegalArgumentException", threw);
    }
}`
          },
          {
            id: "u15-l2-ch2",
            shortTitle: "Immutable Builder",
            title: "Lab 15.2B: Fluent `HttpConfig` Builder with Validation",
            shortGoal: "Implement a fluent Builder producing an immutable config object validated inside `build()`.",
            promptHtml: `
              <p>Complete <code>class HttpConfig</code> with <code>private</code> constructor and static <code>Builder</code>:</p>
              <ul>
                <li>Required: <code>baseUrl</code> (passed to <code>HttpConfig.builder(String baseUrl)</code>)</li>
                <li>Optional defaults: <code>timeoutMs = 5000</code>, <code>retries = 0</code>, <code>followRedirects = true</code></li>
                <li>Fluent methods: <code>timeoutMs(int)</code>, <code>retries(int)</code>, <code>followRedirects(boolean)</code>, and <code>build()</code> (throw <code>IllegalArgumentException</code> if <code>baseUrl == null || baseUrl.isBlank() || timeoutMs &lt;= 0 || retries &lt; 0</code>).</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Returning <code>void</code> instead of <code>Builder</code> (<code>return this;</code>) breaks fluent method chaining <code>.timeoutMs(1500).retries(2).build()</code>!</li>
                  <li>Calling <code>baseUrl.isBlank()</code> before <code>baseUrl == null</code> causes <code>NullPointerException</code> when URL is null.</li>
                  <li>Allowing <code>retries == 0</code> is valid (<code>retries &lt; 0</code> is invalid), whereas <code>timeoutMs &lt;= 0</code> (<code>0</code> ms) must throw!</li>
                </ul>
              </div>
            `,
            starterCode: `class HttpConfig {
    private final String baseUrl;
    private final int timeoutMs;
    private final int retries;
    private final boolean followRedirects;

    private HttpConfig(Builder b) {
        this.baseUrl = b.baseUrl;
        this.timeoutMs = b.timeoutMs;
        this.retries = b.retries;
        this.followRedirects = b.followRedirects;
    }

    public String getBaseUrl() { return baseUrl; }
    public int getTimeoutMs() { return timeoutMs; }
    public int getRetries() { return retries; }
    public boolean isFollowRedirects() { return followRedirects; }

    public static Builder builder(String baseUrl) { return new Builder(baseUrl); }

    public static class Builder {
        private final String baseUrl;
        private int timeoutMs = 5000;
        private int retries = 0;
        private boolean followRedirects = true;

        public Builder(String baseUrl) { this.baseUrl = baseUrl; }
        // TODO: fluent timeoutMs, retries, followRedirects, and validated build()
    }
}

public class Main {
    public static void main(String[] args) {
        HttpConfig cfg = HttpConfig.builder("https://api.dev").timeoutMs(2000).retries(3).build();
        System.out.println(cfg.getBaseUrl() + " timeout=" + cfg.getTimeoutMs());
    }
}`,
            hints: [
              "Each fluent setter assigns the field and returns `this` (e.g. `public Builder timeoutMs(int ms) { this.timeoutMs = ms; return this; }`).",
              "Inside `build()`: validate `if (baseUrl == null || baseUrl.isBlank() || timeoutMs <= 0 || retries < 0) throw new IllegalArgumentException(\"Invalid HttpConfig\"); return new HttpConfig(this);`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        HttpConfig c = HttpConfig.builder("https://api.dev").timeoutMs(1500).retries(2).followRedirects(false).build();
        check("builder fields set", "https://api.dev".equals(c.getBaseUrl()) && c.getTimeoutMs() == 1500 && c.getRetries() == 2 && !c.isFollowRedirects(), "1500/2/false", c.getTimeoutMs() + "/" + c.getRetries() + "/" + c.isFollowRedirects());
        boolean threw = false;
        try { HttpConfig.builder("  ").build(); } catch (IllegalArgumentException e) { threw = true; }
        check("blank url throws", threw, "IllegalArgumentException", threw);
    }
}`
          }
        ]
      },
      {
        id: "u15-l3",
        code: "15.3",
        title: "Backend & Spring Boot Mental Model (OOP to REST APIs)",
        summary: "Map core Java constructs directly to Spring Boot annotations, REST DTOs, `@Transactional` ACID rollbacks, global exception mapping, and JDBC `PreparedStatement`.",
        objectives: [
          "Trace a REST request through Controller -> Service -> Repository",
          "Enforce idempotency and atomic rollback semantics (`@Transactional`)",
          "Prevent SQL injection with JDBC `PreparedStatement` parameters"
        ],
        conceptHtml: `
          <h3>1. How Spring Boot Maps Directly to Core Java</h3>
          <p><strong>The Problem / Why It Exists:</strong> Seeing annotations like <code>@RestController</code>, <code>@Service</code>, and <code>@Transactional</code> for the first time can make Spring Boot feel like mysterious magic disconnected from the Java you learned.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Spring Boot is simply automating the exact Constructor DI, <code>record</code> DTOs, interfaces, and try/catch transaction patterns you already know from Units 11–15:</p>
          <div class="table-wrap">
            <table class="concept-table">
              <thead><tr><th>Backend Concept</th><th>Spring Annotation</th><th>What It Actually Is in Java</th></tr></thead>
              <tbody>
                <tr><td>HTTP Endpoint</td><td><code>@RestController</code> / <code>@PostMapping</code></td><td>Dispatches HTTP JSON into <code>record</code> DTO parameters &amp; maps return DTOs to JSON</td></tr>
                <tr><td>Business Logic</td><td><code>@Service</code></td><td>Singleton service wired via <strong>Constructor DI</strong></td></tr>
                <tr><td>Database Layer</td><td><code>@Repository</code></td><td>Interface implemented over JDBC / JPA</td></tr>
                <tr><td>Error Handling</td><td><code>@RestControllerAdvice</code></td><td>Central <code>switch</code>/handler turning Java exceptions into <code>400/404/409</code> HTTP responses</td></tr>
                <tr><td>ACID Transactions</td><td><code>@Transactional</code></td><td>Wraps method in DB <code>BEGIN ... COMMIT</code> (or <code>ROLLBACK</code> on <code>RuntimeException</code>)</td></tr>
              </tbody>
            </table>
          </div>
<pre><code class="language-java">// Plain-Java mental model of @RestControllerAdvice:
static HttpRes mapError(RuntimeException ex) {
    return switch (ex) {                         // WHY: centralizes HTTP status mapping
        case NotFoundException e -&gt; new HttpRes(404, e.getMessage());
        default -&gt; new HttpRes(500, "Server error");
    };
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Catching and swallowing a <code>RuntimeException</code> inside a <code>@Transactional</code> method (if no unchecked exception escapes the proxy wrapper, Spring assumes success and <strong>commits</strong> half-finished changes!). <em>Right:</em> Let unchecked exceptions bubble out to trigger rollback, and translate them cleanly at the controller/advice boundary.</p>

          <h3>2. Idempotency Keys &amp; SQL Injection Safety</h3>
          <p><strong>The Problem / Why It Exists:</strong> Two classic production disasters happen on payment/login endpoints: (1) a user hits Submit twice on spotty Wi-Fi and gets charged twice; (2) building SQL with string concatenation lets an attacker type <code>' OR '1'='1</code> to dump or wipe your database!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Store processed <strong>idempotency keys</strong> -> receipts so retries replay the saved receipt without re-running the charge; and bind SQL parameters through JDBC <code>PreparedStatement</code> placeholders (<code>?</code>) so the database NEVER confuses user text with SQL keywords:</p>
<pre><code>Idempotency: POST {key:"k1", $50} -&gt; 1st call executes &amp; stores receipts["k1"] = "OK:$50"
                                  -&gt; Retry {key:"k1"} sees receipts["k1"] -&gt; returns "OK:$50" (0 extra charge!)

PreparedStatement: "SELECT * FROM users WHERE email = ?" + ps.setString(1, input)
  DB treats input purely as literal string data, NOT executable SQL!</code></pre>
<pre><code class="language-java">if (receipts.containsKey(idempotencyKey)) {
    return receipts.get(idempotencyKey);       // WHY: safe retry without double charging!
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Building queries with <code>"WHERE name = '" + name + "'"</code>, or checking validation/debiting money <em>before</em> checking the idempotency cache. <em>Right:</em> Check the idempotency key FIRST, validate inputs BEFORE mutating balances, and always parameterize SQL with <code>PreparedStatement</code>.</p>
        `,
        examples: [
          {
            title: "Pure-Java Simulation of Controller Advice Exception Mapping",
            code: `import java.util.*;

record HttpRes(int status, String body) {}
class NotFoundException extends RuntimeException { NotFoundException(String m) { super(m); } }
class ConflictException extends RuntimeException { ConflictException(String m) { super(m); } }

public class Main {
    static HttpRes handleError(RuntimeException ex) {
        return switch (ex) {
            case NotFoundException e -> new HttpRes(404, e.getMessage());
            case ConflictException e -> new HttpRes(409, e.getMessage());
            case IllegalArgumentException e -> new HttpRes(400, e.getMessage());
            default -> new HttpRes(500, "Internal Server Error");
        };
    }

    public static void main(String[] args) {
        System.out.println(handleError(new NotFoundException("Order #9 not found")));
        System.out.println(handleError(new ConflictException("Duplicate idempotency key")));
    }
}`,
            predictPrompt: "Notice how Java 21 pattern-matching `switch` models `@RestControllerAdvice` cleanly—what status codes print?",
            expectedOutput: "HttpRes[status=404, body=Order #9 not found]\nHttpRes[status=409, body=Duplicate idempotency key]",
            explanation: "Step 1: `handleError(new NotFoundException(\"Order #9 not found\"))` evaluates the Java 21 pattern-matching `switch`, matching `case NotFoundException e` and constructing `HttpRes[status=404, body=Order #9 not found]`. Step 2: `handleError(new ConflictException(\"Duplicate idempotency key\"))` skips `NotFoundException` and matches `case ConflictException e`, producing `HttpRes[status=409, body=Duplicate idempotency key]`—mirroring Spring's `@RestControllerAdvice`."
          }
        ],
        questions: [
          {
            id: "u15-l3-q1",
            type: "mcq",
            prompt: "Why does `String sql = \"SELECT * FROM users WHERE name = '\" + name + \"'\";` create a critical **SQL Injection** vulnerability?",
            options: [
              "String concatenation is slow",
              "An attacker passing `' OR '1'='1` alters the SQL syntax itself; use `PreparedStatement` with `?` placeholders (`ps.setString(1, name)`)",
              "`SELECT *` fails to compile in JDBC",
              "`Statement` only supports `INSERT`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "String concatenation speed isn't the critical problem—letting untrusted text rewrite SQL grammar is a severe security vulnerability.",
              "Correct! `PreparedStatement` separates SQL structure from bound parameter data, neutralizing SQL injection.",
              "`SELECT *` compiles fine in Java as an ordinary `String`; SQL syntax is evaluated at runtime by the database engine.",
              "`Statement` supports `SELECT`, `INSERT`, `UPDATE`, and `DELETE`—the flaw is unparameterized string concatenation."
            ],
            explanation: "Always bind untrusted parameters via `PreparedStatement` (`?` placeholders)."
          },
          {
            id: "u15-l3-q2",
            type: "mcq",
            prompt: "In Spring's `@Transactional`, if step 1 (debit sender) succeeds and step 2 (credit receiver) throws a `RuntimeException`, what happens?",
            options: [
              "Step 1 stays committed while Step 2 fails, losing money",
              "The entire transaction **rolls back**, leaving both accounts unchanged (Atomicity)",
              "Spring retries step 2 infinitely",
              "JVM exits"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Without `@Transactional`, Step 1 *would* stay committed (losing money!), which is the exact partial-failure bug `@Transactional` solves!",
              "Correct! Unchecked exceptions trigger automatic transaction rollback.",
              "Spring `@Transactional` rolls back cleanly rather than silently retrying failed SQL statements.",
              "The JVM catches/propagates the exception cleanly after rolling back the database transaction—it does not exit."
            ],
            explanation: "ACID transactions guarantee all-or-nothing persistence across multi-step operations."
          },
          {
            id: "u15-l3-q3",
            type: "mcq",
            prompt: "What is the purpose of an **idempotency key** on a `POST /transfers` payment API?",
            options: [
              "Encrypts the credit card number",
              "Ensures retrying the same request after a timeout executes the payment at most ONCE and returns the original receipt",
              "Compresses JSON",
              "Replaces authentication"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Card encryption in transit uses HTTPS/TLS (and tokenization at payment processors)—not idempotency keys.",
              "Correct! Deduplicating by `idempotencyKey` prevents duplicate charges on client retries.",
              "HTTP payload compression uses headers like `Content-Encoding: gzip`, unrelated to idempotency keys.",
              "Authentication uses tokens/API keys (`Authorization` header), whereas idempotency keys prevent duplicate side effects."
            ],
            explanation: "Idempotency keys make retryable financial APIs safe against duplicate execution."
          },
          {
            id: "u15-l3-q4",
            type: "blank",
            prompt: "Which Spring Boot annotation marks the layer responsible for mapping HTTP endpoints (like `@GetMapping`) to service calls and JSON DTOs?",
            placeholder: "@...",
            acceptedAnswers: ["@RestController", "RestController"],
            explanation: "`@RestController` handles HTTP request routing and JSON serialization."
          }
        ],
        challenges: [
          {
            id: "u15-l3-ch1",
            shortTitle: "Idempotent Transfer",
            title: "Lab 15.3A: In-Memory Idempotent Transfer Service with Rollback",
            shortGoal: "Enforce atomic balance transfers, insufficient-funds rollback, and idempotency key deduplication.",
            buildsOn: "Connects Unit 10 & 14",
            promptHtml: `
              <p>Complete <code>class TransferService</code> using the guided atomic-transfer template:</p>
              <ul>
                <li><code>void createAccount(String id, long cents)</code></li>
                <li><code>long getBalance(String id)</code></li>
                <li><code>String transfer(String idempotencyKey, String fromId, String toId, long cents)</code>:
                  <ul>
                    <li>If <code>idempotencyKey</code> was already processed, immediately return the stored receipt string without moving money again!</li>
                    <li>Validate <code>cents &gt; 0</code>, both accounts exist, <code>!fromId.equals(toId)</code>, and sender has <code>&gt;= cents</code> (throw <code>IllegalArgumentException</code> / <code>IllegalStateException</code> cleanly BEFORE mutating balances!).</li>
                    <li>Debit <code>fromId</code>, credit <code>toId</code>, save receipt <code>"OK:" + fromId + "-&gt;" + toId + ":" + cents</code> under <code>idempotencyKey</code>, and return it.</li>
                  </ul>
                </li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Debiting <code>fromId</code> BEFORE checking <code>balances.containsKey(toId)</code> or throwing on overdraft leaves partial balances corrupted! Validate ALL preconditions before any <code>balances.put(...)</code>!</li>
                  <li>Checking <code>idempotencyKey</code> AFTER mutating balances double-charges on retries!</li>
                  <li>Verify receipt format matches <code>"OK:A-&gt;B:300"</code> with no spaces.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

class TransferService {
    private final Map<String, Long> balances = new HashMap<>();
    private final Map<String, String> receipts = new HashMap<>();

    public void createAccount(String id, long cents) { balances.put(id, cents); }
    public long getBalance(String id) { return balances.getOrDefault(id, 0L); }

    public String transfer(String idempotencyKey, String fromId, String toId, long cents) {
        // STEP 1: if receipts already contains idempotencyKey, return cached receipt immediately

        // STEP 2: validate cents > 0, both accounts exist, !fromId.equals(toId), and from balance >= cents

        // STEP 3: debit fromId, credit toId, save and return "OK:" + fromId + "->" + toId + ":" + cents
        return "";
    }
}

public class Main {
    public static void main(String[] args) {
        var svc = new TransferService();
        svc.createAccount("A", 1000);
        svc.createAccount("B", 200);
        System.out.println(svc.transfer("k1", "A", "B", 300));
        System.out.println(svc.transfer("k1", "A", "B", 300));
        System.out.println("A=" + svc.getBalance("A") + " B=" + svc.getBalance("B"));
    }
}`,
            hints: [
              "Start with `if (receipts.containsKey(idempotencyKey)) return receipts.get(idempotencyKey);` before doing any validation or mutation.",
              "Validate `if (cents <= 0 || !balances.containsKey(fromId) || !balances.containsKey(toId) || fromId.equals(toId)) throw new IllegalArgumentException();` and `if (balances.get(fromId) < cents) throw new IllegalStateException();`, then update both balances and store the receipt."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var svc = new TransferService();
        svc.createAccount("A", 1000);
        svc.createAccount("B", 200);
        String r1 = svc.transfer("k1", "A", "B", 300);
        String r2 = svc.transfer("k1", "A", "B", 300);
        check("idempotent retry moves money once", "OK:A->B:300".equals(r1) && r1.equals(r2) && svc.getBalance("A") == 700 && svc.getBalance("B") == 500, "700/500", svc.getBalance("A") + "/" + svc.getBalance("B"));
        boolean failed = false;
        try { svc.transfer("k2", "A", "B", 5000); } catch (RuntimeException e) { failed = true; }
        check("overdraft rolls back cleanly", failed && svc.getBalance("A") == 700 && svc.getBalance("B") == 500, "700/500", svc.getBalance("A") + "/" + svc.getBalance("B"));
    }
}`
          },
          {
            id: "u15-l3-ch2",
            shortTitle: "REST Router Sim",
            title: "Lab 15.3B: Simulated REST Router & Global Exception Mapper",
            shortGoal: "Route `Req` records to handlers and translate domain exceptions into HTTP status codes via Java 21 `switch`.",
            buildsOn: "Connects Unit 12",
            promptHtml: `
              <p>Complete <code>MiniApiController.dispatch(ApiReq req)</code> returning <code>ApiRes(int status, String body)</code>:</p>
              <ul>
                <li>Wrap routing in <code>try { ... } catch (RuntimeException ex) { ... }</code> using a Java 21 pattern-matching <code>switch (ex)</code>: <code>NotFoundEx -&gt; 404</code>, <code>IllegalArgumentException -&gt; 400</code>, <code>default -&gt; 500</code>.</li>
                <li><code>"GET"</code> + <code>"/users/" + id</code>: look up <code>users.get(id)</code>; if missing throw <code>NotFoundEx</code>, else <code>200</code> with name.</li>
                <li><code>"POST"</code> + <code>"/users"</code>: if <code>req.body() == null || req.body().isBlank()</code> throw <code>IllegalArgumentException</code>; else return <code>201</code> with <code>"CREATED:" + req.body().strip()</code>.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Returning <code>new ApiRes(404, ...)</code> inside <code>try</code> instead of throwing <code>NotFoundEx</code> works for status 404, yet exercises the wrong path—throwing <code>NotFoundEx</code> lets your central <code>catch</code> advice handle ALL error mapping uniformly!</li>
                  <li>Forgetting <code>req.body().strip()</code> on <code>" Linus "</code> leaves spaces in <code>"CREATED: Linus "</code> instead of <code>"CREATED:Linus"</code>!</li>
                  <li>Check <code>req.path().substring("/users/".length())</code> (length 7) cleanly to extract the ID.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

record ApiReq(String method, String path, String body) {}
record ApiRes(int status, String body) {}
class NotFoundEx extends RuntimeException { NotFoundEx(String m) { super(m); } }

class MiniApiController {
    private final Map<String, String> users = Map.of("1", "Ada", "2", "Grace");

    public ApiRes dispatch(ApiReq req) {
        try {
            // TODO: handle GET /users/{id} and POST /users
            return new ApiRes(404, "Route not found");
        } catch (RuntimeException ex) {
            // TODO: switch(ex) mapping NotFoundEx -> 404, IllegalArgumentException -> 400, default -> 500
            return new ApiRes(500, "Error");
        }
    }
}

public class Main {
    public static void main(String[] args) {
        var api = new MiniApiController();
        System.out.println(api.dispatch(new ApiReq("GET", "/users/1", "")));
        System.out.println(api.dispatch(new ApiReq("GET", "/users/99", "")));
        System.out.println(api.dispatch(new ApiReq("POST", "/users", "  ")));
    }
}`,
            hints: [
              "For `GET /users/...`: `if (\"GET\".equals(req.method()) && req.path().startsWith(\"/users/\")) { String u = users.get(req.path().substring(7)); if (u == null) throw new NotFoundEx(\"User not found\"); return new ApiRes(200, u); }`.",
              "Inside `catch (RuntimeException ex)`: `return switch (ex) { case NotFoundEx e -> new ApiRes(404, e.getMessage()); case IllegalArgumentException e -> new ApiRes(400, e.getMessage()); default -> new ApiRes(500, \"Internal error\"); };`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var api = new MiniApiController();
        check("GET /users/1 -> 200 Ada", api.dispatch(new ApiReq("GET", "/users/1", "")).equals(new ApiRes(200, "Ada")), "200 Ada", api.dispatch(new ApiReq("GET", "/users/1", "")));
        check("GET /users/99 -> 404", api.dispatch(new ApiReq("GET", "/users/99", "")).status() == 404, 404, api.dispatch(new ApiReq("GET", "/users/99", "")).status());
        check("POST /users blank -> 400", api.dispatch(new ApiReq("POST", "/users", "  ")).status() == 400, 400, api.dispatch(new ApiReq("POST", "/users", "  ")).status());
        check("POST /users Linus -> 201", api.dispatch(new ApiReq("POST", "/users", " Linus ")).equals(new ApiRes(201, "CREATED:Linus")), "201 CREATED:Linus", api.dispatch(new ApiReq("POST", "/users", " Linus ")));
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u15-capstone",
      title: "Unit 15 Capstone: Concurrency & Backend Architecture",
      summary: "Synthesize thread-safe `ConcurrentHashMap`, `CompletableFuture`, Constructor DI, Idempotency, and Java 21 DTO records.",
      objectives: [
        "Eliminate race conditions and deadlocks in concurrent backend services",
        "Wire layered OOP components cleanly via interfaces and Constructor DI",
        "Build a Mini Order-Processing Backend Simulator"
      ],
      questions: [
        {
          id: "u15-cap-q1",
          type: "mcq",
          prompt: "A Spring-style `@Service` processes concurrent `POST /orders` requests with idempotency keys using a `HashMap` without synchronization. What two bugs does this introduce?",
          options: [
            "Compile error + `StackOverflowError`",
            "Non-thread-safe `HashMap` corruption/races AND check-then-act duplicate orders (fix with `ConcurrentHashMap.putIfAbsent` or `computeIfAbsent`)",
            "SQL injection + `BigDecimal` scale loss",
            "Deadlock only"
          ],
          answerIndex: 1,
          optionExplanations: [
            "Using an unsynchronized `HashMap` across concurrent threads compiles without warnings—bugs appear randomly at runtime under concurrent load.",
            "Correct! Concurrent requests need `ConcurrentHashMap` AND atomic `putIfAbsent` / `computeIfAbsent`.",
            "SQL injection comes from string concatenation in SQL statements, and `BigDecimal` scale loss comes from `.equals()`—neither applies to in-memory `HashMap` idempotency caches.",
            "`HashMap` has no internal locks so it causes data corruption and duplicate inserts rather than deadlocks."
          ],
          explanation: "Concurrent idempotency caches require `ConcurrentHashMap` + atomic insertion (`putIfAbsent`/`compute`)."
        },
        {
          id: "u15-cap-q2",
          type: "blank",
          prompt: "To prevent circular-wait deadlocks when acquiring two `ReentrantLock`s on objects `a` and `b`, what technique ensures both threads lock in the same order?",
          placeholder: "two words (e.g., lock ...)",
          acceptedAnswers: ["lock ordering", "global ordering", "ordered locking", "canonical ordering"],
          caseSensitive: false,
          explanation: "Consistent global lock ordering prevents circular wait—making deadlocks impossible."
        }
      ],
      challenge: {
        id: "u15-cap-ch",
        shortTitle: "Order Backend Sim",
        title: "Unit 15 Capstone Lab: Concurrent Order-Processing Backend Simulator",
        shortGoal: "Combine `record` DTOs, `OrderRepo` Constructor DI, `ConcurrentHashMap` idempotency, and `CompletableFuture` batch execution.",
        promptHtml: `
          <p>Build a complete mini backend in <code>Main</code>:</p>
          <ul>
            <li><code>record OrderReq(String idempotencyKey, String sku, int qty) {}</code></li>
            <li><code>record OrderRes(String orderId, String sku, int totalCents) {}</code></li>
            <li><code>interface OrderRepo { OrderRes getOrCreate(String key, Supplier&lt;OrderRes&gt; creator); }</code></li>
            <li><code>class ConcurrentOrderRepo implements OrderRepo</code> backed by <code>ConcurrentHashMap&lt;String, OrderRes&gt;</code> using <code>computeIfAbsent(key, k -&gt; creator.get())</code>!</li>
            <li><code>class OrderService</code> taking <code>(OrderRepo repo, int unitPriceCents)</code> via Constructor DI:
              <ul>
                <li><code>OrderRes placeOrder(OrderReq req)</code>: validate <code>req.qty() &gt; 0</code> and non-blank key/sku (else throw <code>IllegalArgumentException</code>), then call <code>repo.getOrCreate(...)</code> generating sequential IDs with <code>AtomicInteger</code> (<code>"ORD-" + seq.incrementAndGet()</code>).</li>
                <li><code>List&lt;OrderRes&gt; placeBatchAsync(List&lt;OrderReq&gt; reqs)</code>: submit each <code>placeOrder</code> via <code>CompletableFuture.supplyAsync(..., exec)</code> on <code>Executors.newVirtualThreadPerTaskExecutor()</code> and return results in order!</li>
              </ul>
            </li>
          </ul>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Generating the order ID inside <code>computeIfAbsent</code> lazily (inside the <code>Supplier</code>) ensures duplicate retries don't needlessly burn sequence numbers—and MUST happen inside <code>getOrCreate</code>!</li>
              <li>Validating <code>req == null || req.qty() &lt;= 0 || req.idempotencyKey() == null || req.idempotencyKey().isBlank() || req.sku() == null || req.sku().isBlank()</code> prevents bad entries from entering the repo cache!</li>
              <li>Wait for all virtual-thread tasks by collecting <code>List&lt;CompletableFuture&lt;OrderRes&gt;&gt;</code> inside <code>try (var exec = ...)</code>, then joining in list order.</li>
            </ul>
          </div>
        `,
        starterCode: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Supplier;

record OrderReq(String idempotencyKey, String sku, int qty) {}
record OrderRes(String orderId, String sku, int totalCents) {}

interface OrderRepo {
    OrderRes getOrCreate(String key, Supplier<OrderRes> creator);
}

class ConcurrentOrderRepo implements OrderRepo {
    private final ConcurrentHashMap<String, OrderRes> store = new ConcurrentHashMap<>();

    @Override
    public OrderRes getOrCreate(String key, Supplier<OrderRes> creator) {
        // TODO: atomic store.computeIfAbsent
        return null;
    }
}

class OrderService {
    private final OrderRepo repo;
    private final int unitPriceCents;
    private final AtomicInteger seq = new AtomicInteger(0);

    public OrderService(OrderRepo repo, int unitPriceCents) {
        this.repo = repo;
        this.unitPriceCents = unitPriceCents;
    }

    public OrderRes placeOrder(OrderReq req) {
        // TODO: validate req, call repo.getOrCreate(...)
        return null;
    }

    public List<OrderRes> placeBatchAsync(List<OrderReq> reqs) {
        // TODO: submit placeOrder via CompletableFuture.supplyAsync on virtual threads and join in order
        return List.of();
    }
}

public class Main {
    public static void main(String[] args) {
        OrderRepo repo = new ConcurrentOrderRepo();
        OrderService svc = new OrderService(repo, 500);
        var batch = List.of(
            new OrderReq("k1", "BOOK", 2),
            new OrderReq("k1", "BOOK", 2),
            new OrderReq("k2", "PEN", 3)
        );
        System.out.println(svc.placeBatchAsync(batch));
    }
}`,
        hints: [
          "In `ConcurrentOrderRepo`: `return store.computeIfAbsent(key, k -> creator.get());`",
          "In `placeBatchAsync`: collect `List<CompletableFuture<OrderRes>>` inside `try (var exec = Executors.newVirtualThreadPerTaskExecutor())` and map `.map(CompletableFuture::join).toList()`."
        ],
        testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        OrderRepo repo = new ConcurrentOrderRepo();
        OrderService svc = new OrderService(repo, 500);
        var res = svc.placeBatchAsync(List.of(
            new OrderReq("k1", "BOOK", 2),
            new OrderReq("k1", "BOOK", 2),
            new OrderReq("k2", "PEN", 3)
        ));
        check("k1 idempotent same orderId & total 1000", res.size() == 3 && res.get(0).equals(res.get(1)) && res.get(0).totalCents() == 1000, "same ORD / 1000", res.get(0) + " vs " + res.get(1));
        check("k2 distinct order & total 1500", !res.get(2).orderId().equals(res.get(0).orderId()) && res.get(2).totalCents() == 1500, "distinct / 1500", res.get(2));
        boolean threw = false;
        try { svc.placeOrder(new OrderReq("k3", "PEN", 0)); } catch (IllegalArgumentException e) { threw = true; }
        check("qty 0 throws IllegalArgumentException", threw, "IllegalArgumentException", threw);
    }
}`
      }
    }
  }
);