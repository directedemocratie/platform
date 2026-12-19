export interface GuideSection {
  heading: string;
  paragraphs: string[];
}

export interface GuideLink {
  label: string;
  href: string;
}

export interface GuideItem {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  readingTime: string;
  summary: string;
  sections: GuideSection[];
  relatedLinks: GuideLink[];
}

export const GUIDES: GuideItem[] = [
  {
    slug: "democratie-directe-france",
    title: "Démocratie directe en France : fonctionnement, limites et histoire",
    description:
      "Comprendre ce qu'est la démocratie directe en France, ce que prévoit la Constitution de 1958 et comment les outils participatifs complètent le régime représentatif.",
    publishedAt: "2026-12-19",
    updatedAt: "2026-12-19",
    readingTime: "4 min",
    summary:
      "En France, la souveraineté nationale appartient au peuple, qui l'exerce par ses représentants et par le référendum. La Constitution prévoit déjà plusieurs mécanismes de participation directe, même si leur mise en oeuvre reste encadrée.",
    sections: [
      {
        heading: "Ce que dit la Constitution française",
        paragraphs: [
          "L'article 3 de la Constitution de 1958 pose le principe central : la souveraineté nationale appartient au peuple, qui l'exerce par ses représentants et par la voie du référendum. Le régime français est donc une démocratie représentative qui intègre des outils de démocratie semi-directe.",
          "L'article 11 encadre le référendum législatif sur initiative du Président de la République (sur proposition du Gouvernement ou des assemblées), ainsi que le référendum d'initiative partagée (RIP), introduit par la révision constitutionnelle de 2008.",
        ],
      },
      {
        heading: "Différence entre démocratie directe, semi-directe et représentative",
        paragraphs: [
          "Dans une démocratie représentative, les citoyens élisent des représentants chargés de voter la loi. Dans une démocratie directe pure, les citoyens votent eux-mêmes les lois sans intermédiaire.",
          "La démocratie semi-directe, pratiquée notamment en Suisse et de façon plus limitée en France, combine un parlement élu avec des outils citoyens comme le référendum ou l'initiative populaire.",
        ],
      },
      {
        heading: "Pourquoi simuler la co-construction de la loi ?",
        paragraphs: [
          "Au-delà du débat institutionnel, un obstacle majeur à la participation citoyenne reste l'accessibilité des textes. Lire un code entier, comprendre la portée d'un article et formuler un amendement précis demande du temps et des outils clairs.",
          "Démocratie Directe propose un espace pédagogique indépendant pour s'exercer à la lecture et à l'amendement des textes officiels issus de l'Open Data LEGI, sans valeur juridique.",
        ],
      },
    ],
    relatedLinks: [
      { label: "Constitution : Article 3", href: "/constitution/article-3" },
      { label: "Constitution : Article 11", href: "/constitution/article-11" },
      { label: "Explorer toute la Constitution", href: "/constitution" },
    ],
  },
  {
    slug: "referendum-initiative-citoyenne",
    title: "RIC : comment fonctionne le référendum d'initiative citoyenne",
    description:
      "Définition du RIC, différence avec le référendum d'initiative partagée (RIP) déjà inscrit dans la Constitution française, et formes existantes.",
    publishedAt: "2026-12-19",
    updatedAt: "2026-12-19",
    readingTime: "3 min",
    summary:
      "Le RIC désigne un dispositif permettant aux citoyens, à partir d'un seuil de signatures, de déclencher un vote populaire sans validation préalable du Parlement ou du Gouvernement. En France, seul le RIP existe aujourd'hui.",
    sections: [
      {
        heading: "Les quatre formes classiques du RIC",
        paragraphs: [
          "On distingue généralement le RIC législatif (proposer une loi), le RIC abrogatif (supprimer une loi existante), le RIC constitutionnel (modifier la Constitution) et le RIC révocatoire (mettre fin au mandat d'un élu).",
          "Chaque variante implique des seuils de signatures, des délais de débat et des contrôles de conformité différents (par exemple vis-à-vis des droits fondamentaux).",
        ],
      },
      {
        heading: "RIP contre RIC : quelle différence ?",
        paragraphs: [
          "Le référendum d'initiative partagée (RIP), prévu par l'article 11 de la Constitution, exige le soutien d'un cinquième des membres du Parlement puis d'un dixième des électeurs inscrits (près de 4,9 millions de personnes).",
          "À l'inverse, un RIC repose sur une initiative exclusivement citoyenne : les élus n'ont pas à co-signer la proposition pour que la collecte de signatures puisse démarrer.",
        ],
      },
      {
        heading: "Les débats autour de sa mise en oeuvre",
        paragraphs: [
          "Les partisans du RIC soulignent sa capacité à rapprocher les citoyens de la décision publique et à apaiser certaines crises politiques. Ses opposants pointent le risque de polarisation, de campagnes simplificatrices ou de surcharge électorale.",
        ],
      },
    ],
    relatedLinks: [
      { label: "Constitution : Article 11", href: "/constitution/article-11" },
      { label: "Constitution : Article 89 (révision)", href: "/constitution/article-89" },
      { label: "Voir les amendements citoyens actifs", href: "/amendements" },
    ],
  },
  {
    slug: "lire-et-comprendre-la-loi",
    title: "Comment lire et comprendre un article de loi français",
    description:
      "Méthode simple pour décrypter un article du Code civil, du Code pénal ou du Code du travail : numérotation, préfixes L/R/D, hiérarchie des normes.",
    publishedAt: "2026-12-19",
    updatedAt: "2026-12-19",
    readingTime: "3 min",
    summary:
      "Les codes français suivent une numérotation structurée. Comprendre les préfixes (L, R, D), la hiérarchie des normes et la structure d'un article permet de lire efficacement la loi sans formation juridique.",
    sections: [
      {
        heading: "Que signifient les lettres L, R et D devant un numéro ?",
        paragraphs: [
          "Dans des codes comme le Code du travail, le préfixe indique la nature du texte : L pour une partie législative (votée par le Parlement), R pour un décret en Conseil d'État, et D pour un décret simple.",
          "Cette distinction détermine aussi qui peut modifier l'article : seul le Parlement (ou un référendum) peut réécrire une disposition législative.",
        ],
      },
      {
        heading: "La hiérarchie des normes en bref",
        paragraphs: [
          "Au sommet de l'ordre juridique interne figure la Constitution. En dessous se trouvent les traités internationaux ratifiés, puis les lois votées par le Parlement, et enfin les décrets et arrêtés pris par l'exécutif.",
          "Un texte inférieur doit toujours respecter les textes supérieurs : c'est ce qui explique pourquoi certains amendements ou lois peuvent être censurés par le Conseil constitutionnel.",
        ],
      },
      {
        heading: "Lire un article étape par étape",
        paragraphs: [
          "Commencez par repérer le sujet principal (le premier alinéa), puis les exceptions ou conditions introduites par des formules comme toutefois, sauf ou lorsque. Enfin, vérifiez si l'article renvoie vers d'autres articles du même code.",
        ],
      },
    ],
    relatedLinks: [
      { label: "Explorer le Code civil", href: "/code-civil" },
      { label: "Explorer le Code pénal", href: "/code-penal" },
      { label: "Explorer le Code du travail", href: "/code-travail" },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideItem | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
