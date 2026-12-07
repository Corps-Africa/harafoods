import Link from "next/link";
import type { ReactNode } from "react";

export function PageBanner({
  title,
  intro,
  crumbs,
  children,
}: {
  title: ReactNode;
  intro?: ReactNode;
  crumbs?: { href: string; label: string }[];
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden bg-[radial-gradient(circle_at_92%_-20%,rgb(246_180_44/0.45),transparent_42%),linear-gradient(180deg,var(--color-sand),var(--color-cream))] pt-10 pb-9 sm:pt-16 sm:pb-14">
      <div className="container-x">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-3.5 text-sm text-ink-soft">
            <Link href="/" className="hover:text-leaf hover:underline">
              Home
            </Link>
            {crumbs.map((c) => (
              <span key={c.href}>
                <span aria-hidden> / </span>
                <Link href={c.href} className="hover:text-leaf hover:underline">
                  {c.label}
                </Link>
              </span>
            ))}
          </nav>
        )}
        <h1 className="mb-2 max-w-[20ch] text-4xl font-extrabold sm:text-5xl lg:text-6xl">{title}</h1>
        {intro && <p className="lead max-w-[62ch]">{intro}</p>}
        {children}
      </div>
    </header>
  );
}

export function SectionHead({ eyebrow, title, lead, center }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; center?: boolean }) {
  return (
    <div className={`mb-8 max-w-2xl sm:mb-12 ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="mb-3 text-3xl sm:text-4xl">{title}</h2>
      {lead && <p className="lead">{lead}</p>}
    </div>
  );
}
