import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "./data";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://directedemocratie.fr";

export const metadata: Metadata = {
  title: "Guides sur la démocratie directe et le droit français | Démocratie Directe",
  description:
    "Fiches claires et pédagogiques pour comprendre la démocratie directe en France, le RIC, la Constitution et la lecture des articles de loi.",
  alternates: {
    canonical: "/guides",
  },
  openGraph: {
    title: "Guides pédagogiques | Démocratie Directe",
    description:
      "Comprendre la démocratie directe en France, le référendum d'initiative citoyenne et la lecture des lois.",
    url: "/guides",
    type: "website",
  },
};

export default function GuidesIndexPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${BASE_URL}/guides` },
        ],
      },
      {
        "@type": "ItemList",
        name: "Guides sur la démocratie directe et le droit français",
        itemListElement: GUIDES.map((g, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: g.title,
          url: `${BASE_URL}/guides/${g.slug}`,
        })),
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
          <span className="text-slate-600 font-medium">Guides</span>
        </nav>

        <header className="mb-10">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-3">
            Guides et repères
          </h1>
          <p className="text-slate-600 leading-relaxed max-w-2xl">
            Des explications courtes et factuelles pour comprendre le fonctionnement des
            institutions, de la démocratie directe et des textes de loi français.
          </p>
        </header>

        <div className="grid gap-5">
          {GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="block bg-white border border-slate-200 rounded-2xl p-6 md:p-8 hover:border-indigo-300 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 text-xs text-slate-400 mb-2">
                <span>Lecture : {guide.readingTime}</span>
                <span>·</span>
                <span>Mis à jour le {guide.updatedAt}</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">{guide.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{guide.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
