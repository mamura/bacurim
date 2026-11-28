import { expect, test } from "vitest";

import {
  formatDate,
  formatMoney,
  parseMoney,
  validCivilDate,
} from "../../src/shared/financial/values";
test("preserva dinheiro além do inteiro seguro e rejeita arredondamento", () => {
  expect(parseMoney("9999999999999999,99")).toBe("9999999999999999.99");
  expect(formatMoney("9999999999999999.99")).toBe(
    "R$ 9.999.999.999.999.999,99",
  );
  for (const value of [
    "0",
    "-1",
    "1e3",
    "1.001",
    "1.234,56",
    "NaN",
    "10000000000000000",
  ])
    expect(parseMoney(value)).toBeNull();
  expect(parseMoney("12,5")).toBe("12.50");
});
test("datas civis preservam o dia e validam calendário", () => {
  expect(formatDate("2026-11-28")).toBe("28/11/2026");
  expect(validCivilDate("2024-02-29")).toBe(true);
  expect(validCivilDate("2026-02-29")).toBe(false);
  expect(validCivilDate("2026-13-01")).toBe(false);
});
