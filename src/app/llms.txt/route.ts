import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { slugify } from "@/utils/slugify";
import { GUIDES } from "@/app/guides/data";

export const dynamic = "force-dynamic";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://directedemocratie.fr";

export async function GET() {
  const [codes, constitutionArticles, amendedArticles] = await Promise.all([
    prisma.code.findMany({
      select: {
        name: true,
        slug: true,
        description: true,
        _count: { select: { articles: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.article.findMany({
      where: { code: { slug: "constitution" } },
      select: { number: true, title: true },
      orderBy: { order: "asc" },
    }),
    prisma.article.findMany({
      where: { proposals: { some: { status: "pending" } } },
      select: {
        number: true,
        title: true,
        code: { select: { name: true, slug: true } },
        _count: { select: { proposals: { where: { status: "pending" } } } },
      },
      orderBy: { updatedAt: "desc" },
      take: 100,
    }),
  ]);

  const lines: string[] = [
    "# Démocratie Directe",
    "",
    "> Plateforme citoyenne indépendante et open source permettant de lire les textes de loi français (Open Data LEGI), proposer des amendements argumentés et voter pour faire émerger des consensus. Démarche expérimentale et pédagogique sans valeur légale.",
    "",
    "Chaque article de loi dispose d'une version Markdown directe accessible en ajoutant `.md` à son URL (exemple : `https://directedemocratie.fr/constitution/article-1.md`).",
    "",
    "## Pages principales",
    "",
    `- [Accueil](${BASE_URL}/): présentation de la plateforme et accès aux textes de loi français.`,
    `- [Amendements citoyens](${BASE_URL}/amendements): toutes les propositions citoyennes actives classées par score.`,
    `- [Guides](${BASE_URL}/guides): fiches pédagogiques sur la démocratie directe et le droit français.`,
    `- [À propos](${BASE_URL}/a-propos): démarche citoyenne, neutralité, modération et code source open source.`,
    `- [Confidentialité](${BASE_URL}/confidentialite): politique RGPD et gestion des données personnelles.`,
    `- [Sitemap XML](${BASE_URL}/sitemap.xml): index des URLs prioritaires.`,
    "",
    "## Guides pédagogiques",
    "",
    ...GUIDES.map((g) => `- [${g.title}](${BASE_URL}/guides/${g.slug}): ${g.description}`),
    "",
    "## Codes de loi",
    "",
    ...codes.map(
      (c) =>
        `- [${c.name}](${BASE_URL}/${c.slug}): ${c.description} (${c._count.articles} articles)`
    ),
    "",
  ];

  if (amendedArticles.length > 0) {
    lines.push("## Articles amendés par la communauté", "");
    for (const a of amendedArticles) {
      const slug = slugify(a.number);
      const count = a._count.proposals;
      lines.push(
        `- [${a.code.name}, ${a.number}](${BASE_URL}/${a.code.slug}/${slug}.md): ${count} proposition${count > 1 ? "s" : ""} citoyenne${count > 1 ? "s" : ""}`
      );
    }
    lines.push("");
  }

  if (constitutionArticles.length > 0) {
    lines.push("## Constitution (Markdown)", "");
    for (const a of constitutionArticles) {
      const slug = slugify(a.number);
      const label = a.title && a.title !== a.number ? `${a.number} (${a.title})` : a.number;
      lines.push(`- [${label}](${BASE_URL}/constitution/${slug}.md)`);
    }
    lines.push("");
  }

  lines.push("## Version complète", "");
  lines.push(
    `- [llms-full.txt](${BASE_URL}/llms-full.txt): texte intégral de la Constitution et des articles amendés par la communauté, en un seul fichier Markdown.`
  );
  lines.push("");

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
