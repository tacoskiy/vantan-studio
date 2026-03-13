"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canModerate } from "@/lib/auth/roles";
import { requireModerationRole, requireUser } from "@/lib/auth/session";
import { projectService } from "@/lib/services/project-service";
import { postService } from "@/lib/services/post-service";
import { uploadImageToR2 } from "@/lib/storage/r2";
import { updateReportStatusSchema } from "@/lib/validators/moderation";

async function requireImageFile(file: File | null) {
  if (!file || file.size === 0) {
    throw new Error("画像をアップロードしてください。");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("画像ファイルを選択してください。");
  }

  return file;
}

export async function createPostAction(formData: FormData) {
  const user = await requireUser();
  const text = String(formData.get("text") ?? "");
  const contentMd = String(formData.get("contentMd") ?? "");
  const projectId = String(formData.get("projectId") ?? "");
  const image = await requireImageFile(formData.get("image") as File | null);
  const uploaded = await uploadImageToR2(image);

  await postService.createPost({
    authorId: user.id,
    text,
    imageUrl: uploaded.url,
    projectId: projectId || null,
    contentMd: contentMd || null,
  });

  revalidatePath("/");
  revalidatePath("/home");
  if (projectId) {
    revalidatePath(`/project/${projectId}`);
  }
  redirect("/home");
}

export async function createProjectAction(formData: FormData) {
  const user = await requireUser();
  const project = await projectService.createProject({
    ownerId: user.id,
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
  });

  revalidatePath("/home");
  redirect(`/project/${project.id}`);
}

export async function createInviteAction(formData: FormData) {
  const user = await requireUser();
  const invite = await projectService.createInvite({
    projectId: String(formData.get("projectId") ?? ""),
    createdBy: user.id,
  });

  revalidatePath(`/project/${invite.projectId}`);
  return `${process.env.AUTH_URL}/api/invite/${invite.token}`;
}

export async function toggleLikeAction(formData: FormData) {
  const user = await requireUser();
  const postId = String(formData.get("postId") ?? "");
  await postService.toggleLike({
    postId,
    userId: user.id,
  });
  revalidatePath("/home");
  revalidatePath(`/post/${postId}`);
}

export async function createCommentAction(formData: FormData) {
  const user = await requireUser();
  const postId = String(formData.get("postId") ?? "");
  const text = String(formData.get("text") ?? "");
  await postService.createComment({
    postId,
    authorId: user.id,
    text,
  });
  revalidatePath(`/post/${postId}`);
}

export async function createReportAction(formData: FormData) {
  const user = await requireUser();
  const postId = String(formData.get("postId") ?? "");
  const reason = String(formData.get("reason") ?? "");
  await postService.createReport({
    postId,
    reporterId: user.id,
    reason,
  });
  revalidatePath(`/post/${postId}`);
}

export async function deletePostAction(formData: FormData) {
  const user = await requireModerationRole();
  const postId = String(formData.get("postId") ?? "");

  if (!canModerate(user.role)) {
    throw new Error("権限がありません。");
  }

  await postService.softDelete({
    postId,
    deletedBy: user.id,
  });

  revalidatePath("/home");
  revalidatePath("/admin/posts");
}

export async function updateReportStatusAction(formData: FormData) {
  const user = await requireModerationRole();
  const parsed = updateReportStatusSchema.parse({
    reportId: String(formData.get("reportId") ?? ""),
    status: String(formData.get("status") ?? ""),
  });

  await postService.updateReportStatus(parsed.reportId, parsed.status, user.id);
  revalidatePath("/admin/reports");
}
