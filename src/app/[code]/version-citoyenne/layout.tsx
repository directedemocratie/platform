import type { Metadata } from "next";

interface Props {
  params: Promise<{ code: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;

  return {
    title: "Version citoyenne | Démocratie Directe",
    description:
      "Comparaison côte à côte du texte officiel et de la version citoyenne amendée.",
    alternates: {
      canonical: `/${code}`,
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default function VersionCitoyenneLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
