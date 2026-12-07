import Link from "next/link";
import type { ReactNode } from "react";

export function CtaBand({ title, body, actions }: { title: ReactNode; body: ReactNode; actions: { href: string; label: string; ghost?: boolean }[] }) {
  return (
    <section className="py-10 sm:py-14">
      <div className="container-x">
        <div className="rounded-[28px] bg-[radial-gradient(600px_300px_at_100%_0%,rgb(255_255_255/0.35),transparent_60%)] bg-sun px-6 py-10 text-center sm:px-12 sm:py-14">
          <h2 className="mx-auto mb-3 max-w-[24ch] text-3xl sm:text-4xl">{title}</h2>
          <p className="mx-auto mb-6 max-w-[60ch] text-lg text-forest/85">{body}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {actions.map((a) => (
              <Link key={a.href} href={a.href} className={a.ghost ? "btn-ghost" : "btn bg-forest text-white hover:bg-[#0B2A11]"}>
                {a.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ToConfirm({ children }: { children: ReactNode }) {
  return <em className="rounded bg-sun-200/70 px-1 text-ink-soft not-italic">[{children}]</em>;
}
