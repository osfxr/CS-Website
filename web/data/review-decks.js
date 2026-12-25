window.REVIEW_EXTRA_DECKS = {
  git: [
    {
      id: "git-1",
      unitLabel: "Git & Workflow Drills",
      front: "What is the exact difference between `git fetch` and `git pull`?",
      back: "`git fetch` downloads remote commits/branches into `origin/*` tracking refs WITHOUT modifying your working directory or local branch. `git pull` runs `git fetch` followed immediately by `git merge` (or `rebase`) into your current branch."
    },
    {
      id: "git-2",
      unitLabel: "Git & Workflow Drills",
      front: "Compare `git merge` vs `git rebase` on a feature branch before opening a PR—and what is the Golden Rule of rebasing?",
      back: "`git merge` preserves exact branch history via a merge commit. `git rebase main` replays your local commits linearly onto the latest `main` for a clean history. Golden Rule: NEVER rebase commits already pushed to a shared branch others are working on."
    },
    {
      id: "git-3",
      unitLabel: "Git & Workflow Drills",
      front: "Walk through resolving a Git merge conflict cleanly from start to finish.",
      back: "1) Run `git status` to locate conflicted files. 2) Open each file, examine `<<<<<<< HEAD` vs `=======` vs `>>>>>>> branch`, keep the correct combined code, and remove all conflict markers. 3) Run tests! 4) Stage with `git add <file>` and finish with `git commit` (or `git rebase --continue`)."
    },
    {
      id: "git-4",
      unitLabel: "Git & Workflow Drills",
      front: "How do you create a new branch `feat/auth`, stage only specific changes, and undo an accidental unstaged edit to `Main.java`?",
      back: "`git switch -c feat/auth` creates and switches branches; `git add -p` stages hunks interactively; `git restore Main.java` discards unstaged local edits in `Main.java`."
    },
    {
      id: "git-5",
      unitLabel: "Git & Workflow Drills",
      front: "What makes a clean, reviewer-friendly Pull Request (PR)?",
      back: "Small focused scope (<300–400 lines when possible), descriptive title & summary of *why*, passing CI/unit tests, zero commented-out dead code or debug prints, and self-reviewing the diff before requesting review."
    },
    {
      id: "git-6",
      unitLabel: "Git & Workflow Drills",
      front: "You started editing on `main` by mistake and haven't committed yet. How do you move those changes onto a new feature branch safely?",
      back: "Simply run `git switch -c feat/my-fix` (or `git stash`, switch branch, `git stash pop`). Uncommitted changes carry over onto the new branch cleanly if there are no conflicts."
    }
  ],
  star: [
    {
      id: "arch-1",
      unitLabel: "Architecture Interview",
      front: "Why should financial systems ALWAYS use `BigDecimal` instead of `double`, and what are the two `BigDecimal` traps?",
      back: "`double` uses binary IEEE-754 floating point, where `0.1 + 0.2 != 0.3`. `BigDecimal` represents exact base-10 decimals. Traps: (1) construct from `String` (`new BigDecimal(\"0.10\")`), not `double`; (2) compare with `.compareTo(...) == 0` because `.equals()` checks scale (`2.0 != 2.00`)."
    },
    {
      id: "arch-2",
      unitLabel: "Architecture Interview",
      front: "How do **idempotency keys** prevent double charges when a client retries a timed-out `POST /payments` request?",
      back: "The client sends a unique `Idempotency-Key` header (e.g. UUID). The server stores `(key -> response)` atomically (e.g. `UNIQUE` DB constraint or `ConcurrentHashMap.computeIfAbsent`). Retries see the existing key and return the original receipt without executing the debit again."
    },
    {
      id: "arch-3",
      unitLabel: "Architecture Interview",
      front: "Explain a **race condition** you encountered (or could hit) in Java and how you fixed it.",
      back: "Example: Two threads running check-then-act (`if (!map.containsKey(k)) map.put(...)` or `balance -= amt`) interleave and overwrite updates. Fix: replace with atomic operations (`ConcurrentHashMap.compute`/`merge`, `AtomicInteger`, DB row-level `@Transactional` updates, or global lock ordering to prevent deadlocks)."
    },
    {
      id: "arch-4",
      unitLabel: "Architecture Interview",
      front: "What is the **N+1 Query Problem** in Spring/JPA or JDBC backends, and how do you spot and fix it?",
      back: "Executing 1 query to load `N` parent records plus `N` separate queries in a loop to load each child collection. Spot it via SQL query logging / `EXPLAIN`; fix via `JOIN FETCH`, `JOIN` queries, or batch `WHERE parent_id IN (...)`."
    },
    {
      id: "star-1",
      unitLabel: "STAR Behavioral Prep",
      isStar: true,
      front: "STAR Prompt: Tell me about a tough bug you debugged from symptom to root cause.",
      back: "Structure cleanly:\n• Situation: Context & service/module affected.\n• Task: What failed and impact.\n• Action: How you reproduced it (logs, stack trace, conditional breakpoint, isolated test), found the root cause, and wrote a regression test.\n• Result: Verified fix & prevented recurrence."
    },
    {
      id: "star-2",
      unitLabel: "STAR Behavioral Prep",
      isStar: true,
      front: "STAR Prompt: Describe a time you made a technical tradeoff or disagreed constructively on an engineering choice.",
      back: "Structure cleanly:\n• Situation: Team decision (e.g., schema choice, caching, sync vs async).\n• Task: Competing options & constraints.\n• Action: Benchmarked/prototyped objectively, listened to concerns, and aligned on measurable criteria.\n• Result: Outcome and what you learned."
    },
    {
      id: "star-3",
      unitLabel: "STAR Behavioral Prep",
      isStar: true,
      front: "STAR Prompt: Walk me through a backend/full-stack project you built end-to-end and what you'd improve next.",
      back: "Highlight: problem solved, architecture (API -> Service -> DB/Repository, auth/idempotency, tests, Docker/CI), one concrete bottleneck or failure mode you handled, and a thoughtful scaling next step."
    }
  ]
};
