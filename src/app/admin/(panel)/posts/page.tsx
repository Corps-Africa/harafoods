import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { AdminHeader, Empty, Panel, formatDate, table } from "@/components/admin/ui";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "News & stories" };

export default async function PostsPage() {
  await requireAdmin();
  const posts = await db.query.posts.findMany({ orderBy: [desc(schema.posts.publishedAt), desc(schema.posts.createdAt)] });
  return (
    <>
      <AdminHeader title="News & stories" actions={<Link href="/admin/posts/new" className="btn-primary btn-sm">+ New story</Link>} />
      <Panel>
        {posts.length ? (
          <table className={table}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link href={`/admin/posts/${p.id}`} className="font-bold text-leaf hover:underline">
                      {p.title}
                    </Link>
                    {p.category && <div className="text-xs text-ink-soft">{p.category}</div>}
                  </td>
                  <td className="text-sm">{p.published ? <span className="font-semibold text-leaf">Published</span> : "Draft"}</td>
                  <td className="text-sm">{formatDate(p.publishedAt, false)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty>No stories yet.</Empty>
        )}
      </Panel>
    </>
  );
}
