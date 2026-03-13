import Link from "next/link";
import { deletePostAction } from "@/app/actions";
import { requireModerationRole } from "@/lib/auth/session";
import { postService } from "@/lib/services/post-service";

export const dynamic = "force-dynamic";

export default async function PostsAdminPage() {
  await requireModerationRole();
  const posts = await postService.listModerationPosts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-950">投稿管理</h1>
        <p className="mt-2 text-slate-600">通報数と削除状態を確認しながら、Soft Delete を実行できます。</p>
      </div>
      <div className="grid gap-4">
        {posts.map((post) => (
          <div key={post.id} className="rounded-[24px] border border-[var(--border)] bg-white p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="space-y-2">
                <div className="font-semibold text-slate-900">{post.title}</div>
                <div className="text-sm text-slate-600">
                  投稿者: {post.author.name} / 通報: {post.reports.length} / 状態: {post.deletedAt ? "deleted" : "active"}
                </div>
                <div className="text-sm text-slate-600">{post.project?.name ?? "個人ログ"}</div>
                <Link href={`/post/${post.id}`} className="text-sm font-medium text-[var(--accent)]">
                  投稿を見る
                </Link>
              </div>
              {!post.deletedAt && (
                <form action={deletePostAction}>
                  <input type="hidden" name="postId" value={post.id} />
                  <button type="submit" className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white">
                    削除
                  </button>
                </form>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
