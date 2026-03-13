import { z } from "zod";

export const createPostSchema = z.object({
  text: z.string().trim().min(1, "本文を入力してください").max(5000),
  contentMd: z.string().trim().max(20000).optional().or(z.literal("")),
  projectId: z.string().trim().optional().or(z.literal("")),
});

export const createCommentSchema = z.object({
  postId: z.string().min(1),
  text: z.string().trim().min(1, "コメントを入力してください").max(1000),
});

export const toggleLikeSchema = z.object({
  postId: z.string().min(1),
});

export const createReportSchema = z.object({
  postId: z.string().min(1),
  reason: z.string().trim().min(5, "理由を入力してください").max(1000),
});

export const deletePostSchema = z.object({
  postId: z.string().min(1),
});
