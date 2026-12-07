"use client";

import { useEffect, useRef } from "react";

/** Marks an enquiry as read once it has been opened. */
export function MarkRead({ action }: { action: () => Promise<void> }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    void action();
  }, [action]);
  return null;
}
