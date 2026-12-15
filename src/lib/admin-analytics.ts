import { prisma } from "@/lib/prisma";

export interface AdminAnalyticsSnapshot {
  kpis: {
    totalUsers: number;
    totalVideos: number;
    totalViews: number;
    totalLikes: number;
    totalDislikes: number;
    totalComments: number;
    totalSubscriptions: number;
    engagementRate: number;
  };
  dailyUploads: { key: string; label: string; count: number }[];
  categoryStats: {
    category: string;
    videos: number;
    views: number;
    likes: number;
  }[];
  topVideos: {
    id: string;
    title: string;
    category: string;
    creator: string;
    views: number;
    likes: number;
    dislikes: number;
    comments: number;
  }[];
  topCreators: {
    id: string;
    name: string;
    username: string | null;
    videos: number;
    subscribers: number;
    totalViews: number;
  }[];
  recentComments: {
    id: string;
    content: string;
    author: string;
    videoTitle: string;
    createdAt: string;
  }[];
  users: {
    id: string;
    name: string;
    username: string | null;
    email: string;
    role: string;
    videosCount: number;
    createdAt: string;
  }[];
}

export async function getAdminAnalyticsSnapshot(): Promise<AdminAnalyticsSnapshot> {
  const now = new Date();
  const dayKeys: { key: string; label: string }[] = [];
  const dailyMap = new Map<string, number>();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i),
    );
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", {
      weekday: "short",
      timeZone: "UTC",
    });
    dailyMap.set(key, 0);
    dayKeys.push({ key, label });
  }

  const sevenDaysAgoUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6),
  );

  const [
    totalUsers,
    totalVideos,
    viewsAgg,
    totalLikes,
    totalDislikes,
    totalComments,
    totalSubscriptions,
    recentUploads,
    categoryGroups,
    likedVideosForCategories,
    topVideosRaw,
    topCreatorGroups,
    recentCommentsRaw,
    recentUsersRaw,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.video.count(),
    prisma.video.aggregate({ _sum: { views: true } }),
    prisma.videoLike.count({ where: { isDislike: false } }),
    prisma.videoLike.count({ where: { isDislike: true } }),
    prisma.comment.count(),
    prisma.subscription.count(),
    prisma.video.findMany({
      where: { createdAt: { gte: sevenDaysAgoUtc } },
      select: { createdAt: true },
    }),
    prisma.video.groupBy({
      by: ["category"],
      _count: { _all: true },
      _sum: { views: true },
    }),
    prisma.video.findMany({
      where: { likes: { some: { isDislike: false } } },
      select: {
        category: true,
        _count: { select: { likes: { where: { isDislike: false } } } },
      },
      take: 500,
    }),
    prisma.video.findMany({
      orderBy: [{ views: "desc" }, { createdAt: "desc" }],
      take: 8,
      select: {
        id: true,
        title: true,
        category: true,
        views: true,
        user: { select: { name: true } },
        _count: {
          select: {
            comments: true,
            likes: { where: { isDislike: false } },
          },
        },
      },
    }),
    prisma.video.groupBy({
      by: ["userId"],
      _count: { _all: true },
      _sum: { views: true },
      orderBy: { _sum: { views: "desc" } },
      take: 6,
    }),
    prisma.comment.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        content: true,
        createdAt: true,
        user: { select: { name: true, username: true } },
        video: { select: { title: true } },
      },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { videos: true } },
      },
    }),
  ]);

  const topVideoIds = topVideosRaw.map((v) => v.id);
  const topCreatorIds = topCreatorGroups.map((g) => g.userId);

  const [topVideoDislikes, topCreatorUsers] = await Promise.all([
    topVideoIds.length > 0
      ? prisma.videoLike.groupBy({
          by: ["videoId"],
          where: { videoId: { in: topVideoIds }, isDislike: true },
          _count: { _all: true },
        })
      : Promise.resolve([]),
    topCreatorIds.length > 0
      ? prisma.user.findMany({
          where: { id: { in: topCreatorIds } },
          select: {
            id: true,
            name: true,
            username: true,
            _count: { select: { subscribers: true } },
          },
        })
      : Promise.resolve([]),
  ]);

  const totalViews = viewsAgg._sum.views ?? 0;
  const totalInteractions = totalLikes + totalDislikes + totalComments;
  const engagementRate =
    totalViews > 0
      ? Number(((totalInteractions / totalViews) * 100).toFixed(1))
      : 0;

  for (const v of recentUploads) {
    const key = v.createdAt.toISOString().slice(0, 10);
    if (dailyMap.has(key)) {
      dailyMap.set(key, (dailyMap.get(key) ?? 0) + 1);
    }
  }
  const dailyUploads = dayKeys.map(({ key, label }) => ({
    key,
    label,
    count: dailyMap.get(key) ?? 0,
  }));

  const categoryLikesMap = new Map<string, number>();
  for (const v of likedVideosForCategories) {
    categoryLikesMap.set(
      v.category,
      (categoryLikesMap.get(v.category) ?? 0) + v._count.likes,
    );
  }

  const categoryStats = categoryGroups
    .map((g) => ({
      category: g.category,
      videos: g._count._all,
      views: g._sum.views ?? 0,
      likes: categoryLikesMap.get(g.category) ?? 0,
    }))
    .sort((a, b) => b.views - a.views || b.videos - a.videos);

  const dislikeMap = new Map(
    topVideoDislikes.map((d) => [d.videoId, d._count._all]),
  );

  const topVideos = topVideosRaw.map((v) => ({
    id: v.id,
    title: v.title,
    category: v.category,
    creator: v.user.name,
    views: v.views,
    likes: v._count.likes,
    dislikes: dislikeMap.get(v.id) ?? 0,
    comments: v._count.comments,
  }));

  const creatorUserMap = new Map(topCreatorUsers.map((u) => [u.id, u]));
  const topCreators = topCreatorGroups
    .map((g) => {
      const user = creatorUserMap.get(g.userId);
      if (!user) return null;
      return {
        id: user.id,
        name: user.name,
        username: user.username,
        videos: g._count._all,
        subscribers: user._count.subscribers,
        totalViews: g._sum.views ?? 0,
      };
    })
    .filter((c): c is NonNullable<typeof c> => c !== null)
    .sort(
      (a, b) => b.totalViews - a.totalViews || b.subscribers - a.subscribers,
    );

  const recentComments = recentCommentsRaw.map((c) => ({
    id: c.id,
    content: c.content,
    author: c.user.username ? `@${c.user.username}` : c.user.name,
    videoTitle: c.video.title,
    createdAt: c.createdAt.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }),
  }));

  const users = recentUsersRaw.map((u) => ({
    id: u.id,
    name: u.name,
    username: u.username,
    email: u.email,
    role: u.role,
    videosCount: u._count.videos,
    createdAt: u.createdAt.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }),
  }));

  return {
    kpis: {
      totalUsers,
      totalVideos,
      totalViews,
      totalLikes,
      totalDislikes,
      totalComments,
      totalSubscriptions,
      engagementRate,
    },
    dailyUploads,
    categoryStats,
    topVideos,
    topCreators,
    recentComments,
    users,
  };
}
