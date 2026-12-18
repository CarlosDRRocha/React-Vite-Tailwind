import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchHolidays, fetchSampleTasks, fetchQuote, fetchJavaEvents } from "./api";

function mockFetch(payload, ok = true, status = 200) {
  vi.stubGlobal("fetch", vi.fn(async () => ({
    ok,
    status,
    json: async () => payload,
  })));
}

afterEach(() => vi.unstubAllGlobals());

describe("fetchHolidays", () => {
  it("mapeia feriados da BrasilAPI", async () => {
    mockFetch([{ date: "2026-12-25", name: "Natal", type: "national", weekday: "sexta-feira" }]);
    await expect(fetchHolidays(2026)).resolves.toEqual([
      { date: "2026-12-25", name: "Natal", weekday: "sexta-feira" },
    ]);
    expect(fetch).toHaveBeenCalledWith(
      "https://brasilapi.com.br/api/feriados/v1/2026",
      expect.anything()
    );
  });
});

describe("fetchSampleTasks", () => {
  it("converte todos do JSONPlaceholder para o formato do app", async () => {
    mockFetch([{ userId: 1, id: 1, title: "delectus aut autem", completed: true }]);
    const tasks = await fetchSampleTasks(1);
    expect(tasks[0]).toMatchObject({ title: "delectus aut autem", isCompleted: true });
  });

  it("propaga erro HTTP para a UI tratar", async () => {
    mockFetch({}, false, 500);
    await expect(fetchSampleTasks()).rejects.toThrow("HTTP 500");
  });
});

describe("fetchQuote", () => {
  it("mapeia frase do DummyJSON", async () => {
    mockFetch({ id: 1, quote: "Texto", author: "Autor" });
    await expect(fetchQuote()).resolves.toEqual({ text: "Texto", author: "Autor" });
  });
});

describe("fetchJavaEvents", () => {
  it("falha de forma clara sem VITE_API_URL", async () => {
    await expect(fetchJavaEvents()).rejects.toThrow("VITE_API_URL");
  });
});
