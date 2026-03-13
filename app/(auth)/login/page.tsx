import { redirect } from "next/navigation";
import { SignInButton } from "@/components/sign-in-button";
import { getCurrentSession } from "@/lib/auth/session";

export default async function LoginPage() {
  const session = await getCurrentSession();

  if (session?.user) {
    redirect("/home");
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-8 rounded-[32px] border border-[var(--border)] bg-white p-8 shadow-[0_20px_50px_rgba(15,23,42,0.06)] md:grid-cols-2">
      <div className="space-y-5">
        <span className="inline-flex rounded-full bg-[var(--accent-soft)] px-4 py-2 text-sm font-semibold text-[var(--accent)]">
          Slack Workspace Only
        </span>
        <h1 className="text-4xl font-semibold leading-tight text-slate-950">VANTAN Studio にログイン</h1>
        <p className="text-base leading-7 text-slate-600">
          指定された Slack Workspace に所属している学生・卒業生・教員のみログインできます。
        </p>
        <div className="rounded-2xl bg-[var(--muted)] p-4 text-sm leading-6 text-slate-600">
          role 判定はメールアドレスで行い、`ADMIN_EMAILS` が admin、`TEACHER_EMAILS` が teacher、それ以外は student として扱います。
        </div>
      </div>
      <div className="flex flex-col justify-between rounded-[28px] bg-[linear-gradient(180deg,#fff5ef_0%,#fffdf9_100%)] p-6">
        <div>
          <div className="text-sm font-medium uppercase tracking-[0.18em] text-[var(--muted-foreground)]">
            Login Flow
          </div>
          <ol className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
            <li>1. Slack OAuthで認証</li>
            <li>2. team.id で許可Workspaceか検証</li>
            <li>3. email で role を判定</li>
          </ol>
        </div>
        <div className="mt-8">
          <SignInButton />
        </div>
      </div>
    </div>
  );
}
