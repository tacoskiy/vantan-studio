import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";

type PostCardProps = {
  post: {
    id: string;
    title: string;
    text: string;
    imageUrl: string;
    createdAt: Date;
    author: {
      name: string;
      username: string;
      avatar: string | null;
    };
    project: {
      id: string;
      name: string;
    } | null;
    likes: { userId: string }[];
    _count?: {
      comments: number;
      likes?: number;
    };
  };
};

export function PostCard({ post }: PostCardProps) {
  return (
    <article className="overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--card)] shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
      <Link href={`/post/${post.id}`}>
        <div className="relative aspect-[16/10] bg-[var(--muted)]">
          <Image src={post.imageUrl} alt={post.title} fill unoptimized className="object-cover" />
        </div>
      </Link>
      <div className="space-y-4 p-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 overflow-hidden rounded-full bg-[var(--muted)]" />
          <div className="min-w-0">
            <Link href={`/u/${post.author.username}`} className="font-semibold">
              {post.author.name}
            </Link>
            <div className="text-sm text-[var(--muted-foreground)]">
              {format(post.createdAt, "yyyy.MM.dd")}
            </div>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{post.title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{post.text}</p>
        </div>
        <div className="flex items-center justify-between text-sm text-slate-500">
          <div>
            {post.project ? (
              <Link href={`/project/${post.project.id}`} className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent)]">
                {post.project.name}
              </Link>
            ) : (
              <span className="rounded-full bg-slate-100 px-3 py-1">個人ログ</span>
            )}
          </div>
          <div>{post._count?.likes ?? post.likes.length} likes</div>
        </div>
      </div>
    </article>
  );
}
