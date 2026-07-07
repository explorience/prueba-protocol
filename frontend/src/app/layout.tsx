import type { Metadata } from "next";
import "./globals.css";
import LanguageToggle from "@/components/LanguageToggle";

export const metadata: Metadata = {
  title: {
    default: "PRUEBA — proof of community work, kept forever",
    template: "%s · PRUEBA",
  },
  description:
    "PRUEBA gives communities permanent, verifiable proof of their gatherings, decisions, and impact — using the tools they already have. No wallets, no apps, no English required.",
  openGraph: {
    title: "PRUEBA — proof of community work, kept forever",
    description:
      "Communities keeping their own story, on a permanent record. First pilot: Sarreya Sport, Hargeisa.",
    url: "https://pruebaprotocol.org",
    siteName: "PRUEBA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PRUEBA — proof of community work, kept forever",
    description: "Communities keeping their own story, on a permanent record.",
  },
  metadataBase: new URL("https://pruebaprotocol.org"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:ital,wght@0,400..900;1,400..900&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;600&display=swap"
        />
        <link rel="preconnect" href="https://gateway.pinata.cloud" />
      </head>
      <body className="min-h-screen antialiased">
        <header className="sticky top-0 z-40 bg-[var(--bg)]/95 backdrop-blur border-b border-strong">
          <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
            <a
              href="/"
              className="flex items-center gap-2 group"
              aria-label="PRUEBA home"
            >
              <span className="font-display text-2xl sm:text-3xl tracking-tight text-accent group-hover:opacity-80 transition">
                PRUEBA
              </span>
              <span className="hidden sm:inline text-soft text-xs uppercase tracking-widest border-l border-strong pl-2 ml-1">
                Proof of community work
              </span>
            </a>
            <nav className="flex items-center gap-5 text-sm">
              <a href="/communities" className="text-soft hover:text-accent transition">
                Communities
              </a>
              <a href="/how-it-works" className="text-soft hover:text-accent transition">
                How it works
              </a>
              <a href="/about" className="text-soft hover:text-accent transition">
                About
              </a>
              <LanguageToggle />
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-24 py-12 border-t border-strong">
          <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="label text-soft">
              Saved forever · permanent record on Base
            </p>
            <p className="label text-soft">
              <a href="/about" className="hover:text-accent transition">
                Made by AIFS &amp; SuperBenefit
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
