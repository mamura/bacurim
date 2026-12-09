import { expect, test } from "@playwright/test";

import { distribute, monthlyDate } from "../../src/shared/financial/planning";
test("parcelas preservam soma e dia âncora sem float", () => {
  expect(distribute("100.00", 3, "2028-01-31")).toEqual([
    { amount: "33.33", due_date: "2028-01-31" },
    { amount: "33.33", due_date: "2028-02-29" },
    { amount: "33.34", due_date: "2028-03-31" },
  ]);
  expect(monthlyDate("2027-01-31", 1)).toBe("2027-02-28");
  const parts = distribute("9999999999999999.99", 120, "2026-12-31");
  expect(
    parts.reduce(
      (sum, p) => sum + BigInt(p.amount.replace(".", "")),
      BigInt(0),
    ),
  ).toBe(BigInt("999999999999999999"));
  expect(() => distribute("0.01", 2, "2026-12-09")).toThrow();
});
