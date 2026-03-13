import { UserRole } from "@prisma/client";
import { parseEmailList } from "@/lib/utils";

export function resolveRoleFromEmail(email?: string | null): UserRole {
  const normalized = email?.trim().toLowerCase();

  if (!normalized) {
    return UserRole.student;
  }

  const adminEmails = parseEmailList(process.env.ADMIN_EMAILS);
  if (adminEmails.has(normalized)) {
    return UserRole.admin;
  }

  const teacherEmails = parseEmailList(process.env.TEACHER_EMAILS);
  if (teacherEmails.has(normalized)) {
    return UserRole.teacher;
  }

  return UserRole.student;
}

export function canModerate(role: UserRole) {
  return role === UserRole.teacher || role === UserRole.admin;
}
