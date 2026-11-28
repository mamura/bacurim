"use client";
import { ApiError } from "@shared/http";
import { useEffect, useRef, useState } from "react";
export function useMutation(onSuccess: () => void) {
  const busy = useRef(false);
  const alive = useRef(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  async function run(operation: () => Promise<unknown>) {
    if (busy.current || blocked) return;
    busy.current = true;
    setPending(true);
    setError(null);
    try {
      await operation();
      if (alive.current) onSuccess();
    } catch (cause) {
      if (alive.current) {
        setError(cause);
        if (
          cause instanceof ApiError &&
          (cause.status === 409 ||
            cause.kind === "network" ||
            cause.kind === "timeout")
        )
          setBlocked(true);
      }
    } finally {
      busy.current = false;
      if (alive.current) setPending(false);
    }
  }
  return {
    run,
    pending,
    error,
    blocked,
    fieldError: (name: string) =>
      error instanceof ApiError && error.fieldErrors[name]
        ? "Revise este campo. O valor informado não foi aceito."
        : undefined,
  };
}
