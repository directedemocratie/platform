import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { slugify } from "@/utils/slugify";
import { getLegalSource } from "@/lib/legalSources";

export const dynamic = "force-dynamic";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://directedemocratie.fr";

interface Context {
  params: Promise<{ code: string; article: string }>;
}

export async function GET(_request: Request, context: Context) {
  const { code: codeSlug, article: rawArticleSlug } = await context.params;
  const articleSlug = rawArticleSlug.replace(/\.md$/i, "");
  const cleanSlug = articleSlug.toLowerCase().replace(/^article-/, "");

  const article = await prisma.article.findFirst({
    where: {
      code: { slug: { equals: codeSlug, mode: "insensitive" } },
      OR: [
        { number: { equals: articleSlug, mode: "insensitive" } },
        { number: { equals: `Article ${cleanSlug}`, mode: "insensitive" } },
        { number: { equals: cleanSlug, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      number: true,
      title: true,
      content: true,
      updatedAt: true,
      code: { select: { name: true, slug: true } },
    },
  });

  if (!article) {
    return new NextResponse("Article non trouvé.\n", {
      status: 404,
      headers: { "Content-Type": "text/markdown; charset=utf-8" },
    });
  }

  const proposals = await prisma.proposal.findMany({
    where: { articleId: article.id, status: "pending" },
    include: { votes: { select: { value: true } } },
    orderBy: { createdAt: "desc" },
  });

  const scoredProposals = proposals
    .map((p) => ({
      content: p.content,
      justification: p.justification,
      createdBy: p.createdBy,
      createdAt: p.createdAt,
      score: p.votes.reduce((acc, v) => acc + v.value, 0),
    }))
    .sort((a, b) => b.score - a.score);

  const canonicalSlug = slugify(article.number);
  const pageUrl = `${BASE_URL}/${article.code.slug}/${canonicalSlug}`;
  const mdUrl = `${pageUrl}.md`;
  const heading =
    article.title && article.title !== article.number
      ? `${article.number} : ${article.title}`
      : article.number;

  const legalSource = getLegalSource(article.code.slug);
  const officialDate = legalSource?.lastUpdated ?? article.updatedAt.toISOString().split("T")[0];

  const lines: string[] = [
    `# ${heading}`,
    "",
    `- **Texte** : ${article.code.name}`,
    `- **Page web** : ${pageUrl}`,
    `- **Source Markdown** : ${mdUrl}`,
    `- **Dernière mise à jour du texte (source)** : ${officialDate}`,
    `- **Source officielle** : ${legalSource ? legalSource.sourceUrl : "Open Data LEGI"}`,
    "",
    "## Texte officiel",
    "",
    article.content.trim(),
    "",
  ];

  if (scoredProposals.length > 0) {
    lines.push("## Propositions citoyennes", "");
    lines.push(
      "> Note : Démocratie Directe est une simulation collaborative et pédagogique. Les amendements et votes ci-dessous n'ont aucune valeur juridique.",
      ""
    );
    for (const p of scoredProposals) {
      lines.push(`### Proposition de ${p.createdBy} (score : ${p.score >= 0 ? "+" : ""}${p.score})`);
      lines.push("");
      lines.push(`- **Date** : ${p.createdAt.toISOString().split("T")[0]}`);
      lines.push(`- **Justification** : ${p.justification.trim()}`);
      lines.push("");
      lines.push(p.content.trim());
      lines.push("");
    }
  } else {
    lines.push("## Propositions citoyennes", "");
    lines.push("Aucune proposition citoyenne pour cet article à ce jour.", "");
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
