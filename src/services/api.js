// Camada de integracao com APIs publicas e com o backend Java (Spring).
// Todas as chamadas degradam graciosamente: quem chama trata o erro e o
// app continua funcionando com as tarefas locais (localStorage).

const BRASIL_API = "https://brasilapi.com.br/api";
const JSON_PLACEHOLDER = "https://jsonplaceholder.typicode.com";
const DUMMY_JSON = "https://dummyjson.com";

async function fetchJson(url, { timeoutMs = 8000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} em ${url}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Feriados nacionais do ano (BrasilAPI, sem chave). */
export async function fetchHolidays(year = new Date().getFullYear()) {
  const data = await fetchJson(`${BRASIL_API}/feriados/v1/${year}`);
  return data.map((h) => ({ date: h.date, name: h.name, weekday: h.weekday }));
}

/** Proximos feriados a partir de hoje (inclui o ano seguinte se preciso). */
export async function fetchUpcomingHolidays(limit = 3, today = new Date()) {
  const year = today.getFullYear();
  let holidays = await fetchHolidays(year);
  const iso = today.toISOString().slice(0, 10);
  let upcoming = holidays.filter((h) => h.date >= iso);
  if (upcoming.length < limit) {
    const next = await fetchHolidays(year + 1).catch(() => []);
    upcoming = [...upcoming, ...next];
  }
  return upcoming.slice(0, limit);
}

/** Tarefas de exemplo do JSONPlaceholder, ja no formato do app. */
export async function fetchSampleTasks(limit = 5) {
  const data = await fetchJson(`${JSON_PLACEHOLDER}/todos?_limit=${limit}`);
  return data.map((todo) => ({
    id: `jsonplaceholder-${todo.id}`,
    title: todo.title,
    description: "Tarefa importada do JSONPlaceholder",
    isCompleted: Boolean(todo.completed),
  }));
}

/** Frase motivacional aleatoria (DummyJSON, sem chave). */
export async function fetchQuote() {
  const data = await fetchJson(`${DUMMY_JSON}/quotes/random`);
  return { text: data.quote, author: data.author };
}

// ---- Backend Java (Spring Boot) -------------------------------------------
// Configure VITE_API_URL no .env (veja .env.example), por exemplo apontando
// para a API-SPRING-AWS local: VITE_API_URL=http://localhost:8090

export function getJavaApiUrl() {
  const url = import.meta.env?.VITE_API_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

export function isJavaApiConfigured() {
  return getJavaApiUrl() !== null;
}

/** Eventos do backend Java: GET {VITE_API_URL}/api/event */
export async function fetchJavaEvents() {
  const base = getJavaApiUrl();
  if (!base) throw new Error("VITE_API_URL nao configurada");
  const data = await fetchJson(`${base}/api/event`);
  const list = Array.isArray(data) ? data : data.content ?? [];
  return list.map((event) => ({
    id: event.id ?? event.title,
    title: event.title ?? "Evento sem titulo",
    description: event.description ?? "",
    date: event.date ?? null,
  }));
}
