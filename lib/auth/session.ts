import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { auth } from "@/lib/auth/config";
import { canModerate } from "@/lib/auth/roles";

export async function getCurrentSession() {
  return auth();
}

export async function requireUser() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return session.user;
}

export async function requireModerationRole() {
  const user = await requireUser();

  if (!canModerate(user.role)) {
    redirect("/home");
  }

  return user;
}

export function isLoggedInRole(role?: UserRole) {
  return role === UserRole.student || role === UserRole.teacher || role === UserRole.admin;
}
