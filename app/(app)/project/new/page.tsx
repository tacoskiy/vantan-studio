import { createProjectAction } from "@/app/actions";
import { requireUser } from "@/lib/auth/session";

export default async function NewProjectPage() {
  await requireUser();

  return (
    <div className="mx-auto max-w-3xl rounded-[28px] border border-[var(--border)] bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-950">新しいプロジェクトを作成</h1>
        <p className="mt-2 text-slate-600">プロジェクト単位で制作ログを積み上げられます。</p>
      </div>
      <form action={createProjectAction} className="space-y-5">
        <div>
          <label className="text-sm font-medium text-slate-700">プロジェクト名</label>
          <input
            type="text"
            name="name"
            required
            className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--muted)] px-4 py-3"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">概要</label>
          <textarea
            name="description"
            required
            minLength={10}
            className="mt-2 min-h-48 w-full rounded-2xl border border-[var(--border)] bg-[var(--muted)] px-4 py-3"
          />
        </div>
        <button type="submit" className="rounded-full bg-[var(--accent)] px-5 py-3 font-semibold text-white">
          作成する
        </button>
      </form>
    </div>
  );
}
