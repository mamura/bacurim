"use client";
import type { EconomicEvent } from "@shared/financial/contracts";
import { cents } from "@shared/financial/lifecycle";
import { decimal, distribute } from "@shared/financial/planning";
import {
  formatMoney,
  parseMoney,
  validCivilDate,
} from "@shared/financial/values";
import { Button } from "@shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";
import { FormField } from "@shared/ui/form-field";
import { Input } from "@shared/ui/input";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { LifecycleAction } from "./lifecycle-action";
import { useWorkspace } from "./workspace";
export function InstallmentConfigurator({ event }: { event: EconomicEvent }) {
  const { base, canWrite } = useWorkspace();
  const router = useRouter();
  const [count, setCount] = useState("2"),
    [first, setFirst] = useState(event.commitments[0]?.due_date ?? "");
  const [parts, setParts] = useState<{ amount: string; due_date: string }[]>(
      [],
    ),
    [error, setError] = useState("");
  if (!canWrite || !event.editable || event.commitments.length !== 1)
    return null;
  const total = parts.reduce(
    (sum, p) =>
      sum + (parseMoney(p.amount) ? cents(parseMoney(p.amount)!) : BigInt(0)),
    BigInt(0),
  );
  const valid =
    parts.length >= 2 &&
    total === cents(event.amount) &&
    parts.every(
      (p) => parseMoney(p.amount) === p.amount && validCivilDate(p.due_date),
    );
  return (
    <Card>
      <CardHeader>
        <CardTitle>Parcelar este evento</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p>
          O mesmo evento econômico será preservado. Distribua{" "}
          {formatMoney(event.amount)} e revise cada parcela antes de confirmar.
          O resto de centavos fica na última parcela.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Quantidade de parcelas">
            {(p) => (
              <Input
                {...p}
                type="number"
                min={2}
                max={120}
                value={count}
                onChange={(e) => setCount(e.target.value)}
              />
            )}
          </FormField>
          <FormField label="Primeiro vencimento">
            {(p) => (
              <Input
                {...p}
                type="date"
                value={first}
                onChange={(e) => setFirst(e.target.value)}
              />
            )}
          </FormField>
        </div>
        <Button
          type="button"
          onClick={() => {
            try {
              setParts(distribute(event.amount, Number(count), first));
              setError("");
            } catch (e) {
              setError(e instanceof Error ? e.message : "Revise os valores.");
            }
          }}
        >
          Distribuir mensalmente
        </Button>
        {error && <p role="alert">{error}</p>}
        {parts.map((part, i) => (
          <div
            key={i}
            className="grid gap-3 border-b border-border py-2 sm:grid-cols-2"
          >
            <FormField label={"Valor da parcela " + (i + 1)}>
              {(p) => (
                <Input
                  {...p}
                  inputMode="decimal"
                  value={part.amount}
                  onChange={(e) =>
                    setParts(
                      parts.map((v, j) =>
                        i === j ? { ...v, amount: e.target.value } : v,
                      ),
                    )
                  }
                />
              )}
            </FormField>
            <FormField label={"Vencimento da parcela " + (i + 1)}>
              {(p) => (
                <Input
                  {...p}
                  type="date"
                  value={part.due_date}
                  onChange={(e) =>
                    setParts(
                      parts.map((v, j) =>
                        i === j ? { ...v, due_date: e.target.value } : v,
                      ),
                    )
                  }
                />
              )}
            </FormField>
          </div>
        ))}
        {parts.length > 0 && (
          <p role="status">
            Total das parcelas: {formatMoney(decimal(total))}.{" "}
            {valid
              ? "Total confere com o evento."
              : "Revise valores positivos, datas e soma exata antes de salvar."}
          </p>
        )}
        {valid && (
          <LifecycleAction
            label="Salvar parcelamento"
            description={
              parts.length +
              " parcelas, total " +
              formatMoney(event.amount) +
              ". O compromisso inicial manterá sua identidade e os demais serão criados atomicamente."
            }
            path={
              "economic-events/" + event.public_id + "/installment-schedule"
            }
            fixed={{ version: event.version, parts }}
            onResult={(r) => {
              if (typeof r.public_id === "string")
                router.push(base + "/installments/" + r.public_id);
            }}
            onDone={() => {}}
          />
        )}
      </CardContent>
    </Card>
  );
}
