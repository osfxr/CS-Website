(() => {
  "use strict";

  function tokenize(sql) {
    const tokens = [];
    let i = 0;
    const n = sql.length;
    while (i < n) {
      const ch = sql[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === "-" && sql[i + 1] === "-") {
        while (i < n && sql[i] !== "\n") i++;
        continue;
      }
      if (ch === "/" && sql[i + 1] === "*") {
        i += 2;
        while (i + 1 < n && !(sql[i] === "*" && sql[i + 1] === "/")) i++;
        i += 2;
        continue;
      }
      if (ch === "'") {
        let j = i + 1;
        let val = "";
        while (j < n) {
          if (sql[j] === "'" && sql[j + 1] === "'") { val += "'"; j += 2; }
          else if (sql[j] === "'") { j++; break; }
          else { val += sql[j++]; }
        }
        tokens.push({ type: "STR", value: val });
        i = j;
        continue;
      }
      if (ch === '"' || ch === "`") {
        const q = ch;
        let j = i + 1;
        let val = "";
        while (j < n && sql[j] !== q) val += sql[j++];
        if (j < n) j++;
        tokens.push({ type: "IDENT", value: val, quoted: true });
        i = j;
        continue;
      }
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(sql[i + 1] || ""))) {
        let j = i;
        while (j < n && /[0-9.]/.test(sql[j])) j++;
        const raw = sql.slice(i, j);
        tokens.push({ type: "NUM", value: raw.includes(".") ? parseFloat(raw) : parseInt(raw, 10) });
        i = j;
        continue;
      }
      const two = sql.slice(i, i + 2);
      if (two === "<>" || two === "!=" || two === "<=" || two === ">=" || two === "||") {
        tokens.push({ type: "OP", value: two });
        i += 2;
        continue;
      }
      if ("(),.;+-*/%<>=?".includes(ch)) {
        tokens.push({ type: "SYM", value: ch });
        i++;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < n && /[A-Za-z0-9_$]/.test(sql[j])) j++;
        const raw = sql.slice(i, j);
        tokens.push({ type: "WORD", value: raw, upper: raw.toUpperCase() });
        i = j;
        continue;
      }
      throw new Error(`Unexpected character in SQL: '${ch}'`);
    }
    return tokens;
  }

  class Parser {
    constructor(tokens) {
      this.t = tokens;
      this.p = 0;
    }
    eof() { return this.p >= this.t.length; }
    peek(off = 0) { return this.t[this.p + off] || null; }
    next() { return this.t[this.p++] || null; }
    isWord(w, off = 0) {
      const tok = this.peek(off);
      return tok && tok.type === "WORD" && tok.upper === w;
    }
    isSym(s, off = 0) {
      const tok = this.peek(off);
      return tok && (tok.type === "SYM" || tok.type === "OP") && tok.value === s;
    }
    eatWord(w) {
      if (this.isWord(w)) { this.p++; return true; }
      return false;
    }
    eatSym(s) {
      if (this.isSym(s)) { this.p++; return true; }
      return false;
    }
    expectWord(w) {
      if (!this.eatWord(w)) {
        const got = this.peek();
        throw new Error(`Expected '${w}', got '${got ? got.value : "EOF"}'`);
      }
    }
    expectSym(s) {
      if (!this.eatSym(s)) {
        const got = this.peek();
        throw new Error(`Expected '${s}', got '${got ? got.value : "EOF"}'`);
      }
    }
    readIdent() {
      const tok = this.next();
      if (!tok || (tok.type !== "WORD" && tok.type !== "IDENT")) {
        throw new Error(`Expected identifier, got '${tok ? tok.value : "EOF"}'`);
      }
      return tok.value;
    }
  }

  function parseStatements(sql) {
    const tokens = tokenize(sql);
    const p = new Parser(tokens);
    const stmts = [];
    while (!p.eof()) {
      while (p.eatSym(";")) {}
      if (p.eof()) break;
      stmts.push(parseStatement(p));
      p.eatSym(";");
    }
    return stmts;
  }

  function parseStatement(p) {
    if (p.isWord("CREATE")) return parseCreate(p);
    if (p.isWord("INSERT")) return parseInsert(p);
    if (p.isWord("UPDATE")) return parseUpdate(p);
    if (p.isWord("DELETE")) return parseDelete(p);
    if (p.isWord("BEGIN")) {
      p.next();
      p.eatWord("TRANSACTION");
      return { kind: "BEGIN" };
    }
    if (p.isWord("COMMIT") || p.isWord("END")) {
      p.next();
      return { kind: "COMMIT" };
    }
    if (p.isWord("ROLLBACK")) {
      p.next();
      return { kind: "ROLLBACK" };
    }
    if (p.isWord("EXPLAIN")) {
      p.next();
      p.eatWord("QUERY");
      p.eatWord("PLAN");
      return { kind: "EXPLAIN", query: parseQueryOrWith(p) };
    }
    if (p.isWord("WITH") || p.isWord("SELECT") || p.isSym("(")) {
      return { kind: "QUERY", query: parseQueryOrWith(p) };
    }
    const tok = p.peek();
    throw new Error(`Unsupported SQL statement starting with '${tok ? tok.value : "EOF"}'`);
  }

  function parseCreate(p) {
    p.expectWord("CREATE");
    const unique = p.eatWord("UNIQUE");
    if (p.eatWord("INDEX")) {
      if (p.eatWord("IF")) { p.expectWord("NOT"); p.expectWord("EXISTS"); }
      const name = p.readIdent();
      p.expectWord("ON");
      const table = p.readIdent();
      p.expectSym("(");
      const cols = [];
      do { cols.push(p.readIdent()); } while (p.eatSym(","));
      p.expectSym(")");
      return { kind: "CREATE_INDEX", name, table, columns: cols, unique };
    }
    p.expectWord("TABLE");
    let ifNotExists = false;
    if (p.eatWord("IF")) { p.expectWord("NOT"); p.expectWord("EXISTS"); ifNotExists = true; }
    const name = p.readIdent();
    p.expectSym("(");
    const columns = [];
    while (!p.isSym(")")) {
      if (p.isWord("PRIMARY") || p.isWord("FOREIGN") || p.isWord("CONSTRAINT") || p.isWord("UNIQUE") || p.isWord("CHECK")) {
        let depth = 0;
        while (!p.eof()) {
          if (p.isSym("(")) depth++;
          else if (p.isSym(")")) { if (depth === 0) break; depth--; }
          else if (p.isSym(",") && depth === 0) break;
          p.next();
        }
      } else {
        const colName = p.readIdent();
        const typeParts = [];
        let depth = 0;
        while (!p.eof()) {
          if (p.isSym("(")) { depth++; typeParts.push(p.next().value); }
          else if (p.isSym(")")) { if (depth === 0) break; depth--; typeParts.push(p.next().value); }
          else if (p.isSym(",") && depth === 0) break;
          else { typeParts.push(p.next().value); }
        }
        columns.push({ name: colName, type: typeParts.join(" ") || "TEXT" });
      }
      if (!p.eatSym(",")) break;
    }
    p.expectSym(")");
    return { kind: "CREATE_TABLE", name, columns, ifNotExists };
  }

  function parseInsert(p) {
    p.expectWord("INSERT");
    p.expectWord("INTO");
    const table = p.readIdent();
    let columns = null;
    if (p.eatSym("(")) {
      columns = [];
      do { columns.push(p.readIdent()); } while (p.eatSym(","));
      p.expectSym(")");
    }
    p.expectWord("VALUES");
    const rows = [];
    do {
      p.expectSym("(");
      const vals = [];
      if (!p.isSym(")")) {
        do { vals.push(parseExpr(p)); } while (p.eatSym(","));
      }
      p.expectSym(")");
      rows.push(vals);
    } while (p.eatSym(","));
    return { kind: "INSERT", table, columns, rows };
  }

  function parseUpdate(p) {
    p.expectWord("UPDATE");
    const table = p.readIdent();
    p.expectWord("SET");
    const assignments = [];
    do {
      const col = p.readIdent();
      p.expectSym("=");
      const expr = parseExpr(p);
      assignments.push({ col, expr });
    } while (p.eatSym(","));
    let where = null;
    if (p.eatWord("WHERE")) where = parseExpr(p);
    return { kind: "UPDATE", table, assignments, where };
  }

  function parseDelete(p) {
    p.expectWord("DELETE");
    p.expectWord("FROM");
    const table = p.readIdent();
    let where = null;
    if (p.eatWord("WHERE")) where = parseExpr(p);
    return { kind: "DELETE", table, where };
  }

  function parseQueryOrWith(p) {
    let ctes = [];
    if (p.eatWord("WITH")) {
      do {
        const name = p.readIdent();
        let cols = null;
        if (p.eatSym("(")) {
          cols = [];
          do { cols.push(p.readIdent()); } while (p.eatSym(","));
          p.expectSym(")");
        }
        p.expectWord("AS");
        p.expectSym("(");
        const sub = parseQueryOrWith(p);
        p.expectSym(")");
        ctes.push({ name, cols, query: sub });
      } while (p.eatSym(","));
    }
    let query = parseSetOp(p);
    if (ctes.length > 0) query.ctes = ctes;
    return query;
  }

  function parseSetOp(p) {
    let left = parseSelectCore(p);
    while (p.isWord("UNION")) {
      p.next();
      const all = p.eatWord("ALL");
      const right = parseSelectCore(p);
      left = { kind: "UNION", all, left, right };
    }
    if (left.kind === "UNION") {
      if (p.eatWord("ORDER")) {
        p.expectWord("BY");
        left.orderBy = parseOrderList(p);
      }
      if (p.eatWord("LIMIT")) {
        left.limit = parseExpr(p);
        if (p.eatWord("OFFSET")) left.offset = parseExpr(p);
      }
    }
    return left;
  }

  function parseOrderList(p) {
    const list = [];
    do {
      const expr = parseExpr(p);
      let dir = "ASC";
      if (p.eatWord("ASC")) dir = "ASC";
      else if (p.eatWord("DESC")) dir = "DESC";
      list.push({ expr, dir });
    } while (p.eatSym(","));
    return list;
  }

  function parseSelectCore(p) {
    p.expectWord("SELECT");
    const distinct = p.eatWord("DISTINCT");
    const selectItems = [];
    do {
      if (p.isSym("*")) {
        p.next();
        selectItems.push({ kind: "STAR" });
      } else if (p.peek() && p.peek(1) && p.peek(1).value === "." && p.peek(2) && p.peek(2).value === "*") {
        const tbl = p.readIdent();
        p.next(); // .
        p.next(); // *
        selectItems.push({ kind: "STAR", table: tbl });
      } else {
        const expr = parseExpr(p);
        let alias = null;
        if (p.eatWord("AS")) alias = p.readIdent();
        else if (p.peek() && (p.peek().type === "WORD" || p.peek().type === "IDENT") &&
                 !["FROM","WHERE","GROUP","HAVING","ORDER","LIMIT","UNION","EXCEPT","INTERSECT"].includes(p.peek().upper || "")) {
          alias = p.readIdent();
        }
        selectItems.push({ kind: "EXPR", expr, alias });
      }
    } while (p.eatSym(","));

    let from = null;
    const joins = [];
    if (p.eatWord("FROM")) {
      from = parseTableRef(p);
      while (p.isWord("JOIN") || p.isWord("INNER") || p.isWord("LEFT") || p.isWord("CROSS")) {
        let joinType = "INNER";
        if (p.eatWord("LEFT")) { p.eatWord("OUTER"); joinType = "LEFT"; }
        else if (p.eatWord("CROSS")) { joinType = "CROSS"; }
        else { p.eatWord("INNER"); }
        p.expectWord("JOIN");
        const tableRef = parseTableRef(p);
        let on = null;
        if (p.eatWord("ON")) on = parseExpr(p);
        joins.push({ joinType, tableRef, on });
      }
    }

    let where = null;
    if (p.eatWord("WHERE")) where = parseExpr(p);

    let groupBy = null;
    if (p.eatWord("GROUP")) {
      p.expectWord("BY");
      groupBy = [];
      do { groupBy.push(parseExpr(p)); } while (p.eatSym(","));
    }

    let having = null;
    if (p.eatWord("HAVING")) having = parseExpr(p);

    let orderBy = null;
    if (p.eatWord("ORDER")) {
      p.expectWord("BY");
      orderBy = parseOrderList(p);
    }

    let limit = null, offset = null;
    if (p.eatWord("LIMIT")) {
      limit = parseExpr(p);
      if (p.eatWord("OFFSET")) offset = parseExpr(p);
    }

    return { kind: "SELECT", distinct, selectItems, from, joins, where, groupBy, having, orderBy, limit, offset };
  }

  function parseTableRef(p) {
    let ref;
    if (p.eatSym("(")) {
      const sub = parseQueryOrWith(p);
      p.expectSym(")");
      ref = { kind: "SUBQUERY", query: sub };
    } else {
      ref = { kind: "TABLE", name: p.readIdent() };
    }
    let alias = null;
    if (p.eatWord("AS")) alias = p.readIdent();
    else if (p.peek() && (p.peek().type === "WORD" || p.peek().type === "IDENT") &&
             !["ON","WHERE","GROUP","HAVING","ORDER","LIMIT","JOIN","INNER","LEFT","CROSS","UNION"].includes(p.peek().upper || "")) {
      alias = p.readIdent();
    }
    ref.alias = alias || ref.name || "sub";
    return ref;
  }

  // Expression Parser (Precedence: OR -> AND -> NOT -> Comparison -> Concat/Add -> Mul -> Unary -> Primary)
  function parseExpr(p) { return parseOr(p); }

  function parseOr(p) {
    let left = parseAnd(p);
    while (p.eatWord("OR")) {
      left = { type: "BIN", op: "OR", left, right: parseAnd(p) };
    }
    return left;
  }

  function parseAnd(p) {
    let left = parseNot(p);
    while (p.eatWord("AND")) {
      left = { type: "BIN", op: "AND", left, right: parseNot(p) };
    }
    return left;
  }

  function parseNot(p) {
    if (p.eatWord("NOT")) return { type: "UNARY", op: "NOT", expr: parseNot(p) };
    return parseComp(p);
  }

  function parseComp(p) {
    let left = parseAdd(p);
    while (true) {
      if (p.eatWord("IS")) {
        const not = p.eatWord("NOT");
        p.expectWord("NULL");
        left = { type: "IS_NULL", expr: left, not };
        continue;
      }
      const notNeg = p.eatWord("NOT");
      if (p.eatWord("IN")) {
        p.expectSym("(");
        if (p.isWord("SELECT") || p.isWord("WITH")) {
          const sub = parseQueryOrWith(p);
          p.expectSym(")");
          left = { type: "IN_SUB", expr: left, query: sub, not: notNeg };
        } else {
          const list = [];
          if (!p.isSym(")")) {
            do { list.push(parseExpr(p)); } while (p.eatSym(","));
          }
          p.expectSym(")");
          left = { type: "IN_LIST", expr: left, list, not: notNeg };
        }
        continue;
      }
      if (p.eatWord("BETWEEN")) {
        const lo = parseAdd(p);
        p.expectWord("AND");
        const hi = parseAdd(p);
        left = { type: "BETWEEN", expr: left, lo, hi, not: notNeg };
        continue;
      }
      if (p.eatWord("LIKE")) {
        const pat = parseAdd(p);
        left = { type: "LIKE", expr: left, pat, not: notNeg };
        continue;
      }
      if (notNeg) throw new Error("Unexpected NOT in expression");

      const tok = p.peek();
      if (tok && ["=", "!=", "<>", "<", "<=", ">", ">="].includes(tok.value)) {
        p.next();
        left = { type: "BIN", op: tok.value === "<>" ? "!=" : tok.value, left, right: parseAdd(p) };
        continue;
      }
      break;
    }
    return left;
  }

  function parseAdd(p) {
    let left = parseMul(p);
    while (p.peek() && (p.peek().value === "+" || p.peek().value === "-" || p.peek().value === "||")) {
      const op = p.next().value;
      left = { type: "BIN", op, left, right: parseMul(p) };
    }
    return left;
  }

  function parseMul(p) {
    let left = parseUnary(p);
    while (p.peek() && ["*", "/", "%"].includes(p.peek().value)) {
      const op = p.next().value;
      left = { type: "BIN", op, left, right: parseUnary(p) };
    }
    return left;
  }

  function parseUnary(p) {
    if (p.eatSym("-")) return { type: "UNARY", op: "-", expr: parseUnary(p) };
    if (p.eatSym("+")) return parseUnary(p);
    return parsePrimary(p);
  }

  function parsePrimary(p) {
    if (p.eatWord("NULL")) return { type: "LIT", value: null };
    if (p.eatWord("TRUE")) return { type: "LIT", value: 1 };
    if (p.eatWord("FALSE")) return { type: "LIT", value: 0 };

    if (p.eatWord("EXISTS")) {
      p.expectSym("(");
      const sub = parseQueryOrWith(p);
      p.expectSym(")");
      return { type: "EXISTS", query: sub };
    }

    if (p.eatWord("CASE")) {
      let subject = null;
      if (!p.isWord("WHEN")) subject = parseExpr(p);
      const branches = [];
      while (p.eatWord("WHEN")) {
        const when = parseExpr(p);
        p.expectWord("THEN");
        const then = parseExpr(p);
        branches.push({ when, then });
      }
      let elseExpr = { type: "LIT", value: null };
      if (p.eatWord("ELSE")) elseExpr = parseExpr(p);
      p.expectWord("END");
      return { type: "CASE", subject, branches, elseExpr };
    }

    if (p.eatWord("CAST")) {
      p.expectSym("(");
      const expr = parseExpr(p);
      p.expectWord("AS");
      const target = p.readIdent().toUpperCase();
      p.expectSym(")");
      return { type: "CAST", expr, target };
    }

    if (p.eatSym("(")) {
      if (p.isWord("SELECT") || p.isWord("WITH")) {
        const sub = parseQueryOrWith(p);
        p.expectSym(")");
        return { type: "SCALAR_SUB", query: sub };
      }
      const expr = parseExpr(p);
      p.expectSym(")");
      return expr;
    }

    const tok = p.peek();
    if (!tok) throw new Error("Unexpected end of SQL expression");

    if (tok.type === "NUM" || tok.type === "STR") {
      p.next();
      return { type: "LIT", value: tok.value };
    }

    if (tok.type === "WORD" || tok.type === "IDENT") {
      const name = p.readIdent();
      if (p.eatSym("(")) {
        const fn = name.toUpperCase();
        let distinct = false;
        const args = [];
        if (p.eatSym("*")) {
          args.push({ type: "STAR_ARG" });
        } else if (!p.isSym(")")) {
          distinct = p.eatWord("DISTINCT");
          do { args.push(parseExpr(p)); } while (p.eatSym(","));
        }
        p.expectSym(")");
        if (p.eatWord("OVER")) {
          p.expectSym("(");
          let partitionBy = [];
          let orderBy = [];
          if (p.eatWord("PARTITION")) {
            p.expectWord("BY");
            do { partitionBy.push(parseExpr(p)); } while (p.eatSym(","));
          }
          if (p.eatWord("ORDER")) {
            p.expectWord("BY");
            orderBy = parseOrderList(p);
          }
          p.expectSym(")");
          return { type: "WINDOW", fn, args, distinct, partitionBy, orderBy };
        }
        return { type: "CALL", fn, args, distinct };
      }
      if (p.eatSym(".")) {
        const col = p.readIdent();
        return { type: "COL", table: name, col };
      }
      return { type: "COL", table: null, col: name };
    }

    throw new Error(`Unexpected token '${tok.value}'`);
  }

  // --- Execution Engine ---

  function cmpVal(a, b) {
    if (a === null && b === null) return 0;
    if (a === null) return -1;
    if (b === null) return 1;
    if (typeof a === "number" && typeof b === "number") return a - b;
    return String(a).localeCompare(String(b));
  }

  function isTruthy(v) {
    return v !== null && v !== undefined && v !== false && v !== 0 && v !== "";
  }

  function likeMatch(val, pat) {
    if (val === null || pat === null) return null;
    const escaped = String(pat).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/%/g, ".*")
      .replace(/_/g, ".");
    return new RegExp("^" + escaped + "$", "is").test(String(val)) ? 1 : 0;
  }

  function exprLabel(expr) {
    if (!expr) return "col";
    if (expr.type === "COL") return expr.col;
    if (expr.type === "CALL") return expr.fn.toLowerCase();
    if (expr.type === "WINDOW") return expr.fn.toLowerCase();
    if (expr.type === "LIT") return String(expr.value);
    return "expr";
  }

  function containsAggOrWindow(expr) {
    if (!expr || typeof expr !== "object") return { agg: false, win: false };
    if (expr.type === "WINDOW") return { agg: false, win: true };
    if (expr.type === "CALL" && ["COUNT", "SUM", "AVG", "MIN", "MAX"].includes(expr.fn)) {
      return { agg: true, win: false };
    }
    let agg = false, win = false;
    for (const k of Object.keys(expr)) {
      const v = expr[k];
      if (Array.isArray(v)) {
        for (const item of v) {
          const r = containsAggOrWindow(item);
          agg = agg || r.agg;
          win = win || r.win;
        }
      } else if (v && typeof v === "object" && k !== "query") {
        const r = containsAggOrWindow(v);
        agg = agg || r.agg;
        win = win || r.win;
      }
    }
    return { agg, win };
  }

  class Database {
    constructor() {
      this.tables = new Map();
      this.indexes = [];
      this.txSnapshot = null;
    }

    cloneTables() {
      const m = new Map();
      for (const [k, t] of this.tables.entries()) {
        m.set(k, {
          name: t.name,
          columns: t.columns.map(c => ({ ...c })),
          rows: t.rows.map(r => ({ ...r }))
        });
      }
      return m;
    }

    getSchema() {
      const list = [];
      for (const t of this.tables.values()) {
        list.push({
          name: t.name,
          columns: t.columns,
          rows: t.rows,
          rowCount: t.rows.length
        });
      }
      return { tables: list, indexes: [...this.indexes] };
    }

    exec(sql) {
      const t0 = performance.now();
      const stmts = parseStatements(sql);
      let lastResult = { columns: ["status"], rows: [["OK"]], rowCount: 1, message: "Executed." };
      for (const s of stmts) {
        lastResult = this.execStmt(s, new Map());
      }
      lastResult.durationMs = Math.max(1, Math.round(performance.now() - t0));
      return lastResult;
    }

    execStmt(stmt, ctes) {
      switch (stmt.kind) {
        case "BEGIN":
          this.txSnapshot = this.cloneTables();
          return { columns: ["status"], rows: [["Transaction started"]], rowCount: 1 };
        case "COMMIT":
          this.txSnapshot = null;
          return { columns: ["status"], rows: [["Committed"]], rowCount: 1 };
        case "ROLLBACK":
          if (this.txSnapshot) {
            this.tables = this.txSnapshot;
            this.txSnapshot = null;
          }
          return { columns: ["status"], rows: [["Rolled back"]], rowCount: 1 };
        case "CREATE_TABLE": {
          const key = stmt.name.toLowerCase();
          if (this.tables.has(key)) {
            if (stmt.ifNotExists) return { columns: ["status"], rows: [["Table exists"]], rowCount: 1 };
            throw new Error(`Table '${stmt.name}' already exists`);
          }
          this.tables.set(key, { name: stmt.name, columns: stmt.columns, rows: [] });
          return { columns: ["status"], rows: [[`Created table ${stmt.name}`]], rowCount: 1 };
        }
        case "CREATE_INDEX": {
          this.indexes.push({ name: stmt.name, table: stmt.table.toLowerCase(), columns: stmt.columns.map(c => c.toLowerCase()) });
          return { columns: ["status"], rows: [[`Created index ${stmt.name}`]], rowCount: 1 };
        }
        case "INSERT": {
          const tbl = this.tables.get(stmt.table.toLowerCase());
          if (!tbl) throw new Error(`No such table: ${stmt.table}`);
          const cols = stmt.columns || tbl.columns.map(c => c.name);
          for (const valExprs of stmt.rows) {
            if (valExprs.length !== cols.length) throw new Error(`Column/value count mismatch in INSERT into ${tbl.name}`);
            const row = {};
            for (const c of tbl.columns) row[c.name.toLowerCase()] = null;
            for (let i = 0; i < cols.length; i++) {
              const targetCol = tbl.columns.find(c => c.name.toLowerCase() === cols[i].toLowerCase());
              if (!targetCol) throw new Error(`No such column '${cols[i]}' on ${tbl.name}`);
              row[targetCol.name.toLowerCase()] = this.evalExpr(valExprs[i], {}, ctes);
            }
            tbl.rows.push(row);
          }
          return { columns: ["status"], rows: [[`Inserted ${stmt.rows.length} row(s)`]], rowCount: stmt.rows.length };
        }
        case "UPDATE": {
          const tbl = this.tables.get(stmt.table.toLowerCase());
          if (!tbl) throw new Error(`No such table: ${stmt.table}`);
          let updated = 0;
          for (const row of tbl.rows) {
            const scope = this.makeSingleScope(tbl.name, tbl.columns, row);
            if (!stmt.where || isTruthy(this.evalExpr(stmt.where, scope, ctes))) {
              for (const a of stmt.assignments) {
                row[a.col.toLowerCase()] = this.evalExpr(a.expr, scope, ctes);
              }
              updated++;
            }
          }
          return { columns: ["status"], rows: [[`Updated ${updated} row(s)`]], rowCount: updated };
        }
        case "DELETE": {
          const tbl = this.tables.get(stmt.table.toLowerCase());
          if (!tbl) throw new Error(`No such table: ${stmt.table}`);
          const kept = [];
          let deleted = 0;
          for (const row of tbl.rows) {
            const scope = this.makeSingleScope(tbl.name, tbl.columns, row);
            if (!stmt.where || isTruthy(this.evalExpr(stmt.where, scope, ctes))) deleted++;
            else kept.push(row);
          }
          tbl.rows = kept;
          return { columns: ["status"], rows: [[`Deleted ${deleted} row(s)`]], rowCount: deleted };
        }
        case "EXPLAIN": {
          return this.explainPlan(stmt.query);
        }
        case "QUERY": {
          return this.execQuery(stmt.query, ctes);
        }
      }
    }

    explainPlan(q) {
      const details = [];
      const core = q.kind === "UNION" ? q.left : q;
      if (core.from && core.from.kind === "TABLE") {
        const tName = core.from.name.toLowerCase();
        const whereCols = new Set();
        this.collectColNames(core.where, whereCols);
        const matchedIdx = this.indexes.find(idx => idx.table === tName && idx.columns.length > 0 && whereCols.has(idx.columns[0]));
        if (matchedIdx) {
          details.push([0, 0, 0, `SEARCH ${core.from.name} USING INDEX ${matchedIdx.name} (${matchedIdx.columns[0]}=?)`]);
        } else {
          details.push([0, 0, 0, `SCAN ${core.from.name}`]);
        }
      }
      for (const j of (core.joins || [])) {
        if (j.tableRef.kind === "TABLE") {
          const tName = j.tableRef.name.toLowerCase();
          const onCols = new Set();
          this.collectColNames(j.on, onCols);
          const matchedIdx = this.indexes.find(idx => idx.table === tName && idx.columns.length > 0 && onCols.has(idx.columns[0]));
          if (matchedIdx) {
            details.push([1, 0, 0, `SEARCH ${j.tableRef.name} USING INDEX ${matchedIdx.name} (${matchedIdx.columns[0]}=?)`]);
          } else {
            details.push([1, 0, 0, `SCAN ${j.tableRef.name}`]);
          }
        }
      }
      if (details.length === 0) details.push([0, 0, 0, "SCAN SUBQUERY"]);
      return { columns: ["id", "parent", "notused", "detail"], rows: details, rowCount: details.length };
    }

    collectColNames(expr, out) {
      if (!expr || typeof expr !== "object") return;
      if (expr.type === "COL") out.add(expr.col.toLowerCase());
      for (const k of Object.keys(expr)) {
        const v = expr[k];
        if (Array.isArray(v)) v.forEach(x => this.collectColNames(x, out));
        else if (v && typeof v === "object") this.collectColNames(v, out);
      }
    }

    makeSingleScope(alias, columns, rawRow) {
      return {
        sources: [{ alias: alias.toLowerCase(), columns: columns.map(c => c.name), data: rawRow }]
      };
    }

    execQuery(q, parentCtes) {
      const ctes = new Map(parentCtes);
      if (q.ctes) {
        for (const cte of q.ctes) {
          const res = this.execQuery(cte.query, ctes);
          const cols = (cte.cols || res.columns).map(name => ({ name, type: "TEXT" }));
          const rows = res.rows.map(r => {
            const obj = {};
            cols.forEach((c, i) => { obj[c.name.toLowerCase()] = r[i]; });
            return obj;
          });
          ctes.set(cte.name.toLowerCase(), { name: cte.name, columns: cols, rows });
        }
      }

      if (q.kind === "UNION") {
        const l = this.execQuery(q.left, ctes);
        const r = this.execQuery(q.right, ctes);
        if (l.columns.length !== r.columns.length) throw new Error("UNION queries must have the same number of columns");
        let combined = [...l.rows, ...r.rows];
        if (!q.all) {
          const seen = new Set();
          combined = combined.filter(row => {
            const key = JSON.stringify(row);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
        }
        return { columns: l.columns, rows: combined, rowCount: combined.length };
      }

      // 1. Resolve FROM + JOINs into scoped row objects
      let scopes = [];
      if (!q.from) {
        scopes = [{ sources: [] }];
      } else {
        const base = this.resolveTableRef(q.from, ctes);
        scopes = base.rows.map(r => ({
          sources: [{ alias: q.from.alias.toLowerCase(), columns: base.columns.map(c => c.name), data: r }]
        }));

        for (const j of q.joins) {
          const right = this.resolveTableRef(j.tableRef, ctes);
          const rightCols = right.columns.map(c => c.name);
          const nextScopes = [];
          for (const leftScope of scopes) {
            let matchedAny = false;
            for (const rr of right.rows) {
              const cand = {
                sources: [
                  ...leftScope.sources,
                  { alias: j.tableRef.alias.toLowerCase(), columns: rightCols, data: rr }
                ]
              };
              const ok = j.joinType === "CROSS" || !j.on || isTruthy(this.evalExpr(j.on, cand, ctes));
              if (ok) {
                nextScopes.push(cand);
                matchedAny = true;
              }
            }
            if (!matchedAny && j.joinType === "LEFT") {
              const nullRow = {};
              rightCols.forEach(c => { nullRow[c.toLowerCase()] = null; });
              nextScopes.push({
                sources: [
                  ...leftScope.sources,
                  { alias: j.tableRef.alias.toLowerCase(), columns: rightCols, data: nullRow }
                ]
              });
            }
          }
          scopes = nextScopes;
        }
      }

      // 2. WHERE
      if (q.where) {
        scopes = scopes.filter(sc => isTruthy(this.evalExpr(q.where, sc, ctes)));
      }

      // 3. GROUP BY / Aggregation detection
      const hasAggInSelect = q.selectItems.some(it => it.kind === "EXPR" && containsAggOrWindow(it.expr).agg);
      const hasAgg = Boolean(q.groupBy) || hasAggInSelect || Boolean(q.having);

      let groupedRows; // array of { scope, group: [scope, ...] }
      if (hasAgg) {
        if (q.groupBy && q.groupBy.length > 0) {
          const buckets = new Map();
          for (const sc of scopes) {
            const keyVals = q.groupBy.map(g => this.evalExpr(g, sc, ctes));
            const key = JSON.stringify(keyVals);
            if (!buckets.has(key)) buckets.set(key, []);
            buckets.get(key).push(sc);
          }
          groupedRows = [];
          for (const bucket of buckets.values()) {
            groupedRows.push({ scope: bucket[0], group: bucket });
          }
        } else {
          groupedRows = [{ scope: scopes[0] || { sources: [] }, group: scopes }];
        }

        if (q.having) {
          groupedRows = groupedRows.filter(gr => isTruthy(this.evalExpr(q.having, gr.scope, ctes, gr.group)));
        }
      } else {
        groupedRows = scopes.map(sc => ({ scope: sc, group: null }));
      }

      // 4. Compute Window Functions if any
      const windowValues = new Map(); // exprObj -> Array(groupedRows.length)
      const windowExprs = [];
      for (const it of q.selectItems) {
        if (it.kind === "EXPR") this.collectWindowExprs(it.expr, windowExprs);
      }
      if (q.orderBy) {
        for (const o of q.orderBy) this.collectWindowExprs(o.expr, windowExprs);
      }
      for (const wExpr of windowExprs) {
        windowValues.set(wExpr, this.computeWindow(wExpr, groupedRows, ctes));
      }

      // 5. Expand SELECT columns
      const colNames = [];
      const expandedItems = [];
      for (const it of q.selectItems) {
        if (it.kind === "STAR") {
          const sample = groupedRows[0]?.scope || { sources: [] };
          const sources = it.table
            ? sample.sources.filter(s => s.alias === it.table.toLowerCase())
            : sample.sources;
          for (const src of sources) {
            for (const cName of src.columns) {
              colNames.push(cName);
              expandedItems.push({ kind: "EXPR", expr: { type: "COL", table: src.alias, col: cName } });
            }
          }
        } else {
          colNames.push(it.alias || exprLabel(it.expr));
          expandedItems.push(it);
        }
      }

      // 6. Project + Keep index for ORDER BY (so ORDER BY can reference hidden columns or aliases!)
      let projected = groupedRows.map((gr, rowIdx) => {
        const vals = expandedItems.map(it => this.evalExpr(it.expr, gr.scope, ctes, gr.group, windowValues, rowIdx));
        const aliasMap = new Map();
        colNames.forEach((name, ci) => aliasMap.set(name.toLowerCase(), vals[ci]));
        return { vals, gr, rowIdx, aliasMap };
      });

      // 7. DISTINCT
      if (q.distinct) {
        const seen = new Set();
        projected = projected.filter(p => {
          const k = JSON.stringify(p.vals);
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
      }

      // 8. ORDER BY
      if (q.orderBy && q.orderBy.length > 0) {
        projected.sort((a, b) => {
          for (const o of q.orderBy) {
            const va = this.evalOrderExpr(o.expr, a, ctes, windowValues);
            const vb = this.evalOrderExpr(o.expr, b, ctes, windowValues);
            const cmp = cmpVal(va, vb);
            if (cmp !== 0) return o.dir === "DESC" ? -cmp : cmp;
          }
          return 0;
        });
      }

      // 9. LIMIT / OFFSET
      const offsetVal = q.offset ? Number(this.evalExpr(q.offset, { sources: [] }, ctes)) || 0 : 0;
      const limitVal = q.limit ? Number(this.evalExpr(q.limit, { sources: [] }, ctes)) : projected.length;
      projected = projected.slice(offsetVal, offsetVal + limitVal);

      const finalRows = projected.map(p => p.vals);
      return { columns: colNames, rows: finalRows, rowCount: finalRows.length };
    }

    evalOrderExpr(expr, projRow, ctes, windowValues) {
      if (expr.type === "COL" && !expr.table && projRow.aliasMap.has(expr.col.toLowerCase())) {
        return projRow.aliasMap.get(expr.col.toLowerCase());
      }
      return this.evalExpr(expr, projRow.gr.scope, ctes, projRow.gr.group, windowValues, projRow.rowIdx);
    }

    collectWindowExprs(expr, out) {
      if (!expr || typeof expr !== "object") return;
      if (expr.type === "WINDOW") { out.push(expr); return; }
      for (const k of Object.keys(expr)) {
        const v = expr[k];
        if (Array.isArray(v)) v.forEach(x => this.collectWindowExprs(x, out));
        else if (v && typeof v === "object" && k !== "query") this.collectWindowExprs(v, out);
      }
    }

    computeWindow(wExpr, groupedRows, ctes) {
      const results = new Array(groupedRows.length);
      const partitions = new Map();
      groupedRows.forEach((gr, idx) => {
        const pKey = JSON.stringify(wExpr.partitionBy.map(e => this.evalExpr(e, gr.scope, ctes, gr.group)));
        if (!partitions.has(pKey)) partitions.set(pKey, []);
        partitions.get(pKey).push({ idx, gr });
      });

      for (const part of partitions.values()) {
        if (wExpr.orderBy.length > 0) {
          part.sort((a, b) => {
            for (const o of wExpr.orderBy) {
              const va = this.evalExpr(o.expr, a.gr.scope, ctes, a.gr.group);
              const vb = this.evalExpr(o.expr, b.gr.scope, ctes, b.gr.group);
              const c = cmpVal(va, vb);
              if (c !== 0) return o.dir === "DESC" ? -c : c;
            }
            return 0;
          });
        }

        const fn = wExpr.fn;
        if (fn === "ROW_NUMBER") {
          part.forEach((item, pos) => { results[item.idx] = pos + 1; });
        } else if (fn === "RANK" || fn === "DENSE_RANK") {
          let dense = 0, rank = 0, prevKey = null;
          part.forEach((item, pos) => {
            const k = JSON.stringify(wExpr.orderBy.map(o => this.evalExpr(o.expr, item.gr.scope, ctes, item.gr.group)));
            if (k !== prevKey) { dense++; rank = pos + 1; prevKey = k; }
            results[item.idx] = fn === "RANK" ? rank : dense;
          });
        } else if (["SUM", "COUNT", "AVG", "MIN", "MAX"].includes(fn)) {
          // If ORDER BY is present in OVER(), SQL computes running frame up to current peer group; otherwise whole partition
          const hasOrder = wExpr.orderBy.length > 0;
          const wholeVals = part.map(item =>
            wExpr.args[0]?.type === "STAR_ARG" ? 1 : this.evalExpr(wExpr.args[0], item.gr.scope, ctes, item.gr.group)
          );
          if (!hasOrder) {
            const aggVal = this.computeAggArray(fn, wholeVals, wExpr.args[0]?.type === "STAR_ARG");
            part.forEach(item => { results[item.idx] = aggVal; });
          } else {
            for (let i = 0; i < part.length; i++) {
              const prefix = wholeVals.slice(0, i + 1);
              results[part[i].idx] = this.computeAggArray(fn, prefix, wExpr.args[0]?.type === "STAR_ARG");
            }
          }
        }
      }
      return results;
    }

    computeAggArray(fn, rawVals, isStar) {
      if (fn === "COUNT") {
        if (isStar) return rawVals.length;
        return rawVals.filter(v => v !== null).length;
      }
      const nonNull = rawVals.filter(v => v !== null);
      if (nonNull.length === 0) return null;
      if (fn === "SUM") return nonNull.reduce((a, b) => Number(a) + Number(b), 0);
      if (fn === "AVG") return nonNull.reduce((a, b) => Number(a) + Number(b), 0) / nonNull.length;
      if (fn === "MIN") return nonNull.reduce((a, b) => (cmpVal(a, b) <= 0 ? a : b));
      if (fn === "MAX") return nonNull.reduce((a, b) => (cmpVal(a, b) >= 0 ? a : b));
      return null;
    }

    resolveTableRef(ref, ctes) {
      if (ref.kind === "SUBQUERY") {
        const res = this.execQuery(ref.query, ctes);
        return {
          columns: res.columns.map(name => ({ name, type: "TEXT" })),
          rows: res.rows.map(r => {
            const obj = {};
            res.columns.forEach((c, i) => { obj[c.toLowerCase()] = r[i]; });
            return obj;
          })
        };
      }
      const key = ref.name.toLowerCase();
      if (ctes.has(key)) return ctes.get(key);
      if (this.tables.has(key)) return this.tables.get(key);
      throw new Error(`No such table or CTE: ${ref.name}`);
    }

    evalExpr(expr, scope, ctes, group = null, windowValues = null, rowIdx = 0) {
      if (!expr) return null;
      switch (expr.type) {
        case "LIT": return expr.value;
        case "COL": {
          const colLower = expr.col.toLowerCase();
          if (expr.table) {
            const tblLower = expr.table.toLowerCase();
            const src = scope.sources.find(s => s.alias === tblLower);
            if (!src) throw new Error(`Unknown table alias '${expr.table}'`);
            if (!(colLower in src.data)) throw new Error(`No such column '${expr.table}.${expr.col}'`);
            return src.data[colLower];
          }
          for (const src of scope.sources) {
            if (colLower in src.data) return src.data[colLower];
          }
          throw new Error(`No such column '${expr.col}'`);
        }
        case "WINDOW":
          return windowValues ? windowValues.get(expr)[rowIdx] : null;
        case "CALL": {
          const fn = expr.fn;
          if (["COUNT", "SUM", "AVG", "MIN", "MAX"].includes(fn)) {
            const g = group || [scope];
            const isStar = expr.args[0]?.type === "STAR_ARG";
            let vals = isStar
              ? (g.length === 0 ? [] : g.map(() => 1))
              : g.map(sc => this.evalExpr(expr.args[0], sc, ctes));
            if (expr.distinct && !isStar) {
              const seen = new Set();
              vals = vals.filter(v => {
                if (v === null) return false;
                const k = JSON.stringify(v);
                if (seen.has(k)) return false;
                seen.add(k);
                return true;
              });
            }
            return this.computeAggArray(fn, vals, isStar);
          }
          const args = expr.args.map(a => this.evalExpr(a, scope, ctes, group, windowValues, rowIdx));
          return this.evalScalarFn(fn, args);
        }
        case "UNARY": {
          const v = this.evalExpr(expr.expr, scope, ctes, group, windowValues, rowIdx);
          if (expr.op === "NOT") return v === null ? null : (isTruthy(v) ? 0 : 1);
          if (expr.op === "-") return v === null ? null : -Number(v);
          return v;
        }
        case "BIN": {
          if (expr.op === "AND") {
            const l = this.evalExpr(expr.left, scope, ctes, group, windowValues, rowIdx);
            if (l !== null && !isTruthy(l)) return 0;
            const r = this.evalExpr(expr.right, scope, ctes, group, windowValues, rowIdx);
            if (r !== null && !isTruthy(r)) return 0;
            if (l === null || r === null) return null;
            return 1;
          }
          if (expr.op === "OR") {
            const l = this.evalExpr(expr.left, scope, ctes, group, windowValues, rowIdx);
            if (isTruthy(l)) return 1;
            const r = this.evalExpr(expr.right, scope, ctes, group, windowValues, rowIdx);
            if (isTruthy(r)) return 1;
            if (l === null || r === null) return null;
            return 0;
          }
          const l = this.evalExpr(expr.left, scope, ctes, group, windowValues, rowIdx);
          const r = this.evalExpr(expr.right, scope, ctes, group, windowValues, rowIdx);
          if (l === null || r === null) return null;
          switch (expr.op) {
            case "||": return String(l) + String(r);
            case "+": return Number(l) + Number(r);
            case "-": return Number(l) - Number(r);
            case "*": return Number(l) * Number(r);
            case "/": return Number(r) === 0 ? null : Number(l) / Number(r);
            case "%": return Number(r) === 0 ? null : Number(l) % Number(r);
            case "=": return cmpVal(l, r) === 0 ? 1 : 0;
            case "!=": return cmpVal(l, r) !== 0 ? 1 : 0;
            case "<": return cmpVal(l, r) < 0 ? 1 : 0;
            case "<=": return cmpVal(l, r) <= 0 ? 1 : 0;
            case ">": return cmpVal(l, r) > 0 ? 1 : 0;
            case ">=": return cmpVal(l, r) >= 0 ? 1 : 0;
          }
          return null;
        }
        case "IS_NULL": {
          const v = this.evalExpr(expr.expr, scope, ctes, group, windowValues, rowIdx);
          const isNull = v === null || v === undefined;
          return (expr.not ? !isNull : isNull) ? 1 : 0;
        }
        case "BETWEEN": {
          const v = this.evalExpr(expr.expr, scope, ctes, group, windowValues, rowIdx);
          const lo = this.evalExpr(expr.lo, scope, ctes, group, windowValues, rowIdx);
          const hi = this.evalExpr(expr.hi, scope, ctes, group, windowValues, rowIdx);
          if (v === null || lo === null || hi === null) return null;
          const ok = cmpVal(v, lo) >= 0 && cmpVal(v, hi) <= 0;
          return (expr.not ? !ok : ok) ? 1 : 0;
        }
        case "LIKE": {
          const v = this.evalExpr(expr.expr, scope, ctes, group, windowValues, rowIdx);
          const pat = this.evalExpr(expr.pat, scope, ctes, group, windowValues, rowIdx);
          const m = likeMatch(v, pat);
          if (m === null) return null;
          return (expr.not ? m === 0 : m === 1) ? 1 : 0;
        }
        case "IN_LIST": {
          const v = this.evalExpr(expr.expr, scope, ctes, group, windowValues, rowIdx);
          if (v === null) return null;
          const found = expr.list.some(item => {
            const iv = this.evalExpr(item, scope, ctes, group, windowValues, rowIdx);
            return iv !== null && cmpVal(v, iv) === 0;
          });
          return (expr.not ? !found : found) ? 1 : 0;
        }
        case "IN_SUB": {
          const v = this.evalExpr(expr.expr, scope, ctes, group, windowValues, rowIdx);
          if (v === null) return null;
          const res = this.execQuery(expr.query, ctes);
          const found = res.rows.some(r => r[0] !== null && cmpVal(v, r[0]) === 0);
          return (expr.not ? !found : found) ? 1 : 0;
        }
        case "EXISTS": {
          const res = this.execQuery(expr.query, ctes);
          return res.rows.length > 0 ? 1 : 0;
        }
        case "SCALAR_SUB": {
          const res = this.execQuery(expr.query, ctes);
          return res.rows.length > 0 ? res.rows[0][0] : null;
        }
        case "CASE": {
          if (expr.subject) {
            const sv = this.evalExpr(expr.subject, scope, ctes, group, windowValues, rowIdx);
            for (const b of expr.branches) {
              const wv = this.evalExpr(b.when, scope, ctes, group, windowValues, rowIdx);
              if (sv !== null && wv !== null && cmpVal(sv, wv) === 0) {
                return this.evalExpr(b.then, scope, ctes, group, windowValues, rowIdx);
              }
            }
          } else {
            for (const b of expr.branches) {
              if (isTruthy(this.evalExpr(b.when, scope, ctes, group, windowValues, rowIdx))) {
                return this.evalExpr(b.then, scope, ctes, group, windowValues, rowIdx);
              }
            }
          }
          return this.evalExpr(expr.elseExpr, scope, ctes, group, windowValues, rowIdx);
        }
        case "CAST": {
          const v = this.evalExpr(expr.expr, scope, ctes, group, windowValues, rowIdx);
          if (v === null) return null;
          if (expr.target.includes("INT")) return parseInt(v, 10);
          if (expr.target.includes("REAL") || expr.target.includes("FLOAT") || expr.target.includes("DOUBLE")) return parseFloat(v);
          return String(v);
        }
      }
      return null;
    }

    evalScalarFn(fn, args) {
      switch (fn) {
        case "COALESCE": return args.find(a => a !== null && a !== undefined) ?? null;
        case "NULLIF": return cmpVal(args[0], args[1]) === 0 ? null : args[0];
        case "UPPER": return args[0] === null ? null : String(args[0]).toUpperCase();
        case "LOWER": return args[0] === null ? null : String(args[0]).toLowerCase();
        case "TRIM": return args[0] === null ? null : String(args[0]).trim();
        case "LENGTH": return args[0] === null ? null : String(args[0]).length;
        case "ABS": return args[0] === null ? null : Math.abs(Number(args[0]));
        case "ROUND": {
          if (args[0] === null) return null;
          const d = args[1] != null ? Number(args[1]) : 0;
          const f = Math.pow(10, d);
          return Math.round(Number(args[0]) * f) / f;
        }
        case "SUBSTR":
        case "SUBSTRING": {
          if (args[0] === null) return null;
          const s = String(args[0]);
          const pos = Math.max(0, Number(args[1]) - 1);
          return args[2] != null ? s.substr(pos, Number(args[2])) : s.substr(pos);
        }
        case "STRFTIME": {
          if (args[1] === null) return null;
          const fmt = String(args[0]);
          const dateStr = String(args[1]);
          const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
          if (!m) return dateStr;
          return fmt.replace("%Y", m[1]).replace("%m", m[2]).replace("%d", m[3]);
        }
        case "DATE":
          return args[0] === null ? null : String(args[0]).slice(0, 10);
      }
      throw new Error(`Unsupported SQL function: ${fn}`);
    }
  }

  function runWithSeed(seedSql, userSql) {
    const db = new Database();
    if (seedSql) db.exec(seedSql);
    const result = userSql && userSql.trim() ? db.exec(userSql) : { columns: ["status"], rows: [["Ready"]], rowCount: 0, durationMs: 0 };
    return { result, schema: db.getSchema() };
  }

  function inspectSchema(seedSql) {
    const db = new Database();
    if (seedSql) db.exec(seedSql);
    return db.getSchema();
  }

  function normalizeRow(row) {
    return row.map(v => {
      if (v === null || v === undefined) return "NULL";
      if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Math.round(v * 10000) / 10000);
      return String(v);
    });
  }

  function verifyQuery(seedSql, userSql, expectedSql, { orderMatters = false } = {}) {
    const dbActual = new Database();
    if (seedSql) dbActual.exec(seedSql);
    const actual = dbActual.exec(userSql);

    const dbExp = new Database();
    if (seedSql) dbExp.exec(seedSql);
    const expected = dbExp.exec(expectedSql);

    const expCols = expected.columns.map(c => c.toLowerCase());
    const actCols = actual.columns.map(c => c.toLowerCase());
    const colsMatch = expCols.length === actCols.length && expCols.every((c, i) => c === actCols[i]);

    const expNorm = expected.rows.map(normalizeRow);
    const actNorm = actual.rows.map(normalizeRow);

    let rowsMatch = false;
    if (expNorm.length === actNorm.length) {
      if (orderMatters) {
        rowsMatch = expNorm.every((r, i) => JSON.stringify(r) === JSON.stringify(actNorm[i]));
      } else {
        const s1 = expNorm.map(r => JSON.stringify(r)).sort();
        const s2 = actNorm.map(r => JSON.stringify(r)).sort();
        rowsMatch = s1.every((r, i) => r === s2[i]);
      }
    }

    return {
      passed: colsMatch && rowsMatch,
      colsMatch,
      rowsMatch,
      actual,
      expected
    };
  }

  window.SQLiteMini = { runWithSeed, inspectSchema, verifyQuery };
})();
