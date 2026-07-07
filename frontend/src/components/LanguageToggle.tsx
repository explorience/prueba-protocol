"use client";

import { useLang } from "@/lib/translate";

export default function LanguageToggle() {
  const [lang, setLang] = useLang();
  return (
    <div className="inline-flex items-center rounded-full bg-cream p-1 label">
      <button
        onClick={() => setLang("en")}
        className={`px-3 py-1.5 rounded-full transition ${
          lang === "en" ? "bg-accent text-white" : "text-soft"
        }`}
        aria-label="English"
      >
        EN
      </button>
      <button
        onClick={() => setLang("so")}
        className={`px-3 py-1.5 rounded-full transition ${
          lang === "so" ? "bg-accent text-white" : "text-soft"
        }`}
        aria-label="Soomaali"
      >
        SO
      </button>
    </div>
  );
}
