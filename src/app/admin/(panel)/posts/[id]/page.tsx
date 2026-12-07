import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { PostForm } from "@/components/admin/PostForm";
import { ActionButton } from "@/components/admin/ConfirmButton";
import { deletePost } from "@/app/admin/_actions/content";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "Edit story" };

export default async function EditPostPage({ params, searchParams }: PageProps<"/admin/posts/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  const { created } = await searchParams;
  const post = Number.isInteger(id) ? await db.query.posts.findFirst({ where: eq(schema.posts.id, id) }) : undefined;
  if (!post) notFound();
  return (
    <>
      <AdminHeader
        title={post.title}
        back={{ href: "/admin/posts", label: "News & stories" }}
        actions={
          post.published && (
            <Link href={`/news/${post.slug}`} target="_blank" className="btn-ghost btn-sm">
              View on website ↗
            </Link>
          )
        }
      />
      {created && <p className="mb-6 rounded-xl bg-[#DDEFD9] px-4 py-3 font-semibold text-leaf">Story created.</p>}
      <PostForm post={post} />
      <Panel title="Delete story">
        <ActionButton action={deletePost.bind(null, post.id)} confirm="Delete this story permanently?" className="btn btn-sm border-harvest-600 text-harvest-600 hover:bg-harvest-600 hover:text-white">
          Delete story
        </ActionButton>
      </Panel>
    </>
  );
}
