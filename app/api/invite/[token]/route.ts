import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { projectService } from "@/lib/services/project-service";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const session = await auth();
  const { token } = await params;

  if (!session?.user) {
    return NextResponse.redirect(new URL("/login", process.env.AUTH_URL));
  }

  const project = await projectService.joinFromInvite({
    token,
    userId: session.user.id,
  });

  return NextResponse.redirect(new URL(`/project/${project.id}`, process.env.AUTH_URL));
}
