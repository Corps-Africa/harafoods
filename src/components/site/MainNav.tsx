"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { MAIN_NAV } from "./nav";

/** The current path streams in, so the static shell renders the menu without an active item. */
export function MainNav() {
  return (
    <Suspense fallback={<MainNavInner pathname="" />}>
      <MainNavWithPath />
    </Suspense>
  );
}

function MainNavWithPath() {
  return <MainNavInner pathname={usePathname()} />;
}

function MainNavInner({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(76);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu after navigating
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (open) {
      const header = document.querySelector("header");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- position the panel under the header
      if (header) setTop(Math.round(header.getBoundingClientRect().bottom));
    }
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/") || (href === "/shop" && pathname.startsWith("/products/"));

  return (
    <>
      <nav aria-label="Main" className="ml-auto hidden lg:block">
        <ul className="flex gap-1">
          {MAIN_NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="block rounded-full px-3.5 py-2.5 font-medium text-ink hover:bg-sand hover:text-forest aria-[current=page]:bg-leaf/10 aria-[current=page]:font-bold aria-[current=page]:text-leaf"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <button
        type="button"
        className="order-3 inline-flex size-11 items-center justify-center rounded-full bg-forest text-white lg:hidden"
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="sr-only">Menu</span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>

      {open && (
        <nav id="mobile-nav" aria-label="Main" style={{ top }} className="fixed inset-x-0 bottom-0 z-40 overflow-y-auto bg-cream px-4 pt-4 pb-10 lg:hidden">
          <ul className="flex flex-col gap-0.5">
            {MAIN_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="block rounded-xl px-4 py-3.5 font-display text-xl font-semibold text-forest hover:bg-sand aria-[current=page]:text-leaf"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
