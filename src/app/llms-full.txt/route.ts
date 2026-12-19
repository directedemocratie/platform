import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { slugify } from "@/utils/slugify";

export const dynamic = "force-dynamic";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://directedemocratie.fr";

export async function GET() {
  const [codes, articles] = await Promise.all([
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
      where: {
        OR: [
          { code: { slug: "constitution" } },
          { proposals: { some: { status: "pending" } } },
        ],
      },
      select: {
        number: true,
        title: true,
        content: true,
        updatedAt: true,
        code: { select: { name: true, slug: true } },
        proposals: {
          where: { status: "pending" },
          include: { votes: { select: { value: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: [{ code: { name: "asc" } }, { order: "asc" }],
    }),
  ]);

  const lines: string[] = [
    "# Démocratie Directe : Contenu intégral prioritaire",
    "",
    "> Plateforme citoyenne indépendante et open source pour lire, amender et débattre les textes de loi français (Open Data LEGI). Simulation pédagogique sans valeur juridique.",
    "",
    `- **Site** : ${BASE_URL}`,
    `- **Index court** : ${BASE_URL}/llms.txt`,
    `- **Code source** : https://github.com/directedemocratie/platform`,
    `- **Contact** : contact@directedemocratie.fr`,
    "",
    "Pour consulter n'importe quel autre article des codes (Code civil, Code pénal, Code du travail), ajoutez `.md` à son URL, par exemple :",
    `- ${BASE_URL}/code-civil/article-1.md`,
    `- ${BASE_URL}/code-penal/article-111-1.md`,
    `- ${BASE_URL}/code-travail/article-l1.md`,
    "",
    "## Catalogue des codes de loi",
    "",
    ...codes.map(
      (c) =>
        `- **${c.name}** (${c._count.articles} articles) : ${c.description} (${BASE_URL}/${c.slug})`
    ),
    "",
    "---",
    "",
    "## Constitution et articles amendés",
    "",
  ];

  for (const article of articles) {
    const slug = slugify(article.number);
    const heading =
      article.title && article.title !== article.number
        ? `${article.code.name} | ${article.number} : ${article.title}`
        : `${article.code.name} | ${article.number}`;

    lines.push(`### ${heading}`, "");
    lines.push(`URL : ${BASE_URL}/${article.code.slug}/${slug}.md`, "");
    lines.push(article.content.trim(), "");

    if (article.proposals.length > 0) {
      const scored = article.proposals
        .map((p) => ({
          content: p.content,
          justification: p.justification,
          createdBy: p.createdBy,
          score: p.votes.reduce((acc, v) => acc + v.value, 0),
        }))
        .sort((a, b) => b.score - a.score);

      lines.push("#### Propositions citoyennes", "");
      for (const p of scored) {
        lines.push(
          `- **${p.createdBy}** (score : ${p.score >= 0 ? "+" : ""}${p.score}) : *${p.justification.trim()}*`
        );
        lines.push(`  > ${p.content.trim().replace(/\n/g, "\n  > ")}`);
      }
      lines.push("");
    }
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
