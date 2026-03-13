import Link from "next/link";
import { getCurrentSession } from "@/lib/auth/session";
import { canModerate } from "@/lib/auth/roles";
import { SignInButton } from "@/components/sign-in-button";
import { SignOutButton } from "@/components/sign-out-button";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await getCurrentSession();

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border)] bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-sm font-semibold text-white">
              VANTAN
            </span>
            <div>
              <div className="text-sm font-semibold tracking-[0.16em] text-[var(--muted-foreground)]">
                STUDIO
              </div>
              <div className="text-sm text-slate-700">制作ログSNS MVP</div>
            </div>
          </Link>
          <nav className="flex items-center gap-2 text-sm text-slate-700 sm:gap-4">
            <Link href="/">Top</Link>
            <Link href="/home">Home</Link>
            <Link href="/project/new">New Project</Link>
            {session?.user && <Link href={`/u/${session.user.username}`}>Profile</Link>}
            {session?.user && canModerate(session.user.role) && (
              <>
                <Link href="/admin/reports">Reports</Link>
                <Link href="/admin/posts">Posts</Link>
              </>
            )}
            {session?.user ? <SignOutButton /> : <SignInButton />}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
