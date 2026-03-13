"use client";

import { useActionState } from "react";
import { createInviteAction } from "@/app/actions";

export function InviteLinkForm({ projectId }: { projectId: string }) {
  type InviteState = {
    url: string;
    error: string;
  };

  const [state, formAction, pending] = useActionState(
    async (_prev: InviteState, formData: FormData): Promise<InviteState> => {
      try {
        const url = await createInviteAction(formData);
        return { url, error: "" };
      } catch (error) {
        return {
          url: "",
          error: error instanceof Error ? error.message : "招待リンクの生成に失敗しました。",
        };
      }
    },
    { url: "", error: "" },
  );

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="projectId" value={projectId} />
        <div>
          <h3 className="font-semibold text-slate-900">招待リンク</h3>
          <p className="mt-1 text-sm text-slate-600">7日間有効な参加リンクを発行します。</p>
        </div>
        <button type="submit" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
          {pending ? "生成中..." : "招待リンクを作成"}
        </button>
      </form>
      {state.url && (
        <p className="mt-3 break-all rounded-xl bg-[var(--muted)] px-3 py-2 text-sm text-slate-700">{state.url}</p>
      )}
      {state.error && <p className="mt-3 text-sm text-red-600">{state.error}</p>}
    </div>
  );
}
