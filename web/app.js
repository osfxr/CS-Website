(() => {
  "use strict";

  const STORAGE_KEY = "j21_academy_state_v3";
  const DAY_MS = 24 * 60 * 60 * 1000;
  const MILESTONE_UNITS = new Set([2, 3, 5, 8, 9, 10, 11, 13, 16]);
  const DEFAULT_PLAYGROUND_CODE = `public class Main {
    public static void main(String[] args) {
        String version = System.getProperty("java.version");
        System.out.println("Java 21 Academy ready (Runtime: " + version + ")");
    }
}`;
  const DEFAULT_SQL_SEED = `CREATE TABLE demo (id INTEGER, label TEXT); INSERT INTO demo VALUES (1, 'Ready');`;

  const state = loadState();
  let currentLoadedChallenge = null; // Java, OA, or SQL lab
  let activeLabIndexByLesson = {};
  let activeReviewDeck = "due";
  let recallSession = { cards: [], index: 0, revealed: false };
  let timedOa = {
    active: false,
    problems: [],
    activeIdx: 0,
    secondsLeft: 45 * 60,
    timerId: null,
    results: {},
    finishedReport: null
  };

  const dom = {
    jdkStatusPill: document.getElementById("jdkStatusPill"),
    jdkStatusText: document.getElementById("jdkStatusText"),
    modeSwitcher: document.getElementById("modeSwitcher"),
    progressScopeLabel: document.getElementById("progressScopeLabel"),
    globalMasteryText: document.getElementById("globalMasteryText"),
    globalMasteryFill: document.getElementById("globalMasteryFill"),
    recallDueBadge: document.getElementById("recallDueBadge"),
    completedCountText: document.getElementById("completedCountText"),
    sidebar: document.getElementById("sidebar"),
    unitNav: document.getElementById("unitNav"),
    topicSearchInput: document.getElementById("topicSearchInput"),
    lessonPane: document.getElementById("lessonPane"),
    lessonContainer: document.getElementById("lessonContainer"),
    terminalPane: document.getElementById("terminalPane"),
    paneResizer: document.getElementById("paneResizer"),
    terminalFileTabName: document.getElementById("terminalFileTabName"),
    terminalEngineBadge: document.getElementById("terminalEngineBadge"),
    terminalContextLabel: document.getElementById("terminalContextLabel"),
    activeChallengeBanner: document.getElementById("activeChallengeBanner"),
    activeChallengeTitle: document.getElementById("activeChallengeTitle"),
    activeChallengeStatus: document.getElementById("activeChallengeStatus"),
    activeChallengeGoal: document.getElementById("activeChallengeGoal"),
    sqlSchemaDrawer: document.getElementById("sqlSchemaDrawer"),
    sqlSchemaToggleBtn: document.getElementById("sqlSchemaToggleBtn"),
    sqlSchemaChevron: document.getElementById("sqlSchemaChevron"),
    sqlSchemaBody: document.getElementById("sqlSchemaBody"),
    editorWrapper: document.getElementById("editorWrapper"),
    editorSurface: document.getElementById("editorSurface"),
    activeLineBand: document.getElementById("activeLineBand"),
    codeHighlightLayer: document.getElementById("codeHighlightLayer"),
    codeEditor: document.getElementById("codeEditor"),
    editorLineNumbers: document.getElementById("editorLineNumbers"),
    stdinDrawer: document.getElementById("stdinDrawer"),
    stdinToggleBtn: document.getElementById("stdinToggleBtn"),
    stdinChevron: document.getElementById("stdinChevron"),
    stdinInput: document.getElementById("stdinInput"),
    runCodeBtn: document.getElementById("runCodeBtn"),
    runBtnLabel: document.getElementById("runBtnLabel"),
    runTestsBtn: document.getElementById("runTestsBtn"),
    clearConsoleBtn: document.getElementById("clearConsoleBtn"),
    toggleConsoleDrawerBtn: document.getElementById("toggleConsoleDrawerBtn"),
    consoleResizer: document.getElementById("consoleResizer"),
    execMeta: document.getElementById("execMeta"),
    consolePanel: document.getElementById("consolePanel"),
    consoleCmd: document.getElementById("consoleCmd"),
    consoleOutput: document.getElementById("consoleOutput"),
    sqlResultWrap: document.getElementById("sqlResultWrap"),
    testResultsPanel: document.getElementById("testResultsPanel"),
    blindRecallToggle: document.getElementById("blindRecallToggle"),
    loadStarterBtn: document.getElementById("loadStarterBtn"),
    copyCodeBtn: document.getElementById("copyCodeBtn"),
    toggleSidebarBtn: document.getElementById("toggleSidebarBtn"),
    toggleTerminalBtn: document.getElementById("toggleTerminalBtn"),
    toggleThemeBtn: document.getElementById("toggleThemeBtn"),
    themeIcon: document.getElementById("themeIcon"),
    resetProgressBtn: document.getElementById("resetProgressBtn"),
    openRecallModalBtn: document.getElementById("openRecallModalBtn"),
    recallModal: document.getElementById("recallModal"),
    closeRecallModalBtn: document.getElementById("closeRecallModalBtn"),
    reviewDeckTabs: document.getElementById("reviewDeckTabs"),
    recallModalBody: document.getElementById("recallModalBody"),
    openRefModalBtn: document.getElementById("openRefModalBtn"),
    refModal: document.getElementById("refModal"),
    closeRefModalBtn: document.getElementById("closeRefModalBtn")
  };

  function getJavaUnits() { return Array.isArray(window.JAVA21_UNITS) ? window.JAVA21_UNITS : []; }
  function getSqlUnits() { return Array.isArray(window.SQL_MASTERY_UNITS) ? window.SQL_MASTERY_UNITS : []; }
  function getOaProblems() { return Array.isArray(window.OA_PROBLEMS) ? window.OA_PROBLEMS : []; }
  function getExtraDecks() { return window.REVIEW_EXTRA_DECKS || { git: [], star: [] }; }

  function getLessonChallenges(lesson) {
    if (!lesson) return [];
    if (Array.isArray(lesson.challenges) && lesson.challenges.length > 0) return lesson.challenges;
    return lesson.challenge ? [lesson.challenge] : [];
  }

  function loadState() {
    const fallback = {
      mode: "java",
      activeUnitId: "u1",
      activeItemId: "u1-l1",
      activeSqlUnitId: "sql-u1",
      activeSqlItemId: "sql-u1-l1",
      activeOaUnit: 2,
      activeOaProblemId: "oa-u2-roman",
      oaUnlockAll: false,
      oaTimedBest: null,
      answeredQuestions: {},
      solvedChallenges: {},
      savedCode: {},
      srs: {}, // { [cardId]: { intervalDays, nextDueAt } }
      flaggedQuestions: {},
      starNotes: {},
      visitedUnits: { u1: true },
      roadmapChecks: {},
      applications: [
        { company: "Target Tech Co", role: "SWE Intern (Backend)", status: "Preparing", notes: "Apply late Aug with Java + Spring Boot API" }
      ],
      blindRecall: false,
      theme: "light"
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("j21_academy_state_v2");
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...fallback,
          ...parsed,
          visitedUnits: parsed.visitedUnits || { u1: true },
          roadmapChecks: parsed.roadmapChecks || {},
          applications: Array.isArray(parsed.applications) ? parsed.applications : fallback.applications
        };
      }
    } catch (_) {}
    return fallback;
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function svgIcon(name, size = 14, extraClass = "") {
    const cls = extraClass ? ` class="${extraClass}"` : "";
    const base = `<svg${cls} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`;
    const paths = {
      chevronRight: `<polyline points="9 18 15 12 9 6"/>`,
      chevronDown: `<polyline points="6 9 12 15 18 9"/>`,
      chevronUp: `<polyline points="18 15 12 9 6 15"/>`,
      check: `<polyline points="20 6 9 17 4 12"/>`,
      checkCircle: `<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>`,
      circle: `<circle cx="12" cy="12" r="4"/>`,
      star: `<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>`,
      bookmark: `<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>`,
      bookmarkFilled: `<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" fill="currentColor"/>`,
      lock: `<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
      unlock: `<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>`,
      zap: `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`,
      arrowLeft: `<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>`,
      arrowRight: `<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`,
      arrowUpRight: `<line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>`,
      sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>`,
      moon: `<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>`,
      x: `<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`,
      plus: `<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`
    };
    return `${base}${paths[name] || ""}</svg>`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInline(str) {
    if (str == null) return "";
    const parts = String(str).split(/(`[^`]+`)/g);
    return parts
      .map(part => {
        if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
          return `<code>${escapeHtml(part.slice(1, -1))}</code>`;
        }
        return escapeHtml(part).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      })
      .join("");
  }

  function stripBackticks(str) {
    return String(str || "").replace(/`/g, "");
  }

  function wrapTables(root) {
    if (!root) return;
    root.querySelectorAll("table.concept-table").forEach(tbl => {
      if (tbl.parentElement && tbl.parentElement.classList.contains("table-scroll-wrap")) return;
      const wrap = document.createElement("div");
      wrap.className = "table-scroll-wrap";
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });
  }

  function findMatchingBrackets(code, caretPos) {
    const pairs = { "(": ")", "{": "}", "[": "]", ")": "(", "}": "{", "]": "[" };
    const opens = new Set(["(", "{", "["]);
    let idx = -1;
    if (caretPos > 0 && pairs[code[caretPos - 1]]) idx = caretPos - 1;
    else if (caretPos < code.length && pairs[code[caretPos]]) idx = caretPos;
    if (idx === -1) return null;

    const ch = code[idx];
    const target = pairs[ch];
    const dir = opens.has(ch) ? 1 : -1;
    let depth = 0;
    for (let i = idx; i >= 0 && i < code.length; i += dir) {
      if (code[i] === ch) depth++;
      else if (code[i] === target) {
        depth--;
        if (depth === 0) return new Set([idx, i]);
      }
    }
    return null;
  }

  function highlightJava(code, matchSet = null) {
    const keywords = new Set([
      "abstract", "assert", "boolean", "break", "byte", "case", "catch", "char", "class",
      "const", "continue", "default", "do", "double", "else", "enum", "extends", "final",
      "finally", "float", "for", "if", "implements", "import", "instanceof", "int",
      "interface", "long", "new", "package", "private", "protected", "public", "return",
      "short", "static", "super", "switch", "synchronized", "this", "throw", "throws",
      "try", "void", "volatile", "while", "var", "record", "sealed", "non-sealed",
      "permits", "yield", "when", "true", "false", "null"
    ]);
    const types = new Set([
      "String", "System", "Math", "Integer", "Double", "Boolean", "Character", "Long",
      "Object", "Scanner", "List", "ArrayList", "LinkedList", "ArrayDeque", "Deque",
      "Queue", "Stack", "PriorityQueue", "Map", "HashMap", "TreeMap", "LinkedHashMap",
      "ConcurrentHashMap", "BlockingQueue", "ReentrantLock", "CompletableFuture",
      "Set", "HashSet", "TreeSet", "Stream", "Collectors", "Optional", "Exception",
      "RuntimeException", "IllegalArgumentException", "Thread", "Executors", "Future",
      "AtomicInteger", "SequencedCollection", "Override", "Comparable", "Comparator",
      "StringBuilder", "Arrays", "Collections", "AutoCloseable", "Node", "ListNode",
      "TreeNode", "Trie", "BigDecimal", "RoundingMode", "LocalDate", "Instant", "Duration",
      "Path", "Files", "BufferedReader", "HttpClient", "Solution"
    ]);

    let i = 0;
    const n = code.length;
    let out = "";
    while (i < n) {
      if (code[i] === "/" && code[i + 1] === "/") {
        let j = i + 2;
        while (j < n && code[j] !== "\n") j++;
        out += `<span class="tok-cmt">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
      } else if (code[i] === "/" && code[i + 1] === "*") {
        let j = i + 2;
        while (j + 1 < n && !(code[j] === "*" && code[j + 1] === "/")) j++;
        j = Math.min(n, j + 2);
        out += `<span class="tok-cmt">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
      } else if (code.startsWith('"""', i)) {
        let j = i + 3;
        while (j + 2 < n && !code.startsWith('"""', j)) {
          if (code[j] === "\\") j++;
          j++;
        }
        j = Math.min(n, j + 3);
        out += `<span class="tok-str">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
      } else if (code[i] === '"' || code[i] === "'") {
        const q = code[i];
        let j = i + 1;
        while (j < n && code[j] !== q) {
          if (code[j] === "\\") j++;
          j++;
        }
        j = Math.min(n, j + 1);
        out += `<span class="tok-str">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
      } else if (/[0-9]/.test(code[i])) {
        let j = i;
        while (j < n && /[0-9a-fA-FxX_.LlFf]/.test(code[j])) j++;
        out += `<span class="tok-num">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
      } else if (/[A-Za-z_$]/.test(code[i])) {
        let j = i;
        while (j < n && /[A-Za-z0-9_$-]/.test(code[j])) {
          if (code[j] === "-" && code.slice(i, j) !== "non") break;
          j++;
        }
        const word = code.slice(i, j);
        if (keywords.has(word)) out += `<span class="tok-kw">${escapeHtml(word)}</span>`;
        else if (types.has(word)) out += `<span class="tok-type">${escapeHtml(word)}</span>`;
        else out += escapeHtml(word);
        i = j;
      } else {
        const esc = escapeHtml(code[i]);
        out += matchSet && matchSet.has(i) ? `<span class="tok-bracket-match">${esc}</span>` : esc;
        i++;
      }
    }
    return out;
  }

  function highlightSql(code, matchSet = null) {
    const kws = new Set([
      "SELECT", "FROM", "WHERE", "AND", "OR", "NOT", "IN", "BETWEEN", "LIKE", "IS", "NULL",
      "AS", "DISTINCT", "ORDER", "BY", "ASC", "DESC", "LIMIT", "OFFSET", "GROUP", "HAVING",
      "JOIN", "INNER", "LEFT", "OUTER", "CROSS", "ON", "UNION", "ALL", "WITH", "CASE",
      "WHEN", "THEN", "ELSE", "END", "OVER", "PARTITION", "EXISTS", "CREATE", "TABLE",
      "INDEX", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE", "BEGIN", "COMMIT",
      "ROLLBACK", "EXPLAIN", "QUERY", "PLAN", "PRIMARY", "KEY", "INTEGER", "TEXT", "REAL"
    ]);
    const fns = new Set([
      "COUNT", "SUM", "AVG", "MIN", "MAX", "COALESCE", "NULLIF", "ROUND", "ABS",
      "UPPER", "LOWER", "TRIM", "LENGTH", "SUBSTR", "STRFTIME", "DATE", "ROW_NUMBER",
      "RANK", "DENSE_RANK", "CAST"
    ]);
    let i = 0;
    const n = code.length;
    let out = "";
    while (i < n) {
      if (code[i] === "-" && code[i + 1] === "-") {
        let j = i + 2;
        while (j < n && code[j] !== "\n") j++;
        out += `<span class="tok-cmt">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
      } else if (code[i] === "'") {
        let j = i + 1;
        while (j < n) {
          if (code[j] === "'" && code[j + 1] === "'") j += 2;
          else if (code[j] === "'") { j++; break; }
          else j++;
        }
        out += `<span class="tok-str">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
      } else if (/[0-9]/.test(code[i])) {
        let j = i;
        while (j < n && /[0-9.]/.test(code[j])) j++;
        out += `<span class="tok-num">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
      } else if (/[A-Za-z_]/.test(code[i])) {
        let j = i;
        while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
        const w = code.slice(i, j);
        const u = w.toUpperCase();
        if (kws.has(u)) out += `<span class="tok-kw">${escapeHtml(w)}</span>`;
        else if (fns.has(u)) out += `<span class="tok-type">${escapeHtml(w)}</span>`;
        else out += escapeHtml(w);
        i = j;
      } else {
        const esc = escapeHtml(code[i]);
        out += matchSet && matchSet.has(i) ? `<span class="tok-bracket-match">${esc}</span>` : esc;
        i++;
      }
    }
    return out;
  }

  function applyTheme() {
    document.body.classList.toggle("dark", state.theme === "dark");
    dom.themeIcon.innerHTML = state.theme === "dark" ? svgIcon("sun", 16) : svgIcon("moon", 16);
  }

  async function checkBackendHealth() {
    try {
      const res = await fetch("/api/health");
      if (!res.ok) throw new Error("Unhealthy");
      const data = await res.json();
      dom.jdkStatusPill.classList.add("online");
      dom.jdkStatusPill.classList.remove("offline");
      dom.jdkStatusText.textContent = "JDK 21 Ready";
      dom.jdkStatusPill.title = `JDK ${data.runtimeVersion} (Target ${data.targetRelease})`;
    } catch (_) {
      dom.jdkStatusPill.classList.add("offline");
      dom.jdkStatusPill.classList.remove("online");
      dom.jdkStatusText.textContent = "Server Offline";
    }
  }

  // --- Progress & Prerequisite Calculations ---

  function isLessonComplete(lesson) {
    const qs = lesson.questions || [];
    const qsDone = qs.every(q => state.answeredQuestions[q.id]?.correct);
    const chs = getLessonChallenges(lesson);
    const chsDone = chs.every(c => Boolean(state.solvedChallenges[c.id]));
    return (qs.length > 0 || chs.length > 0) && qsDone && chsDone;
  }

  function isCapstoneComplete(capstone) {
    if (!capstone) return false;
    const qs = capstone.questions || [];
    const qsDone = qs.every(q => state.answeredQuestions[q.id]?.correct);
    const chs = getLessonChallenges(capstone);
    const chsDone = chs.every(c => Boolean(state.solvedChallenges[c.id]));
    return qsDone && chsDone;
  }

  function unitStats(unit) {
    let total = 0, done = 0;
    for (const l of unit.lessons) {
      for (const q of (l.questions || [])) { total++; if (state.answeredQuestions[q.id]?.correct) done++; }
      for (const ch of getLessonChallenges(l)) { total++; if (state.solvedChallenges[ch.id]) done++; }
    }
    if (unit.capstone) {
      for (const q of (unit.capstone.questions || [])) { total++; if (state.answeredQuestions[q.id]?.correct) done++; }
      for (const ch of getLessonChallenges(unit.capstone)) { total++; if (state.solvedChallenges[ch.id]) done++; }
    }
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    return { total, done, pct };
  }

  function isUnitUnlockedForOa(unitNumber) {
    if (state.oaUnlockAll) return true;
    const u = getJavaUnits().find(x => x.number === unitNumber);
    if (!u) return true;
    const st = unitStats(u);
    return st.pct >= 50;
  }

  function trackProgress(units) {
    let totalItems = 0, doneItems = 0, totalCheckpoints = 0, doneCheckpoints = 0;
    for (const unit of units) {
      for (const lesson of unit.lessons) {
        totalItems++;
        if (isLessonComplete(lesson)) doneItems++;
        for (const q of (lesson.questions || [])) {
          totalCheckpoints++;
          if (state.answeredQuestions[q.id]?.correct) doneCheckpoints++;
        }
        for (const ch of getLessonChallenges(lesson)) {
          totalCheckpoints++;
          if (state.solvedChallenges[ch.id]) doneCheckpoints++;
        }
      }
      if (unit.capstone) {
        totalItems++;
        if (isCapstoneComplete(unit.capstone)) doneItems++;
        for (const q of (unit.capstone.questions || [])) {
          totalCheckpoints++;
          if (state.answeredQuestions[q.id]?.correct) doneCheckpoints++;
        }
        for (const ch of getLessonChallenges(unit.capstone)) {
          totalCheckpoints++;
          if (state.solvedChallenges[ch.id]) doneCheckpoints++;
        }
      }
    }
    return { totalItems, doneItems, totalCheckpoints, doneCheckpoints };
  }

  function computeProgress() {
    if (state.mode === "sql") {
      const p = trackProgress(getSqlUnits());
      const pct = p.totalCheckpoints ? Math.round((p.doneCheckpoints / p.totalCheckpoints) * 100) : 0;
      dom.progressScopeLabel.textContent = "SQL Progress";
      dom.globalMasteryText.textContent = `${pct}% (${p.doneCheckpoints}/${p.totalCheckpoints})`;
      dom.globalMasteryFill.style.width = `${pct}%`;
      dom.completedCountText.textContent = `${p.doneItems} / ${p.totalItems} sections complete`;
    } else if (state.mode === "oa") {
      const probs = getOaProblems();
      const solved = probs.filter(p => state.solvedChallenges[p.id]).length;
      const pct = probs.length ? Math.round((solved / probs.length) * 100) : 0;
      dom.progressScopeLabel.textContent = "OA Progress";
      dom.globalMasteryText.textContent = `${pct}% (${solved}/${probs.length})`;
      dom.globalMasteryFill.style.width = `${pct}%`;
      dom.completedCountText.textContent = `${solved} / ${probs.length} OA problems solved`;
    } else {
      const p = trackProgress(getJavaUnits());
      const pct = p.totalCheckpoints ? Math.round((p.doneCheckpoints / p.totalCheckpoints) * 100) : 0;
      dom.progressScopeLabel.textContent = "Java Progress";
      dom.globalMasteryText.textContent = `${pct}% (${p.doneCheckpoints}/${p.totalCheckpoints})`;
      dom.globalMasteryFill.style.width = `${pct}%`;
      dom.completedCountText.textContent = `${p.doneItems} / ${p.totalItems} sections complete`;
    }
    dom.recallDueBadge.textContent = String(buildDueDeck().length);
  }

  // --- Mode Switching ---

  function switchMode(newMode) {
    state.mode = newMode;
    saveState();
    dom.modeSwitcher.querySelectorAll(".mode-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mode === newMode);
    });

    const isRoadmap = newMode === "roadmap";
    const isSql = newMode === "sql";

    dom.terminalPane.classList.toggle("hidden-pane", isRoadmap);
    dom.paneResizer.classList.toggle("hidden", isRoadmap);
    dom.sqlSchemaDrawer.classList.toggle("hidden", !isSql);
    dom.stdinDrawer.classList.toggle("hidden", isSql);
    dom.terminalFileTabName.textContent = isSql ? "query.sql" : "Main.java";
    dom.terminalEngineBadge.textContent = isSql ? "SQLite" : "JDK 21";
    dom.runBtnLabel.textContent = isSql ? "Run SQL" : "Run";

    clearConsole();
    renderSidebar();
    renderActiveView();
    computeProgress();
    syncEditorVisuals();
    dom.lessonPane.scrollTop = 0;
  }

  // --- Sidebar Rendering ---

  function buildSearchHaystack(obj) {
    if (!obj) return "";
    const chunks = [];
    if (obj.title) chunks.push(obj.title);
    if (obj.code) chunks.push(obj.code);
    if (obj.summary) chunks.push(obj.summary);
    if (Array.isArray(obj.objectives)) chunks.push(obj.objectives.join(" "));
    if (obj.conceptHtml) chunks.push(String(obj.conceptHtml).replace(/<[^>]+>/g, " "));
    if (Array.isArray(obj.examples)) obj.examples.forEach(ex => chunks.push(ex.title || "", ex.code || ""));
    if (Array.isArray(obj.questions)) obj.questions.forEach(q => chunks.push(q.prompt || "", q.code || ""));
    getLessonChallenges(obj).forEach(ch => chunks.push(ch.title || "", ch.shortTitle || "", ch.shortGoal || ""));
    return chunks.join(" ").toLowerCase();
  }

  function renderSidebar() {
    const query = dom.topicSearchInput.value.trim().toLowerCase();
    dom.unitNav.innerHTML = "";

    if (state.mode === "oa") {
      renderOaSidebar(query);
      return;
    }
    if (state.mode === "roadmap") {
      renderRoadmapSidebar();
      return;
    }

    const units = state.mode === "sql" ? getSqlUnits() : getJavaUnits();
    const activeUnitKey = state.mode === "sql" ? state.activeSqlUnitId : state.activeUnitId;
    const activeItemKey = state.mode === "sql" ? state.activeSqlItemId : state.activeItemId;

    for (const unit of units) {
      const unitPrefix = state.mode === "sql" ? `SQL Unit ${unit.number}` : `Unit ${unit.number}`;
      const unitTitleMatch = !query || `${unitPrefix} ${unit.title}`.toLowerCase().includes(query);
      const matchingLessons = unit.lessons.filter(l => unitTitleMatch || buildSearchHaystack(l).includes(query));
      const capstoneMatch = unit.capstone && (unitTitleMatch || buildSearchHaystack(unit.capstone).includes(query));

      if (query && matchingLessons.length === 0 && !capstoneMatch) continue;

      const totalInUnit = unit.lessons.length + (unit.capstone ? 1 : 0);
      const doneInUnit =
        unit.lessons.filter(isLessonComplete).length +
        (unit.capstone && isCapstoneComplete(unit.capstone) ? 1 : 0);

      const group = document.createElement("div");
      const isCurrentUnit = unit.id === activeUnitKey;
      group.className = "unit-group" + (!isCurrentUnit && !query ? " collapsed" : "");

      const header = document.createElement("button");
      header.className = "unit-group-header";
      header.type = "button";
      header.innerHTML = `
        <span class="unit-header-main">
          ${svgIcon("chevronRight", 13, "unit-chevron")}
          <span class="unit-header-title">${unitPrefix}: ${escapeHtml(stripBackticks(unit.title))}</span>
        </span>
        <span class="unit-progress-mini">${doneInUnit}/${totalInUnit}</span>
      `;
      header.addEventListener("click", () => group.classList.toggle("collapsed"));

      const list = document.createElement("div");
      list.className = "unit-lessons";

      const lessonsToRender = query ? matchingLessons : unit.lessons;
      for (const lesson of lessonsToRender) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nav-item" + (activeItemKey === lesson.id ? " active" : "");
        const done = isLessonComplete(lesson);
        btn.innerHTML = `
          <span class="nav-item-label">${escapeHtml(lesson.code)} ${escapeHtml(stripBackticks(lesson.title))}</span>
          <span class="nav-status ${done ? "done" : ""}">${done ? svgIcon("check", 13) : svgIcon("circle", 10)}</span>
        `;
        btn.addEventListener("click", () => navigateTo(unit.id, lesson.id));
        list.appendChild(btn);
      }

      if (unit.capstone && (!query || capstoneMatch)) {
        const capBtn = document.createElement("button");
        capBtn.type = "button";
        capBtn.className = "nav-item capstone" + (activeItemKey === unit.capstone.id ? " active" : "");
        const capDone = isCapstoneComplete(unit.capstone);
        capBtn.innerHTML = `
          <span class="nav-item-label">${svgIcon("star", 13)}<span>${unitPrefix} Capstone</span></span>
          <span class="nav-status ${capDone ? "done" : ""}">${capDone ? svgIcon("check", 13) : "3 Qs"}</span>
        `;
        capBtn.addEventListener("click", () => navigateTo(unit.id, unit.capstone.id));
        list.appendChild(capBtn);
      }

      group.appendChild(header);
      group.appendChild(list);
      dom.unitNav.appendChild(group);
    }
  }

  function renderOaSidebar(query) {
    const grouped = new Map();
    for (const p of getOaProblems()) {
      if (query && !`${p.title} ${p.unitLabel} ${p.difficulty} ${p.shortGoal}`.toLowerCase().includes(query)) continue;
      if (!grouped.has(p.unitNumber)) grouped.set(p.unitNumber, []);
      grouped.get(p.unitNumber).push(p);
    }

    for (const [unitNum, list] of grouped.entries()) {
      const unlocked = isUnitUnlockedForOa(unitNum);
      const solvedCnt = list.filter(p => state.solvedChallenges[p.id]).length;
      const group = document.createElement("div");
      group.className = "unit-group" + (state.activeOaUnit !== unitNum && !query ? " collapsed" : "");

      const header = document.createElement("button");
      header.type = "button";
      header.className = "unit-group-header";
      header.innerHTML = `
        <span class="unit-header-main">
          ${svgIcon("chevronRight", 13, "unit-chevron")}
          <span class="unit-header-title">${unlocked ? "" : svgIcon("lock", 12)} After Unit ${unitNum}</span>
        </span>
        <span class="unit-progress-mini">${solvedCnt}/${list.length}</span>
      `;
      header.addEventListener("click", () => group.classList.toggle("collapsed"));

      const items = document.createElement("div");
      items.className = "unit-lessons";
      for (const prob of list) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nav-item" + (state.activeOaProblemId === prob.id ? " active" : "");
        const solved = Boolean(state.solvedChallenges[prob.id]);
        btn.innerHTML = `
          <span class="nav-item-label">${unlocked ? "" : svgIcon("lock", 12)}<span>${escapeHtml(prob.title)}</span></span>
          <span class="nav-status ${solved ? "done" : ""}">${solved ? svgIcon("check", 13) : prob.difficulty[0]}</span>
        `;
        btn.addEventListener("click", () => {
          state.activeOaUnit = unitNum;
          state.activeOaProblemId = prob.id;
          saveState();
          renderSidebar();
          renderActiveView();
        });
        items.appendChild(btn);
      }

      group.appendChild(header);
      group.appendChild(items);
      dom.unitNav.appendChild(group);
    }
  }

  function renderRoadmapSidebar() {
    const phases = [
      { id: "rm-p1", title: "Phase 1: Java Core & Tooling" },
      { id: "rm-p2", title: "Phase 2: DSA, Timed OAs & SQL" },
      { id: "rm-p3", title: "Phase 3: Portfolio Projects" },
      { id: "rm-p4", title: "Phase 4: Recruiting & Tracker" }
    ];
    for (const ph of phases) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-item";
      btn.innerHTML = `<span>${escapeHtml(ph.title)}</span>`;
      btn.addEventListener("click", () => {
        const el = document.getElementById(ph.id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      dom.unitNav.appendChild(btn);
    }
  }

  function findItem(units, unitId, itemId) {
    for (const unit of units) {
      if (unitId && unit.id !== unitId) continue;
      for (const lesson of unit.lessons) {
        if (lesson.id === itemId) return { unit, type: "lesson", item: lesson };
      }
      if (unit.capstone && unit.capstone.id === itemId) {
        return { unit, type: "capstone", item: unit.capstone };
      }
    }
    const first = units[0];
    return first ? { unit: first, type: "lesson", item: first.lessons[0] } : null;
  }

  function getFlatSequence(units) {
    const seq = [];
    for (const unit of units) {
      for (const lesson of unit.lessons) {
        seq.push({ unitId: unit.id, itemId: lesson.id, label: `${lesson.code} ${stripBackticks(lesson.title)}` });
      }
      if (unit.capstone) {
        seq.push({ unitId: unit.id, itemId: unit.capstone.id, label: `${state.mode === "sql" ? "SQL " : ""}Unit ${unit.number} Capstone` });
      }
    }
    return seq;
  }

  function navigateTo(unitId, itemId) {
    if (state.mode === "sql") {
      state.activeSqlUnitId = unitId;
      state.activeSqlItemId = itemId;
    } else {
      state.activeUnitId = unitId;
      state.activeItemId = itemId;
      state.visitedUnits[unitId] = true;
    }
    saveState();
    clearConsole();
    renderSidebar();
    renderActiveView();
    computeProgress();
    dom.lessonPane.scrollTop = 0;
  }

  // --- Main View Renderer ---

  function renderActiveView() {
    if (state.mode === "oa") {
      renderOaView();
      return;
    }
    if (state.mode === "roadmap") {
      renderRoadmapView();
      return;
    }

    const isSql = state.mode === "sql";
    const units = isSql ? getSqlUnits() : getJavaUnits();
    const uId = isSql ? state.activeSqlUnitId : state.activeUnitId;
    const iId = isSql ? state.activeSqlItemId : state.activeItemId;

    const found = findItem(units, uId, iId);
    if (!found) return;

    const { unit, type, item } = found;
    const container = dom.lessonContainer;
    container.innerHTML = "";

    const headerCard = document.createElement("section");
    headerCard.className = "lesson-header-card" + (type === "capstone" ? " capstone-hero" : "");
    headerCard.innerHTML = `
      <div class="breadcrumb">
        <span>${isSql ? "SQL Unit" : "Unit"} ${unit.number}: ${formatInline(unit.title)}</span>
        <span>&rsaquo;</span>
        <span>${type === "capstone" ? "Unit Synthesis" : escapeHtml(item.code)}</span>
        <span class="j21-badge">${isSql ? "SQLite" : "Java 21"}</span>
      </div>
      <h1 class="lesson-title">${formatInline(item.title)}</h1>
      <p class="lesson-summary">${formatInline(item.summary || "")}</p>
      ${
        item.objectives
          ? `<ul class="objectives-list">${item.objectives.map(o => `<li>${svgIcon("checkCircle", 14, "objective-icon")}<span>${formatInline(o)}</span></li>`).join("")}</ul>`
          : ""
      }
    `;
    container.appendChild(headerCard);

    if (type === "lesson") {
      if (item.conceptHtml || item.stepper) {
        const conceptSec = document.createElement("section");
        conceptSec.className = "section-card";
        conceptSec.innerHTML = `
          <div class="section-kicker">Lesson</div>
          <h2 class="section-title">How It Works</h2>
          <div class="concept-body">${item.conceptHtml || ""}</div>
        `;
        wrapTables(conceptSec);
        if (item.stepper) conceptSec.appendChild(createStepperWidget(item.stepper));
        container.appendChild(conceptSec);
      }

      if (item.examples && item.examples.length > 0) {
        const exSec = document.createElement("section");
        exSec.className = "section-card";
        exSec.innerHTML = `
          <div class="section-kicker">Worked Examples</div>
          <h2 class="section-title">Trace &amp; Experiment</h2>
        `;
        item.examples.forEach((ex, idx) => exSec.appendChild(createExampleCard(ex, idx, isSql)));
        container.appendChild(exSec);
      }

      if (item.questions && item.questions.length > 0) {
        const qSec = document.createElement("section");
        qSec.className = "section-card";
        qSec.innerHTML = `
          <div class="section-kicker">Check Your Understanding</div>
          <h2 class="section-title">Practice Questions (${item.questions.length})</h2>
        `;
        item.questions.forEach((q, idx) => qSec.appendChild(createQuestionCard(q, idx + 1)));
        container.appendChild(qSec);
      }

      const labs = getLessonChallenges(item);
      if (labs.length > 0) {
        container.appendChild(createLabsSection(item.id, labs, isSql ? "SQL Labs" : "Coding Labs", isSql));
      }
    } else {
      const introSec = document.createElement("section");
      introSec.className = "section-card";
      const capLabs = getLessonChallenges(item);
      const totalQs = (item.questions || []).length + capLabs.length;
      introSec.innerHTML = `
        <div class="section-kicker">Whole-Unit Synthesis</div>
        <h2 class="section-title">${isSql ? "SQL " : ""}Unit ${unit.number} Capstone (${totalQs} Integrated Questions)</h2>
        <div class="concept-body">
          <p>These questions combine concepts across all sections of <strong>${isSql ? "SQL " : ""}Unit ${unit.number}</strong>.</p>
        </div>
      `;
      (item.questions || []).forEach((q, idx) => introSec.appendChild(createQuestionCard(q, idx + 1)));
      container.appendChild(introSec);

      if (capLabs.length > 0) {
        container.appendChild(createLabsSection(item.id, capLabs, `${isSql ? "SQL " : ""}Unit ${unit.number} Capstone Lab`, isSql));
      }

      // Milestone Unit LeetCode Checkpoints on Java Capstones
      if (!isSql && MILESTONE_UNITS.has(unit.number)) {
        container.appendChild(createMilestoneCheckpointCard(unit));
      }
    }

    container.appendChild(createFooterNav(units, item.id));
  }

  function createMilestoneCheckpointCard(unit) {
    const probs = getOaProblems().filter(p => p.unitNumber === unit.number);
    const unlocked = isUnitUnlockedForOa(unit.number);
    const st = unitStats(unit);

    const card = document.createElement("section");
    card.className = "checkpoint-card";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <div class="section-kicker">${svgIcon("zap", 12)} LeetCode Checkpoint</div>
          <h2 class="section-title" style="margin:0;">Apply Unit ${unit.number} to Real Interview Problems</h2>
        </div>
        <span class="status-chip ${unlocked ? "online" : ""}">
          ${unlocked ? `${svgIcon("check", 12)} Unlocked` : `${svgIcon("lock", 12)} Unlocks at 50% Unit ${unit.number} (${st.pct}%)`}
        </span>
      </div>
      <div class="checkpoint-list"></div>
    `;

    const listEl = card.querySelector(".checkpoint-list");
    for (const p of probs) {
      const solved = Boolean(state.solvedChallenges[p.id]);
      const row = document.createElement("div");
      row.className = "checkpoint-row";
      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong>${escapeHtml(p.title)}</strong>
          <span class="diff-pill ${p.difficulty.toLowerCase()}">${p.difficulty}</span>
          <span class="complexity-pill">${escapeHtml(p.timeComplexity)}</span>
          ${solved ? `<span class="status-chip online">${svgIcon("check", 12)} Solved</span>` : ""}
        </div>
        <button type="button" class="btn-sm btn-sm-primary" ${unlocked ? "" : "disabled"}>
          ${unlocked ? `<span>Solve in OA Arena</span>${svgIcon("arrowRight", 13)}` : `${svgIcon("lock", 12)}<span>Locked</span>`}
        </button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        state.activeOaUnit = unit.number;
        state.activeOaProblemId = p.id;
        switchMode("oa");
      });
      listEl.appendChild(row);
    }
    return card;
  }

  // --- OA / LeetCode Arena View & Timed OA Simulator ---

  function renderOaView() {
    const container = dom.lessonContainer;
    container.innerHTML = "";
    const probs = getOaProblems();
    const solvedCount = probs.filter(p => state.solvedChallenges[p.id]).length;

    const header = document.createElement("section");
    header.className = "lesson-header-card";
    header.innerHTML = `
      <div class="breadcrumb">
        <span>OA / LeetCode Arena</span>
        <span>&rsaquo;</span>
        <span>Prerequisite-Gated Coding Assessments</span>
        <span class="j21-badge">${solvedCount}/${probs.length} Solved</span>
      </div>
      <h1 class="lesson-title">Interview Coding Checkpoints &amp; Timed OA</h1>
      <p class="lesson-summary">Practice real LeetCode-style Java 21 problems gated by textbook units, or launch a 45-minute Timed OA simulation.</p>
      <div class="oa-toolbar">
        <label class="recall-toggle" style="color:var(--text);">
          <input type="checkbox" id="oaUnlockAllToggle" ${state.oaUnlockAll ? "checked" : ""} />
          <span>Unlock All (Preview)</span>
        </label>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          ${state.oaTimedBest ? `<span class="complexity-pill">Last OA: ${escapeHtml(state.oaTimedBest)}</span>` : ""}
          <button type="button" class="btn-sm btn-sm-primary" id="startTimedOaBtn">
            ${timedOa.active ? "Restart Timed OA (45 min)" : "Start Timed OA (45 min)"}
          </button>
        </div>
      </div>
    `;
    container.appendChild(header);

    document.getElementById("oaUnlockAllToggle").addEventListener("change", e => {
      state.oaUnlockAll = e.target.checked;
      saveState();
      renderSidebar();
      renderOaView();
    });

    document.getElementById("startTimedOaBtn").addEventListener("click", startTimedOaSession);

    if (timedOa.active || timedOa.finishedReport) {
      container.appendChild(createTimedOaBanner());
    }

    // Active Problem Detail Card
    const activeProb = probs.find(p => p.id === state.activeOaProblemId) || probs[0];
    if (activeProb && !timedOa.active) {
      const unlocked = isUnitUnlockedForOa(activeProb.unitNumber);
      container.appendChild(createOaProblemDetailCard(activeProb, unlocked, false));
      if (unlocked) {
        loadChallengeIntoTerminal({ ...activeProb, engine: "java" }, false);
      }
    }

    // Grouped Catalog
    const byUnit = new Map();
    for (const p of probs) {
      if (!byUnit.has(p.unitNumber)) byUnit.set(p.unitNumber, []);
      byUnit.get(p.unitNumber).push(p);
    }
    for (const [uNum, list] of byUnit.entries()) {
      const unlocked = isUnitUnlockedForOa(uNum);
      const sec = document.createElement("section");
      sec.className = "section-card";
      sec.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <div class="section-kicker">Prerequisite: Unit ${uNum}</div>
            <h2 class="section-title" style="margin:0;">${escapeHtml(list[0].unitLabel)}</h2>
          </div>
          <span class="status-chip ${unlocked ? "online" : ""}">
            ${unlocked ? `${svgIcon("unlock", 12)} Unlocked` : `${svgIcon("lock", 12)} Complete >= 50% of Unit ${uNum}`}
          </span>
        </div>
        <div class="checkpoint-list"></div>
      `;
      const listEl = sec.querySelector(".checkpoint-list");
      for (const p of list) {
        const solved = Boolean(state.solvedChallenges[p.id]);
        const row = document.createElement("div");
        row.className = "checkpoint-row";
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="display:inline-flex;align-items:center;gap:5px;">${unlocked ? "" : svgIcon("lock", 13)}${escapeHtml(p.title)}</strong>
            <span class="diff-pill ${p.difficulty.toLowerCase()}">${p.difficulty}</span>
            <span class="complexity-pill">${escapeHtml(p.timeComplexity)} / ${escapeHtml(p.spaceComplexity)}</span>
            ${solved ? `<span class="status-chip online">${svgIcon("check", 12)} Solved</span>` : ""}
          </div>
          <button type="button" class="btn-sm ${state.activeOaProblemId === p.id ? "btn-sm-primary" : ""}">
            ${unlocked ? "Open" : "Preview Locked"}
          </button>
        `;
        row.querySelector("button").addEventListener("click", () => {
          state.activeOaUnit = uNum;
          state.activeOaProblemId = p.id;
          saveState();
          renderSidebar();
          renderOaView();
          dom.lessonPane.scrollTop = 0;
        });
        listEl.appendChild(row);
      }
      container.appendChild(sec);
    }
  }

  function createOaProblemDetailCard(prob, unlocked, hideHints) {
    const solved = Boolean(state.solvedChallenges[prob.id]);
    const card = document.createElement("section");
    card.className = "oa-problem-card" + (!unlocked ? " locked" : "") + (solved ? " solved" : "");
    card.id = `challenge-card-${prob.id}`;

    if (!unlocked) {
      card.innerHTML = `
        <div class="challenge-header">
          <div>
            <div class="section-kicker">${svgIcon("lock", 12)} Locked Checkpoint</div>
            <h2 class="section-title" style="margin:0;">${escapeHtml(prob.title)}</h2>
          </div>
          <button type="button" class="btn-sm btn-sm-primary" id="jumpPrereqBtn"><span>Go to Unit ${prob.unitNumber}</span>${svgIcon("arrowRight", 13)}</button>
        </div>
        <p style="margin:0;color:var(--text-muted);">Unlocks after completing at least 50% of <strong>Unit ${prob.unitNumber}</strong>, or toggle <em>Unlock All (Preview)</em> above.</p>
      `;
      card.querySelector("#jumpPrereqBtn").addEventListener("click", () => {
        switchMode("java");
        navigateTo(`u${prob.unitNumber}`, `u${prob.unitNumber}-l1`);
      });
      return card;
    }

    card.innerHTML = `
      <div class="challenge-header">
        <div>
          <div class="section-kicker">${escapeHtml(prob.unitLabel)}</div>
          <h2 class="section-title" style="margin:0 0 6px;">${escapeHtml(prob.title)}</h2>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span class="diff-pill ${prob.difficulty.toLowerCase()}">${prob.difficulty}</span>
            <span class="complexity-pill">Time: ${escapeHtml(prob.timeComplexity)}</span>
            <span class="complexity-pill">Space: ${escapeHtml(prob.spaceComplexity)}</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="status-chip ${solved ? "online" : ""}" id="card-status-${prob.id}">${solved ? `${svgIcon("check", 12)} Tests Passed` : "Not Solved"}</span>
          <button type="button" class="btn-sm btn-sm-primary focus-terminal-btn"><span>Open in Terminal</span>${svgIcon("arrowUpRight", 13)}</button>
        </div>
      </div>
      <div class="concept-body">${prob.promptHtml}</div>
      ${
        !hideHints && !state.blindRecall && prob.hints && prob.hints.length > 0
          ? `<div class="hints-area">
              <button type="button" class="btn-sm show-hint-btn">Show Hint (1/${prob.hints.length})</button>
              <div class="hints-box"></div>
            </div>`
          : ""
      }
    `;

    wrapTables(card);
    card.querySelector(".focus-terminal-btn").addEventListener("click", () => {
      dom.terminalPane.classList.remove("hidden-pane");
      loadChallengeIntoTerminal({ ...prob, engine: "java" }, false);
      dom.codeEditor.focus();
    });

    const hintBtn = card.querySelector(".show-hint-btn");
    if (hintBtn) {
      let idx = 0;
      const box = card.querySelector(".hints-box");
      hintBtn.addEventListener("click", () => {
        if (idx < prob.hints.length) {
          const item = document.createElement("div");
          item.className = "hint-item";
          item.innerHTML = `<strong>Hint ${idx + 1}:</strong> ${formatInline(prob.hints[idx])}`;
          box.appendChild(item);
          idx++;
          if (idx >= prob.hints.length) { hintBtn.disabled = true; hintBtn.textContent = "All Hints Shown"; }
          else { hintBtn.textContent = `Show Hint (${idx + 1}/${prob.hints.length})`; }
        }
      });
    }
    return card;
  }

  function startTimedOaSession() {
    if (timedOa.timerId) clearInterval(timedOa.timerId);
    const unlocked = getOaProblems().filter(p => isUnitUnlockedForOa(p.unitNumber));
    const pool = unlocked.length >= 2 ? unlocked : getOaProblems();
    const easies = pool.filter(p => p.difficulty === "Easy");
    const mediums = pool.filter(p => p.difficulty === "Medium");
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];

    let selected = [];
    if (easies.length > 0 && mediums.length > 0) {
      selected = [pick(easies), pick(mediums)];
    } else {
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      selected = shuffled.slice(0, 2);
    }

    timedOa = {
      active: true,
      problems: selected,
      activeIdx: 0,
      secondsLeft: 45 * 60,
      timerId: null,
      results: {},
      finishedReport: null
    };

    timedOa.timerId = setInterval(() => {
      timedOa.secondsLeft--;
      const pill = document.getElementById("oaTimerDisplay");
      if (pill) pill.textContent = formatMmSs(Math.max(0, timedOa.secondsLeft));
      if (timedOa.secondsLeft <= 0) {
        finishTimedOa();
      }
    }, 1000);

    clearConsole();
    renderOaView();
    if (selected[0]) loadChallengeIntoTerminal({ ...selected[0], engine: "java" }, true);
  }

  function finishTimedOa() {
    if (timedOa.timerId) clearInterval(timedOa.timerId);
    timedOa.timerId = null;
    timedOa.active = false;
    const elapsed = 45 * 60 - Math.max(0, timedOa.secondsLeft);
    const passedCount = timedOa.problems.filter(p => timedOa.results[p.id]?.passed).length;
    const summary = `${passedCount}/${timedOa.problems.length} passed in ${formatMmSs(elapsed)}`;
    timedOa.finishedReport = {
      passedCount,
      total: timedOa.problems.length,
      elapsedText: formatMmSs(elapsed),
      details: timedOa.problems.map(p => ({
        title: p.title,
        difficulty: p.difficulty,
        passed: Boolean(timedOa.results[p.id]?.passed),
        testSummary: timedOa.results[p.id]?.summary || "Not submitted"
      }))
    };
    state.oaTimedBest = summary;
    saveState();
    renderOaView();
  }

  function formatMmSs(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function createTimedOaBanner() {
    const el = document.createElement("section");
    el.className = "timed-oa-banner";
    if (timedOa.finishedReport) {
      const r = timedOa.finishedReport;
      el.innerHTML = `
        <div class="challenge-header">
          <div>
            <div class="section-kicker">Timed OA Score Report</div>
            <h2 class="section-title" style="margin:0;">${r.passedCount} / ${r.total} Problems Passed &middot; Time Used: ${r.elapsedText}</h2>
          </div>
          <button type="button" class="btn-sm" id="dismissOaReportBtn">Dismiss</button>
        </div>
        <div class="checkpoint-list">
          ${r.details.map(d => `
            <div class="checkpoint-row">
              <span><strong>${escapeHtml(d.title)}</strong> (${d.difficulty}) — ${escapeHtml(d.testSummary)}</span>
              <span class="status-chip ${d.passed ? "online" : ""}">${d.passed ? `${svgIcon("check", 12)} PASS` : "Incomplete"}</span>
            </div>
          `).join("")}
        </div>
      `;
      el.querySelector("#dismissOaReportBtn").addEventListener("click", () => {
        timedOa.finishedReport = null;
        renderOaView();
      });
      return el;
    }

    const activeP = timedOa.problems[timedOa.activeIdx];
    el.innerHTML = `
      <div class="challenge-header" style="margin-bottom:12px;">
        <div>
          <div class="section-kicker">Timed OA Simulator (Hints Disabled)</div>
          <h2 class="section-title" style="margin:0;">2-Problem Assessment</h2>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="oa-timer-pill" id="oaTimerDisplay">${formatMmSs(timedOa.secondsLeft)}</span>
          <button type="button" class="btn-sm btn-sm-primary" id="finishOaBtn">Finish &amp; Score OA</button>
        </div>
      </div>
      <div class="labs-tabs" style="margin-bottom:12px;">
        ${timedOa.problems.map((p, i) => `
          <button type="button" class="lab-tab ${i === timedOa.activeIdx ? "active" : ""} ${timedOa.results[p.id]?.passed ? "solved" : ""}" data-oa-idx="${i}">
            ${timedOa.results[p.id]?.passed ? svgIcon("check", 13) : ""}<span>Problem ${i + 1}: ${escapeHtml(p.title)} (${p.difficulty})</span>
          </button>
        `).join("")}
      </div>
      <div id="timedOaProblemHost"></div>
    `;

    el.querySelector("#finishOaBtn").addEventListener("click", finishTimedOa);
    el.querySelectorAll("[data-oa-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        timedOa.activeIdx = Number(btn.dataset.oaIdx);
        clearConsole();
        renderOaView();
      });
    });

    if (activeP) {
      const host = el.querySelector("#timedOaProblemHost");
      host.appendChild(createOaProblemDetailCard(activeP, true, true));
      loadChallengeIntoTerminal({ ...activeP, engine: "java" }, false);
    }
    return el;
  }

  // --- Internship Roadmap View ---

  function renderRoadmapView() {
    const container = dom.lessonContainer;
    container.innerHTML = "";
    const javaUnits = getJavaUnits();
    const sqlUnits = getSqlUnits();

    // Phase 1: Java Units 1-8 + 14.3
    const p1Units = javaUnits.filter(u => u.number >= 1 && u.number <= 8);
    let p1Total = 0, p1Done = 0;
    p1Units.forEach(u => { const s = unitStats(u); p1Total += s.total; p1Done += s.done; });
    const l143 = javaUnits.find(u => u.number === 14)?.lessons.find(l => l.id === "u14-l3");
    if (l143) {
      (l143.questions || []).forEach(q => { p1Total++; if (state.answeredQuestions[q.id]?.correct) p1Done++; });
      getLessonChallenges(l143).forEach(c => { p1Total++; if (state.solvedChallenges[c.id]) p1Done++; });
    }
    const p1Pct = p1Total ? Math.round((p1Done / p1Total) * 100) : 0;

    // Phase 2: Java 9-13, 16 + OA + SQL 1-4
    const p2Units = javaUnits.filter(u => [9, 10, 11, 12, 13, 14, 15, 16].includes(u.number));
    let p2Total = 0, p2Done = 0;
    p2Units.forEach(u => { const s = unitStats(u); p2Total += s.total; p2Done += s.done; });
    sqlUnits.forEach(u => { const s = unitStats(u); p2Total += s.total; p2Done += s.done; });
    getOaProblems().forEach(p => { p2Total++; if (state.solvedChallenges[p.id]) p2Done++; });
    const p2Pct = p2Total ? Math.round((p2Done / p2Total) * 100) : 0;

    const projectItems = [
      { id: "proj1-api", label: "Project 1 (Java + Spring Boot + PostgreSQL + Docker + AWS): REST CRUD + DTOs + Bean Validation" },
      { id: "proj1-migrations", label: "Project 1: Flyway/Liquibase schema migrations + indexed SQL queries (zero N+1)" },
      { id: "proj1-tests", label: "Project 1: JUnit 5 + Mockito unit & integration tests (>80% service coverage)" },
      { id: "proj1-cicd", label: "Project 1: GitHub Actions CI pipeline + Dockerfile + README architecture diagram" },
      { id: "proj2-core", label: "Project 2 (Track-Specific: Full-Stack/AI or Systems/K8s): Core MVP deployed & documented" },
      { id: "proj2-tests", label: "Project 2: Automated tests + CI workflow + live demo/screenshots + README trade-offs" }
    ];

    const recruitItems = [
      { id: "rec-grad", label: "Resume lists exact graduation month/year & GPA (if >= 3.0)" },
      { id: "rec-bullets", label: "Every project/experience bullet uses Action + Tech + Measurable Impact" },
      { id: "rec-star", label: "Drafted 5 STAR stories (Bug Debug, Tech Tradeoff, End-to-End Build, Teamwork, Tight Deadline)" },
      { id: "rec-aug", label: "Apply early (Aug–Oct recruiting wave) with tailored resume & referrals" }
    ];

    const header = document.createElement("section");
    header.className = "lesson-header-card";
    header.innerHTML = `
      <div class="breadcrumb">
        <span>Internship Prep Roadmap</span>
        <span class="j21-badge">Synced Live</span>
      </div>
      <h1 class="lesson-title">SWE Internship Readiness Tracker</h1>
      <p class="lesson-summary">Automatically tracks your Java 21, OA / LeetCode, and SQL Mastery progress alongside your portfolio projects and recruiting pipeline.</p>
    `;
    container.appendChild(header);

    const grid = document.createElement("div");
    grid.className = "roadmap-grid";

    // Phase 1 Card
    grid.innerHTML += `
      <section class="roadmap-phase-card" id="rm-p1">
        <div class="roadmap-phase-head">
          <div>
            <div class="section-kicker">Phase 1</div>
            <h2 class="section-title" style="margin:0;">Java Core, OOP, Recursion &amp; Testing (Units 1–8 + 14.3)</h2>
          </div>
          <span class="status-chip ${p1Pct >= 80 ? "online" : ""}">${p1Pct}% (${p1Done}/${p1Total})</span>
        </div>
        <div class="mastery-bar-track"><div class="mastery-bar-fill" style="width:${p1Pct}%"></div></div>
        <p style="margin:10px 0 0;font-size:0.86rem;color:var(--text-muted);">Master primitives, pass-by-value parameters, arrays/sorting, encapsulation, polymorphism, recursion, and stack-trace debugging.</p>
      </section>

      <section class="roadmap-phase-card" id="rm-p2">
        <div class="roadmap-phase-head">
          <div>
            <div class="section-kicker">Phase 2</div>
            <h2 class="section-title" style="margin:0;">Data Structures, Graphs/DP, Timed OAs &amp; SQL Mastery</h2>
          </div>
          <span class="status-chip ${p2Pct >= 80 ? "online" : ""}">${p2Pct}% (${p2Done}/${p2Total})</span>
        </div>
        <div class="mastery-bar-track"><div class="mastery-bar-fill" style="width:${p2Pct}%"></div></div>
        <p style="margin:10px 0 0;font-size:0.86rem;color:var(--text-muted);">Covers Java Units 9–16, all ${getOaProblems().length} OA Arena problems, and all 4 SQL Mastery units (joins, CTEs, window functions, indexes).</p>
      </section>
    `;

    // Phase 3 Card
    const p3Card = document.createElement("section");
    p3Card.className = "roadmap-phase-card";
    p3Card.id = "rm-p3";
    p3Card.innerHTML = `
      <div class="roadmap-phase-head">
        <div>
          <div class="section-kicker">Phase 3</div>
          <h2 class="section-title" style="margin:0;">Portfolio Projects Checklist</h2>
        </div>
        <span class="status-chip" id="p3CountChip"></span>
      </div>
      <div class="roadmap-checklist" id="p3Checklist"></div>
    `;
    const p3List = p3Card.querySelector("#p3Checklist");
    projectItems.forEach(item => p3List.appendChild(createRoadmapCheckbox(item)));
    grid.appendChild(p3Card);

    // Phase 4 Card (Resume + Application Tracker)
    const p4Card = document.createElement("section");
    p4Card.className = "roadmap-phase-card";
    p4Card.id = "rm-p4";
    p4Card.innerHTML = `
      <div class="roadmap-phase-head">
        <div>
          <div class="section-kicker">Phase 4</div>
          <h2 class="section-title" style="margin:0;">Recruiting Execution (Aug–Oct) &amp; Application Tracker</h2>
        </div>
        <button type="button" class="btn-sm btn-sm-primary" id="addAppRowBtn">${svgIcon("plus", 13)}<span>Add Application</span></button>
      </div>
      <div class="roadmap-checklist" id="p4Checklist" style="margin-bottom:16px;"></div>
      <div class="table-scroll-wrap">
        <table class="concept-table app-tracker-table">
          <thead>
            <tr><th>Company</th><th>Role</th><th>Status</th><th>Notes / Next Step</th><th></th></tr>
          </thead>
          <tbody id="appTrackerBody"></tbody>
        </table>
      </div>
    `;
    const p4List = p4Card.querySelector("#p4Checklist");
    recruitItems.forEach(item => p4List.appendChild(createRoadmapCheckbox(item)));
    grid.appendChild(p4Card);

    container.appendChild(grid);
    updateP3Chip(projectItems);
    renderApplicationTracker(p4Card.querySelector("#appTrackerBody"));

    p4Card.querySelector("#addAppRowBtn").addEventListener("click", () => {
      state.applications.push({ company: "", role: "SWE Intern", status: "To Apply", notes: "" });
      saveState();
      renderApplicationTracker(p4Card.querySelector("#appTrackerBody"));
    });
  }

  function createRoadmapCheckbox(item) {
    const label = document.createElement("label");
    label.className = "roadmap-check-item";
    const checked = Boolean(state.roadmapChecks[item.id]);
    label.innerHTML = `<input type="checkbox" ${checked ? "checked" : ""} /><span>${escapeHtml(item.label)}</span>`;
    label.querySelector("input").addEventListener("change", e => {
      state.roadmapChecks[item.id] = e.target.checked;
      saveState();
      const chip = document.getElementById("p3CountChip");
      if (chip) {
        const p3Checks = document.querySelectorAll("#p3Checklist input:checked").length;
        const p3All = document.querySelectorAll("#p3Checklist input").length;
        chip.textContent = `${p3Checks}/${p3All} complete`;
      }
    });
    return label;
  }

  function updateP3Chip(projectItems) {
    const chip = document.getElementById("p3CountChip");
    if (!chip) return;
    const done = projectItems.filter(i => state.roadmapChecks[i.id]).length;
    chip.textContent = `${done}/${projectItems.length} complete`;
  }

  function renderApplicationTracker(tbody) {
    if (!tbody) return;
    tbody.innerHTML = "";
    const statuses = ["To Apply", "Applied", "OA Received", "Interview", "Offer", "Archived"];
    state.applications.forEach((row, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><input type="text" data-field="company" value="${escapeHtml(row.company)}" placeholder="Company..." /></td>
        <td><input type="text" data-field="role" value="${escapeHtml(row.role)}" placeholder="Role..." /></td>
        <td>
          <select data-field="status">
            ${statuses.map(s => `<option value="${s}" ${row.status === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </td>
        <td><input type="text" data-field="notes" value="${escapeHtml(row.notes)}" placeholder="Referral / OA due date..." /></td>
        <td><button type="button" class="mini-btn" title="Remove row">${svgIcon("x", 13)}</button></td>
      `;
      tr.querySelectorAll("input, select").forEach(inp => {
        inp.addEventListener("change", () => {
          state.applications[idx][inp.dataset.field] = inp.value;
          saveState();
        });
      });
      tr.querySelector("button").addEventListener("click", () => {
        state.applications.splice(idx, 1);
        saveState();
        renderApplicationTracker(tbody);
      });
      tbody.appendChild(tr);
    });
  }

  // --- Lesson Components (Stepper, Examples, Questions, Tabbed Labs) ---

  function createStepperWidget(stepper) {
    let stepIdx = 0;
    const card = document.createElement("div");
    card.className = "stepper-card";
    const lines = stepper.code.split("\n");
    card.innerHTML = `
      <div class="stepper-head">
        <div><strong style="font-size:0.88rem;">Interactive Trace: ${formatInline(stepper.title)}</strong></div>
        <div class="stepper-controls">
          <button type="button" class="btn-sm step-reset-btn">Reset</button>
          <button type="button" class="btn-sm step-prev-btn">${svgIcon("arrowLeft", 13)}<span>Prev</span></button>
          <span class="step-counter" style="font-size:0.77rem;font-weight:600;padding:0 4px;"></span>
          <button type="button" class="btn-sm btn-sm-primary step-next-btn"><span>Next</span>${svgIcon("arrowRight", 13)}</button>
        </div>
      </div>
      <div class="stepper-grid">
        <div class="stepper-code"></div>
        <div class="stepper-state">
          <div>
            <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:#94a3b8;margin-bottom:6px;">Variables / Memory</div>
            <div class="stepper-vars"></div>
          </div>
          <div class="stepper-note"></div>
          <div>
            <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:#94a3b8;margin-bottom:4px;">Console Output</div>
            <div class="stepper-out"></div>
          </div>
        </div>
      </div>
    `;

    const codeBox = card.querySelector(".stepper-code");
    const varsBox = card.querySelector(".stepper-vars");
    const noteBox = card.querySelector(".stepper-note");
    const outBox = card.querySelector(".stepper-out");
    const counter = card.querySelector(".step-counter");
    const prevBtn = card.querySelector(".step-prev-btn");
    const nextBtn = card.querySelector(".step-next-btn");
    const resetBtn = card.querySelector(".step-reset-btn");

    function renderStep() {
      const step = stepper.steps[stepIdx];
      counter.textContent = `${stepIdx + 1} / ${stepper.steps.length}`;
      prevBtn.disabled = stepIdx === 0;
      nextBtn.disabled = stepIdx === stepper.steps.length - 1;
      codeBox.innerHTML = lines.map((ln, idx) => {
        const lineNum = idx + 1;
        const active = step.line === lineNum ? " active-line" : "";
        return `<div class="stepper-line${active}"><span class="stepper-ln">${lineNum}</span><span>${highlightJava(ln) || " "}</span></div>`;
      }).join("");
      const entries = Object.entries(step.vars || {});
      varsBox.innerHTML = entries.length
        ? entries.map(([k, v]) => `<div class="var-chip"><span>${escapeHtml(k)} = </span><strong>${escapeHtml(v)}</strong></div>`).join("")
        : `<span style="color:#64748b;font-size:0.78rem;">No local variables yet</span>`;
      noteBox.innerHTML = formatInline(step.note || "");
      outBox.textContent = step.output ? step.output : "(no output yet)";
    }

    prevBtn.addEventListener("click", () => { if (stepIdx > 0) { stepIdx--; renderStep(); } });
    nextBtn.addEventListener("click", () => { if (stepIdx < stepper.steps.length - 1) { stepIdx++; renderStep(); } });
    resetBtn.addEventListener("click", () => { stepIdx = 0; renderStep(); });
    renderStep();
    return card;
  }

  function createExampleCard(ex, idx, isSql) {
    const card = document.createElement("div");
    card.className = "example-card";
    card.innerHTML = `
      <div class="example-head">
        <strong>Example ${idx + 1}: ${formatInline(ex.title)}</strong>
        <button type="button" class="btn-sm btn-sm-primary load-ex-btn"><span>Load in Terminal</span>${svgIcon("arrowUpRight", 13)}</button>
      </div>
      <pre class="code-block"><code>${isSql ? highlightSql(ex.code) : highlightJava(ex.code)}</code></pre>
      <div class="predict-box">
        <div class="predict-prompt">${formatInline(ex.predictPrompt || "Predict the output before revealing:")}</div>
        <div class="predict-controls">
          <input type="text" class="predict-input" placeholder="Jot down what you expect..." />
          <button type="button" class="btn-sm reveal-ex-btn">Show Output &amp; Walkthrough</button>
        </div>
        <div class="predict-reveal hidden">
          <strong>Output:</strong>
          <pre>${escapeHtml(ex.expectedOutput)}</pre>
          <div>${formatInline(ex.explanation)}</div>
        </div>
      </div>
    `;
    card.querySelector(".load-ex-btn").addEventListener("click", () => loadPlaygroundExample(ex, isSql));
    const revealBtn = card.querySelector(".reveal-ex-btn");
    const revealBox = card.querySelector(".predict-reveal");
    revealBtn.addEventListener("click", () => {
      const wasHidden = revealBox.classList.contains("hidden");
      revealBox.classList.toggle("hidden", !wasHidden);
      revealBtn.textContent = wasHidden ? "Hide Output" : "Show Output & Walkthrough";
    });
    return card;
  }

  function createQuestionCard(q, num) {
    const card = document.createElement("div");
    const saved = state.answeredQuestions[q.id];
    card.className = "question-card" + (saved ? (saved.correct ? " answered-correct" : " answered-wrong") : "");

    const typeLabel = q.type === "blank" ? "Fill in the Blank" : "Multiple Choice";
    const priorPill = q.buildsOn ? `<span class="prior-link-pill">${escapeHtml(q.buildsOn)}</span>` : "";
    const isSql = state.mode === "sql";

    card.innerHTML = `
      <div class="question-meta">
        <div class="question-pills">
          <span class="question-type-pill">Q${num} &middot; ${typeLabel}</span>
          ${priorPill}
        </div>
        <span class="question-status-label">${saved?.correct ? `${svgIcon("check", 12)} Mastered` : "Unanswered"}</span>
      </div>
      <div class="question-prompt">${formatInline(q.prompt)}</div>
      ${q.code ? `<pre class="code-block" style="border-radius:8px;margin-bottom:12px;"><code>${isSql ? highlightSql(q.code) : highlightJava(q.code)}</code></pre>` : ""}
      <div class="question-interactive"></div>
      <div class="feedback-box hidden"></div>
      <div class="recall-actions-row">
        <span>${saved?.needsReview ? "Added to Due Today Review" : ""}</span>
        <button type="button" class="link-btn flag-review-btn">${state.flaggedQuestions[q.id] ? `${svgIcon("bookmarkFilled", 13)}<span>Saved in Review</span>` : `${svgIcon("bookmark", 13)}<span>Save for Review</span>`}</button>
      </div>
    `;

    const interactive = card.querySelector(".question-interactive");
    const feedback = card.querySelector(".feedback-box");
    const flagBtn = card.querySelector(".flag-review-btn");

    flagBtn.addEventListener("click", () => {
      const flagged = Boolean(state.flaggedQuestions[q.id]);
      if (flagged) {
        delete state.flaggedQuestions[q.id];
      } else {
        state.flaggedQuestions[q.id] = true;
        state.srs[q.id] = { intervalDays: 0, nextDueAt: Date.now() };
      }
      saveState();
      flagBtn.innerHTML = state.flaggedQuestions[q.id]
        ? `${svgIcon("bookmarkFilled", 13)}<span>Saved in Review</span>`
        : `${svgIcon("bookmark", 13)}<span>Save for Review</span>`;
      computeProgress();
    });

    function showFeedback(isCorrect, message) {
      feedback.classList.remove("hidden", "correct", "wrong");
      feedback.classList.add(isCorrect ? "correct" : "wrong");
      feedback.innerHTML = `<strong>${isCorrect ? "Correct!" : "Not quite:"}</strong> ${formatInline(message)}`;
      card.classList.remove("answered-correct", "answered-wrong");
      card.classList.add(isCorrect ? "answered-correct" : "answered-wrong");
      card.querySelector(".question-status-label").innerHTML = isCorrect ? `${svgIcon("check", 12)} Mastered` : "Review Needed";
      if (!isCorrect) {
        state.flaggedQuestions[q.id] = true;
        state.srs[q.id] = { intervalDays: 0, nextDueAt: Date.now() };
        flagBtn.innerHTML = `${svgIcon("bookmarkFilled", 13)}<span>Saved in Review</span>`;
      } else if (state.flaggedQuestions[q.id]) {
        delete state.flaggedQuestions[q.id];
        state.srs[q.id] = { intervalDays: 3, nextDueAt: Date.now() + 3 * DAY_MS };
        flagBtn.innerHTML = `${svgIcon("bookmark", 13)}<span>Save for Review</span>`;
      }
      saveState();
      renderSidebar();
      computeProgress();
    }

    if (q.type === "blank") {
      const row = document.createElement("div");
      row.className = "blank-row";
      const input = document.createElement("input");
      input.type = "text";
      input.className = "blank-input";
      input.placeholder = q.placeholder || "Type your answer...";
      if (saved && saved.selected != null) input.value = saved.selected;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-sm btn-sm-primary";
      btn.textContent = "Check";

      const checkBlank = () => {
        const val = input.value.trim();
        const accepted = (q.acceptedAnswers || [q.answer]).map(a => String(a).trim());
        const normalize = s => (q.caseSensitive === false ? s.toLowerCase() : s).replace(/\s+/g, " ");
        const isCorrect = accepted.some(a => normalize(a) === normalize(val));
        state.answeredQuestions[q.id] = { selected: val, correct: isCorrect, needsReview: !isCorrect };
        showFeedback(isCorrect, q.explanation + (isCorrect ? "" : ` Expected: \`${accepted[0]}\``));
      };
      btn.addEventListener("click", checkBlank);
      input.addEventListener("keydown", e => { if (e.key === "Enter") checkBlank(); });
      row.appendChild(input);
      row.appendChild(btn);
      interactive.appendChild(row);
    } else {
      const list = document.createElement("div");
      list.className = "options-list";
      const letters = ["A", "B", "C", "D", "E"];
      q.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-btn";
        if (saved && saved.selected === idx) {
          btn.classList.add(idx === q.answerIndex ? "selected-correct" : "selected-wrong");
        }
        btn.innerHTML = `<span class="option-letter">${letters[idx]}.</span><span>${formatInline(opt)}</span>`;
        btn.addEventListener("click", () => {
          list.querySelectorAll(".option-btn").forEach(b => b.classList.remove("selected-correct", "selected-wrong"));
          const isCorrect = idx === q.answerIndex;
          btn.classList.add(isCorrect ? "selected-correct" : "selected-wrong");
          state.answeredQuestions[q.id] = { selected: idx, correct: isCorrect, needsReview: !isCorrect };
          const why = (q.optionExplanations && q.optionExplanations[idx]) || q.explanation;
          showFeedback(isCorrect, why);
        });
        list.appendChild(btn);
      });
      interactive.appendChild(list);
    }

    if (saved) {
      feedback.classList.remove("hidden");
      feedback.classList.add(saved.correct ? "correct" : "wrong");
      const msg = q.type === "blank"
        ? q.explanation
        : (q.optionExplanations && q.optionExplanations[saved.selected]) || q.explanation;
      feedback.innerHTML = `<strong>${saved.correct ? "Correct!" : "Review:"}</strong> ${formatInline(msg)}`;
    }
    return card;
  }

  function createLabsSection(ownerId, labs, headingTitle, isSql) {
    const sec = document.createElement("section");
    sec.className = "labs-section";
    let activeIdx = activeLabIndexByLesson[ownerId] || 0;
    if (activeIdx >= labs.length) activeIdx = 0;

    sec.innerHTML = `
      <div class="section-kicker">Hands-On Practice</div>
      <h2 class="section-title" style="margin-bottom:12px;">${escapeHtml(headingTitle)} (${labs.length})</h2>
      <div class="labs-tabs"></div>
      <div class="lab-card-host"></div>
    `;
    const tabsEl = sec.querySelector(".labs-tabs");
    const hostEl = sec.querySelector(".lab-card-host");

    function renderSelectedLab(shouldFocusEditor) {
      activeLabIndexByLesson[ownerId] = activeIdx;
      tabsEl.innerHTML = "";
      labs.forEach((ch, idx) => {
        const solved = Boolean(state.solvedChallenges[ch.id]);
        const tab = document.createElement("button");
        tab.type = "button";
        tab.className = "lab-tab" + (idx === activeIdx ? " active" : "") + (solved ? " solved" : "");
        tab.innerHTML = `${solved ? svgIcon("check", 13) : ""}<span>Lab ${idx + 1}: ${escapeHtml(stripBackticks(ch.shortTitle || ch.title))}</span>`;
        tab.addEventListener("click", () => {
          activeIdx = idx;
          clearConsole();
          renderSelectedLab(true);
        });
        tabsEl.appendChild(tab);
      });

      const currentCh = { ...labs[activeIdx], engine: isSql ? "sql" : "java" };
      hostEl.innerHTML = "";
      hostEl.appendChild(createChallengeCard(currentCh));
      loadChallengeIntoTerminal(currentCh, false);
      if (shouldFocusEditor) {
        dom.terminalPane.classList.remove("hidden-pane");
        dom.codeEditor.focus();
      }
    }

    renderSelectedLab(false);
    return sec;
  }

  function createChallengeCard(ch) {
    const solved = Boolean(state.solvedChallenges[ch.id]);
    const card = document.createElement("div");
    card.className = "challenge-card" + (solved ? " solved" : "");
    card.id = `challenge-card-${ch.id}`;

    card.innerHTML = `
      <div class="challenge-header">
        <div>
          <h3 style="margin:0 0 2px;font-size:1.03rem;">${formatInline(ch.title)}</h3>
          ${ch.buildsOn ? `<span class="prior-link-pill">${escapeHtml(ch.buildsOn)}</span>` : ""}
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="status-chip ${solved ? "online" : ""}" id="card-status-${ch.id}">${solved ? `${svgIcon("check", 12)} Tests Passed` : "Not Solved"}</span>
          <button type="button" class="btn-sm btn-sm-primary focus-terminal-btn"><span>Open in Terminal</span>${svgIcon("arrowUpRight", 13)}</button>
        </div>
      </div>
      <div class="concept-body">${ch.promptHtml}</div>
      ${
        ch.hints && ch.hints.length > 0
          ? `<div class="hints-area" style="margin-top:10px;">
              <button type="button" class="btn-sm show-hint-btn">Show Hint (1/${ch.hints.length})</button>
              <div class="hints-box"></div>
            </div>`
          : ""
      }
    `;
    wrapTables(card);

    card.querySelector(".focus-terminal-btn").addEventListener("click", () => {
      dom.terminalPane.classList.remove("hidden-pane");
      loadChallengeIntoTerminal(ch, false);
      dom.codeEditor.focus();
    });

    if (ch.hints && ch.hints.length > 0) {
      let hintIdx = 0;
      const hintBtn = card.querySelector(".show-hint-btn");
      const hintsBox = card.querySelector(".hints-box");
      if (state.blindRecall) hintBtn.classList.add("hidden");
      hintBtn.addEventListener("click", () => {
        if (hintIdx < ch.hints.length) {
          const item = document.createElement("div");
          item.className = "hint-item";
          item.innerHTML = `<strong>Hint ${hintIdx + 1}:</strong> ${formatInline(ch.hints[hintIdx])}`;
          hintsBox.appendChild(item);
          hintIdx++;
          if (hintIdx >= ch.hints.length) { hintBtn.disabled = true; hintBtn.textContent = "All Hints Shown"; }
          else { hintBtn.textContent = `Show Hint (${hintIdx + 1}/${ch.hints.length})`; }
        }
      });
    }
    return card;
  }

  function createFooterNav(units, currentItemId) {
    const seq = getFlatSequence(units);
    const idx = seq.findIndex(x => x.itemId === currentItemId);
    const nav = document.createElement("div");
    nav.className = "lesson-footer-nav";
    const prev = idx > 0 ? seq[idx - 1] : null;
    const next = idx >= 0 && idx < seq.length - 1 ? seq[idx + 1] : null;

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "topbar-btn";
    prevBtn.disabled = !prev;
    prevBtn.innerHTML = prev ? `${svgIcon("arrowLeft", 14)}<span>${escapeHtml(prev.label)}</span>` : "<span>Start of Track</span>";
    if (prev) prevBtn.addEventListener("click", () => navigateTo(prev.unitId, prev.itemId));

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "topbar-btn topbar-btn-primary";
    nextBtn.disabled = !next;
    nextBtn.innerHTML = next ? `<span>Next: ${escapeHtml(next.label)}</span>${svgIcon("arrowRight", 14)}` : `<span>Track Complete</span>${svgIcon("check", 14)}`;
    if (next) nextBtn.addEventListener("click", () => navigateTo(next.unitId, next.itemId));

    nav.appendChild(prevBtn);
    nav.appendChild(nextBtn);
    return nav;
  }

  // --- Terminal, Editor, SQL Schema & Runner ---

  function syncEditorVisuals() {
    const code = dom.codeEditor.value || "";
    const caret = dom.codeEditor.selectionStart || 0;
    const isSql = state.mode === "sql" || currentLoadedChallenge?.engine === "sql";
    const lines = code.split("\n");
    const activeLineIdx = code.slice(0, caret).split("\n").length - 1;

    dom.editorLineNumbers.innerHTML = lines
      .map((_, i) => `<div class="ln-row${i === activeLineIdx ? " active" : ""}">${i + 1}</div>`)
      .join("");

    const matchSet = findMatchingBrackets(code, caret);
    const highlighted = isSql ? highlightSql(code, matchSet) : highlightJava(code, matchSet);
    dom.codeHighlightLayer.innerHTML = highlighted + (code.endsWith("\n") ? " " : "");

    if (dom.activeLineBand) {
      dom.activeLineBand.style.top = `${12 + activeLineIdx * 21 - dom.codeEditor.scrollTop}px`;
    }
    dom.codeHighlightLayer.scrollTop = dom.codeEditor.scrollTop;
    dom.codeHighlightLayer.scrollLeft = dom.codeEditor.scrollLeft;
    dom.editorLineNumbers.scrollTop = dom.codeEditor.scrollTop;
  }

  function updateLineNumbers() {
    syncEditorVisuals();
  }

  function setConsoleCollapsed(collapsed) {
    dom.consolePanel.classList.toggle("collapsed-console", collapsed);
    if (dom.toggleConsoleDrawerBtn) {
      dom.toggleConsoleDrawerBtn.innerHTML = `${svgIcon(collapsed ? "chevronUp" : "chevronDown", 12)}<span>Output</span>`;
    }
  }

  function clearConsole() {
    setConsoleCollapsed(false);
    dom.consoleOutput.textContent = state.mode === "sql"
      ? 'Press "Run SQL" (or Ctrl+Enter) to execute against the in-browser SQLite database.'
      : 'Press "Run" (or Ctrl+Enter) to compile and execute Java 21 code.';
    dom.consoleOutput.classList.remove("is-error");
    dom.sqlResultWrap.innerHTML = "";
    dom.sqlResultWrap.classList.add("hidden");
    dom.testResultsPanel.innerHTML = "";
    dom.testResultsPanel.classList.add("hidden");
    dom.consoleCmd.textContent = state.mode === "sql"
      ? "sqlite> -- SQLite In-Browser Engine"
      : "$ javac --release 21 Main.java && java Main";
    dom.execMeta.textContent = state.mode === "sql" ? "SQLite Ready" : "javac --release 21";
  }

  function loadPlaygroundExample(ex, isSql) {
    currentLoadedChallenge = isSql ? { id: null, engine: "sql", seedSql: ex.seedSql || DEFAULT_SQL_SEED } : null;
    dom.terminalPane.classList.remove("hidden-pane");
    dom.terminalContextLabel.textContent = `Example: ${stripBackticks(ex.title)}`;
    dom.activeChallengeBanner.classList.add("hidden");
    dom.runTestsBtn.classList.add("hidden");
    dom.codeEditor.value = ex.code;
    if (!isSql) {
      dom.stdinInput.value = ex.stdin || "";
      if (ex.stdin) { dom.stdinInput.classList.remove("hidden"); dom.stdinChevron.textContent = "Hide"; }
    } else {
      renderSqlSchema(ex.seedSql || DEFAULT_SQL_SEED);
    }
    updateLineNumbers();
    clearConsole();
  }

  function loadChallengeIntoTerminal(ch, forceResetToStarter) {
    currentLoadedChallenge = ch;
    const isSql = ch.engine === "sql";
    dom.terminalContextLabel.textContent = stripBackticks(ch.title);
    dom.activeChallengeBanner.classList.remove("hidden");
    dom.activeChallengeTitle.textContent = stripBackticks(ch.title);
    dom.activeChallengeGoal.textContent = stripBackticks(ch.shortGoal || "Complete the solution and click Check Tests.");
    updateChallengeBannerStatus();

    const saved = state.savedCode[ch.id];
    dom.codeEditor.value = forceResetToStarter
      ? (ch.starterCode || (isSql ? "" : DEFAULT_PLAYGROUND_CODE))
      : (saved != null ? saved : (ch.starterCode || (isSql ? "" : DEFAULT_PLAYGROUND_CODE)));

    if (isSql) {
      renderSqlSchema(ch.seedSql || DEFAULT_SQL_SEED);
      dom.runTestsBtn.classList.toggle("hidden", !ch.expectedSql);
    } else {
      dom.stdinInput.value = ch.defaultStdin || "";
      if (ch.defaultStdin) { dom.stdinInput.classList.remove("hidden"); dom.stdinChevron.textContent = "Hide"; }
      const hasTests = (ch.testCases && ch.testCases.length > 0) || Boolean(ch.testHarness);
      dom.runTestsBtn.classList.toggle("hidden", !hasTests);
    }
    updateLineNumbers();
  }

  function renderSqlSchema(seedSql) {
    if (!window.SQLiteMini) return;
    try {
      const schema = window.SQLiteMini.inspectSchema(seedSql);
      dom.sqlSchemaBody.innerHTML = schema.tables.map(t => {
        const colsStr = t.columns.map(c => `${c.name} (${c.type})`).join(", ");
        const sampleRows = t.rows.slice(0, 3).map(r => {
          const vals = t.columns.map(c => {
            const v = r[c.name.toLowerCase()];
            return v === null ? "NULL" : String(v);
          });
          return `<tr>${vals.map(v => `<td>${escapeHtml(v)}</td>`).join("")}</tr>`;
        }).join("");
        return `
          <div class="schema-table-card">
            <div class="schema-table-head">
              <span>${escapeHtml(t.name)}</span>
              <span>${t.rowCount} rows</span>
            </div>
            <div class="schema-cols">${escapeHtml(colsStr)}</div>
            <div class="sql-result-wrap" style="margin-top:6px;">
              <table class="sql-result-table">
                <thead><tr>${t.columns.map(c => `<th>${escapeHtml(c.name)}</th>`).join("")}</tr></thead>
                <tbody>${sampleRows}</tbody>
              </table>
            </div>
          </div>
        `;
      }).join("");
    } catch (_) {
      dom.sqlSchemaBody.innerHTML = "";
    }
  }

  function updateChallengeBannerStatus() {
    if (!currentLoadedChallenge || !currentLoadedChallenge.id) return;
    const solved = Boolean(state.solvedChallenges[currentLoadedChallenge.id]);
    dom.activeChallengeStatus.innerHTML = solved ? `${svgIcon("check", 12)} Passed` : "Not Tested";
    dom.activeChallengeStatus.className = "challenge-status-pill" + (solved ? " passed" : "");
    const cardStatus = document.getElementById(`card-status-${currentLoadedChallenge.id}`);
    const cardEl = document.getElementById(`challenge-card-${currentLoadedChallenge.id}`);
    if (cardStatus) {
      cardStatus.innerHTML = solved ? `${svgIcon("check", 12)} Tests Passed` : "Not Solved";
      cardStatus.className = "status-chip" + (solved ? " online" : "");
    }
    if (cardEl) cardEl.classList.toggle("solved", solved);
  }

  function renderSqlTableHtml(res) {
    if (!res || !res.columns) return "";
    const head = `<tr>${res.columns.map(c => `<th>${escapeHtml(c)}</th>`).join("")}</tr>`;
    const body = res.rows.length === 0
      ? `<tr><td colspan="${res.columns.length}" class="sql-null">(0 rows)</td></tr>`
      : res.rows.map(r => `<tr>${r.map(v => v === null ? `<td class="sql-null">NULL</td>` : `<td>${escapeHtml(String(v))}</td>`).join("")}</tr>`).join("");
    return `<table class="sql-result-table"><thead>${head}</thead><tbody>${body}</tbody></table>`;
  }

  function runSql({ withTests }) {
    const userSql = dom.codeEditor.value;
    if (!userSql.trim()) return;

    if (currentLoadedChallenge?.id) {
      state.savedCode[currentLoadedChallenge.id] = userSql;
      saveState();
    }

    clearConsole();
    dom.consoleCmd.textContent = withTests ? "sqlite> -- Running SQL verification check" : "sqlite> " + userSql.split("\n")[0];
    const seedSql = currentLoadedChallenge?.seedSql || DEFAULT_SQL_SEED;

    try {
      if (withTests && currentLoadedChallenge?.expectedSql) {
        const res = window.SQLiteMini.verifyQuery(seedSql, userSql, currentLoadedChallenge.expectedSql, {
          orderMatters: Boolean(currentLoadedChallenge.orderMatters)
        });
        dom.sqlResultWrap.innerHTML = renderSqlTableHtml(res.actual);
        dom.sqlResultWrap.classList.remove("hidden");
        dom.execMeta.textContent = `${res.actual.rowCount} row(s) · ${res.actual.durationMs || 1} ms`;

        if (res.passed) {
          dom.consoleOutput.textContent = `PASS — Output matches expected columns and ${res.expected.rowCount} row(s)!`;
          state.solvedChallenges[currentLoadedChallenge.id] = true;
          saveState();
          renderSidebar();
          computeProgress();
          updateChallengeBannerStatus();
        } else {
          dom.consoleOutput.classList.add("is-error");
          dom.consoleOutput.textContent = !res.colsMatch
            ? `FAIL — Column mismatch.\nExpected columns: [${res.expected.columns.join(", ")}]\nActual columns:   [${res.actual.columns.join(", ")}]`
            : `FAIL — Row mismatch (Expected ${res.expected.rowCount} rows, got ${res.actual.rowCount}).`;
          dom.activeChallengeStatus.textContent = "Failed Tests";
          dom.activeChallengeStatus.className = "challenge-status-pill failed";
          dom.testResultsPanel.classList.remove("hidden");
          dom.testResultsPanel.innerHTML = `
            <div class="test-case-row fail">
              <div class="test-case-head"><span>Expected Output Preview (${res.expected.rowCount} rows)</span></div>
              <div class="sql-result-wrap">${renderSqlTableHtml(res.expected)}</div>
            </div>
          `;
        }
      } else {
        const { result } = window.SQLiteMini.runWithSeed(seedSql, userSql);
        dom.consoleOutput.textContent = `${result.rowCount} row(s) returned`;
        dom.sqlResultWrap.innerHTML = renderSqlTableHtml(result);
        dom.sqlResultWrap.classList.remove("hidden");
        dom.execMeta.textContent = `${result.rowCount} row(s) · ${result.durationMs || 1} ms`;
      }
    } catch (err) {
      dom.consoleOutput.classList.add("is-error");
      dom.consoleOutput.textContent = `SQL Error: ${err.message}`;
      dom.execMeta.textContent = "SQL Error";
      if (withTests && currentLoadedChallenge) {
        dom.activeChallengeStatus.textContent = "SQL Error";
        dom.activeChallengeStatus.className = "challenge-status-pill failed";
      }
    }
  }

  async function runJava({ withTests }) {
    if (state.mode === "sql" || currentLoadedChallenge?.engine === "sql") {
      runSql({ withTests });
      return;
    }

    const code = dom.codeEditor.value;
    if (!code.trim()) return;

    if (currentLoadedChallenge?.id) {
      state.savedCode[currentLoadedChallenge.id] = code;
      saveState();
    }

    dom.runCodeBtn.disabled = true;
    dom.runTestsBtn.disabled = true;
    dom.execMeta.textContent = "Compiling (javac --release 21)...";
    clearConsole();
    dom.consoleCmd.textContent = withTests
      ? "$ javac --release 21 *.java && java [test suite]"
      : "$ javac --release 21 Main.java && java Main";

    const payload = {
      code,
      stdin: dom.stdinInput.value || "",
      testCases: withTests && currentLoadedChallenge?.testCases ? currentLoadedChallenge.testCases : [],
      testHarness: withTests && currentLoadedChallenge?.testHarness ? currentLoadedChallenge.testHarness : ""
    };

    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!data.compiled) {
        dom.consoleOutput.classList.add("is-error");
        dom.consoleOutput.textContent = data.compileError || "Compilation failed.";
        dom.execMeta.textContent = `Compile error (${data.durationMs || 0} ms)`;
        if (withTests && currentLoadedChallenge) {
          dom.activeChallengeStatus.textContent = "Compile Error";
          dom.activeChallengeStatus.className = "challenge-status-pill failed";
        }
        return;
      }

      const outText = (data.stdout || "") + (data.stderr ? (data.stdout ? "\n" : "") + "[stderr]\n" + data.stderr : "");
      if (data.stderr && !data.success) dom.consoleOutput.classList.add("is-error");

      if (withTests && Array.isArray(data.testResults) && data.testResults.length > 0) {
        renderTestResults(data.testResults, data.success);
        const passedN = data.testResults.filter(t => t.passed).length;
        const summary = `${passedN}/${data.testResults.length} passed`;
        dom.consoleOutput.textContent = data.success
          ? `All ${data.testResults.length} test cases passed!`
          : `${passedN} of ${data.testResults.length} test cases passed.`;
        if (data.stderr) dom.consoleOutput.textContent += "\n\n[stderr]\n" + data.stderr;

        if (currentLoadedChallenge?.id) {
          if (timedOa.active) {
            timedOa.results[currentLoadedChallenge.id] = { passed: Boolean(data.success), summary };
          }
          if (data.success) {
            state.solvedChallenges[currentLoadedChallenge.id] = true;
            saveState();
            renderSidebar();
            computeProgress();
            updateChallengeBannerStatus();
          } else {
            dom.activeChallengeStatus.textContent = "Failed Tests";
            dom.activeChallengeStatus.className = "challenge-status-pill failed";
          }
        }
      } else {
        dom.consoleOutput.textContent = outText || "(Program finished with no output)";
      }
      dom.execMeta.textContent = `Exit ${data.exitCode} · ${data.durationMs || 0} ms`;
    } catch (err) {
      dom.consoleOutput.classList.add("is-error");
      dom.consoleOutput.textContent = "Could not reach local Java 21 backend server.\nError: " + err.message;
      dom.execMeta.textContent = "Connection error";
    } finally {
      dom.runCodeBtn.disabled = false;
      dom.runTestsBtn.disabled = false;
    }
  }

  function renderTestResults(results, allPassed) {
    dom.testResultsPanel.classList.remove("hidden");
    dom.testResultsPanel.innerHTML = "";
    results.forEach((tr, idx) => {
      const row = document.createElement("div");
      row.className = "test-case-row " + (tr.passed ? "pass" : "fail");
      row.innerHTML = `
        <div class="test-case-head">
          <span>${tr.passed ? "PASS" : "FAIL"} — ${escapeHtml(tr.name || `Test ${idx + 1}`)}</span>
        </div>
        ${
          !tr.passed
            ? `<div class="test-diff">${
                tr.stdin ? `Input:\n${escapeHtml(tr.stdin)}\n\n` : ""
              }Expected:\n${escapeHtml(tr.expected)}\n\nActual:\n${escapeHtml(tr.actual || "(empty)")}${
                tr.stderr ? `\n\nError:\n${escapeHtml(tr.stderr)}` : ""
              }</div>`
            : ""
        }
      `;
      dom.testResultsPanel.appendChild(row);
    });
    if (allPassed) {
      const banner = document.createElement("div");
      banner.className = "test-case-row pass";
      banner.innerHTML = `<div class="test-case-head">${svgIcon("checkCircle", 13)}<span>Lab Complete — Progress Saved</span></div>`;
      dom.testResultsPanel.prepend(banner);
    }
  }

  // --- Spaced Repetition & Extra Decks Modal ---

  function isCardDue(cardId, defaultDue) {
    const rec = state.srs[cardId];
    if (!rec) return defaultDue;
    return Date.now() >= rec.nextDueAt;
  }

  function buildDueDeck() {
    const deck = [];
    for (const unit of [...getJavaUnits(), ...getSqlUnits()]) {
      const visited = Boolean(state.visitedUnits[unit.id]) || state.mode === "sql";
      for (const c of (unit.flashcards || [])) {
        if (isCardDue(c.id, visited)) {
          deck.push({
            id: c.id,
            unitLabel: `Unit ${unit.number}: ${stripBackticks(unit.title)}`,
            prompt: c.front,
            answer: c.back
          });
        }
      }
      for (const lesson of unit.lessons) {
        for (const q of (lesson.questions || [])) {
          if (state.flaggedQuestions[q.id] && isCardDue(q.id, true)) {
            const ansText = q.type === "blank"
              ? (q.acceptedAnswers ? q.acceptedAnswers[0] : q.answer)
              : q.options[q.answerIndex];
            deck.push({
              id: q.id,
              unitLabel: `${lesson.code} ${stripBackticks(lesson.title)}`,
              prompt: q.prompt + (q.code ? `\n\n${q.code}` : ""),
              answer: `${ansText}\n\n${q.explanation || ""}`
            });
          }
        }
      }
    }
    const extra = getExtraDecks();
    for (const c of [...(extra.git || []), ...(extra.star || [])]) {
      if (state.srs[c.id] && isCardDue(c.id, false)) {
        deck.push({ id: c.id, unitLabel: c.unitLabel, prompt: c.front, answer: c.back, isStar: c.isStar });
      }
    }
    return deck;
  }

  function getDeckCards(deckName) {
    const extra = getExtraDecks();
    if (deckName === "git") return (extra.git || []).map(c => ({ ...c, prompt: c.front, answer: c.back }));
    if (deckName === "star") return (extra.star || []).map(c => ({ ...c, prompt: c.front, answer: c.back }));
    return buildDueDeck();
  }

  function openRecallModal() {
    activeReviewDeck = "due";
    updateDeckTabsUi();
    recallSession = { cards: getDeckCards("due"), index: 0, revealed: false };
    dom.recallModal.classList.remove("hidden");
    renderRecallCard();
  }

  function updateDeckTabsUi() {
    dom.reviewDeckTabs.querySelectorAll("[data-deck]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.deck === activeReviewDeck);
    });
  }

  function advanceSrsInterval(cardId) {
    const prev = state.srs[cardId]?.intervalDays || 0;
    const nextDays = prev === 0 ? 1 : prev === 1 ? 3 : 7;
    state.srs[cardId] = { intervalDays: nextDays, nextDueAt: Date.now() + nextDays * DAY_MS };
    return nextDays;
  }

  function renderRecallCard() {
    const body = dom.recallModalBody;
    const { cards, index, revealed } = recallSession;
    if (cards.length === 0) {
      body.innerHTML = `
        <div class="flashcard-box">
          <strong>All caught up for today!</strong>
          <p style="margin:8px 0 0;">Zero cards due right now. Try the <strong>Git &amp; Workflow</strong> or <strong>Architecture &amp; STAR</strong> tabs above, or explore new units.</p>
        </div>
      `;
      return;
    }

    const card = cards[index % cards.length];
    const currentInterval = state.srs[card.id]?.intervalDays || 0;
    const nextIntervalPreview = currentInterval === 0 ? "1 day" : currentInterval === 1 ? "3 days" : "7 days";

    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:0.79rem;color:var(--text-soft);margin-bottom:10px;">
        <span>${escapeHtml(card.unitLabel)} ${currentInterval > 0 ? `(Interval: ${currentInterval}d)` : ""}</span>
        <span>Card ${(index % cards.length) + 1} of ${cards.length}</span>
      </div>
      <div class="flashcard-box">
        <div style="white-space:pre-wrap;font-weight:600;">${formatInline(card.prompt)}</div>
        ${
          card.isStar
            ? `<textarea class="star-scratchpad" id="starScratchpad" rows="4" placeholder="Write your STAR bullets (Situation / Task / Action / Result)...">${escapeHtml(state.starNotes[card.id] || "")}</textarea>`
            : `<div style="margin-top:14px;"><input type="text" class="predict-input" style="width:100%;" placeholder="Think or type your answer before revealing..." /></div>`
        }
        ${
          !revealed
            ? `<div style="margin-top:14px;display:flex;gap:8px;">
                <button type="button" class="btn-sm btn-sm-primary" id="flipRecallBtn">Show Answer / Guide</button>
                <button type="button" class="btn-sm" id="skipRecallBtn"><span>Next Card</span>${svgIcon("arrowRight", 13)}</button>
              </div>`
            : `<div class="flashcard-answer">
                <strong>Answer / Guide:</strong>
                <div style="white-space:pre-wrap;margin-top:6px;">${formatInline(card.answer)}</div>
                <div class="flashcard-ratings">
                  <button type="button" class="btn-sm" id="rateAgainBtn">Review Again Later (Today)</button>
                  <button type="button" class="btn-sm btn-sm-primary" id="rateGoodBtn">${svgIcon("check", 13)}<span>Got It (Next: ${nextIntervalPreview})</span></button>
                </div>
              </div>`
        }
      </div>
    `;

    const pad = document.getElementById("starScratchpad");
    if (pad) {
      pad.addEventListener("input", () => {
        state.starNotes[card.id] = pad.value;
        saveState();
      });
    }

    if (!revealed) {
      document.getElementById("flipRecallBtn").addEventListener("click", () => {
        recallSession.revealed = true;
        renderRecallCard();
      });
      document.getElementById("skipRecallBtn").addEventListener("click", () => {
        recallSession.index = (recallSession.index + 1) % cards.length;
        recallSession.revealed = false;
        renderRecallCard();
      });
    } else {
      document.getElementById("rateAgainBtn").addEventListener("click", () => {
        state.srs[card.id] = { intervalDays: 0, nextDueAt: Date.now() };
        saveState();
        recallSession.index = (recallSession.index + 1) % cards.length;
        recallSession.revealed = false;
        computeProgress();
        renderRecallCard();
      });
      document.getElementById("rateGoodBtn").addEventListener("click", () => {
        advanceSrsInterval(card.id);
        saveState();
        if (activeReviewDeck === "due") {
          recallSession.cards.splice(index % cards.length, 1);
          recallSession.index = 0;
        } else {
          recallSession.index = (recallSession.index + 1) % cards.length;
        }
        recallSession.revealed = false;
        computeProgress();
        renderRecallCard();
      });
    }
  }

  // --- Event Wiring ---

  function wireEvents() {
    dom.modeSwitcher.querySelectorAll(".mode-tab").forEach(btn => {
      btn.addEventListener("click", () => switchMode(btn.dataset.mode));
    });

    dom.codeEditor.addEventListener("input", () => {
      syncEditorVisuals();
      if (currentLoadedChallenge?.id) {
        state.savedCode[currentLoadedChallenge.id] = dom.codeEditor.value;
        saveState();
      }
    });

    dom.codeEditor.addEventListener("scroll", syncEditorVisuals);
    dom.codeEditor.addEventListener("click", syncEditorVisuals);
    dom.codeEditor.addEventListener("keyup", syncEditorVisuals);

    dom.codeEditor.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        runJava({ withTests: false });
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        const start = dom.codeEditor.selectionStart;
        const end = dom.codeEditor.selectionEnd;
        const val = dom.codeEditor.value;
        if (e.shiftKey) {
          const lineStart = val.lastIndexOf("\n", start - 1) + 1;
          const linePrefix = val.slice(lineStart, lineStart + 4);
          const spaces = linePrefix.match(/^ {1,4}/)?.[0].length || 0;
          if (spaces > 0) {
            dom.codeEditor.value = val.slice(0, lineStart) + val.slice(lineStart + spaces);
            const nextPos = Math.max(lineStart, start - spaces);
            dom.codeEditor.selectionStart = dom.codeEditor.selectionEnd = nextPos;
          }
        } else {
          dom.codeEditor.value = val.slice(0, start) + "    " + val.slice(end);
          dom.codeEditor.selectionStart = dom.codeEditor.selectionEnd = start + 4;
        }
        syncEditorVisuals();
        if (currentLoadedChallenge?.id) {
          state.savedCode[currentLoadedChallenge.id] = dom.codeEditor.value;
          saveState();
        }
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        const start = dom.codeEditor.selectionStart;
        const end = dom.codeEditor.selectionEnd;
        const val = dom.codeEditor.value;
        const lineStart = val.lastIndexOf("\n", start - 1) + 1;
        const currentLine = val.slice(lineStart, start);
        const baseIndent = currentLine.match(/^\s*/)?.[0] || "";
        const beforeTrim = currentLine.trimEnd();
        const opensBrace = beforeTrim.endsWith("{");
        const nextChar = val[end] || "";
        const extraIndent = opensBrace ? "    " : "";
        let insertText = "\n" + baseIndent + extraIndent;
        let caretOffset = insertText.length;
        if (opensBrace && nextChar === "}") {
          insertText += "\n" + baseIndent;
        }
        dom.codeEditor.value = val.slice(0, start) + insertText + val.slice(end);
        dom.codeEditor.selectionStart = dom.codeEditor.selectionEnd = start + caretOffset;
        syncEditorVisuals();
        if (currentLoadedChallenge?.id) {
          state.savedCode[currentLoadedChallenge.id] = dom.codeEditor.value;
          saveState();
        }
      }
    });

    dom.stdinToggleBtn.addEventListener("click", () => {
      const hidden = dom.stdinInput.classList.toggle("hidden");
      dom.stdinChevron.textContent = hidden ? "Show" : "Hide";
    });

    dom.sqlSchemaToggleBtn.addEventListener("click", () => {
      const hidden = dom.sqlSchemaBody.classList.toggle("hidden");
      dom.sqlSchemaChevron.textContent = hidden ? "Show" : "Hide";
    });

    dom.runCodeBtn.addEventListener("click", () => runJava({ withTests: false }));
    dom.runTestsBtn.addEventListener("click", () => runJava({ withTests: true }));
    dom.clearConsoleBtn.addEventListener("click", clearConsole);
    if (dom.toggleConsoleDrawerBtn) {
      dom.toggleConsoleDrawerBtn.addEventListener("click", () => {
        const collapsed = !dom.consolePanel.classList.contains("collapsed-console");
        setConsoleCollapsed(collapsed);
      });
    }

    dom.loadStarterBtn.addEventListener("click", () => {
      if (currentLoadedChallenge) {
        dom.codeEditor.value = currentLoadedChallenge.starterCode || (currentLoadedChallenge.engine === "sql" ? "" : DEFAULT_PLAYGROUND_CODE);
        if (currentLoadedChallenge.id) {
          state.savedCode[currentLoadedChallenge.id] = dom.codeEditor.value;
          saveState();
        }
      } else {
        dom.codeEditor.value = state.mode === "sql" ? "" : DEFAULT_PLAYGROUND_CODE;
      }
      syncEditorVisuals();
    });

    dom.copyCodeBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(dom.codeEditor.value);
        const label = dom.copyCodeBtn.querySelector("span");
        if (label) {
          label.textContent = "Copied";
          setTimeout(() => { label.textContent = "Copy"; }, 1200);
        }
      } catch (_) {}
    });

    dom.blindRecallToggle.checked = state.blindRecall;
    dom.blindRecallToggle.addEventListener("change", () => {
      state.blindRecall = dom.blindRecallToggle.checked;
      saveState();
      renderActiveView();
    });

    dom.topicSearchInput.addEventListener("input", renderSidebar);
    dom.toggleSidebarBtn.addEventListener("click", () => dom.sidebar.classList.toggle("collapsed"));
    dom.toggleTerminalBtn.addEventListener("click", () => dom.terminalPane.classList.toggle("hidden-pane"));

    dom.toggleThemeBtn.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      applyTheme();
    });

    dom.resetProgressBtn.addEventListener("click", () => {
      if (confirm("Reset all saved progress, code, spaced-repetition intervals, and roadmap checks?")) {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
      }
    });

    dom.openRecallModalBtn.addEventListener("click", openRecallModal);
    dom.closeRecallModalBtn.addEventListener("click", () => dom.recallModal.classList.add("hidden"));
    dom.recallModal.addEventListener("click", e => { if (e.target === dom.recallModal) dom.recallModal.classList.add("hidden"); });

    dom.reviewDeckTabs.querySelectorAll("[data-deck]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeReviewDeck = btn.dataset.deck;
        updateDeckTabsUi();
        recallSession = { cards: getDeckCards(activeReviewDeck), index: 0, revealed: false };
        renderRecallCard();
      });
    });

    dom.openRefModalBtn.addEventListener("click", () => dom.refModal.classList.remove("hidden"));
    dom.closeRefModalBtn.addEventListener("click", () => dom.refModal.classList.add("hidden"));
    dom.refModal.addEventListener("click", e => { if (e.target === dom.refModal) dom.refModal.classList.add("hidden"); });

    window.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        dom.recallModal.classList.add("hidden");
        dom.refModal.classList.add("hidden");
      }
    });

    let resizing = false;
    let resizingConsole = false;
    dom.paneResizer.addEventListener("mousedown", () => {
      resizing = true;
      dom.paneResizer.classList.add("dragging");
      document.body.style.userSelect = "none";
    });
    if (dom.consoleResizer) {
      dom.consoleResizer.addEventListener("mousedown", () => {
        resizingConsole = true;
        dom.consoleResizer.classList.add("dragging");
        document.body.style.userSelect = "none";
      });
    }
    window.addEventListener("mousemove", e => {
      if (resizing) {
        const totalW = window.innerWidth;
        const newWidth = Math.max(340, Math.min(totalW * 0.64, totalW - e.clientX));
        dom.terminalPane.style.width = `${newWidth}px`;
      }
      if (resizingConsole) {
        const paneRect = dom.terminalPane.getBoundingClientRect();
        const newH = Math.max(90, Math.min(paneRect.height * 0.65, paneRect.bottom - e.clientY));
        setConsoleCollapsed(false);
        dom.consolePanel.style.flex = "none";
        dom.consolePanel.style.height = `${newH}px`;
      }
    });
    window.addEventListener("mouseup", () => {
      if (resizing) {
        resizing = false;
        dom.paneResizer.classList.remove("dragging");
        document.body.style.userSelect = "";
      }
      if (resizingConsole) {
        resizingConsole = false;
        if (dom.consoleResizer) dom.consoleResizer.classList.remove("dragging");
        document.body.style.userSelect = "";
      }
    });
  }

  function init() {
    applyTheme();
    wireEvents();
    checkBackendHealth();
    switchMode(state.mode || "java");
    if (!dom.codeEditor.value) {
      dom.codeEditor.value = DEFAULT_PLAYGROUND_CODE;
      updateLineNumbers();
    }
  }

  init();
})();
