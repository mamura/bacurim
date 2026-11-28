import { expect, test, vi } from "vitest";

import {
  allowedParents,
  categoryPath,
} from "../../src/shared/financial/categories";
import type { FinancialCategory } from "../../src/shared/financial/contracts";
import type { FinancialServices } from "../../src/shared/financial/services";
import { allCategories } from "../../src/shared/financial/use-financial";
const category = (
  id: string,
  parent: string | null = null,
  nature = "income",
  status = "active",
) =>
  ({
    public_id: id,
    parent_public_id: parent,
    name: id,
    nature,
    status,
  }) as FinancialCategory;
test("pais excluem descendentes, inativos e naturezas incompatíveis", () => {
  const all = [
    category("raiz"),
    category("filho", "raiz"),
    category("neto", "filho"),
    category("externa", null, "cost"),
    category("inativa", null, "income", "inactive"),
  ];
  expect(allowedParents(all, "income", "raiz")).toEqual([]);
  expect(categoryPath(all[2], all)).toBe("raiz / filho / neto");
});
test("carrega todas as páginas antes de montar hierarquia", async () => {
  const list = vi
    .fn()
    .mockResolvedValueOnce({ data: [category("raiz")], meta: { last_page: 2 } })
    .mockResolvedValueOnce({
      data: [category("filho", "raiz")],
      meta: { last_page: 2 },
    });
  const all = await allCategories({
    categories: { list },
  } as unknown as FinancialServices);
  expect(all).toHaveLength(2);
  expect(list).toHaveBeenLastCalledWith(
    expect.objectContaining({ page: 2, "filter[status]": "all" }),
    undefined,
  );
});
