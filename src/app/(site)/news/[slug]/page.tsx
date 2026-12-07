import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPost, getPostSlugs } from "@/lib/catalog";
import { RichText } from "@/lib/text";
import { PageBanner } from "@/components/site/PageBanner";

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "placeholder" }];
}

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", images: post.coverUrl ? [{ url: post.coverUrl }] : undefined },
  };
}

export default function PostPage({ params }: PageProps<"/news/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" />}>
      <PostContent params={params} />
    </Suspense>
  );
}

async function PostContent({ params }: { params: PageProps<"/news/[slug]">["params"] }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  return (
    <article>
      <PageBanner title={post.title} intro={post.excerpt} crumbs={[{ href: "/news", label: "News" }]}>
        <p className="mt-4 text-sm text-ink-soft">
          {post.category && <span className="font-bold text-harvest-600 uppercase">{post.category} · </span>}
          {post.publishedAt && (
            <time dateTime={post.publishedAt.toISOString()}>{post.publishedAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</time>
          )}
        </p>
      </PageBanner>
      <div className="container-x max-w-3xl py-10 sm:py-14">
        {post.coverUrl && (
          <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-[18px] bg-sand">
            <Image src={post.coverUrl} alt="" fill sizes="(min-width: 768px) 720px, 100vw" className="object-cover" priority />
          </div>
        )}
        <RichText text={post.body} className="prose-hara" />
        <p className="mt-12">
          <Link href="/news" className="btn-ghost btn-sm">
            ← All news & stories
          </Link>
        </p>
      </div>
    </article>
  );
}
