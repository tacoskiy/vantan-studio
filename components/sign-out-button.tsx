"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="rounded-full bg-slate-900 px-4 py-2 font-medium text-white"
    >
      ログアウト
    </button>
  );
}
