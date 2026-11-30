import { cache } from "react";
import { prisma } from "@/lib/db";
import { PublishStatus, ModerationStatus } from "@prisma/client";

const publishedWhere = {
  publishStatus: PublishStatus.PUBLISHED,
  moderationStatus: ModerationStatus.APPROVED,
};

const cardInclude = {
  categories: { include: { category: true } },
} as const;

export async function listPublishedVideos(opts?: {
  categorySlug?: string;
  q?: string;
  take?: number;
  order?: "recent" | "trending";
  /** Lighter include for grids/cards (skips keywords + source). */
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

export const getPublishedVideo = cache(async (slug: string) => {
  return prisma.video.findFirst({
    where: { slug, ...publishedWhere },
    include: {
      categories: { include: { category: true } },
      keywords: { include: { keyword: true } },
      source: true,
    },
  });
});

export async function relatedVideos(videoId: string, categoryIds: string[], take = 4) {
  return prisma.video.findMany({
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
  });
}

export const getCategory = cache(async (slug: string) => {
  return prisma.category.findFirst({
    where: { slug, isPublished: true },
  });
});

export async function listCategories() {
  return prisma.category.findMany({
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
  });
}
