import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { A, auth, resetFixtures, seed } from "./helpers";
test.beforeEach(() => resetFixtures());
for (const width of [390, 768, 1440])
  test(
    "fluxos financeiros responsivos e acessíveis em " + width,
    async ({ page, context }) => {
      await page.setViewportSize({ width, height: 900 });
      await auth(context);
      const { account, commitment } = await seed(context);
      for (const path of [
        "/cash",
        "/movements",
        "/commitments/" + commitment.public_id,
      ]) {
        await page.goto("/app/organizations/" + A + "/financial" + path);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        if (path === "/cash")
          await expect(
            page.getByText(account.name, { exact: false }).first(),
          ).toBeVisible();
        if (path === "/movements")
          await expect(
            page.getByText("Nenhuma movimentação encontrada."),
          ).toBeVisible();
        if (path.startsWith("/commitments"))
          await expect(
            page.getByText("Vencido", { exact: true }),
          ).toBeVisible();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        ).toBe(true);
        const scan = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        expect(scan.violations).toEqual([]);
      }
      const trigger = page.getByRole("button", {
        name: "Registrar recebimento",
        exact: true,
      });
      await trigger.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog.getByLabel("Conta de crédito")).toBeFocused();
      await dialog
        .getByLabel("Conta de crédito")
        .selectOption(account.public_id);
      await dialog.getByLabel("Valor (BRL, use ponto decimal)").fill("25.00");
      await expect(
        dialog.getByText("Saldo restante após esta operação: R$ 75,00"),
      ).toBeVisible();
      const scan = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(scan.violations).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    },
  );
