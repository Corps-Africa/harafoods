import type { ReactNode } from "react";
import { PageBanner } from "./PageBanner";

export function LegalPage({ title, href, children }: { title: string; href: string; children: ReactNode }) {
  return (
    <>
      <PageBanner title={title} crumbs={[{ href, label: title }]} />
      <section className="section">
        <div className="container-x max-w-3xl">
          <p className="mb-8 rounded-xl border border-sun bg-sun-200/50 px-4 py-3 text-sm">
            <strong>Template</strong> — please review with HaRa Foods (and a legal adviser if needed) before launch.
          </p>
          <div className="prose-hara">{children}</div>
        </div>
      </section>
    </>
  );
}
