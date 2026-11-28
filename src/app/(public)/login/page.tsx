import { LoginScreen } from "@features/authentication";
import { Card, CardContent, CardHeader } from "bacurim-ui";
import Image from "next/image";

export const metadata = { title: "Entrar | Bacurim" };

export default function LoginPage() {
  return (
    <Card className="border-0 shadow-xl rounded-sm">
      <h1 className="sr-only">Entrar no Bacurim</h1>
      <CardHeader className="items-center pb-6">
        {/* Logo */}
        <div className="font-heading text-2x1 font-bold text-primary">
          <Image
            src="/images/logo-bacurim.png"
            alt="Bacurim"
            width={180}
            height={48}
            priority
          />
        </div>
      </CardHeader>

      <CardContent>
        <LoginScreen />

        {/* Security footer */}
        <div className="mt-7 border-t border-border pt-5">
          <div className="flex items-center gap-3">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="size-5 shrink-0 text-primary"
            >
              <path d="M12 3 19 6v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>

            <div className="space-y-0 5">
              <p className="text-sm font-medium text-foreground">
                Ambiente Seguro
              </p>

              <p className="text-xs text-text-primary">
                Acesso restrito a usuários autorizados.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
