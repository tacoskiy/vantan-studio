import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().trim().min(1, "プロジェクト名を入力してください").max(120),
  description: z.string().trim().min(10, "概要を入力してください").max(5000),
});

export const createInviteSchema = z.object({
  projectId: z.string().min(1),
});

export const joinInviteSchema = z.object({
  token: z.string().min(1),
});
