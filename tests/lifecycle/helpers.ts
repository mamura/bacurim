import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";

import type { BrowserContext, Page } from "@playwright/test";
import { expect } from "@playwright/test";
export const API = "http://127.0.0.1:8011";
export const A = "10000000-0000-4000-8000-000000000001";
export const B = "10000000-0000-4000-8000-000000000002";
export const prefix = (org = A) => "/api/v1/organizations/" + org;
export async function request(
  context: BrowserContext,
  path: string,
  method = "GET",
  data?: unknown,
  key?: string,
) {
  const token = (await context.cookies(API)).find(
    (c) => c.name === "XSRF-TOKEN",
  );
  return context.request.fetch(API + path, {
    method,
    data,
    headers: {
      Origin: "http://127.0.0.1:3100",
      Accept: "application/json",
      ...(token ? { "X-XSRF-TOKEN": decodeURIComponent(token.value) } : {}),
      ...(key ? { "Idempotency-Key": key } : {}),
    },
  });
}
export async function auth(context: BrowserContext, name = "owner") {
  await request(context, "/sanctum/csrf-cookie");
  const r = await request(context, "/api/v1/auth/login", "POST", {
    email: name + "@e2e.test",
    password: "E2e-only-password!42",
  });
  expect(r.ok(), await r.text()).toBeTruthy();
}
export async function login(page: Page, name = "owner") {
  await page.goto("/login");
  await page.getByLabel("E-mail", { exact: true }).fill(name + "@e2e.test");
  await page.getByLabel("Senha", { exact: true }).fill("E2e-only-password!42");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/);
}
export async function create(
  context: BrowserContext,
  path: string,
  body: unknown,
  key = randomUUID(),
) {
  const r = await request(context, prefix() + path, "POST", body, key);
  expect(r.ok(), await r.text()).toBeTruthy();
  return (await r.json()).data;
}
export async function seed(context: BrowserContext, nature = "income") {
  const account = await create(context, "/financial-accounts", {
    name: "Conta " + randomUUID(),
    type: "bank",
  });
  const category = await create(context, "/financial-categories", {
    name: "Categoria " + randomUUID(),
    nature,
    parent_public_id: null,
  });
  const event = await create(context, "/economic-events", {
    description: "Ciclo " + randomUUID(),
    nature,
    amount: "100.00",
    currency: "BRL",
    competence_date: "2026-11-01",
    category_public_id: category.public_id,
    commitment: { due_date: "2000-01-01" },
  });
  return { account, category, event, commitment: event.commitments[0] };
}

export function resetFixtures() {
  execFileSync(
    "docker",
    [
      "compose",
      "-p",
      "bacurim-web-m3",
      "-f",
      "tests/lifecycle/compose.yml",
      "exec",
      "-T",
      "api",
      "php",
      "/fixtures/fixtures.php",
      "reset",
    ],
    { stdio: "pipe" },
  );
}
