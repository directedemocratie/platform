import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import Navbar from "@/components/Navbar";
import { SessionProvider } from "@/context/SessionContext";

const siteUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://directedemocratie.fr";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Démocratie Directe France : lire, amender et débattre les lois",
  description:
    "Plateforme citoyenne indépendante de démocratie directe en France. Consultez la Constitution, le Code civil, le Code pénal et le Code du travail, proposez des amendements et votez.",
  openGraph: {
    siteName: "Démocratie Directe",
    locale: "fr_FR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-white`}
      >
        <SessionProvider>
          <Navbar />
          <div className="pt-16 min-h-screen flex flex-col">
            <main className="flex-grow">
              {children}
            </main>
            <footer className="w-full py-8 border-t border-slate-100/80 text-center text-xs text-slate-400 bg-white mt-12 shrink-0">
              <div className="max-w-5xl mx-auto px-6">
                <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-3 font-semibold">
                  <Link href="/amendements" className="text-slate-500 hover:text-indigo-600 transition-colors">
                    Amendements citoyens
                  </Link>
                  <Link href="/guides" className="text-slate-500 hover:text-indigo-600 transition-colors">
                    Guides
                  </Link>
                  <Link href="/a-propos" className="text-slate-500 hover:text-indigo-600 transition-colors">
                    À propos & Démarche
                  </Link>
                  <Link href="/confidentialite" className="text-slate-500 hover:text-indigo-600 transition-colors">
                    Confidentialité
                  </Link>
                  <a href="https://github.com/directedemocratie/platform" target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-indigo-600 transition-colors">
                    Code Source (GitHub)
                  </a>
                </div>
                <p>© {new Date().getFullYear()} Démocratie Directe. Simulation citoyenne collaborative à but non lucratif.</p>
                <p className="mt-1">Propulsé par les données publiques françaises issues de l'Open Data LEGI.</p>
              </div>
            </footer>
          </div>
        </SessionProvider>
      </body>
    </html>
  );
}
