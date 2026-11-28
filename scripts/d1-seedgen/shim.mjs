// Minimal supabase-js shim → forwards SQL to PGlite HTTP runner.
const URL_ = process.env.PGLITE_RUNNER || "http://127.0.0.1:54329";

async function rpcSql(sql, params) {
  const res = await fetch(URL_, { method: "POST", body: JSON.stringify({ sql, params }) });
  return res.json(); // { rows, error, affected }
}
let colTypes = null;
async function types() {
  if (colTypes) return colTypes;
  const r = await rpcSql(
    "select table_name, column_name, data_type from information_schema.columns where table_schema='public'",
    [],
  );
  colTypes = {};
  for (const x of r.rows) (colTypes[x.table_name] ??= {})[x.column_name] = x.data_type;
  return colTypes;
}
const q = (c) => '"' + c.replace(/"/g, '""') + '"';

class Builder {
  constructor(table) {
    this.table = table;
    this.op = "select";
    this.cols = "*";
    this.where = [];
    this.orders = [];
    this.lim = null;
    this.off = null;
    this.single = null;
    this.returning = null;
    this.countMode = null;
    this.head = false;
  }
  select(cols = "*", opts = {}) {
    if (this.op === "select") this.cols = cols;
    else this.returning = cols;
    if (opts.count) this.countMode = opts.count;
    if (opts.head) this.head = true;
    return this;
  }
  insert(rows, opts = {}) { this.op = "insert"; this.rows = [].concat(rows); this.opts = opts; return this; }
  upsert(rows, opts = {}) { this.op = "upsert"; this.rows = [].concat(rows); this.opts = opts; return this; }
  update(obj) { this.op = "update"; this.obj = obj; return this; }
  delete() { this.op = "delete"; return this; }
  eq(c, v) { this.where.push([c, "=", v]); return this; }
  neq(c, v) { this.where.push([c, "<>", v]); return this; }
  gt(c, v) { this.where.push([c, ">", v]); return this; }
  lt(c, v) { this.where.push([c, "<", v]); return this; }
  gte(c, v) { this.where.push([c, ">=", v]); return this; }
  lte(c, v) { this.where.push([c, "<=", v]); return this; }
  in(c, arr) { this.where.push([c, "in", arr]); return this; }
  is(c, v) { this.where.push([c, "is", v]); return this; }
  not(c, op, v) { this.where.push([c, "not " + op, v]); return this; }
  match(obj) { for (const [k, v] of Object.entries(obj)) this.eq(k, v); return this; }
  order(c, o = {}) { this.orders.push(`${q(c)} ${o.ascending === false ? "desc" : "asc"}`); return this; }
  limit(n) { this.lim = n; return this; }
  range(a, b) { this.off = a; this.lim = b - a + 1; return this; }
  maybeSingle() { this.single = "maybe"; return this; }
  single() { this.single = "one"; return this; }

  async build() {
    const t = (await types())[this.table];
    if (!t) return { error: { message: `relation "${this.table}" does not exist` } };
    const params = [];
    const val = (col, v) => {
      const ty = t[col];
      if (v !== null && v !== undefined && ty === "jsonb") { params.push(JSON.stringify(v)); return `$${params.length}::jsonb`; }
      if (ty === "ARRAY" && Array.isArray(v)) { params.push(v); return `$${params.length}::text[]`; }
      params.push(v === undefined ? null : v);
      return `$${params.length}`;
    };
    const whereSql = () => {
      if (!this.where.length) return "";
      return " where " + this.where.map(([c, op, v]) => {
        if (op === "in") return `${q(c)} in (${v.map((x) => val(c, x)).join(",")})`;
        if (op === "is") return `${q(c)} is ${v === null ? "null" : v}`;
        if (op === "not is") return `${q(c)} is not ${v === null || v === "null" ? "null" : v}`;
        if (op.startsWith("not ")) {
          const inner = op.slice(4);
          if (inner === "in") { const items = String(v).replace(/^\(|\)$/g, "").split(","); return `${q(c)} not in (${items.map((x) => val(c, x)).join(",")})`; }
          return `not (${q(c)} ${inner === "eq" ? "=" : inner} ${val(c, v)})`;
        }
        return `${q(c)} ${op} ${val(c, v)}`;
      }).join(" and ");
    };
    const colList = (s) => s.trim() === "*" ? "*" : s.split(",").map((x) => q(x.trim())).join(", ");
    let sql;
    if (this.op === "select") {
      const w = whereSql();
      sql = `select ${colList(this.cols)} from ${q(this.table)}${w}`;
      const countSql = `select count(*)::int as n from ${q(this.table)}${w}`;
      if (this.orders.length) sql += " order by " + this.orders.join(", ");
      if (this.lim != null) sql += ` limit ${this.lim}`;
      if (this.off != null) sql += ` offset ${this.off}`;
      return { sql, params, countSql };
    }
    if (this.op === "insert" || this.op === "upsert") {
      if (!this.rows.length) return { sql: null };
      const cols = [...new Set(this.rows.flatMap((r) => Object.keys(r)))];
      const values = this.rows.map((r) => "(" + cols.map((c) => (c in r ? val(c, r[c]) : "default")).join(",") + ")").join(",");
      sql = `insert into ${q(this.table)} (${cols.map(q).join(",")}) values ${values}`;
      if (this.op === "upsert" || this.opts?.onConflict) {
        const target = (this.opts.onConflict || (await pk(this.table))).split(",").map((x) => q(x.trim())).join(",");
        const upd = cols.filter((c) => !target.includes(q(c)));
        if (this.opts.ignoreDuplicates || !upd.length) sql += ` on conflict (${target}) do nothing`;
        else sql += ` on conflict (${target}) do update set ${upd.map((c) => `${q(c)} = excluded.${q(c)}`).join(",")}`;
      }
    } else if (this.op === "update") {
      sql = `update ${q(this.table)} set ${Object.entries(this.obj).map(([c, v]) => `${q(c)} = ${val(c, v)}`).join(", ")}${whereSql()}`;
    } else {
      sql = `delete from ${q(this.table)}${whereSql()}`;
    }
    sql += ` returning ${this.returning ? colList(this.returning) : "*"}`;
    return { sql, params };
  }

  async exec() {
    const b = await this.build();
    if (b.error) return { data: null, error: b.error, count: null };
    if (!b.sql) return { data: [], error: null, count: 0 };
    let count = null;
    if (this.countMode && b.countSql) {
      const c = await rpcSql(b.countSql, b.params);
      if (c.error) return { data: null, error: c.error, count: null };
      count = c.rows[0].n;
    }
    if (this.head) return { data: null, error: null, count };
    const r = await rpcSql(b.sql, b.params);
    if (r.error) return { data: null, error: r.error, count: null };
    let data = r.rows;
    if (this.op !== "select" && !this.returning) data = null;
    if (this.op !== "select" && this.countMode) count = r.rows.length;
    if (this.single) {
      if (data.length > 1 || (this.single === "one" && data.length === 0))
        return { data: null, error: { message: `expected single row, got ${data.length}` }, count };
      data = data[0] ?? null;
    }
    return { data, error: null, count };
  }
  then(res, rej) { return this.exec().then(res, rej); }
}
async function pk(table) {
  const r = await rpcSql(
    `select a.attname from pg_index i join pg_attribute a on a.attrelid=i.indrelid and a.attnum = any(i.indkey) where i.indrelid = 'public.${table}'::regclass and i.indisprimary`,
    [],
  );
  return r.rows.map((x) => x.attname).join(",");
}

export function createClient() {
  return {
    from: (t) => new Builder(t),
    rpc: async (name, args) => {
      const keys = Object.keys(args || {});
      const r = await rpcSql(`select * from ${name}(${keys.map((k, i) => `${k} => $${i + 1}`).join(",")})`, keys.map((k) => args[k]));
      return r.error ? { data: null, error: r.error } : { data: r.rows, error: null };
    },
    auth: {},
  };
}
export default { createClient };
