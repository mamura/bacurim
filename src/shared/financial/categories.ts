import type { EconomicNature, FinancialCategory } from "./contracts";
export function categoryPath(
  category: FinancialCategory,
  all: FinancialCategory[],
): string {
  const names = [category.name];
  const seen = new Set([category.public_id]);
  let parent = category.parent_public_id;
  while (parent) {
    const item = all.find((c) => c.public_id === parent);
    if (!item || seen.has(item.public_id)) break;
    seen.add(item.public_id);
    names.unshift(item.name);
    parent = item.parent_public_id;
  }
  return names.join(" / ");
}
export function allowedParents(
  all: FinancialCategory[],
  nature: EconomicNature,
  self?: string,
) {
  const excluded = new Set(self ? [self] : []);
  let changed = true;
  while (changed) {
    changed = false;
    for (const c of all)
      if (
        c.parent_public_id &&
        excluded.has(c.parent_public_id) &&
        !excluded.has(c.public_id)
      ) {
        excluded.add(c.public_id);
        changed = true;
      }
  }
  return all.filter(
    (c) =>
      c.status === "active" &&
      c.nature === nature &&
      !excluded.has(c.public_id),
  );
}
