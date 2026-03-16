import Link from "next/link";

function getErrorContent(error?: string) {
  switch (error) {
    case "AccessDenied":
      return {
        title: "VANTAN の Slack ワークスペースでログインしてください",
        body: "現在ログインしている Slack アカウントは、このアプリで許可されている VANTAN の Workspace に属していません。VANTAN の Slack アカウントに切り替えてから、もう一度ログインしてください。",
      };
    case "OAuthAccountNotLinked":
      return {
        title: "既存アカウントとの紐付けに失敗しました",
        body: "同じメールアドレスの既存ユーザーが見つかりました。VANTAN の Slack アカウントで再度ログインするか、運用担当に連絡してください。",
      };
    case "Configuration":
    case "Callback":
    case "OAuthSignin":
    case "OAuthCallbackError":
      return {
        title: "認証設定で問題が発生しました",
        body: "Slack App の設定、callback URL、または環境変数の設定を確認してください。開発中は ngrok の URL と Auth URL が一致している必要があります。",
      };
    default:
      return {
        title: "ログインに失敗しました",
        body: "認証中に問題が発生しました。VANTAN の Slack アカウントに切り替えたうえで、もう一度お試しください。",
      };
  }
}

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const content = getErrorContent(error);

  return (
    <div className="mx-auto max-w-3xl rounded-[32px] border border-[var(--border)] bg-white p-8 shadow-[0_20px_50px_rgba(15,23,42,0.06)]">
      <span className="inline-flex rounded-full bg-[#fff4ee] px-4 py-2 text-sm font-semibold text-[#9a3412]">
        Authentication Error
      </span>
      <h1 className="mt-5 text-3xl font-semibold text-slate-950">{content.title}</h1>
      <p className="mt-4 text-base leading-7 text-slate-600">{content.body}</p>
      {error && (
        <div className="mt-6 rounded-2xl bg-[var(--muted)] px-4 py-3 text-sm text-slate-600">
          error code: <span className="font-semibold text-slate-900">{error}</span>
        </div>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/login" className="rounded-full bg-[var(--accent)] px-5 py-3 font-semibold text-white">
          ログインページへ戻る
        </Link>
        <Link href="/" className="rounded-full border border-[var(--border)] px-5 py-3 font-semibold text-slate-800">
          トップへ戻る
        </Link>
      </div>
    </div>
  );
}
