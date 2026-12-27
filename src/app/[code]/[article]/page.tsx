import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { slugify } from "@/utils/slugify";
import { getLegalSource } from "@/lib/legalSources";
import ArticleClient from "./ArticleClient";

export const revalidate = 3600;

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://directedemocratie.fr";

interface Props {
  params: Promise<{ code: string; article: string }>;
}

async function findArticle(codeSlug: string, articleSlug: string) {
  const cleanSlug = articleSlug.toLowerCase().replace(/^article-/, "");

  return prisma.article.findFirst({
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
      order: true,
      updatedAt: true,
      codeId: true,
      code: { select: { name: true, slug: true } },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code: codeSlug, article: articleSlug } = await params;
  const article = await findArticle(codeSlug, articleSlug);

  if (!article) {
    return {
      title: "Article introuvable | Démocratie Directe",
      robots: { index: false, follow: false },
    };
  }

  const pageTitle =
    article.title && article.title !== article.number
      ? `${article.number} : ${article.title} | ${article.code.name}`
      : `${article.number} | ${article.code.name}`;

  const excerpt = article.content.slice(0, 155).replace(/\s+/g, " ").trim();
  const canonicalPath = `/${article.code.slug}/${slugify(article.number)}`;

  return {
    title: `${pageTitle} | Démocratie Directe`,
    description: `${excerpt}... Proposez des amendements et débattez sur cet article du ${article.code.name}.`,
    alternates: {
      canonical: canonicalPath,
      types: {
        "text/markdown": `${canonicalPath}.md`,
      },
    },
    openGraph: {
      title: `${pageTitle} | Démocratie Directe`,
      description: `${excerpt}...`,
      url: canonicalPath,
      type: "article",
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { code: codeSlug, article: articleSlug } = await params;
  const article = await findArticle(codeSlug, articleSlug);

  if (!article) {
    notFound();
  }

  const [proposals, prevArticle, nextArticle] = await Promise.all([
    prisma.proposal.findMany({
      where: { articleId: article.id, status: "pending" },
      include: { votes: { select: { value: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.article.findFirst({
      where: { codeId: article.codeId, order: { lt: article.order } },
      orderBy: { order: "desc" },
      select: { number: true },
    }),
    prisma.article.findFirst({
      where: { codeId: article.codeId, order: { gt: article.order } },
      orderBy: { order: "asc" },
      select: { number: true },
    }),
  ]);

  const serializedProposals = proposals
    .map((p) => ({
      id: p.id,
      content: p.content,
      justification: p.justification,
      createdBy: p.createdBy,
      createdAt: p.createdAt.toISOString(),
      score: p.votes.reduce((acc, v) => acc + v.value, 0),
    }))
    .sort((a, b) => b.score - a.score);

  const canonicalUrl = `${BASE_URL}/${article.code.slug}/${slugify(article.number)}`;
  const fullArticleTitle =
    article.title && article.title !== article.number
      ? `${article.number} : ${article.title}`
      : article.number;

  const legalSource = getLegalSource(article.code.slug);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Accueil",
            item: BASE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: article.code.name,
            item: `${BASE_URL}/${article.code.slug}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.number,
            item: canonicalUrl,
          },
        ],
      },
      {
        "@type": "Legislation",
        name: `${fullArticleTitle} (${article.code.name})`,
        legislationIdentifier: article.number,
        text: article.content.slice(0, 1500),
        url: canonicalUrl,
        inLanguage: "fr-FR",
        legislationJurisdiction: "FR",
        dateModified: legalSource?.lastUpdated ?? article.updatedAt.toISOString(),
        ...(legalSource ? { isBasedOn: legalSource.sourceUrl } : {}),
        isPartOf: {
          "@type": "Legislation",
          name: article.code.name,
          url: `${BASE_URL}/${article.code.slug}`,
        },
        publisher: {
          "@type": "Organization",
          name: "Démocratie Directe",
          url: BASE_URL,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ArticleClient
        article={{
          id: article.id,
          number: article.number,
          title: article.title,
          content: article.content,
          updatedAt: article.updatedAt.toISOString(),
          code: article.code,
        }}
        initialProposals={serializedProposals}
        prevArticle={
          prevArticle ? { number: prevArticle.number, slug: slugify(prevArticle.number) } : null
        }
        nextArticle={
          nextArticle ? { number: nextArticle.number, slug: slugify(nextArticle.number) } : null
        }
      />
    </>
  );
}
