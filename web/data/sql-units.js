window.SQL_MASTERY_UNITS = (() => {
  const SEED_CATALOG = `
    CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, title TEXT, salary INTEGER, manager_id INTEGER, hired_date TEXT);
    INSERT INTO employees VALUES
      (1, 'Ada Lovelace', 'Engineering', 'Staff Engineer', 165000, NULL, '2022-03-10'),
      (2, 'Grace Hopper', 'Engineering', 'Principal Architect', 185000, NULL, '2021-01-15'),
      (3, 'Alan Turing', 'Engineering', 'Software Engineer', 135000, 1, '2024-06-01'),
      (4, 'Linus Torvalds', 'Infrastructure', 'Systems Lead', 155000, 2, '2023-02-20'),
      (5, 'Maya Patel', 'Product', 'Product Manager', 140000, NULL, '2023-09-05'),
      (6, 'Sam Rivera', 'Product', 'Associate PM', 98000, 5, '2025-01-12'),
      (7, 'Elena Vance', 'Engineering', 'Intern', 62000, 3, '2026-05-18'),
      (8, 'Noah Kim', 'Sales', 'Account Exec', NULL, 5, '2025-07-01');

    CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL, stock INTEGER);
    INSERT INTO products VALUES
      (101, 'Mechanical Keyboard', 'Hardware', 129.99, 15),
      (102, 'USB-C Hub', 'Hardware', 49.50, 0),
      (103, 'Java 21 Handbook', 'Books', 39.00, 40),
      (104, 'SQL Pocket Guide', 'Books', 24.00, 25),
      (105, 'Noise-Cancel Headset', 'Hardware', 199.00, 8),
      (106, 'Cloud Cert Voucher', 'Services', 150.00, NULL);
  `;

  const SEED_COMMERCE = `
    CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT, tier TEXT);
    INSERT INTO customers VALUES
      (1, 'Alice', 'NYC', 'PRO'),
      (2, 'Bob', 'Austin', 'FREE'),
      (3, 'Carla', 'NYC', 'PRO'),
      (4, 'Devon', 'Seattle', 'FREE'),
      (5, 'Esha', 'Boston', 'VIP');

    CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, status TEXT, total_cents INTEGER);
    INSERT INTO orders VALUES
      (10, 1, '2026-01-05', 'PAID', 12000),
      (11, 1, '2026-01-18', 'PAID', 4500),
      (12, 2, '2026-01-20', 'CANCELLED', 8000),
      (13, 3, '2026-02-02', 'PAID', 22000),
      (14, 3, '2026-02-14', 'PAID', 9500),
      (15, 5, '2026-02-20', 'PAID', 31000),
      (16, 1, '2026-03-01', 'PAID', 7500);

    CREATE TABLE returns (id INTEGER PRIMARY KEY, order_id INTEGER, reason TEXT, refund_cents INTEGER);
    INSERT INTO returns VALUES
      (1, 11, 'Damaged', 4500),
      (2, 14, 'Wrong size', 5000);

    CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER, manager_id INTEGER);
    INSERT INTO employees VALUES
      (1, 'Ada', 'Engineering', 165000, NULL),
      (2, 'Alan', 'Engineering', 135000, 1),
      (3, 'Elena', 'Engineering', 90000, 2),
      (4, 'Maya', 'Product', 140000, NULL),
      (5, 'Sam', 'Product', 98000, 4);
  `;

  const SEED_LEDGER = `
    CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, region TEXT, balance_cents INTEGER);
    INSERT INTO accounts VALUES
      (1, 'Ada', 'US-East', 50000),
      (2, 'Grace', 'US-West', 85000),
      (3, 'Linus', 'EU', 12000);

    CREATE TABLE ledger_tx (id INTEGER PRIMARY KEY, account_id INTEGER, tx_date TEXT, kind TEXT, amount_cents INTEGER, flagged INTEGER);
    INSERT INTO ledger_tx VALUES
      (101, 1, '2026-01-02', 'CREDIT', 20000, 0),
      (102, 1, '2026-01-05', 'DEBIT', 5000, 0),
      (103, 1, '2026-01-10', 'CREDIT', 15000, 1),
      (104, 2, '2026-01-03', 'CREDIT', 40000, 0),
      (105, 2, '2026-01-08', 'DEBIT', 12000, 0),
      (106, 2, '2026-01-12', 'CREDIT', 30000, 0),
      (107, 3, '2026-01-04', 'DEBIT', 3000, 1);

    CREATE INDEX idx_ledger_account ON ledger_tx(account_id, tx_date);
  `;

  return [
    // =========================================================================
    // SQL UNIT 1: RELATIONAL FOUNDATIONS & BASIC QUERIES
    // =========================================================================
    {
      id: "sql-u1",
      number: 1,
      title: "Relational Foundations & Basic Queries",
      flashcards: [
        {
          id: "fc-sql-u1-1",
          front: "Why does `WHERE salary = NULL` return ZERO rows in SQL, and what must you write instead?",
          back: "`NULL` means *unknown*, not a value—any `=` comparison with `NULL` evaluates to UNKNOWN (falsy). Always write `WHERE salary IS NULL` or `IS NOT NULL`."
        },
        {
          id: "fc-sql-u1-2",
          front: "What is the execution order of `SELECT`, `FROM`, `WHERE`, `ORDER BY`, and `LIMIT`?",
          back: "SQL executes logically in this order: `FROM` -> `WHERE` -> `SELECT` -> `DISTINCT` -> `ORDER BY` -> `LIMIT`."
        }
      ],
      lessons: [
        {
          id: "sql-u1-l1",
          code: "S1.1",
          title: "Tables, Rows, Primary Keys & `SELECT`",
          summary: "Learn how relational databases store data in tables, uniquely identify rows with Primary Keys, and query columns using `SELECT`, `AS`, `DISTINCT`, and `LIMIT`.",
          objectives: [
            "Understand tables (relations), rows (records), columns, and Primary Keys",
            "Select specific columns and rename outputs with `AS` aliases",
            "Deduplicate results with `DISTINCT` and cap output size with `LIMIT`"
          ],
          conceptHtml: `
            <h3>1. What Is a Relational Database?</h3>
            <p>A relational database organizes data into named <strong>tables</strong> (like <code>employees</code> or <code>products</code>). Each <strong>column</strong> has a name and type (<code>INTEGER</code>, <code>TEXT</code>, <code>REAL</code>), and each <strong>row</strong> represents one entity. A <strong>Primary Key</strong> (<code>id</code>) uniquely identifies every row so no two records collide.</p>

            <h3>2. Reading Data with <code>SELECT</code></h3>
            <p>Every read query follows <code>SELECT columns FROM table;</code>. Use <code>SELECT *</code> during quick exploration, or list exact column names in production code so schema additions never break callers.</p>
            <ul>
              <li><strong>Aliases (<code>AS</code>):</strong> <code>SELECT name AS employee_name FROM employees;</code> renames the result column header.</li>
              <li><strong><code>DISTINCT</code>:</strong> Removes duplicate rows from the output (<code>SELECT DISTINCT dept FROM employees;</code>).</li>
              <li><strong><code>LIMIT n</code>:</strong> Caps the number of returned rows (great for sampling huge tables).</li>
            </ul>
          `,
          examples: [
            {
              title: "Selecting Specific Columns, Aliases & `DISTINCT`",
              code: `SELECT DISTINCT dept AS department
FROM employees
LIMIT 3;`,
              seedSql: SEED_CATALOG,
              predictPrompt: "Why does `DISTINCT` return fewer rows than `SELECT dept FROM employees`?",
              expectedOutput: "Engineering\nInfrastructure\nProduct",
              explanation: "`DISTINCT` collapses duplicate department names so each unique department appears once, and `LIMIT 3` stops after 3 rows."
            }
          ],
          questions: [
            {
              id: "sql-u1-l1-q1",
              type: "mcq",
              prompt: "What is the role of a **Primary Key** (`PRIMARY KEY`) in a relational table?",
              options: [
                "It sorts the table alphabetically by name",
                "It uniquely identifies every single row in the table and cannot be `NULL` or duplicated",
                "It encrypts sensitive columns",
                "It limits the table to 100 rows"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Row display order is unspecified unless you write `ORDER BY`.",
                "Correct! Primary keys enforce entity uniqueness across all rows.",
                "Encryption is separate from key constraints.",
                "Tables scale to millions of rows."
              ],
              explanation: "Every row has a unique non-null Primary Key."
            },
            {
              id: "sql-u1-l1-q2",
              type: "mcq",
              prompt: "Which query lists each unique product category once?",
              options: [
                "`SELECT UNIQUE category FROM products;`",
                "`SELECT DISTINCT category FROM products;`",
                "`SELECT category FROM products LIMIT 1;`",
                "`SELECT * FROM products;`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "`UNIQUE` is a table constraint keyword, not the query keyword.",
                "Correct! `SELECT DISTINCT` removes duplicate output rows.",
                "`LIMIT 1` returns only 1 row total.",
                "Returns every row with duplicates."
              ],
              explanation: "Use `SELECT DISTINCT col` to deduplicate result rows."
            },
            {
              id: "sql-u1-l1-q3",
              type: "mcq",
              prompt: "Why do backend engineers avoid `SELECT *` in production Java/SQL queries?",
              options: [
                "`SELECT *` fails on tables with > 5 columns",
                "It transfers unneeded columns over the network and breaks if table columns change order or add sensitive fields",
                "`SELECT *` deletes rows",
                "`SELECT *` ignores `LIMIT`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "`SELECT *` works for any column count.",
                "Correct! Listing explicit columns protects bandwidth, performance, and API stability.",
                "`SELECT` is read-only.",
                "`LIMIT` still applies."
              ],
              explanation: "Explicit column lists keep queries fast and resilient to schema changes."
            },
            {
              id: "sql-u1-l1-q4",
              type: "blank",
              prompt: "Which SQL keyword renames an output column in a `SELECT` list (e.g., `SELECT price ____ unit_price`)?",
              placeholder: "keyword",
              acceptedAnswers: ["AS"],
              caseSensitive: false,
              explanation: "`AS` gives a result column or expression a clean output alias."
            }
          ],
          challenges: [
            {
              id: "sql-u1-l1-ch1",
              shortTitle: "Employee Directory",
              title: "Lab S1.1A: Employee Directory Projection",
              shortGoal: "Select employee names and titles with custom column aliases.",
              promptHtml: `
                <p>Query the <code>employees</code> table to return two columns named <code>employee_name</code> (from <code>name</code>) and <code>job_title</code> (from <code>title</code>), limited to the first <strong>4</strong> rows.</p>
              `,
              seedSql: SEED_CATALOG,
              starterCode: `-- Select name AS employee_name, title AS job_title from employees (limit 4)
SELECT name
FROM employees;`,
              expectedSql: `SELECT name AS employee_name, title AS job_title FROM employees LIMIT 4;`,
              orderMatters: true,
              hints: [
                "Use `SELECT name AS employee_name, title AS job_title FROM employees LIMIT 4;`"
              ]
            },
            {
              id: "sql-u1-l1-ch2",
              shortTitle: "Unique Departments",
              title: "Lab S1.1B: Unique Departments List",
              shortGoal: "Return every unique department name from `employees`.",
              promptHtml: `
                <p>Write a query returning a single column <code>dept</code> containing each unique department from <code>employees</code> once.</p>
              `,
              seedSql: SEED_CATALOG,
              starterCode: `-- Return each unique dept from employees
`,
              expectedSql: `SELECT DISTINCT dept FROM employees;`,
              orderMatters: false,
              hints: [
                "`SELECT DISTINCT dept FROM employees;`"
              ]
            }
          ]
        },
        {
          id: "sql-u1-l2",
          code: "S1.2",
          title: "Filtering (`WHERE`), Sorting (`ORDER BY`) & The `NULL` Trap",
          summary: "Filter rows with `WHERE`, `AND`/`OR`, `IN`, `BETWEEN`, `LIKE`, handle `NULL` safely with `IS NULL`, and sort with `ORDER BY`.",
          objectives: [
            "Combine conditions with `AND`, `OR`, `IN`, `BETWEEN`, and `LIKE`",
            "Avoid the classic `= NULL` bug by using `IS NULL` / `IS NOT NULL`",
            "Sort multi-column outputs using `ORDER BY col1 ASC, col2 DESC`"
          ],
          conceptHtml: `
            <h3>1. Filtering Rows with <code>WHERE</code></h3>
            <p><code>WHERE</code> keeps only rows where the condition evaluates to true:</p>
            <ul>
              <li><strong>Membership &amp; Ranges:</strong> <code>dept IN ('Engineering', 'Product')</code> and <code>salary BETWEEN 90000 AND 160000</code> (inclusive!).</li>
              <li><strong>Pattern Matching (<code>LIKE</code>):</strong> <code>%</code> matches zero or more characters; <code>_</code> matches exactly one character (e.g., <code>name LIKE 'A%'</code>).</li>
            </ul>

            <div class="callout warn">
              <strong>The #1 Beginner SQL Trap: <code>NULL</code> Comparisons</strong>
              In SQL, <code>NULL</code> means "missing / unknown". Comparing <code>WHERE salary = NULL</code> or <code>WHERE salary &lt;&gt; NULL</code> ALWAYS fails! You MUST write <code>WHERE salary IS NULL</code> or <code>WHERE salary IS NOT NULL</code>.
            </div>

            <h3>2. Sorting Results with <code>ORDER BY</code></h3>
            <p>Without <code>ORDER BY</code>, database row order is not guaranteed. Sort by multiple keys: <code>ORDER BY dept ASC, salary DESC</code>.</p>
          `,
          examples: [
            {
              title: "Filtering with `IS NOT NULL`, `IN` & Multi-Key `ORDER BY`",
              code: `SELECT name, dept, salary
FROM employees
WHERE dept IN ('Engineering', 'Product')
  AND salary IS NOT NULL
ORDER BY salary DESC, name ASC;`,
              seedSql: SEED_CATALOG,
              predictPrompt: "Which employee appears first in the result?",
              expectedOutput: "Grace Hopper | Engineering | 185000",
              explanation: "Filters to Engineering/Product with non-null salaries, then sorts highest salary first (`185000`)."
            }
          ],
          questions: [
            {
              id: "sql-u1-l2-q1",
              type: "mcq",
              prompt: "Why does `SELECT * FROM employees WHERE manager_id = NULL;` return **0 rows** even when 3 employees have no manager?",
              options: [
                "`manager_id` is a string",
                "In SQL three-valued logic, `= NULL` evaluates to UNKNOWN (falsy); you must use `IS NULL`",
                "SQLite ignores `WHERE` on primary/foreign keys",
                "You need `==` instead of `=`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Type isn't the issue.",
                "Correct! Use `IS NULL` and `IS NOT NULL` to test for missing values.",
                "SQLite checks `WHERE` on all columns.",
                "SQL equality uses single `=` (not `==`)."
              ],
              explanation: "Never use `=` or `<>` with `NULL`; always use `IS NULL` / `IS NOT NULL`."
            },
            {
              id: "sql-u1-l2-q2",
              type: "mcq",
              prompt: "What does `WHERE name LIKE 'A%'` match?",
              options: [
                "Names containing `'A'` anywhere",
                "Names starting with `'A'`",
                "Names ending with `'A'`",
                "2-letter names starting with `'A'`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "`'%A%'` matches anywhere.",
                "Correct! `%` matches zero or more characters after `'A'`.",
                "`'%A'` matches ending with `'A'`.",
                "`'A_'` matches 2-letter names."
              ],
              explanation: "`%` is a multi-character wildcard; `_` is a single-character wildcard."
            },
            {
              id: "sql-u1-l2-q3",
              type: "mcq",
              prompt: "In `WHERE dept = 'Engineering' OR dept = 'Product' AND salary > 150000`, which operator binds tighter (`AND` vs `OR`)?",
              options: [
                "`OR` binds tighter",
                "`AND` binds tighter than `OR`, so wrap `(dept = 'Engineering' OR dept = 'Product')` in parentheses!",
                "Left-to-right equally",
                "Compile error without parentheses"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Just like Java's `&&` vs `||`, `AND` beats `OR`.",
                "Correct! Without parentheses, ALL Engineering employees match regardless of salary.",
                "`AND` has higher precedence.",
                "Valid syntax, subtle logic bug."
              ],
              explanation: "Always parenthesize `OR` conditions combined with `AND`."
            },
            {
              id: "sql-u1-l2-q4",
              type: "blank",
              prompt: "Complete the clause to find products whose `stock` is missing: `WHERE stock ____;`",
              placeholder: "IS ...",
              acceptedAnswers: ["IS NULL"],
              caseSensitive: false,
              explanation: "`IS NULL` tests for `NULL` values."
            }
          ],
          challenges: [
            {
              id: "sql-u1-l2-ch1",
              shortTitle: "Top Earners",
              title: "Lab S1.2A: Top Paid Engineers",
              shortGoal: "Filter Engineering employees with salary >= 100000, sorted highest salary first.",
              promptHtml: `
                <p>Query <code>employees</code> for <code>name, salary</code> where <code>dept = 'Engineering'</code> and <code>salary &gt;= 100000</code>, sorted by <code>salary DESC</code>.</p>
              `,
              seedSql: SEED_CATALOG,
              starterCode: `-- Engineering employees earning >= 100000, highest first
`,
              expectedSql: `SELECT name, salary FROM employees WHERE dept = 'Engineering' AND salary >= 100000 ORDER BY salary DESC;`,
              orderMatters: true,
              hints: [
                "`SELECT name, salary FROM employees WHERE dept = 'Engineering' AND salary >= 100000 ORDER BY salary DESC;`"
              ]
            },
            {
              id: "sql-u1-l2-ch2",
              shortTitle: "Null & Stock Audit",
              title: "Lab S1.2B: Out-of-Stock or Unknown Stock Products",
              shortGoal: "Find products with `stock = 0` OR `stock IS NULL`, sorted by `price DESC`.",
              promptHtml: `
                <p>From <code>products</code>, select <code>name, price, stock</code> where <code>stock = 0 OR stock IS NULL</code>, ordered by <code>price DESC</code>.</p>
              `,
              seedSql: SEED_CATALOG,
              starterCode: `-- Find products with 0 or NULL stock
`,
              expectedSql: `SELECT name, price, stock FROM products WHERE stock = 0 OR stock IS NULL ORDER BY price DESC;`,
              orderMatters: true,
              hints: [
                "Remember: `stock = NULL` won't match NULLs—use `stock IS NULL`!"
              ]
            }
          ]
        },
        {
          id: "sql-u1-l3",
          code: "S1.3",
          title: "`COALESCE`, `CASE WHEN`, String & Date Expressions",
          summary: "Transform query outputs inline using `COALESCE` for safe defaults, `CASE WHEN` conditional labels, and string/date functions.",
          objectives: [
            "Replace `NULL`s cleanly with `COALESCE(col, default)`",
            "Bucket or label values using `CASE WHEN ... THEN ... ELSE ... END`",
            "Format strings (`UPPER`, `LENGTH`) and dates (`STRFTIME` / `SUBSTR`)"
          ],
          conceptHtml: `
            <h3>1. Handling Missing Values with <code>COALESCE</code></h3>
            <p><code>COALESCE(a, b, ...)</code> returns the first non-<code>NULL</code> argument. For example, <code>SELECT name, COALESCE(salary, 0) AS salary FROM employees;</code> guarantees a numeric <code>0</code> instead of <code>NULL</code> for downstream Java DTOs.</p>

            <h3>2. Conditional Logic with <code>CASE WHEN</code></h3>
            <p><code>CASE WHEN ... THEN ... ELSE ... END</code> works like Java's <code>if / else if / else</code> (or <code>switch</code>) right inside SQL expressions:</p>
            <pre class="code-block"><code>SELECT name,
       CASE
         WHEN salary >= 150000 THEN 'Senior'
         WHEN salary >= 100000 THEN 'Mid'
         ELSE 'Junior/Other'
       END AS band
FROM employees;</code></pre>

            <h3>3. Built-In String, Math &amp; Date Functions</h3>
            <p>Use <code>UPPER(s)</code>, <code>LOWER(s)</code>, <code>TRIM(s)</code>, <code>ROUND(val, 2)</code>, and <code>STRFTIME('%Y', hired_date)</code> (or <code>SUBSTR(hired_date, 1, 4)</code>) to normalize or extract parts of values directly in queries.</p>
          `,
          examples: [
            {
              title: "`COALESCE` + `CASE WHEN` Tiering",
              code: `SELECT name,
       COALESCE(salary, 0) AS safe_salary,
       CASE
         WHEN salary IS NULL THEN 'Unassigned'
         WHEN salary >= 150000 THEN 'High'
         ELSE 'Standard'
       END AS comp_tier
FROM employees
ORDER BY id
LIMIT 4;`,
              seedSql: SEED_CATALOG,
              predictPrompt: "What does `CASE` evaluate for `salary IS NULL` if `WHEN salary IS NULL` comes first?",
              expectedOutput: "Ada Lovelace (High), Grace Hopper (High), Alan Turing (Standard), Linus Torvalds (High)",
              explanation: "Like Java `if/else if`, SQL `CASE` picks the first `WHEN` branch that evaluates to true."
            }
          ],
          questions: [
            {
              id: "sql-u1-l3-q1",
              type: "mcq",
              prompt: "What does `COALESCE(NULL, NULL, 42, 99)` return?",
              options: ["`NULL`", "`42`", "`99`", "`141`"],
              answerIndex: 1,
              optionExplanations: [
                "`42` is non-null.",
                "Correct! `COALESCE` returns the very first non-`NULL` value (`42`).",
                "`42` comes before `99`.",
                "`COALESCE` does not sum."
              ],
              explanation: "`COALESCE` short-circuits on the first non-null argument."
            },
            {
              id: "sql-u1-l3-q2",
              type: "mcq",
              prompt: "In `CASE WHEN stock = 0 THEN 'Out' WHEN stock < 10 THEN 'Low' ELSE 'OK' END`, what happens when `stock` is `NULL`?",
              options: [
                "Returns `'Out'`",
                "Returns `'Low'`",
                "Falls through to `'OK'` (because `NULL = 0` and `NULL < 10` are both UNKNOWN/falsy!)",
                "Throws an error"
              ],
              answerIndex: 2,
              optionExplanations: [
                "`NULL = 0` is UNKNOWN, not true.",
                "`NULL < 10` is UNKNOWN, not true.",
                "Correct! Always add `WHEN stock IS NULL THEN ...` first if `NULL` needs special handling.",
                "SQL `CASE` never throws on `NULL` comparisons."
              ],
              explanation: "Check `IS NULL` explicitly in `CASE` when `NULL` shouldn't fall into `ELSE`."
            },
            {
              id: "sql-u1-l3-q3",
              type: "mcq",
              prompt: "In SQLite, which expression extracts the 4-digit year from ISO date `'2024-06-01'`?",
              options: [
                "`STRFTIME('%Y', '2024-06-01')`",
                "`YEAR('2024-06-01')`",
                "`SPLIT('2024-06-01', '-')`",
                "`DATE_ADD('2024-06-01', 1)`"
              ],
              answerIndex: 0,
              optionExplanations: [
                "Correct! SQLite uses `STRFTIME('%Y', date)` (or `SUBSTR(date, 1, 4)`).",
                "`YEAR(...)` is MySQL/SQL Server, not SQLite.",
                "SQLite has no `SPLIT` function.",
                "`DATE_ADD` isn't SQLite syntax."
              ],
              explanation: "SQLite uses `STRFTIME` for date component extraction."
            },
            {
              id: "sql-u1-l3-q4",
              type: "blank",
              prompt: "What keyword MUST finish every `CASE WHEN ... THEN ... ELSE ...` expression in SQL?",
              placeholder: "keyword",
              acceptedAnswers: ["END"],
              caseSensitive: false,
              explanation: "Every SQL `CASE` expression closes with `END`."
            }
          ],
          challenges: [
            {
              id: "sql-u1-l3-ch1",
              shortTitle: "Price Tier Labels",
              title: "Lab S1.3A: Product Price Tiers (`CASE WHEN`)",
              shortGoal: "Classify products into `'Budget'`, `'Mid'`, or `'Premium'` using `CASE WHEN`.",
              promptHtml: `
                <p>From <code>products</code>, select <code>name</code> and a column <code>tier</code> using <code>CASE</code>: <code>'Premium'</code> if <code>price &gt;= 150</code>, <code>'Mid'</code> if <code>price &gt;= 40</code>, else <code>'Budget'</code>. Order by <code>id ASC</code>.</p>
              `,
              seedSql: SEED_CATALOG,
              starterCode: `-- Return name, tier ordered by id ASC
`,
              expectedSql: `SELECT name, CASE WHEN price >= 150 THEN 'Premium' WHEN price >= 40 THEN 'Mid' ELSE 'Budget' END AS tier FROM products ORDER BY id ASC;`,
              orderMatters: true,
              hints: [
                "`CASE WHEN price >= 150 THEN 'Premium' WHEN price >= 40 THEN 'Mid' ELSE 'Budget' END AS tier`"
              ]
            },
            {
              id: "sql-u1-l3-ch2",
              shortTitle: "Inventory Value",
              title: "Lab S1.3B: Safe Inventory Value (`COALESCE` + Math)",
              shortGoal: "Compute `ROUND(price * COALESCE(stock, 0), 2)` for every product.",
              promptHtml: `
                <p>From <code>products</code>, select <code>name</code> and <code>inventory_value</code> computed as <code>ROUND(price * COALESCE(stock, 0), 2)</code>, ordered by <code>inventory_value DESC, name ASC</code>.</p>
              `,
              seedSql: SEED_CATALOG,
              starterCode: `-- Select name and ROUND(price * COALESCE(stock, 0), 2) AS inventory_value
`,
              expectedSql: `SELECT name, ROUND(price * COALESCE(stock, 0), 2) AS inventory_value FROM products ORDER BY inventory_value DESC, name ASC;`,
              orderMatters: true,
              hints: [
                "`COALESCE(stock, 0)` prevents `150.00 * NULL` from becoming `NULL`!"
              ]
            }
          ]
        }
      ],
      capstone: {
        id: "sql-u1-capstone",
        title: "SQL Unit 1 Capstone: Querying Catalogs & Employees",
        summary: "Combine `SELECT`, `WHERE`, `IS NOT NULL`, `COALESCE`, `CASE`, and `ORDER BY` on real tables.",
        objectives: [
          "Avoid `NULL` filtering and precedence traps",
          "Combine string/date expressions with multi-column sorting"
        ],
        questions: [
          {
            id: "sql-u1-cap-q1",
            type: "mcq",
            prompt: "Which clause runs FIRST conceptually when executing `SELECT DISTINCT dept FROM employees WHERE salary > 100000 ORDER BY dept LIMIT 2;`?",
            options: ["`SELECT DISTINCT`", "`FROM employees`", "`WHERE salary > 100000`", "`LIMIT 2`"],
            answerIndex: 1,
            optionExplanations: [
              "`SELECT` runs after `FROM` and `WHERE`.",
              "Correct! Logical execution starts at `FROM`, then `WHERE`, then `SELECT`, `DISTINCT`, `ORDER BY`, `LIMIT`.",
              "`WHERE` runs right after `FROM`.",
              "`LIMIT` runs last."
            ],
            explanation: "`FROM` always establishes the source rows before `WHERE` filters them."
          },
          {
            id: "sql-u1-cap-q2",
            type: "blank",
            prompt: "Complete the safe null-handling filter to include employees hired in `2023` or later whose salary is known: `WHERE hired_date >= '2023-01-01' AND salary ____;`",
            placeholder: "IS ...",
            acceptedAnswers: ["IS NOT NULL"],
            caseSensitive: false,
            explanation: "`IS NOT NULL` excludes rows with missing salaries."
          }
        ],
        challenge: {
          id: "sql-u1-cap-ch",
          shortTitle: "Staff Audit Query",
          title: "SQL Unit 1 Capstone Lab: Hardware & Employee Audit",
          shortGoal: "Filter, transform with `COALESCE`/`STRFTIME`, and sort `employees`.",
          promptHtml: `
            <p>Query <code>employees</code> to list <code>name</code>, <code>dept</code>, <code>hire_year</code> (<code>STRFTIME('%Y', hired_date)</code>), and <code>safe_salary</code> (<code>COALESCE(salary, 0)</code>) for employees who:</p>
            <ul>
              <li>Have <code>hired_date &gt;= '2023-01-01'</code> AND are in <code>dept IN ('Engineering', 'Product')</code></li>
              <li>Order by <code>safe_salary DESC, name ASC</code>.</li>
            </ul>
          `,
          seedSql: SEED_CATALOG,
          starterCode: `-- Write the complete audit query on employees
`,
          expectedSql: `SELECT name, dept, STRFTIME('%Y', hired_date) AS hire_year, COALESCE(salary, 0) AS safe_salary FROM employees WHERE hired_date >= '2023-01-01' AND dept IN ('Engineering', 'Product') ORDER BY safe_salary DESC, name ASC;`,
          orderMatters: true,
          hints: [
            "Check aliases: `hire_year` and `safe_salary`."
          ]
        }
      }
    },

    // =========================================================================
    // SQL UNIT 2: AGGREGATIONS & GROUPING
    // =========================================================================
    {
      id: "sql-u2",
      number: 2,
      title: "Aggregations & Grouping (GROUP BY / HAVING)",
      flashcards: [
        {
          id: "fc-sql-u2-1",
          front: "What is the exact difference between `COUNT(*)` and `COUNT(col)`?",
          back: "`COUNT(*)` counts EVERY row in the group (including rows with `NULL`s); `COUNT(col)` counts only rows where `col IS NOT NULL`."
        },
        {
          id: "fc-sql-u2-2",
          front: "When should you put a condition in `WHERE` vs `HAVING`?",
          back: "`WHERE` filters individual rows **before** grouping (`GROUP BY`); `HAVING` filters collapsed **groups** after aggregation (e.g., `HAVING COUNT(*) >= 2`)."
        }
      ],
      lessons: [
        {
          id: "sql-u2-l1",
          code: "S2.1",
          title: "Aggregate Functions (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`)",
          summary: "Collapse multiple rows into summary metrics and handle `NULL` values accurately inside aggregate functions.",
          objectives: [
            "Compute row counts, sums, averages, mins, and maxes",
            "Contrast `COUNT(*)`, `COUNT(col)`, and `COUNT(DISTINCT col)`",
            "Explain how `AVG(col)` skips `NULL`s (vs treating `NULL` as `0`)"
          ],
          conceptHtml: `
            <h3>1. Summary Functions Across Rows</h3>
            <p>Aggregates take many rows and produce one summary value: <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, and <code>MAX</code>.</p>
            <div class="callout warn">
              <strong><code>NULL</code> Behavior in Aggregates</strong>
              <code>COUNT(*)</code> counts every row. However, <code>COUNT(salary)</code>, <code>SUM(salary)</code>, and <code>AVG(salary)</code> <strong>ignore <code>NULL</code> rows</strong>! Notice that <code>AVG(salary)</code> averages only non-null salaries, whereas <code>AVG(COALESCE(salary, 0))</code> includes missing salaries as <code>0</code>—a huge difference!
            </div>
          `,
          examples: [
            {
              title: "`COUNT(*)` vs `COUNT(salary)` & `AVG` Nuance",
              code: `SELECT COUNT(*) AS total_staff,
       COUNT(salary) AS salaried_staff,
       COUNT(DISTINCT dept) AS dept_count,
       ROUND(AVG(salary), 2) AS avg_non_null
FROM employees;`,
              seedSql: SEED_CATALOG,
              predictPrompt: "Why is `total_staff` 8 while `salaried_staff` is 7?",
              expectedOutput: "total_staff=8, salaried_staff=7, dept_count=4, avg_non_null=134285.71",
              explanation: "Noah Kim has `salary = NULL`, so `COUNT(*)` includes Noah (`8`) while `COUNT(salary)` skips him (`7`)."
            }
          ],
          questions: [
            {
              id: "sql-u2-l1-q1",
              type: "mcq",
              prompt: "A table has 4 rows with `bonus` values: `100, 200, NULL, NULL`. What does `AVG(bonus)` return?",
              options: ["`75` (`300 / 4`)", "`150` (`300 / 2`)", "`NULL`", "`300`"],
              answerIndex: 1,
              optionExplanations: [
                "`AVG` ignores `NULL` rows, so it divides by 2, not 4.",
                "Correct! `AVG(bonus)` averages only the two non-null values: `(100 + 200) / 2 = 150`.",
                "Only returns `NULL` if ALL values are `NULL`.",
                "That's `SUM(bonus)`."
              ],
              explanation: "SQL aggregates (`SUM`, `AVG`, `MIN`, `MAX`, `COUNT(col)`) skip `NULL` entries."
            },
            {
              id: "sql-u2-l1-q2",
              type: "mcq",
              prompt: "Which expression counts how many UNIQUE customers placed at least one order in `orders`?",
              options: [
                "`COUNT(*)`",
                "`COUNT(customer_id)`",
                "`COUNT(DISTINCT customer_id)`",
                "`SUM(customer_id)`"
              ],
              answerIndex: 2,
              optionExplanations: [
                "Counts total orders.",
                "Counts non-null `customer_id`s including repeat orders.",
                "Correct! `COUNT(DISTINCT customer_id)` counts each customer once.",
                "Sums IDs."
              ],
              explanation: "Combine `DISTINCT` inside `COUNT(DISTINCT col)` for unique counts."
            },
            {
              id: "sql-u2-l1-q3",
              type: "mcq",
              prompt: "Can you write `WHERE salary > AVG(salary)` directly in a `WHERE` clause?",
              options: [
                "Yes, always",
                "No! Aggregates cannot appear in `WHERE` because `WHERE` filters rows BEFORE aggregation—use a subquery instead",
                "Only with `GROUP BY`",
                "Only in `ORDER BY`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Fails in SQL.",
                "Correct! `WHERE` runs before rows are aggregated; write `WHERE salary > (SELECT AVG(salary) FROM employees)`.",
                "Still illegal in `WHERE` even with `GROUP BY`.",
                "Aggregates in `WHERE` are always invalid."
              ],
              explanation: "`WHERE` evaluates per row before aggregate functions exist."
            },
            {
              id: "sql-u2-l1-q4",
              type: "blank",
              prompt: "What does `COUNT(*)` return on an empty table (0 matching rows)?",
              placeholder: "number or NULL",
              acceptedAnswers: ["0"],
              explanation: "`COUNT(*)` returns `0` on empty sets (whereas `SUM`/`AVG`/`MIN`/`MAX` return `NULL`)."
            }
          ],
          challenges: [
            {
              id: "sql-u2-l1-ch1",
              shortTitle: "Payroll Summary",
              title: "Lab S2.1A: Company Payroll Summary",
              shortGoal: "Compute headcount, min, max, and total payroll across `employees`.",
              promptHtml: `
                <p>From <code>employees</code>, return one summary row with exact columns: <code>headcount</code> (<code>COUNT(*)</code>), <code>total_payroll</code> (<code>SUM(salary)</code>), and <code>max_salary</code> (<code>MAX(salary)</code>).</p>
              `,
              seedSql: SEED_CATALOG,
              starterCode: `-- Return headcount, total_payroll, max_salary from employees
`,
              expectedSql: `SELECT COUNT(*) AS headcount, SUM(salary) AS total_payroll, MAX(salary) AS max_salary FROM employees;`,
              orderMatters: false,
              hints: [
                "`SELECT COUNT(*) AS headcount, SUM(salary) AS total_payroll, MAX(salary) AS max_salary FROM employees;`"
              ]
            },
            {
              id: "sql-u2-l1-ch2",
              shortTitle: "Paid Revenue",
              title: "Lab S2.1B: Paid Order Metrics",
              shortGoal: "Aggregate only `PAID` orders from `orders`.",
              promptHtml: `
                <p>From <code>orders</code>, filter to <code>status = 'PAID'</code> and return: <code>paid_orders</code> (<code>COUNT(*)</code>), <code>unique_buyers</code> (<code>COUNT(DISTINCT customer_id)</code>), and <code>total_cents</code> (<code>SUM(total_cents)</code>).</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `-- Metrics for status = 'PAID' orders
`,
              expectedSql: `SELECT COUNT(*) AS paid_orders, COUNT(DISTINCT customer_id) AS unique_buyers, SUM(total_cents) AS total_cents FROM orders WHERE status = 'PAID';`,
              orderMatters: false,
              hints: [
                "`WHERE status = 'PAID'` filters before `COUNT` and `SUM` run."
              ]
            }
          ]
        },
        {
          id: "sql-u2-l2",
          code: "S2.2",
          title: "`GROUP BY` & Multi-Column Grouping",
          summary: "Bucket rows by one or more columns to compute per-category metrics, avoiding ungrouped column errors.",
          objectives: [
            "Collapse rows into buckets with `GROUP BY`",
            "Group by multiple columns (`GROUP BY dept, title`)",
            "Follow the `GROUP BY` rule for non-aggregated `SELECT` columns"
          ],
          conceptHtml: `
            <h3>1. How <code>GROUP BY</code> Works</h3>
            <p><code>GROUP BY dept</code> partitions rows into buckets sharing the same <code>dept</code> value (all <code>NULL</code>s form one bucket) and runs aggregate functions once per bucket.</p>
            <p><strong>Golden Rule:</strong> Every column in your <code>SELECT</code> list must EITHER appear inside an aggregate function (<code>COUNT</code>, <code>SUM</code>, <code>AVG</code>) OR be listed in <code>GROUP BY</code>—otherwise SQL wouldn't know which row's value to pick from the bucket!</p>
          `,
          examples: [
            {
              title: "Per-Department Headcount & Average Salary",
              code: `SELECT dept,
       COUNT(*) AS staff,
       ROUND(AVG(salary), 0) AS avg_sal
FROM employees
GROUP BY dept
ORDER BY avg_sal DESC;`,
              seedSql: SEED_CATALOG,
              predictPrompt: "How many output rows print if `employees` has 4 distinct departments?",
              expectedOutput: "4 rows (one per dept: Infrastructure, Engineering, Product, Sales)",
              explanation: "`GROUP BY dept` outputs exactly one summary row per distinct `dept` value."
            }
          ],
          questions: [
            {
              id: "sql-u2-l2-q1",
              type: "mcq",
              prompt: "What happens if you run `SELECT dept, name, COUNT(*) FROM employees GROUP BY dept;` in standard SQL?",
              options: [
                "Returns all names comma-separated",
                "Error / undefined value: `name` is neither in `GROUP BY` nor wrapped in an aggregate function",
                "Picks the highest-paid employee's name",
                "Automatically groups by `name` too"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Only `STRING_AGG` / `GROUP_CONCAT` joins strings.",
                "Correct! Every non-aggregated column in `SELECT` must be part of `GROUP BY`.",
                "No automatic tie-breaking exists.",
                "You must explicitly list `GROUP BY dept, name` if desired."
              ],
              explanation: "Non-aggregated columns in `SELECT` must match `GROUP BY`."
            },
            {
              id: "sql-u2-l2-q2",
              type: "mcq",
              prompt: "How does `GROUP BY manager_id` handle rows where `manager_id` is `NULL`?",
              options: [
                "Drops all `NULL` rows",
                "Places all `NULL` rows together into one `NULL` group",
                "Creates a separate group for each `NULL` row",
                "Throws an error"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Only `WHERE manager_id IS NOT NULL` drops them.",
                "Correct! In `GROUP BY` (and `DISTINCT`), all `NULL` values are grouped together into a single `NULL` bucket.",
                "They share one bucket.",
                "Valid SQL."
              ],
              explanation: "`GROUP BY` treats all `NULL`s as a single group."
            },
            {
              id: "sql-u2-l2-q3",
              type: "mcq",
              prompt: "You want monthly paid revenue (`2026-01`, `2026-02`, ...). Which `GROUP BY` works?",
              options: [
                "`GROUP BY order_date`",
                "`GROUP BY STRFTIME('%Y-%m', order_date)`",
                "`ORDER BY order_date`",
                "`GROUP BY total_cents`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Grouping by full date gives daily buckets, not monthly.",
                "Correct! Grouping by the `YYYY-MM` expression collapses all orders in the same month.",
                "`ORDER BY` doesn't group.",
                "Groups by amount, not month."
              ],
              explanation: "You can `GROUP BY` computed expressions like `STRFTIME('%Y-%m', order_date)`."
            },
            {
              id: "sql-u2-l2-q4",
              type: "blank",
              prompt: "Complete the query to count products per category: `SELECT category, COUNT(*) AS cnt FROM products ____;`",
              placeholder: "GROUP BY ...",
              acceptedAnswers: ["GROUP BY category"],
              caseSensitive: false,
              explanation: "`GROUP BY category` buckets rows by `category`."
            }
          ],
          challenges: [
            {
              id: "sql-u2-l2-ch1",
              shortTitle: "Category Stock",
              title: "Lab S2.2A: Product Count & Avg Price by Category",
              shortGoal: "Group `products` by `category` and compute count and rounded average price.",
              promptHtml: `
                <p>From <code>products</code>, group by <code>category</code> and select: <code>category</code>, <code>item_count</code> (<code>COUNT(*)</code>), and <code>avg_price</code> (<code>ROUND(AVG(price), 2)</code>). Order by <code>avg_price DESC</code>.</p>
              `,
              seedSql: SEED_CATALOG,
              starterCode: `-- Group products by category
`,
              expectedSql: `SELECT category, COUNT(*) AS item_count, ROUND(AVG(price), 2) AS avg_price FROM products GROUP BY category ORDER BY avg_price DESC;`,
              orderMatters: true,
              hints: [
                "`GROUP BY category ORDER BY avg_price DESC`"
              ]
            },
            {
              id: "sql-u2-l2-ch2",
              shortTitle: "Monthly Revenue",
              title: "Lab S2.2B: Monthly Paid Revenue (`STRFTIME` + `GROUP BY`)",
              shortGoal: "Group paid orders by `YYYY-MM` month and sum `total_cents`.",
              promptHtml: `
                <p>From <code>orders</code> (only <code>status = 'PAID'</code>), select <code>month</code> (<code>STRFTIME('%Y-%m', order_date)</code>) and <code>revenue_cents</code> (<code>SUM(total_cents)</code>), grouped by <code>month</code> and ordered by <code>month ASC</code>.</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `-- Monthly revenue for PAID orders
`,
              expectedSql: `SELECT STRFTIME('%Y-%m', order_date) AS month, SUM(total_cents) AS revenue_cents FROM orders WHERE status = 'PAID' GROUP BY STRFTIME('%Y-%m', order_date) ORDER BY month ASC;`,
              orderMatters: true,
              hints: [
                "`WHERE status = 'PAID'` goes BEFORE `GROUP BY`!"
              ]
            }
          ]
        },
        {
          id: "sql-u2-l3",
          code: "S2.3",
          title: "`HAVING` vs. `WHERE` & Conditional Aggregation",
          summary: "Filter grouped aggregates with `HAVING` and compute side-by-side pivoted counts using `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`.",
          objectives: [
            "Filter rows before grouping (`WHERE`) vs groups after (`HAVING`)",
            "Combine `WHERE`, `GROUP BY`, `HAVING`, and `ORDER BY` in exact order",
            "Write conditional aggregations (`SUM(CASE WHEN ...)`)"
          ],
          conceptHtml: `
            <h3>1. <code>WHERE</code> vs. <code>HAVING</code></h3>
            <p><code>WHERE</code> filters individual rows <strong>before</strong> <code>GROUP BY</code> builds buckets (faster because fewer rows enter grouping!). <code>HAVING</code> runs <strong>after</strong> <code>GROUP BY</code> to keep only buckets satisfying an aggregate condition (like <code>HAVING SUM(total_cents) &gt;= 20000</code>).</p>

            <h3>2. Conditional Aggregation (<code>SUM(CASE WHEN ...)</code>)</h3>
            <p>Want both paid count AND cancelled count in one row per customer? Put <code>CASE WHEN</code> inside <code>SUM(...)</code>:</p>
            <pre class="code-block"><code>SELECT customer_id,
       SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) AS paid_cnt,
       SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancel_cnt
FROM orders
GROUP BY customer_id;</code></pre>
          `,
          examples: [
            {
              title: "Filtering High-Spend Customers with `HAVING`",
              code: `SELECT customer_id,
       COUNT(*) AS paid_orders,
       SUM(total_cents) AS total_cents
FROM orders
WHERE status = 'PAID'
GROUP BY customer_id
HAVING COUNT(*) >= 2
ORDER BY total_cents DESC;`,
              seedSql: SEED_COMMERCE,
              predictPrompt: "Which customers placed at least 2 `PAID` orders?",
              expectedOutput: "customer_id=3 (2 orders, 31500), customer_id=1 (3 orders, 24000)",
              explanation: "`WHERE status = 'PAID'` drops cancelled orders first, `GROUP BY customer_id` counts paid orders, and `HAVING COUNT(*) >= 2` keeps repeat buyers."
            }
          ],
          questions: [
            {
              id: "sql-u2-l3-q1",
              type: "mcq",
              prompt: "Why is `WHERE status = 'PAID' GROUP BY customer_id` better than `GROUP BY customer_id, status HAVING status = 'PAID'`?",
              options: [
                "Filtering rows in `WHERE` before grouping avoids building unnecessary buckets for cancelled rows (and allows using an index on `status`!)",
                "`HAVING` doesn't support string comparisons",
                "`WHERE` is only for numbers",
                "They always do identical work"
              ],
              answerIndex: 0,
              optionExplanations: [
                "Correct! Filter individual row attributes in `WHERE`, and reserve `HAVING` for aggregate conditions (`COUNT`, `SUM`, `AVG`).",
                "`HAVING` supports strings, just later in the pipeline.",
                "`WHERE` supports all types.",
                "Row-level filters belong in `WHERE` for performance."
              ],
              explanation: "Push non-aggregate filters into `WHERE` so `GROUP BY` processes fewer rows."
            },
            {
              id: "sql-u2-l3-q2",
              type: "mcq",
              prompt: "What does `SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END)` compute inside a `GROUP BY customer_id` query?",
              options: [
                "Total dollar amount",
                "Exact count of rows in that group where `status = 'PAID'`",
                "Always `1`",
                "Throws an error"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Adding `1` per matching row counts rows; summing `total_cents` sums dollars.",
                "Correct! Conditional aggregation sums `1` for matching rows and `0` otherwise.",
                "Sums across all rows in the bucket.",
                "Standard SQL idiom."
              ],
              explanation: "`SUM(CASE WHEN cond THEN 1 ELSE 0 END)` counts matching rows inside a group."
            },
            {
              id: "sql-u2-l3-q3",
              type: "mcq",
              prompt: "In what order MUST these clauses appear in a `SELECT` statement?",
              options: [
                "`SELECT ... FROM ... HAVING ... WHERE ... GROUP BY`",
                "`SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT`",
                "`SELECT ... FROM ... GROUP BY ... WHERE ... HAVING`",
                "`FROM ... SELECT ... WHERE ... GROUP BY`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "`WHERE` must precede `GROUP BY`, and `HAVING` follows `GROUP BY`.",
                "Correct! Standard SQL syntax order is `SELECT -> FROM -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT`.",
                "`WHERE` cannot follow `GROUP BY`.",
                "`SELECT` starts the query."
              ],
              explanation: "Memorize syntax order: `SELECT -> FROM -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT`."
            },
            {
              id: "sql-u2-l3-q4",
              type: "blank",
              prompt: "Which clause filters aggregated groups AFTER `GROUP BY`?",
              placeholder: "keyword",
              acceptedAnswers: ["HAVING"],
              caseSensitive: false,
              explanation: "`HAVING` evaluates aggregate predicates on each group."
            }
          ],
          challenges: [
            {
              id: "sql-u2-l3-ch1",
              shortTitle: "Large Departments",
              title: "Lab S2.3A: Departments with >= 2 Salaried Staff",
              shortGoal: "Filter out `NULL` salaries in `WHERE`, group by `dept`, and filter groups with `HAVING`.",
              promptHtml: `
                <p>From <code>employees</code> (ignoring rows where <code>salary IS NULL</code>), group by <code>dept</code> and return <code>dept</code> and <code>staff_cnt</code> (<code>COUNT(*)</code>) ONLY for departments with <code>COUNT(*) &gt;= 2</code>. Sort by <code>staff_cnt DESC</code>.</p>
              `,
              seedSql: SEED_CATALOG,
              starterCode: `-- Filter salary IS NOT NULL, GROUP BY dept, HAVING COUNT(*) >= 2
`,
              expectedSql: `SELECT dept, COUNT(*) AS staff_cnt FROM employees WHERE salary IS NOT NULL GROUP BY dept HAVING COUNT(*) >= 2 ORDER BY staff_cnt DESC;`,
              orderMatters: true,
              hints: [
                "`WHERE salary IS NOT NULL GROUP BY dept HAVING COUNT(*) >= 2`"
              ]
            },
            {
              id: "sql-u2-l3-ch2",
              shortTitle: "Order Status Pivot",
              title: "Lab S2.3B: Paid vs. Cancelled Orders per Customer",
              shortGoal: "Use conditional aggregation (`SUM(CASE WHEN ...)`) per `customer_id`.",
              promptHtml: `
                <p>From <code>orders</code>, group by <code>customer_id</code> and return: <code>customer_id</code>, <code>paid_count</code>, and <code>cancelled_count</code>, ordered by <code>customer_id ASC</code>.</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `-- Use SUM(CASE WHEN status = ... THEN 1 ELSE 0 END)
`,
              expectedSql: `SELECT customer_id, SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) AS paid_count, SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled_count FROM orders GROUP BY customer_id ORDER BY customer_id ASC;`,
              orderMatters: true,
              hints: [
                "`SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) AS paid_count`"
              ]
            }
          ]
        }
      ],
      capstone: {
        id: "sql-u2-capstone",
        title: "SQL Unit 2 Capstone: Sales & Revenue Analytics Report",
        summary: "Synthesize `COUNT`, `SUM`, `AVG`, `GROUP BY`, `HAVING`, and conditional aggregation.",
        objectives: [
          "Separate row-level `WHERE` from group-level `HAVING`",
          "Build a multi-metric revenue report"
        ],
        questions: [
          {
            id: "sql-u2-cap-q1",
            type: "mcq",
            prompt: "You want departments whose average non-null salary exceeds `130000`, ignoring interns (`title <> 'Intern'`). Where does each filter belong?",
            options: [
              "Both in `HAVING`",
              "`title <> 'Intern'` in `WHERE`; `AVG(salary) > 130000` in `HAVING`",
              "Both in `WHERE`",
              "`AVG(salary) > 130000` in `WHERE`; `title <> 'Intern'` in `HAVING`"
            ],
            answerIndex: 1,
            optionExplanations: [
              "`title` isn't a group column.",
              "Correct! Row filter goes in `WHERE`, aggregate filter goes in `HAVING`.",
              "Aggregates aren't allowed in `WHERE`.",
              "Reversed."
            ],
            explanation: "Row filters -> `WHERE`; aggregate filters -> `HAVING`."
          },
          {
            id: "sql-u2-cap-q2",
            type: "blank",
            prompt: "In a `SELECT` query, if you use `COUNT(*)` and a regular column `dept`, what clause MUST list `dept`?",
            placeholder: "two words",
            acceptedAnswers: ["GROUP BY"],
            caseSensitive: false,
            explanation: "`GROUP BY dept` tells SQL to aggregate per department."
          }
        ],
        challenge: {
          id: "sql-u2-cap-ch",
          shortTitle: "Revenue Analytics",
          title: "SQL Unit 2 Capstone Lab: High-Value Buyer Report",
          shortGoal: "Combine `WHERE`, `GROUP BY`, `HAVING`, and `ROUND` on `orders`.",
          promptHtml: `
            <p>From <code>orders</code> (considering only <code>status = 'PAID'</code>), group by <code>customer_id</code> and return <code>customer_id</code>, <code>order_cnt</code> (<code>COUNT(*)</code>), <code>total_cents</code> (<code>SUM(total_cents)</code>), and <code>avg_cents</code> (<code>ROUND(AVG(total_cents), 0)</code>) ONLY for customers whose <code>SUM(total_cents) &gt;= 25000</code>, ordered by <code>total_cents DESC</code>.</p>
          `,
          seedSql: SEED_COMMERCE,
          starterCode: `-- High-value buyer report on PAID orders
`,
          expectedSql: `SELECT customer_id, COUNT(*) AS order_cnt, SUM(total_cents) AS total_cents, ROUND(AVG(total_cents), 0) AS avg_cents FROM orders WHERE status = 'PAID' GROUP BY customer_id HAVING SUM(total_cents) >= 25000 ORDER BY total_cents DESC;`,
          orderMatters: true,
          hints: [
            "`HAVING SUM(total_cents) >= 25000`"
          ]
        }
      }
    },

    // =========================================================================
    // SQL UNIT 3: MULTI-TABLE JOINS & RELATIONAL MODELING
    // =========================================================================
    {
      id: "sql-u3",
      number: 3,
      title: "Multi-Table Joins & Relational Modeling",
      flashcards: [
        {
          id: "fc-sql-u3-1",
          front: "How do you find all customers who have placed **ZERO** orders in SQL?",
          back: "`SELECT c.name FROM customers c LEFT JOIN orders o ON c.id = o.customer_id WHERE o.id IS NULL;` (Anti-Join pattern!)."
        },
        {
          id: "fc-sql-u3-2",
          front: "Why does filtering a `LEFT JOIN`'s right-table column in `WHERE` (like `WHERE o.status = 'PAID'`) silently turn your `LEFT JOIN` into an `INNER JOIN`?",
          back: "Unmatched left rows produce `o.status = NULL`, which fails `o.status = 'PAID'` in `WHERE`! Put right-table filters inside the `ON` clause (`AND o.status = 'PAID'`) to preserve unmatched left rows."
        }
      ],
      lessons: [
        {
          id: "sql-u3-l1",
          code: "S3.1",
          title: "Foreign Keys, 1-to-Many & Many-to-Many Schemas",
          summary: "Understand why relational databases normalize data into linked tables using Primary Keys, Foreign Keys, and junction tables.",
          objectives: [
            "Trace 1-to-Many (`customers` -> `orders`) via Foreign Keys",
            "Explain Many-to-Many modeling using a junction table (`order_items`)",
            "Prevent data duplication and update anomalies via normalization"
          ],
          conceptHtml: `
            <h3>1. Why Split Data Across Tables?</h3>
            <p>Storing a customer's city and tier inside every order row wastes space and creates update anomalies when Alice moves cities. Instead, store Alice once in <code>customers(id=1, ...)</code> and store only <code>customer_id = 1</code> (a <strong>Foreign Key</strong>) on each row in <code>orders</code>.</p>

            <h3>2. 1-to-Many vs. Many-to-Many</h3>
            <ul>
              <li><strong>1-to-Many:</strong> One customer has many orders (<code>orders.customer_id</code> references <code>customers.id</code>).</li>
              <li><strong>Many-to-Many:</strong> An order contains many products, and a product appears in many orders—modeled with a <strong>junction table</strong> <code>order_items(order_id, product_id, qty)</code>!</li>
            </ul>
          `,
          examples: [
            {
              title: "Exploring Linked Foreign Keys (`customers` & `orders`)",
              code: `SELECT o.id AS order_id, c.name AS customer, o.total_cents
FROM orders o
JOIN customers c ON o.customer_id = c.id
ORDER BY o.id
LIMIT 4;`,
              seedSql: SEED_COMMERCE,
              predictPrompt: "Why do we write `o.id` and `c.name` instead of bare `id`?",
              expectedOutput: "10 | Alice | 12000\n11 | Alice | 4500\n12 | Bob | 8000\n13 | Carla | 22000",
              explanation: "Both `orders` and `customers` have an `id` column, so table aliases (`o.id`, `c.id`) prevent ambiguity."
            }
          ],
          questions: [
            {
              id: "sql-u3-l1-q1",
              type: "mcq",
              prompt: "In a university database where a `Student` enrolls in many `Course`s and each `Course` has many `Student`s, how is that Many-to-Many relationship modeled?",
              options: [
                "Put a comma-separated string `'CS101,MATH200'` in `students.courses`",
                "Create a junction table `enrollments(student_id, course_id)` with Foreign Keys to both tables",
                "Duplicate the entire `students` row per course",
                "Use `LEFT JOIN` without keys"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Comma-separated strings violate First Normal Form and can't use Foreign Keys or indexes cleanly.",
                "Correct! A junction/bridge table decomposes Many-to-Many into two 1-to-Many relationships.",
                "Causes update/delete anomalies.",
                "Schema design precedes querying."
              ],
              explanation: "Many-to-Many relationships always use a junction table holding both Foreign Keys."
            },
            {
              id: "sql-u3-l1-q2",
              type: "mcq",
              prompt: "What happens if you join two tables (`customers` and `orders`) WITHOUT an `ON` condition (`FROM customers CROSS JOIN orders`)?",
              options: [
                "Automatically joins on `id`",
                "Produces a Cartesian product (`M * N` rows, pairing every customer with every order)",
                "Returns 0 rows",
                "Updates both tables"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Never guesses join columns unless `NATURAL JOIN` is used (which is error-prone).",
                "Correct! Without an `ON` condition, SQL pairs every left row with every right row.",
                "Returns `M * N` rows.",
                "`SELECT` never mutates tables."
              ],
              explanation: "Always provide an explicit `ON left.fk = right.pk` join condition."
            },
            {
              id: "sql-u3-l1-q3",
              type: "mcq",
              prompt: "In `orders(id, customer_id, ...)`, which column is the **Foreign Key**?",
              options: ["`orders.id`", "`orders.customer_id`", "`orders.status`", "`customers.tier`"],
              answerIndex: 1,
              optionExplanations: [
                "`orders.id` is the Primary Key of `orders`.",
                "Correct! `orders.customer_id` references `customers.id`.",
                "`status` is an attribute.",
                "`tier` is an attribute on `customers`."
              ],
              explanation: "A Foreign Key stores the Primary Key of a related parent table."
            },
            {
              id: "sql-u3-l1-q4",
              type: "blank",
              prompt: "Which keyword specifies the matching condition between two joined tables (`JOIN customers c ____ o.customer_id = c.id`)?",
              placeholder: "keyword",
              acceptedAnswers: ["ON"],
              caseSensitive: false,
              explanation: "`ON` specifies the join matching predicate."
            }
          ],
          challenges: [
            {
              id: "sql-u3-l1-ch1",
              shortTitle: "Order Owners",
              title: "Lab S3.1A: Join Paid Orders with Customer Tiers",
              shortGoal: "Join `orders` and `customers` for `PAID` orders.",
              promptHtml: `
                <p>Select <code>o.id AS order_id</code>, <code>c.name</code>, <code>c.tier</code>, and <code>o.total_cents</code> for all <code>PAID</code> orders, ordered by <code>o.id ASC</code>.</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `-- Join orders o and customers c where o.status = 'PAID'
`,
              expectedSql: `SELECT o.id AS order_id, c.name, c.tier, o.total_cents FROM orders o INNER JOIN customers c ON o.customer_id = c.id WHERE o.status = 'PAID' ORDER BY o.id ASC;`,
              orderMatters: true,
              hints: [
                "`INNER JOIN customers c ON o.customer_id = c.id WHERE o.status = 'PAID'`"
              ]
            },
            {
              id: "sql-u3-l1-ch2",
              shortTitle: "Tier Revenue",
              title: "Lab S3.1B: Paid Revenue by Customer Tier",
              shortGoal: "Combine `JOIN` with `GROUP BY c.tier`.",
              promptHtml: `
                <p>Join <code>customers c</code> and <code>orders o</code> (only <code>o.status = 'PAID'</code>), group by <code>c.tier</code>, and select <code>c.tier</code> and <code>SUM(o.total_cents) AS tier_revenue</code>, sorted by <code>tier_revenue DESC</code>.</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `-- Paid revenue grouped by customer tier
`,
              expectedSql: `SELECT c.tier, SUM(o.total_cents) AS tier_revenue FROM customers c INNER JOIN orders o ON c.id = o.customer_id WHERE o.status = 'PAID' GROUP BY c.tier ORDER BY tier_revenue DESC;`,
              orderMatters: true,
              hints: [
                "`GROUP BY c.tier ORDER BY tier_revenue DESC`"
              ]
            }
          ]
        },
        {
          id: "sql-u3-l2",
          code: "S3.2",
          title: "`INNER JOIN` & Multi-Table Queries",
          summary: "Chain multiple `INNER JOIN`s across 3+ tables cleanly with aliases and combine joins with `GROUP BY` and `HAVING`.",
          objectives: [
            "Join 3 tables (`customers -> orders -> returns`) with clean aliases",
            "Compute net metrics across joined tables",
            "Avoid fan-out double-counting bugs when joining 1-to-many tables"
          ],
          conceptHtml: `
            <h3>1. Chaining <code>INNER JOIN</code> Across 3+ Tables</h3>
            <p><code>INNER JOIN</code> keeps only rows that have a match on <strong>both</strong> sides. You can chain as many joins as needed: <code>FROM customers c INNER JOIN orders o ON c.id = o.customer_id INNER JOIN returns r ON o.id = r.order_id</code>.</p>

            <div class="callout warn">
              <strong>The Join Fan-Out Double-Counting Trap</strong>
              If an order has 2 items in <code>order_items</code> and you join <code>orders</code> with <code>order_items</code>, <code>orders.total_cents</code> appears <strong>twice</strong>—so <code>SUM(o.total_cents)</code> doubles it! Aggregate child tables first or sum line-item amounts directly.
            </div>
          `,
          examples: [
            {
              title: "3-Table Join (`customers -> orders -> returns`)",
              code: `SELECT c.name, o.id AS order_id, r.reason, r.refund_cents
FROM returns r
INNER JOIN orders o ON r.order_id = o.id
INNER JOIN customers c ON o.customer_id = c.id
ORDER BY r.id;`,
              seedSql: SEED_COMMERCE,
              predictPrompt: "Which customers appear when `returns` is inner-joined to `orders` and `customers`?",
              expectedOutput: "Alice (order 11, Damaged, 4500) and Carla (order 14, Wrong size, 5000)",
              explanation: "Only orders `11` (Alice) and `14` (Carla) have matching rows in `returns`."
            }
          ],
          questions: [
            {
              id: "sql-u3-l2-q1",
              type: "mcq",
              prompt: "In `customers INNER JOIN orders`, what happens to `Devon` (a customer with 0 orders)?",
              options: [
                "`Devon` appears with `NULL` order columns",
                "`Devon` is excluded from the result because `INNER JOIN` requires a match in both tables",
                "Throws a Foreign Key error",
                "`Devon` gets matched to order `10`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "That behavior is `LEFT JOIN`, not `INNER JOIN`.",
                "Correct! `INNER JOIN` emits only matching pairs.",
                "No error.",
                "Matches only equal keys."
              ],
              explanation: "`INNER JOIN` returns the intersection of matching keys."
            },
            {
              id: "sql-u3-l2-q2",
              type: "mcq",
              prompt: "You join `orders` (1 row, `shipping=10`) with `order_items` (3 rows) and run `SUM(o.shipping)`. What happens?",
              options: [
                "Returns `10`",
                "Returns `30` (shipping is counted once per joined item row—a fan-out bug!)",
                "SQL refuses to run",
                "Returns `NULL`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "`o.shipping` is duplicated across all 3 joined rows.",
                "Correct! Watch out for 1-to-many join fan-out before running `SUM` on parent columns.",
                "SQL runs it happily and returns the inflated sum.",
                "Not null."
              ],
              explanation: "Never `SUM` a parent table column after joining a 1-to-many child table."
            },
            {
              id: "sql-u3-l2-q3",
              type: "mcq",
              prompt: "Why are short table aliases (`c`, `o`, `r`) standard practice in multi-table joins?",
              options: [
                "Required by the SQL standard",
                "They disambiguate identical column names (`c.id` vs `o.id`) concisely and are mandatory for self-joins",
                "They make queries skip indexes",
                "They turn `INNER JOIN` into `LEFT JOIN`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Optional for distinct tables, mandatory for self-joins.",
                "Correct! Clean aliases prevent ambiguous column errors.",
                "Indexes still apply.",
                "Aliases don't change join semantics."
              ],
              explanation: "Aliases clarify column ownership cleanly across joins."
            },
            {
              id: "sql-u3-l2-q4",
              type: "blank",
              prompt: "Which join type returns ONLY rows that match in BOTH tables?",
              placeholder: "two words",
              acceptedAnswers: ["INNER JOIN", "JOIN"],
              caseSensitive: false,
              explanation: "`INNER JOIN` (or plain `JOIN`) keeps only matched rows."
            }
          ],
          challenges: [
            {
              id: "sql-u3-l2-ch1",
              shortTitle: "City Revenue",
              title: "Lab S3.2A: Paid Order Count & Spend by City",
              shortGoal: "Join `customers` and `orders` and aggregate per `c.city`.",
              promptHtml: `
                <p>Join <code>customers c</code> and <code>orders o</code> (only <code>o.status = 'PAID'</code>), group by <code>c.city</code>, and select <code>c.city</code>, <code>paid_orders</code> (<code>COUNT(*)</code>), and <code>city_cents</code> (<code>SUM(o.total_cents)</code>), ordered by <code>city_cents DESC</code>.</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `-- Paid order count and spend by customer city
`,
              expectedSql: `SELECT c.city, COUNT(*) AS paid_orders, SUM(o.total_cents) AS city_cents FROM customers c INNER JOIN orders o ON c.id = o.customer_id WHERE o.status = 'PAID' GROUP BY c.city ORDER BY city_cents DESC;`,
              orderMatters: true,
              hints: [
                "`WHERE o.status = 'PAID' GROUP BY c.city ORDER BY city_cents DESC`"
              ]
            },
            {
              id: "sql-u3-l2-ch2",
              shortTitle: "Refunded Orders",
              title: "Lab S3.2B: Customer Return & Refund Report (3-Table Join)",
              shortGoal: "Join `returns`, `orders`, and `customers` to inspect refunds.",
              promptHtml: `
                <p>Join <code>returns r</code>, <code>orders o</code>, and <code>customers c</code> to return <code>c.name</code>, <code>o.id AS order_id</code>, <code>o.total_cents</code>, and <code>r.refund_cents</code>, ordered by <code>r.refund_cents DESC</code>.</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `-- 3-table inner join from returns -> orders -> customers
`,
              expectedSql: `SELECT c.name, o.id AS order_id, o.total_cents, r.refund_cents FROM returns r INNER JOIN orders o ON r.order_id = o.id INNER JOIN customers c ON o.customer_id = c.id ORDER BY r.refund_cents DESC;`,
              orderMatters: true,
              hints: [
                "`FROM returns r INNER JOIN orders o ON r.order_id = o.id INNER JOIN customers c ON o.customer_id = c.id`"
              ]
            }
          ]
        },
        {
          id: "sql-u3-l3",
          code: "S3.3",
          title: "`LEFT JOIN`, Anti-Joins, Self-Joins & `UNION`",
          summary: "Preserve unmatched rows with `LEFT JOIN`, find missing relationships via anti-joins, join a table to itself, and stack results with `UNION`.",
          objectives: [
            "Keep all left-table rows with `LEFT JOIN` + `COALESCE`",
            "Find unmatched records (`LEFT JOIN ... WHERE right.id IS NULL`)",
            "Write self-joins (employee -> manager) and choose `UNION` vs `UNION ALL`"
          ],
          conceptHtml: `
            <h3>1. <code>LEFT JOIN</code> &amp; The Anti-Join Pattern</h3>
            <p><code>LEFT JOIN</code> keeps <strong>every</strong> row from the left table, filling right-table columns with <code>NULL</code> when no match exists. Two massive interview patterns rely on this:</p>
            <ul>
              <li><strong>Zero-safe totals:</strong> <code>COUNT(o.id)</code> (NOT <code>COUNT(*)</code>, which counts the <code>NULL</code>-padded row as <code>1</code>!) and <code>COALESCE(SUM(o.total_cents), 0)</code>.</li>
              <li><strong>Anti-Join (find missing rows):</strong> <code>FROM customers c LEFT JOIN orders o ON c.id = o.customer_id WHERE o.id IS NULL</code> returns customers with zero orders!</li>
            </ul>

            <h3>2. Self-Joins &amp; <code>UNION</code> vs. <code>UNION ALL</code></h3>
            <p>To look up an employee's manager inside the same <code>employees</code> table, alias it twice: <code>FROM employees e LEFT JOIN employees m ON e.manager_id = m.id</code>. To stack rows vertically from two queries, <code>UNION ALL</code> keeps all rows fast (<code>O(n)</code>), whereas <code>UNION</code> deduplicates (<code>O(n log n)</code>).</p>
          `,
          examples: [
            {
              title: "Self-Join (`employees` -> `manager`)",
              code: `SELECT e.name AS employee,
       COALESCE(m.name, 'Top Exec') AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id
ORDER BY e.id;`,
              seedSql: SEED_COMMERCE,
              predictPrompt: "Why did we use `LEFT JOIN` instead of `INNER JOIN` on the self-join?",
              expectedOutput: "Ada (Top Exec), Alan (Ada), Elena (Alan), Maya (Top Exec), Sam (Maya)",
              explanation: "Executives (`Ada` and `Maya`) have `manager_id = NULL`; `LEFT JOIN` preserves them instead of dropping them."
            }
          ],
          questions: [
            {
              id: "sql-u3-l3-q1",
              type: "mcq",
              prompt: "When counting orders per customer using `customers c LEFT JOIN orders o ON c.id = o.customer_id`, why is `COUNT(*)` WRONG for `Devon` (who has 0 orders)?",
              options: [
                "`COUNT(*)` throws an error on `LEFT JOIN`",
                "`COUNT(*)` counts the `NULL`-padded row for `Devon`, reporting `1` instead of `0`! Use `COUNT(o.id)` instead",
                "`COUNT(*)` returns `NULL`",
                "`COUNT(*)` skips `Devon`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Runs cleanly with a subtle bug.",
                "Correct! `COUNT(o.id)` ignores `NULL`, accurately returning `0` for `Devon`.",
                "`COUNT(*)` returns `1`.",
                "`LEFT JOIN` keeps `Devon`."
              ],
              explanation: "Always use `COUNT(right_table.id)` on a `LEFT JOIN` so unmatched rows count as `0`."
            },
            {
              id: "sql-u3-l3-q2",
              type: "mcq",
              prompt: "You run `SELECT c.name, o.total_cents FROM customers c LEFT JOIN orders o ON c.id = o.customer_id WHERE o.status = 'PAID';`. What happens to `Devon` (0 orders)?",
              options: [
                "`Devon` stays with `NULL`",
                "`Devon` disappears! Putting `o.status = 'PAID'` in `WHERE` rejects `o.status = NULL`—move it into the `ON` clause (`AND o.status = 'PAID'`)",
                "SQL syntax error",
                "`Devon` gets `0`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "`WHERE o.status = 'PAID'` filters out `NULL`!",
                "Correct! Right-table filters must go in `ON` to preserve unmatched left rows.",
                "Valid SQL, turns `LEFT JOIN` into `INNER JOIN`.",
                "Row is dropped."
              ],
              explanation: "Filter right-table attributes inside `ON ... AND o.status = 'PAID'` on a `LEFT JOIN`."
            },
            {
              id: "sql-u3-l3-q3",
              type: "mcq",
              prompt: "When should you prefer `UNION ALL` over `UNION`?",
              options: [
                "When you want to remove duplicates",
                "When duplicates are impossible or should be kept, because `UNION ALL` skips the extra deduplication sort/hash",
                "When columns have different counts",
                "Never"
              ],
              answerIndex: 1,
              optionExplanations: [
                "`UNION` removes duplicates.",
                "Correct! `UNION ALL` avoids unnecessary `DISTINCT` work when stacking disjoint sets.",
                "Both require identical column counts.",
                "`UNION ALL` is preferred by default unless dedup is required."
              ],
              explanation: "`UNION ALL` is faster because it does not deduplicate."
            },
            {
              id: "sql-u3-l3-q4",
              type: "blank",
              prompt: "Complete the anti-join to find customers with 0 orders: `SELECT c.name FROM customers c LEFT JOIN orders o ON c.id = o.customer_id WHERE ____;`",
              placeholder: "o.id ...",
              acceptedAnswers: ["o.id IS NULL"],
              caseSensitive: false,
              explanation: "Unmatched left rows have `o.id IS NULL`."
            }
          ],
          challenges: [
            {
              id: "sql-u3-l3-ch1",
              shortTitle: "Zero-Order Customers",
              title: "Lab S3.3A: Find Customers with Zero Orders (Anti-Join)",
              shortGoal: "Use `LEFT JOIN ... WHERE o.id IS NULL` to find `Devon`.",
              promptHtml: `
                <p>Select <code>c.id, c.name</code> for every customer who has <strong>never</strong> placed an order in <code>orders</code>, ordered by <code>c.id ASC</code>.</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `-- Anti-join customers with zero orders
`,
              expectedSql: `SELECT c.id, c.name FROM customers c LEFT JOIN orders o ON c.id = o.customer_id WHERE o.id IS NULL ORDER BY c.id ASC;`,
              orderMatters: true,
              hints: [
                "`LEFT JOIN orders o ON c.id = o.customer_id WHERE o.id IS NULL`"
              ]
            },
            {
              id: "sql-u3-l3-ch2",
              shortTitle: "All Customer Spend",
              title: "Lab S3.3B: Paid Spend for Every Customer (Including $0)",
              shortGoal: "Combine `LEFT JOIN ... ON ... AND o.status = 'PAID'` with `COUNT(o.id)` and `COALESCE`.",
              promptHtml: `
                <p>List <strong>every</strong> customer (including <code>Bob</code> who only cancelled and <code>Devon</code> who ordered nothing!): return <code>c.name</code>, <code>paid_orders</code> (<code>COUNT(o.id)</code>), and <code>paid_cents</code> (<code>COALESCE(SUM(o.total_cents), 0)</code>), ordered by <code>paid_cents DESC, c.name ASC</code>.</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `-- Put AND o.status = 'PAID' inside ON so unmatched customers stay!
`,
              expectedSql: `SELECT c.name, COUNT(o.id) AS paid_orders, COALESCE(SUM(o.total_cents), 0) AS paid_cents FROM customers c LEFT JOIN orders o ON c.id = o.customer_id AND o.status = 'PAID' GROUP BY c.id, c.name ORDER BY paid_cents DESC, c.name ASC;`,
              orderMatters: true,
              hints: [
                "`LEFT JOIN orders o ON c.id = o.customer_id AND o.status = 'PAID'`",
                "Use `COUNT(o.id)` and `COALESCE(SUM(o.total_cents), 0)`."
              ]
            }
          ]
        }
      ],
      capstone: {
        id: "sql-u3-capstone",
        title: "SQL Unit 3 Capstone: E-Commerce Orders & Returns Audit",
        summary: "Synthesize `INNER JOIN`, `LEFT JOIN`, `COALESCE`, self-joins, and multi-table aggregation.",
        objectives: [
          "Preserve unmatched rows across multi-table joins",
          "Build a Net Customer Spend (Paid minus Refunds) audit"
        ],
        questions: [
          {
            id: "sql-u3-cap-q1",
            type: "mcq",
            prompt: "In `employees e LEFT JOIN employees m ON e.manager_id = m.id`, how do you list employees who earn **more than their direct manager**?",
            options: [
              "`WHERE e.salary > m.salary`",
              "`GROUP BY e.id`",
              "`HAVING e.salary > m.salary`",
              "`UNION ALL`"
            ],
            answerIndex: 0,
            optionExplanations: [
              "Correct! After self-joining `e` with `m`, compare `e.salary > m.salary` (which safely skips employees whose `m.salary` is `NULL`).",
              "No grouping needed.",
              "Not an aggregate.",
              "Unrelated."
            ],
            explanation: "Self-joins let you compare a row's column directly against its parent row's column."
          },
          {
            id: "sql-u3-cap-q2",
            type: "blank",
            prompt: "When computing `COUNT` of right-table matches in a `LEFT JOIN`, write `COUNT(____)` instead of `COUNT(*)` so unmatched rows yield `0`.",
            placeholder: "right.id",
            acceptedAnswers: ["o.id", "right.id", "r.id"],
            caseSensitive: false,
            explanation: "`COUNT(right.id)` counts only non-null matched rows."
          }
        ],
        challenge: {
          id: "sql-u3-cap-ch",
          shortTitle: "Net Customer Audit",
          title: "SQL Unit 3 Capstone Lab: Customer Paid vs. Refund Audit",
          shortGoal: "Join `customers`, `orders`, and `returns` cleanly without dropping customers.",
          promptHtml: `
            <p>For every customer in <code>customers</code>, compute their <code>gross_paid_cents</code> (sum of <code>PAID</code> orders, 0 if none) and <code>refund_cents</code> (sum of refunds on their orders, 0 if none). Hint: join <code>customers c LEFT JOIN orders o ON c.id = o.customer_id AND o.status = 'PAID' LEFT JOIN returns r ON o.id = r.order_id</code>! (Note: in our seed data each order has at most 1 return, so no fan-out!) Return <code>c.name, gross_paid_cents, refund_cents</code> ordered by <code>gross_paid_cents DESC, c.name ASC</code>.</p>
          `,
          seedSql: SEED_COMMERCE,
          starterCode: `-- Customer gross paid and refund cents for ALL customers
`,
          expectedSql: `SELECT c.name, COALESCE(SUM(o.total_cents), 0) AS gross_paid_cents, COALESCE(SUM(r.refund_cents), 0) AS refund_cents FROM customers c LEFT JOIN orders o ON c.id = o.customer_id AND o.status = 'PAID' LEFT JOIN returns r ON o.id = r.order_id GROUP BY c.id, c.name ORDER BY gross_paid_cents DESC, c.name ASC;`,
          orderMatters: true,
          hints: [
            "`COALESCE(SUM(o.total_cents), 0) AS gross_paid_cents, COALESCE(SUM(r.refund_cents), 0) AS refund_cents`"
          ]
        }
      }
    },

    // =========================================================================
    // SQL UNIT 4: SUBQUERIES, CTES, WINDOW FUNCTIONS, INDEXES & PERFORMANCE
    // =========================================================================
    {
      id: "sql-u4",
      number: 4,
      title: "CTEs, Window Functions, Indexes & Performance",
      flashcards: [
        {
          id: "fc-sql-u4-1",
          front: "How do Window Functions (`OVER (PARTITION BY ... ORDER BY ...)`) differ from `GROUP BY`?",
          back: "`GROUP BY` collapses each bucket into a single summary row; Window Functions compute aggregates/ranks over a partition while **keeping every individual row intact**."
        },
        {
          id: "fc-sql-u4-2",
          front: "What is the N+1 Query Problem in Java/Spring backends, and how do you fix it?",
          back: "Fetching `N` orders with 1 query and then running `N` separate queries in a Java loop to fetch each order's customer (`1 + N` DB round-trips). Fix with a `JOIN` or batch `WHERE id IN (...)` query."
        }
      ],
      lessons: [
        {
          id: "sql-u4-l1",
          code: "S4.1",
          title: "Subqueries, `EXISTS` vs. `IN` & Common Table Expressions (`WITH`)",
          summary: "Break complex analytical queries into readable steps with CTEs (`WITH`) and understand scalar subqueries and `EXISTS`.",
          objectives: [
            "Write scalar and `IN` / `EXISTS` subqueries",
            "Refactor nested subqueries into clean `WITH cte AS (...)` steps",
            "Solve 'above-average' and 'top category' queries cleanly"
          ],
          conceptHtml: `
            <h3>1. Subqueries &amp; <code>EXISTS</code> vs. <code>IN</code></h3>
            <p>A subquery nests a <code>SELECT</code> inside another query—for example, <code>WHERE salary &gt; (SELECT AVG(salary) FROM employees)</code>. Note a classic trap: <code>WHERE id NOT IN (SELECT manager_id FROM employees)</code> returns <strong>0 rows</strong> if the subquery contains ANY <code>NULL</code> (because <code>x != NULL</code> is UNKNOWN)! Prefer <code>NOT EXISTS</code> or filter <code>IS NOT NULL</code> inside the subquery.</p>

            <h3>2. Common Table Expressions (<code>WITH</code> / CTEs)</h3>
            <p>Instead of unreadable 3-level nested subqueries, chain named temporary views at the top using <code>WITH</code>:</p>
            <pre class="code-block"><code>WITH customer_totals AS (
    SELECT customer_id, SUM(total_cents) AS spent
    FROM orders WHERE status = 'PAID'
    GROUP BY customer_id
)
SELECT c.name, ct.spent
FROM customer_totals ct
JOIN customers c ON ct.customer_id = c.id;</code></pre>
          `,
          examples: [
            {
              title: "CTE Refactoring + Above-Average Filter",
              code: `WITH dept_avg AS (
    SELECT dept, AVG(salary) AS avg_sal
    FROM employees
    WHERE salary IS NOT NULL
    GROUP BY dept
)
SELECT e.name, e.dept, e.salary, ROUND(d.avg_sal, 0) AS dept_avg
FROM employees e
JOIN dept_avg d ON e.dept = d.dept
WHERE e.salary > d.avg_sal
ORDER BY e.salary DESC;`,
              seedSql: SEED_CATALOG,
              predictPrompt: "What does this CTE query find?",
              expectedOutput: "Grace Hopper (185000 > 161667) and Ada Lovelace (165000 > 161667) and Maya Patel (140000 > 119000)",
              explanation: "The CTE computes each department's average first, then the outer query joins it back to compare each employee against their own department."
            }
          ],
          questions: [
            {
              id: "sql-u4-l1-q1",
              type: "mcq",
              prompt: "Why does `SELECT name FROM employees WHERE id NOT IN (SELECT manager_id FROM employees);` return **0 rows** when `manager_id` has a `NULL`?",
              options: [
                "`NOT IN` only works on strings",
                "`x NOT IN (1, 2, NULL)` expands to `x != 1 AND x != 2 AND x != NULL`, and `x != NULL` is UNKNOWN—making the whole `AND` never true!",
                "`NOT IN` is invalid syntax",
                "It throws a `NullPointerException`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "`NOT IN` works on integers.",
                "Correct! Filter `WHERE manager_id IS NOT NULL` inside the subquery, or use `LEFT JOIN ... IS NULL`!",
                "Valid SQL syntax.",
                "No exception—silently returns 0 rows."
              ],
              explanation: "A single `NULL` inside a `NOT IN (...)` subquery makes `NOT IN` return 0 rows!"
            },
            {
              id: "sql-u4-l1-q2",
              type: "mcq",
              prompt: "What is the main advantage of a `WITH` Common Table Expression (CTE) over deeply nested subqueries?",
              options: [
                "CTEs bypass primary keys",
                "CTEs make multi-step logic readable top-to-bottom and let you reference the same CTE multiple times",
                "CTEs persist permanently on disk like `CREATE TABLE`",
                "CTEs replace `SELECT`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "CTEs respect table keys.",
                "Correct! CTEs structure complex analytics into clear named stages.",
                "CTEs exist only for the duration of that single query.",
                "CTEs pair with `SELECT`."
              ],
              explanation: "CTEs exist for a single query and dramatically improve readability."
            },
            {
              id: "sql-u4-l1-q3",
              type: "mcq",
              prompt: "Which query finds employees earning MORE than the company average salary?",
              options: [
                "`SELECT name FROM employees WHERE salary > AVG(salary);`",
                "`SELECT name FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);`",
                "`SELECT name FROM employees HAVING salary > AVG(salary);`",
                "`SELECT name FROM employees ORDER BY AVG(salary);`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Cannot put `AVG` directly in `WHERE`.",
                "Correct! A scalar subquery computes the single average value first.",
                "Missing `GROUP BY` and misuse of `HAVING`.",
                "`ORDER BY` sorts, doesn't filter."
              ],
              explanation: "Use a scalar subquery `(SELECT AVG(...) ...)` inside `WHERE`."
            },
            {
              id: "sql-u4-l1-q4",
              type: "blank",
              prompt: "Which SQL keyword introduces one or more named Common Table Expressions at the top of a query?",
              placeholder: "keyword",
              acceptedAnswers: ["WITH"],
              caseSensitive: false,
              explanation: "`WITH cte_name AS (SELECT ...) SELECT ...` defines CTEs."
            }
          ],
          challenges: [
            {
              id: "sql-u4-l1-ch1",
              shortTitle: "Above Avg Earners",
              title: "Lab S4.1A: Employees Earning Above Company Average",
              shortGoal: "Use a scalar subquery in `WHERE` to compare against `AVG(salary)`.",
              promptHtml: `
                <p>Select <code>name, salary</code> from <code>employees</code> where <code>salary &gt; (SELECT AVG(salary) FROM employees)</code>, ordered by <code>salary DESC</code>.</p>
              `,
              seedSql: SEED_CATALOG,
              starterCode: `-- Scalar subquery against AVG(salary)
`,
              expectedSql: `SELECT name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees) ORDER BY salary DESC;`,
              orderMatters: true,
              hints: [
                "`WHERE salary > (SELECT AVG(salary) FROM employees)`"
              ]
            },
            {
              id: "sql-u4-l1-ch2",
              shortTitle: "CTE Top Spenders",
              title: "Lab S4.1B: Above-Average Customer Spend Using a CTE (`WITH`)",
              shortGoal: "Use a `WITH` CTE to compute per-customer paid spend, then return customers beating the average customer spend.",
              promptHtml: `
                <p>Write a CTE <code>cust_spend</code> computing <code>customer_id, SUM(total_cents) AS spent</code> for <code>PAID</code> orders. Then join with <code>customers c</code> to return <code>c.name, ct.spent</code> ONLY where <code>ct.spent &gt; (SELECT AVG(spent) FROM cust_spend)</code>, ordered by <code>ct.spent DESC</code>.</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `WITH cust_spend AS (
    -- TODO: paid spend per customer_id
    SELECT customer_id, SUM(total_cents) AS spent
    FROM orders
    WHERE status = 'PAID'
    GROUP BY customer_id
)
-- TODO: join customers c and filter ct.spent > (SELECT AVG(spent) FROM cust_spend)
`,
              expectedSql: `WITH cust_spend AS (SELECT customer_id, SUM(total_cents) AS spent FROM orders WHERE status = 'PAID' GROUP BY customer_id) SELECT c.name, ct.spent FROM cust_spend ct JOIN customers c ON ct.customer_id = c.id WHERE ct.spent > (SELECT AVG(spent) FROM cust_spend) ORDER BY ct.spent DESC;`,
              orderMatters: true,
              hints: [
                "Notice how referencing `cust_spend` twice (in `FROM` and in `AVG(spent)`) shows why CTEs are so clean!"
              ]
            }
          ]
        },
        {
          id: "sql-u4-l2",
          code: "S4.2",
          title: "Window Functions (`OVER`, `PARTITION BY`, `ROW_NUMBER`, `RANK`)",
          summary: "Rank rows within groups, compute running totals, and solve classic 'Top-N per group' SQL interview problems using Window Functions.",
          objectives: [
            "Keep row-level detail while aggregating over `OVER (PARTITION BY ...)`",
            "Contrast `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` on ties",
            "Solve Top-N per department using a CTE + `ROW_NUMBER()`"
          ],
          conceptHtml: `
            <h3>1. Window Functions vs. <code>GROUP BY</code></h3>
            <p><code>GROUP BY</code> squashes 10 employee rows into 1 department row. A <strong>Window Function</strong> adds an <code>OVER (...)</code> clause so every employee keeps their own row while seeing group-level ranks or running totals!</p>

            <h3>2. Ranking Ties: <code>ROW_NUMBER</code> vs. <code>RANK</code> vs. <code>DENSE_RANK</code></h3>
            <p>For scores <code>[100, 100, 90]</code> ordered descending:</p>
            <ul>
              <li><code>ROW_NUMBER()</code> &rarr; <code>1, 2, 3</code> (always unique sequential numbers)</li>
              <li><code>RANK()</code> &rarr; <code>1, 1, 3</code> (ties share rank, skips <code>2</code>)</li>
              <li><code>DENSE_RANK()</code> &rarr; <code>1, 1, 2</code> (ties share rank, NO gaps)</li>
            </ul>

            <h3>3. Top-N Per Group Pattern (Classic Interview Question)</h3>
            <p>SQL forbids window functions directly in <code>WHERE</code>. Wrap the window function inside a CTE (<code>WITH ranked AS (...)</code>) and filter <code>WHERE rn &lt;= 2</code> in the outer query!</p>
          `,
          examples: [
            {
              title: "Top-2 Highest-Paid Employees per Department",
              code: `WITH ranked AS (
    SELECT name, dept, salary,
           ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn
    FROM employees
    WHERE salary IS NOT NULL
)
SELECT dept, name, salary, rn
FROM ranked
WHERE rn <= 2
ORDER BY dept, rn;`,
              seedSql: SEED_CATALOG,
              predictPrompt: "Why do we put `ROW_NUMBER()` inside a `WITH` CTE before filtering `WHERE rn <= 2`?",
              expectedOutput: "Engineering: Grace (1), Ada (2) | Infrastructure: Linus (1) | Product: Maya (1), Sam (2)",
              explanation: "Window functions run AFTER `WHERE`, so filtering by `rn <= 2` requires wrapping in a CTE or subquery."
            }
          ],
          questions: [
            {
              id: "sql-u4-l2-q1",
              type: "mcq",
              prompt: "Given salaries `[200, 200, 150]` ordered descending, what values do `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` assign to `150`?",
              options: [
                "`3`, `2`, `2`",
                "`3`, `3`, `2`",
                "`2`, `2`, `2`",
                "`1`, `2`, `3`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "`RANK()` leaves a gap after a 2-way tie at rank `1`, jumping to `3`.",
                "Correct! `ROW_NUMBER -> 3`, `RANK -> 3` (1, 1, 3), `DENSE_RANK -> 2` (1, 1, 2).",
                "`ROW_NUMBER` is always unique (`1, 2, 3`).",
                "`150` is lowest so gets the highest rank number."
              ],
              explanation: "`RANK` skips numbers after ties; `DENSE_RANK` never skips."
            },
            {
              id: "sql-u4-l2-q2",
              type: "mcq",
              prompt: "What does `SUM(amount_cents) OVER (PARTITION BY account_id ORDER BY tx_date)` compute?",
              options: [
                "Total across the entire table",
                "A **running cumulative total** per account ordered chronologically by `tx_date`",
                "Only the final row per account",
                "Syntax error"
              ],
              answerIndex: 1,
              optionExplanations: [
                "`OVER ()` without `PARTITION BY` or `ORDER BY` sums the whole table.",
                "Correct! Adding `ORDER BY` inside `OVER (...)` turns `SUM` into a running prefix sum per partition.",
                "Window functions preserve all rows.",
                "Standard SQL."
              ],
              explanation: "`SUM(...) OVER (PARTITION BY ... ORDER BY ...)` computes running totals per group."
            },
            {
              id: "sql-u4-l2-q3",
              type: "mcq",
              prompt: "Why does `SELECT name, ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn FROM employees WHERE rn = 1;` fail?",
              options: [
                "`ROW_NUMBER` doesn't accept `ORDER BY`",
                "Window functions execute AFTER `WHERE`, so `rn` does not exist during `WHERE`—wrap it in a CTE first",
                "`rn` must be uppercase",
                "Missing `GROUP BY`"
              ],
              answerIndex: 1,
              optionExplanations: [
                "`ORDER BY` is standard inside `OVER(...)`.",
                "Correct! Execution order is `FROM -> WHERE -> GROUP BY -> HAVING -> Window Functions -> SELECT -> ORDER BY`.",
                "Case-insensitive.",
                "Window functions don't require `GROUP BY`."
              ],
              explanation: "Filter window results in an outer query over a CTE."
            },
            {
              id: "sql-u4-l2-q4",
              type: "blank",
              prompt: "Inside `OVER (____ dept ORDER BY salary DESC)`, what two keywords split rows into independent groups without collapsing rows?",
              placeholder: "two words",
              acceptedAnswers: ["PARTITION BY"],
              caseSensitive: false,
              explanation: "`PARTITION BY` defines window groups for each row's calculation."
            }
          ],
          challenges: [
            {
              id: "sql-u4-l2-ch1",
              shortTitle: "Top Earner / Dept",
              title: "Lab S4.2A: Highest-Paid Employee per Department (`ROW_NUMBER`)",
              shortGoal: "Use a CTE + `ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC)` to pick #1 per dept.",
              promptHtml: `
                <p>From <code>employees</code> (where <code>salary IS NOT NULL</code>), find the single highest-paid employee in each <code>dept</code>. Return <code>dept, name, salary</code> ordered by <code>salary DESC</code>.</p>
              `,
              seedSql: SEED_CATALOG,
              starterCode: `WITH ranked AS (
    -- TODO: ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn
    SELECT dept, name, salary, 1 AS rn
    FROM employees
    WHERE salary IS NOT NULL
)
SELECT dept, name, salary FROM ranked WHERE rn = 1 ORDER BY salary DESC;`,
              expectedSql: `WITH ranked AS (SELECT dept, name, salary, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn FROM employees WHERE salary IS NOT NULL) SELECT dept, name, salary FROM ranked WHERE rn = 1 ORDER BY salary DESC;`,
              orderMatters: true,
              hints: [
                "`ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn`"
              ]
            },
            {
              id: "sql-u4-l2-ch2",
              shortTitle: "Running Ledger",
              title: "Lab S4.2B: Running Order Spend per Customer",
              shortGoal: "Use `SUM(total_cents) OVER (PARTITION BY customer_id ORDER BY order_date)` on paid orders.",
              promptHtml: `
                <p>For <code>orders</code> with <code>status = 'PAID'</code>, return <code>customer_id, order_date, total_cents</code>, and <code>running_total</code> (<code>SUM(total_cents) OVER (PARTITION BY customer_id ORDER BY order_date)</code>), ordered by <code>customer_id ASC, order_date ASC</code>.</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `-- Running total of paid orders per customer
`,
              expectedSql: `SELECT customer_id, order_date, total_cents, SUM(total_cents) OVER (PARTITION BY customer_id ORDER BY order_date) AS running_total FROM orders WHERE status = 'PAID' ORDER BY customer_id ASC, order_date ASC;`,
              orderMatters: true,
              hints: [
                "`SUM(total_cents) OVER (PARTITION BY customer_id ORDER BY order_date) AS running_total`"
              ]
            }
          ]
        },
        {
          id: "sql-u4-l3",
          code: "S4.3",
          title: "Indexes, `EXPLAIN QUERY PLAN`, Transactions & N+1 Queries",
          summary: "Speed up queries from `O(n)` table scans to `O(log n)` B-tree index lookups, inspect plans, run ACID transactions, and avoid N+1 backend queries.",
          objectives: [
            "Read `EXPLAIN QUERY PLAN` (`SCAN` vs `SEARCH USING INDEX`)",
            "Design composite indexes (`(a, b)` leftmost prefix rule)",
            "Use `BEGIN / COMMIT / ROLLBACK` and eliminate N+1 queries in Java"
          ],
          conceptHtml: `
            <h3>1. B-Tree Indexes &amp; Leftmost Prefix Rule</h3>
            <p>Without an index, <code>WHERE account_id = 1</code> forces a full <code>O(n)</code> table scan (<code>SCAN ledger_tx</code>). Creating a B-tree index <code>CREATE INDEX idx_acct_date ON ledger_tx(account_id, tx_date);</code> narrows lookups to <code>O(log n)</code> (<code>SEARCH USING INDEX</code>). Remember the <strong>Leftmost Prefix Rule</strong>: an index on <code>(account_id, tx_date)</code> accelerates queries filtering <code>account_id</code> or <code>(account_id, tx_date)</code>—but NOT queries filtering ONLY <code>tx_date</code>! Indexes also slow down <code>INSERT</code>/<code>UPDATE</code> slightly, so index high-selectivity query keys rather than every column.</p>

            <h3>2. ACID Transactions &amp; The Backend N+1 Trap</h3>
            <ul>
              <li><strong>Transactions:</strong> Wrap multi-step updates inside <code>BEGIN; ... COMMIT;</code> (or <code>ROLLBACK;</code> on error) so partial updates never leave inconsistent state.</li>
              <li><strong>N+1 Query Problem:</strong> In a Java service, running <code>SELECT * FROM customers</code> (1 query) and then looping in Java to execute <code>SELECT * FROM orders WHERE customer_id = ?</code> per customer (N queries) causes <code>1 + N</code> network round-trips! Replace with a single <code>JOIN</code> or <code>WHERE customer_id IN (...)</code> query.</li>
            </ul>
          `,
          examples: [
            {
              title: "Inspecting Index Usage with `EXPLAIN QUERY PLAN`",
              code: `EXPLAIN QUERY PLAN
SELECT * FROM ledger_tx WHERE account_id = 1;`,
              seedSql: SEED_LEDGER,
              predictPrompt: "Does `ledger_tx` use `SCAN` or `SEARCH USING INDEX idx_ledger_account`?",
              expectedOutput: "0 | 0 | 0 | SEARCH ledger_tx USING INDEX idx_ledger_account (account_id=?)",
              explanation: "Because `idx_ledger_account` leads with `account_id`, the planner performs a fast `O(log n)` B-tree index search instead of a full `SCAN`."
            }
          ],
          questions: [
            {
              id: "sql-u4-l3-q1",
              type: "mcq",
              prompt: "You created `CREATE INDEX idx_orders_cust_date ON orders(customer_id, order_date);`. Which `WHERE` clause CANNOT use this B-tree index effectively?",
              options: [
                "`WHERE customer_id = 1`",
                "`WHERE customer_id = 1 AND order_date >= '2026-01-01'`",
                "`WHERE order_date >= '2026-01-01'` (only the second column!)",
                "All of them use it"
              ],
              answerIndex: 2,
              optionExplanations: [
                "Matches the leftmost column `customer_id`.",
                "Matches both leading columns.",
                "Correct! By the leftmost-prefix rule, an index on `(customer_id, order_date)` is sorted by `customer_id` first, so filtering only `order_date` cannot seek cleanly.",
                "Filtering only the trailing column misses the index prefix."
              ],
              explanation: "Composite B-tree indexes `(a, b)` speed up queries on `(a)` and `(a, b)`, not `(b)` alone."
            },
            {
              id: "sql-u4-l3-q2",
              type: "mcq",
              prompt: "A Spring endpoint fetches 50 blog posts (`SELECT * FROM posts LIMIT 50`) and then triggers 50 separate `SELECT * FROM comments WHERE post_id = ?` queries inside a loop. What is this anti-pattern called?",
              options: [
                "Cartesian Explosion",
                "The **N+1 Query Problem**",
                "SQL Injection",
                "Deadlock"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Cartesian products come from missing `ON` clauses.",
                "Correct! 1 parent query + N child queries destroys latency; batch with `JOIN` or `WHERE post_id IN (...)`.",
                "Parameterization is unrelated.",
                "No lock contention."
              ],
              explanation: "Eliminate N+1 loops using `JOIN` or `IN (...)` batch queries."
            },
            {
              id: "sql-u4-l3-q3",
              type: "mcq",
              prompt: "Why shouldn't you add an index to EVERY column of a write-heavy table?",
              options: [
                "SQL allows max 2 indexes per table",
                "Every `INSERT`, `UPDATE`, and `DELETE` must also update every B-tree index, slowing writes and consuming extra disk/RAM",
                "Indexes make `SELECT` slower",
                "Indexes delete `NULL` rows"
              ],
              answerIndex: 1,
              optionExplanations: [
                "Tables can have many indexes.",
                "Correct! Indexes trade write speed & storage for faster `SELECT`s.",
                "Indexes speed up matching `SELECT`s.",
                "Indexes store `NULL`s normally."
              ],
              explanation: "Index selectively based on real `WHERE`/`JOIN` access paths."
            },
            {
              id: "sql-u4-l3-q4",
              type: "blank",
              prompt: "Inside a SQL transaction (`BEGIN; ...`), what command undoes all uncommitted changes if an error occurs?",
              placeholder: "keyword",
              acceptedAnswers: ["ROLLBACK"],
              caseSensitive: false,
              explanation: "`ROLLBACK` discards uncommitted changes from the active transaction."
            }
          ],
          challenges: [
            {
              id: "sql-u4-l3-ch1",
              shortTitle: "Index & Explain",
              title: "Lab S4.3A: Create Index & Verify `EXPLAIN QUERY PLAN`",
              shortGoal: "Create an index on `orders(customer_id)` and inspect `EXPLAIN QUERY PLAN`.",
              promptHtml: `
                <p>Run two statements: first <code>CREATE INDEX idx_orders_cust ON orders(customer_id);</code>, then <code>EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 1;</code> so the plan reports <code>SEARCH orders USING INDEX idx_orders_cust</code>.</p>
              `,
              seedSql: SEED_COMMERCE,
              starterCode: `-- 1. CREATE INDEX idx_orders_cust ON orders(customer_id);
-- 2. EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 1;
`,
              expectedSql: `CREATE INDEX idx_orders_cust ON orders(customer_id); EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 1;`,
              orderMatters: true,
              hints: [
                "Put a semicolon `;` between `CREATE INDEX ...;` and `EXPLAIN QUERY PLAN SELECT ...;`."
              ]
            },
            {
              id: "sql-u4-l3-ch2",
              shortTitle: "ACID Transfer",
              title: "Lab S4.3B: Atomic Account Transfer Transaction",
              shortGoal: "Update `accounts` inside `BEGIN ... COMMIT` and query updated balances.",
              promptHtml: `
                <p>Execute an atomic transfer of <code>15000</code> cents from account <code>id = 1</code> to account <code>id = 3</code> inside <code>BEGIN; ... COMMIT;</code>, then finish with <code>SELECT id, owner, balance_cents FROM accounts ORDER BY id ASC;</code>.</p>
              `,
              seedSql: SEED_LEDGER,
              starterCode: `BEGIN;
-- TODO: subtract 15000 from account 1, add 15000 to account 3
COMMIT;
SELECT id, owner, balance_cents FROM accounts ORDER BY id ASC;`,
              expectedSql: `BEGIN; UPDATE accounts SET balance_cents = balance_cents - 15000 WHERE id = 1; UPDATE accounts SET balance_cents = balance_cents + 15000 WHERE id = 3; COMMIT; SELECT id, owner, balance_cents FROM accounts ORDER BY id ASC;`,
              orderMatters: true,
              hints: [
                "`UPDATE accounts SET balance_cents = balance_cents - 15000 WHERE id = 1;`"
              ]
            }
          ]
        }
      ],
      capstone: {
        id: "sql-u4-capstone",
        title: "SQL Unit 4 Capstone: Banking Ledger & Fraud Audit",
        summary: "Combine CTEs, conditional aggregation, `JOIN`, and Window Functions on a financial ledger.",
        objectives: [
          "Audit account balances & flagged activity with CTEs + Joins",
          "Apply window ranking & N+1-free single-query analytics"
        ],
        questions: [
          {
            id: "sql-u4-cap-q1",
            type: "mcq",
            prompt: "Why does `SELECT a.owner, (SELECT COUNT(*) FROM ledger_tx t WHERE t.account_id = a.id) FROM accounts a;` scale poorly vs. `LEFT JOIN` + `GROUP BY`?",
            options: [
              "Correlated subqueries can re-execute per outer row (similar to N+1), whereas a single `LEFT JOIN` + `GROUP BY` computes all counts in one pass",
              "Correlated subqueries cannot use `COUNT(*)`",
              "`LEFT JOIN` ignores indexes",
              "No difference"
            ],
            answerIndex: 0,
            optionExplanations: [
              "Correct! Join + `GROUP BY` (or a CTE) avoids repeated per-row lookups.",
              "`COUNT(*)` is allowed.",
              "Joins leverage indexes cleanly.",
              "Execution plans differ significantly on large tables."
            ],
            explanation: "Prefer `JOIN` + `GROUP BY` or a CTE over correlated subqueries in `SELECT` lists."
          },
          {
            id: "sql-u4-cap-q2",
            type: "blank",
            prompt: "Which `Window Function` assigns consecutive ranks `1, 1, 2` with NO gaps when two rows tie?",
            placeholder: "FUNCTION_NAME()",
            acceptedAnswers: ["DENSE_RANK()", "DENSE_RANK"],
            caseSensitive: false,
            explanation: "`DENSE_RANK()` assigns consecutive integers without gaps on ties."
          }
        ],
        challenge: {
          id: "sql-u4-cap-ch",
          shortTitle: "Ledger Audit",
          title: "SQL Unit 4 Capstone Lab: Account Net Activity & Risk Rank",
          shortGoal: "Combine a `WITH` CTE, conditional `SUM`, `LEFT JOIN`, and `RANK()` window function.",
          promptHtml: `
            <p>Using <code>accounts a</code> and <code>ledger_tx t</code>:</p>
            <ol>
              <li>Write a CTE <code>tx_summary</code> grouping <code>ledger_tx</code> by <code>account_id</code> computing: <code>net_tx_cents</code> (credits positive, debits negative via <code>SUM(CASE WHEN kind = 'CREDIT' THEN amount_cents ELSE -amount_cents END)</code>) and <code>flagged_cnt</code> (<code>SUM(flagged)</code>).</li>
              <li>Join <code>accounts a</code> with <code>tx_summary s</code>, compute <code>projected_cents = a.balance_cents + COALESCE(s.net_tx_cents, 0)</code>, and add <code>RANK() OVER (ORDER BY a.balance_cents + COALESCE(s.net_tx_cents, 0) DESC) AS bal_rank</code>.</li>
              <li>Select <code>a.owner, projected_cents, COALESCE(s.flagged_cnt, 0) AS flagged_cnt, bal_rank</code> ordered by <code>bal_rank ASC</code>.</li>
            </ol>
          `,
          seedSql: SEED_LEDGER,
          starterCode: `WITH tx_summary AS (
    -- TODO: aggregate net_tx_cents and flagged_cnt per account_id
    SELECT account_id,
           SUM(CASE WHEN kind = 'CREDIT' THEN amount_cents ELSE -amount_cents END) AS net_tx_cents,
           SUM(flagged) AS flagged_cnt
    FROM ledger_tx
    GROUP BY account_id
)
-- TODO: join accounts a with tx_summary s, compute projected_cents and RANK()
`,
          expectedSql: `WITH tx_summary AS (SELECT account_id, SUM(CASE WHEN kind = 'CREDIT' THEN amount_cents ELSE -amount_cents END) AS net_tx_cents, SUM(flagged) AS flagged_cnt FROM ledger_tx GROUP BY account_id) SELECT a.owner, a.balance_cents + COALESCE(s.net_tx_cents, 0) AS projected_cents, COALESCE(s.flagged_cnt, 0) AS flagged_cnt, RANK() OVER (ORDER BY a.balance_cents + COALESCE(s.net_tx_cents, 0) DESC) AS bal_rank FROM accounts a LEFT JOIN tx_summary s ON a.id = s.account_id ORDER BY bal_rank ASC;`,
          orderMatters: true,
          hints: [
            "Join with `LEFT JOIN tx_summary s ON a.id = s.account_id` and compute `a.balance_cents + COALESCE(s.net_tx_cents, 0)`."
          ]
        }
      }
    }
  ];
})();
