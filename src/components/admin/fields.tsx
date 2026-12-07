"use client";

import type { ReactNode } from "react";
import { useFieldError } from "./AdminForm";

type Base = { label: ReactNode; name: string; hint?: ReactNode; className?: string; required?: boolean };

function Wrap({ label, name, hint, className = "", required, children }: Base & { children: ReactNode }) {
  const error = useFieldError(name);
  return (
    <label className={`field ${className}`}>
      <span>
        {label} {required && <span className="text-harvest">*</span>}
      </span>
      {children}
      {error ? <span className="hint font-semibold text-harvest-600">{error}</span> : hint ? <span className="hint">{hint}</span> : null}
    </label>
  );
}

export function TextField({ type = "text", defaultValue, placeholder, ...b }: Base & { type?: string; defaultValue?: string | number | null; placeholder?: string }) {
  const error = useFieldError(b.name);
  return (
    <Wrap {...b}>
      <input
        name={b.name}
        type={type}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        className="input"
        aria-invalid={Boolean(error)}
        step={type === "number" ? "any" : undefined}
      />
    </Wrap>
  );
}

export function TextArea({ defaultValue, rows = 4, placeholder, ...b }: Base & { defaultValue?: string | null; rows?: number; placeholder?: string }) {
  return (
    <Wrap {...b}>
      <textarea name={b.name} defaultValue={defaultValue ?? ""} rows={rows} placeholder={placeholder} className="input min-h-0" />
    </Wrap>
  );
}

export function Select({ options, defaultValue, ...b }: Base & { options: { value: string; label: string }[]; defaultValue?: string }) {
  return (
    <Wrap {...b}>
      <select name={b.name} defaultValue={defaultValue} className="input">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Wrap>
  );
}

export function Checkbox({ name, label, defaultChecked, hint }: { name: string; label: ReactNode; defaultChecked?: boolean; hint?: ReactNode }) {
  return (
    <label className="mb-4 flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 size-5 accent-leaf" />
      <span>
        <span className="font-semibold">{label}</span>
        {hint && <span className="block text-sm text-ink-soft">{hint}</span>}
      </span>
    </label>
  );
}

export function FileField({ name, label, multiple, hint }: { name: string; label: ReactNode; multiple?: boolean; hint?: ReactNode }) {
  return (
    <Wrap label={label} name={name} hint={hint ?? "JPG, PNG or WebP. Large photos are shrunk automatically."}>
      <input type="file" name={name} accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} data-resize className="input py-2" />
    </Wrap>
  );
}
