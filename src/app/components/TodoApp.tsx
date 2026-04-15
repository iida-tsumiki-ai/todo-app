"use client";

import { useState, useEffect } from "react";

type Todo = {
  id: number;
  title: string;
  completed: number;
  created_at: string;
};

type Filter = "all" | "active" | "completed";

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const fetchTodos = async () => {
    const res = await fetch(`/api/todos?status=${filter}`);
    const data = await res.json();
    setTodos(data);
  };

  useEffect(() => {
    fetchTodos();
  }, [filter]);

  const addTodo = async () => {
    const title = input.trim();
    if (!title) return;
    await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    setInput("");
    fetchTodos();
  };

  const toggleTodo = async (todo: Todo) => {
    await fetch(`/api/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    });
    fetchTodos();
  };

  const deleteTodo = async (id: number) => {
    await fetch(`/api/todos/${id}`, { method: "DELETE" });
    fetchTodos();
  };

  const activeCount = todos.filter((t) => !t.completed).length;

  const filterButtons: { label: string; value: Filter }[] = [
    { label: "すべて", value: "all" },
    { label: "未完了", value: "active" },
    { label: "完了", value: "completed" },
  ];

  return (
    <div className="max-w-lg mx-auto mt-10 p-6">
      <h1 className="text-2xl font-bold mb-6">Todo App</h1>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTodo()}
          placeholder="新しいTodoを入力"
          className="flex-1 border rounded px-3 py-2 text-black"
        />
      </div>

      <div className="flex gap-2 mb-4">
        {filterButtons.map((btn) => (
          <button
            key={btn.value}
            onClick={() => setFilter(btn.value)}
            className={`px-3 py-1 rounded ${
              filter === btn.value
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <p className="text-sm text-gray-500 mb-4">{activeCount} 件の未完了</p>

      <ul className="space-y-2">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="flex items-center justify-between p-3 border rounded"
          >
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!todo.completed}
                onChange={() => toggleTodo(todo)}
              />
              <span className={todo.completed ? "line-through text-gray-400" : ""}>
                {todo.title}
              </span>
            </div>
            <button
              onClick={() => deleteTodo(todo.id)}
              className="text-red-500 text-sm"
            >
              削除
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
