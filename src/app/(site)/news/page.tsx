import type { Metadata } from "next";
import { PageBanner } from "@/components/site/PageBanner";
import { PostCard } from "@/components/site/PostCard";
import { getPosts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "News & stories",
  description: "Updates from the HaRa Foods team, our farmers and our community in the Savannah Region.",
};

export default async function NewsPage() {
  const posts = await getPosts();
  return (
    <>
      <PageBanner title="News & stories" intro="Updates from our team, our farmers and our community in the Savannah Region." crumbs={[{ href: "/news", label: "News" }]} />
      <section className="section">
        <div className="container-x">
          {posts.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          ) : (
            <p className="text-ink-soft">No stories yet — check back soon.</p>
          )}
        </div>
      </section>
    </>
  );
}
