import { PrismaClient, PublishStatus, ModerationStatus, RightsStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@callum.local";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMeNow1!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash, role: "ADMIN" },
    create: {
      email: adminEmail,
      passwordHash,
      name: "Site Admin",
      role: "ADMIN",
    },
  });

  const categories = [
    {
      slug: "editorial",
      name: "Editorial",
      description: "Curated adult titles with a quieter, filmic tone.",
      seoTitle: "Editorial adult video | Callum",
      seoDescription: "Browse editorial adult video selections. Demo catalog for the Callum discovery MVP.",
      sortOrder: 1,
    },
    {
      slug: "studio",
      name: "Studio",
      description: "Studio-led productions with clear rights metadata.",
      seoTitle: "Studio adult video | Callum",
      seoDescription: "Studio adult titles in the Callum demo catalog.",
      sortOrder: 2,
    },
    {
      slug: "independent",
      name: "Independent",
      description: "Independent creators and boutique labels.",
      seoTitle: "Independent adult video | Callum",
      seoDescription: "Independent adult titles in the Callum demo catalog.",
      sortOrder: 3,
    },
    {
      slug: "archive",
      name: "Archive",
      description: "Older releases kept for discovery testing.",
      seoTitle: "Archive adult video | Callum",
      seoDescription: "Archive adult titles in the Callum demo catalog.",
      sortOrder: 4,
    },
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
  }

  const keywords = [
    { slug: "slow-burn", label: "Slow burn" },
    { slug: "dialogue", label: "Dialogue" },
    { slug: "natural-light", label: "Natural light" },
    { slug: "short-form", label: "Short form" },
    { slug: "long-form", label: "Long form" },
  ];

  for (const k of keywords) {
    await prisma.keyword.upsert({
      where: { slug: k.slug },
      update: k,
      create: k,
    });
  }

  const source = await prisma.source.upsert({
    where: { slug: "callum-demo-library" },
    update: {
      name: "Callum Demo Library",
      notes: "Synthetic demo source. Not a live scrape. Rights placeholders only.",
      isTrusted: true,
    },
    create: {
      name: "Callum Demo Library",
      slug: "callum-demo-library",
      websiteUrl: "https://example.com",
      notes: "Synthetic demo source. Not a live scrape. Rights placeholders only.",
      isTrusted: true,
    },
  });

  const catMap = Object.fromEntries(
    (await prisma.category.findMany()).map((c) => [c.slug, c.id]),
  );
  const kwMap = Object.fromEntries(
    (await prisma.keyword.findMany()).map((k) => [k.slug, k.id]),
  );

  const videos = [
    {
      slug: "amber-room-study",
      title: "Amber Room Study",
      description:
        "Demo title. Soft interior light, measured pacing. Synthetic catalog entry for layout and SEO testing.",
      durationSeconds: 842,
      thumbnailUrl: "/media/demo/amber-room.svg",
      posterUrl: "/media/demo/amber-room.svg",
      trendingScore: 40,
      categories: ["editorial", "independent"],
      keywords: ["slow-burn", "natural-light", "long-form"],
    },
    {
      slug: "north-window",
      title: "North Window",
      description:
        "Demo title. Cool daylight study with restrained framing. Synthetic catalog entry.",
      durationSeconds: 615,
      thumbnailUrl: "/media/demo/north-window.svg",
      posterUrl: "/media/demo/north-window.svg",
      trendingScore: 36,
      categories: ["editorial"],
      keywords: ["natural-light", "dialogue"],
    },
    {
      slug: "steel-cut-rehearsal",
      title: "Steel Cut Rehearsal",
      description:
        "Demo title. Studio rehearsal atmosphere. Synthetic catalog entry for rights and moderation fields.",
      durationSeconds: 1204,
      thumbnailUrl: "/media/demo/steel-cut.svg",
      posterUrl: "/media/demo/steel-cut.svg",
      trendingScore: 28,
      categories: ["studio"],
      keywords: ["dialogue", "long-form"],
    },
    {
      slug: "quiet-corridor",
      title: "Quiet Corridor",
      description:
        "Demo title. Short independent piece. Synthetic catalog entry.",
      durationSeconds: 318,
      thumbnailUrl: "/media/demo/quiet-corridor.svg",
      posterUrl: "/media/demo/quiet-corridor.svg",
      trendingScore: 22,
      categories: ["independent"],
      keywords: ["short-form", "slow-burn"],
    },
    {
      slug: "folio-seven",
      title: "Folio Seven",
      description:
        "Demo title. Archive folio used for browse and filter testing. Synthetic catalog entry.",
      durationSeconds: 540,
      thumbnailUrl: "/media/demo/folio-seven.svg",
      posterUrl: "/media/demo/folio-seven.svg",
      trendingScore: 18,
      categories: ["archive", "editorial"],
      keywords: ["natural-light"],
    },
    {
      slug: "ledger-take-three",
      title: "Ledger Take Three",
      description:
        "Demo title. Studio take with placeholder stream URL. Synthetic catalog entry.",
      durationSeconds: 976,
      thumbnailUrl: "/media/demo/ledger.svg",
      posterUrl: "/media/demo/ledger.svg",
      trendingScore: 31,
      categories: ["studio"],
      keywords: ["dialogue", "long-form"],
    },
    {
      slug: "linen-hour",
      title: "Linen Hour",
      description:
        "Demo title. Soft textile palette for thumbnail contrast testing. Synthetic catalog entry.",
      durationSeconds: 702,
      thumbnailUrl: "/media/demo/linen-hour.svg",
      posterUrl: "/media/demo/linen-hour.svg",
      trendingScore: 25,
      categories: ["editorial", "independent"],
      keywords: ["slow-burn", "natural-light"],
    },
    {
      slug: "dockside-draft",
      title: "Dockside Draft",
      description:
        "Demo title. Archive draft used for related-video linking. Synthetic catalog entry.",
      durationSeconds: 468,
      thumbnailUrl: "/media/demo/dockside.svg",
      posterUrl: "/media/demo/dockside.svg",
      trendingScore: 14,
      categories: ["archive"],
      keywords: ["short-form"],
    },
  ];

  for (const v of videos) {
    const { categories: catSlugs, keywords: kwSlugs, ...rest } = v;
    const video = await prisma.video.upsert({
      where: { slug: rest.slug },
      update: {
        ...rest,
        isDemo: true,
        publishStatus: PublishStatus.PUBLISHED,
        moderationStatus: ModerationStatus.APPROVED,
        rightsStatus: RightsStatus.CLEARED,
        rightsNotes: "Demo clearance placeholder. Not a real rights grant.",
        ageVerifiedClaim: true,
        consentDocumented: true,
        publishedAt: new Date("2026-01-15T12:00:00Z"),
        seoTitle: `${rest.title} | Callum demo`,
        seoDescription: rest.description,
        canonicalPath: `/video/${rest.slug}`,
        sourceId: source.id,
      },
      create: {
        ...rest,
        isDemo: true,
        publishStatus: PublishStatus.PUBLISHED,
        moderationStatus: ModerationStatus.APPROVED,
        rightsStatus: RightsStatus.CLEARED,
        rightsNotes: "Demo clearance placeholder. Not a real rights grant.",
        ageVerifiedClaim: true,
        consentDocumented: true,
        publishedAt: new Date("2026-01-15T12:00:00Z"),
        seoTitle: `${rest.title} | Callum demo`,
        seoDescription: rest.description,
        canonicalPath: `/video/${rest.slug}`,
        sourceId: source.id,
      },
    });

    await prisma.videoCategory.deleteMany({ where: { videoId: video.id } });
    await prisma.videoKeyword.deleteMany({ where: { videoId: video.id } });

    for (const slug of catSlugs) {
      await prisma.videoCategory.create({
        data: { videoId: video.id, categoryId: catMap[slug] },
      });
    }
    for (const slug of kwSlugs) {
      await prisma.videoKeyword.create({
        data: { videoId: video.id, keywordId: kwMap[slug] },
      });
    }
  }

  const draft = await prisma.video.upsert({
    where: { slug: "pending-velvet-cut" },
    update: {},
    create: {
      slug: "pending-velvet-cut",
      title: "Pending Velvet Cut",
      description: "Demo draft in the publishing queue. Not publicly listed.",
      durationSeconds: 400,
      thumbnailUrl: "/media/demo/velvet.svg",
      isDemo: true,
      publishStatus: PublishStatus.QUEUED,
      moderationStatus: ModerationStatus.PENDING,
      rightsStatus: RightsStatus.UNKNOWN,
      sourceId: source.id,
    },
  });

  await prisma.publishQueueItem.deleteMany({ where: { videoId: draft.id } });
  await prisma.publishQueueItem.create({
    data: {
      videoId: draft.id,
      status: PublishStatus.QUEUED,
      scheduledAt: new Date("2026-12-01T10:00:00Z"),
      notes: "Waiting on rights notes before publish.",
      createdBy: admin.id,
    },
  });

  await prisma.adSlot.upsert({
    where: { slug: "home-inline-partner" },
    update: {
      name: "Home inline partner",
      placement: "HOME_INLINE",
      isActive: true,
      partnerName: "Partner placeholder",
      isPlaceholder: true,
      notes: "Candy.ai-style interactive ads deferred. Slot only for Milestone 1.",
    },
    create: {
      slug: "home-inline-partner",
      name: "Home inline partner",
      placement: "HOME_INLINE",
      isActive: true,
      partnerName: "Partner placeholder",
      isPlaceholder: true,
      notes: "Candy.ai-style interactive ads deferred. Slot only for Milestone 1.",
    },
  });

  await prisma.adSlot.upsert({
    where: { slug: "video-sidebar-partner" },
    update: {
      name: "Video sidebar partner",
      placement: "VIDEO_SIDEBAR",
      isActive: true,
      isPlaceholder: true,
    },
    create: {
      slug: "video-sidebar-partner",
      name: "Video sidebar partner",
      placement: "VIDEO_SIDEBAR",
      isActive: true,
      isPlaceholder: true,
    },
  });

  console.log("Seed complete. Demo catalog + admin user ready.");
  console.log(`Admin login: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
