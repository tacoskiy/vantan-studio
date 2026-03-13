import { createReportAction } from "@/app/actions";

export function ReportForm({ postId }: { postId: string }) {
  return (
    <form action={createReportAction} className="space-y-3 rounded-2xl border border-[var(--border)] bg-white p-4">
      <input type="hidden" name="postId" value={postId} />
      <label className="text-sm font-medium text-slate-700">通報理由</label>
      <textarea
        name="reason"
        required
        minLength={5}
        placeholder="問題だと思う理由を記入してください"
        className="min-h-24 w-full rounded-xl border border-[var(--border)] bg-[var(--muted)] px-4 py-3"
      />
      <button type="submit" className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-slate-700">
        通報する
      </button>
    </form>
  );
}
