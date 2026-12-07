import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav, AdminNavLinks } from "@/components/admin/AdminNav";
import { logout } from "../login/actions";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · HaRa admin" }, robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#F7F4EE] lg:flex-row">
      <aside className="border-b border-line bg-forest text-[#D3E3CF] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:border-0">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-6 lg:py-6">
          <Link href="/admin" className="flex items-center gap-3 text-white">
            <Image src="/brand/logo-240.webp" alt="" width={40} height={40} className="rounded-full bg-white" />
            <span className="font-display text-lg font-bold">HaRa admin</span>
          </Link>
          <Link href="/" className="text-sm underline lg:hidden" target="_blank">
            View site ↗
          </Link>
        </div>
        <Suspense fallback={<AdminNavLinks path={null} />}>
          <AdminNav />
        </Suspense>
        <div className="hidden px-6 pb-6 lg:mt-auto lg:block">
          <Link href="/" target="_blank" className="mb-2 block text-sm hover:text-white">
            View website ↗
          </Link>
          <form action={logout}>
            <button className="text-sm hover:text-white">Sign out</button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-10">{children}</main>
    </div>
  );
}
