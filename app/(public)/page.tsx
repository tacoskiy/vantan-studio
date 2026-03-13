import Link from "next/link";
import { homeService } from "@/lib/services/home-service";
import { PostCard } from "@/components/post-card";
import { ProjectCard } from "@/components/project-card";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const { featuredProjects, latestPosts } = await homeService.getPublicHome();

  return (
    <div className="space-y-16">
      <section className="grid gap-8 rounded-[32px] border border-[var(--border)] bg-white px-6 py-10 shadow-[0_20px_50px_rgba(15,23,42,0.06)] md:grid-cols-[1.2fr_0.8fr] md:px-10">
        <div className="space-y-6">
          <span className="inline-flex rounded-full bg-[var(--accent-soft)] px-4 py-2 text-sm font-semibold text-[var(--accent)]">
            Public Production Log
          </span>
          <div className="space-y-4">
            <h1 className="max-w-2xl text-4xl font-semibold leading-tight text-slate-950 md:text-5xl">
              VANTANの制作過程を、作品と一緒に公開できるログSNS。
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-600">
              学生・卒業生・教員がプロジェクト単位で進捗を残し、制作の継続と学校広報の両方につながるMVPです。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/login" className="rounded-full bg-[var(--accent)] px-5 py-3 font-semibold text-white">
              Slackで参加
            </Link>
            <Link href="/home" className="rounded-full border border-[var(--border)] px-5 py-3 font-semibold text-slate-800">
              ログイン後ホームを見る
            </Link>
          </div>
        </div>
        <div className="rounded-[28px] bg-[linear-gradient(135deg,#fff3ec_0%,#fffdf9_60%,#f5efe6_100%)] p-6">
          <div className="grid gap-4">
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <div className="text-sm font-medium text-slate-500">Featured Projects</div>
              <div className="mt-3 text-2xl font-semibold text-slate-900">{featuredProjects.length}</div>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <div className="text-sm font-medium text-slate-500">Latest Posts</div>
              <div className="mt-3 text-2xl font-semibold text-slate-900">{latestPosts.length}</div>
            </div>
            <div className="rounded-3xl bg-[var(--accent)] p-5 text-white shadow-sm">
              <div className="text-sm font-medium text-white/80">Core Flow</div>
              <div className="mt-3 text-lg font-semibold">テキスト → 画像 → 投稿 → 詳細追記</div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-950">Featured Projects</h2>
          <Link href="/login" className="text-sm font-medium text-[var(--accent)]">
            ログインしてプロジェクトを作成
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {featuredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={{
                ...project,
                latestPost: project.posts[0]
                  ? {
                      title: project.posts[0].title,
                      createdAt: project.posts[0].createdAt,
                    }
                  : null,
              }}
            />
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-slate-950">Latest Posts</h2>
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {latestPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </section>
    </div>
  );
}
