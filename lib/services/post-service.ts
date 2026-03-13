import { derivePostTitle } from "@/lib/utils";
import { postRepository } from "@/lib/repositories/post-repository";
import {
  createCommentSchema,
  createPostSchema,
  createReportSchema,
  deletePostSchema,
  toggleLikeSchema,
} from "@/lib/validators/post";

export const postService = {
  async createPost(input: {
    authorId: string;
    text: string;
    imageUrl: string;
    projectId?: string | null;
    contentMd?: string | null;
  }) {
    const parsed = createPostSchema.parse({
      text: input.text,
      projectId: input.projectId ?? "",
      contentMd: input.contentMd ?? "",
    });

    return postRepository.create({
      authorId: input.authorId,
      imageUrl: input.imageUrl,
      title: derivePostTitle(parsed.text),
      text: parsed.text,
      projectId: parsed.projectId || null,
      contentMd: parsed.contentMd || null,
    });
  },
  async getLatestPosts(limit?: number) {
    return postRepository.listLatest(limit);
  },
  async getPost(postId: string) {
    return postRepository.findById(postId);
  },
  async getHomeTimeline() {
    return postRepository.listForHome();
  },
  async toggleLike(input: { postId: string; userId: string }) {
    const parsed = toggleLikeSchema.parse({ postId: input.postId });
    return postRepository.toggleLike(parsed.postId, input.userId);
  },
  async createComment(input: { postId: string; authorId: string; text: string }) {
    const parsed = createCommentSchema.parse(input);
    return postRepository.createComment(parsed.postId, input.authorId, parsed.text);
  },
  async createReport(input: { postId: string; reporterId: string; reason: string }) {
    const parsed = createReportSchema.parse(input);
    return postRepository.createReport(parsed.postId, input.reporterId, parsed.reason);
  },
  async softDelete(input: { postId: string; deletedBy: string }) {
    const parsed = deletePostSchema.parse({ postId: input.postId });
    return postRepository.softDelete(parsed.postId, input.deletedBy);
  },
  async listReports() {
    return postRepository.listReports();
  },
  async updateReportStatus(reportId: string, status: "pending" | "reviewed" | "dismissed", reviewerId: string) {
    return postRepository.updateReportStatus(reportId, status, reviewerId);
  },
  async listModerationPosts() {
    return postRepository.listModerationPosts();
  },
};
