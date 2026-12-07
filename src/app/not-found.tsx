import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center bg-cream px-4 py-24 text-center">
      <div>
        <p className="eyebrow">Error 404</p>
        <h1 className="mb-3 text-4xl sm:text-5xl">We couldn’t find that page</h1>
        <p className="lead mb-8">It may have moved, or the link may be mistyped.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            Go to the home page
          </Link>
          <Link href="/shop" className="btn-ghost">
            Browse the shop
          </Link>
        </div>
      </div>
    </main>
  );
}
