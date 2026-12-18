import { useEffect, useMemo, useState } from "react";
import AddTask from "./components/AddTask";
import Tasks from "./components/Tasks";
import Integrations from "./components/Integrations";
import { v4 } from "uuid";
import Title from "./components/Title";
import Input from "./components/Input";
import { fetchSampleTasks } from "./services/api";
import { filterTasks, taskStats, mergeImportedTasks } from "./lib/tasks";

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem("tasks")) || [];
  } catch {
    return [];
  }
}

function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const visibleTasks = useMemo(
    () => filterTasks(tasks, search, filter),
    [tasks, search, filter]
  );
  const stats = taskStats(tasks);

  function onTaskClick(taskId) {
    setTasks(tasks.map((task) =>
      task.id === taskId ? { ...task, isCompleted: !task.isCompleted } : task
    ));
  }

  function onDeleteTaskClick(taskId) {
    setTasks(tasks.filter((task) => task.id !== taskId));
  }

  function onAddTaskSubmit(title, description) {
    setTasks([...tasks, { id: v4(), title, description, isCompleted: false }]);
  }

  function onAddHolidayTask(holiday) {
    const date = new Date(`${holiday.date}T12:00:00`).toLocaleDateString("pt-BR");
    onAddTaskSubmit(`Feriado: ${holiday.name}`, `Planejar o feriado de ${date} (${holiday.weekday}).`);
    setNotice(`Tarefa criada para o feriado ${holiday.name}.`);
  }

  async function onImportSampleTasks() {
    setImporting(true);
    setNotice(null);
    try {
      const imported = await fetchSampleTasks(5);
      const { tasks: merged, added } = mergeImportedTasks(tasks, imported);
      setTasks(merged);
      setNotice(added > 0
        ? `${added} tarefa(s) de exemplo importada(s).`
        : "As tarefas de exemplo já estavam na lista.");
    } catch {
      setNotice("Não foi possível importar agora (sem conexão?). Suas tarefas locais seguem intactas.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="min-h-screen w-screen bg-slate-500 flex justify-center p-6">
      <div className="w-[500px] max-w-full space-y-4">
        <Title>Gerenciador de Tarefas</Title>
        <p className="text-center text-slate-100">
          {stats.total} tarefa(s) · {stats.pending} pendente(s) · {stats.done} concluída(s)
        </p>
        <AddTask onAddTaskSubmit={onAddTaskSubmit} />

        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Buscar tarefa…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="border border-slate-300 outline-slate-400 px-3 py-2 rounded-md"
            aria-label="Filtrar tarefas"
          >
            <option value="all">Todas</option>
            <option value="pending">Pendentes</option>
            <option value="done">Concluídas</option>
          </select>
        </div>

        {notice && (
          <p className="bg-slate-200 text-slate-700 p-3 rounded-md shadow">{notice}</p>
        )}

        {tasks.length === 0 ? (
          <p className="bg-slate-200 text-slate-600 p-6 rounded-md shadow text-center">
            Nenhuma tarefa ainda. Adicione a primeira acima ou importe tarefas de exemplo.
          </p>
        ) : visibleTasks.length === 0 ? (
          <p className="bg-slate-200 text-slate-600 p-6 rounded-md shadow text-center">
            Nenhuma tarefa encontrada para esse filtro.
          </p>
        ) : (
          <Tasks
            tasks={visibleTasks}
            onTaskClick={onTaskClick}
            onDeleteTaskClick={onDeleteTaskClick}
          />
        )}

        <Integrations
          onImportSampleTasks={onImportSampleTasks}
          onAddHolidayTask={onAddHolidayTask}
          importing={importing}
        />
      </div>
    </div>
  );
}

export default App;
