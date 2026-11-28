import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

import { apiRequest, ORG_A } from "./helpers";
export const FINANCIAL = "/api/v1/organizations/" + ORG_A;
export const FINANCIAL_UI = "/app/organizations/" + ORG_A + "/financial";
export async function seedFinancial(page: Page) {
  const init = await apiRequest(
    page.context(),
    FINANCIAL + "/financial-categories/initialize",
    "POST",
  );
  expect(init.ok()).toBe(true);
  const cats = await (
    await apiRequest(
      page.context(),
      FINANCIAL + "/financial-categories?filter[status]=all",
    )
  ).json();
  const categories = cats.data as {
    public_id: string;
    name: string;
    nature: string;
    status: string;
    version: number;
  }[];
  const events = [];
  for (const nature of ["income", "cost", "expense"]) {
    const category = categories.find((c) => c.nature === nature)!;
    const response = await apiRequest(
      page.context(),
      FINANCIAL + "/economic-events",
      "POST",
      {
        description: "Evento " + nature,
        nature,
        amount: "123.45",
        competence_date: "2026-10-15",
        category_public_id: category.public_id,
        commitment: { due_date: "2026-12-20" },
      },
    );
    expect(response.status()).toBe(201);
    events.push((await response.json()).data);
  }
  return { categories, events };
}
export async function financialPage(page: Page, path: string) {
  await page.goto(FINANCIAL_UI + path);
}
