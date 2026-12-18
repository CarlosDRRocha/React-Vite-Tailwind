export function filterTasks(tasks, search = "", filter = "all") {
  const term = search.trim().toLowerCase();
  return tasks.filter((task) => {
    if (filter === "pending" && task.isCompleted) return false;
    if (filter === "done" && !task.isCompleted) return false;
    if (!term) return true;
    return `${task.title} ${task.description ?? ""}`.toLowerCase().includes(term);
  });
}

export function taskStats(tasks) {
  const done = tasks.filter((t) => t.isCompleted).length;
  return { total: tasks.length, done, pending: tasks.length - done };
}

export function mergeImportedTasks(current, imported) {
  const titles = new Set(current.map((t) => t.title.toLowerCase()));
  const fresh = imported.filter((t) => !titles.has(t.title.toLowerCase()));
  return { tasks: [...current, ...fresh], added: fresh.length };
}
