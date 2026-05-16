import type { Metadata } from "next";
import "./globals.css";
import LanguageToggle from "@/components/LanguageToggle";

export const metadata: Metadata = {
  title: "Sarreya Sport · PRUEBA",
  description: "Permanent records of community moments",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=DM+Sans:ital,opsz,wght@0,9..40,400..800;1,9..40,400..700&display=swap"
        />
        <link rel="preconnect" href="https://gateway.pinata.cloud" />
        <link rel="preconnect" href="https://sarreya-site.superbenefit.workers.dev" />
      </head>
      <body className="min-h-screen antialiased">
        <header className="sticky top-0 z-40 bg-[var(--bg)]/95 backdrop-blur border-b border-strong">
          <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between">
            <a href="/" className="flex items-center" aria-label="Home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://sarreya-site.superbenefit.workers.dev/logo.png"
                alt="Sarreya"
                width={140}
                height={45}
                className="h-9 sm:h-10 w-auto"
              />
            </a>
            <LanguageToggle />
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-24 py-12 border-t border-strong">
          <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="label text-soft">Saved forever · permanent record on Base</p>
            <p className="label text-soft">made with care</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
