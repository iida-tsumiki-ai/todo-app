import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import TodoApp from "../app/components/TodoApp";

const mockTodos = [
  { id: 1, title: "Test todo 1", completed: 0, created_at: "2024-01-01" },
  { id: 2, title: "Test todo 2", completed: 1, created_at: "2024-01-02" },
];

global.fetch = vi.fn();

function mockFetch(data: unknown, status = 200) {
  (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  });
}

describe("TodoApp", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render todo list", async () => {
    mockFetch(mockTodos);
    render(<TodoApp />);
    await waitFor(() => {
      expect(screen.getByText("Test todo 1")).toBeInTheDocument();
      expect(screen.getByText("Test todo 2")).toBeInTheDocument();
    });
  });

  it("should show input form", async () => {
    mockFetch(mockTodos);
    render(<TodoApp />);
    expect(screen.getByPlaceholderText("新しいTodoを入力")).toBeInTheDocument();
  });

  it("should add a new todo on Enter", async () => {
    mockFetch(mockTodos); // initial load
    render(<TodoApp />);

    await waitFor(() => {
      expect(screen.getByText("Test todo 1")).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText("新しいTodoを入力");
    fireEvent.change(input, { target: { value: "New todo" } });

    mockFetch({ id: 3, title: "New todo", completed: 0, created_at: "2024-01-03" }, 201);
    mockFetch([...mockTodos, { id: 3, title: "New todo", completed: 0, created_at: "2024-01-03" }]);

    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(screen.getByText("New todo")).toBeInTheDocument();
    });
  });

  it("should show filter tabs", async () => {
    mockFetch(mockTodos);
    render(<TodoApp />);
    expect(screen.getByText("すべて")).toBeInTheDocument();
    expect(screen.getByText("未完了")).toBeInTheDocument();
    expect(screen.getByText("完了")).toBeInTheDocument();
  });

  it("should show todo count", async () => {
    mockFetch(mockTodos);
    render(<TodoApp />);
    await waitFor(() => {
      expect(screen.getByText(/1 件の未完了/)).toBeInTheDocument();
    });
  });
});
