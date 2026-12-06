import { cache } from "react";
import { prisma, readDb, type DbReadResult } from "@/lib/db";
import { PublishStatus, ModerationStatus } from "@prisma/client";

const publishedWhere = {
  publishStatus: PublishStatus.PUBLISHED,
  moderationStatus: ModerationStatus.APPROVED,
};

const cardInclude = {
  categories: { include: { category: true } },
} as const;

export type PublishedVideoCard = Awaited<
  ReturnType<typeof listPublishedVideosResult>
> extends DbReadResult<infer T>
  ? T extends (infer U)[]
    ? U
    : never
  : never;

async function queryPublishedVideos(opts?: {
  categorySlug?: string;
  q?: string;
  take?: number;
  order?: "recent" | "trending";
  cardsOnly?: boolean;
}) {
  const take = opts?.take ?? 24;
  return prisma.video.findMany({
    where: {
      ...publishedWhere,
      ...(opts?.categorySlug
        ? { categories: { some: { category: { slug: opts.categorySlug } } } }
        : {}),
      ...(opts?.q
        ? {
            OR: [
              { title: { contains: opts.q, mode: "insensitive" } },
              { description: { contains: opts.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: opts?.cardsOnly
      ? cardInclude
      : {
          categories: { include: { category: true } },
          keywords: { include: { keyword: true } },
          source: true,
        },
    orderBy:
      opts?.order === "trending"
        ? [{ trendingScore: "desc" }, { publishedAt: "desc" }]
        : [{ publishedAt: "desc" }, { title: "asc" }],
    take,
  });
}

export async function listPublishedVideosResult(opts?: {
  categorySlug?: string;
  q?: string;
  take?: number;
  order?: "recent" | "trending";
  cardsOnly?: boolean;
}) {
  return readDb(() => queryPublishedVideos(opts));
}

export async function listPublishedVideos(opts?: {
  categorySlug?: string;
  q?: string;
  take?: number;
  order?: "recent" | "trending";
  cardsOnly?: boolean;
}) {
  const result = await listPublishedVideosResult(opts);
  return result.status === "ok" ? result.data : [];
}

/** Published + approved + non-demo titles eligible for production sitemaps / indexation. */
export async function listIndexableVideosResult(opts?: { take?: number }) {
  return readDb(() =>
    prisma.video.findMany({
      where: {
        ...publishedWhere,
        isDemo: false,
        // Belt-and-suspenders: demo fixture media stays out of sitemaps even if isDemo were cleared incorrectly.
        NOT: {
          OR: [
            { streamUrl: { startsWith: "/media/demo/" } },
            { thumbnailUrl: { startsWith: "/media/demo/" } },
            { posterUrl: { startsWith: "/media/demo/" } },
          ],
        },
      },
      select: {
        slug: true,
        title: true,
        description: true,
        thumbnailUrl: true,
        durationSeconds: true,
        publishedAt: true,
        updatedAt: true,
        streamUrl: true,
      },
      orderBy: [{ publishedAt: "desc" }, { title: "asc" }],
      take: opts?.take ?? 500,
    }),
  );
}

/** Convenience fallback for non-critical catalog UI; sitemap callers must use the result form. */
export async function listIndexableVideos(opts?: { take?: number }) {
  const result = await listIndexableVideosResult(opts);
  return result.status === "ok" ? result.data : [];
}

async function queryPublishedVideo(slug: string) {
  return prisma.video.findFirst({
    where: { slug, ...publishedWhere },
    include: {
      categories: { include: { category: true } },
      keywords: { include: { keyword: true } },
      source: true,
    },
  });
}

export const getPublishedVideoResult = cache(async (slug: string) => {
  return readDb(() => queryPublishedVideo(slug));
});

/** Prefer `getPublishedVideoResult` when UX must distinguish outage vs missing. */
export const getPublishedVideo = cache(async (slug: string) => {
  const result = await getPublishedVideoResult(slug);
  return result.status === "ok" ? result.data : null;
});

export async function relatedVideosResult(
  videoId: string,
  categoryIds: string[],
  take = 4,
) {
  return readDb(() =>
    prisma.video.findMany({
      where: {
        ...publishedWhere,
        id: { not: videoId },
        categories: { some: { categoryId: { in: categoryIds } } },
      },
      include: {
        categories: { include: { category: true } },
      },
      orderBy: [{ trendingScore: "desc" }, { publishedAt: "desc" }],
      take,
    }),
  );
}

/** Prefer `relatedVideosResult` when UX must distinguish outage vs empty related. */
export async function relatedVideos(videoId: string, categoryIds: string[], take = 4) {
  const result = await relatedVideosResult(videoId, categoryIds, take);
  return result.status === "ok" ? result.data : [];
}

export const getCategoryResult = cache(async (slug: string) => {
  return readDb(() =>
    prisma.category.findFirst({
      where: { slug, isPublished: true },
    }),
  );
});

/** Prefer `getCategoryResult` when UX must distinguish outage vs missing category. */
export const getCategory = cache(async (slug: string) => {
  const result = await getCategoryResult(slug);
  return result.status === "ok" ? result.data : null;
});

export async function listCategoriesResult() {
  return readDb(() =>
    prisma.category.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: {
            videos: {
              where: { video: publishedWhere },
            },
          },
        },
      },
    }),
  );
}

export async function listCategories() {
  const result = await listCategoriesResult();
  return result.status === "ok" ? result.data : [];
}
