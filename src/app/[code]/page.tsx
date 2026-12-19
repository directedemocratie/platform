import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import CodeClient, { type CitizenProposal } from "./CodeClient";

const INITIAL_BATCH_SIZE = 30;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://directedemocratie.fr";

interface Props {
  params: Promise<{ code: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code: slug } = await params;

  const code = await prisma.code.findUnique({
    where: { slug },
    select: { name: true, description: true, slug: true },
  });

  if (!code) {
    return {
      title: "Code introuvable | Démocratie Directe",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${code.name} : lire et amender les articles | Démocratie Directe`,
    description: `Explorez les articles du ${code.name}. Proposez des amendements, votez et débattez pour co-construire la législation française. ${code.description}`,
    alternates: {
      canonical: `/${code.slug}`,
    },
    openGraph: {
      title: `${code.name} | Démocratie Directe`,
      description: code.description,
      url: `/${code.slug}`,
      type: "website",
    },
  };
}

export default async function CodePage({ params }: Props) {
  const { code: slug } = await params;

  const code = await prisma.code.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      icon: true,
      _count: { select: { articles: true } },
    },
  });

  if (!code) {
    notFound();
  }

  const [initialArticles, amendedCount] = await Promise.all([
    prisma.article.findMany({
      where: { codeId: code.id },
      orderBy: { order: "asc" },
      take: INITIAL_BATCH_SIZE,
      select: {
        id: true,
        number: true,
        title: true,
        content: true,
        order: true,
        proposals: {
          where: { status: "pending" },
          select: {
            content: true,
            createdBy: true,
            votes: { select: { value: true } },
          },
        },
      },
    }),
    prisma.article.count({
      where: {
        codeId: code.id,
        proposals: { some: { status: "pending" } },
      },
    }),
  ]);

  const initialProposals: Record<string, CitizenProposal | null> = {};
  const serializedArticles = initialArticles.map((article) => {
    if (article.proposals.length > 0) {
      const scored = article.proposals
        .map((p) => ({
          citizenContent: p.content,
          citizenAuthor: p.createdBy,
          citizenScore: p.votes.reduce((acc, v) => acc + v.value, 0),
        }))
        .sort((a, b) => b.citizenScore - a.citizenScore);
      initialProposals[article.id] = scored[0];
    } else {
      initialProposals[article.id] = null;
    }

    return {
      id: article.id,
      number: article.number,
      title: article.title,
      content: article.content,
      order: article.order,
    };
  });

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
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
        name: code.name,
        item: `${BASE_URL}/${code.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CodeClient
        codeSlug={code.slug}
        codeName={code.name}
        codeIcon={code.icon}
        totalCount={code._count.articles}
        amendedCount={amendedCount}
        initialArticles={serializedArticles}
        initialProposals={initialProposals}
      />
    </>
  );
}
