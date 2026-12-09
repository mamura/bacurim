import { expect, test } from "@playwright/test";

import {
  A,
  API,
  auth,
  B,
  create,
  login,
  prefix,
  request,
  resetFixtures,
  seed,
} from "./helpers";
test.beforeEach(() => resetFixtures());
test("login e onboarding retomam os dados existentes sem seed automático", async ({
  page,
  context,
}) => {
  await page.goto("/app/organizations/" + A + "/financial/setup");
  await expect(page).toHaveURL(/\/login/);
  await login(page);
  await page.goto("/app/organizations/" + A + "/financial/setup");
  await expect(
    page.getByText("0 de 4 etapas com dados existentes."),
  ).toBeVisible();
  const { account } = await seed(context);
  await page
    .getByRole("button", { name: "Atualizar etapas", exact: true })
    .click();
  await expect(
    page.getByText("3 de 4 etapas com dados existentes."),
  ).toBeVisible();
  await create(
    context,
    "/financial-accounts/" + account.public_id + "/opening-balance",
    {
      amount: "0.00",
      direction: "in",
      effective_date: "2000-01-01",
      reason: "Configuração inicial sintética",
    },
  );
  await page
    .getByRole("button", { name: "Atualizar etapas", exact: true })
    .click();
  await expect(
    page.getByText("4 de 4 etapas com dados existentes."),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("4 de 4 etapas com dados existentes."),
  ).toBeVisible();
});
test("sessão encerrada não mantém painéis financeiros acessíveis", async ({
  page,
  context,
}) => {
  await auth(context);
  await page.goto("/app/organizations/" + A + "/financial/forecast");
  await expect(
    page.getByRole("heading", { name: "Projeção financeira", exact: true }),
  ).toBeVisible();
  expect((await request(context, "/api/v1/auth/logout", "POST")).ok()).toBe(
    true,
  );
  await page.reload();
  await expect(page).toHaveURL(/\/login/);
  await expect(
    page.getByRole("group", { name: "Posição inicial completa", exact: true }),
  ).toHaveCount(0);
});
test("projeção atrasada da empresa anterior não contamina outra empresa", async ({
  page,
  context,
  browser,
}) => {
  const owner = await browser.newContext();
  await auth(owner);
  const { account } = await seed(owner);
  await create(
    owner,
    "/financial-accounts/" + account.public_id + "/opening-balance",
    {
      amount: "321.09",
      direction: "in",
      effective_date: "2000-01-01",
      reason: "Base isolada",
    },
  );
  await owner.close();
  await auth(context, "consultant");
  let release: () => void = () => {},
    captured: () => void = () => {};
  const paused = new Promise<void>((r) => (release = r)),
    started = new Promise<void>((r) => (captured = r));
  await page.route(API + prefix() + "/forecast", async (route) => {
    const response = await route.fetch();
    captured();
    await paused;
    await route.fulfill({ response }).catch(() => {});
  });
  await page.goto("/app/organizations/" + A + "/financial/forecast");
  await started;
  await page.goto("/app/organizations/" + B + "/financial/forecast");
  await expect(
    page.getByRole("group", { name: "Posição inicial completa", exact: true }),
  ).toContainText("Indisponível");
  release();
  await expect(page.getByText("R$ 321,09", { exact: true })).toHaveCount(0);
});
