"use client";

import { useActionState } from "react";
import { submitEnquiry, type EnquiryState } from "./actions";
import { ENQUIRY_FORMS, type EnquiryType } from "./definitions";

export function EnquiryForm({ type }: { type: EnquiryType }) {
  const def = ENQUIRY_FORMS[type];
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry.bind(null, type), { status: "idle" });

  if (state.status === "sent") {
    return (
      <div className="card p-8" role="status">
        <h2 className="mb-2 text-2xl">Thank you!</h2>
        <p className="text-ink-soft">We&rsquo;ve received your message and will get back to you within 1–2 working days.</p>
      </div>
    );
  }

  const errors = state.fieldErrors ?? {};
  return (
    <form action={action} className="card p-6 sm:p-9" noValidate>
      {state.status === "error" && (
        <p className="mb-5 rounded-xl border border-[#F5C3A8] bg-[#FDECE4] px-4 py-3 text-[#8A2E05]" role="alert">
          {state.message}
        </p>
      )}
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>
          Leave this empty <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-x-5 sm:grid-cols-2">
        {def.fields.map((f) => {
          const id = `${type}-${f.name}`;
          return (
            <label key={f.name} htmlFor={id} className={`field ${f.wide ? "sm:col-span-2" : ""}`}>
              <span>
                {f.label} {f.required && <span className="text-harvest">*</span>}
              </span>
              {f.type === "textarea" ? (
                <textarea id={id} name={f.name} className="input" required={f.required} aria-invalid={Boolean(errors[f.name])} />
              ) : f.type === "select" ? (
                <select id={id} name={f.name} className="input" required={f.required} aria-invalid={Boolean(errors[f.name])} defaultValue="">
                  <option value="">Choose…</option>
                  {f.options!.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input id={id} name={f.name} type={f.type ?? "text"} className="input" required={f.required} autoComplete={f.autoComplete} aria-invalid={Boolean(errors[f.name])} />
              )}
              {errors[f.name] && <span className="hint text-harvest-600">{errors[f.name]}</span>}
            </label>
          );
        })}
      </div>
      <button type="submit" className="btn-primary mt-2" disabled={pending}>
        {pending ? "Sending…" : def.submit}
      </button>
    </form>
  );
}
