"use client";

import { signIn } from "next-auth/react";

export function SignInButton() {
  return (
    <button
      type="button"
      onClick={() => signIn("slack", { callbackUrl: "/home" })}
      className="rounded-full border border-[var(--border)] bg-white px-4 py-2 font-medium"
    >
      Slackでログイン
    </button>
  );
}
