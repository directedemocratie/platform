import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Recherche | Démocratie Directe",
  description: "Recherchez un article dans la Constitution et les codes de loi français.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
