"use client";

import { useActionState, useDeferredValue, useState } from "react";
import { createPostAction } from "@/app/actions";

type ComposerProps = {
  projects: {
    id: string;
    name: string;
  }[];
};

export function QuickPostComposer({ projects }: ComposerProps) {
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const deferredDraft = useDeferredValue(draft);
  const [state, formAction, pending] = useActionState(
    async (_prev: { error?: string } | undefined, formData: FormData) => {
      try {
        await createPostAction(formData);
        return {};
      } catch (error) {
        return {
          error: error instanceof Error ? error.message : "投稿に失敗しました。",
        };
      }
    },
    {},
  );

  return (
    <section className="rounded-[28px] border border-[var(--border)] bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-slate-900">クイック投稿</h2>
        <p className="mt-1 text-sm text-slate-600">スクリーンショットを添付して、今日の進捗をすぐ残せます。</p>
      </div>
      <form action={formAction} className="space-y-4">
        <textarea
          name="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="何を進めたかを書いてください"
          className="min-h-32 w-full rounded-2xl border border-[var(--border)] bg-[var(--muted)] px-4 py-3 outline-none ring-0"
          required
        />
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--accent-soft)] p-4">
          <label className="block text-sm font-medium text-slate-700">スクリーンショットを添付してください</label>
          <input name="image" type="file" accept="image/*" className="mt-3 block w-full text-sm text-slate-600" required />
        </div>
        {isDetailOpen && (
          <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[#fffaf6] p-4">
            <div>
              <label className="text-sm font-medium text-slate-700">プロジェクト</label>
              <select name="projectId" className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2">
                <option value="">未選択</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Markdown 詳細</label>
              <textarea
                name="contentMd"
                defaultValue={deferredDraft ? `## 進捗メモ\n\n${deferredDraft}` : ""}
                placeholder="より詳しい制作メモを書く"
                className="mt-2 min-h-40 w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3"
              />
            </div>
          </div>
        )}
        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-[var(--accent)] px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {pending ? "投稿中..." : "投稿する"}
          </button>
          <button
            type="button"
            onClick={() => setIsDetailOpen((current) => !current)}
            className="rounded-full border border-[var(--border)] px-5 py-3 font-medium text-slate-700"
          >
            {isDetailOpen ? "詳細を閉じる" : "詳細投稿"}
          </button>
        </div>
      </form>
    </section>
  );
}
