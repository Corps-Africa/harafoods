import Image from "next/image";
import { AdminForm } from "./AdminForm";
import { Checkbox, FileField, TextArea, TextField } from "./fields";
import { Panel } from "./ui";
import { savePost } from "@/app/admin/_actions/content";

type Post = { id: number; title: string; slug: string; category: string; excerpt: string; body: string; coverUrl: string | null; published: boolean; publishedAt: Date | null };

export function PostForm({ post }: { post?: Post }) {
  return (
    <AdminForm action={savePost.bind(null, post?.id ?? null)} submitLabel={post ? "Save story" : "Create story"}>
      <Panel>
        <div className="grid gap-x-5 md:grid-cols-2">
          <TextField label="Title" name="title" defaultValue={post?.title} required className="md:col-span-2" />
          <TextField label="Category" name="category" defaultValue={post?.category} placeholder="e.g. Community, Recipes, News" />
          <TextField label="Web address (slug)" name="slug" defaultValue={post?.slug} hint="Leave blank to create from the title." />
          <TextArea label="Summary" name="excerpt" defaultValue={post?.excerpt} rows={2} className="md:col-span-2" hint="Shown on the news list and in search results." />
        </div>
        <TextArea
          label="Story"
          name="body"
          defaultValue={post?.body}
          rows={14}
          hint="Leave a blank line between paragraphs. “## ” at the start of a line makes a heading, “- ” a bullet point, **double stars** bold."
        />
      </Panel>
      <Panel title="Cover photo">
        {post?.coverUrl && (
          <div className="mb-4 flex items-end gap-4">
            <div className="relative aspect-[16/10] w-56 overflow-hidden rounded-lg bg-sand">
              <Image src={post.coverUrl} alt="" fill sizes="224px" className="object-cover" />
            </div>
            <Checkbox name="removeCover" label="Remove this photo" />
          </div>
        )}
        <FileField name="cover" label={post?.coverUrl ? "Replace photo" : "Upload a photo"} />
      </Panel>
      <Panel title="Publishing">
        <Checkbox name="published" label="Published" hint="Untick to keep this as a draft that visitors can’t see." defaultChecked={post?.published} />
        <TextField label="Date shown" name="publishedAt" type="date" defaultValue={post?.publishedAt ? post.publishedAt.toISOString().slice(0, 10) : ""} hint="Leave blank to use today." className="max-w-56" />
      </Panel>
    </AdminForm>
  );
}
