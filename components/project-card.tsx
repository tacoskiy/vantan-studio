import Link from "next/link";
import { format } from "date-fns";

type ProjectCardProps = {
  project: {
    id: string;
    name: string;
    description: string;
    latestPost?: {
      title: string;
      createdAt: Date;
    } | null;
    hasUnread?: boolean;
  };
};

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link
      href={`/project/${project.id}`}
      className="rounded-[24px] border border-[var(--border)] bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{project.name}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{project.description}</p>
        </div>
        {project.hasUnread && (
          <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-white">
            未読
          </span>
        )}
      </div>
      <div className="mt-5 text-sm text-slate-500">
        {project.latestPost ? (
          <>
            <div className="font-medium text-slate-700">{project.latestPost.title}</div>
            <div>{format(project.latestPost.createdAt, "yyyy.MM.dd HH:mm")}</div>
          </>
        ) : (
          <div>まだ投稿がありません。</div>
        )}
      </div>
    </Link>
  );
}
