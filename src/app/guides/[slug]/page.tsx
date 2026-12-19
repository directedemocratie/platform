import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, getGuideBySlug } from "../data";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://directedemocratie.fr";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return {
      title: "Guide introuvable | Démocratie Directe",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${guide.title} | Démocratie Directe`,
    description: guide.description,
    alternates: {
      canonical: `/guides/${guide.slug}`,
    },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: `/guides/${guide.slug}`,
      type: "article",
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
    },
  };
}

export default async function GuideDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  const canonicalUrl = `${BASE_URL}/guides/${guide.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${BASE_URL}/guides` },
          { "@type": "ListItem", position: 3, name: guide.title, item: canonicalUrl },
        ],
      },
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        datePublished: guide.publishedAt,
        dateModified: guide.updatedAt,
        inLanguage: "fr-FR",
        mainEntityOfPage: canonicalUrl,
        author: {
          "@type": "Organization",
          name: "Démocratie Directe",
          url: BASE_URL,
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
    <div className="min-h-screen bg-white py-12 px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="max-w-3xl mx-auto">
        <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-sm text-slate-400 mb-6 flex-wrap">
          <Link href="/" className="hover:text-indigo-600 transition-colors">
            Accueil
          </Link>
          <span>/</span>
          <Link href="/guides" className="hover:text-indigo-600 transition-colors">
            Guides
          </Link>
          <span>/</span>
          <span className="text-slate-600 font-medium truncate">{guide.title}</span>
        </nav>

        <header className="mb-8">
          <p className="text-xs text-slate-400 mb-3">
            Lecture : {guide.readingTime} · Mis à jour le {guide.updatedAt}
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight mb-5">
            {guide.title}
          </h1>
          <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
              En résumé
            </p>
            <p className="text-sm md:text-base text-slate-700 leading-relaxed">{guide.summary}</p>
          </div>
        </header>

        <div className="space-y-8 text-slate-700 leading-relaxed">
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3">
                {section.heading}
              </h2>
              <div className="space-y-3 text-base">
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="mt-12 pt-8 border-t border-slate-200">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
            Pour aller plus loin
          </h2>
          <div className="flex flex-wrap gap-3">
            {guide.relatedLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 px-4 py-2 rounded-xl transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </aside>
      </article>
    </div>
  );
}
