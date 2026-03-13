import Link from "next/link";
import { QuickPostComposer } from "@/components/quick-post-composer";
import { PostCard } from "@/components/post-card";
import { ProjectCard } from "@/components/project-card";
import { requireUser } from "@/lib/auth/session";
import { homeService } from "@/lib/services/home-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await requireUser();
  const { myProjects, globalTimeline } = await homeService.getLoggedInHome(user.id);

  return (
    <div className="space-y-10">
      <section className="flex flex-col gap-4 rounded-[28px] border border-[var(--border)] bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06)] md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium text-[var(--accent)]">Logged in as {user.role}</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950">おかえりなさい、{user.name}</h1>
          <p className="mt-2 text-slate-600">自分のプロジェクトと全体タイムラインをまとめて確認できます。</p>
        </div>
        <Link href="/project/new" className="rounded-full bg-slate-900 px-5 py-3 font-semibold text-white">
          プロジェクト作成
        </Link>
      </section>

      <QuickPostComposer projects={myProjects.map((project) => ({ id: project.id, name: project.name }))} />

      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-950">My Projects</h2>
          <span className="text-sm text-slate-500">{myProjects.length} projects</span>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {myProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-slate-950">Global Timeline</h2>
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {globalTimeline.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </section>
    </div>
  );
}
