import { getDb } from "@/lib/db";
import { Todo } from "@/lib/types";
import { NextRequest } from "next/server";

type Params = { params: Promise<{ id: string }> };

function parseId(id: string): number | null {
  const num = Number(id);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id: rawId } = await params;
  const id = parseId(rawId);
  if (!id) {
    return Response.json({ error: "Invalid id" }, { status: 400 });
  }

  const db = getDb();
  const body = await request.json();

  const existing = db.prepare("SELECT * FROM todos WHERE id = ?").get(id) as Todo | undefined;
  if (!existing) {
    return Response.json({ error: "Todo not found" }, { status: 404 });
  }

  if (body.title !== undefined) {
    const title = body.title?.trim();
    if (!title) {
      return Response.json({ error: "Title is required" }, { status: 400 });
    }
    db.prepare("UPDATE todos SET title = ? WHERE id = ?").run(title, id);
  }

  if (body.completed !== undefined) {
    db.prepare("UPDATE todos SET completed = ? WHERE id = ?").run(
      body.completed ? 1 : 0,
      id
    );
  }

  const todo = db.prepare("SELECT * FROM todos WHERE id = ?").get(id) as Todo;
  return Response.json(todo);
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id: rawId } = await params;
  const id = parseId(rawId);
  if (!id) {
    return Response.json({ error: "Invalid id" }, { status: 400 });
  }

  const db = getDb();

  const existing = db.prepare("SELECT * FROM todos WHERE id = ?").get(id) as Todo | undefined;
  if (!existing) {
    return Response.json({ error: "Todo not found" }, { status: 404 });
  }

  db.prepare("DELETE FROM todos WHERE id = ?").run(id);
  return new Response(null, { status: 204 });
}
