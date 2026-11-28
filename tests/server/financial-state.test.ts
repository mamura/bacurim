import { expect, test } from "vitest";

import { FinancialQueryStore } from "../../src/shared/financial/query-store";
test("limpa dados e descarta resposta antiga na troca ou logout", async () => {
  let resolve!: (s: string) => void;
  const store = new FinancialQueryStore(
    () =>
      new Promise<string>((r) => {
        resolve = r;
      }),
  );
  const old = store.refresh();
  store.close();
  resolve("Empresa antiga");
  await old;
  expect(store.getSnapshot()).toEqual({ status: "loading" });
});
test("resposta tardia não sobrescreve atualização e erro permite recarga", async () => {
  const resolvers: ((s: string) => void)[] = [];
  const store = new FinancialQueryStore(
    () => new Promise<string>((r) => resolvers.push(r)),
  );
  const a = store.refresh();
  const b = store.refresh();
  resolvers[1]("atual");
  await b;
  resolvers[0]("antigo");
  await a;
  expect(store.getSnapshot()).toEqual({ status: "ready", data: "atual" });
});
