import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";
import { slugify } from "@/utils/slugify";
import { GUIDES } from "@/app/guides/data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://directedemocratie.fr";

  // Pages statiques avec dates de modification réelles
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date("2026-12-19"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/amendements`,
      lastModified: new Date("2026-12-19"),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/guides`,
      lastModified: new Date("2026-12-19"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...GUIDES.map((g) => ({
      url: `${baseUrl}/guides/${g.slug}`,
      lastModified: new Date(g.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/a-propos`,
      lastModified: new Date("2026-12-19"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/confidentialite`,
      lastModified: new Date("2026-06-16"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Codes de loi
  const codes = await prisma.code.findMany({
    select: { slug: true, updatedAt: true },
  });

  const codeRoutes: MetadataRoute.Sitemap = codes.map((code) => ({
    url: `${baseUrl}/${code.slug}`,
    lastModified: code.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  // Articles prioritaires : Constitution + tout article portant une proposition citoyenne active
  // (évite de diluer le budget de crawl d'un jeune domaine avec 16 000+ URLs non différenciées)
  const priorityArticles = await prisma.article.findMany({
    where: {
      OR: [
        { code: { slug: "constitution" } },
        { proposals: { some: { status: "pending" } } },
      ],
    },
    select: {
      number: true,
      updatedAt: true,
      code: { select: { slug: true } },
    },
    orderBy: { order: "asc" },
  });

  const seenUrls = new Set<string>();
  const articleRoutes: MetadataRoute.Sitemap = [];

  for (const article of priorityArticles) {
    const url = `${baseUrl}/${article.code.slug}/${slugify(article.number)}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    articleRoutes.push({
      url,
      lastModified: article.updatedAt,
      changeFrequency: "monthly",
      priority: article.code.slug === "constitution" ? 0.8 : 0.7,
    });
  }

  return [...staticRoutes, ...codeRoutes, ...articleRoutes];
}
