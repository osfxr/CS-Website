window.JAVA21_UNITS = window.JAVA21_UNITS || [];

window.JAVA21_UNITS.push(
  // =========================================================================
  // UNIT 7: INHERITANCE, POLYMORPHISM & SEALED HIERARCHIES
  // =========================================================================
  {
    id: "u7",
    number: 7,
    title: "Inheritance, Polymorphism & Sealed Types",
    flashcards: [
      {
        id: "fc-u7-1",
        front: "In `Parent ref = new Child();`, what determines WHICH methods compile vs WHICH implementation executes?",
        back: "The compile-time reference type (`Parent`) determines which method signatures are visible; the runtime object (`Child`) determines which overridden instance method executes."
      },
      {
        id: "fc-u7-2",
        front: "Are `static` methods, `private` methods, or fields polymorphic in Java?",
        back: "No. Fields and `static` methods bind statically to the compile-time reference type (hiding, not overriding)."
      },
      {
        id: "fc-u7-3",
        front: "How do `sealed` interfaces and `record`s work together in Java 21?",
        back: "`sealed interface Shape permits Circle, Rect` closes the subtype set at compile time, enabling exhaustive `switch` expressions with zero `default` branch."
      }
    ],
    lessons: [
      {
        id: "u7-l1",
        code: "7.1",
        title: "`extends`, `super` Chaining & `@Override`",
        summary: "Extend base classes with `extends`, chain constructors top-down with `super(...)`, and protect method overrides with `@Override`.",
        objectives: [
          "Trace constructor initialization order from `Object` down to subclass",
          "Invoke superclass constructors and methods via `super(...)` and `super.method()`",
          "Explain overriding vs overloading vs hiding"
        ],
        conceptHtml: `
          <h3>1. <code>is-a</code> Inheritance &amp; Top-Down <code>super(...)</code> Constructor Order</h3>
          <p><strong>The Problem:</strong> A <code>Manager</code> has everything an <code>Employee</code> has (<code>name</code>, <code>annualSalary</code>) plus <code>annualBonus</code>. Copy-pasting all fields and methods into both classes duplicates code and prevents storing both in an <code>Employee[]</code> array.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Think of a subclass heap object as an onion with the superclass core at the center: Java MUST build the inner <code>Parent</code> core <em>first</em> before layering <code>Child</code>'s own fields on top:</p>
          <pre class="code-block">new Manager("Priya", 120000, 24000)
  1) Line 1: super("Priya", 120000)  --&gt; initializes Employee { name, annualSalary }
  2) Child fields &amp; body             --&gt; initializes Manager  { annualBonus }</pre>
          <pre class="code-block"><code>class Manager extends Employee {
    private final double annualBonus;
    public Manager(String name, double salary, double bonus) {
        super(name, salary);            // WHY line 1: builds Employee base; omitting fails if Parent lacks ()
        this.annualBonus = bonus;
    }
}</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Forgetting Explicit <code>super(...)</code> When Parent Has Parameters</strong>
            If <code>Parent</code> defines <code>Parent(int id)</code> (so it has no 0-arg constructor), writing <code>Child() {}</code> fails compilation because Java's hidden <code>super()</code> call has no matching constructor!
          </div>

          <h3>2. Method Overriding, <code>@Override</code> &amp; <code>super.method()</code></h3>
          <p><strong>The Problem:</strong> A subclass sometimes needs to customize parent behavior—and tiny signature typos (<code>monthlypay()</code>) silently create a brand-new method instead of overriding!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Always tag subclass overrides with <code>@Override</code> so the compiler verifies an exact signature match in the parent class (equal or wider visibility—never narrower—and same or narrower covariant return type). To build <em>on top</em> of parent logic instead of repeating it, call <code>super.methodName()</code>.</p>
          <pre class="code-block"><code>@Override                               // WHY: fails fast at compile time if method name/params typo!
public double monthlyPay() {
    return super.monthlyPay() + annualBonus / 12.0; // WHY super.: calls Parent logic (without infinite recursion)
}</code></pre>

          <h3>3. Overridable Calls Inside Constructors (Hidden Hazard)</h3>
          <p><strong>The Problem:</strong> Calling a non-<code>final</code> instance method inside a superclass constructor runs the subclass's overridden version <em>before</em> the subclass's fields are initialized!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Remember top-down construction: during <code>super()</code>, subclass fields like <code>private final String label = "VIP";</code> are still <code>null</code> or <code>0</code>! Keep constructors restricted to assigning fields and calling <code>private</code>/<code>final</code> helpers.</p>
        `,
        stepper: {
          title: "Top-Down Constructor Execution Order",
          code: `class A {
    int x = 10;
    A(int x) { this.x = x; }
}
class B extends A {
    int y = 20;
    B() {
        super(50);
        this.y += x;
    }
}
B obj = new B();`,
          steps: [
            { line: 12, vars: { obj: "allocating B..." }, output: "", note: "`new B()` enters `B()` constructor." },
            { line: 8, vars: { call: "super(50)" }, output: "", note: "Line 1 of `B()` immediately chains up to `A(50)` before `B`'s field initializers run!" },
            { line: 2, vars: { "A.x": "10" }, output: "", note: "`A`'s field initializer sets `x = 10`." },
            { line: 3, vars: { "A.x": "50" }, output: "", note: "`A(50)` body sets `this.x = 50` and returns to `B()`." },
            { line: 6, vars: { "A.x": "50", "B.y": "20" }, output: "", note: "Now `B`'s field initializer sets `y = 20`." },
            { line: 9, vars: { "obj.x": "50", "obj.y": "70" }, output: "", note: "`B()` body executes `this.y += x`, leaving `x = 50, y = 70`." }
          ]
        },
        examples: [
          {
            title: "Extending Behavior with `super.describe()`",
            code: `class Item {
    protected final String name;
    protected final double price;

    public Item(String name, double price) {
        this.name = name;
        this.price = price;
    }

    public double totalPrice() { return price; }
}

class TaxedItem extends Item {
    private final double taxRate;

    public TaxedItem(String name, double price, double taxRate) {
        super(name, price);
        this.taxRate = taxRate;
    }

    @Override
    public double totalPrice() {
        return super.totalPrice() * (1.0 + taxRate);
    }
}

public class Main {
    public static void main(String[] args) {
        TaxedItem t = new TaxedItem("Laptop", 1000.0, 0.08);
        System.out.printf("%s: $%.2f%n", t.name, t.totalPrice());
    }
}`,
            predictPrompt: "What prints for `t.totalPrice()`?",
            expectedOutput: "Laptop: $1080.00",
            explanation: "Step 1: `new TaxedItem(\"Laptop\", 1000.0, 0.08)` calls `super(\"Laptop\", 1000.0)` first, storing `name` and `price`, then sets `taxRate = 0.08`. -> Step 2: `t.totalPrice()` enters `TaxedItem.totalPrice()`, which invokes `super.totalPrice()` (`1000.0`) rather than recursing infinitely. -> Step 3: Multiplies `1000.0 * 1.08 = 1080.0` and prints `Laptop: $1080.00`."
          }
        ],
        questions: [
          {
            id: "u7-l1-q1",
            type: "mcq",
            prompt: "If `class Parent { Parent(int id) {} }` has NO 0-arg constructor and `class Child extends Parent { Child() {} }`, what happens?",
            options: [
              "Compiles with `id = 0`",
              "Compile error: `Child()` implicitly invokes `super()`, which does not exist in `Parent`",
              "Throws `RuntimeException`",
              "`Child` skips constructing `Parent`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Java never auto-creates a 0-arg constructor when another constructor exists.",
              "Correct! You must write `super(someId);` explicitly on line 1 of `Child()`.",
              "Caught at compile time.",
              "Subclass construction always chains to a superclass constructor."
            ],
            explanation: "If the superclass lacks a no-arg constructor, every subclass constructor must explicitly call `super(args...)`."
          },
          {
            id: "u7-l1-q2",
            type: "mcq",
            prompt: "Which change in a subclass override is ILLEGAL in Java?",
            options: [
              "Keeping the exact same signature and making visibility `public` (from `protected`)",
              "Making visibility MORE restrictive (e.g., `private` when parent method was `public`)",
              "Returning a narrower subclass type (covariant return)",
              "Adding `@Override` above the method"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Widening visibility (`protected` -> `public`) is allowed.",
              "Correct! Subclasses cannot narrow visibility because callers holding a `Parent` reference expect `public` access (Liskov Substitution Principle).",
              "Covariant return types are legal in Java.",
              "`@Override` is recommended best practice."
            ],
            explanation: "Overriding methods may widen visibility, never narrow it."
          },
          {
            id: "u7-l1-q3",
            type: "mcq",
            buildsOn: "Connects Unit 6",
            prompt: "Can a Java 21 `record` use `extends` to inherit from another class?",
            options: [
              "Yes, any non-final class",
              "No—every `record` implicitly extends `java.lang.Record` and is implicitly `final`",
              "Yes, if the superclass is `abstract`",
              "Only if the superclass has no fields"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Java supports only single class inheritance, and records already extend `java.lang.Record`.",
              "Correct! Records cannot extend classes (though they CAN implement interfaces!).",
              "Not even `abstract` classes.",
              "Still disallowed."
            ],
            explanation: "Records cannot extend classes, but they can implement interfaces (including `sealed` interfaces!)."
          },
          {
            id: "u7-l1-q4",
            type: "blank",
            prompt: "What keyword inside a subclass method calls the superclass's overridden version of `compute()` instead of recursing infinitely?",
            placeholder: "____.compute()",
            acceptedAnswers: ["super.compute()", "super"],
            explanation: "`super.compute()` invokes the parent class implementation; writing bare `compute()` inside an override would recurse infinitely!"
          }
        ],
        challenges: [
          {
            id: "u7-l1-ch1",
            shortTitle: "SavingsAccount",
            title: "Lab 7.1A: `SavingsAccount extends Account`",
            shortGoal: "Override `withdraw` using `super.withdraw` while enforcing a minimum balance.",
            buildsOn: "Connects Unit 6",
            promptHtml: `
              <p>Complete the guided steps in <code>class SavingsAccount extends Account</code>:</p>
              <ul>
                <li>Field <code>private final double minBalance</code></li>
                <li>Constructor <code>SavingsAccount(double initial, double minBalance)</code> calling <code>super(initial)</code></li>
                <li><code>@Override public boolean withdraw(double amt)</code>: reject (return <code>false</code>) if <code>balance - amt &lt; minBalance</code>; otherwise delegate to <code>super.withdraw(amt)</code>.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>withdraw(amt)</code> instead of <code>super.withdraw(amt)</code> inside <code>SavingsAccount.withdraw</code> recurses infinitely until <code>StackOverflowError</code>!</li>
                  <li>Remember <code>super(initial);</code> MUST be line 1 of the constructor before setting <code>this.minBalance</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `class Account {
    protected double balance;
    public Account(double initial) { this.balance = Math.max(0, initial); }
    public boolean withdraw(double amt) {
        if (amt > 0 && amt <= balance) { balance -= amt; return true; }
        return false;
    }
    public double getBalance() { return balance; }
}

class SavingsAccount extends Account {
    private final double minBalance;

    public SavingsAccount(double initial, double minBalance) {
        // STEP 1: Chain to super(initial) on line 1, then assign this.minBalance
        super(0);
        this.minBalance = 0;
    }

    @Override
    public boolean withdraw(double amt) {
        // STEP 2: Return false if balance - amt < minBalance
        
        // STEP 3: Delegate to super.withdraw(amt)
        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        SavingsAccount sa = new SavingsAccount(500, 100);
        System.out.println(sa.withdraw(350) + " bal=" + sa.getBalance());
    }
}`,
            hints: [
              "Replace `super(0)` with `super(initial);` and `this.minBalance = minBalance;`.",
              "`if (balance - amt < minBalance) return false; return super.withdraw(amt);`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        Account a = new SavingsAccount(500, 100);
        check("withdraw 350 -> true/150", a.withdraw(350) && Math.abs(a.getBalance() - 150) < 1e-9, "true/150", "ok/" + a.getBalance());
        check("withdraw 100 -> false/150", !a.withdraw(100) && Math.abs(a.getBalance() - 150) < 1e-9, "false/150", "ok/" + a.getBalance());
    }
}`
          },
          {
            id: "u7-l1-ch2",
            shortTitle: "Employee Bonus",
            title: "Lab 7.1B: `Employee` & `Manager` Payroll Hierarchy",
            shortGoal: "Override `monthlyPay()` and `toString()` using `super`.",
            promptHtml: `
              <p>Implement <code>class Employee</code> (<code>name</code>, <code>annualSalary</code>, <code>monthlyPay()</code> returning <code>annualSalary / 12.0</code>) and <code>class Manager extends Employee</code> adding <code>annualBonus</code> so <code>monthlyPay()</code> returns <code>(annualSalary + annualBonus) / 12.0</code> via <code>super.monthlyPay() + annualBonus / 12.0</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li><code>Employee.annualSalary</code> is <code>private</code>, so <code>Manager</code> cannot read it directly—call <code>super.monthlyPay()</code> instead!</li>
                  <li>Mark <code>Manager.monthlyPay()</code> with <code>@Override</code> to guarantee exact signature matching.</li>
                </ul>
              </div>
            `,
            starterCode: `class Employee {
    private final String name;
    private final double annualSalary;

    public Employee(String name, double annualSalary) {
        this.name = name;
        this.annualSalary = annualSalary;
    }

    public String getName() { return name; }
    public double monthlyPay() { return annualSalary / 12.0; }
}

class Manager extends Employee {
    // TODO: constructor + @Override monthlyPay()
}

public class Main {
    public static void main(String[] args) {
        Employee m = new Manager("Priya", 120000, 24000);
        System.out.println(m.getName() + ": " + m.monthlyPay());
    }
}`,
            hints: [
              "`super(name, annualSalary); this.annualBonus = annualBonus;`",
              "`@Override public double monthlyPay() { return super.monthlyPay() + annualBonus / 12.0; }`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        Employee e = new Employee("Sam", 60000);
        Employee m = new Manager("Priya", 120000, 24000);
        check("Employee 60k -> 5000/mo", Math.abs(e.monthlyPay() - 5000.0) < 1e-9, 5000.0, e.monthlyPay());
        check("Manager 120k+24k -> 12000/mo", Math.abs(m.monthlyPay() - 12000.0) < 1e-9, 12000.0, m.monthlyPay());
    }
}`
          }
        ]
      },
      {
        id: "u7-l2",
        code: "7.2",
        title: "Polymorphism, Dynamic Dispatch & `abstract` Classes",
        summary: "Write polymorphic algorithms against base references, trace dynamic dispatch vs compile-time checking, and use Java 21 pattern-matching `instanceof`.",
        objectives: [
          "Explain compile-time type checking vs runtime dynamic dispatch",
          "Use `abstract` classes to enforce subclass implementations",
          "Safely narrow types with Java 21 `if (obj instanceof Sub s)`"
        ],
        conceptHtml: `
          <h3>1. Two-Phase Lookup: Compile Time vs. Dynamic Dispatch</h3>
          <p><strong>The Problem:</strong> When writing <code>Animal pet = new Dog();</code>, beginners are confused why <code>pet.speak()</code> runs <code>Dog</code>'s code, yet <code>pet.fetch()</code> refuses to compile even though <code>pet</code> IS a <code>Dog</code> at runtime!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java splits every method call into two strict stages:</p>
          <pre class="code-block">Variable (Compile-Time): [ Animal pet ]  --&gt; Phase 1 (javac): does Animal declare speak()? fetch()?
Heap Obj (Runtime):      { Dog instance } --&gt; Phase 2 (JVM):   runs Dog's @Override speak()!</pre>
          <pre class="code-block"><code>Animal pet = new Dog();
pet.speak();                    // WHY runs Dog.speak(): Animal declares speak(), JVM dispatches to Dog!
// pet.fetch();                 // WHY compile error: Animal has no fetch() method in its contract</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Thinking Fields &amp; <code>static</code> Methods Are Polymorphic</strong>
            Only overridden <strong>instance methods</strong> use dynamic dispatch! Reading <code>ref.field</code> or calling <code>ref.staticMethod()</code> always binds to the <em>left-hand variable's compile-time type</em> (hiding, never overriding).
          </div>

          <h3>2. <code>abstract</code> Classes &amp; Template Methods</h3>
          <p><strong>The Problem:</strong> Sometimes a base class like <code>Report</code> has shared rendering logic, yet a raw <code>new Report()</code> makes zero sense because <code>body()</code> varies per report type.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Marking a class <code>abstract</code> blocks direct <code>new Report()</code> instantiation while still holding shared fields, constructors (for <code>super(...)</code>), and concrete <em>template methods</em> that call <code>abstract</code> hooks implemented by subclasses.</p>

          <h3>3. Java 21 Pattern Matching for <code>instanceof</code></h3>
          <p><strong>The Problem:</strong> Traditional downcasting requires checking <code>if (pet instanceof Dog)</code> and then writing a redundant cast <code>Dog d = (Dog) pet;</code>—and casting blindly throws <code>ClassCastException</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java 21 checks the runtime type AND binds a typed local variable in one clean step, even allowing short-circuit guards right after <code>&amp;&amp;</code>:</p>
          <pre class="code-block"><code>if (pet instanceof Dog d &amp;&amp; d.isTrained()) { // WHY &amp;&amp; safe: d is guaranteed Dog here!
    d.fetch();
}</code></pre>
        `,
        examples: [
          {
            title: "Template Method in `abstract class Report`",
            code: `abstract class Report {
    public final String render() {
        return "[HEADER] " + title() + " -> " + body();
    }
    protected abstract String title();
    protected abstract String body();
}

class SalesReport extends Report {
    @Override protected String title() { return "Q4 Sales"; }
    @Override protected String body() { return "$42,000"; }
}

public class Main {
    public static void main(String[] args) {
        Report r = new SalesReport();
        System.out.println(r.render());
    }
}`,
            predictPrompt: "How does `render()` in `Report` call `SalesReport`'s `title()` and `body()`?",
            expectedOutput: "[HEADER] Q4 Sales -> $42,000",
            explanation: "Step 1: `r` has compile-time type `Report` and runtime object `SalesReport`. -> Step 2: `r.render()` enters `Report.render()` (`final` template method), where `this` is still the `SalesReport` instance! -> Step 3: Calling `title()` and `body()` dynamically dispatches to `SalesReport` (`\"Q4 Sales\"` and `\"$42,000\"`), returning `[HEADER] Q4 Sales -> $42,000`."
          }
        ],
        questions: [
          {
            id: "u7-l2-q1",
            type: "mcq",
            prompt: "Given `class P { void a() { System.out.print(\"Pa\"); } }` and `class C extends P { void a() { System.out.print(\"Ca\"); } void b() { System.out.print(\"Cb\"); } }`, what happens on `P ref = new C(); ref.a(); ref.b();`?",
            options: [
              "Prints `CaCb`",
              "Prints `PaCb`",
              "Compile error on `ref.b()` because `P` does not declare `b()`",
              "Throws `ClassCastException`"
            ],
            answerIndex: 2,
            optionExplanations: [
              "`ref.b()` is rejected by the compiler.",
              "Both compile-time check and runtime dispatch disagree with `PaCb`.",
              "Correct! Compile-time type `P` determines legal method calls; `P` has no `b()`.",
              "No cast was attempted."
            ],
            explanation: "Compile-time visibility comes from the reference type (`P`), while runtime behavior comes from the instance (`C`)."
          },
          {
            id: "u7-l2-q2",
            type: "mcq",
            prompt: "Which statement about `abstract` classes is TRUE?",
            options: [
              "An `abstract` class cannot have constructors",
              "An `abstract` class can contain concrete methods, fields, and constructors, yet cannot be instantiated with `new`",
              "Every method inside an `abstract` class must be `abstract`",
              "`abstract` classes cannot be used as variable or parameter types"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`abstract` classes DO have constructors, called via `super(...)` by subclasses!",
              "Correct! `abstract` classes hold shared fields/constructors/methods while deferring `abstract` methods to subclasses.",
              "Concrete methods are very common inside `abstract` classes.",
              "Using `abstract` types as polymorphic references is their primary purpose."
            ],
            explanation: "`abstract` classes cannot be directly instantiated, but they do have constructors and concrete methods."
          },
          {
            id: "u7-l2-q3",
            type: "mcq",
            prompt: "What happens if `Object x = \"Java\";` and you execute `if (x instanceof String s && s.length() > 2) { System.out.print(s.toUpperCase()); }`?",
            options: [
              "Compile error: `s` not declared before `&&`",
              "Prints `JAVA`",
              "Throws `ClassCastException`",
              "Prints `Java`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Flow-scoped pattern binding makes `s` available right after `&&`!",
              "Correct! Java 16+/21 pattern matching binds `s` in scope for the right-hand side of `&&` and inside the `if` body.",
              "`instanceof` prevents unsafe casts.",
              "`toUpperCase()` prints `JAVA`."
            ],
            explanation: "Flow-sensitive scoping lets you use `s` immediately after `&&` inside the same condition."
          },
          {
            id: "u7-l2-q4",
            type: "blank",
            prompt: "If you cast `Parent p = new Parent(); Child c = (Child) p;`, what runtime exception does the JVM throw?",
            placeholder: "Exception name",
            acceptedAnswers: ["ClassCastException", "java.lang.ClassCastException"],
            explanation: "Downcasting an object whose runtime type is NOT an instance of `Child` throws `ClassCastException`."
          }
        ],
        challenges: [
          {
            id: "u7-l2-ch1",
            shortTitle: "Media Duration",
            title: "Lab 7.2A: Polymorphic `MediaItem` Catalog",
            shortGoal: "Implement `Song` and `Podcast` extending `abstract class MediaItem`.",
            buildsOn: "Connects Unit 5",
            promptHtml: `
              <p>Complete the guided steps to implement <code>Song(String title, int seconds)</code> and <code>Podcast(String title, int minutes)</code> extending <code>MediaItem</code> (<code>durationSeconds()</code> returns <code>minutes * 60</code> for podcasts), plus <code>Main.totalDuration(MediaItem[] items)</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Forgetting to multiply <code>minutes * 60</code> in <code>Podcast.durationSeconds()</code> leaves podcasts in minutes instead of seconds!</li>
                  <li>Remember every subclass constructor must pass <code>super(title);</code> to initialize <code>MediaItem</code>'s title field.</li>
                </ul>
              </div>
            `,
            starterCode: `abstract class MediaItem {
    private final String title;
    public MediaItem(String title) { this.title = title; }
    public String getTitle() { return title; }
    public abstract int durationSeconds();
}

// STEP 1: Define class Song extends MediaItem with private final int seconds and @Override durationSeconds()
class Song extends MediaItem {
    private final int seconds;
    public Song(String title, int seconds) {
        super(title);
        this.seconds = seconds;
    }
    @Override public int durationSeconds() { return 0; }
}

// STEP 2: Define class Podcast extends MediaItem storing minutes and returning minutes * 60 from durationSeconds()
class Podcast extends MediaItem {
    public Podcast(String title, int minutes) {
        super(title);
    }
    @Override public int durationSeconds() { return 0; }
}

public class Main {
    public static int totalDuration(MediaItem[] items) {
        // STEP 3: Sum item.durationSeconds() across items polymorphically
        return 0;
    }

    public static void main(String[] args) {
        MediaItem[] items = { new Song("Track 1", 210), new Podcast("Tech", 10) };
        System.out.println(totalDuration(items));
    }
}`,
            hints: [
              "In `Song`: return `seconds;` from `durationSeconds()`. In `Podcast`: store `private final int minutes;` and return `minutes * 60;`.",
              "In `totalDuration`: loop `for (MediaItem item : items) sum += item.durationSeconds();`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        MediaItem[] items = { new Song("Intro", 180), new Podcast("Deep Dive", 5) };
        check("totalDuration == 480", Main.totalDuration(items) == 480, 480, Main.totalDuration(items));
    }
}`
          },
          {
            id: "u7-l2-ch2",
            shortTitle: "Pattern instanceof",
            title: "Lab 7.2B: Object Summarizer with Pattern Matching",
            shortGoal: "Use Java 21 `instanceof` pattern variables to summarize heterogeneous `Object[]` items.",
            promptHtml: `
              <p>Implement <code>public static int scoreObjects(Object[] items)</code> in <code>Main</code>:</p>
              <ul>
                <li>For each <code>String s</code>: add <code>s.length()</code></li>
                <li>For each <code>Integer n</code>: add <code>n</code></li>
                <li>For each <code>int[] arr</code>: add <code>arr.length * 10</code></li>
                <li>Ignore <code>null</code> or any other type.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Unchecked casts like <code>(String) item</code> throw <code>ClassCastException</code> on <code>Integer</code> or <code>3.14</code>—pattern-matching <code>instanceof</code> handles both <code>null</code> and unknown types safely!</li>
                  <li>Remember arrays are objects in Java, so <code>item instanceof int[] arr</code> works directly.</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static int scoreObjects(Object[] items) {
        // TODO: loop and check instanceof String s / Integer n / int[] arr
        return 0;
    }

    public static void main(String[] args) {
        Object[] mix = { "Java", 10, new int[]{1, 2}, null };
        System.out.println(scoreObjects(mix));
    }
}`,
            hints: [
              "`if (item instanceof String s) total += s.length();`",
              "`else if (item instanceof Integer n) total += n;`",
              "`else if (item instanceof int[] arr) total += arr.length * 10;`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        Object[] mix = { "Java", 10, new int[]{1, 2}, null, 3.14 };
        check("scoreObjects == 34", Main.scoreObjects(mix) == 34, 34, Main.scoreObjects(mix));
    }
}`
          }
        ]
      },
      {
        id: "u7-l3",
        code: "7.3",
        title: "Interfaces (`Comparable`) & Java 21 `sealed` Hierarchies",
        summary: "Define capability contracts with `interface`s, sort custom objects with `Comparable<T>`, and lock down closed hierarchies with `sealed`.",
        objectives: [
          "Implement `Comparable<T>` cleanly for sorting custom objects",
          "Distinguish `abstract class` vs `interface` (including `default` methods)",
          "Model closed algebraic types with `sealed interface` + `record`s"
        ],
        conceptHtml: `
          <h3>1. Interfaces &amp; Multiple Capability Contracts</h3>
          <p><strong>The Problem:</strong> Java allows extending only ONE class (single inheritance), yet a single type like <code>Task</code> often needs multiple orthogonal abilities—sorting, printing, closing, or serializing.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Think of a superclass as *what an object IS* (<code>extends</code>), and interfaces as *capabilities an object HAS* (<code>implements Comparable&lt;Task&gt;, Printable</code>). An interface declares method contracts (and optional <code>default</code> helper methods). If two implemented interfaces provide conflicting <code>default</code> methods with the same signature, the implementing class must override it to resolve ambiguity.</p>

          <h3>2. <code>Comparable&lt;T&gt;</code> &amp; Comparator Subtraction Overflow Trap</h3>
          <p><strong>The Problem:</strong> <code>Arrays.sort(tasks)</code> fails unless Java knows how to rank two <code>Task</code> objects—and beginners writing <code>this.priority - other.priority</code> introduce silent integer overflow bugs.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Implement <code>compareTo(T other)</code> returning negative if <code>this &lt; other</code>, <code>0</code> if tied, or positive if <code>this &gt; other</code>. Never subtract arbitrary ints because <code>-2B - 2B</code> wraps positive! Delegate safely to <code>Integer.compare(a, b)</code> or <code>Double.compare(a, b)</code>, breaking ties with secondary fields:</p>
          <pre class="code-block"><code>@Override
public int compareTo(Task other) {
    int byPri = Integer.compare(this.priority, other.priority); // WHY: overflow-safe ascending
    return byPri != 0 ? byPri : this.name.compareTo(other.name);  // WHY != 0: break ties alphabetically
}</code></pre>

          <h3>3. Java 21 <code>sealed</code> Hierarchies &amp; Exhaustive Pattern <code>switch</code></h3>
          <p><strong>The Problem:</strong> Ordinary interfaces let anyone anywhere create new implementations, forcing every <code>switch</code> or <code>if/else</code> chain to include an awkward <code>default</code> fallback that hides missing cases.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>sealed interface Expr permits Num, Add, Mul {}</code> locks the hierarchy to an exact closed list of subtypes (each permitted class must be <code>final</code>, <code>sealed</code>, or <code>non-sealed</code>; <code>record</code>s are implicitly <code>final</code>!). Java 21 <code>switch</code> then checks every branch at compile time with <strong>zero <code>default</code> branch</strong>—if you add <code>Div</code> later, <code>javac</code> flags every switch you forgot to update!</p>
          <pre class="code-block"><code>return switch (e) {
    case Num(int v) -&gt; v;                       // WHY record pattern: unpacks Num.value directly!
    case Add(Expr l, Expr r) -&gt; eval(l) + eval(r);
    case Mul(Expr l, Expr r) -&gt; eval(l) * eval(r);
};</code></pre>
        `,
        examples: [
          {
            title: "Sorting a Java 21 `record` via `Comparable`",
            code: `import java.util.Arrays;

record Task(String name, int priority) implements Comparable<Task> {
    @Override
    public int compareTo(Task other) {
        int byPri = Integer.compare(this.priority, other.priority);
        return byPri != 0 ? byPri : this.name.compareTo(other.name);
    }
}

public class Main {
    public static void main(String[] args) {
        Task[] tasks = { new Task("Docs", 2), new Task("Crash", 1), new Task("Auth", 2) };
        Arrays.sort(tasks);
        System.out.println(Arrays.toString(tasks));
    }
}`,
            predictPrompt: "In what order do the 3 tasks sort?",
            expectedOutput: "[Task[name=Crash, priority=1], Task[name=Auth, priority=2], Task[name=Docs, priority=2]]",
            explanation: "Step 1: `Arrays.sort` compares priorities first: `Crash (1)` comes before both priority-`2` tasks (`Integer.compare(1, 2) = -1`). -> Step 2: Comparing `Docs (2)` vs `Auth (2)` yields `byPri == 0`, triggering the tie-breaker `\"Docs\".compareTo(\"Auth\") > 0`. -> Step 3: `Auth` precedes `Docs`, yielding `[Crash(1), Auth(2), Docs(2)]`."
          }
        ],
        questions: [
          {
            id: "u7-l3-q1",
            type: "mcq",
            buildsOn: "Connects Unit 1",
            prompt: "Why is `return this.id - other.id;` dangerous inside `compareTo`?",
            options: [
              "Subtraction returns `double`",
              "If `this.id` is very negative and `other.id` is very positive, subtraction overflows `int` and flips the comparison sign!",
              "`compareTo` only accepts `boolean`",
              "It fails to compile"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`int - int` is `int`.",
              "Correct! `-2_000_000_000 - 2_000_000_000` wraps positive! Always use `Integer.compare(this.id, other.id)`.",
              "`compareTo` returns `int`.",
              "Compiles with a subtle overflow bug."
            ],
            explanation: "Always use `Integer.compare(a, b)` or `Double.compare(a, b)` instead of subtraction."
          },
          {
            id: "u7-l3-q2",
            type: "mcq",
            prompt: "In `sealed class Expr permits Lit, Sum {}`, what modifier MUST `Lit` have if `Lit` is a regular class (not a `record`)?",
            options: [
              "`public`",
              "`final`, `sealed`, or `non-sealed`",
              "`static`",
              "`abstract`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Visibility does not control subclassing.",
              "Correct! Every permitted subtype of a `sealed` class/interface must declare `final`, `sealed`, or `non-sealed`.",
              "`static` is unrelated to sealing.",
              "`abstract` requires pairing with `sealed` or `non-sealed`."
            ],
            explanation: "Permitted subclasses must explicitly seal (`final`/`sealed`) or re-open (`non-sealed`) inheritance."
          },
          {
            id: "u7-l3-q3",
            type: "mcq",
            prompt: "What happens when a class implements two interfaces that BOTH define a `default void log()` method with the same signature?",
            options: [
              "First interface wins automatically",
              "Compile error unless the implementing class overrides `log()` itself (optionally calling `InterfaceA.super.log()`)",
              "Both run in sequence",
              "Runtime `AmbiguousMethodError`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Java never guesses between conflicting default methods.",
              "Correct! Diamond conflicts require explicit disambiguation in the implementing class.",
              "Does not run both automatically.",
              "Caught at compile time."
            ],
            explanation: "Conflicting `default` methods must be explicitly overridden by the implementing class."
          },
          {
            id: "u7-l3-q4",
            type: "blank",
            prompt: "Which keyword lists the allowed direct subtypes on a `sealed` interface declaration?",
            placeholder: "keyword",
            acceptedAnswers: ["permits"],
            explanation: "`sealed interface Shape permits Circle, Rect {}` specifies the closed subtype list."
          }
        ],
        challenges: [
          {
            id: "u7-l3-ch1",
            shortTitle: "Sealed Expr Tree",
            title: "Lab 7.3A: Sealed `Expr` Evaluator (Java 21)",
            shortGoal: "Evaluate `Num`, `Add`, and `Mul` records with an exhaustive Java 21 `switch`.",
            promptHtml: `
              <p>Complete the guided steps in <code>Main.eval(Expr e)</code> using an exhaustive Java 21 <code>switch</code> expression (no <code>default</code>!) over <code>Num(int value)</code>, <code>Add(Expr left, Expr right)</code>, and <code>Mul(Expr left, Expr right)</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>If you add a <code>default</code> branch, you lose the compile-time safety check that every permitted subtype is handled!</li>
                  <li>Both children of <code>Add</code> and <code>Mul</code> can themselves be nested trees like <code>new Add(new Num(2), new Num(3))</code>, so recursively call <code>eval(l)</code> and <code>eval(r)</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `sealed interface Expr permits Num, Add, Mul {}
record Num(int value) implements Expr {}
record Add(Expr left, Expr right) implements Expr {}
record Mul(Expr left, Expr right) implements Expr {}

public class Main {
    public static int eval(Expr e) {
        return switch (e) {
            // STEP 1: Return v for Num(int v)
            case Num(int v) -> 0;
            // STEP 2: Return eval(l) + eval(r) for Add(Expr l, Expr r)
            case Add(Expr l, Expr r) -> 0;
            // STEP 3: Return eval(l) * eval(r) for Mul(Expr l, Expr r)
            case Mul(Expr l, Expr r) -> 0;
        };
    }

    public static void main(String[] args) {
        Expr e = new Mul(new Add(new Num(2), new Num(3)), new Num(4));
        System.out.println(eval(e));
    }
}`,
            hints: [
              "`case Num(int v) -> v;`",
              "`case Add(Expr l, Expr r) -> eval(l) + eval(r);`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        Expr e1 = new Mul(new Add(new Num(2), new Num(3)), new Num(4));
        check("(2+3)*4 == 20", Main.eval(e1) == 20, 20, Main.eval(e1));
        Expr e2 = new Add(new Num(7), new Mul(new Num(3), new Num(5)));
        check("7+(3*5) == 22", Main.eval(e2) == 22, 22, Main.eval(e2));
    }
}`
          },
          {
            id: "u7-l3-ch2",
            shortTitle: "Comparable Score",
            title: "Lab 7.3B: `Comparable<Player>` Multi-Key Sort",
            shortGoal: "Sort players by descending score, then ascending alphabetical name.",
            buildsOn: "Connects Unit 5",
            promptHtml: `
              <p>Make <code>record Player(String name, int score) implements Comparable&lt;Player&gt;</code> sort by <strong>highest score first</strong>; if scores tie, sort alphabetically by <code>name</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li><code>Integer.compare(this.score, other.score)</code> sorts lowest-to-highest (ascending)! Swap the arguments to <code>Integer.compare(other.score, this.score)</code> for descending order.</li>
                  <li>Only fall back to <code>this.name.compareTo(other.name)</code> when <code>cmp == 0</code>—otherwise alphabetical order overrides higher scores!</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.Arrays;

record Player(String name, int score) implements Comparable<Player> {
    @Override
    public int compareTo(Player other) {
        // TODO: descending score, then ascending name
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        Player[] p = { new Player("Zed", 50), new Player("Ada", 90), new Player("Ben", 90) };
        Arrays.sort(p);
        System.out.println(Arrays.toString(p));
    }
}`,
            hints: [
              "`int cmp = Integer.compare(other.score, this.score);` puts higher score first.",
              "If `cmp != 0` return `cmp`; else return `this.name.compareTo(other.name);`."
            ],
            testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        Player[] p = { new Player("Zed", 50), new Player("Ben", 90), new Player("Ada", 90) };
        Arrays.sort(p);
        check("Ada(90), Ben(90), Zed(50)", "Ada".equals(p[0].name()) && "Ben".equals(p[1].name()) && "Zed".equals(p[2].name()), "[Ada, Ben, Zed]", Arrays.toString(p));
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u7-capstone",
      title: "Unit 7 Capstone: Inheritance, Polymorphism & Sealed Types",
      summary: "Synthesize dynamic dispatch vs static hiding, `sealed` exhaustive `switch`, and polymorphic arrays.",
      objectives: [
        "Distinguish field/static hiding from instance dynamic dispatch",
        "Design closed polymorphic hierarchies cleanly",
        "Build a Polymorphic Payment Fee Processor"
      ],
      questions: [
        {
          id: "u7-cap-q1",
          type: "mcq",
          prompt: "What does this snippet output?",
          code: `class Base {
    String tag = "BASE";
    static String kind() { return "S-Base"; }
    String who() { return "I-Base"; }
}
class Sub extends Base {
    String tag = "SUB";
    static String kind() { return "S-Sub"; }
    @Override String who() { return "I-Sub"; }
}
public class Main {
    public static void main(String[] args) {
        Base b = new Sub();
        System.out.println(b.tag + ":" + b.kind() + ":" + b.who());
    }
}`,
          options: ["`SUB:S-Sub:I-Sub`", "`BASE:S-Base:I-Sub`", "`BASE:S-Sub:I-Sub`", "`SUB:S-Base:I-Base`"],
          answerIndex: 1,
          optionExplanations: [
            "Fields and `static` methods are NOT dynamically dispatched.",
            "Correct! `b.tag` and `b.kind()` use compile-time type `Base`; `b.who()` dynamically dispatches to `Sub`.",
            "`static` methods resolve via reference type `Base`.",
            "`b.who()` is overridden in `Sub`."
          ],
          explanation: "Only instance methods participate in dynamic dispatch."
        },
        {
          id: "u7-cap-q2",
          type: "blank",
          prompt: "If `Shape` is `sealed interface Shape permits Circle, Rect {}`, and `Shape s = new Circle(3);`, how many `case` branches (minimum) are required in `switch (s)` without a `default` branch?",
          placeholder: "integer",
          acceptedAnswers: ["2"],
          explanation: "Covering both permitted subtypes (`Circle` and `Rect`) satisfies exhaustiveness with 2 branches."
        }
      ],
      challenge: {
        id: "u7-cap-ch",
        shortTitle: "Payment Processor",
        title: "Unit 7 Capstone Lab: Polymorphic Payment Fee Processor",
        shortGoal: "Combine a `sealed interface Payment`, `record`s, and exhaustive Java 21 `switch`.",
        promptHtml: `
          <p>Implement <code>Main.computeFee(Payment p)</code> and <code>Main.totalFees(Payment[] payments)</code>:</p>
          <ul>
            <li><code>CardPayment(amount, international)</code> &rarr; <code>amount * (international ? 0.04 : 0.02)</code></li>
            <li><code>BankTransfer(amount)</code> &rarr; flat <code>1.50</code></li>
            <li><code>WalletPayment(amount, discountRate)</code> &rarr; <code>0.0</code></li>
          </ul>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Notice <code>CardPayment</code> returns 4% when <code>international == true</code> and 2% when <code>false</code>, while <code>BankTransfer</code> returns a flat <code>1.50</code> regardless of <code>amount</code>.</li>
              <li>Use Java 21 pattern-matching <code>switch (p)</code> without <code>default</code> to verify exhaustiveness across all 3 permitted records.</li>
            </ul>
          </div>
        `,
        starterCode: `sealed interface Payment permits CardPayment, BankTransfer, WalletPayment {}
record CardPayment(double amount, boolean international) implements Payment {}
record BankTransfer(double amount) implements Payment {}
record WalletPayment(double amount, double discountRate) implements Payment {}

public class Main {
    public static double computeFee(Payment p) {
        // TODO: exhaustive switch without default
        return 0.0;
    }

    public static double totalFees(Payment[] payments) {
        // TODO
        return 0.0;
    }

    public static void main(String[] args) {
        Payment[] batch = { new CardPayment(100, false), new BankTransfer(500), new WalletPayment(50, 0.1) };
        System.out.println(totalFees(batch));
    }
}`,
        hints: [
          "In `computeFee`, use record patterns: `case CardPayment(var amt, var intl) -> amt * (intl ? 0.04 : 0.02);`.",
          "Handle `BankTransfer` -> `1.50` and `WalletPayment` -> `0.0`, then sum `computeFee(p)` across `payments` inside `totalFees`."
        ],
        testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        Payment[] batch = { new CardPayment(100, false), new CardPayment(100, true), new BankTransfer(500), new WalletPayment(50, 0.1) };
        check("totalFees == 7.50", Math.abs(Main.totalFees(batch) - 7.50) < 1e-9, 7.50, Main.totalFees(batch));
    }
}`
      }
    }
  },

  // =========================================================================
  // UNIT 8: RECURSION & ALGORITHMIC THINKING
  // =========================================================================
  {
    id: "u8",
    number: 8,
    title: "Recursion & Algorithmic Thinking",
    flashcards: [
      {
        id: "fc-u8-1",
        front: "What are the two essential properties of a sound recursive function?",
        back: "1) One or more base cases that terminate without self-calls, and 2) recursive steps that strictly reduce problem size toward a base case."
      },
      {
        id: "fc-u8-2",
        front: "Why does naive recursive `fib(n - 1) + fib(n - 2)` take `O(2^n)` time, and how do you fix it recursively?",
        back: "It recomputes overlapping subproblems exponentially. Top-down **memoization** caches `memo[n]` so each subproblem computes once (`O(n)`)."
      },
      {
        id: "fc-u8-3",
        front: "How can you recurse on a `String` or `int[]` in `O(n)` time without `O(n^2)` substring/array copying?",
        back: "Pass an index parameter (`int index` or `int lo, int hi`) into a recursive helper instead of slicing `substring` or copying arrays at every level."
      }
    ],
    lessons: [
      {
        id: "u8-l1",
        code: "8.1",
        title: "Recursive Thinking, Base Cases & Stack Unwinding",
        summary: "Understand how recursive calls build and unwind stack frames, write pre-order vs post-order recursive actions, and avoid `StackOverflowError`.",
        objectives: [
          "Trace call stack depth and return-value propagation",
          "Predict output order when statements appear before vs after the recursive call",
          "Spot missing or unreachable base cases"
        ],
        conceptHtml: `
          <h3>1. Base Cases &amp; Recursive Decomposition</h3>
          <p><strong>The Problem:</strong> Problems like navigating nested folders, evaluating expression trees (Unit 7), or printing binary bits backwards have unknown nesting depth—a fixed number of loops cannot easily track every branch.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Instead of tracing 20 levels in your head at once, follow two strict rules: <strong>(1)</strong> identify the tiniest trivial input where the answer is instant (the <strong>base case</strong>), and <strong>(2)</strong> break a size-<code>n</code> problem into a strictly smaller size-<code>n-1</code> (or <code>n/2</code>) subproblem assuming your function already works on smaller inputs.</p>
          <pre class="code-block"><code>static int sumTo(int n) {
    if (n &lt;= 1) return n;       // WHY base case: stops recursion at n = 1 (or &lt;= 0)
    return n + sumTo(n - 1);    // WHY n - 1: shrinks strictly toward base case every call
}</code></pre>

          <h3>2. Stack Winding Down vs. Unwinding Up</h3>
          <p><strong>The Problem:</strong> Beginners assume a recursive call executes like a <code>goto</code> loop—losing track of code placed <em>after</em> the recursive call.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Every recursive call pushes a paused frame onto the JVM call stack (just like Unit 4!). Statements <strong>before</strong> the recursive call run on the way <em>down</em>; statements <strong>after</strong> the recursive call wait until the base case returns and run in reverse order while <em>unwinding up</em>:</p>
          <pre class="code-block">echo(3): print '3' (down) -&gt; echo(2): print '2' -&gt; echo(1): print '1' -&gt; base(0)
                          &lt;- print '1' (up)   &lt;- print '2' (up)   &lt;- print '3' (up)  ==&gt; 321123</pre>

          <h3>3. Guarding Against <code>StackOverflowError</code></h3>
          <p><strong>The Problem:</strong> Calling <code>fact(-3)</code> when your base case says <code>if (n == 0)</code> recurses to <code>-4, -5, -6...</code> forever until the ~10,000-frame JVM stack overflows!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Always write defensive inequality base cases (<code>if (n &lt;= 0)</code>, never brittle <code>n == 0</code>), and verify that every recursive call strictly shrinks the distance to that base case.</p>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Calling <code>fastPower(base, exp / 2) * fastPower(base, exp / 2)</code> Twice</strong>
            Calling <code>fastPower</code> twice on the same line spawns <code>2</code> recursive branches per step, ruining <code>O(log e)</code> into slow <code>O(e)</code>! Compute <code>long half = fastPower(base, exp / 2);</code> once and return <code>half * half;</code>.
          </div>
        `,
        stepper: {
          title: "Call Stack Winding & Unwinding (`mystery(3)`)",
          code: `static int sumTo(int n) {
    if (n <= 1) return n;
    int sub = sumTo(n - 1);
    return n + sub;
}
int r = sumTo(3);`,
          steps: [
            { line: 6, vars: { call: "sumTo(3)" }, output: "", note: "Initial call pushes frame `n = 3`." },
            { line: 3, vars: { "frame1.n": "3", call: "sumTo(2)" }, output: "", note: "`3 <= 1` false. Pauses at line 3 waiting for `sumTo(2)`." },
            { line: 3, vars: { "frame1.n": "3", "frame2.n": "2", call: "sumTo(1)" }, output: "", note: "`2 <= 1` false. Pauses at line 3 waiting for `sumTo(1)`." },
            { line: 2, vars: { "frame3.n": "1", return: "1" }, output: "", note: "Base case hit (`1 <= 1`)! Returns `1` to frame 2." },
            { line: 4, vars: { "frame2.n": "2", "frame2.sub": "1", return: "3" }, output: "", note: "Frame 2 resumes: `2 + 1 = 3`. Returns `3` to frame 1." },
            { line: 4, vars: { "frame1.n": "3", "frame1.sub": "3", r: "6" }, output: "", note: "Frame 1 resumes: `3 + 3 = 6`. Final result `r = 6`." }
          ]
        },
        examples: [
          {
            title: "Pre-Call vs Post-Call Output",
            code: `public class Main {
    static void printBinary(int n) {
        if (n < 2) {
            System.out.print(n);
            return;
        }
        printBinary(n / 2);
        System.out.print(n % 2);
    }

    public static void main(String[] args) {
        printBinary(13); // 13 in binary = 1101
    }
}`,
            predictPrompt: "Why does printing `n % 2` AFTER `printBinary(n / 2)` print the bits in the right left-to-right order?",
            expectedOutput: "1101",
            explanation: "Step 1: `printBinary(13)` saves `13 % 2 = 1` and pauses to call `printBinary(6)`, which pauses for `printBinary(3)`, which pauses for `printBinary(1)`. -> Step 2: `1 < 2` hits base case and prints the leading `1`. -> Step 3: Unwinding prints remainders in reverse order: `3 % 2` (`1`), then `6 % 2` (`0`), then `13 % 2` (`1`) -> `1101`."
          }
        ],
        questions: [
          {
            id: "u8-l1-q1",
            type: "mcq",
            prompt: "What does `echo(3)` print?",
            code: `static void echo(int n) {
    if (n <= 0) return;
    System.out.print(n);
    echo(n - 1);
    System.out.print(n);
}`,
            options: ["`321`", "`123`", "`321123`", "`32123`"],
            answerIndex: 2,
            optionExplanations: [
              "Forgets the second `System.out.print(n)` while unwinding.",
              "First print runs going down.",
              "Correct! Going down prints `3`, `2`, `1`; base `0` returns; unwinding prints `1`, `2`, `3` &rarr; `321123`.",
              "`echo(1)` prints `1` before AND `1` after!"
            ],
            explanation: "Trace both halves of each frame: `3 -> [2 -> [1 -> () -> 1] -> 2] -> 3`."
          },
          {
            id: "u8-l1-q2",
            type: "mcq",
            prompt: "What happens if `fact(-3)` is called on `static int fact(int n) { if (n == 0) return 1; return n * fact(n - 1); }`?",
            options: [
              "Returns `1`",
              "Returns `-6`",
              "Throws `StackOverflowError` because `n` moves `-3, -4, -5...` away from `0`",
              "Compile error"
            ],
            answerIndex: 2,
            optionExplanations: [
              "`n` starts at `-3` and decreases forever.",
              "Never reaches base case `n == 0`.",
              "Correct! Always guard with `n <= 0` or validate negative arguments.",
              "Runtime error, not compile error."
            ],
            explanation: "Check defensive inequality bounds (`n <= 0`) rather than strict `n == 0`."
          },
          {
            id: "u8-l1-q3",
            type: "mcq",
            prompt: "How many stack frames of `pow(2, 4)` exist simultaneously at the deepest point of `pow(int b, int e) { return e == 0 ? 1 : b * pow(b, e - 1); }`?",
            options: ["`3`", "`4`", "`5`", "`16`"],
            answerIndex: 2,
            optionExplanations: [
              "Count from `e = 4` down to `e = 0`.",
              "`e = 4, 3, 2, 1` plus `e = 0`.",
              "Correct! Frames for `e = 4, 3, 2, 1, 0` are all on the stack simultaneously (`5` frames).",
              "`16` is the return value, not the stack depth."
            ],
            explanation: "Call depth is `e + 1 = 5` frames."
          },
          {
            id: "u8-l1-q4",
            type: "blank",
            prompt: "Given `static int g(int n) { return n < 10 ? n : (n % 10) + g(n / 10); }`, what does `g(7052)` return?",
            placeholder: "integer",
            acceptedAnswers: ["14"],
            explanation: "`g(7052)` recursively sums the digits `2 + 5 + 0 + 7 = 14`."
          }
        ],
        challenges: [
          {
            id: "u8-l1-ch1",
            shortTitle: "Recursive Power & Digits",
            title: "Lab 8.1A: Fast Exponentiation (`O(log e)`) & Digit Sum",
            shortGoal: "Implement recursive `fastPower(base, exp)` (squaring when even) and `sumDigits(n)`.",
            promptHtml: `
              <p>Complete the guided steps to implement two <strong>recursive</strong> methods in <code>Main</code> (no loops!):</p>
              <ul>
                <li><code>public static long fastPower(long base, int exp)</code>: if <code>exp == 0</code> return <code>1</code>; if <code>exp</code> is even, compute <code>long half = fastPower(base, exp / 2); return half * half;</code>; else return <code>base * fastPower(base, exp - 1)</code>.</li>
                <li><code>public static int sumDigits(int n)</code> (assume <code>n &gt;= 0</code>).</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Returning <code>fastPower(base, exp / 2) * fastPower(base, exp / 2)</code> repeats work twice instead of caching <code>half</code>—only call it ONCE!</li>
                  <li>In <code>sumDigits</code>, base case <code>n == 0</code> returns <code>0</code> (NOT <code>1</code>!), or <code>n &lt; 10</code> returns <code>n</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static long fastPower(long base, int exp) {
        if (exp == 0) return 1L;
        // STEP 1: If exp % 2 == 0, compute long half = fastPower(base, exp / 2) and return half * half
        
        // STEP 2: Otherwise (odd exp) return base * fastPower(base, exp - 1)
        return 1L;
    }

    public static int sumDigits(int n) {
        // STEP 3: Base case (n < 10 -> return n) + recursive step (n % 10 + sumDigits(n / 10))
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(fastPower(2, 10) + " | " + sumDigits(9402));
    }
}`,
            hints: [
              "Even `exp`: `if (exp % 2 == 0) { long half = fastPower(base, exp / 2); return half * half; }`.",
              "Odd `exp`: `return base * fastPower(base, exp - 1);`; in `sumDigits`: `if (n < 10) return n; return (n % 10) + sumDigits(n / 10);`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("fastPower(2,10)", Main.fastPower(2, 10) == 1024L, 1024L, Main.fastPower(2, 10));
        check("fastPower(3,5)", Main.fastPower(3, 5) == 243L, 243L, Main.fastPower(3, 5));
        check("sumDigits(9402)", Main.sumDigits(9402) == 15, 15, Main.sumDigits(9402));
        check("sumDigits(0)", Main.sumDigits(0) == 0, 0, Main.sumDigits(0));
    }
}`
          },
          {
            id: "u8-l1-ch2",
            shortTitle: "Count Sevens",
            title: "Lab 8.1B: Recursive Digit Occurrence Counter",
            shortGoal: "Count occurrences of digit `7` in a non-negative integer recursively without Strings.",
            promptHtml: `
              <p>Implement <code>public static int countSevens(int n)</code> recursively (no loops, no Strings!). Example: <code>71707</code> &rarr; <code>3</code>; <code>0</code> &rarr; <code>0</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>If <code>n == 7</code>, <code>7 / 10 == 0</code>, so the base case <code>n == 0</code> MUST return <code>0</code> cleanly after counting that last <code>7</code>.</li>
                  <li>Remember operator precedence if writing <code>(n % 10 == 7 ? 1 : 0) + countSevens(n / 10)</code>—keep the ternary in parentheses!</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static int countSevens(int n) {
        // TODO: base case + (n % 10 == 7 ? 1 : 0) + recurse on n / 10
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(countSevens(71707));
    }
}`,
            hints: [
              "Base case: `if (n == 0) return 0;`",
              "`return (n % 10 == 7 ? 1 : 0) + countSevens(n / 10);`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("countSevens(71707)", Main.countSevens(71707) == 3, 3, Main.countSevens(71707));
        check("countSevens(1234)", Main.countSevens(1234) == 0, 0, Main.countSevens(1234));
        check("countSevens(7)", Main.countSevens(7) == 1, 1, Main.countSevens(7));
    }
}`
          }
        ]
      },
      {
        id: "u8-l2",
        code: "8.2",
        title: "Recursion on Strings & Arrays (Index Helpers & Binary Search)",
        summary: "Avoid `O(n^2)` slicing by pairing public entry methods with private index-based recursive helpers, and implement recursive Binary Search.",
        objectives: [
          "Write clean public wrapper + private index-based recursive helpers",
          "Implement recursive palindrome & array aggregation without copying",
          "Implement recursive Binary Search (`O(log n)`)"
        ],
        conceptHtml: `
          <h3>1. Public Wrapper + Private Index Helper Pattern</h3>
          <p><strong>The Problem:</strong> Slicing a <code>String</code> inside recursion via <code>s.substring(1, s.length() - 1)</code> copies characters on every call, turning a simple <code>O(n)</code> scan into slow <code>O(n<sup>2</sup>)</code> memory churn—and forcing callers to pass <code>0, s.length() - 1</code> exposes implementation details.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Keep the public method clean (<code>isPalindrome(s)</code>), and have it launch a <code>private</code> helper that slides integer indices inward across the same original <code>String</code> with zero allocations:</p>
          <pre class="code-block">isPalindrome("radar")
  --&gt; isPalHelper("radar", lo=0, hi=4)  'r' == 'r'
    --&gt; isPalHelper("radar", lo=1, hi=3)  'a' == 'a'
      --&gt; isPalHelper("radar", lo=2, hi=2)  lo &gt;= hi -&gt; true!</pre>
          <pre class="code-block"><code>private static boolean isPalHelper(String s, int lo, int hi) {
    if (lo &gt;= hi) return true;                  // WHY &gt;=: handles both odd (lo==hi) &amp; even (lo&gt;hi)
    if (s.charAt(lo) != s.charAt(hi)) return false;
    return isPalHelper(s, lo + 1, hi - 1);      // WHY indices: O(1) per frame, O(n) total time
}</code></pre>

          <h3>2. Divide-and-Conquer: Recursive Binary Search</h3>
          <p><strong>The Problem:</strong> How do you express Binary Search (Unit 5) recursively without copying subarrays?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Pass the active window bounds <code>(lo, hi)</code>. Two base cases stop immediately: empty window (<code>lo &gt; hi</code> &rarr; <code>-1</code>) or target hit (<code>a[mid] == target</code> &rarr; <code>mid</code>). Otherwise discard the impossible half and recurse on ONLY one side:</p>
          <pre class="code-block"><code>if (lo &gt; hi) return -1;                         // WHY &gt; (not ==): when lo==hi, 1 slot remains!
int mid = lo + (hi - lo) / 2;
if (a[mid] == target) return mid;
return a[mid] &lt; target ? search(a, target, mid + 1, hi) : search(a, target, lo, mid - 1);</code></pre>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Recursing with <code>[lo, mid]</code> Instead of <code>[lo, mid - 1]</code></strong>
            If <code>lo == hi</code> and <code>a[mid] != target</code>, calling <code>search(a, target, lo, mid)</code> never shrinks the window and overflows the stack! Always exclude <code>mid</code> (<code>mid + 1</code> or <code>mid - 1</code>).
          </div>
        `,
        examples: [
          {
            title: "Index-Based Recursive Palindrome (Zero Substring Copies)",
            code: `public class Main {
    public static boolean isPalindrome(String s) {
        return isPalHelper(s, 0, s.length() - 1);
    }

    private static boolean isPalHelper(String s, int lo, int hi) {
        if (lo >= hi) return true;
        if (s.charAt(lo) != s.charAt(hi)) return false;
        return isPalHelper(s, lo + 1, hi - 1);
    }

    public static void main(String[] args) {
        System.out.println(isPalindrome("radar") + " | " + isPalindrome("java"));
    }
}`,
            predictPrompt: "Why is `lo >= hi` the right base case for both even and odd lengths?",
            expectedOutput: "true | false",
            explanation: "Step 1: `isPalindrome(\"radar\")` starts at `lo=0, hi=4`: `'r' == 'r'` matches, calling `(1, 3)`. -> Step 2: `lo=1, hi=3`: `'a' == 'a'` matches, calling `(2, 2)`. -> Step 3: `lo=2, hi=2` hits `lo >= hi` (single center `'d'`), returning `true`! On `\"java\"`, `'j' != 'a'` immediately returns `false` on Step 1."
          }
        ],
        questions: [
          {
            id: "u8-l2-q1",
            type: "mcq",
            buildsOn: "Connects Unit 5",
            prompt: "In recursive `binarySearch(arr, target, lo, hi)`, what is the base case for when `target` is NOT in `arr`?",
            options: ["`lo == hi`", "`lo > hi`", "`mid == 0`", "`arr.length == 0` only"],
            answerIndex: 1,
            optionExplanations: [
              "When `lo == hi`, there is still 1 element left to check!",
              "Correct! Once `lo > hi`, the search window is empty, so return `-1`.",
              "Index `0` could hold the target.",
              "Any missing element eventually narrows until `lo > hi`."
            ],
            explanation: "Stop with `-1` when the inclusive range `[lo, hi]` becomes empty (`lo > hi`)."
          },
          {
            id: "u8-l2-q2",
            type: "mcq",
            buildsOn: "Connects Unit 1",
            prompt: "Why is `isPalHelper(s, lo + 1, hi - 1)` asymptotically faster than `isPalindrome(s.substring(1, s.length() - 1))`?",
            options: [
              "It isn't; both are `O(n)`",
              "`substring` allocates a fresh String each recursive call (`O(n^2)` total work in older/copying models or extra heap churn), whereas index passing does `O(1)` work per frame",
              "`substring` throws an exception on length 2",
              "Index passing uses `O(1)` stack space"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Since Java 7+, `String.substring` copies character arrays (`O(n)` per call), totaling `O(n^2)`!",
              "Correct! Passing `(lo, hi)` indexes directly into the original String with zero allocations.",
              "`substring(1, 1)` returns `\"\"` safely.",
              "Both use `O(n)` stack frames."
            ],
            explanation: "Since Java 7, `substring` copies characters, so recursive index helpers avoid `O(n^2)` copying."
          },
          {
            id: "u8-l2-q3",
            type: "mcq",
            prompt: "What does `mystery(new int[]{3, 8, 2, 9}, 0)` return?",
            code: `static int mystery(int[] a, int i) {
    if (i == a.length - 1) return a[i];
    return Math.max(a[i], mystery(a, i + 1));
}`,
            options: ["`3`", "`22`", "`9`", "Throws `ArrayIndexOutOfBoundsException`"],
            answerIndex: 2,
            optionExplanations: [
              "It compares every element with `Math.max`.",
              "`22` would be the sum.",
              "Correct! Recursively computes the maximum element in the array (`9`).",
              "Stops at `a.length - 1`, never going out of bounds."
            ],
            explanation: "Each frame compares `a[i]` with the max of the suffix `[i + 1 .. end]`."
          },
          {
            id: "u8-l2-q4",
            type: "blank",
            prompt: "In `binarySearch(arr, target, lo, hi)`, when `arr[mid] < target`, what arguments replace `(lo, hi)` in the recursive call?",
            placeholder: "loNew, hiNew",
            acceptedAnswers: ["mid + 1, hi", "(mid + 1, hi)"],
            explanation: "Because `arr[mid]` is too small, search the upper half `[mid + 1, hi]`."
          }
        ],
        challenges: [
          {
            id: "u8-l2-ch1",
            shortTitle: "Recursive BSearch",
            title: "Lab 8.2A: Recursive Binary Search",
            shortGoal: "Implement `binarySearch(int[] sorted, int target)` using a private recursive helper.",
            buildsOn: "Connects Unit 5",
            promptHtml: `
              <p>Complete the guided steps in <code>Main</code> to implement <code>binarySearch(int[] sorted, int target)</code> delegating to a private recursive helper <code>search(int[] a, int target, int lo, int hi)</code> (no loops!).</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Stopping at <code>lo &gt;= hi</code> instead of <code>lo &gt; hi</code> misses matches sitting on single-element windows (<code>lo == hi</code>)!</li>
                  <li>Forgetting <code>return</code> in front of the recursive call (just writing <code>search(...)</code>) discards the found index and falls through to <code>-1</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static int binarySearch(int[] sorted, int target) {
        return search(sorted, target, 0, sorted.length - 1);
    }

    private static int search(int[] a, int target, int lo, int hi) {
        // STEP 1: Base case when window is empty (lo > hi) -> return -1
        
        // STEP 2: Compute mid = lo + (hi - lo) / 2; if a[mid] == target return mid
        
        // STEP 3: Recurse on upper half [mid + 1 .. hi] if a[mid] < target, else lower half [lo .. mid - 1]
        return -1;
    }

    public static void main(String[] args) {
        int[] a = {2, 5, 9, 14, 22};
        System.out.println(binarySearch(a, 14));
    }
}`,
            hints: [
              "`if (lo > hi) return -1; int mid = lo + (hi - lo) / 2;`",
              "`if (a[mid] == target) return mid; return a[mid] < target ? search(a, target, mid + 1, hi) : search(a, target, lo, mid - 1);`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        int[] a = {2, 5, 9, 14, 22, 30};
        check("find 14 -> 3", Main.binarySearch(a, 14) == 3, 3, Main.binarySearch(a, 14));
        check("find 2 -> 0", Main.binarySearch(a, 2) == 0, 0, Main.binarySearch(a, 2));
        check("missing 10 -> -1", Main.binarySearch(a, 10) == -1, -1, Main.binarySearch(a, 10));
        check("empty -> -1", Main.binarySearch(new int[]{}, 5) == -1, -1, Main.binarySearch(new int[]{}, 5));
    }
}`
          },
          {
            id: "u8-l2-ch2",
            shortTitle: "Recursive Array Check",
            title: "Lab 8.2B: Recursive `isSorted` & `arraySum`",
            shortGoal: "Verify sorted order and compute array sum recursively using index helpers.",
            promptHtml: `
              <p>Implement two recursive methods in <code>Main</code> (no loops!):</p>
              <ul>
                <li><code>public static boolean isSorted(int[] a)</code>: returns <code>true</code> if non-decreasing (<code>a[i] &lt;= a[i+1]</code> for all <code>i</code>; arrays of length 0 or 1 are sorted).</li>
                <li><code>public static int arraySum(int[] a)</code>: returns sum of all elements.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>In <code>isSortedFrom</code>, base case <code>i == a.length - 1</code> breaks on an empty array <code>{}</code> (<code>i = 0</code> vs <code>a.length - 1 = -1</code>)! Always use <code>i &gt;= a.length - 1</code>!</li>
                  <li>In <code>sumFrom</code>, base case is <code>if (i &gt;= a.length) return 0;</code> so length-1 arrays include <code>a[0]</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static boolean isSorted(int[] a) {
        return isSortedFrom(a, 0);
    }
    private static boolean isSortedFrom(int[] a, int i) {
        // TODO
        return false;
    }

    public static int arraySum(int[] a) {
        return sumFrom(a, 0);
    }
    private static int sumFrom(int[] a, int i) {
        // TODO
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(isSorted(new int[]{1, 3, 3, 7}) + " | " + arraySum(new int[]{1, 3, 3, 7}));
    }
}`,
            hints: [
              "In `isSortedFrom`: `if (i >= a.length - 1) return true; if (a[i] > a[i + 1]) return false; return isSortedFrom(a, i + 1);`",
              "In `sumFrom`: `if (i >= a.length) return 0; return a[i] + sumFrom(a, i + 1);`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("sorted {1,3,3,7}", Main.isSorted(new int[]{1, 3, 3, 7}), true, Main.isSorted(new int[]{1, 3, 3, 7}));
        check("unsorted {1,5,2}", !Main.isSorted(new int[]{1, 5, 2}), false, Main.isSorted(new int[]{1, 5, 2}));
        check("single element sorted", Main.isSorted(new int[]{42}), true, Main.isSorted(new int[]{42}));
        check("arraySum {1,3,3,7}", Main.arraySum(new int[]{1, 3, 3, 7}) == 14, 14, Main.arraySum(new int[]{1, 3, 3, 7}));
    }
}`
          }
        ]
      },
      {
        id: "u8-l3",
        code: "8.3",
        title: "Branching Recursion, Memoization & Backtracking",
        summary: "Prevent exponential blowup with top-down memoization and explore decision trees with include/exclude backtracking.",
        objectives: [
          "Spot overlapping subproblems that cause exponential `O(2^n)` recursion",
          "Cache recursive results in a `long[] memo` array (`O(n)`)",
          "Write include/exclude recursive backtracking (subset sum / combinations)"
        ],
        conceptHtml: `
          <h3>1. Overlapping Subproblems (<code>O(2<sup>n</sup>)</code> Explosion)</h3>
          <p><strong>The Problem:</strong> A clean recursive solution like <code>fib(n) = fib(n - 1) + fib(n - 2)</code> passes small tests like <code>n = 5</code>, then completely freezes for minutes at <code>n = 45</code>!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Drawing the call tree for <code>fib(4)</code> reveals why—identical subproblems get solved over and over exponentially:</p>
          <pre class="code-block">             fib(4)
           /        \
       fib(3)       fib(2)  &lt;-- computed again!
      /     \       /    \
  fib(2)  fib(1)  fib(1) fib(0)</pre>

          <h3>2. Top-Down Memoization (<code>O(n)</code> Cache)</h3>
          <p><strong>Intuition &amp; Mental Model:</strong> Before recursing, check a <code>long[] memo</code> table initialized to sentinel <code>-1</code> (so valid cached answers like <code>0</code> are never confused with "uncomputed"!). First time computing <code>n</code>, save the answer into <code>memo[n]</code>; every subsequent call returns <code>memo[n]</code> in <code>O(1)</code>!</p>
          <pre class="code-block"><code>static long fibMemo(int n, long[] memo) {
    if (n &lt;= 1) return n;
    if (memo[n] != -1) return memo[n];          // WHY: cache hit avoids rebuilding entire subtree!
    memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
    return memo[n];
}</code></pre>

          <h3>3. Include / Exclude Backtracking Decision Trees</h3>
          <p><strong>The Problem:</strong> Given numbers <code>{3, 7, 1, 8}</code>, how do you test whether <em>any subset</em> adds up to <code>target = 11</code> when loop nesting depth depends on array size?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> At index <code>i</code>, every element creates a binary fork: <strong>(a) Include</strong> <code>nums[i]</code> (reducing remaining target to <code>rem - nums[i]</code>), OR <strong>(b) Exclude</strong> <code>nums[i]</code> (keeping <code>rem</code> unchanged). Both advance to <code>i + 1</code>, and <code>||</code> returns <code>true</code> the instant either path hits <code>rem == 0</code>!</p>
          <div class="callout warn">
            <strong>Common Beginner Mistake: Forgetting to Advance <code>i + 1</code> in Both Branches</strong>
            Calling <code>backtrack(nums, i, rem - nums[i])</code> when items may only be used once reuses <code>nums[i]</code> forever! Always pass <code>i + 1</code> in both include and exclude calls.
          </div>
        `,
        examples: [
          {
            title: "Memoized `fib(45)` in Instant `O(n)` Time",
            code: `import java.util.Arrays;

public class Main {
    static long fibMemo(int n, long[] memo) {
        if (n <= 1) return n;
        if (memo[n] != -1) return memo[n];
        memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
        return memo[n];
    }

    public static void main(String[] args) {
        int n = 45;
        long[] memo = new long[n + 1];
        Arrays.fill(memo, -1);
        System.out.println("fib(45) = " + fibMemo(n, memo));
    }
}`,
            predictPrompt: "Why would naive `fib(45)` take seconds while `fibMemo(45)` finishes in < 1 ms?",
            expectedOutput: "fib(45) = 1134903170",
            explanation: "Step 1: `memo` array of length 46 is filled with `-1`. -> Step 2: `fibMemo(45)` walks down one path to `0/1`, filling `memo[2]` through `memo[45]` in order. -> Step 3: Every right-branch lookup (`fibMemo(n - 2)`) immediately hits `memo[n - 2] != -1` in `O(1)`, computing `1134903170` in <= 90 calls instead of 2.2 billion."
          }
        ],
        questions: [
          {
            id: "u8-l3-q1",
            type: "mcq",
            prompt: "What happens to the time complexity of `fib(n)` when you add `long[] memo` caching?",
            options: [
              "Stays `O(2^n)`",
              "Drops from `O(2^n)` to `O(n)`",
              "Drops to `O(1)`",
              "Becomes `O(n^2)`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Each value `0..n` is computed at most once.",
              "Correct! With `n + 1` subproblems computed once each, total time is `O(n)`.",
              "Still computes each `0..n` once on the first call.",
              "Each cached lookup is `O(1)`."
            ],
            explanation: "Memoization reduces exponential overlapping recursion to linear `O(n)` time."
          },
          {
            id: "u8-l3-q2",
            type: "mcq",
            prompt: "In `boolean canSum(int[] nums, int i, int target)`, what are the TWO recursive choices at index `i`?",
            options: [
              "`canSum(nums, i, target)` and `canSum(nums, i, 0)`",
              "`canSum(nums, i + 1, target - nums[i]) || canSum(nums, i + 1, target)`",
              "`canSum(nums, i + 1, target + nums[i])` only",
              "`canSum(nums, i - 1, target)`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Leaving `i` unchanged causes infinite recursion.",
              "Correct! Either include `nums[i]` (subtracting from `target`) or skip `nums[i]`, advancing `i + 1` in both.",
              "To reach `target`, subtract `nums[i]` when choosing it.",
              "Must advance consistently toward `nums.length`."
            ],
            explanation: "Include/exclude backtracking tries taking `nums[i]` OR skipping `nums[i]`."
          },
          {
            id: "u8-l3-q3",
            type: "mcq",
            prompt: "Why do we initialize `long[] memo` with `-1` instead of leaving Java's default `0`?",
            options: [
              "`0` fails to compile in `long[]`",
              "Because `0` can be a valid computed answer (e.g., `fib(0) == 0` or ways == 0), so `-1` unambiguously marks 'uncomputed'",
              "`-1` makes arrays faster",
              "Java requires `-1` for `Arrays.fill`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`long[]` defaults to `0L` fine.",
              "Correct! Using a sentinel outside valid outputs (`-1`) distinguishes 'cached 0' from 'not yet computed'.",
              "Speed is identical.",
              "`Arrays.fill` accepts any value."
            ],
            explanation: "Choose a memo sentinel value that cannot occur as a valid result."
          },
          {
            id: "u8-l3-q4",
            type: "blank",
            prompt: "What is the technique of caching expensive recursive subproblem results in a lookup array or map called?",
            placeholder: "one word",
            acceptedAnswers: ["memoization", "memoisation"],
            caseSensitive: false,
            explanation: "Memoization caches results of pure recursive calls by their input parameters."
          }
        ],
        challenges: [
          {
            id: "u8-l3-ch1",
            shortTitle: "Climb Stairs Memo",
            title: "Lab 8.3A: Climbing Stairs (`1, 2, or 3` Steps) with Memoization",
            shortGoal: "Count distinct ways to climb `n` stairs taking 1, 2, or 3 steps at a time using memoization.",
            promptHtml: `
              <p>Complete the guided steps in <code>solve(int n, long[] memo)</code> so <code>countWays(n)</code> returns how many distinct ways you can climb <code>n</code> stairs taking 1, 2, or 3 steps per move (<code>countWays(0) = 1</code>, <code>countWays(&lt;0) = 0</code>), using <code>long[] memo</code> so <code>countWays(40)</code> runs instantaneously!</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Checking <code>memo[n] != -1</code> BEFORE guarding <code>n &lt; 0</code> throws <code>ArrayIndexOutOfBoundsException</code> on <code>n = -1</code> or <code>n = -2</code>!</li>
                  <li>Assigning <code>return solve(...) + ...</code> without saving into <code>memo[n]</code> disables memoization and causes timeouts on <code>n = 35</code> or <code>40</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.Arrays;

public class Main {
    public static long countWays(int n) {
        if (n < 0) return 0;
        long[] memo = new long[n + 1];
        Arrays.fill(memo, -1);
        return solve(n, memo);
    }

    private static long solve(int n, long[] memo) {
        // STEP 1: Base cases: if n < 0 return 0; if n == 0 return 1;
        
        // STEP 2: Return cached memo[n] if memo[n] != -1
        
        // STEP 3: Save solve(n - 1, memo) + solve(n - 2, memo) + solve(n - 3, memo) into memo[n] and return it
        return 0;
    }

    public static void main(String[] args) {
        System.out.println("ways(4)=" + countWays(4) + " ways(40)=" + countWays(40));
    }
}`,
            hints: [
              "Always check bounds (`if (n < 0) return 0; if (n == 0) return 1;`) BEFORE indexing `memo[n]`!",
              "`memo[n] = solve(n - 1, memo) + solve(n - 2, memo) + solve(n - 3, memo); return memo[n];`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("countWays(4) == 7", Main.countWays(4) == 7L, 7L, Main.countWays(4));
        check("countWays(35)", Main.countWays(35) == 1132436852L, 1132436852L, Main.countWays(35));
    }
}`
          },
          {
            id: "u8-l3-ch2",
            shortTitle: "Subset Sum",
            title: "Lab 8.3B: Recursive Subset Sum Backtracking",
            shortGoal: "Determine if any subset of `int[] nums` sums exactly to `target`.",
            promptHtml: `
              <p>Implement <code>public static boolean hasSubsetSum(int[] nums, int target)</code> using include/exclude recursive backtracking.</p>
              <p>Example: <code>{3, 7, 1, 8}, target=11</code> &rarr; <code>true</code> (<code>3 + 8 = 11</code> or <code>3 + 7 + 1 = 11</code>).</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Checking <code>i &gt;= nums.length</code> BEFORE <code>rem == 0</code> fails when the last element completes <code>target</code> (because <code>i</code> becomes <code>nums.length</code> at the exact moment <code>rem</code> becomes <code>0</code>)! Check <code>if (rem == 0) return true;</code> FIRST.</li>
                  <li>Use short-circuit <code>||</code> between include and exclude so finding one valid subset stops exploring the rest.</li>
                </ul>
              </div>
            `,
            starterCode: `public class Main {
    public static boolean hasSubsetSum(int[] nums, int target) {
        return backtrack(nums, 0, target);
    }

    private static boolean backtrack(int[] nums, int i, int rem) {
        // TODO: base cases (rem == 0 -> true, i == nums.length -> false), include || exclude
        return false;
    }

    public static void main(String[] args) {
        System.out.println(hasSubsetSum(new int[]{3, 7, 1, 8}, 11));
    }
}`,
            hints: [
              "`if (rem == 0) return true; if (i >= nums.length) return false;`",
              "`return backtrack(nums, i + 1, rem - nums[i]) || backtrack(nums, i + 1, rem);`"
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("{3,7,1,8} -> 11 true", Main.hasSubsetSum(new int[]{3, 7, 1, 8}, 11), true, Main.hasSubsetSum(new int[]{3, 7, 1, 8}, 11));
        check("{2,4,8} -> 5 false", !Main.hasSubsetSum(new int[]{2, 4, 8}, 5), false, Main.hasSubsetSum(new int[]{2, 4, 8}, 5));
        check("target 0 -> true", Main.hasSubsetSum(new int[]{5}, 0), true, Main.hasSubsetSum(new int[]{5}, 0));
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u8-capstone",
      title: "Unit 8 Capstone: Recursion & Algorithmic Thinking",
      summary: "Combine stack tracing, index-based array/String recursion, memoization, and backtracking.",
      objectives: [
        "Trace multi-branch recursion and return values",
        "Eliminate redundant work with memoization",
        "Build a Recursive Array & Grid Path Solver"
      ],
      questions: [
        {
          id: "u8-cap-q1",
          type: "mcq",
          prompt: "What does `f(5)` return?",
          code: `static int f(int n) {
    if (n <= 1) return 1;
    if (n % 2 == 0) return f(n / 2);
    return f(n - 1) + 2;
}`,
          options: ["`3`", "`5`", "`7`", "`1`"],
          answerIndex: 0,
          optionExplanations: [
            "Correct! `f(5) = f(4) + 2`, `f(4) = f(2)`, `f(2) = f(1) = 1`, so `1 + 2 = 3`.",
            "`5` would add `2` twice, but both `4` and `2` are even.",
            "Too high.",
            "`f(5)` adds `+ 2`."
          ],
          explanation: "`f(5) = f(4) + 2 = f(2) + 2 = f(1) + 2 = 3`."
        },
        {
          id: "u8-cap-q2",
          type: "blank",
          prompt: "How many calls to `count` occur in `static int count(int n) { return n <= 1 ? 1 : 1 + count(n - 1) + count(n - 1); }` when called with `count(4)`? (Hint: count total nodes in a binary tree of height 4!)",
          placeholder: "integer",
          acceptedAnswers: ["15"],
          explanation: "Binary tree of levels 4, 3, 2, 1 has `1 + 2 + 4 + 8 = 15` calls (`2^4 - 1`)."
        }
      ],
      challenge: {
        id: "u8-cap-ch",
        shortTitle: "Grid Paths Memo",
        title: "Unit 8 Capstone Lab: Memoized Grid Paths & Recursive Max",
        shortGoal: "Combine 2D array memoization (`countPaths(rows, cols)`) and recursive array search.",
        buildsOn: "Connects Unit 5",
        promptHtml: `
          <p>In <code>Main</code>, implement:</p>
          <ol>
            <li><code>public static long countGridPaths(int rows, int cols)</code>: count paths from top-left <code>(0, 0)</code> to bottom-right <code>(rows-1, cols-1)</code> moving only <strong>right</strong> or <strong>down</strong>. Base case: if <code>r == 1 || c == 1</code> return <code>1</code>. Use a <code>long[rows + 1][cols + 1]</code> memo table so <code>countGridPaths(15, 15)</code> finishes instantly!</li>
            <li><code>public static int recursiveCountMatch(int[] arr, int target)</code>: recursively count how many times <code>target</code> appears in <code>arr</code>.</li>
          </ol>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Check <code>r &lt;= 0 || c &lt;= 0</code> (returning <code>0</code>) BEFORE <code>r == 1 || c == 1</code> (returning <code>1</code>) and BEFORE reading <code>memo[r][c]</code>.</li>
              <li>Without caching <code>memo[r][c] = ...</code>, <code>15 &times; 15</code> requires ~40 million recursive calls and times out!</li>
            </ul>
          </div>
        `,
        starterCode: `public class Main {
    public static long countGridPaths(int rows, int cols) {
        long[][] memo = new long[rows + 1][cols + 1];
        return paths(rows, cols, memo);
    }

    private static long paths(int r, int c, long[][] memo) {
        // TODO: base case r <= 0 || c <= 0 -> 0; r == 1 || c == 1 -> 1; memo[r][c]
        return 0;
    }

    public static int recursiveCountMatch(int[] arr, int target) {
        return countFrom(arr, target, 0);
    }

    private static int countFrom(int[] arr, int target, int i) {
        // TODO
        return 0;
    }

    public static void main(String[] args) {
        System.out.println("3x3 paths=" + countGridPaths(3, 3));
        System.out.println("15x15 paths=" + countGridPaths(15, 15));
    }
}`,
        hints: [
          "Since `long[][] memo` defaults to `0`, and valid path counts are `>= 1`, `if (memo[r][c] != 0) return memo[r][c];` works cleanly!",
          "`memo[r][c] = paths(r - 1, c, memo) + paths(r, c - 1, memo);`"
        ],
        testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("3x3 paths == 6", Main.countGridPaths(3, 3) == 6L, 6L, Main.countGridPaths(3, 3));
        check("15x15 paths == 40116600", Main.countGridPaths(15, 15) == 40116600L, 40116600L, Main.countGridPaths(15, 15));
        check("countMatch == 3", Main.recursiveCountMatch(new int[]{4, 2, 4, 9, 4}, 4) == 3, 3, Main.recursiveCountMatch(new int[]{4, 2, 4, 9, 4}, 4));
    }
}`
      }
    }
  }
);
