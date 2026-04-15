import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "todo.db"));

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    completed INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

const insert = db.prepare(
  "INSERT INTO todos (title, completed) VALUES (?, ?)"
);

const todos = [
  { title: "Next.js を学ぶ", completed: 0 },
  { title: "TypeScript の型を理解する", completed: 1 },
  { title: "Tailwind CSS でスタイリング", completed: 0 },
  { title: "SQLite データベースを設定", completed: 1 },
  { title: "テストを書く", completed: 0 },
  { title: "API を実装する", completed: 0 },
  { title: "デプロイ準備", completed: 0 },
];

const insertMany = db.transaction((items: typeof todos) => {
  for (const item of items) {
    insert.run(item.title, item.completed);
  }
});

insertMany(todos);

console.log(`Seeded ${todos.length} todos.`);
db.close();
