"use client";
import { financialError } from "@shared/financial/errors";
import { ApiError } from "@shared/http";
import { Button } from "@shared/ui/button";
import { FormField } from "@shared/ui/form-field";
import { Input } from "@shared/ui/input";
import { PageContent } from "@shared/ui/page-content";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { FinancialWorkspace, useWorkspace } from "./workspace";
export function ImportUploadPage() {
  return (
    <FinancialWorkspace>
      <Content />
    </FinancialWorkspace>
  );
}
function Content() {
  const { api, base, canWrite, notify } = useWorkspace();
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null),
    [busy, setBusy] = useState(false),
    [uncertain, setUncertain] = useState(false),
    [error, setError] = useState("");
  const intent = useRef<{ key: string; file: File } | null>(null),
    guard = useRef(false),
    alive = useRef(true),
    notice = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  async function upload() {
    if (guard.current || !file || !canWrite) return;
    if (
      !/\.(csv|xlsx)$/i.test(file.name) ||
      file.size > 512 * 1024 ||
      file.size === 0
    ) {
      setError("Selecione CSV ou XLSX não vazio, de até 512 KiB.");
      requestAnimationFrame(() => notice.current?.focus());
      return;
    }
    intent.current ??= { key: crypto.randomUUID(), file };
    guard.current = true;
    setBusy(true);
    setError("");
    try {
      const batch = await api.planning.upload(
        intent.current.file,
        intent.current.key,
      );
      if (!alive.current) return;
      notify(
        "Arquivo recebido. Revise o lote antes de confirmar qualquer lançamento.",
      );
      router.push(base + "/imports/" + batch.public_id);
    } catch (e) {
      if (!alive.current) return;
      const unknown =
        !(e instanceof ApiError) ||
        ["network", "timeout", "invalid-response", "cancelled"].includes(
          e.kind,
        ) ||
        (e.status ?? 0) >= 500;
      setUncertain(unknown);
      if (!unknown) intent.current = null;
      setError(
        unknown
          ? "Resposta não confirmada. Reenvie o mesmo arquivo com a chave preservada para recuperar o lote."
          : financialError(e),
      );
      requestAnimationFrame(() => notice.current?.focus());
    } finally {
      guard.current = false;
      if (alive.current) setBusy(false);
    }
  }
  return (
    <PageContent
      title="Importar dados financeiros"
      breadcrumbs={[
        { label: "Financeiro", href: base },
        { label: "Importação" },
      ]}
      description="CSV UTF-8 ou primeira folha XLSX, até 512 KiB, 1000 registros e 64 colunas. Fórmulas e macros não são aceitas. Nada será lançado antes da revisão e confirmação."
    >
      {!canWrite ? (
        <p>
          Seu papel permite consultar lotes por seus links, mas não enviar
          arquivos.
        </p>
      ) : (
        <form
          className="max-w-xl space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void upload();
          }}
        >
          <FormField label="Arquivo CSV ou XLSX" required>
            {(p) => (
              <Input
                {...p}
                type="file"
                accept=".csv,.xlsx"
                disabled={busy || uncertain}
                onChange={(e) => {
                  setFile(e.target.files?.[0] ?? null);
                  setError("");
                  intent.current = null;
                }}
              />
            )}
          </FormField>
          {file && (
            <p>
              {file.name} · {file.size} bytes
            </p>
          )}
          {busy && (
            <div role="status">
              <progress aria-label="Enviando e interpretando arquivo" />{" "}
              Enviando e interpretando arquivo…
            </div>
          )}
          {error && (
            <p ref={notice} tabIndex={-1} role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy || !file}>
            {uncertain ? "Reenviar o mesmo arquivo" : "Enviar para revisão"}
          </Button>
        </form>
      )}
    </PageContent>
  );
}
