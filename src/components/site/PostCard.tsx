import Image from "next/image";
import Link from "next/link";

type PostLike = { slug: string; title: string; category: string; excerpt: string; coverUrl: string | null; publishedAt: Date | null };

export function PostCard({ post }: { post: PostLike }) {
  return (
    <article className="card group relative flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
      <div className="relative aspect-[16/10] bg-sand">
        {post.coverUrl ? (
          <Image src={post.coverUrl} alt="" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover" />
        ) : (
          <div className="size-full bg-[radial-gradient(circle_at_70%_35%,var(--color-sun)_0_14%,transparent_15%),linear-gradient(180deg,#FFF0CF_0_62%,var(--color-leaf)_62%_100%)]" aria-hidden />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        {post.category && <p className="eyebrow mb-1.5">{post.category}</p>}
        <h3 className="mb-2 text-xl">
          <Link href={`/news/${post.slug}`} className="after:absolute after:inset-0 hover:text-harvest-600">
            {post.title}
          </Link>
        </h3>
        <p className="mb-3 text-[0.97rem] text-ink-soft">{post.excerpt}</p>
        {post.publishedAt && (
          <time className="mt-auto text-sm text-ink-soft" dateTime={post.publishedAt.toISOString()}>
            {post.publishedAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          </time>
        )}
      </div>
    </article>
  );
}
