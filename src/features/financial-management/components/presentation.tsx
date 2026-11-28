"use client";
import { ApiError } from "@shared/http";
import {
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "bacurim-ui";
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { useId } from "react";
export const linkStyle =
  "font-medium text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary";
export function financialError(error: unknown): string {
  if (error instanceof ApiError) {
    const conflicts: Record<string, string> = {
      "financial.concurrent_update":
        "Este registro foi alterado em outra sessão. Descarte as alterações e recarregue antes de editar novamente.",
      "financial.history_locked":
        "O histórico deste evento está protegido. Consulte os dados atuais antes de continuar.",
      "financial.category_inactive":
        "A categoria está inativa. Recarregue e selecione uma categoria ativa.",
      "financial.category_nature":
        "A natureza da categoria é incompatível com este registro.",
      "financial.category_cycle":
        "A categoria superior escolhida criaria uma referência circular.",
      "financial.category_in_use":
        "Esta categoria possui vínculos históricos e não permite esta mudança de natureza.",
      "financial.commitment_structure":
        "Este evento possui múltiplos compromissos. Os valores e vencimentos não podem ser redistribuídos nesta operação.",
    };
    if (error.code && conflicts[error.code]) return conflicts[error.code];
    if (error.status === 409)
      return "Os dados mudaram ou a alteração não é permitida. Recarregue o registro antes de editar novamente.";
    if (error.status === 419)
      return "A sessão de segurança precisa ser renovada. Recarregue a página e entre novamente se necessário.";
    if (error.kind === "network" || error.kind === "timeout")
      return "Não foi possível confirmar a operação. Consulte a listagem antes de tentar enviar novamente.";
    return error.message;
  }
  return "Não foi possível concluir a solicitação.";
}
export function Failure({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => void;
}) {
  return (
    <div className="space-y-3">
      <p
        role="alert"
        className="rounded border border-danger p-4 text-text-primary"
      >
        {financialError(error)}
      </p>
      {retry && (
        <Button variant="outline" onClick={retry}>
          Recarregar dados
        </Button>
      )}
    </div>
  );
}
export function Loading() {
  return (
    <p role="status" className="p-4">
      Carregando dados financeiros...
    </p>
  );
}
export function Empty() {
  return (
    <p role="status" className="rounded border border-border p-6">
      Nenhum registro encontrado para esta consulta.
    </p>
  );
}
export function Field({
  label,
  error,
  type = "text",
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> & {
  label: string;
  type?: "text" | "date" | "number" | "search";
  error?: string;
}) {
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="body-sm font-medium">
        {label}
      </label>
      {type === "date" ? (
        <input
          {...props}
          type="date"
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id + "-error" : undefined}
          className="min-h-11 w-full rounded border border-slate-400 bg-white px-3 text-slate-900 focus-visible:outline-2 focus-visible:outline-primary"
        />
      ) : (
        <Input
          {...props}
          type={type}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id + "-error" : undefined}
        />
      )}
      {error && (
        <p id={id + "-error"} className="body-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
export function SelectField({
  label,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="body-sm font-medium">
        {label}
      </label>
      <select
        {...props}
        id={id}
        className="min-h-11 w-full rounded border border-slate-400 bg-white px-3 text-slate-900 focus-visible:outline-2 focus-visible:outline-primary"
      >
        {children}
      </select>
    </div>
  );
}
export function FinancialTable({
  headers,
  children,
  caption,
}: {
  headers: string[];
  children: ReactNode;
  caption: string;
}) {
  return (
    <div
      className="max-w-full overflow-x-auto rounded border border-border"
      tabIndex={0}
      role="region"
      aria-label={caption}
    >
      <Table>
        <caption className="sr-only">{caption}</caption>
        <TableHeader>
          <TableRow>
            {headers.map((h) => (
              <TableHead key={h} scope="col" className="text-text-primary">
                {h}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
}
export { TableCell, TableRow };
export function Pagination({
  page,
  last,
  total,
  onPage,
}: {
  page: number;
  last: number;
  total: number;
  onPage: (page: number) => void;
}) {
  return (
    <nav aria-label="Paginação" className="flex flex-wrap items-center gap-4">
      <Button
        variant="outline"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        Anterior
      </Button>
      <span>
        Página {page} de {last} · {total} registros
      </span>
      <Button
        variant="outline"
        disabled={page >= last}
        onClick={() => onPage(page + 1)}
      >
        Próxima
      </Button>
    </nav>
  );
}
