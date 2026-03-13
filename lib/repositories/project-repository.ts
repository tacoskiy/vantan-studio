import { prisma } from "@/lib/db/prisma";

export const projectRepository = {
  create(data: {
    name: string;
    description: string;
    thumbnail?: string | null;
    ownerId: string;
  }) {
    return prisma.project.create({
      data: {
        ...data,
        members: {
          create: {
            userId: data.ownerId,
            role: "owner",
          },
        },
      },
    });
  },
  findById(projectId: string, viewerId?: string) {
    return prisma.project.findUnique({
      where: { id: projectId },
      include: {
        owner: true,
        members: {
          include: {
            user: true,
          },
          orderBy: { createdAt: "asc" },
        },
        posts: {
          where: { deletedAt: null },
          include: {
            author: true,
            likes: true,
            project: true,
            _count: {
              select: {
                comments: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        userStates: viewerId
          ? {
              where: { userId: viewerId },
            }
          : false,
      },
    });
  },
  listFeatured(limit = 3) {
    return prisma.project.findMany({
      take: limit,
      include: {
        owner: true,
        posts: {
          where: { deletedAt: null },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        members: {
          include: { user: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });
  },
  listForUser(userId: string) {
    return prisma.projectMember.findMany({
      where: { userId },
      include: {
        project: {
          include: {
            posts: {
              where: { deletedAt: null },
              orderBy: { createdAt: "desc" },
              take: 1,
            },
            userStates: {
              where: { userId },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  },
  createInvite(projectId: string, token: string, createdBy: string, expiresAt: Date) {
    return prisma.projectInvite.create({
      data: {
        projectId,
        token,
        createdBy,
        expiresAt,
      },
    });
  },
  findInviteByToken(token: string) {
    return prisma.projectInvite.findUnique({
      where: { token },
      include: {
        project: true,
      },
    });
  },
  addMember(projectId: string, userId: string) {
    return prisma.projectMember.upsert({
      where: {
        projectId_userId: {
          projectId,
          userId,
        },
      },
      update: {},
      create: {
        projectId,
        userId,
      },
    });
  },
  upsertLastSeen(userId: string, projectId: string) {
    return prisma.userProjectState.upsert({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
      update: {
        lastSeenAt: new Date(),
      },
      create: {
        userId,
        projectId,
        lastSeenAt: new Date(),
      },
    });
  },
};
