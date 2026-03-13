import { prisma } from "@/lib/db/prisma";

export const userRepository = {
  findById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      include: {
        posts: {
          where: { deletedAt: null },
          include: {
            project: true,
            author: true,
            likes: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  },
  findByUsername(username: string) {
    return prisma.user.findUnique({
      where: { username },
      include: {
        posts: {
          where: { deletedAt: null },
          include: {
            project: true,
            author: true,
            likes: true,
          },
          orderBy: { createdAt: "desc" },
        },
        projectMembers: {
          include: {
            project: true,
          },
        },
      },
    });
  },
};
