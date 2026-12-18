import { describe, expect, it } from "vitest";
import { filterTasks, taskStats, mergeImportedTasks } from "./tasks";

const tasks = [
  { id: 1, title: "Estudar React", description: "hooks", isCompleted: false },
  { id: 2, title: "Revisar API Java", description: "spring", isCompleted: true },
];

describe("filterTasks", () => {
  it("filtra por busca e status", () => {
    expect(filterTasks(tasks, "react")).toHaveLength(1);
    expect(filterTasks(tasks, "", "done")).toHaveLength(1);
    expect(filterTasks(tasks, "nada")).toHaveLength(0);
  });
});

describe("taskStats", () => {
  it("conta total, pendentes e concluidas", () => {
    expect(taskStats(tasks)).toEqual({ total: 2, done: 1, pending: 1 });
  });
});

describe("mergeImportedTasks", () => {
  it("nao duplica titulos existentes", () => {
    const imported = [
      { id: "a", title: "Estudar React", description: "", isCompleted: false },
      { id: "b", title: "Nova tarefa", description: "", isCompleted: false },
    ];
    const { tasks: merged, added } = mergeImportedTasks(tasks, imported);
    expect(added).toBe(1);
    expect(merged).toHaveLength(3);
  });
});
