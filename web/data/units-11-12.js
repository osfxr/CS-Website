window.JAVA21_UNITS = window.JAVA21_UNITS || [];

window.JAVA21_UNITS.push(
  // =========================================================================
  // UNIT 11: GENERICS, FUNCTIONAL JAVA & STREAM PIPELINES
  // =========================================================================
  {
    id: "u11",
    number: 11,
    title: "Generics, Lambdas & Stream Pipelines",
    flashcards: [
      {
        id: "fc-u11-1",
        front: "Explain PECS (Producer Extends, Consumer Super) in Java Generics.",
        back: "Use `? extends T` when reading `T` values out of a structure (producer); use `? super T` when writing `T` values into a structure (consumer)."
      },
      {
        id: "fc-u11-2",
        front: "What makes an interface a `@FunctionalInterface`, and what are Java's 4 core functional interfaces?",
        back: "It has exactly ONE abstract method. Core 4 in `java.util.function`: `Predicate<T>` (`T -> boolean`), `Function<T, R>` (`T -> R`), `Consumer<T>` (`T -> void`), `Supplier<T>` (`() -> T`)."
      },
      {
        id: "fc-u11-3",
        front: "Contrast `map` vs `flatMap` in Java Streams.",
        back: "`map` transforms each element 1-to-1; `flatMap` transforms each element into a `Stream` and flattens all inner streams into one single stream."
      }
    ],
    lessons: [
      {
        id: "u11-l1",
        code: "11.1",
        title: "Generics, Type Erasure & Wildcards (`PECS`)",
        summary: "Write reusable type-safe generic containers and methods, understand why generics are invariant, and apply `? extends` / `? super`.",
        objectives: [
          "Write generic classes `<T>` and bounded generic methods `<T extends Comparable<T>>`",
          "Explain why `List<Integer>` is NOT a subtype of `List<Number>`",
          "Apply PECS (`? extends` vs `? super`) on collection APIs"
        ],
        conceptHtml: `
          <h3>1. Compile-Time Type Safety &amp; Type Erasure</h3>
          <p><strong>The Problem / Why It Exists:</strong> Before Java 5 generics, <code>ArrayList</code> held plain <code>Object</code>s—so accidentally adding an <code>Integer</code> to a list of usernames compiled silently and exploded much later at runtime with <code>ClassCastException</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Generics (<code>&lt;T&gt;</code>) give the compiler a type blueprint during compilation. At compile time, the compiler verifies every insert and invisibly inserts casts where you read elements. Afterward, Java performs <strong>type erasure</strong>: bytecode erases <code>&lt;T&gt;</code> to <code>Object</code> (or its upper bound like <code>Comparable</code>) so older JVMs stay compatible:</p>
<pre><code>Source Code:  List&lt;String&gt; names = new ArrayList&lt;&gt;();  String s = names.get(0);
After Erasure: List names = new ArrayList();             String s = (String) names.get(0);</code></pre>
<pre><code class="language-java">static &lt;T extends Comparable&lt;T&gt;&gt; T maxOf(List&lt;T&gt; items) {
    T best = items.getFirst();
    for (T item : items) {
        if (item.compareTo(best) &gt; 0) best = item; // WHY: upper bound guarantees compareTo exists
    }
    return best;
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>new T()</code> or <code>new T[10]</code> inside a generic class (fails to compile because <code>T</code> is erased at runtime!). <em>Right:</em> Use <code>new ArrayList&lt;T&gt;()</code>, pass a factory <code>Supplier&lt;T&gt;</code>, or require concrete elements from callers.</p>

          <h3>2. Invariance vs. Wildcards (<code>PECS</code>: Producer Extends, Consumer Super)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Intuitively you might expect <code>List&lt;Integer&gt;</code> to count as a subtype of <code>List&lt;Number&gt;</code>. Java forbids that! Why? If <code>List&lt;Number&gt; nums = ints;</code> compiled, you could call <code>nums.add(3.14)</code> and sneak a <code>Double</code> into an <code>Integer</code> list!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Because generics are <strong>invariant</strong>, use wildcards to express what your method actually does—remember <strong>PECS</strong>:</p>
<pre><code>Producer Extends (? extends T): method ONLY READS T values out  -&gt; accepts List&lt;Integer&gt;, List&lt;Double&gt;
Consumer Super   (? super T)  : method WRITES T values in      -&gt; accepts List&lt;Integer&gt;, List&lt;Number&gt;, List&lt;Object&gt;</code></pre>
<pre><code class="language-java">static &lt;T&gt; void copyAll(List&lt;? extends T&gt; src, List&lt;? super T&gt; dst) {
    for (T item : src) {  // WHY: src produces T (or subtype of T) safely
        dst.add(item);    // WHY: dst accepts T (Wait: dst can't be read as T, only written!)
    }
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Trying to call <code>src.add(item)</code> on a <code>List&lt;? extends Number&gt;</code> (compile error—Java doesn't know whether <code>src</code> is actually <code>List&lt;Integer&gt;</code> or <code>List&lt;Double&gt;</code>!). <em>Right:</em> Read from <code>? extends T</code>, write into <code>? super T</code>, and use exact <code>List&lt;T&gt;</code> only when you do both.</p>
        `,
        examples: [
          {
            title: "Generic `Pair<A, B>`, Bounded `maxOf`, and PECS Copy",
            code: `import java.util.*;

public class Main {
    static <T extends Comparable<T>> T maxOf(List<T> items) {
        T best = items.getFirst();
        for (T item : items) {
            if (item.compareTo(best) > 0) best = item;
        }
        return best;
    }

    static <T> void copyAll(List<? extends T> src, List<? super T> dst) {
        for (T item : src) dst.add(item);
    }

    public static void main(String[] args) {
        System.out.println("Max word: " + maxOf(List.of("alpha", "zeta", "beta")));
        List<Integer> ints = List.of(10, 20, 30);
        List<Number> nums = new ArrayList<>();
        copyAll(ints, nums);
        System.out.println("Copied into List<Number>: " + nums);
    }
}`,
            predictPrompt: "Why does `copyAll(ints, nums)` compile even though `ints` is `List<Integer>` and `nums` is `List<Number>`?",
            expectedOutput: "Max word: zeta\nCopied into List<Number>: [10, 20, 30]",
            explanation: "Step 1: Calling `maxOf(List.of(\"alpha\", \"zeta\", \"beta\"))` binds `T = String` (which implements `Comparable<String>`). Starting with `best = \"alpha\"`, `\"zeta\".compareTo(\"alpha\") > 0` updates `best = \"zeta\"`, then `\"beta\".compareTo(\"zeta\") < 0` keeps `\"zeta\"`. Step 2: Calling `copyAll(ints, nums)` lets the compiler infer `T = Number`: `List<Integer>` matches producer `List<? extends Number>` (`Integer` extends `Number`), and `List<Number>` matches consumer `List<? super Number>`. Step 3: All 3 integers `10, 20, 30` copy cleanly into `nums`."
          }
        ],
        questions: [
          {
            id: "u11-l1-q1",
            type: "mcq",
            prompt: "Why does `List<Object> objs = new ArrayList<String>();` fail to compile?",
            options: [
              "`String` does not extend `Object`",
              "Java generics are invariant—allowing that alias would let you call `objs.add(42)` on a `List<String>`",
              "`ArrayList` cannot hold `String`",
              "You must use `LinkedList`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`String` definitely extends `Object`—subtyping of classes does NOT automatically transfer to `List<String>` vs `List<Object>`.",
              "Correct! Invariance protects heap type integrity at compile time.",
              "`ArrayList<String>` works normally; the issue is assigning `List<String>` to a `List<Object>` variable.",
              "`LinkedList` obeys the exact same invariance rule (`LinkedList<String>` is not a `List<Object>` either)."
            ],
            explanation: "Generics are invariant; use `List<?>` or `List<? extends Object>` for read-only supertype views."
          },
          {
            id: "u11-l1-q2",
            type: "mcq",
            prompt: "You want a method `fillZeros(List<...> target, int count)` that adds `Integer.valueOf(0)` into `List<Integer>`, `List<Number>`, or `List<Object>`. Which signature works?",
            options: [
              "`List<Integer> target`",
              "`List<? extends Integer> target`",
              "`List<? super Integer> target`",
              "`List<?> target`"
            ],
            answerIndex: 2,
            optionExplanations: [
              "Exact `List<Integer>` is invariant—it accepts ONLY `List<Integer>`, rejecting `List<Number>` and `List<Object>`.",
              "Producer Extends (`? extends Integer`) lets you READ `Integer`s out, NOT `.add(0)` into the list!",
              "Correct! Consumer Super (`? super Integer`) accepts `Integer`, `Number`, and `Object` lists for adding `Integer`s.",
              "An unbounded wildcard `List<?>` forbids calling `.add(...)` with anything except `null`."
            ],
            explanation: "When a method writes `T` into a collection, use `? super T`."
          },
          {
            id: "u11-l1-q3",
            type: "mcq",
            prompt: "Why does `T create() { return new T(); }` fail to compile inside `class Box<T>`?",
            options: [
              "Constructors cannot be called in generic classes",
              "Due to type erasure, `T` does not exist as a concrete constructor at runtime",
              "You must mark `create` as `static`",
              "Only interfaces can be generic"
            ],
            answerIndex: 1,
            optionExplanations: [
              "You CAN instantiate concrete types like `new ArrayList<T>()` inside generic classes; only instantiating the erased type parameter `new T()` itself fails.",
              "Correct! At runtime `T` is erased to `Object` (or its bound), so the JVM doesn't know which constructor to call—pass a `Supplier<T>` instead!",
              "Static methods cannot even reference the instance class's type parameter `<T>` unless they declare their own `<T>`.",
              "Ordinary classes, `record`s, and methods can all be generic."
            ],
            explanation: "Type erasure removes runtime knowledge of `T`, preventing `new T()`."
          },
          {
            id: "u11-l1-q4",
            type: "blank",
            prompt: "Write the generic method type-parameter prefix that lets you call `a.compareTo(b)` on `T a, T b`:",
            placeholder: "<T ...>",
            acceptedAnswers: ["<T extends Comparable<T>>", "<T extends Comparable<? super T>>"],
            explanation: "`<T extends Comparable<T>>` constrains `T` to types implementing `compareTo`."
          }
        ],
        challenges: [
          {
            id: "u11-l1-ch1",
            shortTitle: "Generic Stack",
            title: "Lab 11.1A: Generic `SimpleStack<T>` Wrapper",
            shortGoal: "Implement a generic `SimpleStack<T>` backed by `ArrayList<T>`.",
            buildsOn: "Connects Unit 9",
            promptHtml: `
              <p>Complete <code>class SimpleStack&lt;T&gt;</code> backed by an internal <code>ArrayList&lt;T&gt;</code> using the guided steps: implement <code>push(T item)</code>, <code>T pop()</code> (throw <code>IllegalStateException</code> if empty), <code>T peek()</code> (throw <code>IllegalStateException</code> if empty), and <code>int size()</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>data.removeLast()</code> or <code>data.getLast()</code> on an empty list throws <code>NoSuchElementException</code> instead of <code>IllegalStateException</code>—explicitly check <code>if (data.isEmpty()) throw new IllegalStateException("Empty stack");</code> first!</li>
                  <li>Adding/removing at index <code>0</code> makes operations <code>O(n)</code> instead of using the tail (<code>add</code> / <code>getLast</code> / <code>removeLast</code> in <code>O(1)</code>).</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.ArrayList;

class SimpleStack<T> {
    private final ArrayList<T> data = new ArrayList<>();

    public void push(T item) {
        // STEP 1: append item to data

    }

    public T pop() {
        // STEP 2: if data is empty throw IllegalStateException; else removeLast()
        return null;
    }

    public T peek() {
        // STEP 3: if data is empty throw IllegalStateException; else return getLast()
        return null;
    }

    public int size() {
        return data.size();
    }
}

public class Main {
    public static void main(String[] args) {
        var st = new SimpleStack<String>();
        st.push("A"); st.push("B");
        System.out.println(st.pop() + " size=" + st.size());
    }
}`,
            hints: [
              "In `push`: `data.add(item);`. In `pop()` and `peek()`: guard `if (data.isEmpty()) throw new IllegalStateException(\"Empty\");`.",
              "Use Java 21 `SequencedCollection` helpers: `data.removeLast()` inside `pop()` and `data.getLast()` inside `peek()`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var s = new SimpleStack<Integer>();
        s.push(10); s.push(20);
        check("peek == 20", Integer.valueOf(20).equals(s.peek()), 20, s.peek());
        check("pop == 20", Integer.valueOf(20).equals(s.pop()) && s.size() == 1, "20/1", "ok/" + s.size());
        s.pop();
        boolean threw = false;
        try { s.pop(); } catch (IllegalStateException e) { threw = true; }
        check("empty pop throws", threw, "IllegalStateException", threw);
    }
}`
          },
          {
            id: "u11-l1-ch2",
            shortTitle: "PECS Bound Sum",
            title: "Lab 11.1B: Generic `countGreaterThan` & Wildcard `sumNumbers`",
            shortGoal: "Combine `<T extends Comparable<T>>` and `List<? extends Number>`.",
            promptHtml: `
              <p>In <code>Main</code>, implement:</p>
              <ul>
                <li><code>public static &lt;T extends Comparable&lt;T&gt;&gt; int countGreater(List&lt;T&gt; items, T threshold)</code></li>
                <li><code>public static double sumNumbers(List&lt;? extends Number&gt; nums)</code></li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>In <code>countGreater</code>, checking <code>item.compareTo(threshold) &gt;= 0</code> includes equal values—strictly greater requires <code>&gt; 0</code>!</li>
                  <li>In <code>sumNumbers</code>, returning <code>int</code> or casting elements to <code>(Integer)</code> crashes on <code>Double</code> values—always accumulate into <code>double</code> via <code>n.doubleValue()</code>!</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.List;

public class Main {
    public static <T extends Comparable<T>> int countGreater(List<T> items, T threshold) {
        // TODO
        return 0;
    }

    public static double sumNumbers(List<? extends Number> nums) {
        // TODO
        return 0.0;
    }

    public static void main(String[] args) {
        System.out.println(countGreater(List.of("a", "d", "b"), "b"));
        System.out.println(sumNumbers(List.of(1, 2.5, 3)));
    }
}`,
            hints: [
              "For `countGreater`: loop `for (T item : items)` and increment `count` when `item.compareTo(threshold) > 0`.",
              "For `sumNumbers`: loop `for (Number n : nums)` and add `n.doubleValue()` into a `double total` (never cast to `Integer` or `Double`!)."
            ],
            testHarness: `import java.util.List;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("countGreater strings", Main.countGreater(List.of("a", "d", "c"), "b") == 2, 2, Main.countGreater(List.of("a", "d", "c"), "b"));
        check("sumNumbers mixed", Math.abs(Main.sumNumbers(List.of(1, 2.5, 3)) - 6.5) < 1e-9, 6.5, Main.sumNumbers(List.of(1, 2.5, 3)));
    }
}`
          }
        ]
      },
      {
        id: "u11-l2",
        code: "11.2",
        title: "Lambdas, Functional Interfaces & Method References",
        summary: "Pass behavior as data using lambdas, compose `Predicate`/`Function`, and understand effectively-final variable capture.",
        objectives: [
          "Implement `Predicate`, `Function`, `Consumer`, and `Supplier` with lambdas",
          "Replace trivial lambdas with method references (`Class::method`)",
          "Explain the 'effectively final' rule for captured local variables"
        ],
        conceptHtml: `
          <h3>1. Behavior Parameterization via Functional Interfaces</h3>
          <p><strong>The Problem / Why It Exists:</strong> Suppose you write <code>filterLongWords</code>, then <code>filterStartsWithJ</code>, then <code>filterNonEmpty</code>—duplicating the exact same <code>for</code> loop every time only the test condition changes.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Instead of duplicating loops, pass the <em>rule itself</em> as a parameter! In Java, any interface with <strong>one single abstract method (SAM)</strong>—marked <code>@FunctionalInterface</code>—can be instantiated concisely with a lambda expression <code>x -&gt; ...</code> or a method reference <code>String::length</code>:</p>
          <div class="table-wrap">
            <table class="concept-table">
              <thead><tr><th>Interface</th><th>Signature</th><th>Example</th></tr></thead>
              <tbody>
                <tr><td><code>Predicate&lt;T&gt;</code></td><td><code>boolean test(T t)</code></td><td><code>s -&gt; !s.isBlank()</code></td></tr>
                <tr><td><code>Function&lt;T, R&gt;</code></td><td><code>R apply(T t)</code></td><td><code>String::length</code></td></tr>
                <tr><td><code>Consumer&lt;T&gt;</code></td><td><code>void accept(T t)</code></td><td><code>System.out::println</code></td></tr>
                <tr><td><code>Supplier&lt;T&gt;</code></td><td><code>T get()</code></td><td><code>ArrayList::new</code></td></tr>
              </tbody>
            </table>
          </div>
<pre><code class="language-java">Predicate&lt;String&gt; valid = s -&gt; !s.isBlank();       // WHY: reusable test condition as data
Function&lt;String, String&gt; clean = String::strip;    // WHY: method reference for x -&gt; x.strip()</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Confusing <code>(a, b) -&gt; a.compareTo(b)</code> with <code>Comparator::comparing</code> or mixing up when a method reference takes a receiver vs. static class (<code>Integer::parseInt</code> vs <code>String::toUpperCase</code>). <em>Right:</em> An instance method reference like <code>String::toUpperCase</code> binds the first lambda parameter as the receiver (<code>s.toUpperCase()</code>).</p>

          <h3>2. Variable Capture ("Effectively Final")</h3>
          <p><strong>The Problem / Why It Exists:</strong> Beginners often try to sum a list with <code>int sum = 0; nums.forEach(n -&gt; sum += n);</code> and hit a mysterious compiler error about variables used in a lambda needing to be "final or effectively final."</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A lambda might run later—or even on another thread after the creating method's stack frame has vanished! Because local stack variables live on one thread's stack, Java gives the lambda a <strong>private copy</strong> of each captured local value. Allowing reassignment would silently desync the two copies, so Java forbids reassigning captured locals:</p>
<pre><code>Method Stack Frame:  int threshold = 10;  (never reassigned -&gt; effectively final -&gt; OK!)
                     int sum = 0;         (reassigned inside lambda: sum += n -&gt; COMPILE ERROR!)</code></pre>
<pre><code class="language-java">int minLen = 3;                                // WHY: never reassigned -> effectively final
List&lt;String&gt; kept = words.stream().filter(w -&gt; w.length() &gt;= minLen).toList();</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Trying to mutate a local <code>int count = 0;</code> inside <code>.forEach(...)</code>. <em>Right:</em> Return a result via <code>.filter(...).count()</code> / <code>.mapToInt(...).sum()</code>, or use <code>AtomicInteger</code> when counting across threads.</p>
        `,
        examples: [
          {
            title: "Composing `Predicate` & Method References",
            code: `import java.util.List;
import java.util.function.Predicate;

public class Main {
    public static void main(String[] args) {
        Predicate<String> nonEmpty = s -> !s.isBlank();
        Predicate<String> startsWithJ = s -> s.startsWith("J");
        Predicate<String> valid = nonEmpty.and(startsWithJ);

        List<String> langs = List.of("Java", "  ", "JS", "Python");
        langs.stream().filter(valid).map(String::toUpperCase).forEach(System.out::println);
    }
}`,
            predictPrompt: "What does `Predicate.and(...)` do?",
            expectedOutput: "JAVA\nJS",
            explanation: "Step 1: `nonEmpty.and(startsWithJ)` builds a single composed `Predicate<String>` equivalent to `!s.isBlank() && s.startsWith(\"J\")`. Step 2: `.filter(valid)` tests `\"Java\"` (passes both -> kept), `\"  \"` (fails `nonEmpty`), `\"JS\"` (passes both -> kept), and `\"Python\"` (fails `startsWithJ`). Step 3: `.map(String::toUpperCase)` turns `\"Java\" -> \"JAVA\"` and `\"JS\" -> \"JS\"`, then `.forEach(System.out::println)` prints both lines."
          }
        ],
        questions: [
          {
            id: "u11-l2-q1",
            type: "mcq",
            prompt: "Why does `int sum = 0; nums.forEach(n -> sum += n);` fail to compile?",
            options: [
              "`forEach` does not accept lambdas",
              "Local variable `sum` captured by a lambda must be `final` or effectively final",
              "`+=` is illegal inside lambdas",
              "Must use `long` instead of `int`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`forEach` takes `Consumer<? super T>`, which is explicitly designed to accept lambdas.",
              "Correct! Lambdas copy local primitives by value, so Java requires captured locals not to be reassigned (`sum` inside `forEach` can't mutate a stack variable—use `.stream().mapToInt(...).sum()` instead!).",
              "Arithmetic operators like `+=` work fine inside lambdas on local variables declared inside the lambda body itself or on instance/static fields.",
              "Changing `int` to `long` hits the exact same effectively-final local variable rule."
            ],
            explanation: "Captured local variables inside a lambda must be effectively final."
          },
          {
            id: "u11-l2-q2",
            type: "mcq",
            prompt: "Which method reference is equivalent to `(a, b) -> a.compareToIgnoreCase(b)`?",
            options: [
              "`String::compareTo`",
              "`String::compareToIgnoreCase`",
              "`Comparator::comparing`",
              "`String::equalsIgnoreCase`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`String::compareTo` compares case-sensitively (`\"A\"` != `\"a\"`), unlike `compareToIgnoreCase`.",
              "Correct! An instance method reference on `String` with 1 parameter matches `(String receiver, String arg) -> receiver.compareToIgnoreCase(arg)`.",
              "`Comparator.comparing(...)` creates a comparator from a key-extractor `Function`, rather than matching a 2-arg `(a, b) -> int` comparator itself.",
              "`equalsIgnoreCase` returns a `boolean`, not an `int` comparison result needed for ordering."
            ],
            explanation: "`String::compareToIgnoreCase` binds the first lambda argument as the receiver and the second as the parameter."
          },
          {
            id: "u11-l2-q3",
            type: "mcq",
            prompt: "What does `@FunctionalInterface` enforce at compile time?",
            options: [
              "The interface has zero methods",
              "The interface has exactly ONE abstract method (allowing any number of `default`/`static` methods)",
              "All methods must be `static`",
              "The interface cannot use generics"
            ],
            answerIndex: 1,
            optionExplanations: [
              "An interface with zero abstract methods is a *marker* interface (like `Serializable`), so lambdas would have no method to implement.",
              "Correct! Exactly one abstract method makes lambda target typing unambiguous.",
              "Functional interfaces rely on an instance abstract method (`test`, `apply`, `accept`, `get`), though they can also provide extra `static` and `default` helpers.",
              "Standard functional interfaces like `Function<T, R>` and `Predicate<T>` make heavy use of generics."
            ],
            explanation: "A functional interface has a single abstract method (SAM)."
          },
          {
            id: "u11-l2-q4",
            type: "blank",
            prompt: "Rewrite the lambda `s -> Integer.parseInt(s)` as a static method reference:",
            placeholder: "Class::method",
            acceptedAnswers: ["Integer::parseInt"],
            explanation: "`Integer::parseInt` refers directly to the static method `Integer.parseInt(String)`."
          }
        ],
        challenges: [
          {
            id: "u11-l2-ch1",
            shortTitle: "Higher-Order Filter",
            title: "Lab 11.2A: Generic `filterAndMap` with `Predicate` & `Function`",
            shortGoal: "Write a reusable higher-order utility taking `Predicate<T>` and `Function<T, R>`.",
            promptHtml: `
              <p>Complete <code>public static &lt;T, R&gt; List&lt;R&gt; filterAndMap(List&lt;T&gt; items, Predicate&lt;T&gt; pred, Function&lt;T, R&gt; mapper)</code> using the guided loop template (without Streams) to see how <code>Predicate</code> and <code>Function</code> work under the hood!</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Applying <code>mapper.apply(item)</code> <em>before</em> checking <code>pred.test(item)</code> transforms items that fail the filter predicate!</li>
                  <li>Returning <code>List.of()</code> or leaving the result list uninitialized prevents collecting transformed elements.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;
import java.util.function.*;

public class Main {
    public static <T, R> List<R> filterAndMap(List<T> items, Predicate<T> pred, Function<T, R> mapper) {
        List<R> out = new ArrayList<>();
        for (T item : items) {
            // STEP 1: test pred.test(item); if true, add mapper.apply(item) to out

        }
        return out;
    }

    public static void main(String[] args) {
        System.out.println(filterAndMap(List.of("  hi ", "java", "ok"), s -> s.strip().length() > 2, String::toUpperCase));
    }
}`,
            hints: [
              "Invoke the functional interfaces directly inside the loop: `pred.test(item)` returns a `boolean`, and `mapper.apply(item)` converts `T -> R`.",
              "Write `if (pred.test(item)) out.add(mapper.apply(item));`."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var res = Main.filterAndMap(List.of("hi", "java", "code"), s -> s.length() > 2, String::toUpperCase);
        check("filterAndMap", List.of("JAVA", "CODE").equals(res), "[JAVA, CODE]", res);
    }
}`
          },
          {
            id: "u11-l2-ch2",
            shortTitle: "Comparator Chain",
            title: "Lab 11.2B: Custom Sorting with Method References",
            shortGoal: "Sort strings by length ascending, then case-insensitive alphabetically using `Comparator` combinators.",
            promptHtml: `
              <p>Implement <code>public static List&lt;String&gt; sortByLengthThenAlpha(List&lt;String&gt; words)</code> returning a sorted copy using <code>Comparator.comparingInt(String::length).thenComparing(String::compareToIgnoreCase)</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>words.sort(...)</code> directly throws <code>UnsupportedOperationException</code> because tests pass an unmodifiable <code>List.of(...)</code>! Always copy into <code>new ArrayList&lt;&gt;(words)</code> first.</li>
                  <li>Using <code>String::compareTo</code> instead of <code>String::compareToIgnoreCase</code> puts uppercase <code>"Apple"</code> before lowercase words even on ties—watch case sensitivity!</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

public class Main {
    public static List<String> sortByLengthThenAlpha(List<String> words) {
        // TODO: copy into ArrayList, sort with Comparator combinator
        return List.of();
    }

    public static void main(String[] args) {
        System.out.println(sortByLengthThenAlpha(List.of("pear", "fig", "Apple", "bat")));
    }
}`,
            hints: [
              "Approach: wrap `var copy = new ArrayList<>(words);` first so `List.of(...)` inputs don't throw `UnsupportedOperationException` on `.sort(...)`.",
              "Sort with `copy.sort(Comparator.comparingInt(String::length).thenComparing(String::compareToIgnoreCase)); return copy;`."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var res = Main.sortByLengthThenAlpha(List.of("pear", "fig", "Apple", "bat"));
        check("sorted [bat, fig, pear, Apple]", List.of("bat", "fig", "pear", "Apple").equals(res), "[bat, fig, pear, Apple]", res);
    }
}`
          }
        ]
      },
      {
        id: "u11-l3",
        code: "11.3",
        title: "Stream Pipelines (`filter`, `map`, `flatMap`, `groupingBy`, `.toList()`)",
        summary: "Transform data declaratively with lazy Stream pipelines, flatten nested structures with `flatMap`, and aggregate with `Collectors`.",
        objectives: [
          "Trace lazy intermediate vs eager terminal Stream operations",
          "Use `flatMap` to flatten nested `List<List<T>>` structures",
          "Group and summarize data using `Collectors.groupingBy` and Java 21 `.toList()`"
        ],
        conceptHtml: `
          <h3>1. How Lazy Stream Pipelines Actually Execute</h3>
          <p><strong>The Problem / Why It Exists:</strong> Chaining 3 transformations over a large list might look like it allocates 3 temporary intermediate lists in memory. Even worse, calling <code>limit(1)</code> after transforming a million elements would waste huge work if every step ran eagerly.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A Java <code>Stream</code> is a <strong>lazy assembly line</strong>, NOT a storage container. Intermediate operations (<code>filter</code>, <code>map</code>, <code>flatMap</code>, <code>distinct</code>, <code>sorted</code>, <code>limit</code>) merely attach stages to the blueprint and do <strong>zero work</strong> until a <strong>terminal operation</strong> (<code>toList()</code>, <code>collect(...)</code>, <code>count()</code>, <code>findFirst()</code>) pulls elements one by one vertically through every stage:</p>
<pre><code>Element 1 ("a")  --&gt; filter(len &gt; 2)? false (dropped immediately!)
Element 2 ("hi!")--&gt; filter(len &gt; 2)? true  --&gt; map(upper) --&gt; "HI!" --&gt; toList()</code></pre>
<pre><code class="language-java">List&lt;String&gt; res = words.stream()
    .filter(w -&gt; w.length() &gt; 2)    // WHY: lazy stage (runs only when terminal op pulls)
    .map(String::toUpperCase)       // WHY: 1-to-1 transform into new String
    .distinct()
    .toList();                      // WHY: Java 16-21 terminal op returning unmodifiable List</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Saving a <code>Stream&lt;T&gt; s</code> into a variable and trying to call two terminal operations (e.g., <code>s.count()</code> then <code>s.toList()</code>)—throws <code>IllegalStateException: stream has already been operated upon or closed</code>! <em>Right:</em> Re-call <code>collection.stream()</code> whenever you need another pipeline pass.</p>

          <h3>2. <code>flatMap</code> &amp; <code>Collectors.groupingBy</code></h3>
          <p><strong>The Problem / Why It Exists:</strong> Sometimes each item holds a <em>nested collection</em> (an <code>Article</code> has <code>List&lt;String&gt; tags</code>), so <code>.map(Article::tags)</code> gives you <code>Stream&lt;List&lt;String&gt;&gt;</code> instead of flat tags. Other times you want SQL-style rollups (sum sales per department) without verbose manual <code>Map.merge</code> loops.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>flatMap</code> replaces each outer item with an inner stream and <strong>stitches all inner streams end-to-end into one flat stream</strong>. Meanwhile, <code>Collectors.groupingBy(classifier, downstreamCollector)</code> groups records by key and aggregates each bucket in one pass:</p>
<pre><code>[["a","b"], ["b","c"]]  --map(List::stream)--&gt;  ["a","b"], ["b","c"]
                        --flatMap(List::stream)-&gt;  "a", "b", "b", "c" (1 flat Stream!)</code></pre>
<pre><code class="language-java">List&lt;String&gt; allTags = articles.stream()
    .flatMap(a -&gt; a.tags().stream())                  // WHY: flattens nested List&lt;String&gt; per article
    .distinct().toList();

Map&lt;String, Integer&gt; byDept = txs.stream()
    .collect(Collectors.groupingBy(                   // WHY: bucket by Tx::dept then sum cents
        Tx::dept, Collectors.summingInt(Tx::cents)));</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Using <code>.map(s -&gt; s.split(" "))</code> expecting individual words (gives <code>Stream&lt;String[]&gt;</code> arrays instead of words!). <em>Right:</em> Use <code>.flatMap(s -&gt; Arrays.stream(s.split(" ")))</code> whenever each element expands into 0..N outputs.</p>
        `,
        examples: [
          {
            title: "`flatMap` & `Collectors.groupingBy`",
            code: `import java.util.*;
import java.util.stream.Collectors;

record Tx(String dept, int cents) {}

public class Main {
    public static void main(String[] args) {
        var nested = List.of(List.of("a", "b"), List.of("b", "c"));
        List<String> flat = nested.stream().flatMap(List::stream).distinct().toList();
        System.out.println("Flat unique: " + flat);

        var txs = List.of(new Tx("Eng", 500), new Tx("Sales", 300), new Tx("Eng", 200));
        Map<String, Integer> byDept = txs.stream()
                .collect(Collectors.groupingBy(Tx::dept, Collectors.summingInt(Tx::cents)));
        System.out.println("Totals: " + byDept);
    }
}`,
            predictPrompt: "What does `byDept` map `\"Eng\"` to?",
            expectedOutput: "Flat unique: [a, b, c]\nTotals: {Sales=300, Eng=700}",
            explanation: "Step 1: `nested.stream()` produces two inner lists `[\"a\", \"b\"]` and `[\"b\", \"c\"]`. `flatMap(List::stream)` emits `\"a\", \"b\", \"b\", \"c\"`; `.distinct().toList()` removes the duplicate `\"b\"`, yielding `Flat unique: [a, b, c]`. Step 2: `Collectors.groupingBy(Tx::dept, Collectors.summingInt(Tx::cents))` groups `Eng` (`500 + 200 = 700`) and `Sales` (`300`), printing `Totals: {Sales=300, Eng=700}`."
          }
        ],
        questions: [
          {
            id: "u11-l3-q1",
            type: "mcq",
            prompt: "What happens if you save `Stream<Integer> s = list.stream().filter(x -> x > 0);`, call `s.count()`, and then call `s.toList()` on the SAME `s`?",
            options: [
              "Returns the filtered list",
              "Throws `IllegalStateException: stream has already been operated upon or closed`",
              "Returns an empty list",
              "Compile error"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Streams are single-use iterators over data, NOT reusable collections—re-using `s` after a terminal op always throws.",
              "Correct! Once a terminal operation runs, the Stream is permanently closed.",
              "Java throws `IllegalStateException` immediately rather than silently returning an empty list.",
              "The compiler allows calling Stream methods on `s`, so this fails at runtime with `IllegalStateException`."
            ],
            explanation: "Streams are single-use pipelines; create a fresh `.stream()` from the source collection each time."
          },
          {
            id: "u11-l3-q2",
            type: "mcq",
            prompt: "What does `List.of(\"hi world\", \"java 21\").stream().flatMap(s -> Arrays.stream(s.split(\" \"))).toList()` produce?",
            options: [
              "A `List<String[]>` of 2 arrays",
              "`[\"hi\", \"world\", \"java\", \"21\"]` (flat `List<String>` of 4 words)",
              "`[\"hi world\", \"java 21\"]`",
              "Compile error"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Returning `List<String[]>` would happen with `.map(s -> s.split(\" \"))`, NOT `.flatMap(s -> Arrays.stream(...))`.",
              "Correct! `flatMap` flattens each split array's stream into one combined `Stream<String>`.",
              "`s.split(\" \")` breaks `" + "\"hi world\"" + "` and `" + "\"java 21\"" + "` into 4 tokens before `flatMap` emits each individually.",
              "`Arrays.stream(String[])` returns `Stream<String>`, matching `flatMap`'s signature cleanly."
            ],
            explanation: "`flatMap` turns 1-to-many sub-streams into a single flat stream."
          },
          {
            id: "u11-l3-q3",
            type: "mcq",
            prompt: "Why does `List.of(1, 2, 3).stream().map(x -> { System.out.print(x); return x * 2; });` print NOTHING?",
            options: [
              "`map` cannot contain `println`",
              "No terminal operation (`toList()`, `count()`, `forEach()`) was called, so the lazy pipeline never ran",
              "Streams ignore `System.out`",
              "Missing `sorted()`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Side effects like `System.out.print` are discouraged inside `map`, but they are completely legal Java and DO run once a terminal op triggers the stream.",
              "Correct! Intermediate operations are lazy and wait for a terminal operation.",
              "`System.out` prints normally as soon as a terminal operation executes.",
              "`sorted()` is also intermediate, so adding it without a terminal operation still prints nothing!"
            ],
            explanation: "Nothing executes in a Stream until a terminal operation triggers evaluation."
          },
          {
            id: "u11-l3-q4",
            type: "blank",
            prompt: "In Java 16–21, what concise terminal method on `Stream<T>` replaces `.collect(Collectors.toUnmodifiableList())`?",
            placeholder: ".____()",
            acceptedAnswers: [".toList()", "toList()", "toList"],
            explanation: "`stream.toList()` returns an unmodifiable `List<T>` directly."
          }
        ],
        challenges: [
          {
            id: "u11-l3-ch1",
            shortTitle: "Top Regions Stream",
            title: "Lab 11.3A: Distinct Top Regions Pipeline",
            shortGoal: "Filter, uppercase, deduplicate, and sort `Sale` records with Streams.",
            promptHtml: `
              <p>Complete <code>public static List&lt;String&gt; topRegions(List&lt;Sale&gt; sales, int minAmount)</code> using the guided Stream steps to return sorted, distinct uppercased regions for sales with <code>amount &gt;= minAmount</code> via <code>.toList()</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>distinct()</code> BEFORE <code>map(s -&gt; s.region().toUpperCase())</code> treats <code>"west"</code> and <code>"WEST"</code> as two different records/strings! Always uppercase first, then <code>distinct()</code>.</li>
                  <li>Writing <code>s.amount() &gt; minAmount</code> excludes exact boundary matches—the requirement specifies <code>&gt;= minAmount</code>.</li>
                  <li>Don't forget a terminal operation (<code>.toList()</code>).</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.List;

record Sale(String region, int amount) {}

public class Main {
    public static List<String> topRegions(List<Sale> sales, int minAmount) {
        return sales.stream()
                // STEP 1: filter amount >= minAmount
                // STEP 2: map each Sale to region.toUpperCase()
                // STEP 3: distinct(), sorted(), and terminate with .toList()
                .filter(s -> false)
                .map(Sale::region)
                .toList();
    }

    public static void main(String[] args) {
        var sales = List.of(new Sale("west", 120), new Sale("east", 40), new Sale("west", 200), new Sale("north", 150));
        System.out.println(topRegions(sales, 100));
    }
}`,
            hints: [
              "Replace the placeholder `.filter(...)` and `.map(...)` with `.filter(s -> s.amount() >= minAmount)` and `.map(s -> s.region().toUpperCase())`.",
              "Insert `.distinct().sorted()` right before `.toList()`."
            ],
            testHarness: `import java.util.List;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var sales = List.of(new Sale("west", 120), new Sale("east", 40), new Sale("west", 200), new Sale("north", 150));
        check("topRegions >= 100", List.of("NORTH", "WEST").equals(Main.topRegions(sales, 100)), "[NORTH, WEST]", Main.topRegions(sales, 100));
    }
}`
          },
          {
            id: "u11-l3-ch2",
            shortTitle: "Tag Word Index",
            title: "Lab 11.3B: Flatten & Group Tags (`flatMap` + `groupingBy`)",
            shortGoal: "Flatten article tags and count occurrences per tag using Streams.",
            buildsOn: "Connects Unit 10",
            promptHtml: `
              <p>Given <code>record Article(String title, List&lt;String&gt; tags) {}</code>, implement <code>public static Map&lt;String, Long&gt; tagCounts(List&lt;Article&gt; articles)</code> using <code>flatMap</code>, lowercase normalization, and <code>Collectors.groupingBy(Function.identity(), Collectors.counting())</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Forgetting <code>.map(String::toLowerCase)</code> counts <code>"Java"</code> and <code>"java"</code> as separate keys instead of merging them to <code>java=2</code>.</li>
                  <li>Using <code>.map(Article::tags)</code> instead of <code>.flatMap(a -&gt; a.tags().stream())</code> creates a stream of <code>List&lt;String&gt;</code> instead of individual tags.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

record Article(String title, List<String> tags) {}

public class Main {
    public static Map<String, Long> tagCounts(List<Article> articles) {
        // TODO: flatMap tags -> lowercase -> groupingBy counting
        return Map.of();
    }

    public static void main(String[] args) {
        var arts = List.of(new Article("A", List.of("Java", "Streams")), new Article("B", List.of("java", "OOP")));
        System.out.println(tagCounts(arts));
    }
}`,
            hints: [
              "Approach: start with `articles.stream().flatMap(a -> a.tags().stream())` to flatten every article's tag list into one `Stream<String>`.",
              "Normalize with `.map(String::toLowerCase)` and aggregate with `.collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))`."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var arts = List.of(new Article("A", List.of("Java", "Streams")), new Article("B", List.of("java", "OOP")));
        var counts = Main.tagCounts(arts);
        check("java=2, streams=1, oop=1", Long.valueOf(2L).equals(counts.get("java")) && Long.valueOf(1L).equals(counts.get("oop")), "{java=2, oop=1, streams=1}", counts);
    }
}`
          }
        ]
      },
      {
        id: "u11-l4",
        code: "11.4",
        title: "`Optional<T>` Mastery & Null-Safe Pipelines",
        summary: "Model possibly-absent return values safely with `Optional<T>`, avoid the eager `orElse()` trap, chain `map`/`flatMap`/`filter`, and spot anti-patterns.",
        objectives: [
          "Construct Optionals properly (`of`, `ofNullable`, `empty`)",
          "Avoid the eager `orElse(...)` evaluation trap using `orElseGet(...)`",
          "Transform values cleanly with `map`, `flatMap`, `filter`, and `orElseThrow`"
        ],
        conceptHtml: `
          <h3>1. Why <code>Optional&lt;T&gt;</code> Exists &amp; Creating One Safely</h3>
          <p><strong>The Problem / Why It Exists:</strong> Returning raw <code>null</code> from <code>findUserById(id)</code> hides the possibility of "missing" inside the return type <code>User</code>—callers easily forget <code>if (user != null)</code> and crash later with <code>NullPointerException</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>Optional&lt;T&gt;</code> is an immutable 0-or-1 element container explicitly advertising "might be empty" in the method signature:</p>
<pre><code>Optional.of(val)         -&gt; [val]   (throws NPE immediately if val == null!)
Optional.ofNullable(val) -&gt; [val] or EMPTY (safe when val might be null)
Optional.empty()         -&gt; EMPTY</code></pre>
<pre><code class="language-java">Optional&lt;String&gt; nick = Optional.ofNullable(user.nickname()); // WHY: null becomes Optional.empty()
Optional&lt;String&gt; id   = Optional.of(user.requiredId());       // WHY: fail fast if invariant broken</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Calling <code>Optional.of(mightBeNull)</code> when a value can legitimately be <code>null</code> (crashes immediately with <code>NullPointerException</code>!). <em>Right:</em> Use <code>Optional.ofNullable(...)</code> unless <code>null</code> truly indicates a bug.</p>

          <h3>2. The Eager <code>orElse()</code> vs. Lazy <code>orElseGet()</code> Trap</h3>
          <p><strong>The Problem / Why It Exists:</strong> Beginners write <code>userOpt.orElse(createGuestUser())</code> assuming <code>createGuestUser()</code> only runs when <code>userOpt</code> is empty—causing surprising database writes or allocations on EVERY request!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> In Java, method arguments are ALWAYS evaluated <em>before</em> the target method begins executing. So <code>opt.orElse(computeDefault())</code> runs <code>computeDefault()</code> unconditionally even when <code>opt</code> already holds a value. Passing a lambda <code>() -&gt; ...</code> to <code>orElseGet</code> defers execution unless <code>opt</code> is empty.</p>
          <div class="callout warn">
            <strong>Critical Performance &amp; Side-Effect Trap</strong>
            In <code>opt.orElse(expensiveFallback())</code>, Java evaluates <code>expensiveFallback()</code> <strong>ALWAYS</strong>—even when <code>opt</code> is ALREADY present! For method calls, object creation, or DB queries, always pass a lazy supplier: <code>opt.orElseGet(() -&gt; expensiveFallback())</code>, which only executes when <code>opt</code> is empty.
          </div>

          <h3>3. Chaining <code>map</code>, <code>flatMap</code>, <code>filter</code> &amp; Anti-Patterns</h3>
          <p><strong>Intuition &amp; Mental Model:</strong> Think of <code>Optional</code> like a tiny 1-element stream: <code>map</code> transforms a present value 1-to-1 (or short-circuits automatically if the mapper returns <code>null</code>!), <code>flatMap</code> unwraps a mapper that ALREADY returns an <code>Optional</code> (preventing <code>Optional&lt;Optional&lt;R&gt;&gt;</code>), and <code>filter</code> turns a value into <code>empty()</code> if a test fails:</p>
<pre><code class="language-java">Optional&lt;String&gt; city = Optional.ofNullable(emp)
    .flatMap(Emp::dept)          // WHY: dept() returns Optional&lt;Dept&gt;, so flatMap avoids nesting
    .map(Dept::city)             // WHY: city() returns String (possibly null -&gt; becomes empty!)
    .filter(c -&gt; !c.isBlank());  // WHY: drops blank strings cleanly</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>if (opt.isPresent()) return opt.get();</code> (just null checks in disguise—calling <code>opt.get()</code> unchecked throws <code>NoSuchElementException</code>), or putting <code>Optional&lt;String&gt;</code> on class fields / method parameters (non-Serializable and clunky for callers). <em>Right:</em> Reserve <code>Optional</code> strictly for return types and transform/unwrap with <code>map</code>/<code>flatMap</code>/<code>orElseGet</code>/<code>orElseThrow</code>.</p>
        `,
        examples: [
          {
            title: "`orElse` vs `orElseGet` Evaluation + `flatMap` Chaining",
            code: `import java.util.Optional;

record Address(String city) {}
record Profile(Address address) {}

public class Main {
    static String computeDefault() {
        System.out.println("computeDefault() ran!");
        return "Unknown";
    }

    static Optional<String> extractCity(Optional<Profile> profile) {
        return profile
                .map(Profile::address)
                .map(Address::city)
                .map(String::strip)
                .filter(c -> !c.isEmpty());
    }

    public static void main(String[] args) {
        Optional<String> present = Optional.of("Seattle");
        System.out.println("orElseGet: " + present.orElseGet(Main::computeDefault));
        System.out.println("orElse   : " + present.orElse(computeDefault()));
        System.out.println("City     : " + extractCity(Optional.of(new Profile(new Address("  Austin  ")))).orElse("N/A"));
    }
}`,
            predictPrompt: "How many times does `computeDefault()` print `computeDefault() ran!`?",
            expectedOutput: "orElseGet: Seattle\ncomputeDefault() ran!\norElse   : Seattle\nCity     : Austin",
            explanation: "Step 1: `present` holds `\"Seattle\"`. On line 69, `present.orElseGet(Main::computeDefault)` checks `present` first, sees it is non-empty, skips invoking `computeDefault()`, and prints `orElseGet: Seattle`. Step 2: On line 70, `present.orElse(computeDefault())` must evaluate its argument BEFORE calling `orElse`, so `computeDefault()` runs and prints `computeDefault() ran!` even though `\"Seattle\"` wins and returns `orElse   : Seattle`. Step 3: `extractCity(...)` chains `Profile::address` -> `Address::city` -> `String::strip` -> `filter` non-empty -> yields `\"Austin\"`."
          }
        ],
        questions: [
          {
            id: "u11-l4-q1",
            type: "mcq",
            prompt: "What happens when `Optional.of(null)` executes?",
            options: [
              "Returns `Optional.empty()`",
              "Throws `NullPointerException` immediately",
              "Stores `null` inside the `Optional`",
              "Compile error"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Returning `Optional.empty()` only happens with `Optional.ofNullable(null)`; `Optional.of(null)` strictly rejects nulls.",
              "Correct! `Optional.of` enforces non-null values and fails fast with `NullPointerException`.",
              "An `Optional` never stores `null` internally—an empty box is represented by `Optional.empty()`.",
              "`Optional.of(T)` accepts reference types cleanly at compile time and throws `NullPointerException` at runtime."
            ],
            explanation: "Use `Optional.ofNullable(x)` when `x` may be `null`."
          },
          {
            id: "u11-l4-q2",
            type: "mcq",
            prompt: "You have `Optional<User> opt = findUser(id);` (which IS present). What does `opt.orElse(createGuestUser())` do?",
            options: [
              "Skips `createGuestUser()` completely",
              "Calls `createGuestUser()` anyway and discards its return value!",
              "Throws `IllegalStateException`",
              "Returns the guest user instead"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Only `opt.orElseGet(() -> createGuestUser())` skips `createGuestUser()` when `opt` is present.",
              "Correct! Method arguments in Java are evaluated BEFORE the method (`orElse`) is invoked.",
              "No exception occurs when `createGuestUser()` succeeds; it simply executes wasted work.",
              "`orElse` still returns the existing `User` inside `opt`—the trap is that `createGuestUser()` ALSO executed unnecessarily!"
            ],
            explanation: "Use `orElseGet(Supplier)` whenever the fallback requires computation, allocation, or I/O."
          },
          {
            id: "u11-l4-q3",
            type: "mcq",
            prompt: "Suppose `User` has `Optional<Address> getAddress()`. Inside `Optional<User> userOpt`, which method extracts `Optional<Address>` cleanly instead of `Optional<Optional<Address>>`?",
            options: [
              "`userOpt.map(User::getAddress)`",
              "`userOpt.flatMap(User::getAddress)`",
              "`userOpt.filter(User::getAddress)`",
              "`userOpt.orElse(User::getAddress)`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`map` wraps the return value of `User::getAddress` inside another `Optional`, producing awkward `Optional<Optional<Address>>`!",
              "Correct! `flatMap` flattens a mapper that already returns an `Optional`.",
              "`filter` expects a `Predicate<User>` returning `boolean`, not an `Optional<Address>`.",
              "`orElse` expects a fallback `User` value rather than a mapping function."
            ],
            explanation: "Use `map` when the transform returns `R`; use `flatMap` when the transform returns `Optional<R>`."
          },
          {
            id: "u11-l4-q4",
            type: "blank",
            prompt: "Which `Optional` anti-pattern should NEVER be used as a class field type or method parameter type (intended strictly for return types)?",
            placeholder: "Class name",
            acceptedAnswers: ["Optional", "Optional<T>"],
            explanation: "`Optional` is designed for method return types—not fields (non-Serializable overhead) or method parameters (forces awkward wrapping)."
          }
        ],
        challenges: [
          {
            id: "u11-l4-ch1",
            shortTitle: "Optional Lookup",
            title: "Lab 11.4A: Safe Nested `Optional` Pipeline",
            shortGoal: "Chain `Optional.ofNullable`, `flatMap`, `map`, and `filter` without explicit `null` checks.",
            promptHtml: `
              <p>Given <code>record Dept(String code) {}</code> and <code>class Emp</code> whose <code>dept()</code> method returns <code>Optional&lt;Dept&gt;</code>, complete <code>Main.deptCodeUpper(Emp emp)</code> using the guided fluent chain:</p>
              <ul>
                <li>Wrap <code>emp</code> with <code>Optional.ofNullable</code></li>
                <li>Unwrap <code>Emp::dept</code> using <code>.flatMap(Emp::dept)</code> (since <code>dept()</code> returns <code>Optional&lt;Dept&gt;</code>!)</li>
                <li>Extract <code>code</code> (may be <code>null</code> or blank), strip it, filter non-blank, and uppercase it.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>.map(Emp::dept)</code> instead of <code>.flatMap(Emp::dept)</code> produces nested <code>Optional&lt;Optional&lt;Dept&gt;&gt;</code> that will not compile with <code>.map(Dept::code)</code>!</li>
                  <li>Forgetting <code>Optional.ofNullable(emp)</code> throws <code>NullPointerException</code> when <code>deptCodeUpper(null)</code> is tested.</li>
                  <li>Remember to check <code>.filter(s -&gt; !s.isEmpty())</code> <em>after</em> <code>.map(String::strip)</code> so whitespace-only codes like <code>"   "</code> become <code>Optional.empty()</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.Optional;

record Dept(String code) {}
class Emp {
    private final String name;
    private final Dept dept;
    Emp(String name, Dept dept) { this.name = name; this.dept = dept; }
    public String name() { return name; }
    public Optional<Dept> dept() { return Optional.ofNullable(dept); }
}

public class Main {
    public static Optional<String> deptCodeUpper(Emp emp) {
        return Optional.ofNullable(emp)
                // STEP 1: flatMap Emp::dept (because dept() returns Optional<Dept>)
                // STEP 2: map Dept::code, then map String::strip
                // STEP 3: filter non-empty (!s.isEmpty()), then map String::toUpperCase
                .flatMap(e -> Optional.empty());
    }

    public static void main(String[] args) {
        System.out.println(deptCodeUpper(new Emp("Ada", new Dept(" eng "))));
        System.out.println(deptCodeUpper(new Emp("Bob", null)));
    }
}`,
            hints: [
              "Start the pipeline with `Optional.ofNullable(emp).flatMap(Emp::dept).map(Dept::code)`.",
              "Chain `.map(String::strip).filter(s -> !s.isEmpty()).map(String::toUpperCase)` to clean and reject blank codes."
            ],
            testHarness: `import java.util.Optional;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("valid dept -> ENG", Optional.of("ENG").equals(Main.deptCodeUpper(new Emp("Ada", new Dept(" eng ")))), "Optional[ENG]", Main.deptCodeUpper(new Emp("Ada", new Dept(" eng "))));
        check("null dept -> empty", Main.deptCodeUpper(new Emp("Bob", null)).isEmpty(), "Optional.empty", Main.deptCodeUpper(new Emp("Bob", null)));
        check("blank code -> empty", Main.deptCodeUpper(new Emp("Cy", new Dept("   "))).isEmpty(), "Optional.empty", Main.deptCodeUpper(new Emp("Cy", new Dept("   "))));
        check("null emp -> empty", Main.deptCodeUpper(null).isEmpty(), "Optional.empty", Main.deptCodeUpper(null));
    }
}`
          },
          {
            id: "u11-l4-ch2",
            shortTitle: "Lazy Fallback",
            title: "Lab 11.4B: `orElseGet` & `orElseThrow` Config Lookup",
            shortGoal: "Look up integer config keys safely using `Optional` without eagerly invoking fallback suppliers.",
            buildsOn: "Connects Unit 10",
            promptHtml: `
              <p>Implement two methods in <code>Main</code>:</p>
              <ul>
                <li><code>Optional&lt;Integer&gt; parsePositiveInt(String raw)</code>: returns <code>Optional.empty()</code> if <code>raw</code> is <code>null</code>, non-numeric, or <code>&lt;= 0</code>; else <code>Optional.of(val)</code>.</li>
                <li><code>int resolveTimeout(Map&lt;String, String&gt; cfg, Supplier&lt;Integer&gt; fallback)</code>: looks up <code>cfg.get("timeout")</code>, flatMaps through <code>parsePositiveInt</code>, and uses <code>.orElseGet(fallback)</code> so <code>fallback.get()</code> is ONLY called when missing/invalid!</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>.orElse(fallback.get())</code> evaluates <code>fallback.get()</code> eagerly even when <code>"timeout"</code> is valid—failing the test counter check! Always use <code>.orElseGet(fallback)</code>.</li>
                  <li>Forgetting <code>if (raw == null)</code> before <code>raw.strip()</code> or catching <code>NumberFormatException</code> causes crashes on missing or malformed strings.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;
import java.util.function.Supplier;

public class Main {
    public static Optional<Integer> parsePositiveInt(String raw) {
        // TODO: parse raw safely, keep only > 0
        return Optional.empty();
    }

    public static int resolveTimeout(Map<String, String> cfg, Supplier<Integer> fallback) {
        // TODO: Optional.ofNullable(cfg.get("timeout")).flatMap(Main::parsePositiveInt).orElseGet(fallback)
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(resolveTimeout(Map.of("timeout", "30"), () -> 5));
    }
}`,
            hints: [
              "In `parsePositiveInt`: guard `if (raw == null) return Optional.empty();`, then `try { int v = Integer.parseInt(raw.strip()); return v > 0 ? Optional.of(v) : Optional.empty(); } catch (NumberFormatException e) { return Optional.empty(); }`.",
              "In `resolveTimeout`: `return Optional.ofNullable(cfg.get(\"timeout\")).flatMap(Main::parsePositiveInt).orElseGet(fallback);`."
            ],
            testHarness: `import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        AtomicInteger calls = new AtomicInteger(0);
        int a = Main.resolveTimeout(Map.of("timeout", "30"), () -> { calls.incrementAndGet(); return 5; });
        check("present '30' skips fallback", a == 30 && calls.get() == 0, "30 / calls=0", a + " / calls=" + calls.get());
        int b = Main.resolveTimeout(Map.of("timeout", "-5"), () -> { calls.incrementAndGet(); return 10; });
        check("invalid '-5' invokes fallback", b == 10 && calls.get() == 1, "10 / calls=1", b + " / calls=" + calls.get());
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u11-capstone",
      title: "Unit 11 Capstone: Generics, Lambdas & Streams",
      summary: "Combine generics, PECS wildcards, functional interfaces, and Stream aggregation pipelines.",
      objectives: [
        "Trace Stream execution & PECS signatures",
        "Connect Collectors with Map & record models",
        "Build an Order Revenue & Category Report"
      ],
      questions: [
        {
          id: "u11-cap-q1",
          type: "mcq",
          prompt: "What does this Stream pipeline print?",
          code: `List<Integer> nums = List.of(1, 2, 3, 4, 5);
int sum = nums.stream()
        .filter(n -> n % 2 == 1)
        .mapToInt(n -> n * n)
        .sum();
System.out.println(sum);`,
          options: ["`9`", "`25`", "`35`", "`55`"],
          answerIndex: 2,
          optionExplanations: [
            "`9` is only `3^2` (ignoring `1^2` and `5^2`), or `3` squared without summing earlier odd squares.",
            "`25` is only `5^2`, forgetting to add `1^2` (`1`) and `3^2` (`9`).",
            "Correct! Odd numbers `1, 3, 5` squared = `1 + 9 + 25 = 35`.",
            "`55` sums all squares `1 + 4 + 9 + 16 + 25` because it missed `.filter(n -> n % 2 == 1)`!"
          ],
          explanation: "`1^2 + 3^2 + 5^2 = 35`."
        },
        {
          id: "u11-cap-q2",
          type: "blank",
          prompt: "To accept ANY `List` of `Number` subtypes (`List<Integer>`, `List<Double>`, etc.) for reading, write `List<____>`:",
          placeholder: "? ...",
          acceptedAnswers: ["? extends Number", "List<? extends Number>"],
          explanation: "Producer Extends (`? extends Number`) allows reading `Number`s from any subtype list."
        }
      ],
      challenge: {
        id: "u11-cap-ch",
        shortTitle: "Revenue Pipeline",
        title: "Unit 11 Capstone Lab: Order Revenue & Top-Category Pipeline",
        shortGoal: "Group non-refunded `Order` records into a sorted `TreeMap` and filter top categories via Streams.",
        promptHtml: `
          <p>Given <code>record Order(String category, int cents, boolean refunded) {}</code>, implement in <code>Main</code>:</p>
          <ul>
            <li><code>Map&lt;String, Integer&gt; revenueByCategory(List&lt;Order&gt; orders)</code>: ignore refunded orders and sum <code>cents</code> per category into a <code>TreeMap</code>.</li>
            <li><code>List&lt;String&gt; highRevenueCategories(Map&lt;String, Integer&gt; totals, int minCents)</code>: return sorted categories with total &ge; <code>minCents</code> via Streams + <code>.toList()</code>.</li>
          </ul>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Forgetting <code>TreeMap::new</code> as the 2nd argument to <code>Collectors.groupingBy(...)</code> returns an unsorted <code>HashMap</code> instead of a sorted <code>TreeMap</code>!</li>
              <li>Filtering <code>o.refunded()</code> instead of <code>!o.refunded()</code> accidentally sums ONLY refunded orders!</li>
              <li>In <code>highRevenueCategories</code>, using <code>&gt; minCents</code> omits categories whose revenue exactly equals <code>minCents</code>.</li>
            </ul>
          </div>
        `,
        starterCode: `import java.util.*;
import java.util.stream.Collectors;

record Order(String category, int cents, boolean refunded) {}

public class Main {
    public static Map<String, Integer> revenueByCategory(List<Order> orders) {
        // TODO: filter !o.refunded(), group into TreeMap summing cents
        return new TreeMap<>();
    }

    public static List<String> highRevenueCategories(Map<String, Integer> totals, int minCents) {
        // TODO: stream entrySet -> filter >= minCents -> map key -> sorted -> toList
        return List.of();
    }

    public static void main(String[] args) {
        var orders = List.of(
            new Order("Books", 1500, false),
            new Order("Books", 2000, false),
            new Order("Games", 6000, true),
            new Order("Music", 1200, false)
        );
        var rev = revenueByCategory(orders);
        System.out.println(rev + " -> " + highRevenueCategories(rev, 2000));
    }
}`,
        hints: [
          "For `revenueByCategory`: `orders.stream().filter(o -> !o.refunded()).collect(Collectors.groupingBy(Order::category, TreeMap::new, Collectors.summingInt(Order::cents)))`.",
          "For `highRevenueCategories`: `totals.entrySet().stream().filter(e -> e.getValue() >= minCents).map(Map.Entry::getKey).sorted().toList()`."
        ],
        testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var orders = List.of(new Order("Books", 1500, false), new Order("Books", 2000, false), new Order("Games", 6000, true), new Order("Music", 1200, false));
        var rev = Main.revenueByCategory(orders);
        check("Books=3500, Games excluded", Integer.valueOf(3500).equals(rev.get("Books")) && !rev.containsKey("Games"), "{Books=3500, Music=1200}", rev);
        check("highRevenue >= 2000", List.of("Books").equals(Main.highRevenueCategories(rev, 2000)), "[Books]", Main.highRevenueCategories(rev, 2000));
    }
}`
      }
    }
  },

  // =========================================================================
  // UNIT 12: EXCEPTIONS, JAVA 21 PATTERN MATCHING & VIRTUAL THREADS
  // =========================================================================
  {
    id: "u12",
    number: 12,
    title: "Exceptions, Pattern Matching & Virtual Threads",
    flashcards: [
      {
        id: "fc-u12-1",
        front: "Contrast Checked vs Unchecked exceptions in Java.",
        back: "Checked (`Exception` subclasses except `RuntimeException`) must be caught or declared with `throws`. Unchecked (`RuntimeException`, `Error`) do not require `throws`."
      },
      {
        id: "fc-u12-2",
        front: "What is the Java 21 dominance rule inside a pattern-matching `switch`?",
        back: "More specific or `when`-guarded cases (`case Integer i when i < 0`) MUST appear BEFORE unguarded/broader cases (`case Integer i`), or compilation fails."
      },
      {
        id: "fc-u12-3",
        front: "How do Java 21 Virtual Threads scale blocking I/O workloads?",
        back: "Virtual threads (`Thread.ofVirtual()` / `Executors.newVirtualThreadPerTaskExecutor()`) are JVM-scheduled lightweight threads that unmount from OS carrier threads while blocking."
      }
    ],
    lessons: [
      {
        id: "u12-l1",
        code: "12.1",
        title: "Exceptions, Custom Errors & `try-with-resources`",
        summary: "Handle runtime failures cleanly, design domain exceptions, understand `finally` guarantees, and auto-close resources safely.",
        objectives: [
          "Order specific `catch` handlers before general ones",
          "Distinguish `finally` behavior from `return` statements inside `try/catch`",
          "Implement `AutoCloseable` with `try-with-resources`"
        ],
        conceptHtml: `
          <h3>1. Exception Hierarchy &amp; Catch Ordering</h3>
          <p><strong>The Problem / Why It Exists:</strong> Returning magic numbers like <code>-1</code> or <code>null</code> when parsing fails lets callers accidentally compute with <code>-1</code> instead of failing loudly. Exceptions separate the happy path from error recovery—while distinguishing bugs from expected external failures.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Every thrown object inherits from <code>Throwable</code> and splits into two main recovery rules:</p>
<pre><code>Throwable
  ├── Error                (JVM crash / OutOfMemory -&gt; do NOT catch)
  └── Exception
        ├── RuntimeException   -&gt; UNCHECKED (programming/validation bug, e.g. IllegalArgumentException)
        └── IOException, etc.  -&gt; CHECKED   (compiler FORCES catch or throws declaration)</code></pre>
          <p>When a <code>try</code> block throws, Java tests each <code>catch</code> block from top to bottom and enters the <strong>first</strong> matching type—so specific subclasses MUST come above broader superclasses!</p>
<pre><code class="language-java">try {
    return Integer.parseInt(raw);
} catch (NumberFormatException e) {            // WHY: catch specific subclass FIRST
    throw new InvalidPortException("Bad port");
} catch (RuntimeException e) {                 // WHY: broader fallback LAST (else unreachable error!)
    throw e;
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>catch (Exception e)</code> above <code>catch (NumberFormatException e)</code> (compile error: unreachable catch block!), or putting a <code>return</code> inside <code>finally</code> (which silently overwrites any exception or return value from <code>try</code>!). <em>Right:</em> Order <code>catch</code> blocks narrowest-to-broadest, and reserve <code>finally</code> strictly for cleanup.</p>

          <h3>2. <code>try-with-resources</code> &amp; Suppressed Exceptions</h3>
          <p><strong>The Problem / Why It Exists:</strong> Manually closing files, sockets, or DB connections in a <code>finally</code> block is easy to get wrong: if two resources open and closing the first throws, the second leaks—or worse, an exception thrown inside <code>finally</code> overwrites and hides the original error from <code>try</code>!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Any class implementing <code>AutoCloseable</code> (which has <code>void close()</code>) can be declared in <code>try (var a = ...; var b = ...)</code>. Java opens them top-to-bottom (<code>a</code> then <code>b</code>) and automatically calls <code>close()</code> in strict <strong>reverse LIFO order</strong> (<code>b.close()</code> then <code>a.close()</code>)—BEFORE any <code>catch</code> block runs! If both body and <code>close()</code> throw, the body's exception stays primary and <code>close()</code>'s error is preserved via <code>getSuppressed()</code>.</p>
<pre><code class="language-java">try (var in = openReader(); var out = openWriter()) { // WHY: auto-closes out first, then in
    copy(in, out);
} catch (IOException e) {                              // WHY: resources ALREADY closed before catch!
    log.error("Copy failed", e);
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Assuming <code>catch</code> runs before <code>close()</code>, or forgetting to implement <code>AutoCloseable</code> on custom connections/locks. <em>Right:</em> Remember the exact order: <strong>open -&gt; body -&gt; auto-close (reverse) -&gt; catch</strong>.</p>
        `,
        examples: [
          {
            title: "Reverse LIFO Closing in `try-with-resources`",
            code: `class Res implements AutoCloseable {
    private final String id;
    Res(String id) { this.id = id; System.out.println("Open " + id); }
    @Override public void close() { System.out.println("Close " + id); }
}

public class Main {
    public static void main(String[] args) {
        try (var a = new Res("A"); var b = new Res("B")) {
            System.out.println("Work");
        }
    }
}`,
            predictPrompt: "In what order do `Open` and `Close` print?",
            expectedOutput: "Open A\nOpen B\nWork\nClose B\nClose A",
            explanation: "Step 1: Entering `try (...)` constructs `a = new Res(\"A\")` (prints `Open A`), then constructs `b = new Res(\"B\")` (prints `Open B`). Step 2: The body runs `System.out.println(\"Work\")` (prints `Work`). Step 3: Exiting the `try` header triggers `AutoCloseable.close()` in reverse LIFO order: `b.close()` prints `Close B`, then `a.close()` prints `Close A`."
          }
        ],
        questions: [
          {
            id: "u12-l1-q1",
            type: "mcq",
            prompt: "What happens if `try { return 1; } finally { System.out.print(\"F \"); }` executes?",
            options: [
              "`finally` is skipped because `return` exits first",
              "Prints `F ` and returns `1`",
              "Compile error",
              "Returns `0`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Unlike `break`, `finally` ALWAYS executes even when `try` or `catch` executes `return`!",
              "Correct! The JVM runs `finally` before actually transferring control back to the caller with `1`.",
              "Returning from `try` with a `finally` block is completely valid Java.",
              "Since `finally` does not execute its own `return`, the saved return value `1` from `try` is still returned."
            ],
            explanation: "`finally` executes before `return` unwinds the stack frame."
          },
          {
            id: "u12-l1-q2",
            type: "mcq",
            prompt: "Which exception is CHECKED (forcing callers to catch or declare `throws`)?",
            options: ["`NullPointerException`", "`IllegalStateException`", "`IOException`", "`IndexOutOfBoundsException`"],
            answerIndex: 2,
            optionExplanations: [
              "`NullPointerException` extends `RuntimeException`, so it is unchecked (not forced by `throws`).",
              "`IllegalStateException` extends `RuntimeException`, so it is unchecked.",
              "Correct! `IOException` extends `Exception` directly (not `RuntimeException`), so it is checked.",
              "`IndexOutOfBoundsException` extends `RuntimeException`, so it is unchecked."
            ],
            explanation: "Every `Exception` subclass outside `RuntimeException` is checked."
          },
          {
            id: "u12-l1-q3",
            type: "mcq",
            prompt: "Why does `try { ... } catch (Exception e) { ... } catch (NumberFormatException e) { ... }` fail to compile?",
            options: [
              "Multiple `catch` blocks aren't allowed",
              "`Exception` already catches `NumberFormatException`, making the second `catch` unreachable",
              "`NumberFormatException` is checked",
              "Missing `finally`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Chaining multiple `catch` blocks on one `try` is completely valid as long as subclasses come before superclasses.",
              "Correct! Order `catch` blocks from most specific (`NumberFormatException`) to most general (`Exception`).",
              "`NumberFormatException` extends `IllegalArgumentException` -> `RuntimeException`, so it is unchecked.",
              "`finally` is always optional after `try` / `catch`."
            ],
            explanation: "Narrower exception subclasses must precede broader superclasses."
          },
          {
            id: "u12-l1-q4",
            type: "blank",
            prompt: "What interface must a custom resource implement to participate in `try (var x = new MyResource())`?",
            placeholder: "InterfaceName",
            acceptedAnswers: ["AutoCloseable", "java.lang.AutoCloseable", "Closeable"],
            explanation: "`AutoCloseable` provides `void close() throws Exception`."
          }
        ],
        challenges: [
          {
            id: "u12-l1-ch1",
            shortTitle: "Safe Port Parser",
            title: "Lab 12.1A: Validated `parsePort` with Custom Exception",
            shortGoal: "Wrap `NumberFormatException` and enforce `1..65535` via `InvalidPortException`.",
            promptHtml: `
              <p>Complete <code>Main.parsePort(String raw)</code> using the guided validation steps, throwing <code>InvalidPortException</code> for <code>null</code>, non-numeric text, or ports outside <code>1..65535</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>raw.strip()</code> BEFORE checking <code>if (raw == null)</code> throws <code>NullPointerException</code> instead of <code>InvalidPortException</code>!</li>
                  <li>Port <code>0</code> is invalid—valid TCP ports require <code>p &gt;= 1 &amp;&amp; p &lt;= 65535</code>.</li>
                  <li>Don't let raw <code>NumberFormatException</code> escape; catch it and throw <code>new InvalidPortException(...)</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `class InvalidPortException extends RuntimeException {
    public InvalidPortException(String msg) { super(msg); }
}

public class Main {
    public static int parsePort(String raw) {
        if (raw == null) {
            throw new InvalidPortException("Null port");
        }
        int port;
        try {
            // STEP 1: parse raw.strip() with Integer.parseInt(...)
            port = 0;
        } catch (NumberFormatException e) {
            // STEP 2: translate into InvalidPortException
            throw new InvalidPortException("Invalid number");
        }
        // STEP 3: if port < 1 || port > 65535 throw InvalidPortException; else return port
        return port;
    }

    public static void main(String[] args) {
        System.out.println(parsePort(" 8080 "));
    }
}`,
            hints: [
              "Inside `try`: `port = Integer.parseInt(raw.strip());`.",
              "After the `try-catch`: `if (port < 1 || port > 65535) throw new InvalidPortException(\"Out of range\"); return port;`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("parsePort(' 8080 ')", Main.parsePort(" 8080 ") == 8080, 8080, Main.parsePort(" 8080 "));
        boolean bad1 = false;
        try { Main.parsePort("abc"); } catch (InvalidPortException e) { bad1 = true; }
        check("rejects 'abc'", bad1, "InvalidPortException", bad1);
        boolean bad2 = false;
        try { Main.parsePort("70000"); } catch (InvalidPortException e) { bad2 = true; }
        check("rejects 70000", bad2, "InvalidPortException", bad2);
    }
}`
          },
          {
            id: "u12-l1-ch2",
            shortTitle: "AutoCloseable Tracker",
            title: "Lab 12.1B: Exception-Safe `AutoCloseable` Transaction",
            shortGoal: "Verify that `try-with-resources` closes a `Session` even when an exception is thrown.",
            promptHtml: `
              <p>Complete <code>class Session implements AutoCloseable</code> appending <code>"OPEN;"</code> on construction, <code>"WORK;"</code> in <code>doWork(boolean fail)</code> (throwing <code>IllegalStateException</code> if <code>fail</code> is true before appending!), and <code>"CLOSE;"</code> in <code>close()</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Appending <code>"WORK;"</code> <em>before</em> checking <code>if (fail)</code> corrupts the failure trace (<code>runSession(true)</code> must NOT contain <code>"WORK;"</code>).</li>
                  <li>Remember exact semicolons in <code>"WORK;"</code> and <code>"CLOSE;"</code>—no spaces or newlines!</li>
                </ul>
              </div>
            `,
            starterCode: `class Session implements AutoCloseable {
    private final StringBuilder log;

    public Session(StringBuilder log) {
        this.log = log;
        log.append("OPEN;");
    }

    public void doWork(boolean fail) {
        // TODO: if fail throw IllegalStateException, else append "WORK;"
    }

    @Override
    public void close() {
        // TODO: append "CLOSE;"
    }
}

public class Main {
    public static String runSession(boolean fail) {
        StringBuilder log = new StringBuilder();
        try (Session s = new Session(log)) {
            s.doWork(fail);
        } catch (IllegalStateException e) {
            log.append("CAUGHT;");
        }
        return log.toString();
    }

    public static void main(String[] args) {
        System.out.println(runSession(false));
        System.out.println(runSession(true));
    }
}`,
            hints: [
              "Notice `close()` runs BEFORE `catch (IllegalStateException e)`! So `runSession(true)` naturally produces `OPEN;CLOSE;CAUGHT;` as long as `doWork` throws before appending `\"WORK;\"`.",
              "Implement `if (fail) throw new IllegalStateException(\"boom\"); log.append(\"WORK;\");` in `doWork`, and `log.append(\"CLOSE;\");` in `close()`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("success flow", "OPEN;WORK;CLOSE;".equals(Main.runSession(false)), "OPEN;WORK;CLOSE;", Main.runSession(false));
        check("exception closes before catch", "OPEN;CLOSE;CAUGHT;".equals(Main.runSession(true)), "OPEN;CLOSE;CAUGHT;", Main.runSession(true));
    }
}`
          }
        ]
      },
      {
        id: "u12-l2",
        code: "12.2",
        title: "Java 21 Pattern Matching for `switch`, Nested Patterns & `when`",
        summary: "Deconstruct nested `record`s, combine `case null` with `when` guards, and satisfy Java 21's dominance & exhaustiveness rules.",
        objectives: [
          "Write Java 21 `switch` expressions with type & record patterns",
          "Deconstruct nested records directly inside `case` labels",
          "Order `when`-guarded cases cleanly without dominance errors"
        ],
        conceptHtml: `
          <h3>1. Finalized Java 21 Pattern Matching (<code>JEP 440</code> + <code>JEP 441</code>)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Handling polymorphic requests or nested trees in older Java forced clumsy chains of <code>if (obj == null)</code>, repeated <code>instanceof</code> checks, manual casts, and nested getter calls just to inspect two fields inside a wrapper.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java 21 lets <code>switch</code> test types, handle <code>null</code> safely inside the <code>switch</code>, <strong>deconstruct</strong> <code>record</code> fields directly (even nested records!), and filter with <code>when</code> guards—all checked at compile time for exhaustiveness:</p>
<pre><code>switch (obj) {
  case null                                -&gt; handle null without NPE!
  case Box(Point(int x, int y), var tag)     -&gt; unpacks Box AND Point fields in one shot!
  case String s when !s.isBlank()            -&gt; extra boolean condition on bound variable s
}</code></pre>
<pre><code class="language-java">return switch (obj) {
    case null -&gt; "Empty";                                    // WHY: avoids NullPointerException on switch
    case Segment(Point(var x1, var y1), Point(var x2, var y2))
         when x1 == x2 &amp;&amp; y1 == y2 -&gt; "Zero-length";         // WHY: nested deconstruction + guard
    case Segment(Point(var x1, var y1), Point(var x2, var y2)) -&gt; "Line";
    default -&gt; "Other";
};</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Checking <code>case String s</code> without <code>case null</code> and passing <code>null</code> into the switch (still throws <code>NullPointerException</code>!). <em>Right:</em> Include <code>case null -&gt; ...</code> (or <code>case null, default -&gt; ...</code>) whenever inputs might be <code>null</code>.</p>

          <h3>2. Pattern Dominance Rule (Most Specific First!)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Putting a catch-all type like <code>case Number n</code> or an unguarded <code>case Segment(...)</code> above a guarded/narrower case makes the second case impossible to reach—Java rejects that as a compile-time error.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Think of a <code>switch</code> top-to-bottom as a sieve: put the finest, most specific holes (subtypes and <code>when</code> guards) at the top, and broader patterns below them.</p>
<pre><code class="language-java">// WRONG ORDER (compile error: case Integer i is dominated!):
// case Number n -&gt; ...;   case Integer i -&gt; ...;

// RIGHT ORDER:
// case Integer i when i &lt; 0 -&gt; ...;   // most specific (guarded subtype)
// case Integer i            -&gt; ...;   // unguarded subtype
// case Number n             -&gt; ...;   // broader supertype</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Putting unguarded <code>case Post(var p, int b) -&gt; ...</code> ABOVE <code>case Post(var p, int b) when b &gt; 1024 -&gt; ...</code>. <em>Right:</em> Always put <code>when</code>-guarded cases BEFORE the unguarded pattern of the same record/type.</p>
        `,
        examples: [
          {
            title: "Nested Record Deconstruction + `when` Guard",
            code: `record Point(int x, int y) {}
record Segment(Point start, Point end) {}

public class Main {
    static String describe(Object obj) {
        return switch (obj) {
            case null -> "null";
            case Segment(Point(int x1, int y1), Point(int x2, int y2)) when x1 == x2 && y1 == y2 -> "Zero-length";
            case Segment(Point(var x1, var y1), Point(var x2, var y2)) -> "(%d,%d)->(%d,%d)".formatted(x1, y1, x2, y2);
            default -> "Other";
        };
    }

    public static void main(String[] args) {
        System.out.println(describe(new Segment(new Point(1, 2), new Point(1, 2))));
        System.out.println(describe(new Segment(new Point(0, 0), new Point(3, 4))));
    }
}`,
            predictPrompt: "What prints for the two `Segment` values?",
            expectedOutput: "Zero-length\n(0,0)->(3,4)",
            explanation: "Step 1: Calling `describe(new Segment(new Point(1, 2), new Point(1, 2)))` skips `case null` and matches the guarded case `case Segment(...) when x1 == x2 && y1 == y2` because `(1 == 1 && 2 == 2)` is true -> prints `Zero-length`. Step 2: Calling `describe(new Segment(new Point(0, 0), new Point(3, 4)))` fails the `when` guard (`0 != 3`), falls through to the unguarded `case Segment(...)`, and formats `(0,0)->(3,4)`."
          }
        ],
        questions: [
          {
            id: "u12-l2-q1",
            type: "mcq",
            prompt: "Why does `switch (obj) { case Number n -> 1; case Integer i -> 2; default -> 3; }` fail to compile?",
            options: [
              "`Number` is abstract",
              "`case Number n` dominates `case Integer i` because every `Integer` IS-A `Number`",
              "`Integer` cannot be in a `switch`",
              "Missing `yield`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Abstract types and interfaces (like `Number` or `sealed interface`) work completely fine in Java 21 pattern matching `switch`es.",
              "Correct! Supertype `Number` matches every `Integer`, making `case Integer i` unreachable.",
              "Reference wrapper types (`Integer`, `Double`, `String`, records) all work in Java 21 pattern `switch`.",
              "Arrow rules (`-> expr;`) return values directly without needing `yield` (only multi-statement `{ ... }` blocks require `yield`)."
            ],
            explanation: "Always place subtype patterns (`Integer`) before supertype patterns (`Number`)."
          },
          {
            id: "u12-l2-q2",
            type: "mcq",
            prompt: "In `switch (s) { case null -> \"NULL\"; case String x when x.isBlank() -> \"BLANK\"; case String x -> x; }`, what happens if `s` is `null`?",
            options: [
              "Throws `NullPointerException`",
              "Returns `\"NULL\"` cleanly",
              "Matches `case String x`",
              "Compile error"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`switch` only throws `NullPointerException` when `case null` is missing; adding `case null` handles `null` cleanly!",
              "Correct! Java 21 handles `null` directly via `case null`.",
              "`null` is never an instance of `String`, so it would not match `case String x` even if `case null` came later.",
              "`case null` paired with guarded `case String x when ...` is standard valid Java 21 syntax."
            ],
            explanation: "Adding `case null` handles null references gracefully inside `switch`."
          },
          {
            id: "u12-l2-q3",
            type: "mcq",
            prompt: "Can you use `var` inside a Java 21 record pattern like `case Point(var x, var y)`?",
            options: [
              "No, exact types are mandatory",
              "Yes—`var` infers the exact component types of `Point`",
              "Only if `Point` is generic",
              "Only for `String` components"
            ],
            answerIndex: 1,
            optionExplanations: [
              "While explicit types (`int x`) are allowed, Java 21 also explicitly lets you write `var x` inside record patterns!",
              "Correct! `var` keeps nested record patterns concise while staying statically typed.",
              "`var` type inference inside record patterns works for BOTH non-generic and generic records.",
              "`var` infers whatever component type the record declares (`int`, `Point`, `String`, etc.)."
            ],
            explanation: "`var` works inside record patterns to infer component types cleanly."
          },
          {
            id: "u12-l2-q4",
            type: "blank",
            prompt: "Which keyword introduces a boolean guard condition on a pattern inside a Java 21 `switch` case?",
            placeholder: "keyword",
            acceptedAnswers: ["when"],
            explanation: "`when` attaches an arbitrary boolean guard after a pattern."
          }
        ],
        challenges: [
          {
            id: "u12-l2-ch1",
            shortTitle: "Pattern Router",
            title: "Lab 12.2A: Java 21 Pattern-Matching HTTP Router",
            shortGoal: "Route `Request` records with `case null`, record patterns, and `when` guards.",
            promptHtml: `
              <p>Complete <code>Main.handle(Request req)</code> using the guided Java 21 <code>switch</code> template:</p>
              <ul>
                <li><code>null</code> &rarr; <code>"400 Bad Request"</code></li>
                <li><code>Get("/health")</code> &rarr; <code>"200 OK"</code>; any other <code>Get(p)</code> &rarr; <code>"GET " + p</code></li>
                <li><code>Post(p, b)</code> when <code>b &gt; 1024</code> &rarr; <code>"413 Payload Too Large"</code>; else <code>"POST " + p + " (" + b + "B)"</code></li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Placing unguarded <code>case Get(var p)</code> ABOVE <code>case Get(var p) when "/health".equals(p)</code> triggers a dominance compile error! Always put the <code>when</code>-guarded case first.</li>
                  <li>Same rule for <code>Post</code>: put <code>case Post(var p, int b) when b &gt; 1024</code> BEFORE unguarded <code>case Post(var p, int b)</code>.</li>
                  <li>Forgetting <code>case null</code> causes <code>Main.handle(null)</code> to throw <code>NullPointerException</code> instead of returning <code>"400 Bad Request"</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `sealed interface Request permits Get, Post {}
record Get(String path) implements Request {}
record Post(String path, int bodyBytes) implements Request {}

public class Main {
    public static String handle(Request req) {
        return switch (req) {
            // STEP 1: case null -> "400 Bad Request";
            // STEP 2: guarded Get("/health"), then unguarded Get(var p)
            // STEP 3: guarded Post(var p, int b) when b > 1024, then unguarded Post(var p, int b)
            case null, default -> "";
        };
    }

    public static void main(String[] args) {
        System.out.println(handle(new Get("/health")));
        System.out.println(handle(new Post("/upload", 2048)));
    }
}`,
            hints: [
              "Replace `case null, default` with separate `case null -> \"400 Bad Request\";` and the four sealed pattern arms.",
              "Remember guarded arms come BEFORE unguarded ones: `case Get(var p) when \"/health\".equals(p) -> \"200 OK\"; case Get(var p) -> \"GET \" + p;` (because `Request` is `sealed` and covers `Get` + `Post`, no `default` is needed!)."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("null -> 400", "400 Bad Request".equals(Main.handle(null)), "400 Bad Request", Main.handle(null));
        check("GET /health -> 200", "200 OK".equals(Main.handle(new Get("/health"))), "200 OK", Main.handle(new Get("/health")));
        check("GET /api", "GET /api".equals(Main.handle(new Get("/api"))), "GET /api", Main.handle(new Get("/api")));
        check("POST >1024 -> 413", "413 Payload Too Large".equals(Main.handle(new Post("/up", 2048))), "413 Payload Too Large", Main.handle(new Post("/up", 2048)));
        check("POST ok", "POST /up (128B)".equals(Main.handle(new Post("/up", 128))), "POST /up (128B)", Main.handle(new Post("/up", 128)));
    }
}`
          },
          {
            id: "u12-l2-ch2",
            shortTitle: "Nested Box Eval",
            title: "Lab 12.2B: Nested Discounted Cart Matcher",
            shortGoal: "Deconstruct nested `Item` inside `LineItem` with `when` guards.",
            promptHtml: `
              <p>Given <code>record Item(String category, int priceCents) {}</code> and <code>record LineItem(Item item, int qty) {}</code>, implement <code>Main.lineTotalCents(Object obj)</code> using Java 21 <code>switch</code>:</p>
              <ul>
                <li><code>null</code> &rarr; <code>0</code></li>
                <li><code>LineItem(Item(var cat, int p), int q) when "BOOK".equals(cat) &amp;&amp; q &gt;= 3</code> &rarr; 10% off: <code>(int) (p * q * 0.9)</code></li>
                <li><code>LineItem(Item(var cat, int p), int q)</code> &rarr; <code>p * q</code></li>
                <li><code>default</code> &rarr; <code>0</code></li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Watch dominance order: put the <code>when "BOOK".equals(cat) &amp;&amp; q &gt;= 3</code> arm BEFORE the unguarded <code>LineItem</code> arm!</li>
                  <li>Use <code>"BOOK".equals(cat)</code> (null-safe) instead of <code>cat.equals("BOOK")</code> just in case <code>cat</code> is <code>null</code>.</li>
                  <li>Don't forget <code>case null -&gt; 0;</code> (or <code>case null, default -&gt; 0;</code>).</li>
                </ul>
              </div>
            `,
            starterCode: `record Item(String category, int priceCents) {}
record LineItem(Item item, int qty) {}

public class Main {
    public static int lineTotalCents(Object obj) {
        // TODO: nested record pattern switch
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(lineTotalCents(new LineItem(new Item("BOOK", 1000), 3)));
    }
}`,
            hints: [
              "Start with `return switch (obj) { case null -> 0;` and put the guarded nested record arm first.",
              "Guarded arm: `case LineItem(Item(var cat, int p), int q) when \"BOOK\".equals(cat) && q >= 3 -> (int) (p * q * 0.9);`, followed by unguarded `LineItem` and `default -> 0;`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("3 books 10% off", Main.lineTotalCents(new LineItem(new Item("BOOK", 1000), 3)) == 2700, 2700, Main.lineTotalCents(new LineItem(new Item("BOOK", 1000), 3)));
        check("2 books full price", Main.lineTotalCents(new LineItem(new Item("BOOK", 1000), 2)) == 2000, 2000, Main.lineTotalCents(new LineItem(new Item("BOOK", 1000), 2)));
        check("null -> 0", Main.lineTotalCents(null) == 0, 0, Main.lineTotalCents(null));
    }
}`
          }
        ]
      },
      {
        id: "u12-l3",
        code: "12.3",
        title: "Concurrency, Race Conditions & Java 21 Virtual Threads",
        summary: "Prevent data races with `AtomicInteger` or `Future` aggregation, and run high-throughput concurrent tasks with Java 21 Virtual Threads.",
        objectives: [
          "Explain why `count++` is NOT atomic across concurrent threads",
          "Submit concurrent work via `Executors.newVirtualThreadPerTaskExecutor()`",
          "Aggregate results safely using `Future`s or `AtomicInteger`"
        ],
        conceptHtml: `
          <h3>1. Why <code>count++</code> Fails Under Concurrency</h3>
          <p><strong>The Problem / Why It Exists:</strong> A counter shared across 50 concurrent threads often finishes at <code>9,842</code> instead of <code>10,000</code>—and works randomly on some runs while failing in production under load!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Although <code>count++</code> looks atomic on screen, the CPU executes three separate instructions: <strong>(1) READ</strong> <code>count</code>, <strong>(2) ADD 1</strong>, <strong>(3) WRITE</strong> back. Two threads running at once can both read <code>0</code> and both write back <code>1</code>, silently losing an increment (a <strong>race condition</strong>):</p>
<pre><code>Thread A: READ count (0) -&gt; +1 (=1) ---------------&gt; WRITE count = 1
Thread B:        READ count (0) -&gt; +1 (=1) -&gt; WRITE count = 1   (LOST UPDATE!)</code></pre>
<pre><code class="language-java">AtomicInteger hits = new AtomicInteger(0);
hits.incrementAndGet();          // WHY: single atomic hardware CAS operation; zero lost updates!</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Adding <code>volatile int count</code> and assuming <code>count++</code> is now thread-safe (<code>volatile</code> only solves visibility, NOT atomic read-modify-write!). <em>Right:</em> Eliminate shared mutable state (return values via <code>Future&lt;T&gt;</code>) OR use <code>AtomicInteger</code> / <code>synchronized</code>.</p>

          <h3>2. Java 21 Virtual Threads (<code>JEP 444</code>)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Traditional platform threads reserve a 1-to-1 OS kernel thread (~1 MB stack each), so spawning 50,000 threads for slow network/DB I/O crashes memory or stalls the OS scheduler.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java 21 <strong>Virtual Threads</strong> are tiny JVM-managed tasks (~few KB each) multiplexed onto a small pool of OS <em>carrier threads</em>. Whenever a virtual thread blocks on I/O or <code>Future.get()</code>, the JVM smoothly <strong>unmounts</strong> it so another virtual thread runs on that OS core immediately. Putting <code>Executors.newVirtualThreadPerTaskExecutor()</code> inside <code>try-with-resources</code> automatically awaits every submitted task before exiting the block!</p>
<pre><code class="language-java">List&lt;Future&lt;Integer&gt;&gt; futures = new ArrayList&lt;&gt;();
try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int v : nums) futures.add(exec.submit(() -&gt; v * v)); // WHY: each runs on a virtual thread
}                                                              // WHY: close() waits for ALL tasks!
int total = 0;
for (var f : futures) total += f.get();                        // WHY: zero shared mutable state!</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Using Virtual Threads to speed up pure CPU-bound math (CPU work can't unmount, so you're still bounded by CPU cores), or forgetting <code>try (...)</code> and reading unsynchronized results before tasks finish. <em>Right:</em> Use <code>try (var exec = Executors.newVirtualThreadPerTaskExecutor())</code> for I/O concurrency and collect results via <code>Future&lt;T&gt;</code> or thread-safe atomics.</p>
        `,
        examples: [
          {
            title: "Concurrent Virtual-Thread Execution with `Future`s",
            code: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        List<Future<String>> results = new ArrayList<>();
        try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 1; i <= 4; i++) {
                final int id = i;
                results.add(exec.submit(() -> "Task-" + id + " virtual=" + Thread.currentThread().isVirtual()));
            }
        }
        for (var f : results) System.out.println(f.get());
    }
}`,
            predictPrompt: "What does `Thread.currentThread().isVirtual()` return inside each submitted task?",
            expectedOutput: "Task-1 virtual=true\nTask-2 virtual=true\nTask-3 virtual=true\nTask-4 virtual=true",
            explanation: "Step 1: `try (var exec = Executors.newVirtualThreadPerTaskExecutor())` submits 4 tasks (`id = 1..4`) and stores their `Future<String>` handles in `results`. Step 2: Inside each task, `Thread.currentThread().isVirtual()` returns `true` because the executor spawns a virtual thread per task. Step 3: When the `try (...)` block closes, `exec.close()` waits until all 4 virtual threads finish, and the final loop prints `Task-1..4 virtual=true` in submission order."
          }
        ],
        questions: [
          {
            id: "u12-l3-q1",
            type: "mcq",
            prompt: "If 10 virtual threads each execute `sharedInt++` 1,000 times on an ordinary `int` field without synchronization, what happens?",
            options: [
              "Always finishes at `10,000` because virtual threads are single-threaded",
              "Lost updates can occur due to non-atomic read-modify-write race conditions; use `AtomicInteger` or `synchronized`",
              "Throws `ConcurrentModificationException`",
              "Virtual threads skip `++`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Trap: Virtual threads STILL execute concurrently across multiple OS carrier threads, so unsynchronized `sharedInt++` still suffers race conditions!",
              "Correct! Virtual threads still require thread-safety (`AtomicInteger` / locks / immutability) for shared mutable state.",
              "`ConcurrentModificationException` occurs when structurally modifying a collection while iterating over it—not on `int++` races.",
              "`sharedInt++` executes normally on every virtual thread, just non-atomically so updates overwrite each other."
            ],
            explanation: "Virtual threads share the same concurrency memory rules as platform threads."
          },
          {
            id: "u12-l3-q2",
            type: "mcq",
            prompt: "Why is `try (var exec = Executors.newVirtualThreadPerTaskExecutor()) { ... }` safe without manually calling `exec.awaitTermination(...)`?",
            options: [
              "`ExecutorService` implements `AutoCloseable`, and `close()` shuts down and awaits all submitted tasks automatically",
              "Virtual threads exit immediately",
              "`try` skips closing executors",
              "Java runs tasks sequentially"
            ],
            answerIndex: 0,
            optionExplanations: [
              "Correct! Java 19–21 `ExecutorService.close()` blocks until all submitted tasks finish.",
              "Tasks run asynchronously and may take time—`close()` waits for them rather than tasks finishing instantaneously.",
              "`try-with-resources` ALWAYS invokes `close()` at the end of the `try` block, whether it finishes normally or throws.",
              "Submitted tasks run concurrently across virtual threads—the `close()` method is what synchronizes completion at block exit."
            ],
            explanation: "`ExecutorService.close()` guarantees structured completion at the end of the `try` block."
          },
          {
            id: "u12-l3-q3",
            type: "mcq",
            prompt: "When do Java 21 Virtual Threads deliver the biggest performance advantage over a small fixed OS thread pool?",
            options: [
              "Pure CPU-bound number crunching with zero I/O",
              "High-concurrency I/O-bound workloads (thousands of waiting HTTP/DB tasks)",
              "Sorting a 10-element `int[]`",
              "Replacing `StringBuilder`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Pure CPU work never blocks/unmounts, so you remain limited by physical CPU cores—parallel streams or `ForkJoinPool` suit CPU crunching better.",
              "Correct! Virtual threads scale to tens of thousands of blocking I/O tasks with minimal memory.",
              "Spawning an executor for 10 integers adds overhead instead of speed; stick to `Arrays.sort`.",
              "`StringBuilder` is an unrelated mutable string buffer."
            ],
            explanation: "Virtual threads excel at high-concurrency blocking I/O workloads."
          },
          {
            id: "u12-l3-q4",
            type: "blank",
            prompt: "Which thread-safe class in `java.util.concurrent.atomic` provides lock-free `.incrementAndGet()`?",
            placeholder: "ClassName",
            acceptedAnswers: ["AtomicInteger"],
            explanation: "`AtomicInteger` performs atomic compare-and-swap increments safely across threads."
          }
        ],
        challenges: [
          {
            id: "u12-l3-ch1",
            shortTitle: "Virtual Squares",
            title: "Lab 12.3A: Virtual-Thread Parallel `Future` Aggregator",
            shortGoal: "Compute squares concurrently using `Executors.newVirtualThreadPerTaskExecutor()`.",
            promptHtml: `
              <p>Complete <code>public static int sumSquaresParallel(List&lt;Integer&gt; values)</code> using the guided <code>try (var exec = Executors.newVirtualThreadPerTaskExecutor())</code> and <code>Future&lt;Integer&gt;</code> aggregation template.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li><code>Future.get()</code> throws checked exceptions (<code>InterruptedException</code>, <code>ExecutionException</code>)—wrap it in <code>try-catch</code>!</li>
                  <li>Sharing a plain mutable <code>int sum = 0</code> across lambdas fails to compile (effectively-final rule) and would race anyway—collecting <code>Future&lt;Integer&gt;</code>s avoids shared mutable state completely.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static int sumSquaresParallel(List<Integer> values) {
        List<Future<Integer>> futures = new ArrayList<>();
        try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int v : values) {
                // STEP 1: submit () -> v * v to exec and add Future to futures

            }
        }
        int total = 0;
        try {
            // STEP 2: iterate futures and add f.get() into total

        } catch (InterruptedException | ExecutionException e) {
            throw new RuntimeException(e);
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println(sumSquaresParallel(List.of(2, 3, 4)));
    }
}`,
            hints: [
              "Inside `try (var exec = ...)`: `futures.add(exec.submit(() -> v * v));`.",
              "In the second loop: `for (Future<Integer> f : futures) total += f.get();`."
            ],
            testHarness: `import java.util.List;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("sumSquares(2,3,4) == 29", Main.sumSquaresParallel(List.of(2, 3, 4)) == 29, 29, Main.sumSquaresParallel(List.of(2, 3, 4)));
        check("empty == 0", Main.sumSquaresParallel(List.of()) == 0, 0, Main.sumSquaresParallel(List.of()));
    }
}`
          },
          {
            id: "u12-l3-ch2",
            shortTitle: "Atomic Counter",
            title: "Lab 12.3B: Thread-Safe `AtomicInteger` Batch Counter",
            shortGoal: "Accumulate counts across 50 virtual threads safely using `AtomicInteger`.",
            promptHtml: `
              <p>Implement <code>public static int countVirtualMatches(int tasks, int perTask)</code> spawning <code>tasks</code> virtual threads that each increment an <code>AtomicInteger</code> <code>perTask</code> times, returning the exact final count <code>tasks * perTask</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Returning <code>total.get()</code> BEFORE the <code>try (var exec = ...)</code> block exits reads an incomplete count because virtual threads may still be running! Wait until the <code>try</code> block closes.</li>
                  <li>Never replace <code>AtomicInteger</code> with a plain <code>int[] count = {0}; count[0]++;</code>—that compiles inside lambdas yet suffers lost updates under concurrency!</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static int countVirtualMatches(int tasks, int perTask) {
        AtomicInteger total = new AtomicInteger(0);
        // TODO: try (var exec = Executors.newVirtualThreadPerTaskExecutor()) submit tasks
        return total.get();
    }

    public static void main(String[] args) {
        System.out.println(countVirtualMatches(50, 200));
    }
}`,
            hints: [
              "Approach: wrap `try (var exec = Executors.newVirtualThreadPerTaskExecutor())` so `exec.close()` automatically waits for every task before `return total.get();` executes.",
              "Inside the block: `for (int i = 0; i < tasks; i++) exec.submit(() -> { for (int j = 0; j < perTask; j++) total.incrementAndGet(); });`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int res = Main.countVirtualMatches(50, 200);
        check("50 * 200 == 10000 with zero lost updates", res == 10000, 10000, res);
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u12-capstone",
      title: "Unit 12 Capstone: Exceptions, Pattern Matching & Virtual Threads",
      summary: "Final course synthesis combining custom exceptions, Java 21 `sealed` + `record` pattern matching with `when` guards, and Virtual Threads.",
      objectives: [
        "Trace `try-catch-finally` & exception propagation",
        "Verify Java 21 pattern dominance & virtual thread concurrency",
        "Build a Resilient Command Dispatcher"
      ],
      questions: [
        {
          id: "u12-cap-q1",
          type: "mcq",
          prompt: "What prints and returns when calling `test(0)`?",
          code: `static String test(int x) {
    try {
        int y = 10 / x;
        return "OK:" + y;
    } catch (ArithmeticException e) {
        return "CATCH";
    } finally {
        System.out.print("FINALLY ");
    }
}`,
          options: [
            "Prints nothing, returns `CATCH`",
            "Prints `FINALLY `, returns `CATCH`",
            "Prints `FINALLY `, returns `OK:0`",
            "Throws `ArithmeticException`"
          ],
          answerIndex: 1,
          optionExplanations: [
            "Even though `catch` executes `return \"CATCH\"`, `finally` ALWAYS executes before the method returns!",
            "Correct! `10 / 0` enters `catch`, `finally` prints `FINALLY ` before returning `\"CATCH\"`.",
            "`10 / 0` throws `ArithmeticException` on line 3 before `return \"OK:\" + y` is ever reached.",
            "The `catch (ArithmeticException e)` block catches `10 / 0` cleanly, so no exception escapes."
          ],
          explanation: "`finally` executes prior to exiting via `return`."
        },
        {
          id: "u12-cap-q2",
          type: "blank",
          prompt: "Which Java 21 `Executors` factory method spawns a fresh lightweight virtual thread per submitted task?",
          placeholder: "Executors.____()",
          acceptedAnswers: ["newVirtualThreadPerTaskExecutor", "newVirtualThreadPerTaskExecutor()", "Executors.newVirtualThreadPerTaskExecutor()"],
          explanation: "`Executors.newVirtualThreadPerTaskExecutor()` creates an `AutoCloseable` virtual-thread executor."
        }
      ],
      challenge: {
        id: "u12-cap-ch",
        shortTitle: "Command Dispatcher",
        title: "Unit 12 Capstone Lab: Resilient Java 21 Command Dispatcher",
        shortGoal: "Combine custom exceptions, sealed records, Java 21 pattern-matching `switch`, and Virtual Threads.",
        promptHtml: `
          <p>Implement <code>Main.dispatch(Command cmd)</code> and <code>Main.dispatchAllVirtual(List&lt;Command&gt; cmds)</code>:</p>
          <ul>
            <li><code>null</code> &rarr; throw <code>CommandException("Null command")</code></li>
            <li><code>Ping()</code> &rarr; <code>"PONG"</code></li>
            <li><code>AddTask(name, priority)</code> when <code>name == null || name.isBlank() || priority &lt; 1 || priority &gt; 5</code> &rarr; throw <code>CommandException("Invalid task")</code></li>
            <li>Valid <code>AddTask(name, priority)</code> &rarr; <code>"TASK:" + name.strip() + ":P" + priority</code></li>
            <li><code>dispatchAllVirtual(cmds)</code> executes each via <code>Executors.newVirtualThreadPerTaskExecutor()</code> preserving order.</li>
          </ul>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Dominance trap: put the <code>when n == null || n.isBlank() || p &lt; 1 || p &gt; 5</code> arm BEFORE the unguarded <code>case AddTask(var n, int p)</code> arm!</li>
              <li>Writing results from virtual threads into a shared <code>ArrayList</code> loses order and races—collect <code>List&lt;Future&lt;String&gt;&gt;</code> and map <code>f.get()</code> sequentially in submission order!</li>
              <li>Don't forget <code>name.strip()</code> on valid tasks (<code>" Build "</code> &rarr; <code>"TASK:Build:P2"</code>).</li>
            </ul>
          </div>
        `,
        starterCode: `import java.util.*;
import java.util.concurrent.*;

class CommandException extends RuntimeException {
    public CommandException(String msg) { super(msg); }
}

sealed interface Command permits Ping, AddTask {}
record Ping() implements Command {}
record AddTask(String name, int priority) implements Command {}

public class Main {
    public static String dispatch(Command cmd) {
        // TODO: Java 21 switch with case null, record patterns & when guard
        return "";
    }

    public static List<String> dispatchAllVirtual(List<Command> cmds) {
        // TODO: submit to Executors.newVirtualThreadPerTaskExecutor()
        return List.of();
    }

    public static void main(String[] args) {
        System.out.println(dispatchAllVirtual(List.of(new Ping(), new AddTask(" Deploy ", 1))));
    }
}`,
        hints: [
          "For `dispatch`: `return switch (cmd) { case null -> throw new CommandException(\"Null command\"); case Ping() -> \"PONG\"; case AddTask(var n, int p) when n == null || n.isBlank() || p < 1 || p > 5 -> throw new CommandException(\"Invalid task\"); case AddTask(var n, int p) -> \"TASK:\" + n.strip() + \":P\" + p; };`.",
          "For `dispatchAllVirtual`: submit `exec.submit(() -> dispatch(c))` into `List<Future<String>>`, exit the `try (var exec = ...)` block, then extract `f.get()` into a `List<String>`."
        ],
        testHarness: `import java.util.List;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("Ping -> PONG", "PONG".equals(Main.dispatch(new Ping())), "PONG", Main.dispatch(new Ping()));
        check("AddTask -> TASK:Build:P2", "TASK:Build:P2".equals(Main.dispatch(new AddTask(" Build ", 2))), "TASK:Build:P2", Main.dispatch(new AddTask(" Build ", 2)));
        boolean threwNull = false;
        try { Main.dispatch(null); } catch (CommandException e) { threwNull = true; }
        check("null throws CommandException", threwNull, "CommandException", threwNull);
        boolean threwPri = false;
        try { Main.dispatch(new AddTask("Fix", 9)); } catch (CommandException e) { threwPri = true; }
        check("priority 9 throws CommandException", threwPri, "CommandException", threwPri);
        List<String> batch = Main.dispatchAllVirtual(List.of(new Ping(), new AddTask("Test", 3)));
        check("dispatchAllVirtual order", List.of("PONG", "TASK:Test:P3").equals(batch), "[PONG, TASK:Test:P3]", batch);
    }
}`
      }
    }
  }
);