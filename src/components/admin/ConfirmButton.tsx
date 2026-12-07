"use client";

import { useTransition } from "react";

/** A small button that runs a server action after a confirm() prompt. */
export function ActionButton({
  action,
  children,
  confirm: question,
  className = "text-sm font-semibold text-harvest-600 hover:underline",
}: {
  action: () => Promise<unknown>;
  children: React.ReactNode;
  confirm?: string;
  className?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className={className}
      disabled={pending}
      onClick={() => {
        if (question && !window.confirm(question)) return;
        start(async () => {
          await action();
        });
      }}
    >
      {pending ? "…" : children}
    </button>
  );
}
