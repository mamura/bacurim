import { appConfig } from "@shared/config/app";
import { buttonClassName } from "@shared/ui/button";
import { Card, CardContent } from "@shared/ui/card";
import { ArrowRight, Wallet } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-6 p-8 text-center sm:p-10">
          <div
            aria-hidden="true"
            className="flex size-16 items-center justify-center rounded-lg bg-primary-soft text-primary"
          >
            <Wallet size={32} />
          </div>

          <div className="space-y-3">
            <h1 className="heading-xl text-primary">{appConfig.name}</h1>

            <h2 className="heading-md text-text-primary">
              Gestão financeira da sua empresa
            </h2>

            <p className="body-md text-text-secondary">
              Organize suas informações financeiras e compreenda melhor os
              números do seu negócio.
            </p>
          </div>

          <Link
            href="/login"
            className={buttonClassName({
              fullWidth: true,
              size: "lg",
              className: "hover:bg-primary-hover active:bg-primary-active",
            })}
          >
            Entrar no Bacurim
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
