import LoginBackground from "@/features/authentication/components/login-background";
import type { ReactNode } from "react";

export default function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-primary px-4 py-8">
      <LoginBackground />

      <div className="relative z-10 w-full max-w-md">
        {children}
      </div>
    </main>
  );
}
