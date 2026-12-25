window.OA_PROBLEMS = [
  // =========================================================================
  // AFTER UNIT 2: LOGIC & SWITCH EXPRESSIONS
  // =========================================================================
  {
    id: "oa-u2-roman",
    unitNumber: 2,
    unitLabel: "Unit 2: Branching & Switch",
    title: "Roman to Integer",
    difficulty: "Easy",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    shortGoal: "Convert a Roman numeral string into an integer using a Java 21 `switch` expression and lookahead subtraction.",
    promptHtml: `
      <p>Given a Roman numeral <code>s</code> (<code>I, V, X, L, C, D, M</code>), convert it to an integer. When a smaller symbol precedes a larger symbol (e.g. <code>IV = 4</code>, <code>IX = 9</code>, <code>CM = 900</code>), subtract it instead of adding.</p>
    `,
    hints: [
      "Write a helper `int val(char c)` using a Java 21 `switch` expression (`case 'I' -> 1; ...`).",
      "At index `i`, if `i + 1 < s.length() && val(s.charAt(i)) < val(s.charAt(i + 1))`, subtract `val(s.charAt(i))`; else add it."
    ],
    starterCode: `class Solution {
    private int val(char c) {
        return switch (c) {
            case 'I' -> 1; case 'V' -> 5; case 'X' -> 10;
            case 'L' -> 50; case 'C' -> 100; case 'D' -> 500; case 'M' -> 1000;
            default -> 0;
        };
    }

    public int romanToInt(String s) {
        // TODO: iterate s and add or subtract val(s.charAt(i))
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().romanToInt("MCMXCIV")); // 1994
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("III -> 3", sol.romanToInt("III") == 3, 3, sol.romanToInt("III"));
        check("LVIII -> 58", sol.romanToInt("LVIII") == 58, 58, sol.romanToInt("LVIII"));
        check("MCMXCIV -> 1994", sol.romanToInt("MCMXCIV") == 1994, 1994, sol.romanToInt("MCMXCIV"));
    }
}`
  },

  // =========================================================================
  // AFTER UNIT 3: LOOPS & STRINGS
  // =========================================================================
  {
    id: "oa-u3-palindrome",
    unitNumber: 3,
    unitLabel: "Unit 3: Loops & Strings",
    title: "Valid Palindrome",
    difficulty: "Easy",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    shortGoal: "Check if a string is a palindrome considering only alphanumeric characters, ignoring case.",
    promptHtml: `
      <p>Given a string <code>s</code>, return <code>true</code> if it is a palindrome after converting uppercase letters to lowercase and skipping all non-alphanumeric characters (<code>Character.isLetterOrDigit</code>).</p>
    `,
    hints: [
      "Use two pointers `l = 0, r = s.length() - 1`.",
      "Advance `l` while `!Character.isLetterOrDigit(s.charAt(l))` (and `l < r`), similarly move `r`, then compare lowercased chars."
    ],
    starterCode: `class Solution {
    public boolean isPalindrome(String s) {
        // TODO: O(1)-space two-pointer check
        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().isPalindrome("A man, a plan, a canal: Panama"));
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("Panama -> true", sol.isPalindrome("A man, a plan, a canal: Panama"), true, sol.isPalindrome("A man, a plan, a canal: Panama"));
        check("race a car -> false", !sol.isPalindrome("race a car"), false, sol.isPalindrome("race a car"));
        check("spaces only -> true", sol.isPalindrome("   "), true, sol.isPalindrome("   "));
    }
}`
  },
  {
    id: "oa-u3-lcp",
    unitNumber: 3,
    unitLabel: "Unit 3: Loops & Strings",
    title: "Longest Common Prefix",
    difficulty: "Easy",
    timeComplexity: "O(S)",
    spaceComplexity: "O(1)",
    shortGoal: "Find the longest common prefix string amongst an array of strings.",
    promptHtml: `
      <p>Write <code>String longestCommonPrefix(String[] strs)</code>. If there is no common prefix, return <code>""</code>.</p>
    `,
    hints: [
      "Start with `String prefix = strs[0];`.",
      "For each remaining string `s`, while `!s.startsWith(prefix)`, shrink `prefix = prefix.substring(0, prefix.length() - 1);`."
    ],
    starterCode: `class Solution {
    public String longestCommonPrefix(String[] strs) {
        // TODO
        return "";
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().longestCommonPrefix(new String[]{"flower", "flow", "flight"}));
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("fl", "fl".equals(sol.longestCommonPrefix(new String[]{"flower", "flow", "flight"})), "fl", sol.longestCommonPrefix(new String[]{"flower", "flow", "flight"}));
        check("none -> ''", "".equals(sol.longestCommonPrefix(new String[]{"dog", "racecar", "car"})), "", sol.longestCommonPrefix(new String[]{"dog", "racecar", "car"}));
    }
}`
  },
  {
    id: "oa-u3-compress",
    unitNumber: 3,
    unitLabel: "Unit 3: Loops & Strings",
    title: "String Compression (In-Place)",
    difficulty: "Medium",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    shortGoal: "Compress consecutive repeating characters in-place inside `char[] chars` and return the new length.",
    promptHtml: `
      <p>Given <code>char[] chars</code>, compress consecutive runs: a run of length 1 keeps just the char (<code>'a'</code>), while length &gt; 1 writes the char followed by the digits of the count (<code>'a','1','2'</code>). Return the new compressed length.</p>
    `,
    hints: [
      "Track `read` and `write` pointers: inner loop counts `groupLen` of matching chars.",
      "If `groupLen > 1`, iterate over `String.valueOf(groupLen).toCharArray()` writing each digit to `chars[write++]`."
    ],
    starterCode: `class Solution {
    public int compress(char[] chars) {
        // TODO: O(1)-space read/write compression
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        char[] c = {'a','a','b','b','c','c','c'};
        System.out.println(new Solution().compress(c)); // 6 -> a2b2c3
    }
}`,
    testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        char[] c1 = {'a','a','b','b','c','c','c'};
        int k1 = sol.compress(c1);
        check("a2b2c3 len=6", k1 == 6 && "a2b2c3".equals(new String(c1, 0, k1)), "6/a2b2c3", k1 + "/" + new String(c1, 0, Math.max(0, k1)));
        char[] c2 = {'a'};
        check("single 'a' -> 1", sol.compress(c2) == 1, 1, sol.compress(c2));
    }
}`
  },

  // =========================================================================
  // AFTER UNIT 5: ARRAYS & BINARY SEARCH
  // =========================================================================
  {
    id: "oa-u5-stock",
    unitNumber: 5,
    unitLabel: "Unit 5: Arrays & Binary Search",
    title: "Best Time to Buy & Sell Stock",
    difficulty: "Easy",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    shortGoal: "Find maximum single-transaction profit (`buy` before `sell`) in one pass.",
    promptHtml: `
      <p>Given daily stock prices <code>int[] prices</code>, return the maximum profit from buying on one day and selling on a later day (or <code>0</code> if no profit is possible).</p>
    `,
    hints: [
      "Track `minPriceSoFar` and update `bestProfit = Math.max(bestProfit, price - minPriceSoFar)`."
    ],
    starterCode: `class Solution {
    public int maxProfit(int[] prices) {
        // TODO
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().maxProfit(new int[]{7, 1, 5, 3, 6, 4})); // 5
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("[7,1,5,3,6,4] -> 5", sol.maxProfit(new int[]{7, 1, 5, 3, 6, 4}) == 5, 5, sol.maxProfit(new int[]{7, 1, 5, 3, 6, 4}));
        check("[7,6,4,3,1] -> 0", sol.maxProfit(new int[]{7, 6, 4, 3, 1}) == 0, 0, sol.maxProfit(new int[]{7, 6, 4, 3, 1}));
    }
}`
  },
  {
    id: "oa-u5-twosum2",
    unitNumber: 5,
    unitLabel: "Unit 5: Arrays & Binary Search",
    title: "Two Sum II (Sorted Input Array)",
    difficulty: "Medium",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    shortGoal: "Use converging two pointers on a sorted array to return 1-based indices summing to `target`.",
    promptHtml: `
      <p>Given a <strong>1-indexed</strong> sorted array <code>numbers</code> and <code>target</code>, return the 1-based indices <code>[i + 1, j + 1]</code> of the two elements summing to <code>target</code> using <code>O(1)</code> extra space.</p>
    `,
    hints: [
      "Start `l = 0, r = numbers.length - 1`. If `sum < target` advance `l++`; if `sum > target` decrement `r--`."
    ],
    starterCode: `import java.util.Arrays;

class Solution {
    public int[] twoSum(int[] numbers, int target) {
        // TODO: two pointers in O(1) space
        return new int[]{};
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Arrays.toString(new Solution().twoSum(new int[]{2, 7, 11, 15}, 9)));
    }
}`,
    testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("[2,7,11,15] t=9 -> [1,2]", Arrays.equals(sol.twoSum(new int[]{2, 7, 11, 15}, 9), new int[]{1, 2}), "[1, 2]", Arrays.toString(sol.twoSum(new int[]{2, 7, 11, 15}, 9)));
        check("[2,3,4] t=6 -> [1,3]", Arrays.equals(sol.twoSum(new int[]{2, 3, 4}, 6), new int[]{1, 3}), "[1, 3]", Arrays.toString(sol.twoSum(new int[]{2, 3, 4}, 6)));
    }
}`
  },
  {
    id: "oa-u5-rotated",
    unitNumber: 5,
    unitLabel: "Unit 5: Arrays & Binary Search",
    title: "Search in Rotated Sorted Array",
    difficulty: "Medium",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    shortGoal: "Locate `target` in a rotated sorted array with distinct integers in `O(log n)`.",
    promptHtml: `
      <p>Given a rotated sorted array <code>nums</code> of distinct integers (e.g. <code>[4,5,6,7,0,1,2]</code>), return the index of <code>target</code> in <code>O(log n)</code> time, or <code>-1</code> if absent.</p>
    `,
    hints: [
      "At `mid`, at least one half (`[lo..mid]` or `[mid..hi]`) MUST be strictly sorted (`nums[lo] <= nums[mid]`!).",
      "Check whether `target` lies inside the sorted half; if yes, narrow into it, otherwise discard it."
    ],
    starterCode: `class Solution {
    public int search(int[] nums, int target) {
        // TODO: modified binary search identifying which half is sorted
        return -1;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().search(new int[]{4,5,6,7,0,1,2}, 0)); // 4
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("find 0 -> 4", sol.search(new int[]{4,5,6,7,0,1,2}, 0) == 4, 4, sol.search(new int[]{4,5,6,7,0,1,2}, 0));
        check("missing 3 -> -1", sol.search(new int[]{4,5,6,7,0,1,2}, 3) == -1, -1, sol.search(new int[]{4,5,6,7,0,1,2}, 3));
        check("single [1] target 1 -> 0", sol.search(new int[]{1}, 1) == 0, 0, sol.search(new int[]{1}, 1));
    }
}`
  },

  // =========================================================================
  // AFTER UNIT 8: RECURSION
  // =========================================================================
  {
    id: "oa-u8-stairs",
    unitNumber: 8,
    unitLabel: "Unit 8: Recursion",
    title: "Climbing Stairs",
    difficulty: "Easy",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n) / O(1)",
    shortGoal: "Count distinct ways to reach step `n` taking 1 or 2 steps at a time.",
    promptHtml: `
      <p>You are climbing a staircase of <code>n</code> steps (1 &le; n &le; 45). Each move takes <code>1</code> or <code>2</code> steps. Return how many distinct ways reach the top.</p>
    `,
    hints: [
      "Use memoization `int[] memo = new int[n + 1]` (or two rolling variables) so `n = 45` doesn't time out!"
    ],
    starterCode: `class Solution {
    public int climbStairs(int n) {
        // TODO: memoized recursion or iterative recurrence
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().climbStairs(5)); // 8
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("n=2 -> 2", sol.climbStairs(2) == 2, 2, sol.climbStairs(2));
        check("n=5 -> 8", sol.climbStairs(5) == 8, 8, sol.climbStairs(5));
        check("n=45 -> 1836311903", sol.climbStairs(45) == 1836311903, 1836311903, sol.climbStairs(45));
    }
}`
  },
  {
    id: "oa-u8-pow",
    unitNumber: 8,
    unitLabel: "Unit 8: Recursion",
    title: "Pow(x, n)",
    difficulty: "Medium",
    timeComplexity: "O(log |n|)",
    spaceComplexity: "O(log |n|)",
    shortGoal: "Compute `x^n` using fast binary exponentiation, handling negative `n` and `Integer.MIN_VALUE` safely.",
    promptHtml: `
      <p>Implement <code>double myPow(double x, int n)</code> in <code>O(log |n|)</code> time. Watch out for negative exponents (<code>n = -2</code> &rarr; <code>1 / (x^2)</code>) and <code>n = Integer.MIN_VALUE</code> (negating an <code>int</code> overflows—widen to <code>long</code> first!).</p>
    `,
    hints: [
      "Convert `long exp = n; if (exp < 0) { x = 1.0 / x; exp = -exp; }`.",
      "Recurse: `double half = fastPow(x, exp / 2); return exp % 2 == 0 ? half * half : half * half * x;`."
    ],
    starterCode: `class Solution {
    public double myPow(double x, int n) {
        // TODO: handle long exp < 0, fast recursive squaring
        return 1.0;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().myPow(2.0, -2)); // 0.25
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("2^10 == 1024", Math.abs(sol.myPow(2.0, 10) - 1024.0) < 1e-9, 1024.0, sol.myPow(2.0, 10));
        check("2^-2 == 0.25", Math.abs(sol.myPow(2.0, -2) - 0.25) < 1e-9, 0.25, sol.myPow(2.0, -2));
        check("1^MIN_VALUE == 1", Math.abs(sol.myPow(1.0, Integer.MIN_VALUE) - 1.0) < 1e-9, 1.0, sol.myPow(1.0, Integer.MIN_VALUE));
    }
}`
  },
  {
    id: "oa-u8-parens",
    unitNumber: 8,
    unitLabel: "Unit 8: Recursion",
    title: "Generate Parentheses",
    difficulty: "Medium",
    timeComplexity: "O(4^n / sqrt(n))",
    spaceComplexity: "O(n)",
    shortGoal: "Generate all combinations of `n` pairs of well-formed parentheses recursively.",
    promptHtml: `
      <p>Given <code>n</code> pairs of parentheses, return all valid balanced combinations (e.g. for <code>n = 2</code>: <code>["(())", "()()"]</code>).</p>
    `,
    hints: [
      "Track counts `open` and `close`: add `'('` whenever `open < n`; add `')'` whenever `close < open`."
    ],
    starterCode: `import java.util.*;

class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> res = new ArrayList<>();
        // TODO: recursive helper tracking open, close, StringBuilder
        return res;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().generateParenthesis(3));
    }
}`,
    testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        var r3 = sol.generateParenthesis(3);
        check("n=3 produces 5 unique valid combos", r3.size() == 5 && new HashSet<>(r3).size() == 5 && r3.contains("((()))") && r3.contains("()()()"), 5, r3);
        check("n=1 -> [()]", List.of("()").equals(sol.generateParenthesis(1)), "[()]", sol.generateParenthesis(1));
    }
}`
  },

  // =========================================================================
  // AFTER UNIT 9: STACKS, QUEUES & LINKED LISTS
  // =========================================================================
  {
    id: "oa-u9-parens",
    unitNumber: 9,
    unitLabel: "Unit 9: Linear Data Structures",
    title: "Valid Parentheses",
    difficulty: "Easy",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    shortGoal: "Check if `()[]{}` brackets close in valid LIFO order using `ArrayDeque`.",
    promptHtml: `
      <p>Given a string <code>s</code> containing only <code>'(', ')', '{', '}', '[', ']'</code>, return <code>true</code> iff brackets are validly closed in order.</p>
    `,
    hints: [
      "Push the expected closing bracket (`')'`, `']'`, `'}'`) when seeing an opener—then matching is a single `stack.isEmpty() || stack.pop() != c` check!"
    ],
    starterCode: `import java.util.*;

class Solution {
    public boolean isValid(String s) {
        // TODO
        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().isValid("()[]{}"));
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("()[]{} -> true", sol.isValid("()[]{}"), true, sol.isValid("()[]{}"));
        check("([)] -> false", !sol.isValid("([)]"), false, sol.isValid("([)]"));
        check("] -> false", !sol.isValid("]"), false, sol.isValid("]"));
    }
}`
  },
  {
    id: "oa-u9-rpn",
    unitNumber: 9,
    unitLabel: "Unit 9: Linear Data Structures",
    title: "Evaluate Reverse Polish Notation",
    difficulty: "Medium",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    shortGoal: "Evaluate an array of RPN tokens (`+`, `-`, `*`, `/`) with a stack.",
    promptHtml: `
      <p>Evaluate an arithmetic expression in Reverse Polish Notation given as <code>String[] tokens</code> (division truncates toward zero).</p>
    `,
    hints: [
      "Pop right operand `b` first, then left operand `a`, then push `a - b` or `a / b`."
    ],
    starterCode: `import java.util.*;

class Solution {
    public int evalRPN(String[] tokens) {
        // TODO: ArrayDeque<Integer> + switch
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().evalRPN(new String[]{"2","1","+","3","*"})); // 9
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("2 1 + 3 * -> 9", sol.evalRPN(new String[]{"2","1","+","3","*"}) == 9, 9, sol.evalRPN(new String[]{"2","1","+","3","*"}));
        check("4 13 5 / + -> 6", sol.evalRPN(new String[]{"4","13","5","/","+"}) == 6, 6, sol.evalRPN(new String[]{"4","13","5","/","+"}));
    }
}`
  },
  {
    id: "oa-u9-merge2",
    unitNumber: 9,
    unitLabel: "Unit 9: Linear Data Structures",
    title: "Merge Two Sorted Lists",
    difficulty: "Easy",
    timeComplexity: "O(n + m)",
    spaceComplexity: "O(1)",
    shortGoal: "Splice two sorted `ListNode` linked lists into one sorted list using a dummy head.",
    promptHtml: `
      <p>Merge two sorted singly linked lists <code>l1</code> and <code>l2</code> by splicing nodes together and returning the merged head.</p>
    `,
    hints: [
      "Create `ListNode dummy = new ListNode(0), tail = dummy;`—then attach the smaller of `l1` / `l2` to `tail.next` and finally attach whichever list remains!"
    ],
    starterCode: `class ListNode {
    int val; ListNode next;
    ListNode(int val) { this.val = val; }
}

class Solution {
    public ListNode mergeTwoLists(ListNode l1, ListNode l2) {
        // TODO: dummy sentinel + tail pointer
        return null;
    }
}

public class Main {
    public static void main(String[] args) {
        ListNode a = new ListNode(1); a.next = new ListNode(4);
        ListNode b = new ListNode(2); b.next = new ListNode(3);
        ListNode m = new Solution().mergeTwoLists(a, b);
        for (ListNode c = m; c != null; c = c.next) System.out.print(c.val + " ");
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    static String dump(ListNode h) {
        StringBuilder sb = new StringBuilder();
        for (ListNode c = h; c != null; c = c.next) sb.append(c.val).append(" ");
        return sb.toString().strip();
    }
    public static void main(String[] args) {
        ListNode a = new ListNode(1); a.next = new ListNode(4);
        ListNode b = new ListNode(2); b.next = new ListNode(3);
        ListNode m = new Solution().mergeTwoLists(a, b);
        check("1->4 + 2->3 == 1 2 3 4", "1 2 3 4".equals(dump(m)), "1 2 3 4", dump(m));
    }
}`
  },
  {
    id: "oa-u9-temps",
    unitNumber: 9,
    unitLabel: "Unit 9: Linear Data Structures",
    title: "Daily Temperatures (Monotonic Stack)",
    difficulty: "Medium",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    shortGoal: "For each day, compute days until a warmer temperature using a monotonic decreasing stack.",
    promptHtml: `
      <p>Given daily <code>int[] temperatures</code>, return <code>int[] ans</code> where <code>ans[i]</code> is the number of days you must wait after day <code>i</code> for a warmer temperature (or <code>0</code> if none).</p>
    `,
    hints: [
      "Push indices onto `ArrayDeque<Integer> st`. While `!st.isEmpty() && temperatures[i] > temperatures[st.peek()]`, `int idx = st.pop(); ans[idx] = i - idx;`."
    ],
    starterCode: `import java.util.*;

class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        // TODO: monotonic decreasing index stack
        return new int[temperatures.length];
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Arrays.toString(new Solution().dailyTemperatures(new int[]{73,74,75,71,69,72,76,73})));
    }
}`,
    testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        int[] r = sol.dailyTemperatures(new int[]{73,74,75,71,69,72,76,73});
        int[] exp = {1,1,4,2,1,1,0,0};
        check("[73..73] -> [1,1,4,2,1,1,0,0]", Arrays.equals(r, exp), Arrays.toString(exp), Arrays.toString(r));
    }
}`
  },

  // =========================================================================
  // AFTER UNIT 10: HASHMAP, TREES & HEAPS
  // =========================================================================
  {
    id: "oa-u10-twosum",
    unitNumber: 10,
    unitLabel: "Unit 10: HashMaps, Trees & Heaps",
    title: "Two Sum",
    difficulty: "Easy",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    shortGoal: "Return indices of two numbers summing to `target` in a single `HashMap` pass.",
    promptHtml: `
      <p>Given an unsorted array <code>int[] nums</code> and <code>target</code>, return indices <code>[i, j]</code> (<code>i != j</code>) such that <code>nums[i] + nums[j] == target</code>.</p>
    `,
    hints: [
      "Store `val -> index` in `HashMap<Integer, Integer>`; check `map.containsKey(target - nums[i])` before putting `nums[i]`."
    ],
    starterCode: `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // TODO
        return new int[]{};
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Arrays.toString(new Solution().twoSum(new int[]{2,7,11,15}, 9)));
    }
}`,
    testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        int[] r = sol.twoSum(new int[]{3, 2, 4}, 6);
        Arrays.sort(r);
        check("[3,2,4] t=6 -> [1,2]", Arrays.equals(r, new int[]{1, 2}), "[1, 2]", Arrays.toString(r));
    }
}`
  },
  {
    id: "oa-u10-anagrams",
    unitNumber: 10,
    unitLabel: "Unit 10: HashMaps, Trees & Heaps",
    title: "Group Anagrams",
    difficulty: "Medium",
    timeComplexity: "O(n * k log k)",
    spaceComplexity: "O(n * k)",
    shortGoal: "Group anagram strings together using canonical keys in a `HashMap`.",
    promptHtml: `
      <p>Given <code>String[] strs</code>, group anagrams together into a <code>List&lt;List&lt;String&gt;&gt;</code>.</p>
    `,
    hints: [
      "Sort each string's `char[]` to build a canonical key, then `map.computeIfAbsent(key, k -> new ArrayList<>()).add(s)`."
    ],
    starterCode: `import java.util.*;

class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        // TODO
        return List.of();
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().groupAnagrams(new String[]{"eat","tea","tan","ate","nat","bat"}));
    }
}`,
    testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var groups = new Solution().groupAnagrams(new String[]{"eat","tea","tan","ate","nat","bat"});
        check("3 anagram groups", groups.size() == 3, 3, groups.size());
    }
}`
  },
  {
    id: "oa-u10-topk",
    unitNumber: 10,
    unitLabel: "Unit 10: HashMaps, Trees & Heaps",
    title: "Top K Frequent Elements",
    difficulty: "Medium",
    timeComplexity: "O(n log k)",
    spaceComplexity: "O(n)",
    shortGoal: "Find the `k` most frequent integers using a `HashMap` + size-`k` min-heap `PriorityQueue`.",
    promptHtml: `
      <p>Given <code>int[] nums</code> and <code>int k</code>, return the <code>k</code> most frequent elements in any order.</p>
    `,
    hints: [
      "Count frequencies in `HashMap<Integer, Integer>`, then maintain a min-heap `PriorityQueue<Integer>` ordered by `freq.get(a) - freq.get(b)` (use `Integer.compare`!) of size `<= k`."
    ],
    starterCode: `import java.util.*;

class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        // TODO
        return new int[0];
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Arrays.toString(new Solution().topKFrequent(new int[]{1,1,1,2,2,3}, 2)));
    }
}`,
    testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        int[] r = new Solution().topKFrequent(new int[]{1,1,1,2,2,3}, 2);
        Arrays.sort(r);
        check("top 2 -> [1, 2]", Arrays.equals(r, new int[]{1, 2}), "[1, 2]", Arrays.toString(r));
    }
}`
  },
  {
    id: "oa-u10-levelorder",
    unitNumber: 10,
    unitLabel: "Unit 10: HashMaps, Trees & Heaps",
    title: "Binary Tree Level Order Traversal",
    difficulty: "Medium",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    shortGoal: "Return node values grouped level-by-level (`List<List<Integer>>`) using BFS.",
    promptHtml: `
      <p>Given the root of a binary tree, return the level-order traversal of its node values as <code>List&lt;List&lt;Integer&gt;&gt;</code>.</p>
    `,
    hints: [
      "At the start of each `while (!q.isEmpty())` iteration, snapshot `int size = q.size();` and poll exactly `size` nodes for the current level."
    ],
    starterCode: `import java.util.*;

class TreeNode {
    int val; TreeNode left, right;
    TreeNode(int v) { val = v; }
}

class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        // TODO: level-sized BFS loop
        return List.of();
    }
}

public class Main {
    public static void main(String[] args) {
        TreeNode r = new TreeNode(3); r.left = new TreeNode(9); r.right = new TreeNode(20);
        r.right.left = new TreeNode(15); r.right.right = new TreeNode(7);
        System.out.println(new Solution().levelOrder(r));
    }
}`,
    testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        TreeNode r = new TreeNode(3); r.left = new TreeNode(9); r.right = new TreeNode(20);
        r.right.left = new TreeNode(15); r.right.right = new TreeNode(7);
        var exp = List.of(List.of(3), List.of(9, 20), List.of(15, 7));
        check("3 levels", exp.equals(new Solution().levelOrder(r)), exp, new Solution().levelOrder(r));
    }
}`
  },
  {
    id: "oa-u10-kthlargest",
    unitNumber: 10,
    unitLabel: "Unit 10: HashMaps, Trees & Heaps",
    title: "Kth Largest Element in an Array",
    difficulty: "Medium",
    timeComplexity: "O(n log k)",
    spaceComplexity: "O(k)",
    shortGoal: "Find the `k`th largest element without sorting the full array using a size-`k` min-heap.",
    promptHtml: `
      <p>Given <code>int[] nums</code> and <code>int k</code>, return the <code>k</code>th largest element in sorted order (not distinct).</p>
    `,
    hints: [
      "Keep a min-heap `PriorityQueue<Integer>` of size `k`; after scanning all elements, `pq.peek()` is the `k`th largest!"
    ],
    starterCode: `import java.util.*;

class Solution {
    public int findKthLargest(int[] nums, int k) {
        // TODO: size-k min-heap
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().findKthLargest(new int[]{3,2,1,5,6,4}, 2)); // 5
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("[3,2,1,5,6,4] k=2 -> 5", sol.findKthLargest(new int[]{3,2,1,5,6,4}, 2) == 5, 5, sol.findKthLargest(new int[]{3,2,1,5,6,4}, 2));
        check("[3,2,3,1,2,4,5,5,6] k=4 -> 4", sol.findKthLargest(new int[]{3,2,3,1,2,4,5,5,6}, 4) == 4, 4, sol.findKthLargest(new int[]{3,2,3,1,2,4,5,5,6}, 4));
    }
}`
  },

  // =========================================================================
  // AFTER UNIT 11: STREAMS & OPTIONAL
  // =========================================================================
  {
    id: "oa-u11-logs",
    unitNumber: 11,
    unitLabel: "Unit 11: Streams & Optional",
    title: "Reorder Data in Log Files",
    difficulty: "Medium",
    timeComplexity: "O(M * N log N)",
    spaceComplexity: "O(M * N)",
    shortGoal: "Sort letter-logs lexicographically by content then ID while keeping digit-logs in original relative order.",
    promptHtml: `
      <p>Each log has space-delimited words starting with an identifier. Letter-logs have lowercase letter words after the ID; digit-logs have digits. Return letter-logs first (sorted by body, ties by ID), followed by digit-logs in their original order.</p>
    `,
    hints: [
      "Split each log once with `log.split(\" \", 2)` into `[id, body]`.",
      "Check `Character.isDigit(body.charAt(0))` to distinguish digit-logs from letter-logs."
    ],
    starterCode: `import java.util.*;

class Solution {
    public String[] reorderLogFiles(String[] logs) {
        // TODO: custom Comparator or Stream grouping
        return logs;
    }
}

public class Main {
    public static void main(String[] args) {
        String[] logs = {"dig1 8 1 5 1","let1 art can","dig2 3 6","let2 own kit dig","let3 art zero"};
        System.out.println(Arrays.toString(new Solution().reorderLogFiles(logs)));
    }
}`,
    testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        String[] logs = {"dig1 8 1 5 1","let1 art can","dig2 3 6","let2 own kit dig","let3 art zero"};
        String[] exp = {"let1 art can","let3 art zero","let2 own kit dig","dig1 8 1 5 1","dig2 3 6"};
        String[] act = new Solution().reorderLogFiles(logs);
        check("reordered logs", Arrays.equals(act, exp), Arrays.toString(exp), Arrays.toString(act));
    }
}`
  },

  // =========================================================================
  // AFTER UNIT 13: GRAPHS & SLIDING WINDOW
  // =========================================================================
  {
    id: "oa-u13-substr",
    unitNumber: 13,
    unitLabel: "Unit 13: Graphs & OA Patterns",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    timeComplexity: "O(n)",
    spaceComplexity: "O(min(n, alphabet))",
    shortGoal: "Return length of longest unique-character substring using a sliding window.",
    promptHtml: `
      <p>Given a string <code>s</code>, return the length of the longest substring without repeating characters.</p>
    `,
    hints: [
      "Maintain `left` and a `HashMap<Character, Integer>` storing the last index of each char, jumping `left = Math.max(left, lastSeen + 1)`."
    ],
    starterCode: `import java.util.*;

class Solution {
    public int lengthOfLongestSubstring(String s) {
        // TODO
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().lengthOfLongestSubstring("pwwkew")); // 3
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("abcabcbb -> 3", sol.lengthOfLongestSubstring("abcabcbb") == 3, 3, sol.lengthOfLongestSubstring("abcabcbb"));
        check("pwwkew -> 3", sol.lengthOfLongestSubstring("pwwkew") == 3, 3, sol.lengthOfLongestSubstring("pwwkew"));
    }
}`
  },
  {
    id: "oa-u13-islands",
    unitNumber: 13,
    unitLabel: "Unit 13: Graphs & OA Patterns",
    title: "Number of Islands",
    difficulty: "Medium",
    timeComplexity: "O(R * C)",
    spaceComplexity: "O(R * C)",
    shortGoal: "Count connected `'1'` islands in a 2D `char[][]` grid.",
    promptHtml: `
      <p>Given an <code>m x n</code> 2D binary grid of <code>'1'</code> (land) and <code>'0'</code> (water), return the number of islands (4-directionally connected).</p>
    `,
    hints: [
      "Flood-fill each `'1'` cell to `'0'` via DFS or BFS."
    ],
    starterCode: `class Solution {
    public int numIslands(char[][] grid) {
        // TODO
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().numIslands(new char[][]{{'1','1','0'},{'0','1','0'},{'0','0','1'}}));
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        char[][] g = {{'1','1','0'},{'0','1','0'},{'0','0','1'}};
        check("2 islands", new Solution().numIslands(g) == 2, 2, new Solution().numIslands(g));
    }
}`
  },
  {
    id: "oa-u13-course",
    unitNumber: 13,
    unitLabel: "Unit 13: Graphs & OA Patterns",
    title: "Course Schedule (Cycle / Topological Check)",
    difficulty: "Medium",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V + E)",
    shortGoal: "Determine if all `numCourses` can be finished given prerequisites using Kahn's Topological Sort.",
    promptHtml: `
      <p>Given <code>numCourses</code> and prerequisite pairs <code>[a, b]</code> (take <code>b</code> before <code>a</code>), return <code>true</code> iff all courses can be completed (no dependency cycles).</p>
    `,
    hints: [
      "Count `inDegree[]`, enqueue `0`-indegree nodes, decrement neighbor indegrees on poll, and check `visited == numCourses`."
    ],
    starterCode: `import java.util.*;

class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        // TODO: Kahn's BFS topological sort
        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().canFinish(2, new int[][]{{1,0}}));
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("2 courses acyclic -> true", sol.canFinish(2, new int[][]{{1,0}}), true, sol.canFinish(2, new int[][]{{1,0}}));
        check("2 courses cyclic -> false", !sol.canFinish(2, new int[][]{{1,0},{0,1}}), false, sol.canFinish(2, new int[][]{{1,0},{0,1}}));
    }
}`
  },
  {
    id: "oa-u13-network",
    unitNumber: 13,
    unitLabel: "Unit 13: Graphs & OA Patterns",
    title: "Network Delay Time (Dijkstra)",
    difficulty: "Medium",
    timeComplexity: "O((V + E) log V)",
    spaceComplexity: "O(V + E)",
    shortGoal: "Find time for a signal from `k` to reach all `n` nodes (`1..n`) using Dijkstra.",
    promptHtml: `
      <p>Given directed weighted edges <code>times[i] = {u, v, w}</code>, <code>n</code> nodes (<code>1..n</code>), and source <code>k</code>, return the minimum time for all nodes to receive the signal, or <code>-1</code> if impossible.</p>
    `,
    hints: [
      "Use `PriorityQueue<int[]>` sorted by `(a, b) -> Integer.compare(a[1], b[1])` and skip stale entries (`if (d > dist[u]) continue;`)."
    ],
    starterCode: `import java.util.*;

class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        // TODO: Dijkstra's algorithm
        return -1;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().networkDelayTime(new int[][]{{2,1,1},{2,3,1},{3,4,1}}, 4, 2));
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("4 nodes from 2 -> 2", sol.networkDelayTime(new int[][]{{2,1,1},{2,3,1},{3,4,1}}, 4, 2) == 2, 2, sol.networkDelayTime(new int[][]{{2,1,1},{2,3,1},{3,4,1}}, 4, 2));
        check("unreachable -> -1", sol.networkDelayTime(new int[][]{{1,2,1}}, 2, 2) == -1, -1, sol.networkDelayTime(new int[][]{{1,2,1}}, 2, 2));
    }
}`
  },

  // =========================================================================
  // AFTER UNIT 16: DP, BACKTRACKING & INTERVALS
  // =========================================================================
  {
    id: "oa-u16-subsets",
    unitNumber: 16,
    unitLabel: "Unit 16: Backtracking, Intervals & DP",
    title: "Subsets",
    difficulty: "Medium",
    timeComplexity: "O(n * 2^n)",
    spaceComplexity: "O(n)",
    shortGoal: "Generate the power set of distinct integers using backtracking.",
    promptHtml: `
      <p>Given distinct <code>int[] nums</code>, return all <code>2^n</code> possible subsets (the power set).</p>
    `,
    hints: [
      "Snapshot `res.add(new ArrayList<>(path))` at every recursive call, then loop `i = start .. nums.length - 1`."
    ],
    starterCode: `import java.util.*;

class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        // TODO: backtrack
        return res;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().subsets(new int[]{1, 2, 3}));
    }
}`,
    testHarness: `import java.util.*;
public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var r = new Solution().subsets(new int[]{1, 2, 3});
        check("8 unique subsets", r.size() == 8 && new HashSet<>(r).size() == 8, 8, r.size());
    }
}`
  },
  {
    id: "oa-u16-merge",
    unitNumber: 16,
    unitLabel: "Unit 16: Backtracking, Intervals & DP",
    title: "Merge Intervals",
    difficulty: "Medium",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    shortGoal: "Sort `[start, end]` intervals and merge all overlapping ranges.",
    promptHtml: `
      <p>Given <code>int[][] intervals</code>, merge all overlapping intervals and return an array of the non-overlapping intervals covering all inputs.</p>
    `,
    hints: [
      "Sort by `Integer.compare(a[0], b[0])`, then compare `next[0] <= current[1]`."
    ],
    starterCode: `import java.util.*;

class Solution {
    public int[][] merge(int[][] intervals) {
        // TODO
        return new int[0][0];
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Arrays.deepToString(new Solution().merge(new int[][]{{1,3},{2,6},{8,10},{15,18}})));
    }
}`,
    testHarness: `import java.util.Arrays;
public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        int[][] r = new Solution().merge(new int[][]{{1,3},{2,6},{8,10},{15,18}});
        int[][] e = {{1,6},{8,10},{15,18}};
        check("merged [[1,6],[8,10],[15,18]]", Arrays.deepEquals(r, e), Arrays.deepToString(e), Arrays.deepToString(r));
    }
}`
  },
  {
    id: "oa-u16-coin",
    unitNumber: 16,
    unitLabel: "Unit 16: Backtracking, Intervals & DP",
    title: "Coin Change",
    difficulty: "Medium",
    timeComplexity: "O(amount * coins)",
    spaceComplexity: "O(amount)",
    shortGoal: "Find fewest coins to reach `amount` via 1D DP.",
    promptHtml: `
      <p>Given <code>int[] coins</code> and <code>int amount</code>, return the fewest number of coins needed to make <code>amount</code>, or <code>-1</code> if impossible.</p>
    `,
    hints: [
      "Fill `dp[1..amount]` with `amount + 1`, set `dp[0] = 0`, and check `dp[a] = Math.min(dp[a], 1 + dp[a - c])`."
    ],
    starterCode: `import java.util.Arrays;

class Solution {
    public int coinChange(int[] coins, int amount) {
        // TODO
        return -1;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().coinChange(new int[]{1, 2, 5}, 11)); // 3
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("[1,2,5] 11 -> 3", sol.coinChange(new int[]{1, 2, 5}, 11) == 3, 3, sol.coinChange(new int[]{1, 2, 5}, 11));
        check("[2] 3 -> -1", sol.coinChange(new int[]{2}, 3) == -1, -1, sol.coinChange(new int[]{2}, 3));
    }
}`
  },
  {
    id: "oa-u16-rob",
    unitNumber: 16,
    unitLabel: "Unit 16: Backtracking, Intervals & DP",
    title: "House Robber",
    difficulty: "Medium",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    shortGoal: "Maximize non-adjacent array sum using `O(1)` rolling DP.",
    promptHtml: `
      <p>Given non-negative <code>int[] nums</code>, return the maximum sum without picking two adjacent elements.</p>
    `,
    hints: [
      "`int prev2 = 0, prev1 = 0; for (int x : nums) { int cur = Math.max(prev1, prev2 + x); prev2 = prev1; prev1 = cur; } return prev1;`"
    ],
    starterCode: `class Solution {
    public int rob(int[] nums) {
        // TODO
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Solution().rob(new int[]{2, 7, 9, 3, 1})); // 12
    }
}`,
    testHarness: `public class AcademyTestRunner {
    static void check(String n, boolean ok, Object e, Object a) { System.out.println("__TEST__|" + n + "|" + (ok ? "PASS" : "FAIL") + "|" + e + "|" + a); }
    public static void main(String[] args) {
        var sol = new Solution();
        check("[2,7,9,3,1] -> 12", sol.rob(new int[]{2, 7, 9, 3, 1}) == 12, 12, sol.rob(new int[]{2, 7, 9, 3, 1}));
        check("[1,2,3,1] -> 4", sol.rob(new int[]{1, 2, 3, 1}) == 4, 4, sol.rob(new int[]{1, 2, 3, 1}));
    }
}`
  }
];
