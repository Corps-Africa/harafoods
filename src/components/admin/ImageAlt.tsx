"use client";

import { useState, useTransition } from "react";

export function ImageAlt({ initial, save }: { initial: string; save: (alt: string) => Promise<void> }) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [pending, start] = useTransition();
  return (
    <label className="block">
      <span className="sr-only">Photo description</span>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => value !== saved && start(async () => (await save(value), setSaved(value)))}
        placeholder="Describe the photo"
        className="input min-h-9 px-2 py-1 text-sm"
      />
      <span className="text-xs text-ink-soft">{pending ? "Saving…" : value !== saved ? "Click outside to save" : "Description (for screen readers & Google)"}</span>
    </label>
  );
}
