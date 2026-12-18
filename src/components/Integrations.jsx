import { useEffect, useState } from "react";
import {
  fetchUpcomingHolidays,
  fetchQuote,
  fetchJavaEvents,
  isJavaApiConfigured,
} from "../services/api";

function Section({ title, children }) {
  return (
    <div className="space-y-2 p-6 bg-slate-200 rounded-md shadow">
      <h2 className="text-lg font-bold text-slate-700">{title}</h2>
      {children}
    </div>
  );
}

function Integrations({ onImportSampleTasks, onAddHolidayTask, importing }) {
  const [holidays, setHolidays] = useState(null);
  const [holidayError, setHolidayError] = useState(null);
  const [quote, setQuote] = useState(null);
  const [events, setEvents] = useState(null);
  const [eventsError, setEventsError] = useState(null);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const javaConfigured = isJavaApiConfigured();

  useEffect(() => {
    let active = true;
    fetchUpcomingHolidays(3)
      .then((data) => active && setHolidays(data))
      .catch(() => active && setHolidayError("Não foi possível carregar os feriados (sem conexão?)."));
    fetchQuote()
      .then((data) => active && setQuote(data))
      .catch(() => active && setQuote(null));
    return () => {
      active = false;
    };
  }, []);

  async function loadEvents() {
    setLoadingEvents(true);
    setEventsError(null);
    try {
      setEvents(await fetchJavaEvents());
    } catch {
      setEventsError("Backend Java inacessível. Confira se a API está rodando e se VITE_API_URL está correta.");
    } finally {
      setLoadingEvents(false);
    }
  }

  return (
    <div className="space-y-4">
      {quote && (
        <Section title="Frase do dia">
          <blockquote className="text-slate-600 italic">“{quote.text}”</blockquote>
          <p className="text-slate-500 text-sm">— {quote.author}</p>
        </Section>
      )}

      <Section title="Próximos feriados (BrasilAPI)">
        {holidayError && <p className="text-slate-600">{holidayError}</p>}
        {!holidays && !holidayError && <p className="text-slate-600">Carregando feriados…</p>}
        {holidays && (
          <ul className="space-y-2">
            {holidays.map((holiday) => (
              <li key={holiday.date} className="flex items-center justify-between gap-2">
                <span className="text-slate-700">
                  {new Date(`${holiday.date}T12:00:00`).toLocaleDateString("pt-BR")} — {holiday.name}
                </span>
                <button
                  onClick={() => onAddHolidayTask(holiday)}
                  className="bg-slate-500 text-white px-3 py-1 rounded-md text-sm font-medium"
                >
                  Virar tarefa
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Integrações">
        <button
          onClick={onImportSampleTasks}
          disabled={importing}
          className="bg-slate-500 text-white px-4 py-2 rounded-md font-medium disabled:opacity-60"
        >
          {importing ? "Importando…" : "Importar tarefas de exemplo (JSONPlaceholder)"}
        </button>

        <div className="pt-2">
          <h3 className="font-bold text-slate-700">Backend Java (Spring)</h3>
          {!javaConfigured && (
            <p className="text-slate-600">
              Configure <code>VITE_API_URL</code> no arquivo <code>.env</code> para conectar
              com sua API Java (veja <code>.env.example</code>).
            </p>
          )}
          {javaConfigured && (
            <>
              <button
                onClick={loadEvents}
                disabled={loadingEvents}
                className="bg-slate-500 text-white px-4 py-2 rounded-md font-medium disabled:opacity-60"
              >
                {loadingEvents ? "Carregando eventos…" : "Buscar eventos da API Java"}
              </button>
              {eventsError && <p className="text-slate-600 pt-2">{eventsError}</p>}
              {events && events.length === 0 && (
                <p className="text-slate-600 pt-2">Nenhum evento retornado pela API.</p>
              )}
              {events && events.length > 0 && (
                <ul className="space-y-1 pt-2">
                  {events.map((event) => (
                    <li key={event.id} className="text-slate-700">
                      {event.title}
                      {event.description ? ` — ${event.description}` : ""}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </Section>
    </div>
  );
}

export default Integrations;
