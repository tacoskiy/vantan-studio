import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { getCurrentSession } from "@/lib/auth/session";
import { userRepository } from "@/lib/repositories/user-repository";
import { formatSlackDmLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function UserProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const [user, session] = await Promise.all([userRepository.findByUsername(username), getCurrentSession()]);

  if (!user) {
    notFound();
  }

  const showDm = session?.user && session.user.id !== user.id;

  return (
    <div className="space-y-8">
      <section className="rounded-[28px] border border-[var(--border)] bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-[var(--muted-foreground)]">{user.role}</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">{user.name}</h1>
            <p className="mt-2 text-slate-500">@{user.username}</p>
            <p className="mt-4 max-w-2xl whitespace-pre-wrap text-base leading-7 text-slate-600">
              {user.bio || "プロフィールはまだ設定されていません。"}
            </p>
          </div>
          {showDm && (
            <a
              href={formatSlackDmLink(user.slackUserId)}
              className="rounded-full bg-slate-900 px-5 py-3 font-semibold text-white"
            >
              SlackでDM
            </a>
          )}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-slate-950">Projects</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {user.projectMembers.map((membership) => (
            <Link
              key={membership.id}
              href={`/project/${membership.project.id}`}
              className="rounded-2xl border border-[var(--border)] bg-white p-5"
            >
              <div className="font-semibold text-slate-900">{membership.project.name}</div>
              <div className="mt-2 text-sm text-slate-600">{membership.project.description}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-slate-950">Posts</h2>
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {user.posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </section>
    </div>
  );
}
