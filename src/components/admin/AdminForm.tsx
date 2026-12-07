"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useRef, type ReactNode } from "react";
import { resizeImage } from "./resize";
import type { FormState } from "./types";

/**
 * Wraps a server action form: shrinks any photos picked in <input type="file" data-resize>,
 * shows success/error messages and field errors, and disables the submit button while saving.
 */
export function AdminForm({
  action,
  children,
  submitLabel = "Save changes",
  className = "",
  resetOnSuccess = false,
  footer,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  children: ReactNode;
  submitLabel?: string;
  className?: string;
  resetOnSuccess?: boolean;
  footer?: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    for (const input of form.querySelectorAll<HTMLInputElement>("input[type=file][data-resize]")) {
      const files = Array.from(input.files ?? []);
      fd.delete(input.name);
      for (const f of files) fd.append(input.name, await resizeImage(f));
    }
    startTransition(() => formAction(fd));
  }

  return (
    <form ref={ref} onSubmit={onSubmit} className={className} noValidate>
      <FieldErrors.Provider value={state.errors ?? {}}>{children}</FieldErrors.Provider>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-dark" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </button>
        {footer}
        {state.message && (
          <p role="status" className={`text-sm font-semibold ${state.ok ? "text-leaf" : "text-harvest-600"}`}>
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

export const FieldErrors = createContext<Record<string, string>>({});
export function useFieldError(name: string) {
  return useContext(FieldErrors)[name];
}
