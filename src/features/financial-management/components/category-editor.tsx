"use client";
import type { FinancialCategory } from "@shared/financial/contracts";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { useCallback } from "react";

import { CategoryForm } from "./category-form";
import { Failure, Loading } from "./presentation";
import { useWorkspace } from "./workspace";
export function CategoryEditor({
  id,
  categories,
  onDone,
  onCancel,
}: {
  id: string;
  categories: FinancialCategory[];
  onDone: () => void;
  onCancel: () => void;
}) {
  const { api } = useWorkspace();
  const load = useCallback(() => api.categories.get(id), [api, id]);
  const state = useFinancialQuery(load);
  return state.status === "loading" ? (
    <Loading />
  ) : state.status === "error" ? (
    <Failure error={state.error} retry={state.reload} />
  ) : (
    <CategoryForm
      key={state.data.public_id + ":" + state.data.version}
      category={state.data}
      categories={categories}
      onDone={onDone}
      onCancel={onCancel}
    />
  );
}
