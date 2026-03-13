import { PrismaClient, ProjectMemberRole, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const teamId = process.env.ALLOWED_SLACK_TEAM_ID ?? "seed-team";

  const demoUser = await prisma.user.upsert({
    where: { email: "student@example.com" },
    update: {},
    create: {
      slackUserId: "U_DEMO_STUDENT",
      slackTeamId: teamId,
      email: "student@example.com",
      name: "Demo Student",
      username: "demo-student",
      bio: "制作ログを毎日積み上げるためのデモアカウントです。",
      role: UserRole.student,
    },
  });

  const teacher = await prisma.user.upsert({
    where: { email: "teacher@example.com" },
    update: {},
    create: {
      slackUserId: "U_DEMO_TEACHER",
      slackTeamId: teamId,
      email: "teacher@example.com",
      name: "Demo Teacher",
      username: "demo-teacher",
      role: UserRole.teacher,
    },
  });

  const project = await prisma.project.upsert({
    where: { id: "seed-project-1" },
    update: {},
    create: {
      id: "seed-project-1",
      name: "Campus Visual Archive",
      description: "学内の制作風景をアーカイブするためのサンプルプロジェクトです。",
      ownerId: demoUser.id,
    },
  });

  await prisma.projectMember.upsert({
    where: {
      projectId_userId: {
        projectId: project.id,
        userId: demoUser.id,
      },
    },
    update: {},
    create: {
      projectId: project.id,
      userId: demoUser.id,
      role: ProjectMemberRole.owner,
    },
  });

  await prisma.projectMember.upsert({
    where: {
      projectId_userId: {
        projectId: project.id,
        userId: teacher.id,
      },
    },
    update: {},
    create: {
      projectId: project.id,
      userId: teacher.id,
      role: ProjectMemberRole.member,
    },
  });

  const post = await prisma.post.upsert({
    where: { id: "seed-post-1" },
    update: {},
    create: {
      id: "seed-post-1",
      authorId: demoUser.id,
      projectId: project.id,
      title: "展示用のトップ画面ラフを更新",
      text: "展示用トップ画面のスクリーンショットです。情報整理とCTAの位置を調整しました。",
      imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
      contentMd: "## 今日やったこと\n\n- ヒーローの情報設計を調整\n- CTA を上部へ移動\n- 配色を学校らしいトーンに寄せた",
    },
  });

  await prisma.userProjectState.upsert({
    where: {
      userId_projectId: {
        userId: demoUser.id,
        projectId: project.id,
      },
    },
    update: {},
    create: {
      userId: demoUser.id,
      projectId: project.id,
      lastSeenAt: new Date(post.createdAt.getTime() - 1000 * 60 * 60),
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
