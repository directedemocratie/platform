export interface LegalSourceInfo {
  legifranceId: string;
  sourceUrl: string;
  lastUpdated: string; // Date ISO officielle (frontmatter legalize-fr / Légifrance)
  publicationDate: string;
}

export const LEGAL_SOURCES: Record<string, LegalSourceInfo> = {
  constitution: {
    legifranceId: "LEGITEXT000006071194",
    sourceUrl: "https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006071194",
    lastUpdated: "2024-03-10",
    publicationDate: "1958-10-05",
  },
  "code-civil": {
    legifranceId: "LEGITEXT000006070721",
    sourceUrl: "https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006070721",
    lastUpdated: "2026-04-03",
    publicationDate: "1804-03-21",
  },
  "code-penal": {
    legifranceId: "LEGITEXT000006070719",
    sourceUrl: "https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006070719",
    lastUpdated: "2026-04-02",
    publicationDate: "1990-09-01",
  },
  "code-travail": {
    legifranceId: "LEGITEXT000006072050",
    sourceUrl: "https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006072050",
    lastUpdated: "2026-04-03",
    publicationDate: "1973-01-03",
  },
};

export function getLegalSource(codeSlug: string): LegalSourceInfo | null {
  return LEGAL_SOURCES[codeSlug.toLowerCase()] ?? null;
}
