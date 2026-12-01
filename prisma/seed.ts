import { PrismaClient, PublishStatus, ModerationStatus, RightsStatus } from "@prisma/client";
import { ensureAdminUser } from "./admin-bootstrap";

const prisma = new PrismaClient();

async function main() {
  // Secure explicit admin init only — no hardcoded email/password fallbacks.
  // Existing users: passwordHash and role are never overwritten by demo seeding.
  const admin = await ensureAdminUser(
    {
      ADMIN_EMAIL: process.env.ADMIN_EMAIL,
      ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    },
    {
      findByEmail: (email) =>
        prisma.user.findUnique({
          where: { email },
          select: { id: true, email: true, passwordHash: true, role: true },
        }),
      createAdmin: (input) =>
        prisma.user.create({
          data: input,
          select: { id: true, email: true, passwordHash: true, role: true },
        }),
    },
  );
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

  const prohibited = [
    {
      pattern: "underage",
      label: "Minor-related term",
      severity: "block",
      notes: "Hard block for catalog intake.",
    },
    {
      pattern: "nonconsensual",
      label: "Non-consent term",
      severity: "block",
      notes: "Hard block for catalog intake.",
    },
  ];

  for (const term of prohibited) {
    await prisma.prohibitedTerm.upsert({
      where: { pattern: term.pattern },
      update: term,
      create: term,
    });
  }

  const keywords = [
    {
      slug: "slow-burn",
      label: "Slow burn",
      countryCode: "us",
      searchVolume: 880,
      difficulty: 26,
      competition: 0.31,
      cpc: 0.72,
      reviewStatus: "APPROVED" as const,
      source: "demo",
      metricsMode: "demo",
    },
    {
      slug: "dialogue",
      label: "Dialogue",
      countryCode: "us",
      searchVolume: 640,
      difficulty: 22,
      competition: 0.27,
      cpc: 0.55,
      reviewStatus: "APPROVED" as const,
      source: "demo",
      metricsMode: "demo",
    },
    {
      slug: "natural-light",
      label: "Natural light",
      countryCode: "us",
      searchVolume: 710,
      difficulty: 24,
      competition: 0.25,
      cpc: 0.61,
      reviewStatus: "APPROVED" as const,
      source: "demo",
      metricsMode: "demo",
    },
    {
      slug: "short-form",
      label: "Short form",
      countryCode: "us",
      searchVolume: 1200,
      difficulty: 33,
      competition: 0.4,
      cpc: 0.8,
      reviewStatus: "APPROVED" as const,
      source: "demo",
      metricsMode: "demo",
    },
    {
      slug: "long-form",
      label: "Long form",
      countryCode: "us",
      searchVolume: 1500,
      difficulty: 36,
      competition: 0.44,
      cpc: 0.91,
      reviewStatus: "APPROVED" as const,
      source: "demo",
      metricsMode: "demo",
    },
    {
      slug: "editorial-adult-video-us",
      label: "editorial adult video",
      countryCode: "us",
      searchVolume: 2400,
      difficulty: 38,
      competition: 0.42,
      cpc: 1.2,
      reviewStatus: "PENDING" as const,
      source: "demo",
      metricsMode: "demo",
    },
    {
      slug: "studio-adult-film-us",
      label: "studio adult film",
      countryCode: "us",
      searchVolume: 1800,
      difficulty: 44,
      competition: 0.51,
      cpc: 1.05,
      reviewStatus: "PENDING" as const,
      source: "demo",
      metricsMode: "demo",
    },
    {
      slug: "independent-adult-creators-us",
      label: "independent adult creators",
      countryCode: "us",
      searchVolume: 990,
      difficulty: 29,
      competition: 0.33,
      cpc: 0.88,
      reviewStatus: "APPROVED" as const,
      source: "demo",
      metricsMode: "demo",
    },
    {
      slug: "editorial-adult-video-us-dupe",
      label: "editorial adult video",
      countryCode: "us",
      searchVolume: 2400,
      difficulty: 38,
      competition: 0.42,
      cpc: 1.2,
      reviewStatus: "PENDING" as const,
      source: "csv",
      metricsMode: "demo",
      isDuplicate: true,
    },
  ];

  for (const k of keywords) {
    await prisma.keyword.upsert({
      where: { slug: k.slug },
      update: k,
      create: k,
    });
  }

  const canonicalEditorial = await prisma.keyword.findUnique({
    where: { slug: "editorial-adult-video-us" },
  });
  const dupeEditorial = await prisma.keyword.findUnique({
    where: { slug: "editorial-adult-video-us-dupe" },
  });
  if (canonicalEditorial && dupeEditorial) {
    await prisma.keyword.update({
      where: { id: dupeEditorial.id },
      data: { isDuplicate: true, duplicateOfId: canonicalEditorial.id },
    });
  }

  const source = await prisma.source.upsert({
    where: { slug: "callum-demo-library" },
    update: {
      name: "Callum Demo Library",
      notes: "Synthetic demo source. Not a live scrape. Rights placeholders only.",
      isTrusted: true,
      connectorType: "MANUAL",
      authStatus: "DEMO",
      isDemo: true,
      requiresCommercialAuth: false,
    },
    create: {
      name: "Callum Demo Library",
      slug: "callum-demo-library",
      websiteUrl: "https://example.com",
      notes: "Synthetic demo source. Not a live scrape. Rights placeholders only.",
      isTrusted: true,
      connectorType: "MANUAL",
      authStatus: "DEMO",
      isDemo: true,
      requiresCommercialAuth: false,
    },
  });

  await prisma.source.upsert({
    where: { slug: "csv-authorized-import" },
    update: {
      name: "CSV authorized import",
      notes: "Demo-authorized CSV connector for Milestone 4. Not a scrape.",
      isTrusted: true,
      connectorType: "CSV",
      authStatus: "AUTHORIZED",
      isDemo: true,
      requiresCommercialAuth: false,
    },
    create: {
      name: "CSV authorized import",
      slug: "csv-authorized-import",
      notes: "Demo-authorized CSV connector for Milestone 4. Not a scrape.",
      isTrusted: true,
      connectorType: "CSV",
      authStatus: "AUTHORIZED",
      isDemo: true,
      requiresCommercialAuth: false,
    },
  });

  await prisma.source.upsert({
    where: { slug: "reddit-stub" },
    update: {
      name: "Reddit (stub)",
      notes:
        "Stub only. Commercial authorization and partner approval required before any live Reddit ingestion. Callum will not scrape protected sources.",
      isTrusted: false,
      connectorType: "REDDIT_STUB",
      authStatus: "PENDING_COMMERCIAL",
      isDemo: true,
      requiresCommercialAuth: true,
      websiteUrl: "https://www.reddit.com",
    },
    create: {
      name: "Reddit (stub)",
      slug: "reddit-stub",
      notes:
        "Stub only. Commercial authorization and partner approval required before any live Reddit ingestion. Callum will not scrape protected sources.",
      isTrusted: false,
      connectorType: "REDDIT_STUB",
      authStatus: "PENDING_COMMERCIAL",
      isDemo: true,
      requiresCommercialAuth: true,
      websiteUrl: "https://www.reddit.com",
    },
  });

  const catMap = Object.fromEntries(
    (await prisma.category.findMany()).map((c) => [c.slug, c.id]),
  );
  const kwMap = Object.fromEntries(
    (await prisma.keyword.findMany()).map((k) => [k.slug, k.id]),
  );

  /**
   * Short-loop demo MP4s in public/media/demo/clips are all ~4.0s.
   * Keep durationSeconds aligned with real media — never invent runtimes.
   */
  const DEMO_CLIP_DURATION_SECONDS = 4;

  const videos = [
    {
      slug: "amber-room-study",
      title: "Amber Room Study",
      description:
        "Demo title. Soft interior light, measured pacing. Synthetic catalog entry for layout and SEO testing.",
      durationSeconds: DEMO_CLIP_DURATION_SECONDS,
      thumbnailUrl: "/demo-media/midnight-brunette-video.webp",
      posterUrl: "/demo-media/midnight-brunette-video.webp",
      streamUrl: "/media/demo/clips/amber-room.mp4",
      trendingScore: 40,
      categories: ["editorial", "independent"],
      keywords: ["slow-burn", "natural-light"],
    },
    {
      slug: "north-window",
      title: "North Window",
      description:
        "Demo title. Cool daylight study with restrained framing. Synthetic catalog entry.",
      durationSeconds: DEMO_CLIP_DURATION_SECONDS,
      thumbnailUrl: "/demo-media/tailored-evening-video.webp",
      posterUrl: "/demo-media/tailored-evening-video.webp",
      streamUrl: "/media/demo/clips/north-window.mp4",
      trendingScore: 36,
      categories: ["editorial"],
      keywords: ["natural-light", "dialogue"],
    },
    {
      slug: "steel-cut-rehearsal",
      title: "Steel Cut Rehearsal",
      description:
        "Demo title. Studio rehearsal atmosphere. Synthetic catalog entry for rights and moderation fields.",
      durationSeconds: DEMO_CLIP_DURATION_SECONDS,
      thumbnailUrl: "/demo-media/rose-satin-video.webp",
      posterUrl: "/demo-media/rose-satin-video.webp",
      streamUrl: "/media/demo/clips/steel-cut.mp4",
      trendingScore: 28,
      categories: ["studio"],
      keywords: ["dialogue"],
    },
    {
      slug: "quiet-corridor",
      title: "Quiet Corridor",
      description:
        "Demo title. Short independent piece. Synthetic catalog entry.",
      durationSeconds: DEMO_CLIP_DURATION_SECONDS,
      thumbnailUrl: "/demo-media/velvet-evening-video.webp",
      posterUrl: "/demo-media/velvet-evening-video.webp",
      streamUrl: "/media/demo/clips/quiet-corridor.mp4",
      trendingScore: 22,
      categories: ["independent"],
      keywords: ["short-form", "slow-burn"],
    },
    {
      slug: "folio-seven",
      title: "Folio Seven",
      description:
        "Demo title. Archive folio used for browse and filter testing. Synthetic catalog entry.",
      durationSeconds: DEMO_CLIP_DURATION_SECONDS,
      thumbnailUrl: "/demo-media/city-night-video.webp",
      posterUrl: "/demo-media/city-night-video.webp",
      streamUrl: "/media/demo/clips/folio-seven.mp4",
      trendingScore: 18,
      categories: ["archive", "editorial"],
      keywords: ["natural-light"],
    },
    {
      slug: "ledger-take-three",
      title: "Ledger Take Three",
      description:
        "Demo title. Studio take with placeholder stream URL. Synthetic catalog entry.",
      durationSeconds: DEMO_CLIP_DURATION_SECONDS,
      thumbnailUrl: "/demo-media/rose-blazer-video.webp",
      posterUrl: "/demo-media/rose-blazer-video.webp",
      streamUrl: "/media/demo/clips/ledger.mp4",
      trendingScore: 31,
      categories: ["studio"],
      keywords: ["dialogue"],
    },
    {
      slug: "linen-hour",
      title: "Linen Hour",
      description:
        "Demo title. Soft textile palette for thumbnail contrast testing. Synthetic catalog entry.",
      durationSeconds: DEMO_CLIP_DURATION_SECONDS,
      thumbnailUrl: "/demo-media/rose-satin-video.webp",
      posterUrl: "/demo-media/rose-satin-video.webp",
      streamUrl: "/media/demo/clips/linen-hour.mp4",
      trendingScore: 25,
      categories: ["editorial", "independent"],
      keywords: ["slow-burn", "natural-light"],
    },
    {
      slug: "dockside-draft",
      title: "Dockside Draft",
      description:
        "Demo title. Archive draft used for related-video linking. Synthetic catalog entry.",
      durationSeconds: DEMO_CLIP_DURATION_SECONDS,
      thumbnailUrl: "/demo-media/city-night-video.webp",
      posterUrl: "/demo-media/city-night-video.webp",
      streamUrl: "/media/demo/clips/dockside.mp4",
      trendingScore: 14,
      categories: ["archive"],
      keywords: ["short-form"],
    },
  ];

  for (const v of videos) {
    const { categories: catSlugs, keywords: kwSlugs, ...rest } = v;
    const existing = await prisma.video.findUnique({ where: { slug: rest.slug } });

    // Never overwrite real / user-edited catalog rows.
    if (existing && !existing.isDemo) {
      continue;
    }

    const video = existing
      ? await prisma.video.update({
          where: { id: existing.id },
          // Idempotent demo sync: align media fields only; leave titles/SEO edits alone.
          data: {
            durationSeconds: rest.durationSeconds,
            streamUrl: rest.streamUrl,
            thumbnailUrl: rest.thumbnailUrl,
            posterUrl: rest.posterUrl,
            isDemo: true,
            sourceId: source.id,
          },
        })
      : await prisma.video.create({
          data: {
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

  const draftExisting = await prisma.video.findUnique({ where: { slug: "pending-velvet-cut" } });
  const draft =
    draftExisting && !draftExisting.isDemo
      ? draftExisting
      : draftExisting
        ? await prisma.video.update({
            where: { id: draftExisting.id },
            data: {
              // No real clip — omit invented duration.
              durationSeconds: null,
              publishStatus: PublishStatus.DRAFT,
              moderationStatus: ModerationStatus.PENDING,
              rightsStatus: RightsStatus.UNKNOWN,
              ageVerifiedClaim: false,
              consentDocumented: false,
              sourceId: source.id,
              isDemo: true,
            },
          })
        : await prisma.video.create({
            data: {
              slug: "pending-velvet-cut",
              title: "Pending Velvet Cut",
              description: "Demo draft awaiting moderation. Not publicly listed.",
              durationSeconds: null,
              thumbnailUrl: "/media/demo/velvet.svg",
              isDemo: true,
              publishStatus: PublishStatus.DRAFT,
              moderationStatus: ModerationStatus.PENDING,
              rightsStatus: RightsStatus.UNKNOWN,
              ageVerifiedClaim: false,
              consentDocumented: false,
              seoTitle: "Pending Velvet Cut | Callum",
              seoDescription: "Demo draft awaiting moderation gates.",
              sourceId: source.id,
            },
          });

  const readyExisting = await prisma.video.findUnique({ where: { slug: "ready-slate-cut" } });
  const ready =
    readyExisting && !readyExisting.isDemo
      ? readyExisting
      : readyExisting
        ? await prisma.video.update({
            where: { id: readyExisting.id },
            data: {
              durationSeconds: null,
              publishStatus: PublishStatus.QUEUED,
              moderationStatus: ModerationStatus.APPROVED,
              rightsStatus: RightsStatus.CLEARED,
              ageVerifiedClaim: true,
              consentDocumented: true,
              rightsNotes: "Demo clearance for scheduled publish path.",
              sourceId: source.id,
              isDemo: true,
            },
          })
        : await prisma.video.create({
            data: {
              slug: "ready-slate-cut",
              title: "Ready Slate Cut",
              description: "Eligible demo title for gated scheduled publish. Synthetic catalog entry.",
              durationSeconds: null,
              thumbnailUrl: "/media/demo/steel-cut.svg",
              isDemo: true,
              publishStatus: PublishStatus.QUEUED,
              moderationStatus: ModerationStatus.APPROVED,
              rightsStatus: RightsStatus.CLEARED,
              ageVerifiedClaim: true,
              consentDocumented: true,
              rightsNotes: "Demo clearance for scheduled publish path.",
              seoTitle: "Ready Slate Cut | Callum",
              seoDescription: "Eligible demo title waiting on the scheduled publish runner.",
              sourceId: source.id,
            },
          });

  await prisma.publishQueueItem.deleteMany({
    where: { videoId: { in: [draft.id, ready.id] } },
  });
  await prisma.publishQueueItem.create({
    data: {
      videoId: ready.id,
      status: PublishStatus.QUEUED,
      scheduledAt: new Date("2026-01-01T10:00:00Z"),
      notes: "Due scheduled demo item. Eligibility and moderation already passed.",
      createdBy: admin.id,
      eligibilityPassed: true,
      eligibilityNotes: "Eligible.",
      moderationApproved: true,
    },
  });

  await prisma.adSlot.upsert({
    where: { slug: "home-inline-partner" },
    update: {
      name: "Home inline partner",
      placement: "HOME_INLINE",
      isActive: true,
      partnerName: "Demo partner",
      headline: "Meet a demo companion",
      body: "Interactive advertising prototype. Labeled demo until approved partner creatives exist.",
      expandBody:
        "Expandable info panel for selection and product details. CTA and tracking fields are configurable in admin. Clicks are counted locally as a measurement stub.",
      ctaLabel: "Open demo CTA",
      clickUrl: "https://example.com/demo-partner",
      trackingUrl: "https://example.com/track/demo-home",
      isPlaceholder: false,
      isDemo: true,
      notes: "Milestone 2 interactive ad prototype. Demo creative only.",
    },
    create: {
      slug: "home-inline-partner",
      name: "Home inline partner",
      placement: "HOME_INLINE",
      isActive: true,
      partnerName: "Demo partner",
      headline: "Meet a demo companion",
      body: "Interactive advertising prototype. Labeled demo until approved partner creatives exist.",
      expandBody:
        "Expandable info panel for selection and product details. CTA and tracking fields are configurable in admin. Clicks are counted locally as a measurement stub.",
      ctaLabel: "Open demo CTA",
      clickUrl: "https://example.com/demo-partner",
      trackingUrl: "https://example.com/track/demo-home",
      isPlaceholder: false,
      isDemo: true,
      notes: "Milestone 2 interactive ad prototype. Demo creative only.",
    },
  });

  await prisma.adSlot.upsert({
    where: { slug: "video-sidebar-partner" },
    update: {
      name: "Video sidebar partner",
      placement: "VIDEO_SIDEBAR",
      isActive: true,
      partnerName: "Demo partner",
      headline: "Sidebar demo ad",
      body: "Compact interactive prototype for video pages.",
      expandBody: "Expanded details for the sidebar placement. Demo only.",
      ctaLabel: "Try demo",
      clickUrl: "https://example.com/demo-sidebar",
      trackingUrl: "https://example.com/track/demo-sidebar",
      isPlaceholder: false,
      isDemo: true,
    },
    create: {
      slug: "video-sidebar-partner",
      name: "Video sidebar partner",
      placement: "VIDEO_SIDEBAR",
      isActive: true,
      partnerName: "Demo partner",
      headline: "Sidebar demo ad",
      body: "Compact interactive prototype for video pages.",
      expandBody: "Expanded details for the sidebar placement. Demo only.",
      ctaLabel: "Try demo",
      clickUrl: "https://example.com/demo-sidebar",
      trackingUrl: "https://example.com/track/demo-sidebar",
      isPlaceholder: false,
      isDemo: true,
    },
  });

  await prisma.adSlot.upsert({
    where: { slug: "watch-grid-promo" },
    update: {
      name: "Watch grid promo",
      placement: "WATCH_INLINE",
      isActive: true,
      partnerName: "Demo partner",
      headline: "Watch with company",
      body: "Demo interactive ad beside the four-video grid. Labeled placeholder until partner creatives are approved.",
      expandBody:
        "Choose a demo persona vignette, read more, then follow the CTA. Click measurement increments a stub counter stored in Postgres.",
      ctaLabel: "Continue demo",
      clickUrl: "https://example.com/demo-watch",
      trackingUrl: "https://example.com/track/demo-watch",
      isPlaceholder: false,
      isDemo: true,
    },
    create: {
      slug: "watch-grid-promo",
      name: "Watch grid promo",
      placement: "WATCH_INLINE",
      isActive: true,
      partnerName: "Demo partner",
      headline: "Watch with company",
      body: "Demo interactive ad beside the four-video grid. Labeled placeholder until partner creatives are approved.",
      expandBody:
        "Choose a demo persona vignette, read more, then follow the CTA. Click measurement increments a stub counter stored in Postgres.",
      ctaLabel: "Continue demo",
      clickUrl: "https://example.com/demo-watch",
      trackingUrl: "https://example.com/track/demo-watch",
      isPlaceholder: false,
      isDemo: true,
    },
  });

  console.log("Seed complete. Demo catalog ready.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
