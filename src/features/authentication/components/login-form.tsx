"use client";

import { Alert } from "@shared/ui/alert";
import { Button } from "@shared/ui/button";
import { Input } from "@shared/ui/input";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import type { FormEvent } from "react";
import { useId, useRef, useState } from "react";

import { loginErrorMessage } from "../model/login-error";
import type { LoginInput } from "../model/login-validation";
import { validateLogin } from "../model/login-validation";

export function LoginForm({
  authenticate,
  onSuccess,
}: {
  authenticate?: (input: LoginInput) => Promise<void>;
  onSuccess?: () => void;
}) {
  const id = useId();

  const busy = useRef(false);

  const [values, setValues] = useState<LoginInput>({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof LoginInput, string>>
  >({});

  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();

    if (busy.current || !authenticate) {
      return;
    }

    const nextErrors = validateLogin(values);

    setErrors(nextErrors);
    setFailure("");

    if (Object.keys(nextErrors).length) {
      (nextErrors.email ? emailRef : passwordRef).current?.focus();

      return;
    }

    busy.current = true;
    setPending(true);

    try {
      await authenticate({
        email: values.email.trim(),
        password: values.password,
      });

      onSuccess?.();
    } catch (error) {
      setFailure(loginErrorMessage(error));
    } finally {
      setValues((current) => ({
        ...current,
        password: "",
      }));

      busy.current = false;
      setPending(false);
    }
  }

  return (
    <form
      aria-label="Entrar"
      onSubmit={submit}
      noValidate
      className="space-y-5"
      aria-busy={pending}
    >
      {failure && <Alert variant="error">{failure}</Alert>}

      {/* E-mail */}

      <div className="space-y-1.5">
        <label
          htmlFor={id + "-email"}
          className="body-sm font-medium text-text-primary"
        >
          E-mail
        </label>

        <div className="relative">
          <Mail
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-text-secondary"
          />

          <Input
            ref={emailRef}
            id={id + "-email"}
            type="email"
            autoComplete="username"
            inputMode="email"
            maxLength={254}
            required
            value={values.email}
            disabled={pending}
            invalid={Boolean(errors.email)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? id + "-email-error" : undefined}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                email: event.target.value,
              }))
            }
            className="pl-10"
          />
        </div>

        {errors.email && (
          <p id={id + "-email-error"} className="body-sm text-error">
            {errors.email}
          </p>
        )}
      </div>

      {/* Senha */}

      <div className="space-y-1.5">
        <label
          htmlFor={id + "-password"}
          className="body-sm font-medium text-text-primary"
        >
          Senha
        </label>

        <div className="relative">
          <LockKeyhole
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-text-secondary"
          />

          <Input
            ref={passwordRef}
            id={id + "-password"}
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            maxLength={128}
            required
            value={values.password}
            disabled={pending}
            invalid={Boolean(errors.password)}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? id + "-password-error" : undefined
            }
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                password: event.target.value,
              }))
            }
            className="pl-10 pr-11"
          />

          <Button
            type="button"
            variant="ghost"
            color="neutral"
            size="sm"
            iconOnly
            title={showPassword ? "Ocultar senha" : "Mostrar senha"}
            aria-label="Mostrar senha"
            aria-pressed={showPassword}
            disabled={pending}
            onClick={() => setShowPassword((current) => !current)}
            className="absolute right-1 top-1/2 z-10 -translate-y-1/2"
          >
            {showPassword ? (
              <EyeOff size={16} aria-hidden="true" />
            ) : (
              <Eye size={16} aria-hidden="true" />
            )}
          </Button>
        </div>

        {errors.password && (
          <p id={id + "-password-error"} className="body-sm text-error">
            {errors.password}
          </p>
        )}
      </div>

      {/* Entrar */}

      <Button
        type="submit"
        fullWidth
        loading={pending}
        disabled={pending || !authenticate}
        endIcon={
          pending ? undefined : <ArrowRight size={16} aria-hidden="true" />
        }
      >
        {pending ? "Entrando..." : "Entrar"}
      </Button>

      <p role="status" className="sr-only">
        {pending ? "Autenticando, aguarde." : ""}
      </p>
    </form>
  );
}
