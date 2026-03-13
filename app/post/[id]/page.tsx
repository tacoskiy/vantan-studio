import Image from "next/image";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";
import { deletePostAction } from "@/app/actions";
import { CommentForm } from "@/components/comment-form";
import { LikeButton } from "@/components/like-button";
import { ReportForm } from "@/components/report-form";
import { canModerate } from "@/lib/auth/roles";
import { getCurrentSession } from "@/lib/auth/session";
import { postService } from "@/lib/services/post-service";
import { formatSlackDmLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [post, session] = await Promise.all([postService.getPost(id), getCurrentSession()]);

  if (!post || post.deletedAt) {
    return <div>投稿が見つかりません。</div>;
  }

  const canShowDm =
    session?.user && session.user.id !== post.author.id && session.user.slackTeamId === post.author.slackTeamId;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
      <article className="space-y-6">
        <div className="overflow-hidden rounded-[32px] border border-[var(--border)] bg-white shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
          <div className="relative aspect-[16/10] w-full">
            <Image src={post.imageUrl} alt={post.title} fill unoptimized className="object-cover" />
          </div>
          <div className="space-y-5 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[var(--accent)]">{format(post.createdAt, "yyyy.MM.dd HH:mm")}</p>
                <h1 className="mt-2 text-3xl font-semibold text-slate-950">{post.title}</h1>
                <p className="mt-4 whitespace-pre-wrap text-base leading-7 text-slate-700">{post.text}</p>
              </div>
              {post.project && (
                <div className="rounded-full bg-[var(--accent-soft)] px-4 py-2 text-sm font-medium text-[var(--accent)]">
                  {post.project.name}
                </div>
              )}
            </div>
            {post.contentMd && (
              <div className="prose max-w-none rounded-3xl bg-[var(--muted)] p-5">
                <ReactMarkdown>{post.contentMd}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>

        <section className="rounded-[28px] border border-[var(--border)] bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
          <h2 className="text-xl font-semibold text-slate-950">コメント</h2>
          <div className="mt-5 space-y-4">
            {post.comments.map((comment) => (
              <div key={comment.id} className="rounded-2xl bg-[var(--muted)] p-4">
                <div className="font-medium text-slate-900">{comment.author.name}</div>
                <div className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">{comment.text}</div>
              </div>
            ))}
          </div>
          {session?.user ? (
            <div className="mt-5">
              <CommentForm postId={post.id} />
            </div>
          ) : (
            <p className="mt-5 text-sm text-slate-500">コメントするにはログインが必要です。</p>
          )}
        </section>
      </article>

      <aside className="space-y-5">
        <section className="rounded-[28px] border border-[var(--border)] bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
          <h2 className="text-xl font-semibold text-slate-950">投稿者</h2>
          <div className="mt-4 space-y-2">
            <div className="font-medium text-slate-900">{post.author.name}</div>
            <div className="text-sm text-slate-500">@{post.author.username}</div>
          </div>
          {canShowDm && (
            <a
              href={formatSlackDmLink(post.author.slackUserId)}
              className="mt-4 inline-flex rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
            >
              SlackでDM
            </a>
          )}
        </section>

        <section className="rounded-[28px] border border-[var(--border)] bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
          <div className="flex items-center gap-3">
            <LikeButton postId={post.id} count={post._count.likes} />
            <span className="text-sm text-slate-500">{post._count.comments} comments</span>
          </div>
          {session?.user ? (
            <div className="mt-5">
              <ReportForm postId={post.id} />
            </div>
          ) : (
            <p className="mt-5 text-sm text-slate-500">通報するにはログインが必要です。</p>
          )}
          {session?.user && canModerate(session.user.role) && (
            <form action={deletePostAction} className="mt-5">
              <input type="hidden" name="postId" value={post.id} />
              <button type="submit" className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white">
                投稿を削除
              </button>
            </form>
          )}
        </section>
      </aside>
    </div>
  );
}
