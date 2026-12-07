import { LoginScreen } from "@features/authentication";
import { Card, CardContent, CardHeader } from "@shared/ui/card";
import { ShieldCheck } from "lucide-react";
import Image from "next/image";

export const metadata = {
  title: "Entrar | Bacurim",
};

export default function LoginPage() {
  return (
    <Card className="rounded-sm border-0 shadow-xl">
      <h1 className="sr-only">Entrar no Bacurim</h1>

      <CardHeader className="justify-center border-b-0 px-6 pb-6 pt-8">
        <Image
          src="/images/logo-bacurim.png"
          alt="Bacurim"
          width={180}
          height={48}
          priority
        />
      </CardHeader>

      <CardContent className="px-6 pb-6">
        <LoginScreen />

        <div className="mt-7 border-t border-border pt-5">
          <div className="flex items-center gap-3">
            <ShieldCheck
              size={20}
              strokeWidth={1.5}
              aria-hidden="true"
              className="shrink-0 text-primary"
            />

            <div className="space-y-0.5">
              <p className="body-sm font-medium text-text-primary">
                Ambiente seguro
              </p>

              <p className="text-caption text-text-secondary">
                Acesso restrito a usuários autorizados.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
