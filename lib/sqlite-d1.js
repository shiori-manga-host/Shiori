import Database from "better-sqlite3";

class BoundStatement {
  constructor(database, sql, params = []) {
    this.database = database;
    this.sql = sql;
    this.params = params;
  }
  bind(...params) { return new BoundStatement(this.database, this.sql, params); }
  first() { return this.database.prepare(this.sql).get(...this.params) ?? null; }
  all() { return { results: this.database.prepare(this.sql).all(...this.params), success: true }; }
  run() {
    const info = this.database.prepare(this.sql).run(...this.params);
    return { success: true, meta: { changes: info.changes, last_row_id: Number(info.lastInsertRowid) } };
  }
}
export class SQLiteD1Compat {
  constructor(database) { this.database = database; }
  prepare(sql) { return new BoundStatement(this.database, sql); }
  batch(statements) {
    const execute = this.database.transaction(() => statements.map(statement => {
      if (!(statement instanceof BoundStatement) || statement.database !== this.database) {
        throw new TypeError("SQLite batch received a statement from another database.");
      }
      return statement.run();
    }));
    return execute();
  }
}
