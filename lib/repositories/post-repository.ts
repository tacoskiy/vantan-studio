import { prisma } from "@/lib/db/prisma";

const basePostInclude = {
  author: true,
  project: true,
  likes: true,
  comments: {
    include: {
      author: true,
    },
    orderBy: { createdAt: "asc" as const },
  },
  _count: {
    select: {
      comments: true,
      likes: true,
    },
  },
};

export const postRepository = {
  create(data: {
    authorId: string;
    projectId?: string | null;
    title: string;
    text: string;
    imageUrl: string;
    contentMd?: string | null;
  }) {
    return prisma.post.create({
      data,
      include: basePostInclude,
    });
  },
  listLatest(limit = 12) {
    return prisma.post.findMany({
      where: { deletedAt: null },
      include: basePostInclude,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },
  listForHome(limit = 20) {
    return prisma.post.findMany({
      where: { deletedAt: null },
      include: basePostInclude,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },
  findById(postId: string) {
    return prisma.post.findUnique({
      where: { id: postId },
      include: {
        ...basePostInclude,
        reports: true,
      },
    });
  },
  toggleLike(postId: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.like.findUnique({
        where: {
          postId_userId: {
            postId,
            userId,
          },
        },
      });

      if (existing) {
        await tx.like.delete({
          where: {
            postId_userId: {
              postId,
              userId,
            },
          },
        });
        return false;
      }

      await tx.like.create({
        data: {
          postId,
          userId,
        },
      });
      return true;
    });
  },
  createComment(postId: string, authorId: string, text: string) {
    return prisma.comment.create({
      data: {
        postId,
        authorId,
        text,
      },
    });
  },
  createReport(postId: string, reporterId: string, reason: string) {
    return prisma.report.create({
      data: {
        postId,
        reporterId,
        reason,
      },
    });
  },
  softDelete(postId: string, deletedBy: string) {
    return prisma.post.update({
      where: { id: postId },
      data: {
        deletedAt: new Date(),
        deletedBy,
      },
    });
  },
  listReports() {
    return prisma.report.findMany({
      include: {
        reporter: true,
        reviewer: true,
        post: {
          include: {
            author: true,
            project: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  },
  updateReportStatus(reportId: string, status: "pending" | "reviewed" | "dismissed", reviewerId: string) {
    return prisma.report.update({
      where: { id: reportId },
      data: {
        status,
        reviewedAt: status === "pending" ? null : new Date(),
        reviewedBy: status === "pending" ? null : reviewerId,
      },
    });
  },
  listModerationPosts() {
    return prisma.post.findMany({
      include: {
        author: true,
        project: true,
        reports: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  },
};
