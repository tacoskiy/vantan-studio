import { projectService } from "@/lib/services/project-service";
import { postService } from "@/lib/services/post-service";

export const homeService = {
  async getLoggedInHome(userId: string) {
    const [myProjects, globalTimeline] = await Promise.all([
      projectService.getMyProjects(userId),
      postService.getHomeTimeline(),
    ]);

    return {
      myProjects: myProjects.map((membership) => {
        const latestPost = membership.project.posts[0] ?? null;
        const lastSeenAt = membership.project.userStates[0]?.lastSeenAt;
        const hasUnread = latestPost ? !lastSeenAt || latestPost.createdAt > lastSeenAt : false;

        return {
          membershipRole: membership.role,
          ...membership.project,
          latestPost,
          hasUnread,
        };
      }),
      globalTimeline,
    };
  },
  async getPublicHome() {
    const [featuredProjects, latestPosts] = await Promise.all([
      projectService.getFeaturedProjects(),
      postService.getLatestPosts(6),
    ]);

    return {
      featuredProjects,
      latestPosts,
    };
  },
};
