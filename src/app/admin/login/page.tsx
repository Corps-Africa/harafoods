import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="grid flex-1 place-items-center bg-sand px-4 py-16">
      <div className="card w-full max-w-md p-8 sm:p-10">
        <Image src="/brand/logo-240.webp" alt="HaRa Foods" width={120} height={120} className="mx-auto mb-4 h-auto w-24" priority />
        <h1 className="mb-1 text-center text-3xl">Admin sign in</h1>
        <p className="mb-7 text-center text-ink-soft">Manage products, photos and orders.</p>
        <Suspense>
          <LoginFields searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function LoginFields({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : ""} />;
}
