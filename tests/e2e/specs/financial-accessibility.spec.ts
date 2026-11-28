import AxeBuilder from "@axe-core/playwright";
import type { Page, TestInfo } from "@playwright/test";
import { expect, test } from "@playwright/test";

import { financialPage, seedFinancial } from "../financial-helpers";
import { expectHome, fixtures, login } from "../helpers";
test.beforeEach(() => fixtures());
async function audit(page: Page, testInfo: TestInfo, name: string) {
  await expect(
    page.getByRole("heading", { level: 1, includeHidden: true }),
  ).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  ).toEqual([]);
  await page.screenshot({
    path: testInfo.outputPath(name + ".png"),
    fullPage: true,
  });
}
test("telas financeiras acessíveis e responsivas", async ({
  page,
}, testInfo) => {
  await login(page);
  await expectHome(page);
  const { events } = await seedFinancial(page);
  for (const path of [
    "/accounts",
    "/categories",
    "/events",
    "/events/new",
    "/events/" + events[0].public_id,
    "/payables",
    "/receivables",
    "/commitments/" + events[0].commitments[0].public_id,
  ]) {
    await financialPage(page, path);
    await expect(
      page.getByText("Carregando dados financeiros...", { exact: true }),
    ).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await audit(page, testInfo, path.replaceAll("/", "-"));
  }
});
test("formulário tablet e diálogo operam por teclado", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop",
    "Tablet exercitado no projeto desktop.",
  );
  await page.setViewportSize({ width: 768, height: 1024 });
  await login(page);
  await expectHome(page);
  await seedFinancial(page);
  await financialPage(page, "/accounts");
  await page.getByRole("button", { name: "Nova conta", exact: true }).click();
  await page.getByLabel("Nome da conta").fill("Caixa teclado");
  await page.getByRole("button", { name: "Salvar conta" }).focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("cell", { name: "Caixa teclado", exact: true }),
  ).toBeVisible();
  const trigger = page.getByRole("button", { name: "Desativar Caixa teclado" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await audit(page, testInfo, "tablet-confirmation");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await financialPage(page, "/events/new");
  await page.getByRole("button", { name: "Salvar evento" }).click();
  await expect(
    page.getByText("Revise os campos indicados antes de salvar."),
  ).toBeFocused();
  await audit(page, testInfo, "tablet-form-errors");
});
