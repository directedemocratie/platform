import type { Metadata } from "next";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { slugify } from "@/utils/slugify";

export const dynamic = "force-dynamic";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://directedemocratie.fr";

export const metadata: Metadata = {
  title: "Amendements citoyens actifs | Démocratie Directe",
  description:
    "Découvrez les propositions d'amendements citoyennes publiées sur la Constitution, le Code civil, le Code pénal et le Code du travail, triées par score et par date.",
  alternates: {
    canonical: "/amendements",
  },
  openGraph: {
    title: "Amendements citoyens actifs | Démocratie Directe",
    description:
      "Toutes les propositions citoyennes d'amendement des lois françaises en cours de débat.",
    url: "/amendements",
    type: "website",
  },
};

export default async function AmendementsPage() {
  const proposals = await prisma.proposal.findMany({
    where: { status: "pending" },
    include: {
      votes: { select: { value: true } },
      article: {
        select: {
          number: true,
          title: true,
          code: { select: { name: true, slug: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const formatted = proposals
    .map((p) => ({
      id: p.id,
      createdBy: p.createdBy,
      createdAt: p.createdAt,
      justification: p.justification,
      content: p.content,
      score: p.votes.reduce((acc, v) => acc + v.value, 0),
      articleNumber: p.article.number,
      articleTitle: p.article.title,
      articleSlug: slugify(p.article.number),
      codeName: p.article.code.name,
      codeSlug: p.article.code.slug,
    }))
    .sort((a, b) => b.score - a.score || b.createdAt.getTime() - a.createdAt.getTime());

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: BASE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Amendements citoyens",
            item: `${BASE_URL}/amendements`,
          },
        ],
      },
      {
        "@type": "CollectionPage",
        name: "Amendements citoyens actifs",
        description:
          "Liste des propositions citoyennes actives publiées sur la plateforme Démocratie Directe.",
        url: `${BASE_URL}/amendements`,
        inLanguage: "fr-FR",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50/40 py-12 px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-4xl mx-auto">
        <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-indigo-600 transition-colors">
            Accueil
          </Link>
          <span>/</span>
          <span className="text-slate-600 font-medium">Amendements citoyens</span>
        </nav>

        <header className="mb-10">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-3">
            Amendements citoyens actifs
          </h1>
          <p className="text-slate-600 leading-relaxed max-w-2xl">
            Retrouvez les propositions de réécriture soumises par les citoyens sur les articles de
            loi français, classées par score de vote. Chaque amendement renvoie vers le texte
            officiel complet et le débat associé.
          </p>
        </header>

        {formatted.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-slate-500 font-medium">
              Aucune proposition active pour le moment.
            </p>
            <Link
              href="/constitution"
              className="inline-block mt-4 text-sm font-semibold text-indigo-600 hover:underline"
            >
              Explorer la Constitution
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {formatted.map((item) => {
              const articleHref = `/${item.codeSlug}/${item.articleSlug}`;
              return (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-indigo-200 hover:shadow-sm transition-all"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/${item.codeSlug}`}
                        className="text-xs font-bold uppercase tracking-wider text-blue-600 hover:underline"
                      >
                        {item.codeName}
                      </Link>
                      <span className="text-slate-300">/</span>
                      <Link
                        href={articleHref}
                        className="text-sm font-bold text-slate-900 hover:text-indigo-600 transition-colors"
                      >
                        {item.articleNumber}
                        {item.articleTitle && item.articleTitle !== item.articleNumber
                          ? ` : ${item.articleTitle}`
                          : ""}
                      </Link>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        item.score > 0
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : item.score < 0
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      Score {item.score >= 0 ? `+${item.score}` : item.score}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {item.justification}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                    <span>
                      Par <strong className="text-slate-700">{item.createdBy}</strong> ·{" "}
                      {item.createdAt.toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                    <div className="flex items-center gap-4">
                      <a
                        href={`${articleHref}.md`}
                        className="text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        Markdown
                      </a>
                      <Link
                        href={articleHref}
                        className="font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                      >
                        Voir l&apos;article et voter
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
