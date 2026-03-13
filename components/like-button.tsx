"use client";

import { useTransition } from "react";
import { toggleLikeAction } from "@/app/actions";

export function LikeButton({ postId, count }: { postId: string; count: number }) {
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={(formData) =>
        startTransition(async () => {
          await toggleLikeAction(formData);
        })
      }
    >
      <input type="hidden" name="postId" value={postId} />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-slate-700"
      >
        {isPending ? "..." : `Like ${count}`}
      </button>
    </form>
  );
}
