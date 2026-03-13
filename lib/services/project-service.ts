import { randomUUID } from "node:crypto";
import { projectRepository } from "@/lib/repositories/project-repository";
import { createInviteSchema, createProjectSchema, joinInviteSchema } from "@/lib/validators/project";

export const projectService = {
  async createProject(input: { name: string; description: string; ownerId: string }) {
    const parsed = createProjectSchema.parse(input);
    return projectRepository.create({
      ...parsed,
      ownerId: input.ownerId,
    });
  },
  async getProject(projectId: string, viewerId?: string) {
    return projectRepository.findById(projectId, viewerId);
  },
  async getFeaturedProjects() {
    return projectRepository.listFeatured();
  },
  async getMyProjects(userId: string) {
    return projectRepository.listForUser(userId);
  },
  async createInvite(input: { projectId: string; createdBy: string }) {
    const parsed = createInviteSchema.parse(input);
    const token = randomUUID();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);
    return projectRepository.createInvite(parsed.projectId, token, input.createdBy, expiresAt);
  },
  async joinFromInvite(input: { token: string; userId: string }) {
    const parsed = joinInviteSchema.parse(input);
    const invite = await projectRepository.findInviteByToken(parsed.token);

    if (!invite) {
      throw new Error("招待リンクが見つかりません。");
    }

    if (invite.expiresAt < new Date()) {
      throw new Error("招待リンクの有効期限が切れています。");
    }

    await projectRepository.addMember(invite.projectId, input.userId);
    await projectRepository.upsertLastSeen(input.userId, invite.projectId);
    return invite.project;
  },
  async markProjectSeen(userId: string, projectId: string) {
    return projectRepository.upsertLastSeen(userId, projectId);
  },
};
