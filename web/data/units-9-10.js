window.JAVA21_UNITS = window.JAVA21_UNITS || [];

window.JAVA21_UNITS.push(
  // =========================================================================
  // UNIT 9: LINEAR DATA STRUCTURES — LISTS, LINKED LISTS, STACKS & QUEUES
  // =========================================================================
  {
    id: "u9",
    number: 9,
    title: "Linear Data Structures: Lists, Stacks & Queues",
    flashcards: [
      {
        id: "fc-u9-1",
        front: "Compare `ArrayList` vs `LinkedList` time complexity for `get(i)`, `add(end)`, and `add(0, x)`.",
        back: "`ArrayList`: `get(i)` is `O(1)`, `add(end)` is `O(1)` amortized, `add(0, x)` is `O(n)`. `LinkedList`: `get(i)` is `O(n)`, `add(0, x)` and `add(end)` are `O(1)`."
      },
      {
        id: "fc-u9-2",
        front: "Why does modern Java recommend `ArrayDeque<T>` instead of the legacy `java.util.Stack<T>` class?",
        back: "`Stack` extends `Vector`, incurring unnecessary `synchronized` locks on every call and allowing non-stack indexing; `ArrayDeque` is faster, non-synchronized, and implements `Deque` cleanly."
      },
      {
        id: "fc-u9-3",
        front: "What is the key pointer invariant when inserting a new `Node` at the head of a Singly Linked List?",
        back: "Point `newNode.next = head;` FIRST before updating `head = newNode;`—otherwise you lose the reference to the rest of the list!"
      }
    ],
    lessons: [
      {
        id: "u9-l1",
        code: "9.1",
        title: "`ArrayList` vs. `LinkedList`, Big-O & Java 21 `SequencedCollection`",
        summary: "Understand dynamic resizing under the hood, Big-O tradeoffs between contiguous and node-based lists, and Java 21 `SequencedCollection` operations.",
        objectives: [
          "Compare `ArrayList` (backed by resizing array) vs `LinkedList` (doubly-linked nodes)",
          "Avoid `remove(int)` vs `remove(Integer)` autoboxing traps",
          "Use Java 21 `getFirst()`, `getLast()`, `addFirst()`, and `reversed()`"
        ],
        conceptHtml: `
          <h3>1. Why Arrays Alone Aren't Enough: Resizable <code>ArrayList</code></h3>
          <p><strong>The Problem / Why It Exists:</strong> A plain Java array (<code>int[]</code> or <code>String[]</code>) has a fixed length decided at creation time. If you build an array of size 4 and a 5th item arrives, you have to manually allocate a bigger array, copy every item over, and keep a separate <code>size</code> counter.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>ArrayList&lt;T&gt;</code> automates that growth behind the scenes. It keeps a backing <code>Object[]</code> array with extra spare slots (<em>capacity</em>) plus a <code>size</code> counter. Suppose capacity is 4 and <code>size = 4</code> with <code>[10, 20, 30, 40]</code>:</p>
<pre><code>Capacity 4 (FULL): [ 10 | 20 | 30 | 40 ]   size = 4
add(50) arrives -> allocate 1.5x array (cap 6), copy 4 items, insert 50:
Capacity 6:        [ 10 | 20 | 30 | 40 | 50 | __ ]  size = 5
Next add(60) just drops into spare slot [5] in O(1)!</code></pre>
          <p>Because doubling/1.5&times; growth happens rarely, the expensive copy averages out to <strong>O(1) amortized time</strong> per append. Reading <code>list.get(i)</code> jumps directly to memory slot <code>base + i</code> in <strong>O(1)</strong>. However, calling <code>add(0, x)</code> or <code>remove(0)</code> forces every element to shift right or left (<strong>O(n)</strong>).</p>
<pre><code class="language-java">var scores = new ArrayList&lt;Integer&gt;(List.of(10, 20, 30));
scores.add(40);                  // WHY: appends into spare backing slot -&gt; O(1) amortized
int third = scores.get(2);       // WHY: direct array offset lookup -&gt; O(1)
scores.add(0, 5);                // WHY: shifts 10, 20, 30, 40 one slot right -&gt; O(n)</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>list.remove(2)</code> on an <code>ArrayList&lt;Integer&gt;</code> expecting to delete the value <code>2</code>—Java picks the <code>remove(int index)</code> overload and deletes element at index 2! <em>Right:</em> Use <code>list.remove(Integer.valueOf(2))</code> (or <code>removeIf(n -&gt; n == 2)</code>) to remove by value.</p>

          <h3>2. <code>ArrayList</code> vs. <code>LinkedList</code></h3>
          <p><strong>The Problem / Why It Exists:</strong> If an algorithm inserts/removes hundreds of thousands of times strictly at the front, shifting an <code>ArrayList</code> costs <code>O(n)</code> per edit. A <code>LinkedList</code> links separate heap nodes together so edits at either end avoid shifting arrays.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Think of <code>ArrayList</code> as numbered theater seats in a row (easy to jump to seat #47 in <code>O(1)</code>, annoying to squeeze a new chair into seat #0) vs. <code>LinkedList</code> as a scavenger hunt where each clue holds a value plus pointers to its neighbors:</p>
<pre><code>ArrayList:  [ 10 | 20 | 30 | 40 ]        (contiguous memory, instant get(i))
LinkedList: [null|10|*&lt;-&gt;[*|20|*&lt;-&gt;[*|30|null] (extra node pointers, O(n) walk for get(i))</code></pre>
          <div class="table-wrap">
            <table class="concept-table">
              <thead><tr><th>Operation</th><th><code>ArrayList</code></th><th><code>LinkedList</code></th></tr></thead>
              <tbody>
                <tr><td><code>get(index)</code></td><td><strong>O(1)</strong></td><td>O(n) traversal</td></tr>
                <tr><td><code>addLast(x)</code> / <code>add(x)</code></td><td><strong>O(1)</strong> amortized</td><td><strong>O(1)</strong></td></tr>
                <tr><td><code>addFirst(x)</code> / <code>removeFirst()</code></td><td>O(n) shift</td><td><strong>O(1)</strong></td></tr>
                <tr><td>Cache locality &amp; memory</td><td>Compact contiguous</td><td>Extra node pointers per element</td></tr>
              </tbody>
            </table>
          </div>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Reaching for <code>LinkedList</code> by default and then looping <code>for (int i = 0; i &lt; list.size(); i++) list.get(i)</code>, turning an <code>O(n)</code> loop into <code>O(n^2)</code>! <em>Right:</em> Default to <code>ArrayList</code> for almost all lists (and use <code>ArrayDeque</code> instead of <code>LinkedList</code> for queues/deques).</p>

          <h3>3. Java 21 <code>SequencedCollection</code> &amp; Safe Iteration</h3>
          <p><strong>The Problem / Why It Exists:</strong> Before Java 21, getting the last element meant verbose <code>list.get(list.size() - 1)</code> (risking off-by-one bugs), and deleting items inside a <code>for-each</code> loop crashed with <code>ConcurrentModificationException</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Java 21 gives <code>List</code> and <code>Deque</code> clean endpoints via <code>SequencedCollection</code>: <code>getFirst()</code>, <code>getLast()</code>, <code>addFirst(e)</code>, <code>removeLast()</code>, and <code>reversed()</code> (which creates a live reverse view in <code>O(1)</code> without copying!). For filtering elements out of a mutable list, <code>removeIf(predicate)</code> safely compacts the backing array in a single pass.</p>
<pre><code class="language-java">var items = new ArrayList&lt;&gt;(List.of("a", "b", "c")); // WHY: wrap List.of(...) so it is mutable
items.addFirst("start");                              // WHY: Java 21 clean front insert
items.removeIf(s -&gt; s.equals("b"));                   // WHY: avoids ConcurrentModificationException
List&lt;String&gt; rev = items.reversed();                  // WHY: O(1) live reversed view</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Calling <code>.add(...)</code>, <code>.remove(...)</code>, or <code>.addFirst(...)</code> directly on <code>List.of(1, 2, 3)</code> (throws <code>UnsupportedOperationException</code> because <code>List.of</code> is immutable), OR removing inside a <code>for (int x : list)</code> loop. <em>Right:</em> Wrap in <code>new ArrayList&lt;&gt;(List.of(...))</code> before mutating, and use <code>removeIf</code> for filtering.</p>
        `,
        examples: [
          {
            title: "Java 21 `SequencedCollection` & `removeIf`",
            code: `import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        var nums = new ArrayList<>(List.of(10, 2, 30, 4, 50));
        nums.remove(Integer.valueOf(2)); // removes value 2, not index 2
        nums.removeIf(n -> n < 15);
        nums.addFirst(5);
        System.out.println("List: " + nums);
        System.out.println("First=" + nums.getFirst() + ", Last=" + nums.getLast());
        System.out.println("Reversed view: " + nums.reversed());
    }
}`,
            predictPrompt: "What remains in `nums` after `remove(Integer.valueOf(2))`, `removeIf(n -> n < 15)`, and `addFirst(5)`?",
            expectedOutput: "List: [5, 30, 50]\nFirst=5, Last=50\nReversed view: [50, 30, 5]",
            explanation: "Step 1: `new ArrayList<>(List.of(10, 2, 30, 4, 50))` creates a mutable list `[10, 2, 30, 4, 50]`. Step 2: `nums.remove(Integer.valueOf(2))` matches `remove(Object)` and deletes value `2`, leaving `[10, 30, 4, 50]`. Step 3: `nums.removeIf(n -> n < 15)` removes `10` and `4` safely in one pass, leaving `[30, 50]`. Step 4: `nums.addFirst(5)` prepends `5`, giving `[5, 30, 50]`, so `getFirst()=5`, `getLast()=50`, and `reversed()` views `[50, 30, 5]`."
          }
        ],
        questions: [
          {
            id: "u9-l1-q1",
            type: "mcq",
            prompt: "What happens when `var list = new ArrayList<>(List.of(5, 10, 15)); list.remove(1);` runs?",
            options: [
              "Removes value `1` (no change)",
              "Removes index `1` (`10`), leaving `[5, 15]`",
              "Throws `IndexOutOfBoundsException`",
              "Compile error"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Index `1` holds `10`, NOT value `1`—passing a primitive `int` chooses `remove(int index)` instead of `remove(Object)`.",
              "Correct! `1` is primitive `int`, so Java calls `remove(int index)` and removes index `1` (`10`), leaving `[5, 15]`.",
              "Trap check: index `1` is well within bounds `[0..2]` for a 3-element list, so no exception is thrown.",
              "Both `remove(int)` and `remove(Object)` exist on `ArrayList<Integer>`; Java resolves primitive `1` cleanly to `remove(int)`."
            ],
            explanation: "Pass `Integer.valueOf(1)` to remove by value rather than by index."
          },
          {
            id: "u9-l1-q2",
            type: "mcq",
            prompt: "Why does `List.of(\"A\", \"B\").add(\"C\")` throw `UnsupportedOperationException`?",
            options: [
              "Because `List` has no `add` method",
              "Because `List.of(...)` creates an unmodifiable fixed-size `List`",
              "Because `" + "\"C\"" + "` is already present",
              "Because you must use `addLast`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`List` DOES declare `add(E e)` in the interface, so it compiles; the concrete unmodifiable class returned by `List.of` rejects mutation at runtime.",
              "Correct! Wrap `new ArrayList<>(List.of(\"A\", \"B\"))` whenever you need a mutable list.",
              "`List` allows duplicates anyway, and `\"C\"` isn't even in `[\"A\", \"B\"]`; the error is immutability, not duplication.",
              "Changing `add` to `addLast` still throws `UnsupportedOperationException`—every mutator on `List.of(...)` fails."
            ],
            explanation: "`List.of(...)` returns an immutable list; pass it to `new ArrayList<>(...)` to mutate."
          },
          {
            id: "u9-l1-q3",
            type: "mcq",
            prompt: "You need 99% random lookups by index `list.get(i)` and occasional appends at the end. Which implementation is strictly superior?",
            options: ["`LinkedList`", "`ArrayList`", "Both are identical", "`HashSet`"],
            answerIndex: 1,
            optionExplanations: [
              "Trap: `LinkedList.get(i)` walks node pointers from the head or tail (`O(n)` per call), which degrades 99% random lookups dramatically.",
              "Correct! `ArrayList.get(i)` is `O(1)` direct array indexing with tight CPU cache locality.",
              "They only match on trailing `add(x)`; for `get(i)`, `ArrayList` is `O(1)` vs `LinkedList` `O(n)`.",
              "`HashSet` is unordered and has no positional `get(int index)` method at all."
            ],
            explanation: "`ArrayList` provides `O(1)` indexed access; `LinkedList` takes `O(n)`."
          },
          {
            id: "u9-l1-q4",
            type: "blank",
            prompt: "In Java 21, what method on `List` returns a reverse-ordered view without allocating a brand-new copied list?",
            placeholder: "list.____()",
            acceptedAnswers: ["reversed()", "list.reversed()", "reversed"],
            explanation: "`list.reversed()` returns a `SequencedCollection` / `List` reverse-order view in `O(1)`."
          }
        ],
        challenges: [
          {
            id: "u9-l1-ch1",
            shortTitle: "Even Filter & Reverse",
            title: "Lab 9.1A: Safe List Pruning & Java 21 Sequenced View",
            shortGoal: "Remove negatives safely, keep unique values in order, and return reversed list.",
            buildsOn: "Connects Unit 4",
            promptHtml: `
              <p>Complete <code>public static List&lt;Integer&gt; cleanAndReverse(List&lt;Integer&gt; raw)</code> in <code>Main</code> using the guided steps:</p>
              <ul>
                <li>Do NOT call mutators on <code>raw</code> directly (tests pass an unmodifiable <code>List.of(...)</code>!).</li>
                <li>Build a mutable <code>ArrayList&lt;Integer&gt;</code> keeping only values strictly <code>&gt; 0</code>, then return a new list in reversed order.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Mutating <code>raw.removeIf(...)</code> directly throws <code>UnsupportedOperationException</code> when <code>raw</code> came from <code>List.of(...)</code>.</li>
                  <li>Remember <code>x &gt; 0</code> excludes <code>0</code> as well as negative numbers.</li>
                  <li>Returning <code>filtered.reversed()</code> directly or wrapped in <code>new ArrayList&lt;&gt;(filtered.reversed())</code> ensures reversed order without corrupting traversal.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.ArrayList;
import java.util.List;

public class Main {
    public static List<Integer> cleanAndReverse(List<Integer> raw) {
        List<Integer> filtered = new ArrayList<>();
        for (int x : raw) {
            // STEP 1: if x > 0, append x to filtered

        }
        // STEP 2: return a new List containing filtered.reversed()
        return new ArrayList<>();
    }

    public static void main(String[] args) {
        System.out.println(cleanAndReverse(List.of(-2, 5, 0, 8, 12)));
    }
}`,
            hints: [
              "Inside the loop: `if (x > 0) filtered.add(x);` skips zero and negatives without modifying `raw`.",
              "After the loop: `return new ArrayList<>(filtered.reversed());` (or `List.copyOf(filtered.reversed())`)."
            ],
            testHarness: `import java.util.List;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        List<Integer> in = List.of(-2, 5, 0, 8, 12);
        List<Integer> out = Main.cleanAndReverse(in);
        check("cleanAndReverse", List.of(12, 8, 5).equals(out), "[12, 8, 5]", out);
    }
}`
          },
          {
            id: "u9-l1-ch2",
            shortTitle: "Merge Sorted Lists",
            title: "Lab 9.1B: Merge Two Sorted Lists (`O(n + m)`)",
            shortGoal: "Use two-pointer merging to combine two sorted `List<Integer>`s into one sorted `ArrayList`.",
            buildsOn: "Connects Unit 5",
            promptHtml: `
              <p>Implement <code>public static List&lt;Integer&gt; mergeSorted(List&lt;Integer&gt; a, List&lt;Integer&gt; b)</code> in <code>O(a.size() + b.size())</code> time without calling <code>Collections.sort</code>.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Stopping after the main <code>while (i &lt; a.size() &amp;&amp; j &lt; b.size())</code> loop drops remaining tail elements from the longer list—always add two cleanup <code>while</code> loops!</li>
                  <li>Handle empty input lists (<code>a = []</code> or <code>b = []</code>) cleanly.</li>
                  <li>Do NOT mutate <code>a</code> or <code>b</code>; build a fresh <code>ArrayList&lt;Integer&gt;</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.ArrayList;
import java.util.List;

public class Main {
    public static List<Integer> mergeSorted(List<Integer> a, List<Integer> b) {
        // TODO: two-pointer merge with i, j indices
        return List.of();
    }

    public static void main(String[] args) {
        System.out.println(mergeSorted(List.of(1, 4, 7), List.of(2, 3, 8)));
    }
}`,
            hints: [
              "Approach: keep two indices `int i = 0, j = 0;` and loop `while (i < a.size() && j < b.size())`, adding whichever of `a.get(i)` or `b.get(j)` is smaller (`<=`) and advancing that pointer.",
              "Edge cases: once one list is exhausted, drain the leftovers with `while (i < a.size()) out.add(a.get(i++));` and `while (j < b.size()) out.add(b.get(j++));`."
            ],
            testHarness: `import java.util.List;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        List<Integer> r = Main.mergeSorted(List.of(1, 4, 7), List.of(2, 3, 8));
        check("mergeSorted", List.of(1, 2, 3, 4, 7, 8).equals(r), "[1, 2, 3, 4, 7, 8]", r);
        check("one empty", List.of(5, 9).equals(Main.mergeSorted(List.of(), List.of(5, 9))), "[5, 9]", Main.mergeSorted(List.of(), List.of(5, 9)));
    }
}`
          }
        ]
      },
      {
        id: "u9-l2",
        code: "9.2",
        title: "Implementing a Singly Linked List (`Node` & Pointers)",
        summary: "Build a Singly Linked List from scratch using `Node` objects, traverse with `curr = curr.next`, insert/delete cleanly, and reverse links in-place.",
        objectives: [
          "Manipulate `Node(int val, Node next)` references without losing links",
          "Handle empty (`head == null`) and single-node edge cases",
          "Reverse a linked list iteratively in `O(n)` time and `O(1)` space"
        ],
        conceptHtml: `
          <h3>1. Nodes &amp; Reference Chains</h3>
          <p><strong>The Problem / Why It Exists:</strong> Arrays force elements into one contiguous block of memory, so inserting at index 0 requires sliding every later element. What if each item lived wherever memory had space and simply pointed to the next item?</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A <strong>Singly Linked List</strong> wraps each value inside its own heap object: <code>class Node { int val; Node next; }</code>. The list only remembers a single entry point, <code>head</code>. To reach node <code>#3</code>, you start at <code>head</code> and follow <code>.next</code> arrows until hitting <code>null</code>:</p>
<pre><code>head -&gt; [10 | *]-&gt; [20 | *]-&gt; [30 | null]
        node 0     node 1     tail (next == null)</code></pre>
<pre><code class="language-java">Node curr = head;
while (curr != null) {          // WHY: visits every node including the tail (30)
    sum += curr.val;
    curr = curr.next;           // WHY: advance pointer one hop right
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>while (curr.next != null)</code> when visiting all elements (skips the tail node AND crashes with <code>NullPointerException</code> if <code>head == null</code>!). <em>Right:</em> Use <code>while (curr != null)</code> to process every node; reserve <code>curr.next != null</code> only when stopping <em>at the tail</em> after confirming <code>head != null</code>.</p>

          <h3>2. Prepending &amp; Tail Appending</h3>
          <p><strong>The Problem / Why It Exists:</strong> Rewiring <code>Node</code> pointers in the wrong order immediately orphans the rest of the chain or creates an infinite self-loop.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Think of swapping a car into the front of a train: first couple the new car's hitch to the existing front car (<code>n.next = head</code>), <em>then</em> move the <code>head</code> sign onto the new car (<code>head = n</code>). Picture inserting <code>5</code> before <code>10 -&gt; 20</code>:</p>
<pre><code>Step 1: n.next = head   =&gt;  [5 | *]-&gt; [10 | *]-&gt; [20 | null]  (head still at 10)
Step 2: head = n        =&gt;  head -&gt; [5 | *]-&gt; [10 | *]-&gt; [20 | null]</code></pre>
<pre><code class="language-java">public void addFirst(int val) {
    Node n = new Node(val);
    n.next = head;              // WHY: link to old chain BEFORE overwriting head
    head = n;                   // WHY: now update head in O(1)
}

public void addLast(int val) {
    Node n = new Node(val);
    if (head == null) { head = n; return; } // WHY: empty list has no tail.next
    Node curr = head;
    while (curr.next != null) curr = curr.next; // WHY: stop ON the tail node
    curr.next = n;
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Writing <code>head = n; n.next = head;</code> (<code>n.next</code> now points to <code>n</code> itself—infinite loop, and old nodes are lost!). <em>Right:</em> Always connect the new node's <code>.next</code> before moving <code>head</code> or <code>prev.next</code>.</p>

          <h3>3. Deleting &amp; Reversing Links In-Place</h3>
          <p><strong>The Problem / Why It Exists:</strong> Building a brand-new reversed copy wastes <code>O(n)</code> extra memory. We can reverse a linked list in <strong>O(1) extra space</strong> purely by flipping each arrow backwards as we walk once down the chain.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> As you walk from left to right with <code>curr</code>, flipping <code>curr.next = prev</code> breaks your forward bridge! So you must temporarily bookmark <code>next = curr.next</code> <em>before</em> flipping the arrow. Picture reversing <code>1 -&gt; 2 -&gt; 3</code>:</p>
<pre><code>Before iter 2: prev=[1]-&gt;null,  curr=[2]-&gt;[3]-&gt;null
  1. next = curr.next    (save bookmark at [3])
  2. curr.next = prev    (flip: [2]-&gt;[1]-&gt;null)
  3. prev = curr; curr = next   (shift both pointers right)</code></pre>
<pre><code class="language-java">Node prev = null, curr = head;
while (curr != null) {
    Node next = curr.next;      // WHY: save remaining chain before severing link
    curr.next = prev;           // WHY: reverse the arrow to point backwards
    prev = curr;                // WHY: advance prev onto flipped node
    curr = next;                // WHY: advance curr onto saved remaining chain
}
return prev;                    // WHY: curr is null; prev points to old tail (new head!)</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Returning <code>head</code> (now the tail pointing to <code>null</code>!) or flipping <code>curr.next = prev</code> without saving <code>Node next = curr.next</code> first. <em>Right:</em> Bookmark <code>next</code> first, flip, advance, and return <code>prev</code> at the end.</p>
        `,
        stepper: {
          title: "In-Place Linked List Reversal (`1 -> 2 -> 3`)",
          code: `Node prev = null, curr = head;
while (curr != null) {
    Node next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
}
head = prev;`,
          steps: [
            { line: 1, vars: { prev: "null", curr: "Node(1)", chain: "1 -> 2 -> 3 -> null" }, output: "", note: "Start `prev = null`, `curr = Node(1)`." },
            { line: 4, vars: { prev: "null", curr: "Node(1)", next: "Node(2)" }, output: "", note: "Iter 1: save `next = Node(2)`, flip `1.next = null`." },
            { line: 6, vars: { prev: "Node(1)", curr: "Node(2)", reversed: "1 -> null" }, output: "", note: "Advance `prev = Node(1)`, `curr = Node(2)`." },
            { line: 4, vars: { prev: "Node(1)", curr: "Node(2)", next: "Node(3)" }, output: "", note: "Iter 2: save `next = Node(3)`, flip `2.next = Node(1)`." },
            { line: 6, vars: { prev: "Node(2)", curr: "Node(3)", reversed: "2 -> 1 -> null" }, output: "", note: "Advance `prev = Node(2)`, `curr = Node(3)`." },
            { line: 8, vars: { head: "Node(3)", reversed: "3 -> 2 -> 1 -> null" }, output: "", note: "Iter 3 flips `3.next = Node(2)`, `curr` becomes `null`, loop exits, `head = prev` (`Node(3)`)." }
          ]
        },
        examples: [
          {
            title: "Singly Linked List Traversal & Append",
            code: `class Node {
    int val;
    Node next;
    Node(int val) { this.val = val; }
}

public class Main {
    static void printList(Node head) {
        for (Node c = head; c != null; c = c.next) {
            System.out.print(c.val + (c.next != null ? " -> " : ""));
        }
        System.out.println();
    }

    public static void main(String[] args) {
        Node head = new Node(10);
        head.next = new Node(20);
        head.next.next = new Node(30);
        printList(head);
    }
}`,
            predictPrompt: "What stops the `for` loop inside `printList`?",
            expectedOutput: "10 -> 20 -> 30",
            explanation: "Step 1: `head` starts at `Node(10)`, `next` -> `Node(20)`, `next` -> `Node(30)`, `next` -> `null`. Step 2: `for` starts with `c = Node(10)` (`c != null` is true), prints `10 -> `. Step 3: `c = Node(20)` prints `20 -> `. Step 4: `c = Node(30)` prints `30` (no arrow since `c.next == null`). Step 5: `c = c.next` becomes `null`, making `c != null` false and ending the loop."
          }
        ],
        questions: [
          {
            id: "u9-l2-q1",
            type: "mcq",
            prompt: "You want to insert `Node n` right AFTER an existing node `curr` in a singly linked list. Which order is right?",
            options: [
              "`curr.next = n; n.next = curr.next;`",
              "`n.next = curr.next; curr.next = n;`",
              "`n = curr.next; curr.next = n;`",
              "`curr = n; n.next = curr;`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Writing `curr.next = n` first overwrites the old `curr.next` BEFORE saving it—then `n.next = curr.next` sets `n.next = n` (a self-loop!) and drops all trailing nodes.",
              "Correct! Link `n.next` to `curr.next` BEFORE overwriting `curr.next`.",
              "Overwrites your local parameter/variable `n`, losing the new node altogether instead of inserting it.",
              "Assigning `curr = n` only moves your local `curr` variable and points `n` backward instead of wiring `n` into the chain."
            ],
            explanation: "Always preserve the trailing reference (`n.next = curr.next`) before rewiring `curr.next = n`."
          },
          {
            id: "u9-l2-q2",
            type: "mcq",
            prompt: "What happens if your traversal loop checks `while (curr.next != null)` instead of `while (curr != null)` when summing all nodes?",
            options: [
              "Sums all nodes including the last",
              "Skips the LAST node AND throws `NullPointerException` if `head == null`!",
              "Loops infinitely",
              "Skips the first node"
            ],
            answerIndex: 1,
            optionExplanations: [
              "When `curr` reaches the final node, `curr.next` is `null`, so the loop exits WITHOUT adding the last node's value!",
              "Correct! `curr.next != null` stops at the *tail* without processing it and throws `NullPointerException` immediately when `head == null`.",
              "The pointer still moves forward (`curr = curr.next`) until `curr.next` becomes `null`, so it terminates one node early rather than infinitely.",
              "It visits `head` (unless `head == null`), then stops prematurely before processing the last node."
            ],
            explanation: "Use `while (curr != null)` to visit every node; use `while (curr.next != null)` only when stopping ON the tail node."
          },
          {
            id: "u9-l2-q3",
            type: "mcq",
            prompt: "In Floyd's cycle-detection (tortoise & hare) algorithm (`slow = slow.next; fast = fast.next.next;`), what loop condition prevents `NullPointerException`?",
            options: [
              "`while (slow != null)`",
              "`while (fast != null && fast.next != null)`",
              "`while (fast.next != null)`",
              "`while (slow != fast)`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Checking only `slow != null` is unsafe: `fast` jumps two steps ahead and becomes `null` (or lands on the tail) long before `slow`, causing a `NullPointerException` on `fast.next.next`.",
              "Correct! Short-circuit `&&` ensures both `fast` and `fast.next` are non-null before accessing `fast.next.next`.",
              "If `head == null` or `fast` lands on `null` in an even-length list, `fast.next != null` itself crashes with `NullPointerException`.",
              "Both `slow` and `fast` start at `head`, so `slow != fast` would be `false` before the loop even runs once!"
            ],
            explanation: "Short-circuit `fast != null && fast.next != null` guards `fast.next.next` safely."
          },
          {
            id: "u9-l2-q4",
            type: "blank",
            prompt: "What is the time complexity of prepending a new node at the `head` of a singly linked list?",
            placeholder: "O(...)",
            acceptedAnswers: ["O(1)"],
            caseSensitive: false,
            explanation: "Updating two references (`n.next = head; head = n;`) takes constant `O(1)` time regardless of list length."
          }
        ],
        challenges: [
          {
            id: "u9-l2-ch1",
            shortTitle: "LinkedList Ops",
            title: "Lab 9.2A: Implement `MyLinkedList` (`addFirst`, `addLast`, `sum`)",
            shortGoal: "Build a working Singly Linked List with `addFirst`, `addLast`, `sum`, and `toString`.",
            promptHtml: `
              <p>Using the provided <code>Node</code> class, complete <code>class MyLinkedList</code> using the guided steps:</p>
              <ul>
                <li><code>void addFirst(int val)</code></li>
                <li><code>void addLast(int val)</code> (handle empty list <code>head == null</code>!)</li>
                <li><code>int sum()</code></li>
                <li><code>@Override public String toString()</code> returning <code>"[1, 2, 3]"</code> (or <code>"[]"</code> when empty).</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>In <code>addFirst</code>, setting <code>head = n</code> before <code>n.next = head</code> drops the rest of the list and loops onto itself.</li>
                  <li>In <code>addLast</code>, forgetting <code>if (head == null)</code> throws <code>NullPointerException</code> on <code>curr.next != null</code>.</li>
                  <li>In <code>sum</code> / <code>toString</code>, use <code>c != null</code> (NOT <code>c.next != null</code>) so the tail node is included! Format requires exact comma+space: <code>"[1, 2, 3]"</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `class Node {
    int val;
    Node next;
    Node(int val) { this.val = val; }
}

class MyLinkedList {
    Node head;

    public void addFirst(int val) {
        Node n = new Node(val);
        // STEP 1: link n.next to head, then update head = n

    }

    public void addLast(int val) {
        Node n = new Node(val);
        if (head == null) {
            head = n;
            return;
        }
        Node curr = head;
        // STEP 2: walk curr while curr.next != null, then attach curr.next = n

    }

    public int sum() {
        int total = 0;
        // STEP 3: walk c from head while c != null and accumulate c.val
        return total;
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder("[");
        // STEP 4: append each c.val, adding ", " when c.next != null
        return sb.append("]").toString();
    }
}

public class Main {
    public static void main(String[] args) {
        MyLinkedList list = new MyLinkedList();
        list.addLast(2);
        list.addLast(3);
        list.addFirst(1);
        System.out.println(list + " sum=" + list.sum());
    }
}`,
            hints: [
              "In `addFirst`: `n.next = head; head = n;`. In `addLast`: `while (curr.next != null) curr = curr.next; curr.next = n;`.",
              "In `toString()`: `for (Node c = head; c != null; c = c.next) { sb.append(c.val); if (c.next != null) sb.append(\", \"); }` handles `\"[]\"` cleanly too."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        MyLinkedList l = new MyLinkedList();
        check("empty toString", "[]".equals(l.toString()), "[]", l.toString());
        l.addLast(2); l.addLast(3); l.addFirst(1);
        check("1,2,3 toString", "[1, 2, 3]".equals(l.toString()), "[1, 2, 3]", l.toString());
        check("sum == 6", l.sum() == 6, 6, l.sum());
    }
}`
          },
          {
            id: "u9-l2-ch2",
            shortTitle: "Reverse LinkedList",
            title: "Lab 9.2B: In-Place Linked List Reversal",
            shortGoal: "Reverse a chain of `Node` objects in `O(n)` time and `O(1)` extra space.",
            promptHtml: `
              <p>Implement <code>public static Node reverseList(Node head)</code> in <code>Main</code> (mutating <code>.next</code> pointers in place and returning the new head).</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Returning <code>head</code> instead of <code>prev</code> leaves only the old first node pointing to <code>null</code>.</li>
                  <li>Assigning <code>curr.next = prev</code> BEFORE saving <code>Node nxt = curr.next</code> drops the rest of the list.</li>
                  <li>Verify <code>reverseList(null)</code> returns <code>null</code> without crashing.</li>
                </ul>
              </div>
            `,
            starterCode: `class Node {
    int val;
    Node next;
    Node(int val) { this.val = val; }
}

public class Main {
    public static Node reverseList(Node head) {
        // TODO: prev / curr / next loop
        return head;
    }

    public static void main(String[] args) {
        Node n = new Node(1); n.next = new Node(2); n.next.next = new Node(3);
        Node rev = reverseList(n);
        for (Node c = rev; c != null; c = c.next) System.out.print(c.val + " ");
    }
}`,
            hints: [
              "Approach: initialize `Node prev = null, curr = head;` and loop `while (curr != null)`—at each step save `curr.next`, flip `curr.next = prev`, and shift `prev` and `curr` forward.",
              "Edge cases: once `curr` reaches `null`, `prev` is the new head (even when `head == null`, `prev` stays `null`, so `return prev;` handles empty lists automatically)."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    static String dump(Node h) {
        StringBuilder sb = new StringBuilder();
        for (Node c = h; c != null; c = c.next) sb.append(c.val).append(" ");
        return sb.toString().strip();
    }
    public static void main(String[] args) {
        Node n = new Node(1); n.next = new Node(2); n.next.next = new Node(3);
        Node r = Main.reverseList(n);
        check("reverse 1->2->3", "3 2 1".equals(dump(r)), "3 2 1", dump(r));
        check("reverse null", Main.reverseList(null) == null, "null", Main.reverseList(null));
    }
}`
          }
        ]
      },
      {
        id: "u9-l3",
        code: "9.3",
        title: "Stacks, Queues & `ArrayDeque` (LIFO / FIFO Patterns)",
        summary: "Use `ArrayDeque` for fast `O(1)` Stacks (LIFO) and Queues (FIFO), and solve classic balanced-bracket and sliding/BFS problems.",
        objectives: [
          "Contrast LIFO Stack (`push`/`pop`/`peek`) vs FIFO Queue (`offer`/`poll`/`peek`)",
          "Prefer `ArrayDeque<T>` over legacy `Stack`",
          "Solve balanced-parentheses validation with a Stack"
        ],
        conceptHtml: `
          <h3>1. Stack (LIFO) vs. Queue (FIFO)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Not every list needs random access to the middle. Many algorithms strictly care about either the <em>most recent</em> item (undoing a move, matching nested parentheses) or the <em>earliest waiting</em> item (serving print jobs, exploring BFS levels).</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Imagine feeding <code>1, 2, 3</code> into two containers:</p>
<pre><code>Stack (LIFO - stack of plates):  push 1, push 2, push 3  -&gt; TOP [3, 2, 1]   pop() =&gt; 3, 2, 1
Queue (FIFO - ticket line):      offer 1, offer 2, offer 3 -&gt; FRONT [1, 2, 3] poll() =&gt; 1, 2, 3</code></pre>
<pre><code class="language-java">Deque&lt;Character&gt; stack = new ArrayDeque&lt;&gt;();
stack.push('(');                // WHY: LIFO add at front; pair with pop() / peek()

Queue&lt;String&gt; jobs = new ArrayDeque&lt;&gt;();
jobs.offer("JobA");             // WHY: FIFO add at back; pair with poll() / peek()</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Calling <code>pop()</code> or <code>remove()</code> before checking <code>isEmpty()</code> (throws <code>NoSuchElementException</code>), or mixing <code>push()</code> and <code>offer()</code> on the same <code>Deque</code> without realizing <code>push</code> inserts at the front while <code>offer</code> appends to the back! <em>Right:</em> Keep your variable typed as <code>Deque</code> (stack) or <code>Queue</code> (queue) so the intended end stays clear.</p>

          <h3>2. Why <code>ArrayDeque&lt;T&gt;</code> Replaces <code>Stack</code> &amp; <code>LinkedList</code></h3>
          <p><strong>The Problem / Why It Exists:</strong> Legacy <code>java.util.Stack</code> acquires a synchronization lock on every single call (slowing down single-threaded code) and extends old <code>Vector</code>. Meanwhile, <code>LinkedList</code> allocates a separate <code>Node</code> heap object for every pushed item.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>ArrayDeque</code> stores items in a circular array with <code>head</code> and <code>tail</code> wrap-around indices—pushing or polling from either end is <strong>O(1) amortized</strong> with contiguous memory and zero per-node wrapper overhead.</p>
<pre><code>Circular ArrayDeque: [ __ | 10 | 20 | 30 | __ ]  &lt;- O(1) push/poll at BOTH ends!
                           head^     ^tail</code></pre>
<pre><code class="language-java">Deque&lt;Integer&gt; dq = new ArrayDeque&lt;&gt;();
dq.offerLast(10);               // WHY: explicitly append at back
int front = dq.peekFirst();     // WHY: safe O(1) inspect without removing (null if empty)</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Trying to put <code>null</code> into an <code>ArrayDeque</code>. <em>Right:</em> Use sentinel objects or filter <code>null</code>s out before inserting.</p>

          <div class="callout warn">
            <strong><code>ArrayDeque</code> Null Gotcha</strong>
            <code>ArrayDeque</code> strictly forbids <code>null</code> elements because <code>poll()</code> uses <code>null</code> to signal an empty deque. Calling <code>dq.offer(null)</code> or <code>dq.push(null)</code> immediately throws <code>NullPointerException</code>!
          </div>

          <h3>3. Monotonic Deque: Why Brute Force Sliding Window Fails</h3>
          <p><strong>The Problem / Why It Exists:</strong> Given an array of 100,000 prices and window size <code>k = 10,000</code>, scanning all <code>k</code> items inside every window costs <code>O(n * k)</code>—too slow for coding interviews and real-time telemetry.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Inside a window moving right, if an older value <code>1</code> sits to the left of a newer, larger value <code>3</code>, can <code>1</code> EVER be the maximum of this window or any future window? <strong>No!</strong> <code>3</code> is both larger <em>and</em> stays in the window longer, so <code>1</code> is useless and can be discarded permanently. A <strong>Monotonic Decreasing Deque</strong> stores <em>indices</em> whose values strictly decrease from front to back:</p>
<pre><code>nums = [1, 3, -1, 5], k = 2
  i=0 (1):  dq = [0(val=1)]                      (not full yet)
  i=1 (3):  3 &gt;= nums[0]=1 -&gt; evict 0 from back! dq = [1(val=3)]   max=3
  i=2 (-1): -1 &lt; 3 (might be max once 3 leaves)  dq = [1(3), 2(-1)] max=3
  i=3 (5):  idx 1 &lt;= 3-2 (expired) -&gt; pollFirst(); 5 &gt;= -1 -&gt; pollLast(); dq = [3(5)] max=5</code></pre>
          <p>Because each index is added once and removed at most once, total time across the entire array is <strong>O(n)</strong>!</p>

          <h3>4. Implementing Sliding Window Maximum with Two Evictions</h3>
          <p><strong>Intuition &amp; Code Structure:</strong> Notice why we store <strong>indices</strong> (<code>i</code>), not raw values (<code>nums[i]</code>): only the index tells us whether the front element has fallen behind the left boundary <code>i - k + 1</code> (i.e. <code>dq.peekFirst() &lt;= i - k</code>).</p>
<pre><code class="language-java">Deque&lt;Integer&gt; dq = new ArrayDeque&lt;&gt;(); // stores INDICES in decreasing value order
for (int i = 0; i &lt; nums.length; i++) {
    if (!dq.isEmpty() &amp;&amp; dq.peekFirst() &lt;= i - k) {
        dq.pollFirst();                 // WHY: front index slid outside window [i-k+1 .. i]
    }
    while (!dq.isEmpty() &amp;&amp; nums[dq.peekLast()] &lt;= nums[i]) {
        dq.pollLast();                  // WHY: smaller/older items can never beat nums[i]
    }
    dq.offerLast(i);                    // WHY: maintain decreasing order from front to back
    if (i &gt;= k - 1) out.add(nums[dq.peekFirst()]); // WHY: front is always window max!
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Storing <em>values</em> instead of indices in <code>dq</code> (then you can't tell when duplicate values expire off the left edge!), or calling <code>pollFirst()</code> instead of <code>pollLast()</code> when evicting smaller elements from the back. <em>Right:</em> Always store indices, expire from the <strong>front</strong> (<code>pollFirst</code>), prune smaller values from the <strong>back</strong> (<code>pollLast</code>), and read the window winner from <code>peekFirst()</code>.</p>
        `,
        stepper: {
          title: "Monotonic Deque: Sliding Window Max (`[1, 3, -1, 5]`, `k = 2`)",
          code: `Deque<Integer> dq = new ArrayDeque<>(); // stores indices
for (int i = 0; i < nums.length; i++) {
    if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
    while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
    dq.offerLast(i);
    if (i >= k - 1) out.add(nums[dq.peekFirst()]);
}`,
          steps: [
            { line: 5, vars: { i: "0 (val=1)", dq: "[0]", out: "[]" }, output: "", note: "`i=0`: deque empty, `offerLast(0)`. Window size < 2 so no output yet." },
            { line: 4, vars: { i: "1 (val=3)", dq: "[] -> [1]", out: "[3]" }, output: "[3]", note: "`i=1`: `nums[0]=1 <= 3`, so `pollLast()` evicts `0`! `offerLast(1)`, window max is `nums[1]=3`." },
            { line: 5, vars: { i: "2 (val=-1)", dq: "[1, 2]", out: "[3, 3]" }, output: "[3, 3]", note: "`i=2`: `-1 < 3`, so keep `1` at front and `offerLast(2)`. Front `nums[1]=3` stays max!" },
            { line: 3, vars: { i: "3 (val=5)", dq: "[2]", out: "[3, 3]" }, output: "[3, 3]", note: "`i=3`: index `1 <= 3 - 2` fell outside window `[2..3]`, so `pollFirst()` evicts `1`." },
            { line: 6, vars: { i: "3 (val=5)", dq: "[3]", out: "[3, 3, 5]" }, output: "[3, 3, 5]", note: "`nums[2]=-1 <= 5` so `pollLast()` evicts `2`, `offerLast(3)`, and window max is `5`!" }
          ]
        },
        examples: [
          {
            title: "Stack vs Queue on the Same Input `1, 2, 3`",
            code: `import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Queue;

public class Main {
    public static void main(String[] args) {
        Deque<Integer> stack = new ArrayDeque<>();
        Queue<Integer> queue = new ArrayDeque<>();
        for (int x : List.of(1, 2, 3)) {
            stack.push(x);
            queue.offer(x);
        }
        System.out.print("Stack pop: ");
        while (!stack.isEmpty()) System.out.print(stack.pop() + " ");
        System.out.print("| Queue poll: ");
        while (!queue.isEmpty()) System.out.print(queue.poll() + " ");
    }
}`,
            predictPrompt: "What order prints for Stack (`push`/`pop`) vs Queue (`offer`/`poll`)?",
            expectedOutput: "Stack pop: 3 2 1 | Queue poll: 1 2 3 ",
            explanation: "Step 1: `x=1` -> `stack=[1]` (`push` puts at front), `queue=[1]` (`offer` puts at back). Step 2: `x=2` -> `stack=[2, 1]`, `queue=[1, 2]`. Step 3: `x=3` -> `stack=[3, 2, 1]`, `queue=[1, 2, 3]`. Step 4: `while (!stack.isEmpty())` pops LIFO `3 2 1 `. Step 5: `while (!queue.isEmpty())` polls FIFO `1 2 3 `."
          }
        ],
        questions: [
          {
            id: "u9-l3-q1",
            type: "mcq",
            prompt: "After `Deque<String> dq = new ArrayDeque<>(); dq.push(\"A\"); dq.push(\"B\"); dq.offer(\"C\");`, what are `dq.peek()` and `dq.pollLast()`?",
            options: [
              "`\"A\"` and `\"C\"`",
              "`\"B\"` and `\"C\"`",
              "`\"C\"` and `\"A\"`",
              "`\"B\"` and `\"A\"`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Trap: `push(\"B\")` inserts at the FRONT above `\"A\"` (`[B, A]`), so `peek()` returns `\"B\"`, not `\"A\"`.",
              "Correct! `push(\"A\")` -> `[A]`; `push(\"B\")` -> `[B, A]`; `offer(\"C\")` adds at the BACK -> `[B, A, C]`. So `peek()` is `\"B\"`, `pollLast()` is `\"C\"`.",
              "`offer(\"C\")` appends at the tail (`Last`), not the front, and `\"A\"` sits in the middle.",
              "`\"C\"` was appended after `\"A\"` at the tail (`pollLast()`), not `\"A\"`."
            ],
            explanation: "In `Deque`, `push`/`pop`/`peek` operate at the front (`First`), while `offer`/`add` append at the back (`Last`)."
          },
          {
            id: "u9-l3-q2",
            type: "mcq",
            prompt: "What happens if you call `q.poll()` vs `q.remove()` on an EMPTY `Queue`?",
            options: [
              "Both return `null`",
              "`poll()` returns `null`; `remove()` throws `NoSuchElementException`",
              "Both throw `EmptyStackException`",
              "`poll()` blocks forever"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Only `poll()` returns `null`; `remove()` follows the throwing `Queue` contract and throws `NoSuchElementException`.",
              "Correct! `offer`/`poll`/`peek` return special values (`false`/`null`) instead of throwing exceptions like `add`/`remove`/`element`.",
              "`EmptyStackException` belongs to legacy `java.util.Stack`, whereas `Queue.remove()` throws `NoSuchElementException`.",
              "`ArrayDeque` / `LinkedList` are non-blocking queues—only `BlockingQueue.take()` blocks."
            ],
            explanation: "`poll()` safely returns `null` on an empty queue; `remove()` throws `NoSuchElementException`."
          },
          {
            id: "u9-l3-q3",
            type: "mcq",
            buildsOn: "Connects Unit 2",
            prompt: "When validating balanced brackets `\"([)]\"` with a Stack, why does `\"([)]\"` fail even though `(` has a `)` and `[` has a `]`?",
            options: [
              "Because the total length is odd",
              "When `)` arrives, the top of the stack is `[` (most recently opened), NOT `(`, violating LIFO nesting",
              "Stacks cannot store `char`s",
              "Actually `\"([)]\"` IS balanced"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Its length is 4 (even), and valid nested strings can also contain non-bracket characters—nesting order, not parity, decides balance.",
              "Correct! Opening brackets must close in strict LIFO order—`[` opened inside `(` must close BEFORE `)`.",
              "`char` values autobox smoothly into `Deque<Character>`.",
              "Counting totals alone doesn't work because `([)]` crosses brackets improperly—it is NOT balanced."
            ],
            explanation: "Brackets must close in exact reverse (LIFO) order of opening."
          },
          {
            id: "u9-l3-q4",
            type: "blank",
            prompt: "Which modern `java.util` class is Java's preferred `O(1)` implementation for BOTH Stacks (`Deque`) and non-blocking Queues (`Queue`)?",
            placeholder: "ClassName",
            acceptedAnswers: ["ArrayDeque", "java.util.ArrayDeque"],
            explanation: "`ArrayDeque` outperforms both `Stack` and `LinkedList` for stack and queue workloads."
          },
          {
            id: "u9-l3-q5",
            type: "mcq",
            prompt: "What happens if you execute `Deque<String> dq = new ArrayDeque<>(); dq.offer(null);`?",
            options: [
              "Inserts `null` at the tail",
              "Throws `NullPointerException` because `ArrayDeque` forbids `null` elements",
              "Returns `false` without throwing",
              "Compile error"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Unlike `HashMap` or `ArrayList`, `ArrayDeque` strictly forbids `null` elements—no `null` slot is stored.",
              "Correct! Because `poll()` and `peek()` use `null` to mean 'empty', `ArrayDeque` throws `NullPointerException` on `null` inserts.",
              "`offer` returns `false` only on bounded queues when full; for `null`, `ArrayDeque` immediately throws `NullPointerException`.",
              "`offer(null)` matches `offer(String)` at compile time—the check happens at runtime inside `ArrayDeque`."
            ],
            explanation: "`ArrayDeque` does not permit `null` elements."
          }
        ],
        challenges: [
          {
            id: "u9-l3-ch1",
            shortTitle: "Balanced Brackets",
            title: "Lab 9.3A: Balanced Brackets Validator (`ArrayDeque`)",
            shortGoal: "Validate `()`, `[]`, and `{}` nesting in `O(n)` time using a stack.",
            buildsOn: "Connects Unit 2",
            promptHtml: `
              <p>Complete <code>public static boolean isBalanced(String s)</code> in <code>Main</code> using the guided stack template. Ignore non-bracket characters; return <code>true</code> iff all <code>()[]{}</code> brackets match in valid LIFO order.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>stack.pop()</code> on a closing bracket when <code>stack.isEmpty()</code> (e.g. <code>")"</code>) throws <code>NoSuchElementException</code>—check <code>isEmpty()</code> first!</li>
                  <li>Returning <code>true</code> right after the loop fails on unclosed openers like <code>"(("</code>—always return <code>stack.isEmpty()</code>.</li>
                  <li>Do NOT forget to ignore non-bracket characters such as <code>a</code>, <code>+</code>, or digits in <code>"a+(b*c)"</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    public static boolean isBalanced(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') {
                // STEP 1: push opener onto stack
            } else if (c == ')' || c == ']' || c == '}') {
                // STEP 2: if stack is empty return false; pop top and check matching pair
                return false;
            }
        }
        // STEP 3: return true only if no unclosed openers remain
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isBalanced("({[]})") + " | " + isBalanced("([)]"));
    }
}`,
            hints: [
              "When encountering `)`, `]`, `}`, check `if (stack.isEmpty()) return false;` before popping!",
              "After the loop, return `stack.isEmpty()` (catches unclosed openers like `\"((\"`)."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("({[]}) -> true", Main.isBalanced("({[]})"), true, Main.isBalanced("({[]})"));
        check("([)] -> false", !Main.isBalanced("([)]"), false, Main.isBalanced("([)]"));
        check("(( -> false", !Main.isBalanced("(("), false, Main.isBalanced("(("));
        check(") -> false", !Main.isBalanced(")"), false, Main.isBalanced(")"));
        check("a+(b*c) -> true", Main.isBalanced("a+(b*c)"), true, Main.isBalanced("a+(b*c)"));
    }
}`
          },
          {
            id: "u9-l3-ch2",
            shortTitle: "RPN Evaluator",
            title: "Lab 9.3B: Postfix (RPN) Calculator with Stack",
            shortGoal: "Evaluate space-separated Reverse Polish Notation expressions like `\"3 4 + 2 *\"`.",
            buildsOn: "Connects Unit 2",
            promptHtml: `
              <p>Implement <code>public static int evalRPN(String expr)</code> for space-separated tokens (integers and <code>+, -, *, /</code>):</p>
              <ul>
                <li>Split on whitespace (<code>expr.strip().split("\\\\s+")</code>).</li>
                <li>Push numbers onto an <code>ArrayDeque&lt;Integer&gt;</code>; on an operator, pop <code>right</code> then <code>left</code>, apply the operator (via Java 21 <code>switch</code>!), and push the result.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Reversed operands: for <code>"10 4 -"</code>, the first <code>pop()</code> is <code>4</code> (right operand) and the second <code>pop()</code> is <code>10</code> (left operand), so compute <code>left - right</code>, NOT <code>right - left</code>!</li>
                  <li>Same operand-order trap applies to division (<code>"8 2 /"</code> must be <code>8 / 2 = 4</code>).</li>
                  <li>Convert numeric tokens with <code>Integer.parseInt(tok)</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    public static int evalRPN(String expr) {
        // TODO: stack evaluation (careful with operand order: right popped first, then left!)
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(evalRPN("10 4 - 3 *")); // (10 - 4) * 3 = 18
    }
}`,
            hints: [
              "Approach: loop through `expr.strip().split(\"\\\\s+\")` using an `ArrayDeque<Integer> stack`. On `+`, `-`, `*`, `/` pop two numbers and push the result; otherwise `stack.push(Integer.parseInt(tok))`.",
              "Critical order: pop `int right = stack.pop(); int left = stack.pop();` so subtraction is `left - right` and division is `left / right`, then `return stack.pop();` at the end."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("10 4 - 3 * == 18", Main.evalRPN("10 4 - 3 *") == 18, 18, Main.evalRPN("10 4 - 3 *"));
        check("3 4 + 2 * == 14", Main.evalRPN("3 4 + 2 *") == 14, 14, Main.evalRPN("3 4 + 2 *"));
        check("8 2 / == 4", Main.evalRPN("8 2 /") == 4, 4, Main.evalRPN("8 2 /"));
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u9-capstone",
      title: "Unit 9 Capstone: Linear Data Structures",
      summary: "Integrate `ArrayList`, Singly Linked Lists, Stacks, and Queues (`ArrayDeque`) in real problem solving.",
      objectives: [
        "Choose optimal linear structures by complexity",
        "Trace pointer wiring and LIFO/FIFO operations",
        "Build a Queue-Backed Task Scheduler & Recent History Stack"
      ],
      questions: [
        {
          id: "u9-cap-q1",
          type: "mcq",
          prompt: "What prints after running these `ArrayDeque` operations?",
          code: `Queue<String> q = new ArrayDeque<>();
Deque<String> s = new ArrayDeque<>();
q.offer("A"); q.offer("B"); q.offer("C");
s.push(q.poll());
s.push(q.poll());
q.offer(s.pop());
System.out.println(q + " | top=" + s.peek());`,
          options: [
            "`[C, B] | top=A`",
            "`[C, A] | top=B`",
            "`[B, C, A] | top=A`",
            "`[C, B] | top=B`"
          ],
          answerIndex: 0,
          optionExplanations: [
            "Correct! `q` starts `[A, B, C]`; two `poll()`s leave `q=[C]` and push `A` then `B` onto `s` (`s=[B, A]`). `s.pop()` pops `B` back into `q` -> `[C, B]`, leaving `A` at top of `s`.",
            "Trap: `s` is a LIFO stack (`push(\"A\"); push(\"B\");` puts `B` on top), so `s.pop()` returns `B`, leaving `A` on top—not the other way around.",
            "Two `poll()` calls removed `A` and `B` from `q`, and only `s.pop()` (`B`) was re-enqueued, so `q` has 2 elements, not 3.",
            "Since `s.pop()` removed `B` from the top of `s`, only `A` remains in `s` for `s.peek()`."
          ],
          explanation: "Trace FIFO `poll` (`A`, `B`) into LIFO `push` (`B` on top of `A`), then `pop` (`B`) back onto `q`."
        },
        {
          id: "u9-cap-q2",
          type: "blank",
          prompt: "In an `ArrayList` of `N` elements, what is the Big-O time complexity of inserting at index `0` (`list.addFirst(x)`)?",
          placeholder: "O(...)",
          acceptedAnswers: ["O(n)", "O(N)"],
          caseSensitive: false,
          explanation: "Inserting at index 0 shifts all `N` existing elements one slot right (`O(n)`)."
        }
      ],
      challenge: {
        id: "u9-cap-ch",
        shortTitle: "Browser History",
        title: "Unit 9 Capstone Lab: Two-Stack Browser History + Print Queue",
        shortGoal: "Implement `BrowserHistory` using two `ArrayDeque` stacks (`back` and `forward`).",
        promptHtml: `
          <p>Implement <code>class BrowserHistory</code> using two <code>ArrayDeque&lt;String&gt;</code> stacks (<code>backStack</code>, <code>forwardStack</code>) and <code>String current</code>:</p>
          <ul>
            <li><code>public BrowserHistory(String homepage)</code></li>
            <li><code>public void visit(String url)</code>: pushes <code>current</code> onto <code>backStack</code>, sets <code>current = url</code>, and <strong>clears</strong> <code>forwardStack</code>.</li>
            <li><code>public String back()</code>: if <code>backStack</code> is empty return <code>current</code>; else push <code>current</code> onto <code>forwardStack</code>, pop <code>current</code> from <code>backStack</code>, and return <code>current</code>.</li>
            <li><code>public String forward()</code>: mirror of <code>back()</code> using <code>forwardStack</code> and <code>backStack</code>.</li>
            <li><code>public String current()</code></li>
          </ul>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Forgetting <code>forwardStack.clear()</code> inside <code>visit(url)</code> leaves stale forward pages reachable after branching to a new URL.</li>
              <li>Calling <code>pop()</code> when <code>backStack</code> or <code>forwardStack</code> is empty throws <code>NoSuchElementException</code>—check <code>isEmpty()</code> first and stay on <code>current</code>.</li>
              <li>Push the old <code>current</code> onto the opposite stack <em>before</em> overwriting <code>current = ...pop()</code>!</li>
            </ul>
          </div>
        `,
        starterCode: `import java.util.ArrayDeque;
import java.util.Deque;

class BrowserHistory {
    private String current;
    private final Deque<String> backStack = new ArrayDeque<>();
    private final Deque<String> forwardStack = new ArrayDeque<>();

    public BrowserHistory(String homepage) {
        this.current = homepage;
    }

    public void visit(String url) {
        // TODO: push current to backStack, update current, clear forwardStack
    }

    public String back() {
        // TODO: if backStack empty stay on current; else move current to forwardStack and pop backStack
        return current;
    }

    public String forward() {
        // TODO: mirror of back() using forwardStack and backStack
        return current;
    }

    public String current() {
        return current;
    }
}

public class Main {
    public static void main(String[] args) {
        BrowserHistory bh = new BrowserHistory("home.dev");
        bh.visit("docs.dev");
        bh.visit("java.dev");
        System.out.println(bh.back() + " -> " + bh.forward());
    }
}`,
        hints: [
          "Approach: keep `current` outside both stacks—`visit(url)` pushes `current` onto `backStack`, updates `current = url`, and calls `forwardStack.clear()`.",
          "In `back()` / `forward()`: guard `if (stack.isEmpty()) return current;` first, then push `current` onto the opposite stack before setting `current = stack.pop();`."
        ],
        testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        BrowserHistory bh = new BrowserHistory("home");
        bh.visit("a"); bh.visit("b");
        check("back -> a", "a".equals(bh.back()), "a", bh.back());
        check("back -> home", "home".equals(bh.back()), "home", bh.back());
        check("back at root stays home", "home".equals(bh.back()), "home", bh.back());
        check("forward -> a", "a".equals(bh.forward()), "a", bh.forward());
        bh.visit("c");
        check("visit clears forward", "c".equals(bh.forward()), "c", bh.forward());
    }
}`
      }
    }
  },

  // =========================================================================
  // UNIT 10: HASH TABLES, TREES & PRIORITY HEAPS
  // =========================================================================
  {
    id: "u10",
    number: 10,
    title: "Hash Tables, Trees & Priority Heaps",
    flashcards: [
      {
        id: "fc-u10-1",
        front: "State the `equals` / `hashCode` contract required by `HashMap` and `HashSet`.",
        back: "If `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` MUST hold. Breaking this causes `HashMap` to look in the wrong bucket and miss existing keys."
      },
      {
        id: "fc-u10-2",
        front: "What traversal order prints a Binary Search Tree's keys in sorted ascending order?",
        back: "**In-order traversal** (`left -> node -> right`)."
      },
      {
        id: "fc-u10-3",
        front: "What are the time complexities of `PriorityQueue` (`offer`, `poll`, `peek`)?",
        back: "Binary Heap: `peek()` is `O(1)`, while `offer()` and `poll()` are `O(log n)`. (Default in Java is a min-heap.)"
      }
    ],
    lessons: [
      {
        id: "u10-l1",
        code: "10.1",
        title: "Hash Tables: `HashSet`, `HashMap` & Frequency Patterns",
        summary: "Understand how hashing achieves `O(1)` average lookup, handle collisions conceptually, and use modern `Map` idioms.",
        objectives: [
          "Explain bucket indexing, load factor, and hash collisions",
          "Use `HashMap` (`merge`, `computeIfAbsent`, `getOrDefault`) and `HashSet`",
          "Protect `equals`/`hashCode` contracts (avoiding mutable keys!)"
        ],
        conceptHtml: `
          <h3>1. How a Hash Table Achieves <code>O(1)</code> Average Lookup</h3>
          <p><strong>The Problem / Why It Exists:</strong> Searching an unsorted <code>ArrayList</code> for <code>"alice"</code> takes <code>O(n)</code> comparisons; even binary search on a sorted array takes <code>O(log n)</code>. When caching millions of user sessions, you want direct instant lookup.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Imagine a row of labeled mailboxes (<em>buckets</em>) numbered <code>0..7</code>. When you insert <code>("alice", 42)</code>, <code>HashMap</code> passes <code>"alice".hashCode()</code> through a bit-mask to jump straight to mailbox <code>#3</code>! If two keys land in mailbox <code>#3</code> (a <strong>hash collision</strong>), Java stores them in a short chain (converting to a balanced tree if a bucket grows past 8 items) and uses <code>key.equals(...)</code> to find the exact match:</p>
<pre><code>Buckets:
  [0] -&gt; null
  [3] -&gt; ("alice", 42) -&gt; ("bob", 19)   &lt;- collision resolved via equals()!
  [6] -&gt; ("cara", 88)</code></pre>
          <p>When occupied slots pass <code>75%</code> of capacity (the <strong>load factor</strong> <code>0.75</code>), <code>HashMap</code> allocates a double-sized bucket array and rehashes existing entries so chains stay tiny and lookups average <strong>O(1)</strong>.</p>
<pre><code class="language-java">Map&lt;String, Integer&gt; ages = new HashMap&lt;&gt;();
ages.put("alice", 42);                // WHY: hashes "alice" -&gt; O(1) average insert
int age = ages.getOrDefault("dan", 0); // WHY: safe fallback when key is absent (avoids null NPE!)</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Calling <code>int n = map.get(key);</code> without checking for <code>null</code> (auto-unboxing <code>null</code> to primitive <code>int</code> crashes with <code>NullPointerException</code>!). <em>Right:</em> Use <code>getOrDefault(key, 0)</code> or check <code>Integer v = map.get(key);</code> first.</p>

          <h3>2. Why <code>equals</code>, <code>hashCode</code> &amp; Immutability Are Mandatory</h3>
          <p><strong>The Problem / Why It Exists:</strong> Suppose you put <code>new User("ada")</code> into a <code>HashSet</code>, then ask <code>set.contains(new User("ada"))</code>—or you use a mutable <code>ArrayList</code> as a <code>HashMap</code> key and later add an element to that list.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>HashMap</code> ALWAYS checks <code>hashCode()</code> <em>before</em> <code>equals()</code>. If two equal objects return different hash codes, they look in <strong>different mailboxes</strong> and miss each other completely! Worse, mutating a key <em>after</em> inserting it changes its future hash code—meaning future lookups check mailbox <code>#5</code> while the entry sits stranded inside mailbox <code>#2</code> forever.</p>
<pre><code class="language-java">// Java 21 records generate consistent equals() + hashCode() and are shallowly immutable!
record Point(int x, int y) {}
Set&lt;Point&gt; visited = new HashSet&lt;&gt;();
visited.add(new Point(2, 5));
boolean seen = visited.contains(new Point(2, 5)); // WHY: true because Point hashes (2, 5) identically</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Overriding <code>equals()</code> on a custom class while forgetting <code>hashCode()</code>, or using mutable lists/objects as map keys. <em>Right:</em> Use immutable keys (<code>String</code>, <code>Integer</code>, or Java <code>record</code>s), and always pair <code>equals</code> + <code>hashCode</code> together.</p>

          <h3>3. Concise Aggregation: <code>merge</code> &amp; <code>computeIfAbsent</code></h3>
          <p><strong>The Problem / Why It Exists:</strong> Writing boilerplate <code>if (!map.containsKey(k)) { map.put(k, new ArrayList&lt;&gt;()); } map.get(k).add(v);</code> repeatedly clutters code and invites double hash lookups or null mistakes.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Let <code>HashMap</code> handle the missing-key check atomically in one call: <code>merge(key, 1, Integer::sum)</code> initializes count to <code>1</code> if missing or adds <code>old + 1</code> if present, while <code>computeIfAbsent(key, k -&gt; new ArrayList&lt;&gt;())</code> lazily creates and returns the bucket list.</p>
<pre><code class="language-java">freq.merge(word, 1, Integer::sum);                      // WHY: 1-line frequency counter
groups.computeIfAbsent(dept, k -&gt; new ArrayList&lt;&gt;())
      .add(employee);                                   // WHY: creates list once, then appends</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Passing an already-constructed list into <code>putIfAbsent(k, new ArrayList&lt;&gt;())</code> inside a tight loop (allocates wasted lists even when keys exist!). <em>Right:</em> Use <code>computeIfAbsent</code> so the lambda only constructs a list when the key is missing.</p>

          <h3>4. <code>LinkedHashMap</code> &amp; Building an <code>O(1)</code> LRU Cache</h3>
          <p><strong>The Problem / Why It Exists:</strong> A plain <code>HashMap</code> scrambles key iteration order, and fixed-size caches need to evict whichever key went untouched the longest—without scanning the whole map in <code>O(n)</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>LinkedHashMap</code> combines a <code>HashMap</code> (for <code>O(1)</code> lookup) with a hidden doubly-linked list threading through every entry! By default it preserves <em>insertion order</em>. Pass <code>accessOrder = true</code> as the 3rd constructor arg, and every <code>get()</code> or <code>put()</code> automatically unlinks that entry and moves it to the <strong>Most Recently Used (MRU)</strong> tail—leaving the <strong>Least Recently Used (LRU)</strong> entry waiting at the head:</p>
<pre><code>LRU Head &lt;-&gt; [B=2] &lt;-&gt; [A=1] &lt;-&gt; [C=3] &lt;-&gt; MRU Tail
put("A",1); put("B",2); get("A") -&gt; A moves to MRU tail -&gt; [B, A]
put("C",3) exceeds cap=2 -&gt; removeEldestEntry evicts LRU head (B)!</code></pre>
<pre><code class="language-java">var lru = new LinkedHashMap&lt;String, Integer&gt;(16, 0.75f, true) { // WHY: 3rd arg true = accessOrder
    @Override
    protected boolean removeEldestEntry(Map.Entry&lt;String, Integer&gt; eldest) {
        return size() &gt; 2; // WHY: LinkedHashMap calls this after every put() and evicts LRU head
    }
};</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Using the single-arg <code>new LinkedHashMap&lt;&gt;(cap)</code> (defaults to <code>accessOrder = false</code>, so <code>get()</code> never refreshes recency!). <em>Right:</em> Explicitly pass <code>(cap, 0.75f, true)</code> and override <code>removeEldestEntry</code>.</p>
        `,
        stepper: {
          title: "Access-Order `LinkedHashMap` LRU Cache (`capacity = 2`)",
          code: `var lru = new LinkedHashMap<String, Integer>(4, 0.75f, true) {
    @Override protected boolean removeEldestEntry(Map.Entry<String, Integer> e) {
        return size() > 2;
    }
};
lru.put("A", 1);
lru.put("B", 2);
lru.get("A");    // touches A -> becomes most recent!
lru.put("C", 3); // evicts eldest (B)!`,
          steps: [
            { line: 6, vars: { order: "[A=1]", evicted: "none" }, output: "", note: "`put(\"A\", 1)`: cache size 1 (`<= 2`), order `[A]`." },
            { line: 7, vars: { order: "[A=1, B=2]", evicted: "none" }, output: "", note: "`put(\"B\", 2)`: cache size 2, `A` is least recently used, `B` is newest." },
            { line: 8, vars: { order: "[B=2, A=1]", evicted: "none" }, output: "", note: "`get(\"A\")` in access-order mode moves `A` to the tail! Now `B` is least recently used." },
            { line: 9, vars: { order: "[A=1, C=3]", evicted: "B=2" }, output: "", note: "`put(\"C\", 3)` pushes size to 3 (`> 2`), so `removeEldestEntry` automatically evicts `B`!" }
          ]
        },
        examples: [
          {
            title: "Two-Sum in `O(n)` Using `HashMap`",
            code: `import java.util.*;

public class Main {
    static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) {
                return new int[]{seen.get(need), i};
            }
            seen.put(nums[i], i);
        }
        return new int[]{};
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));
    }
}`,
            predictPrompt: "Why does `HashMap` reduce `twoSum` from `O(n^2)` nested loops down to `O(n)`?",
            expectedOutput: "[0, 1]",
            explanation: "Step 1: `seen` starts `{}`. `i=0` (`nums[0]=2`): `need = 9 - 2 = 7` is not in `seen`, so store `seen.put(2, 0)`. Step 2: `i=1` (`nums[1]=7`): `need = 9 - 7 = 2` IS in `seen` at index `0`! Step 3: Return `new int[]{0, 1}` immediately in `O(1)` lookup without a nested inner loop."
          },
          {
            title: "`O(1)` LRU Cache Using `LinkedHashMap`",
            code: `import java.util.*;

class LRUCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;
    public LRUCache(int capacity) {
        super(capacity, 0.75f, true); // accessOrder = true
        this.capacity = capacity;
    }
    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;
    }
}

public class Main {
    public static void main(String[] args) {
        var cache = new LRUCache<String, Integer>(2);
        cache.put("A", 1);
        cache.put("B", 2);
        cache.get("A");      // A becomes MRU, B becomes LRU
        cache.put("C", 3);   // evicts B
        System.out.println(cache.keySet());
    }
}`,
            predictPrompt: "Which key is evicted when `\"C\"` is inserted after `cache.get(\"A\")`?",
            expectedOutput: "[A, C]",
            explanation: "Step 1: `put(\"A\", 1)` -> `[A=1]`. Step 2: `put(\"B\", 2)` -> `[A=1, B=2]` (`A` is LRU, `B` is MRU). Step 3: `get(\"A\")` touches `A` in access-order mode, moving `A` to the MRU tail -> `[B=2, A=1]`. Step 4: `put(\"C\", 3)` grows size to 3 (`> capacity 2`), so `removeEldestEntry` automatically evicts the LRU head `B=2`, leaving `[A=1, C=3]` (`keySet()` = `[A, C]`)."
          }
        ],
        questions: [
          {
            id: "u10-l1-q1",
            type: "mcq",
            prompt: "If you override `equals()` in a class `UserKey` but FORGET to override `hashCode()`, what happens in a `HashSet<UserKey>`?",
            options: [
              "Compile error",
              "`set.contains(new UserKey(\"a\"))` may return `false` even when an equal `UserKey(\"a\")` is inside, because `Object.hashCode()` gives different hashes per instance",
              "`HashSet` falls back to `O(n)` automatically",
              "`HashSet` sorts by `equals`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Overriding only `equals()` compiles without any warning—that's why this bug slips quietly into production!",
              "Correct! Violating the `equals`/`hashCode` contract sends equal keys to different buckets.",
              "`HashSet` never falls back to scanning the whole table; it only inspects the single bucket returned by `key.hashCode()`.",
              "`HashSet` uses hashes and `equals()`, not sorting."
            ],
            explanation: "Equal objects MUST produce identical `hashCode()` values."
          },
          {
            id: "u10-l1-q2",
            type: "mcq",
            prompt: "What does `map.computeIfAbsent(\"eng\", k -> new ArrayList<>()).add(\"Ada\");` do when `\"eng\"` is NOT yet in `map`?",
            options: [
              "Throws `NullPointerException`",
              "Creates a new `ArrayList<>`, puts it under `\"eng\"`, and adds `\"Ada\"` to it in one line",
              "Does nothing because `\"eng\"` was absent",
              "Replaces existing values"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Trap: `computeIfAbsent` ONLY returns `null` if the lambda itself returns `null`; here the lambda creates and returns a non-null `new ArrayList<>()`, so `.add(\"Ada\")` is always safe!",
              "Correct! It creates, inserts, and returns the bucket list in one clean expression.",
              "That describes `get`, not `computeIfAbsent`—the whole point of `computeIfAbsent` is computing and inserting a value when the key is missing.",
              "When `\"eng\"` is ALREADY present, `computeIfAbsent` leaves the existing list untouched and simply returns it."
            ],
            explanation: "`computeIfAbsent` initializes missing bucket lists lazily and returns the list."
          },
          {
            id: "u10-l1-q3",
            type: "mcq",
            prompt: "Which `Map` implementation maintains keys in **insertion order** with `O(1)` lookup?",
            options: ["`HashMap`", "`TreeMap`", "`LinkedHashMap`", "`ConcurrentHashMap`"],
            answerIndex: 2,
            optionExplanations: [
              "`HashMap` iteration order depends on internal hash buckets and changes unpredictably after resizes.",
              "`TreeMap` keeps keys sorted in natural/`Comparator` order (`O(log n)` per operation), NOT insertion order.",
              "Correct! `LinkedHashMap` threads a doubly-linked list through entries to preserve insertion (or access) order.",
              "`ConcurrentHashMap` focuses on lock-striped thread safety and is completely unordered."
            ],
            explanation: "`LinkedHashMap` combines `HashMap` speed with predictable insertion order."
          },
          {
            id: "u10-l1-q4",
            type: "blank",
            prompt: "What method on `Map<String, Integer>` cleanly increments a counter by 1: `counts.____(word, 1, Integer::sum);`?",
            placeholder: "method name",
            acceptedAnswers: ["merge"],
            explanation: "`counts.merge(word, 1, Integer::sum)` sets `1` if absent or sums existing count + `1`."
          },
          {
            id: "u10-l1-q5",
            type: "mcq",
            prompt: "Which `LinkedHashMap` constructor arguments enable **access-order** mode (moving an entry to the MRU tail on `.get()`) for building an LRU Cache?",
            options: [
              "`new LinkedHashMap<>(cap, 0.75f, false)`",
              "`new LinkedHashMap<>(cap, 0.75f, true)`",
              "`new LinkedHashMap<>(cap)`",
              "`new TreeMap<>(cap)`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Trap: passing `false` selects *insertion* order, so `cache.get(key)` will NOT refresh the item to MRU and your LRU cache evicts the wrong key!",
              "Correct! Passing `accessOrder = true` as the 3rd argument updates entry order on both `get` and `put`.",
              "The 1-argument constructor sets capacity only and defaults `accessOrder` to `false` (insertion order).",
              "`TreeMap` orders entries by sorted key comparison and has no `cap` constructor."
            ],
            explanation: "Combine `accessOrder = true` with overriding `removeEldestEntry` for an `O(1)` LRU Cache."
          }
        ],
        challenges: [
          {
            id: "u10-l1-ch1",
            shortTitle: "Group Anagrams",
            title: "Lab 10.1A: Anagram Grouping with `HashMap`",
            shortGoal: "Group words that are anagrams into lists using sorted-char canonical keys.",
            buildsOn: "Connects Unit 5",
            promptHtml: `
              <p>Complete <code>public static Map&lt;String, List&lt;String&gt;&gt; groupAnagrams(List&lt;String&gt; words)</code> in <code>Main</code> using the guided steps:</p>
              <ul>
                <li>For each word, sort its characters (<code>char[] c = w.toCharArray(); Arrays.sort(c); String key = new String(c);</code>).</li>
                <li>Use <code>computeIfAbsent</code> to add <code>w</code> under <code>key</code> in a <code>HashMap</code>.</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>Arrays.sort(c).toString()</code> or <code>c.toString()</code> produces a memory address like <code>"[C@1a2b"</code>—always use <code>new String(c)</code> (or <code>String.valueOf(c)</code>)!</li>
                  <li>Returning <code>Map.of()</code> or mutating <code>groups</code> from <code>get(key)</code> without checking <code>null</code> throws <code>NullPointerException</code> if you skip <code>computeIfAbsent</code>.</li>
                  <li>Handle empty lists cleanly (returning an empty <code>HashMap</code>).</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

public class Main {
    public static Map<String, List<String>> groupAnagrams(List<String> words) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String w : words) {
            // STEP 1: convert w to char[], sort it, and build canonical String key

            // STEP 2: use groups.computeIfAbsent(key, k -> new ArrayList<>()).add(w)

        }
        return groups;
    }

    public static void main(String[] args) {
        System.out.println(groupAnagrams(List.of("eat", "tea", "tan", "ate", "nat", "bat")));
    }
}`,
            hints: [
              "Inside the loop: `char[] chars = w.toCharArray(); Arrays.sort(chars); String key = new String(chars);`.",
              "Then `groups.computeIfAbsent(key, k -> new ArrayList<>()).add(w);` inserts the bucket list on first sight and appends `w`."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var res = Main.groupAnagrams(List.of("eat", "tea", "tan", "ate", "nat", "bat"));
        check("3 anagram groups", res.size() == 3, 3, res.size());
        check("'aet' group size 3", res.get("aet") != null && res.get("aet").size() == 3, 3, res.get("aet"));
    }
}`
          },
          {
            id: "u10-l1-ch2",
            shortTitle: "First Unique Char",
            title: "Lab 10.1B: First Non-Repeating Character",
            shortGoal: "Count character frequencies in `HashMap` and return the first character with count `1`.",
            promptHtml: `
              <p>Implement <code>public static char firstUniqueChar(String s)</code> returning the first character appearing once, or <code>'_'</code> if none exists.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Iterating over <code>counts.keySet()</code> in a <code>HashMap</code> loses original string order—always scan <code>for (char c : s.toCharArray())</code> on the second pass!</li>
                  <li>Returning early inside the frequency-counting pass fails if a later duplicate cancels uniqueness.</li>
                  <li>Remember to return <code>'_'</code> when <code>s</code> is empty or every character repeats.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.HashMap;
import java.util.Map;

public class Main {
    public static char firstUniqueChar(String s) {
        // TODO: count with merge, scan s in order
        return '_';
    }

    public static void main(String[] args) {
        System.out.println(firstUniqueChar("swiss"));
    }
}`,
            hints: [
              "Approach (2 passes): Pass 1 populates `Map<Character, Integer> counts` using `counts.merge(c, 1, Integer::sum)` over `s.toCharArray()`.",
              "Pass 2 scans `s.toCharArray()` again in original order and returns the first character where `counts.get(c) == 1`; if none matches, return `'_'`."
            ],
            testHarness: `public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        check("swiss -> w", Main.firstUniqueChar("swiss") == 'w', 'w', Main.firstUniqueChar("swiss"));
        check("aabb -> _", Main.firstUniqueChar("aabb") == '_', '_', Main.firstUniqueChar("aabb"));
    }
}`
          }
        ]
      },
      {
        id: "u10-l2",
        code: "10.2",
        title: "Binary Trees & Binary Search Trees (BST)",
        summary: "Represent hierarchical trees with `TreeNode`, traverse pre/in/post-order recursively, and search/insert in a Binary Search Tree.",
        objectives: [
          "Trace Pre-Order, In-Order, and Post-Order traversals",
          "Maintain the BST ordering invariant (`left < node < right`)",
          "Compute tree height and BST lookup recursively"
        ],
        conceptHtml: `
          <h3>1. Tree Terminology &amp; Recursive Structure</h3>
          <p><strong>The Problem / Why It Exists:</strong> Flat lists model sequences cleanly, but org charts, file folders, HTML DOM trees, and database indexes are hierarchical—every parent branches to smaller subtrees.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> Each <code>TreeNode</code> holds a <code>val</code> plus <code>left</code> and <code>right</code> pointers. The key insight is <strong>self-similarity</strong>: <code>root.left</code> is itself a complete binary tree! That lets you solve global tree questions (height, total sum, searching) with 3-line recursive methods anchored at base case <code>if (root == null)</code>:</p>
<pre><code>       10         &lt;- root (height 3)
      /  \
     5    15      &lt;- left subtree (root 5, height 2) &amp; right subtree (root 15, height 1)
      \
       7          &lt;- leaf (left == null &amp;&amp; right == null)</code></pre>
<pre><code class="language-java">int height(TreeNode root) {
    if (root == null) return 0;                             // WHY: empty subtree has height 0
    return 1 + Math.max(height(root.left), height(root.right)); // WHY: parent adds 1 above taller child
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Forgetting <code>if (root == null) return ...;</code> and immediately dereferencing <code>root.left</code> (crashes with <code>NullPointerException</code> on every leaf's children). <em>Right:</em> Always check <code>root == null</code> as your first line in tree recursion.</p>

          <h3>2. Depth-First Traversals (Pre-Order, In-Order, Post-Order)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Visiting every node in a tree can happen in three natural orders depending on <em>when</em> you process the current node relative to its children.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> All three traversals recurse left and right; only the line where you process <code>n.val</code> moves:</p>
<pre><code>Pre-Order  (node -&gt; left -&gt; right): parent BEFORE children (cloning/serializing tree shape)
In-Order   (left -&gt; node -&gt; right): sorted ascending order on any Binary Search Tree!
Post-Order (left -&gt; right -&gt; node): children BEFORE parent (subtree sums, deleting nodes safely)</code></pre>
<pre><code class="language-java">void inOrder(TreeNode n, List&lt;Integer&gt; out) {
    if (n == null) return;          // WHY: stop at missing child
    inOrder(n.left, out);           // WHY: visit all smaller values first
    out.add(n.val);                 // WHY: record current node between left and right
    inOrder(n.right, out);          // WHY: visit all larger values last
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Assuming Pre-Order prints a BST sorted. <em>Right:</em> Only <strong>In-Order</strong> guarantees ascending sorted output on a Binary Search Tree.</p>

          <h3>3. The Binary Search Tree (BST) Invariant</h3>
          <p><strong>The Problem / Why It Exists:</strong> Searching an ordinary binary tree requires inspecting every node (<code>O(n)</code>). By enforcing an ordering rule at every node, we can eliminate half the remaining tree on every single comparison.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A BST enforces a global rule: <strong>every</strong> value anywhere inside <code>N.left</code> must be <code>&lt; N.val</code>, and <strong>every</strong> value anywhere inside <code>N.right</code> must be <code>&gt; N.val</code>. That turns search into binary search on links (<code>O(log n)</code> when balanced):</p>
<pre><code>Search 7: root=10 -&gt; (7 &lt; 10 go left) -&gt; 5 -&gt; (7 &gt; 5 go right) -&gt; 7! FOUND</code></pre>
<pre><code class="language-java">TreeNode insertBST(TreeNode root, int val) {
    if (root == null) return new TreeNode(val); // WHY: empty spot found; return new node to parent
    if (val &lt; root.val) root.left = insertBST(root.left, val);   // WHY: reattach updated left subtree
    else if (val &gt; root.val) root.right = insertBST(root.right, val);
    return root;                                // WHY: preserve current root reference for caller
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Checking only <code>root.left.val &lt; root.val &lt; root.right.val</code> when validating a BST (misses grandchildren like <code>10 -&gt; left 5 -&gt; right 20</code>!) or calling <code>insertBST(root.left, val)</code> without assigning <code>root.left = ...</code>. <em>Right:</em> Pass ancestor <code>(min, max)</code> bounds to validate a BST, and always assign the returned subtree pointer on insert.</p>
        `,
        stepper: {
          title: "In-Order Traversal on a 5-Node BST",
          code: `void inOrder(TreeNode n) {
    if (n == null) return;
    inOrder(n.left);
    System.out.print(n.val + " ");
    inOrder(n.right);
}
// Tree: 5 -> (left: 2 -> (right: 3), right: 8)`,
          steps: [
            { line: 3, vars: { node: "5", step: "go left" }, output: "", note: "Start at root `5`: recurse left first to `2`." },
            { line: 3, vars: { node: "2", step: "left is null" }, output: "", note: "At `2`: `2.left` is `null` (returns immediately)." },
            { line: 4, vars: { node: "2", step: "visit" }, output: "2 ", note: "Visit `2` -> prints `2`. Now recurse right to `3`." },
            { line: 4, vars: { node: "3", step: "visit" }, output: "2 3 ", note: "At `3`: left `null`, visit `3` -> prints `3`, right `null`. Returns to `5`." },
            { line: 4, vars: { node: "5", step: "visit" }, output: "2 3 5 ", note: "Back at `5`: left subtree finished -> prints `5`. Now recurse right to `8`." },
            { line: 4, vars: { node: "8", step: "visit" }, output: "2 3 5 8 ", note: "Visit `8` -> prints `8`. Sorted output complete!" }
          ]
        },
        examples: [
          {
            title: "Recursive BST Search & Tree Height",
            code: `class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int v) { val = v; }
}

public class Main {
    static boolean contains(TreeNode root, int target) {
        if (root == null) return false;
        if (root.val == target) return true;
        return target < root.val ? contains(root.left, target) : contains(root.right, target);
    }

    static int height(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(height(root.left), height(root.right));
    }

    public static void main(String[] args) {
        TreeNode r = new TreeNode(10);
        r.left = new TreeNode(5);
        r.right = new TreeNode(15);
        r.left.right = new TreeNode(7);
        System.out.println("has 7=" + contains(r, 7) + " height=" + height(r));
    }
}`,
            predictPrompt: "What are `contains(r, 7)` and `height(r)`?",
            expectedOutput: "has 7=true height=3",
            explanation: "Step 1: Start at root `r=10` for `contains(r, 7)`: `7 < 10`, so recurse into `r.left` (`5`). Step 2: At `5`, `7 > 5`, so recurse into `5.right` (`7`), matching `root.val == 7` -> returns `true`. Step 3: For `height(r)`, leaf `7` has `height=1`, so node `5` has `1 + max(0, 1) = 2`, node `15` has `1`, and root `10` has `1 + max(2, 1) = 3` -> prints `has 7=true height=3`."
          }
        ],
        questions: [
          {
            id: "u10-l2-q1",
            type: "mcq",
            prompt: "For a Binary Search Tree storing `{15, 6, 20, 3, 9}`, which traversal outputs `3, 6, 9, 15, 20`?",
            options: ["Pre-Order", "In-Order", "Post-Order", "Level-Order (BFS)"],
            answerIndex: 1,
            optionExplanations: [
              "Pre-Order visits `root` FIRST, so it outputs `15` before `3, 6, 9`—giving structure order, not sorted order.",
              "Correct! In-Order (`left, root, right`) visits BST values in ascending sorted order.",
              "Post-Order visits `root` LAST (`15` at the very end), which cannot be ascending sorted order.",
              "Level-Order visits `15`, then depth-1 (`6, 20`), then depth-2 (`3, 9`)—by distance from root, not value order."
            ],
            explanation: "In-Order traversal of any valid BST yields sorted order."
          },
          {
            id: "u10-l2-q2",
            type: "mcq",
            prompt: "What is the worst-case search time if you insert `[1, 2, 3, 4, ..., N]` into an unbalanced BST in sorted order?",
            options: ["`O(1)`", "`O(log n)`", "`O(n)`", "`O(n log n)`"],
            answerIndex: 2,
            optionExplanations: [
              "Only hash-table bucket lookups average `O(1)`; a tree still walks links from the root down.",
              "`O(log n)` holds ONLY when the tree stays balanced (like Java's `TreeMap` Red-Black tree)—an unbalanced BST becomes a skewed chain on sorted inserts.",
              "Correct! Inserting sorted keys into a naive BST creates a right-leaning chain of height `N`, giving `O(n)` search.",
              "Searching follows a single path from root to target and never exceeds the tree's height `O(n)`."
            ],
            explanation: "Unbalanced BSTs degrade to `O(n)` height on sorted insertions—which is why `TreeMap`/`TreeSet` use Red-Black self-balancing trees!"
          },
          {
            id: "u10-l2-q3",
            type: "mcq",
            prompt: "To check if a `TreeNode` tree is a valid BST, why is checking ONLY `left.val < node.val < right.val` at each node insufficient?",
            options: [
              "Because `TreeNode` values can be negative",
              "Because a node deep in `node.left.right` could exceed `node.val` even if it is > `node.left.val`! Every node must satisfy a `[min, max]` range from ancestors",
              "Because `left` and `right` can be equal",
              "Actually local checks ARE sufficient"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Negative integers follow the exact same `<` and `>` rules—that isn't what breaks local checks.",
              "Correct! For example, root `10` -> left `5` -> right `20` passes local checks (`20 > 5`) yet violates the BST rule (`20 > 10` on the left of `10`)!",
              "Even with strict `<` and `>` (no duplicates), local parent-child checks miss subtree violations against grandparent ancestors.",
              "Counterexample `root=10, left=5, left.right=20` satisfies every immediate parent check yet breaks BST search for `20`!"
            ],
            explanation: "All nodes in the entire left subtree must be `< root.val`, not just the immediate child."
          },
          {
            id: "u10-l2-q4",
            type: "blank",
            prompt: "Which traversal pattern (BFS vs DFS) uses a Queue (`ArrayDeque`) to visit a Binary Tree level by level?",
            placeholder: "BFS or DFS",
            acceptedAnswers: ["BFS", "Breadth-First Search", "Level-Order"],
            caseSensitive: false,
            explanation: "Breadth-First Search (BFS) uses a FIFO Queue to visit nodes level by level."
          }
        ],
        challenges: [
          {
            id: "u10-l2-ch1",
            shortTitle: "BST Insert & InOrder",
            title: "Lab 10.2A: BST `insert` & Sorted `inOrder` List",
            shortGoal: "Implement recursive BST insertion and collect keys in sorted order via In-Order traversal.",
            buildsOn: "Connects Unit 8",
            promptHtml: `
              <p>Using <code>class TreeNode { int val; TreeNode left, right; }</code>, complete in <code>Main</code> using the guided recursive steps:</p>
              <ul>
                <li><code>public static TreeNode insertBST(TreeNode root, int val)</code> (ignore duplicates; return root)</li>
                <li><code>public static void inOrder(TreeNode root, List&lt;Integer&gt; out)</code></li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>In <code>insertBST</code>, calling <code>insertBST(root.left, val)</code> without assigning <code>root.left = ...</code> leaves the new node unattached when <code>root.left</code> started <code>null</code>!</li>
                  <li>Forgetting to handle duplicate keys (<code>val == root.val</code>) could create duplicate nodes in the tree—only recurse on strict <code>&lt;</code> and <code>&gt;</code>.</li>
                  <li>In <code>inOrder</code>, missing <code>if (root == null) return;</code> throws <code>NullPointerException</code> on leaf children.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int v) { val = v; }
}

public class Main {
    public static TreeNode insertBST(TreeNode root, int val) {
        if (root == null) return new TreeNode(val);
        // STEP 1: if val < root.val reattach root.left; else if val > root.val reattach root.right

        return root;
    }

    public static void inOrder(TreeNode root, List<Integer> out) {
        if (root == null) return;
        // STEP 2: recurse left, add root.val to out, recurse right

    }

    public static void main(String[] args) {
        TreeNode root = null;
        for (int v : new int[]{10, 4, 15, 2, 7}) root = insertBST(root, v);
        List<Integer> res = new ArrayList<>();
        inOrder(root, res);
        System.out.println(res);
    }
}`,
            hints: [
              "In `insertBST`: `if (val < root.val) root.left = insertBST(root.left, val); else if (val > root.val) root.right = insertBST(root.right, val);`.",
              "In `inOrder`: `inOrder(root.left, out); out.add(root.val); inOrder(root.right, out);`."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        TreeNode root = null;
        for (int v : new int[]{10, 4, 15, 2, 7, 4}) root = Main.insertBST(root, v);
        List<Integer> out = new ArrayList<>();
        Main.inOrder(root, out);
        check("sorted unique inOrder", List.of(2, 4, 7, 10, 15).equals(out), "[2, 4, 7, 10, 15]", out);
    }
}`
          },
          {
            id: "u10-l2-ch2",
            shortTitle: "Level-Order BFS",
            title: "Lab 10.2B: Level-Order Tree Traversal (Queue BFS)",
            shortGoal: "Combine a Binary Tree with a FIFO `Queue` (`ArrayDeque`) to return values level by level.",
            buildsOn: "Connects Unit 9",
            promptHtml: `
              <p>Implement <code>public static List&lt;Integer&gt; levelOrder(TreeNode root)</code> using a <code>Queue&lt;TreeNode&gt;</code> (<code>ArrayDeque</code>). Handle <code>root == null</code> cleanly.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Passing <code>null</code> into <code>ArrayDeque.offer(null)</code> throws <code>NullPointerException</code>—ALWAYS check <code>if (root == null)</code> at the top AND guard <code>if (cur.left != null)</code> / <code>if (cur.right != null)</code>!</li>
                  <li>Using a LIFO stack (<code>push</code>) instead of FIFO queue (<code>offer</code>/<code>poll</code>) turns BFS into DFS and gives wrong level order.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int v) { val = v; }
}

public class Main {
    public static List<Integer> levelOrder(TreeNode root) {
        // TODO: BFS with Queue<TreeNode>
        return List.of();
    }

    public static void main(String[] args) {
        TreeNode r = new TreeNode(1);
        r.left = new TreeNode(2); r.right = new TreeNode(3);
        r.left.left = new TreeNode(4);
        System.out.println(levelOrder(r));
    }
}`,
            hints: [
              "Approach: initialize `List<Integer> res = new ArrayList<>();`. If `root == null` return `res`; create `Queue<TreeNode> q = new ArrayDeque<>(); q.offer(root);`.",
              "Loop `while (!q.isEmpty())`: poll `cur`, append `cur.val`, and enqueue `cur.left` and `cur.right` only when non-null (because `ArrayDeque` forbids `null`)."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        TreeNode r = new TreeNode(1);
        r.left = new TreeNode(2); r.right = new TreeNode(3);
        r.left.left = new TreeNode(4); r.right.right = new TreeNode(5);
        check("levelOrder BFS", List.of(1, 2, 3, 4, 5).equals(Main.levelOrder(r)), "[1, 2, 3, 4, 5]", Main.levelOrder(r));
        check("null root -> []", Main.levelOrder(null).isEmpty(), "[]", Main.levelOrder(null));
    }
}`
          }
        ]
      },
      {
        id: "u10-l3",
        code: "10.3",
        title: "`TreeMap`/`TreeSet` & Priority Queues (Heaps)",
        summary: "Use Java's self-balancing `TreeMap`/`TreeSet` for sorted range queries and `PriorityQueue` (Binary Heap) for Top-K and priority scheduling.",
        objectives: [
          "Contrast `HashMap` (`O(1)`) vs `TreeMap` (`O(log n)` sorted + range queries)",
          "Use `PriorityQueue` as a min-heap or custom max-heap (`Comparator.reverseOrder()`)",
          "Solve Top-K Largest Elements in `O(n log k)` using a min-heap"
        ],
        conceptHtml: `
          <h3>1. <code>TreeMap</code> &amp; <code>TreeSet</code> (Sorted Range Lookups)</h3>
          <p><strong>The Problem / Why It Exists:</strong> A <code>HashMap</code> answers exact equality ("is key <code>10:05</code> present?") in <code>O(1)</code>, but cannot answer "what was the latest price <em>at or before</em> <code>10:05</code>?" without scanning every key in <code>O(n)</code>.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> <code>TreeMap</code> and <code>TreeSet</code> store keys inside a self-balancing <strong>Red-Black Tree</strong> (height always <code>O(log n)</code>, even if you insert sorted keys!). That keeps keys continuously sorted so range methods work in <code>O(log n)</code>:</p>
<pre><code>Keys: [ 100,  200,  350,  500 ]
  floorKey(320)   -&gt; 200 (greatest key &lt;= 320)
  ceilingKey(320) -&gt; 350 (smallest key &gt;= 320)
  firstKey()      -&gt; 100,   lastKey() -&gt; 500</code></pre>
<pre><code class="language-java">TreeMap&lt;Integer, String&gt; rates = new TreeMap&lt;&gt;();
rates.put(0, "Bronze");
rates.put(1000, "Silver");
String tier = rates.floorEntry(650).getValue(); // WHY: O(log n) range lookup -&gt; "Bronze"</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Reaching for <code>TreeMap</code> when you don't need sorting or range queries (paying <code>O(log n)</code> instead of <code>HashMap</code>'s <code>O(1)</code>), or inserting custom objects that don't implement <code>Comparable</code> without passing a <code>Comparator</code> (throws <code>ClassCastException</code>). <em>Right:</em> Use <code>HashMap</code> unless you need sorted order or <code>floor</code>/<code>ceiling</code> queries.</p>

          <h3>2. <code>PriorityQueue&lt;T&gt;</code> (Binary Heap)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Suppose a hospital ER continuously admits patients and treats the highest-urgency case next. Re-sorting a list after every arrival costs <code>O(n log n)</code> per patient!</p>
          <p><strong>Intuition &amp; Mental Model:</strong> A <strong>Binary Heap</strong> (<code>PriorityQueue</code>) maintains just one cheap guarantee inside an array: every parent is smaller than its children (<em>min-heap</em> by default). So the global minimum sits right at index 0 (<code>peek()</code> in <strong>O(1)</strong>), and inserting (<code>offer</code>) or removing the winner (<code>poll</code>) only swaps along one height path of <code>O(log n)</code> nodes:</p>
<pre><code>Min-Heap array: [ 10, 30, 20 ]     Tree view:     10   &lt;- peek() O(1)
                                                 /  \
                                                30  20</code></pre>
<pre><code class="language-java">var minPq = new PriorityQueue&lt;Integer&gt;();                        // WHY: smallest out first
var maxPq = new PriorityQueue&lt;Integer&gt;(Comparator.reverseOrder()); // WHY: flip comparator for max-heap</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Iterating <code>for (int x : pq)</code> expecting sorted output! The backing array is only <em>partially</em> heap-ordered, NOT sorted. <em>Right:</em> Always drain with <code>while (!pq.isEmpty()) pq.poll()</code> to read elements in strict priority order.</p>

          <h3>3. The Top-K Pattern (<code>O(n log k)</code> Instead of Full Sort)</h3>
          <p><strong>The Problem / Why It Exists:</strong> Finding the top 5 largest scores out of 10,000,000 takes <code>O(n log n)</code> memory and time if you sort everything—and doesn't work on unbounded streams.</p>
          <p><strong>Intuition &amp; Mental Model:</strong> To guard the Top <code>k</code> <strong>Largest</strong> VIP spots, keep a <strong>min-heap of size <code>k</code></strong>. Whenever a newcomer enters and size exceeds <code>k</code>, kick out the <em>weakest</em> member in the VIP room (<code>pq.poll()</code>) in <code>O(log k)</code>! After scanning all <code>n</code> items, only the <code>k</code> largest champions remain.</p>
<pre><code class="language-java">PriorityQueue&lt;Integer&gt; topK = new PriorityQueue&lt;&gt;(); // WHY: min-heap puts smallest VIP at peek()
for (int n : nums) {
    topK.offer(n);
    if (topK.size() &gt; k) topK.poll();                // WHY: evict weakest whenever size &gt; k
}</code></pre>
          <p><strong>Common Beginner Mistake:</strong> <em>Wrong:</em> Using a <em>max</em>-heap of size <code>k</code> for Top-K Largest (calling <code>poll()</code> would evict the <em>largest</em> number you wanted to keep!). <em>Right:</em> Use a <strong>min-heap</strong> to filter Top-K Largest, and a <strong>max-heap</strong> to filter Top-K Smallest.</p>
        `,
        stepper: {
          title: "Top-2 Largest Using Size-2 Min-Heap (`[5, 1, 9, 3]`)",
          code: `PriorityQueue<Integer> pq = new PriorityQueue<>();
for (int n : new int[]{5, 1, 9, 3}) {
    pq.offer(n);
    if (pq.size() > 2) pq.poll();
}`,
          steps: [
            { line: 3, vars: { n: "5", "pq (min at peek)": "[5]" }, output: "", note: "Offer `5`: size 1 (`<= 2`), kept." },
            { line: 3, vars: { n: "1", "pq (min at peek)": "[1, 5]" }, output: "", note: "Offer `1`: min-heap bubbles `1` to root (`peek() == 1`). Size 2 (`<= 2`)." },
            { line: 4, vars: { n: "9", "pq (min at peek)": "[5, 9]", evicted: "1" }, output: "", note: "Offer `9` -> `[1, 5, 9]`; size 3 (`> 2`), so `poll()` evicts smallest (`1`)!" },
            { line: 4, vars: { n: "3", "pq (min at peek)": "[5, 9]", evicted: "3" }, output: "", note: "Offer `3` -> `[3, 9, 5]`; size 3 (`> 2`), so `poll()` evicts smallest (`3`). Top 2 `[5, 9]` remain!" }
          ]
        },
        examples: [
          {
            title: "Min-Heap vs Max-Heap `PriorityQueue`",
            code: `import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

public class Main {
    public static void main(String[] args) {
        var minHeap = new PriorityQueue<>(List.of(30, 10, 20));
        var maxHeap = new PriorityQueue<Integer>(Comparator.reverseOrder());
        maxHeap.addAll(List.of(30, 10, 20));

        System.out.println("Min poll: " + minHeap.poll() + ", next=" + minHeap.peek());
        System.out.println("Max poll: " + maxHeap.poll() + ", next=" + maxHeap.peek());
    }
}`,
            predictPrompt: "What order do `minHeap.poll()` vs `maxHeap.poll()` return?",
            expectedOutput: "Min poll: 10, next=20\nMax poll: 30, next=20",
            explanation: "Step 1: `minHeap` builds a default min-heap from `[30, 10, 20]`, placing `10` at root. Step 2: `maxHeap` uses `Comparator.reverseOrder()`, placing `30` at root. Step 3: `minHeap.poll()` removes `10`, promoting `20` to `peek()`. Step 4: `maxHeap.poll()` removes `30`, promoting `20` to `peek()`. Prints `Min poll: 10, next=20` then `Max poll: 30, next=20`."
          }
        ],
        questions: [
          {
            id: "u10-l3-q1",
            type: "mcq",
            prompt: "What happens if you iterate directly over a `PriorityQueue` with `for (int x : pq)`?",
            options: [
              "Always visits elements in sorted order",
              "Visits the backing heap array in arbitrary (non-sorted) order; only repeated `poll()` guarantees priority order!",
              "Throws `UnsupportedOperationException`",
              "Empties the queue"
            ],
            answerIndex: 1,
            optionExplanations: [
              "Classic heap trap: a binary heap only guarantees each parent `<=` its two children, NOT that sibling slots across the array are globally sorted!",
              "Correct! A `PriorityQueue`'s iterator does not guarantee sorted order—use `while (!pq.isEmpty()) pq.poll()` to drain in priority order.",
              "`PriorityQueue` implements `Collection` and supports `for-each` iteration cleanly at runtime.",
              "Iterating reads the internal array non-destructively—only `poll()` / `remove()` actually removes items."
            ],
            explanation: "Heap order is NOT fully sorted order; only `poll()` extracts elements in strict priority order."
          },
          {
            id: "u10-l3-q2",
            type: "mcq",
            prompt: "To find the `k = 5` LARGEST numbers from a stream of 10,000,000 numbers, which heap keeps memory at `O(k)` and runs in `O(n log k)`?",
            options: [
              "A max-heap holding all 10M numbers",
              "A min-heap capped at size `k = 5` (evicting `pq.poll()` whenever `size > 5`)",
              "`TreeSet` of all 10M numbers",
              "`ArrayDeque`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "A max-heap storing all 10M items burns `O(n)` RAM and takes `O(n log n)` heapify/poll time rather than keeping memory at `O(k)`.",
              "Correct! Evicting the smallest element when size exceeds `k` guarantees the top `k` largest stay in the heap.",
              "`TreeSet` stores all distinct values (`O(n)` memory) AND silently drops duplicate values!",
              "`ArrayDeque` does not order elements by priority and cannot evict the minimum in `O(log k)`."
            ],
            explanation: "Use a size-`k` min-heap for Top-K largest (and a size-`k` max-heap for Top-K smallest)."
          },
          {
            id: "u10-l3-q3",
            type: "mcq",
            prompt: "Which method on `TreeMap<Integer, String>` returns the greatest key `<= target` (or `null` if none)?",
            options: ["`getOrDefault`", "`floorKey(target)`", "`peekKey(target)`", "`binarySearch(target)`"],
            answerIndex: 1,
            optionExplanations: [
              "`getOrDefault` checks exact key equality only (`==` / `compareTo == 0`); if `target` isn't present, it cannot find the nearest key below it.",
              "Correct! `NavigableMap` / `TreeMap` provides `floorKey`, `ceilingKey`, `lowerKey`, and `higherKey` in `O(log n)`.",
              "`peekKey` does not exist on `TreeMap` (you're thinking of `Queue.peek()`).",
              "`binarySearch` is a helper on `Collections` / `Arrays` for sorted `List`s/arrays, not `TreeMap`."
            ],
            explanation: "`TreeMap` supports `O(log n)` floor/ceiling range lookups."
          },
          {
            id: "u10-l3-q4",
            type: "blank",
            prompt: "What is the time complexity of `pq.peek()` (reading the minimum without removing) on a Java `PriorityQueue`?",
            placeholder: "O(...)",
            acceptedAnswers: ["O(1)"],
            caseSensitive: false,
            explanation: "The heap root sits at array index `0`, so `peek()` is `O(1)`."
          }
        ],
        challenges: [
          {
            id: "u10-l3-ch1",
            shortTitle: "Top-K Largest",
            title: "Lab 10.3A: Top-K Largest Elements (`PriorityQueue`)",
            shortGoal: "Use a bounded min-heap of size `k` to return the `k` largest values sorted ascending.",
            promptHtml: `
              <p>Complete <code>public static List&lt;Integer&gt; topKLargest(int[] nums, int k)</code> in <code>Main</code> using the guided size-<code>k</code> min-heap template:</p>
              <ul>
                <li>Maintain a min-heap <code>PriorityQueue&lt;Integer&gt;</code> of size at most <code>k</code>.</li>
                <li>Drain the heap with <code>poll()</code> into a <code>List&lt;Integer&gt;</code> (which naturally yields the <code>k</code> largest in ascending order!).</li>
              </ul>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>When <code>k &lt;= 0</code>, returning early prevents unnecessary heap ops (or if you skip the guard, <code>pq.size() &gt; 0</code> immediately polls what was just offered, returning empty).</li>
                  <li>Iterating <code>new ArrayList&lt;&gt;(pq)</code> instead of draining with <code>while (!pq.isEmpty()) out.add(pq.poll())</code> leaves the output UNSORTED!</li>
                  <li>Using a max-heap instead of a min-heap would evict the largest elements instead of keeping them.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

public class Main {
    public static List<Integer> topKLargest(int[] nums, int k) {
        if (k <= 0) return List.of();
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int n : nums) {
            // STEP 1: offer n into pq, and if pq.size() > k poll() the smallest out

        }
        List<Integer> res = new ArrayList<>();
        // STEP 2: while !pq.isEmpty(), poll() into res for ascending order

        return res;
    }

    public static void main(String[] args) {
        System.out.println(topKLargest(new int[]{5, 1, 9, 3, 12, 7}, 3));
    }
}`,
            hints: [
              "Inside the first loop: `pq.offer(n); if (pq.size() > k) pq.poll();`.",
              "Then drain in sorted ascending order: `while (!pq.isEmpty()) res.add(pq.poll());`."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var r = Main.topKLargest(new int[]{5, 1, 9, 3, 12, 7}, 3);
        check("top 3 of [5,1,9,3,12,7]", List.of(7, 9, 12).equals(r), "[7, 9, 12]", r);
        check("k=0 -> []", Main.topKLargest(new int[]{1, 2}, 0).isEmpty(), "[]", Main.topKLargest(new int[]{1, 2}, 0));
    }
}`
          },
          {
            id: "u10-l3-ch2",
            shortTitle: "Priority Triage",
            title: "Lab 10.3B: Hospital Triage Heap (`record` + `Comparator`)",
            shortGoal: "Order `Patient` records by urgency (higher first), breaking ties by earlier arrival order.",
            buildsOn: "Connects Unit 6 & 7",
            promptHtml: `
              <p>Given <code>record Patient(String name, int urgency, int arrivalOrder) {}</code>, implement <code>Main.triageOrder(List&lt;Patient&gt; patients)</code> using a <code>PriorityQueue</code> ordered by <strong>highest <code>urgency</code> first</strong>, then <strong>lowest <code>arrivalOrder</code></strong> on ties, returning patient names in service order.</p>
              <div class="callout warn">
                <strong>Common Pitfalls &amp; Debug Checklist</strong>
                <ul>
                  <li>Calling <code>Comparator.comparingInt(Patient::urgency).thenComparingInt(Patient::arrivalOrder).reversed()</code> reverses BOTH keys (making higher <code>arrivalOrder</code> go first on ties!)—apply <code>.reversed()</code> ONLY before <code>.thenComparingInt(Patient::arrivalOrder)</code>!</li>
                  <li>Writing <code>b.urgency() - a.urgency()</code> overflows on extreme integers—prefer <code>Integer.compare</code> or <code>Comparator.comparingInt</code>.</li>
                  <li>Remember to drain with <code>while (!pq.isEmpty()) out.add(pq.poll().name());</code>, NOT <code>for (Patient p : pq)</code>.</li>
                </ul>
              </div>
            `,
            starterCode: `import java.util.*;

record Patient(String name, int urgency, int arrivalOrder) {}

public class Main {
    public static List<String> triageOrder(List<Patient> patients) {
        // TODO: PriorityQueue with custom Comparator, offer all, poll names
        return List.of();
    }

    public static void main(String[] args) {
        var list = List.of(new Patient("Bob", 2, 1), new Patient("Ada", 5, 2), new Patient("Cy", 5, 1));
        System.out.println(triageOrder(list));
    }
}`,
            hints: [
              "Comparator approach: chain `Comparator.comparingInt(Patient::urgency).reversed().thenComparingInt(Patient::arrivalOrder)` so urgency is descending while ties keep arrivalOrder ascending.",
              "Create `PriorityQueue<Patient> pq = new PriorityQueue<>(cmp); pq.addAll(patients);` and drain `while (!pq.isEmpty()) names.add(pq.poll().name());`."
            ],
            testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var list = List.of(new Patient("Bob", 2, 1), new Patient("Ada", 5, 2), new Patient("Cy", 5, 1));
        var res = Main.triageOrder(list);
        check("triage order [Cy, Ada, Bob]", List.of("Cy", "Ada", "Bob").equals(res), "[Cy, Ada, Bob]", res);
    }
}`
          }
        ]
      }
    ],
    capstone: {
      id: "u10-capstone",
      title: "Unit 10 Capstone: Hashing, Trees & Heaps",
      summary: "Synthesize `HashMap`, BST traversal, `TreeMap`, and `PriorityQueue` heaps across 3 whole-unit questions.",
      objectives: [
        "Select optimal associative/tree structures by operation profile",
        "Trace BST + Heap behavior together",
        "Build a Word Frequency Top-K Analyzer"
      ],
      questions: [
        {
          id: "u10-cap-q1",
          type: "mcq",
          prompt: "You need (1) `O(1)` lookup by ID, (2) frequent `floorKey(timestamp)` range queries, and (3) fast extraction of the minimum priority job. Which trio of Java structures matches (1), (2), (3)?",
          options: [
            "`ArrayList`, `HashMap`, `LinkedList`",
            "`HashMap`, `TreeMap`, `PriorityQueue`",
            "`TreeSet`, `HashSet`, `ArrayDeque`",
            "`PriorityQueue`, `HashMap`, `TreeMap`"
          ],
          answerIndex: 1,
          optionExplanations: [
            "`ArrayList` has no key-based hash index, so finding an ID requires scanning `O(n)` items; likewise `HashMap` cannot run `floorKey`.",
            "Correct! `HashMap` gives `O(1)` ID lookup; `TreeMap` gives `O(log n)` `floorKey`; `PriorityQueue` gives `O(1)` min peek / `O(log n)` poll.",
            "`HashSet` has neither values nor `floorKey` range lookups, and `ArrayDeque` extracts ends rather than arbitrary minimum priority.",
            "Wrong order: `PriorityQueue` cannot look up arbitrary IDs in `O(1)`, and `HashMap` does not support `floorKey` range queries."
          ],
          explanation: "Match data structures to their core strength: Hash (`O(1)` exact), Tree (ordered/range), Heap (min/max extraction)."
        },
        {
          id: "u10-cap-q2",
          type: "blank",
          prompt: "Which Java `record` methods generated automatically by the compiler guarantee a `record` works properly as a `HashMap` key?",
          placeholder: "method1 and method2",
          acceptedAnswers: ["equals and hashCode", "equals() and hashCode()", "hashCode and equals", "equals, hashCode"],
          caseSensitive: false,
          explanation: "Consistent `equals()` and `hashCode()` satisfy the `HashMap` / `HashSet` key contract."
        }
      ],
      challenge: {
        id: "u10-cap-ch",
        shortTitle: "Top-K Word Freq",
        title: "Unit 10 Capstone Lab: Top-K Most Frequent Words (`HashMap` + `PriorityQueue`)",
        shortGoal: "Count frequencies in a `HashMap` and rank top `k` entries with a `PriorityQueue`.",
        promptHtml: `
          <p>Implement <code>public static List&lt;String&gt; topKWords(List&lt;String&gt; words, int k)</code> in <code>Main</code>:</p>
          <ul>
            <li>Count word frequencies in a <code>HashMap&lt;String, Integer&gt;</code>.</li>
            <li>Use a <code>PriorityQueue&lt;Map.Entry&lt;String, Integer&gt;&gt;</code> ordered by <strong>highest frequency first</strong>, breaking frequency ties <strong>alphabetically</strong> by word.</li>
            <li>Return the top <code>k</code> words (or fewer if fewer unique words exist).</li>
          </ul>
          <div class="callout warn">
            <strong>Common Pitfalls &amp; Debug Checklist</strong>
            <ul>
              <li>Comparing boxed counts with <code>a.getValue() != b.getValue()</code> uses reference equality (breaking above <code>127</code>!)—use <code>!a.getValue().equals(b.getValue())</code>.</li>
              <li>Alphabetical tie-breaking puts <code>"code"</code> BEFORE <code>"java"</code> when counts tie (<code>a.getKey().compareTo(b.getKey())</code>), while frequency must be descending (<code>Integer.compare(b.getValue(), a.getValue())</code>).</li>
              <li>Guard <code>while (!pq.isEmpty() &amp;&amp; out.size() &lt; k)</code> so asking for <code>k = 5</code> when only 1 unique word exists doesn't throw <code>NullPointerException</code> on <code>poll().getKey()</code>!</li>
            </ul>
          </div>
        `,
        starterCode: `import java.util.*;

public class Main {
    public static List<String> topKWords(List<String> words, int k) {
        // TODO: HashMap frequency count + PriorityQueue ordering
        return List.of();
    }

    public static void main(String[] args) {
        var words = List.of("java", "code", "java", "heap", "code", "tree");
        System.out.println(topKWords(words, 2));
    }
}`,
        hints: [
          "Approach: build `Map<String, Integer> freq = new HashMap<>();` via `freq.merge(w, 1, Integer::sum);`, then insert `freq.entrySet()` into a `PriorityQueue`.",
          "Comparator: `(a, b) -> !a.getValue().equals(b.getValue()) ? Integer.compare(b.getValue(), a.getValue()) : a.getKey().compareTo(b.getKey())`, and poll `while (!pq.isEmpty() && res.size() < k)`."
        ],
        testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String name, boolean ok, Object exp, Object act) {
        System.out.println("__TEST__|" + name + "|" + (ok ? "PASS" : "FAIL") + "|" + exp + "|" + act);
    }
    public static void main(String[] args) {
        var words = List.of("java", "code", "java", "heap", "code", "tree");
        var top2 = Main.topKWords(words, 2);
        check("top 2 alphabetical tie-break [code, java]", List.of("code", "java").equals(top2), "[code, java]", top2);
        check("k larger than unique size", Main.topKWords(List.of("a"), 5).size() == 1, 1, Main.topKWords(List.of("a"), 5).size());
    }
}`
      }
    }
  }
);
