import { requireAdmin } from "@/lib/auth";
import { AdminHeader } from "@/components/admin/ui";
import { PostForm } from "@/components/admin/PostForm";

// Admin screens read the session and live data on every request, so they are allowed to block.
export const instant = false;

export const metadata = { title: "New story" };

export default async function NewPostPage() {
  await requireAdmin();
  return (
    <>
      <AdminHeader title="New story" back={{ href: "/admin/posts", label: "News & stories" }} />
      <PostForm />
    </>
  );
}
