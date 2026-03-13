# VANTAN Studio MVP

VANTAN Studio は、学生・卒業生・教員が制作進捗を画像付きで公開できる制作ログSNSの MVP です。Next.js App Router 単体構成で実装し、認証・DB・ストレージの責務は将来分離しやすいように `lib/services` / `lib/repositories` / `lib/storage` に分離しています。

## 実装済み機能

- Slack OAuth ログイン
- `team.id` による Workspace 制限
- `ADMIN_EMAILS` / `TEACHER_EMAILS` による role 判定
- 公開トップ `/`
- ログインページ `/login`
- ログイン後ホーム `/home`
- プロジェクト作成 `/project/new`
- プロジェクト詳細 `/project/[id]`
- 投稿詳細 `/post/[id]`
- プロフィール `/u/[username]`
- 画像必須のクイック投稿
- 詳細投稿モードでの Markdown 追記
- いいねトグル
- コメント投稿
- 通報投稿
- 招待リンク生成と参加
- teacher / admin 向けの通報管理 `/admin/reports`
- teacher / admin 向けの投稿管理 `/admin/posts`
- Soft Delete による投稿削除
- `UserProjectState` による未読表示
- Prisma schema / seed / `.env.example`

## 技術スタック

- Next.js App Router
- TypeScript strict
- Tailwind CSS
- Prisma + MySQL
- Auth.js
- Zod
- react-markdown
- Cloudflare R2 (S3 互換 API)

## ディレクトリ構成

```text
app/                ページと route handlers、server actions
components/         UI コンポーネント
lib/auth/           Auth.js 設定、セッション、認可
lib/db/             Prisma Client
lib/repositories/   Prisma クエリ
lib/services/       ユースケース
lib/storage/        Cloudflare R2 接続
lib/validators/     Zod schema
prisma/             schema と seed
```

## セットアップ

### 1. 環境変数

`.env.example` を参考に `.env` を作成してください。Docker Compose 前提のため、`DATABASE_URL` は `mysql` ホスト名を使います。

```bash
cp .env.example .env
```

必要な環境変数:

- `DATABASE_URL`
- `AUTH_SECRET`
- `AUTH_URL`
- `NEXTAUTH_URL`
- `SLACK_CLIENT_ID`
- `SLACK_CLIENT_SECRET`
- `ALLOWED_SLACK_TEAM_ID`
- `ADMIN_EMAILS`
- `TEACHER_EMAILS`
- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET_NAME`
- `R2_PUBLIC_BASE_URL`
- `R2_REGION`

## MySQL 起動と Prisma

Docker Compose と Makefile を使う前提です。

```bash
make up
```

Prisma Client 生成:

```bash
make prisma-generate
```

マイグレーション:

```bash
make migrate
```

サンプルデータ投入:

```bash
make seed
```

## Slack OAuth 設定手順

### 1. Slack App を作成

Slack API の管理画面で App を作成し、対象 Workspace に紐づけます。

### 2. OAuth Redirect URL

ローカル開発では以下を追加します。

```text
http://localhost:3000/api/auth/callback/slack
```

### 3. 必要スコープ

Provider は以下の identity 系スコープを利用します。

- `identity.basic`
- `identity.email`
- `identity.avatar`
- `identity.team`

### 4. 環境変数へ反映

- `SLACK_CLIENT_ID`
- `SLACK_CLIENT_SECRET`
- `ALLOWED_SLACK_TEAM_ID`

`ALLOWED_SLACK_TEAM_ID` は対象 Slack Workspace の `team.id` を入れてください。これに一致しないユーザーはログイン不可です。

ngrok / Cloudflare Tunnel などのプロキシ配下で動かす場合は、`AUTH_URL` と `NEXTAUTH_URL` を同じ公開 URL に合わせてください。

### 5. role 判定

- `ADMIN_EMAILS` に含まれるメールアドレスは `admin`
- `TEACHER_EMAILS` に含まれるメールアドレスは `teacher`
- それ以外は `student`

どちらもカンマ区切りで指定します。

```env
ADMIN_EMAILS="admin1@example.com,admin2@example.com"
TEACHER_EMAILS="teacher1@example.com,teacher2@example.com"
```

## Cloudflare R2 設定手順

### 1. バケット作成

Cloudflare R2 で公開用バケットを作成します。

### 2. API Token 発行

S3 互換 API を使うため、以下を取得します。

- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET_NAME`
- `R2_REGION`

`R2_REGION` は通常 `auto` です。

### 3. Public Base URL

公開 URL を `R2_PUBLIC_BASE_URL` に設定します。

例:

```env
R2_PUBLIC_BASE_URL="https://pub-xxxxxxxx.r2.dev"
```

MVP ではサーバー側で画像を直接 R2 へアップロードし、返却された公開 URL を `Post.imageUrl` に保存します。

## 起動方法

アプリ起動:

```bash
make dev
```

ブラウザで `http://localhost:3000` を開きます。

## Make コマンド

- `make up` : MySQL を起動
- `make dev` : app + mysql を起動
- `make down` : 停止
- `make logs` : ログ確認
- `make prisma-generate` : Prisma Client 生成
- `make migrate` : Prisma migrate 実行
- `make seed` : seed 実行
- `make lint` : ESLint 実行
- `make typecheck` : TypeScript チェック
- `make build` : production build
- `make app-shell` : app コンテナに入る
- `make db-shell` : MySQL コンテナに入る

## ローカル確認手順

1. `.env` を設定する
2. `make up`
3. `make prisma-generate`
4. `make migrate`
5. `make seed`
6. `make dev`
7. `/login` から Slack ログイン
8. `/home` で投稿、プロジェクト、タイムラインを確認

## 実装判断メモ

- 投稿タイトルは `text` の先頭行から自動生成しています
- 画像アップロードは MVP として server action 経由で直接 R2 に保存しています
- プロジェクト参加は招待リンク方式です
- ホームでは `myProjects` と `globalTimeline` を同時表示します
- プロジェクトページ表示時に `UserProjectState.lastSeenAt` を更新します
- UI から Prisma を直接呼ばず、repository/service 層を経由します

## 未実装 / 簡略化

- プロジェクトサムネイルアップロードは未対応です
- 投稿削除時の R2 オブジェクト削除は未接続です
- 招待リンク作成者の権限チェックは最小構成です
- プロフィール編集 UI は未実装です
- 画像最適化や無限スクロールなどの性能最適化は未着手です
- 通知機能は作らず、未読表示のみ実装しています

## 今後の拡張候補

- プロフィール編集
- プロジェクトサムネイルとカバー画像
- 招待リンクの失効管理 UI
- コメント通報
- 検索とタグ
- ページネーション
- R2 署名付きアップロード
- API サーバー分離

## 検証メモ

ローカルで以下は確認済みです。

- `npm install`
- `npx prisma generate`
- `npm run typecheck`
- `npm run build`

`npm run lint` は通りますが、Next.js 15 の `next lint` 自体に deprecated notice が出ます。これはエラーではありません。
