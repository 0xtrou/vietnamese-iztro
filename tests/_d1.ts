/**
 * D1Database giả lập trên node:sqlite — chạy schema thật (migrations/0001_init.sql)
 * để test SQL thật thay vì mock query builder.
 */
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type Bindable = string | number | null | bigint | Uint8Array;

class FakeStatement {
  constructor(private db: DatabaseSync, private sql: string, private params: Bindable[] = []) {}
  bind(...params: unknown[]) {
    return new FakeStatement(this.db, this.sql, params.map((p) => (p === undefined ? null : (p as Bindable))));
  }
  private stmt() {
    // D1 dùng ?1 ?2 ... — node:sqlite hiểu cú pháp này qua positional binding.
    return this.db.prepare(this.sql);
  }
  async first<T>(): Promise<T | null> {
    const s = this.stmt();
    const isRead = /^\s*(select|with)/i.test(this.sql) || /returning/i.test(this.sql);
    if (!isRead) { s.run(...this.params); return null; }
    const rows = s.all(...this.params) as T[];
    return rows[0] ?? null;
  }
  async all<T>() {
    const rows = this.stmt().all(...this.params) as T[];
    return { results: rows, success: true, meta: {} };
  }
  async run() {
    const s = this.stmt();
    if (/returning/i.test(this.sql)) {
      const rows = s.all(...this.params);
      return { results: rows, success: true, meta: { changes: rows.length } };
    }
    const r = s.run(...this.params);
    return { results: [], success: true, meta: { changes: Number(r.changes) } };
  }
}

export class FakeD1 {
  db: DatabaseSync;
  constructor() {
    this.db = new DatabaseSync(":memory:");
    this.db.exec("PRAGMA foreign_keys = ON;");
    this.db.exec(["0001_init.sql", "0003_mcp.sql", "0004_mcp_account.sql", "0005_account.sql", "0006_chart_lens.sql", "0007_chart_hidden.sql"].map((f) => readFileSync(resolve(__dirname, "../migrations/" + f), "utf8")).join("\n"));
  }
  prepare(sql: string) {
    return new FakeStatement(this.db, sql);
  }
  async batch(stmts: FakeStatement[]) {
    this.db.exec("BEGIN");
    try {
      const out = [];
      for (const s of stmts) {
        const isRead = /^\s*(select|with)/i.test((s as unknown as { sql: string }).sql);
        out.push(isRead ? await s.all() : await s.run());
      }
      this.db.exec("COMMIT");
      return out;
    } catch (e) {
      this.db.exec("ROLLBACK");
      throw e;
    }
  }
  /** Helper cho test: chạy SQL thô */
  exec(sql: string) {
    this.db.exec(sql);
  }
  get(sql: string, ...params: Bindable[]) {
    return this.db.prepare(sql).get(...params) as Record<string, unknown> | undefined;
  }
  /** Seed user + chart tối thiểu để thoả foreign key */
  seedUser(id: string) {
    this.db.prepare(
      `insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") values (?, ?, ?, 1, 0, 0)`,
    ).run(id, id, `${id}@test.local`);
  }
  seedChart(id: string, userId: string, date = "1990-5-15") {
    const input = { name: "x", gender: "male", calendar: "solar", date, timeIndex: 4 };
    this.db.prepare("insert into charts (id, user_id, name, input) values (?, ?, 'x', ?)").run(id, userId, JSON.stringify(input));
  }
}
