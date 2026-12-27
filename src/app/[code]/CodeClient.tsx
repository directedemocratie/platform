"use client";

import { useEffect, useState, useRef, useCallback, Fragment } from "react";
import Link from "next/link";
import { slugify } from "@/utils/slugify";
import { computeDiff } from "@/utils/diff";
import CodeIcon from "@/components/CodeIcon";

const BATCH_SIZE = 30;

export interface SerializedCodeArticle {
  id: string;
  number: string;
  title: string;
  content: string;
  order: number;
}

export interface CitizenProposal {
  citizenContent: string;
  citizenScore: number;
  citizenAuthor: string;
}

export interface OtherCodeLink {
  name: string;
  slug: string;
  description: string;
  articleCount: number;
}

interface CodeClientProps {
  codeSlug: string;
  codeName: string;
  codeIcon: string;
  codeDescription: string;
  totalCount: number;
  amendedCount: number;
  initialArticles: SerializedCodeArticle[];
  initialProposals: Record<string, CitizenProposal | null>;
  otherCodes: OtherCodeLink[];
}

export default function CodeClient({
  codeSlug,
  codeName,
  codeIcon,
  codeDescription,
  totalCount,
  amendedCount,
  initialArticles,
  initialProposals,
  otherCodes,
}: CodeClientProps) {
  const [articles, setArticles] = useState<SerializedCodeArticle[]>(initialArticles);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(initialArticles.length < totalCount);
  const [offset, setOffset] = useState(initialArticles.length);
  const [proposalMap, setProposalMap] = useState<Record<string, CitizenProposal | null>>(
    initialProposals
  );
  const [showCitizen, setShowCitizen] = useState(true);

  const observerTarget = useRef<HTMLDivElement>(null);

  const loadNextBatch = useCallback(() => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    fetch(`/api/articles?code=${codeSlug}&limit=${BATCH_SIZE}&offset=${offset}`)
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setArticles((prev) => [...prev, ...list]);
        setOffset((prev) => prev + list.length);
        if (list.length < BATCH_SIZE) setHasMore(false);
        setLoadingMore(false);
      })
      .catch(() => setLoadingMore(false));
  }, [loadingMore, hasMore, offset, codeSlug]);

  // Synchronise les éventuelles nouvelles propositions au-delà du premier lot
  useEffect(() => {
    if (totalCount <= initialArticles.length) return;
    fetch(`/api/codes/${codeSlug}/comparison`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.articles) return;
        const map: Record<string, CitizenProposal | null> = {};
        for (const a of data.articles) {
          map[a.id] = a.hasAmendment
            ? {
                citizenContent: a.citizenContent,
                citizenScore: a.citizenScore,
                citizenAuthor: a.citizenAuthor,
              }
            : null;
        }
        setProposalMap(map);
      })
      .catch(() => {});
  }, [codeSlug, totalCount, initialArticles.length]);

  useEffect(() => {
    if (!hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadNextBatch();
      },
      { threshold: 0.1 }
    );
    const target = observerTarget.current;
    if (target) observer.observe(target);
    return () => {
      if (target) observer.unobserve(target);
    };
  }, [loadingMore, hasMore, offset, loadNextBatch]);

  return (
    <div className="min-h-screen bg-white">
      {/* En-tête sticky juste sous la Navbar fixe (h-16) */}
      <header className="sticky top-16 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Gauche : fil d'Ariane */}
            <nav aria-label="Fil d'Ariane" className="flex items-center gap-3 min-w-0">
              <Link
                href="/"
                className="text-gray-400 hover:text-blue-600 transition-colors flex items-center gap-1.5 text-sm shrink-0"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z"
                    clipRule="evenodd"
                  />
                </svg>
                Accueil
              </Link>
              <span className="text-gray-300">/</span>
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 shrink-0">
                  <CodeIcon slug={codeSlug} className="w-4 h-4" />
                </span>
                <h1 className="text-lg font-bold text-gray-900 capitalize truncate">
                  {codeName}
                </h1>
              </div>
            </nav>

            {/* Droite : stats + toggle */}
            <div className="flex items-center gap-3 shrink-0">
              <p className="hidden sm:block text-sm text-gray-400">
                <span className="font-semibold text-emerald-600">{amendedCount}</span> article
                {amendedCount > 1 ? "s" : ""} amendé{amendedCount > 1 ? "s" : ""}
                <span className="text-gray-300 ml-1">/ {totalCount}</span>
              </p>
              <button
                onClick={() => setShowCitizen((v) => !v)}
                className={`inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl border transition-all duration-200 ${
                  showCitizen
                    ? "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                    : "bg-indigo-600 text-white border-transparent hover:bg-indigo-700 shadow-sm"
                }`}
              >
                {showCitizen ? "Masquer la version citoyenne" : "Version Citoyenne"}
              </button>
            </div>
          </div>

          {/* Labels des colonnes */}
          {showCitizen && (
            <div className="grid grid-cols-1 sm:grid-cols-2 mt-2.5 pt-2.5 border-t border-gray-100 -mx-6 px-6">
              <div className="hidden sm:flex items-center gap-2 pr-4">
                <div className="w-2 h-2 rounded-full bg-gray-400 shrink-0"></div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                  Texte Officiel
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500 shrink-0"></div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">
                  Version Citoyenne
                </span>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Bandeau éditorial compact pour le contexte et la différenciation SEO */}
      <section className="bg-slate-50/70 border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl">
          <p className="text-sm text-gray-600 leading-relaxed">
            <strong className="text-gray-900">{codeName}</strong> : {codeDescription} Consultez les{" "}
            {totalCount.toLocaleString("fr-FR")} articles officiels issus de l&apos;Open Data LEGI,
            comparez-les avec les propositions citoyennes ({amendedCount} article
            {amendedCount > 1 ? "s" : ""} amendé{amendedCount > 1 ? "s" : ""}) et soumettez vos
            propres amendements argumentés.
          </p>
        </div>
      </section>

      <div>
        <div className={`grid ${showCitizen ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
          {articles.map((article) => {
            const proposal = proposalMap[article.id];
            const hasAmendment = proposal != null;
            const articleSlug = slugify(article.number);

            return (
              <Fragment key={article.id}>
                {/* Cellule gauche : Texte officiel */}
                <div
                  className={`p-5 border-b border-gray-100 group hover:bg-gray-50/60 transition-colors ${
                    showCitizen ? "sm:border-r hidden sm:block" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <Link
                      href={`/${codeSlug}/${articleSlug}`}
                      className="flex items-center gap-2 flex-wrap min-w-0 hover:text-indigo-600 transition-colors group/title"
                    >
                      <span className="text-xs font-bold text-blue-600 uppercase tracking-wider shrink-0 group-hover/title:underline">
                        {article.number}
                      </span>
                      {article.title && article.title !== article.number && (
                        <span className="text-sm font-semibold text-gray-700 truncate group-hover/title:underline">
                          {article.title}
                        </span>
                      )}
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                      {hasAmendment && (
                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                          Modifié
                        </span>
                      )}
                      <Link
                        href={`/${codeSlug}/${articleSlug}`}
                        className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-xs font-semibold text-indigo-600 hover:text-white hover:bg-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-lg transition-all whitespace-nowrap"
                      >
                        Voir l&apos;article
                      </Link>
                    </div>
                  </div>

                  <p
                    className="text-sm text-gray-600 leading-relaxed whitespace-pre-line"
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: showCitizen ? 6 : 4,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {article.content}
                  </p>
                </div>

                {/* Cellule droite : Version citoyenne */}
                {showCitizen && (
                  <div
                    className={`p-5 border-b border-gray-100 transition-colors ${
                      hasAmendment ? "bg-emerald-50/20 hover:bg-emerald-50/40" : "hover:bg-gray-50/60"
                    }`}
                  >
                    {proposal ? (
                      <>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs text-gray-500">
                            par <strong className="text-indigo-600">{proposal.citizenAuthor}</strong>
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                              +{proposal.citizenScore}
                            </span>
                            <Link
                              href={`/${codeSlug}/${articleSlug}`}
                              className="text-xs text-gray-400 hover:text-indigo-600 transition-colors"
                              title="Voir l'article"
                            >
                              Voir
                            </Link>
                          </div>
                        </div>
                        <DiffView original={article.content} modified={proposal.citizenContent} />
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between sm:justify-end mb-2 gap-2">
                          <Link
                            href={`/${codeSlug}/${articleSlug}`}
                            className="sm:hidden text-xs font-bold text-blue-600 uppercase tracking-wider hover:underline"
                          >
                            {article.number}
                          </Link>
                          <Link
                            href={`/${codeSlug}/${articleSlug}`}
                            className="text-xs text-gray-300 hover:text-indigo-500 transition-colors"
                            title="Voir l'article"
                          >
                            Voir
                          </Link>
                        </div>
                        <p
                          className="text-sm text-gray-400 sm:text-gray-300 leading-relaxed whitespace-pre-line sm:italic"
                          style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 6,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {article.content}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </Fragment>
            );
          })}

          {hasMore && (
            <div
              ref={observerTarget}
              className={`h-16 flex items-center justify-center ${showCitizen ? "sm:col-span-2" : ""}`}
            >
              {loadingMore && (
                <div className="flex items-center gap-2 text-blue-600">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span className="text-sm font-medium">Chargement des articles suivants...</span>
                </div>
              )}
            </div>
          )}

          {!hasMore && articles.length > 0 && (
            <div
              className={`py-8 text-center text-gray-300 text-sm border-t border-gray-100 ${
                showCitizen ? "sm:col-span-2" : ""
              }`}
            >
              {articles.length} article{articles.length > 1 ? "s" : ""} : fin de la liste
            </div>
          )}

          {articles.length === 0 && (
            <div className={`py-16 text-center ${showCitizen ? "sm:col-span-2" : ""}`}>
              <p className="text-gray-400">Aucun article disponible pour ce texte.</p>
            </div>
          )}
        </div>
      </div>

      {/* Maillage interne vers les autres codes */}
      {otherCodes.length > 0 && (
        <section className="bg-slate-50/60 border-t border-gray-200 px-6 py-10">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">
              Explorer aussi les autres textes
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {otherCodes.map((other) => (
                <Link
                  key={other.slug}
                  href={`/${other.slug}`}
                  className="block bg-white border border-gray-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-gray-900 text-sm">{other.name}</span>
                    <span className="text-xs text-gray-400 shrink-0">
                      {other.articleCount.toLocaleString("fr-FR")} art.
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-2">{other.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function DiffView({ original, modified }: { original: string; modified: string }) {
  const tokens = computeDiff(original, modified);
  return (
    <div className="text-sm leading-relaxed whitespace-pre-wrap select-text">
      {tokens.map((token, i) => {
        if (token.type === "added") {
          return (
            <ins
              key={i}
              className="bg-emerald-100 text-emerald-800 no-underline rounded px-0.5 font-semibold"
            >
              {token.value}
            </ins>
          );
        }
        if (token.type === "removed") {
          return (
            <del key={i} className="bg-red-100 text-red-600 line-through rounded px-0.5">
              {token.value}
            </del>
          );
        }
        return (
          <span key={i} className="text-gray-700">
            {token.value}
          </span>
        );
      })}
    </div>
  );
}
