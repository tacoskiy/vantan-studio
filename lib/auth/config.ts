import { PrismaAdapter } from "@auth/prisma-adapter";
import { UserRole } from "@prisma/client";
import type { NextAuthConfig } from "next-auth";
import NextAuth from "next-auth";
import Slack from "next-auth/providers/slack";
import { prisma } from "@/lib/db/prisma";
import { resolveRoleFromEmail } from "@/lib/auth/roles";

type SlackProfile = {
  sub?: string;
  email?: string;
  name?: string;
  picture?: string;
  "https://slack.com/team_id"?: string;
  "https://slack.com/user_id"?: string;
  user?: {
    id?: string;
    team_id?: string;
    email?: string;
    name?: string;
    image_512?: string;
  };
  team?: {
    id?: string;
  };
};

function buildUsername(name?: string | null, email?: string | null) {
  const base =
    email?.split("@")[0] ??
    name?.trim().toLowerCase().replace(/\s+/g, "-") ??
    `user-${Date.now()}`;

  return base.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 32);
}

async function findUserByEmail(email?: string | null) {
  if (!email) {
    return null;
  }

  return prisma.user.findUnique({
    where: { email },
  });
}

export const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(prisma) as NextAuthConfig["adapter"],
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Slack({
      clientId: process.env.SLACK_CLIENT_ID,
      clientSecret: process.env.SLACK_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    async signIn({ user, profile }) {
      const slackProfile = profile as SlackProfile | undefined;
      const slackTeamId =
        slackProfile?.["https://slack.com/team_id"] ??
        slackProfile?.team?.id ??
        slackProfile?.user?.team_id;
      const slackUserId =
        slackProfile?.["https://slack.com/user_id"] ??
        slackProfile?.sub ??
        slackProfile?.user?.id;
      const email = user.email ?? slackProfile?.email ?? slackProfile?.user?.email;

      if (!slackTeamId || slackTeamId !== process.env.ALLOWED_SLACK_TEAM_ID) {
        return false;
      }

      if (!email || !slackUserId) {
        return false;
      }

      const role = resolveRoleFromEmail(email);

      const existingWithUsername = await prisma.user.findFirst({
        where: {
          username: buildUsername(user.name, email),
          email: { not: email },
        },
      });

      const username = existingWithUsername
        ? `${buildUsername(user.name, email)}-${slackUserId.toLowerCase()}`
        : buildUsername(user.name, email);

      await prisma.user.upsert({
        where: { email },
        update: {
          name: user.name ?? slackProfile?.name ?? slackProfile?.user?.name ?? "Slack User",
          avatar: user.image ?? slackProfile?.picture ?? slackProfile?.user?.image_512,
          slackUserId,
          slackTeamId,
          role,
          username,
        },
        create: {
          email,
          name: user.name ?? slackProfile?.name ?? slackProfile?.user?.name ?? "Slack User",
          avatar: user.image ?? slackProfile?.picture ?? slackProfile?.user?.image_512,
          slackUserId,
          slackTeamId,
          role,
          username,
        },
      });

      return true;
    },
    async jwt({ token, user }) {
      const dbUser = await findUserByEmail(token.email ?? user?.email);

      if (dbUser) {
        token.id = dbUser.id;
        token.role = dbUser.role;
        token.username = dbUser.username;
        token.slackUserId = dbUser.slackUserId;
        token.slackTeamId = dbUser.slackTeamId;
      } else {
        token.role = UserRole.student;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id);
        session.user.role = token.role as UserRole;
        session.user.username = String(token.username);
        session.user.slackUserId = String(token.slackUserId);
        session.user.slackTeamId = String(token.slackTeamId);
      }

      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
