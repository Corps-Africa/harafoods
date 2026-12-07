"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action}>
      <input type="hidden" name="next" value={next} />
      {state.error && (
        <p role="alert" className="mb-4 rounded-xl bg-[#FDECE4] px-4 py-3 text-[#8A2E05]">
          {state.error}
        </p>
      )}
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="username" className="input" required autoFocus defaultValue={state.email} />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" className="input" required />
      </label>
      <button className="btn-primary mt-2 w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
