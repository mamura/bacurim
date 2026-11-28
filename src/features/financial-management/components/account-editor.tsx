"use client";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { useCallback } from "react";

import { AccountForm } from "./account-form";
import { Failure, Loading } from "./presentation";
import { useWorkspace } from "./workspace";
export function AccountEditor({
  id,
  onDone,
  onCancel,
}: {
  id: string;
  onDone: () => void;
  onCancel: () => void;
}) {
  const { api } = useWorkspace();
  const load = useCallback(() => api.accounts.get(id), [api, id]);
  const state = useFinancialQuery(load);
  return state.status === "loading" ? (
    <Loading />
  ) : state.status === "error" ? (
    <Failure error={state.error} retry={state.reload} />
  ) : (
    <AccountForm
      key={state.data.public_id + ":" + state.data.version}
      account={state.data}
      onDone={onDone}
      onCancel={onCancel}
    />
  );
}
