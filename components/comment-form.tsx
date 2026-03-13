import { createCommentAction } from "@/app/actions";

export function CommentForm({ postId }: { postId: string }) {
  return (
    <form action={createCommentAction} className="space-y-3 rounded-2xl border border-[var(--border)] bg-white p-4">
      <input type="hidden" name="postId" value={postId} />
      <textarea
        name="text"
        required
        placeholder="コメントを書く"
        className="min-h-28 w-full rounded-xl border border-[var(--border)] bg-[var(--muted)] px-4 py-3"
      />
      <button type="submit" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
        コメントする
      </button>
    </form>
  );
}
