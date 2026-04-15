import { getDb } from "@/lib/db";
import { Todo } from "@/lib/types";
import { NextRequest } from "next/server";

const VALID_STATUSES = ["all", "active", "completed"];

export async function GET(request: NextRequest) {
  const db = getDb();
  const status = request.nextUrl.searchParams.get("status") || "all";

  if (!VALID_STATUSES.includes(status)) {
    return Response.json({ error: "Invalid status parameter" }, { status: 400 });
  }

  let rows: Todo[];
  if (status === "active") {
    rows = db.prepare("SELECT * FROM todos WHERE completed = 0 ORDER BY id DESC").all() as Todo[];
  } else if (status === "completed") {
    rows = db.prepare("SELECT * FROM todos WHERE completed = 1 ORDER BY id DESC").all() as Todo[];
  } else {
    rows = db.prepare("SELECT * FROM todos ORDER BY id DESC").all() as Todo[];
  }

  return Response.json(rows);
}

export async function POST(request: NextRequest) {
  const db = getDb();
  const body = await request.json();
  const title = body.title?.trim();

  if (!title) {
    return Response.json({ error: "Title is required" }, { status: 400 });
  }

  const result = db.prepare("INSERT INTO todos (title) VALUES (?)").run(title);
  const todo = db.prepare("SELECT * FROM todos WHERE id = ?").get(result.lastInsertRowid) as Todo;

  return Response.json(todo, { status: 201 });
}
