import { updateReportStatusAction } from "@/app/actions";
import { requireModerationRole } from "@/lib/auth/session";
import { postService } from "@/lib/services/post-service";

export const dynamic = "force-dynamic";

export default async function ReportsAdminPage() {
  await requireModerationRole();
  const reports = await postService.listReports();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-950">通報管理</h1>
        <p className="mt-2 text-slate-600">teacher / admin 向けの簡易モデレーション画面です。</p>
      </div>
      <div className="grid gap-4">
        {reports.map((report) => (
          <div key={report.id} className="rounded-[24px] border border-[var(--border)] bg-white p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="space-y-2">
                <div className="text-sm font-medium text-[var(--accent)]">{report.status}</div>
                <div className="font-semibold text-slate-900">{report.post.title}</div>
                <div className="text-sm text-slate-600">通報者: {report.reporter.name}</div>
                <p className="text-sm leading-6 text-slate-700">{report.reason}</p>
              </div>
              <form action={updateReportStatusAction} className="flex items-center gap-2">
                <input type="hidden" name="reportId" value={report.id} />
                <select name="status" defaultValue={report.status} className="rounded-xl border border-[var(--border)] px-3 py-2">
                  <option value="pending">pending</option>
                  <option value="reviewed">reviewed</option>
                  <option value="dismissed">dismissed</option>
                </select>
                <button type="submit" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
                  更新
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
