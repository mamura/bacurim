import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { A, auth, resetFixtures, seed } from "./helpers";
test.beforeEach(() => resetFixtures());
for (const width of [390, 768, 1440])
  test(
    "MVP acessível e responsivo em " + width,
    async ({ page, context }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await auth(context);
      await seed(context);
      for (const path of [
        "/setup",
        "/recurrences",
        "/forecast",
        "/reports/result?from=2026-11-01&through=2026-11-30",
        "/reports/cash?from=2026-11-01&through=2026-11-30",
      ]) {
        await page.goto("/app/organizations/" + A + "/financial" + path);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        if (path === "/setup")
          await expect(
            page.getByText("3 de 4 etapas com dados existentes."),
          ).toBeVisible();
        else if (path === "/recurrences")
          await expect(
            page.getByRole("button", {
              name: "Criar recorrência",
              exact: true,
            }),
          ).toBeVisible();
        else if (path === "/forecast")
          await expect(
            page.getByRole("group", {
              name: "Posição inicial completa",
              exact: true,
            }),
          ).toBeVisible();
        else await expect(page.getByRole("group").first()).toBeVisible();
        const scan = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        expect(scan.violations).toEqual([]);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
      await page.goto("/app/organizations/" + A + "/financial/recurrences");
      const trigger = page.getByRole("button", {
        name: "Criar recorrência",
        exact: true,
      });
      await trigger.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog.getByLabel("Descrição")).toBeFocused();
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await page.goto("/app/organizations/" + A + "/financial");
      await expect(
        page.getByRole("heading", { name: "Financeiro", exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("link", {
          name: "Retomar primeiros passos",
          exact: true,
        }),
      ).toBeVisible();
      await expect(
        page.getByRole("link", {
          name: "Importar e revisar dados",
          exact: true,
        }),
      ).toBeVisible();
      await page.screenshot({ path: info.outputPath("mvp-" + width + ".png") });
    },
  );
