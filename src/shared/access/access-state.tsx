import { buttonClassName } from "@shared/ui/button";
import { ErrorState } from "@shared/ui/error-state";
import { ArrowLeft, LogIn } from "lucide-react";
import Link from "next/link";

const messages = {
  401: {
    title: "Entre novamente",
    description: "Sua sessão não está disponível. Entre para continuar.",
    href: "/login",
    action: "Ir para o login",
    icon: LogIn,
  },
  403: {
    title: "Acesso não permitido",
    description: "Seu vínculo atual não permite acessar esta operação.",
    href: "/app",
    action: "Voltar às empresas",
    icon: ArrowLeft,
  },
  404: {
    title: "Ambiente indisponível",
    description: "Não foi possível acessar o recurso solicitado.",
    href: "/app",
    action: "Voltar às empresas",
    icon: ArrowLeft,
  },
};

export function AccessState({ status }: { status: 401 | 403 | 404 }) {
  const message = messages[status];

  const Icon = message.icon;

  return (
    <ErrorState
      title={message.title}
      description={message.description}
      headingLevel={1}
      className="mx-auto max-w-3xl py-16"
    >
      <Link
        href={message.href}
        className={buttonClassName({
          className: "hover:bg-primary-hover active:bg-primary-active",
        })}
      >
        <Icon size={16} aria-hidden="true" />

        {message.action}
      </Link>
    </ErrorState>
  );
}
