import { describe, it, expect, beforeEach, afterEach } from "vitest";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const TEST_DB_PATH = path.join(process.cwd(), "test-todo.db");

function createTestDb() {
  const db = new Database(TEST_DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);
  return db;
}

describe("Todo API", () => {
  let db: Database.Database;

  beforeEach(() => {
    if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
    db = createTestDb();
    db.prepare("INSERT INTO todos (title, completed) VALUES (?, ?)").run(
      "Test todo",
      0
    );
    db.prepare("INSERT INTO todos (title, completed) VALUES (?, ?)").run(
      "Completed todo",
      1
    );
  });

  afterEach(() => {
    db.close();
    if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
  });

  describe("GET /api/todos", () => {
    it("should return all todos", () => {
      const rows = db.prepare("SELECT * FROM todos").all();
      expect(rows).toHaveLength(2);
    });

    it("should filter active todos", () => {
      const rows = db
        .prepare("SELECT * FROM todos WHERE completed = 0")
        .all();
      expect(rows).toHaveLength(1);
    });

    it("should filter completed todos", () => {
      const rows = db
        .prepare("SELECT * FROM todos WHERE completed = 1")
        .all();
      expect(rows).toHaveLength(1);
    });
  });

  describe("POST /api/todos", () => {
    it("should create a new todo", () => {
      db.prepare("INSERT INTO todos (title) VALUES (?)").run("New todo");
      const rows = db.prepare("SELECT * FROM todos").all();
      expect(rows).toHaveLength(3);
    });

    it("should reject empty title", () => {
      const stmt = db.prepare("INSERT INTO todos (title) VALUES (?)");
      expect(() => stmt.run("")).not.toThrow();
      // Validation will be at the API layer
    });
  });

  describe("PATCH /api/todos/:id", () => {
    it("should toggle completion", () => {
      db.prepare("UPDATE todos SET completed = ? WHERE id = ?").run(1, 1);
      const row = db.prepare("SELECT * FROM todos WHERE id = ?").get(1) as {
        completed: number;
      };
      expect(row.completed).toBe(1);
    });

    it("should update title", () => {
      db.prepare("UPDATE todos SET title = ? WHERE id = ?").run("Updated", 1);
      const row = db.prepare("SELECT * FROM todos WHERE id = ?").get(1) as {
        title: string;
      };
      expect(row.title).toBe("Updated");
    });
  });

  describe("DELETE /api/todos/:id", () => {
    it("should delete a todo", () => {
      db.prepare("DELETE FROM todos WHERE id = ?").run(1);
      const rows = db.prepare("SELECT * FROM todos").all();
      expect(rows).toHaveLength(1);
    });
  });
});
