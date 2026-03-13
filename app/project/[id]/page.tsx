import Link from "next/link";
import { notFound } from "next/navigation";
import { InviteLinkForm } from "@/components/invite-link-form";
import { PostCard } from "@/components/post-card";
import { getCurrentSession } from "@/lib/auth/session";
import { projectService } from "@/lib/services/project-service";

export const dynamic = "force-dynamic";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getCurrentSession();
  const project = await projectService.getProject(id, session?.user?.id);

  if (!project) {
    notFound();
  }

  if (session?.user) {
    await projectService.markProjectSeen(session.user.id, project.id);
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[28px] border border-[var(--border)] bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-[var(--accent)]">Project</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">{project.name}</h1>
            <p className="mt-4 whitespace-pre-wrap text-base leading-7 text-slate-600">{project.description}</p>
          </div>
          {session?.user && <InviteLinkForm projectId={project.id} />}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">
        <div className="rounded-[28px] border border-[var(--border)] bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
          <h2 className="text-xl font-semibold text-slate-950">Members</h2>
          <div className="mt-4 space-y-4">
            {project.members.map((member) => (
              <Link
                key={member.id}
                href={`/u/${member.user.username}`}
                className="flex items-center justify-between rounded-2xl bg-[var(--muted)] px-4 py-3"
              >
                <div>
                  <div className="font-medium text-slate-900">{member.user.name}</div>
                  <div className="text-sm text-slate-500">@{member.user.username}</div>
                </div>
                <div className="text-sm capitalize text-slate-500">{member.role}</div>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <h2 className="text-xl font-semibold text-slate-950">投稿ログ</h2>
          <div className="grid gap-5">
            {project.posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
