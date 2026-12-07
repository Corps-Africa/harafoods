"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/login/actions";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/posts", label: "News & stories" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/delivery", label: "Delivery fees" },
  { href: "/admin/settings", label: "Site settings" },
  { href: "/admin/account", label: "Admin users" },
];

export function AdminNav() {
  return <AdminNavLinks path={usePathname()} />;
}

/** Rendered without an active item while the current path streams in. */
export function AdminNavLinks({ path }: { path: string | null }) {
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0">
      {NAV.map((n) => {
        const active = path !== null && (n.href === "/admin" ? path === "/admin" : path.startsWith(n.href));
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-lg px-3 py-2 text-[0.95rem] whitespace-nowrap transition ${active ? "bg-white/15 font-bold text-white" : "hover:bg-white/10 hover:text-white"}`}
          >
            {n.label}
          </Link>
        );
      })}
      <form action={logout} className="lg:hidden">
        <button className="shrink-0 rounded-lg px-3 py-2 text-[0.95rem] whitespace-nowrap hover:bg-white/10">Sign out</button>
      </form>
    </nav>
  );
}
