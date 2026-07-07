"use client";

import { useEffect, useState } from "react";

export type Lang = "en" | "so";

const LS_LANG = "prueba.lang";
// Bump this when the translation API output format changes so cached bad
// responses get invalidated.
const LS_CACHE = "prueba.translations.v3";

// Defensive: drop any cached or fresh response that looks like LLM meta-text.
function isBadCachedTranslation(value: string): boolean {
  if (!value) return false;
  const t = value.trim();
  // Length heuristic — short source can't justify long preambles
  if (t.length > 80 && /(translate|translation|provide|english|somali|warm|encouraging|return only)/i.test(t)) return true;
  if (/^(i'?m |i am |sure[,! ]|i'?ll |i will |please provide|let me know|here(?:'s| is) the)/i.test(t)) return true;
  if (/\b(ready to translate|return only|i'?ll translate|provide the english|i can translate)\b/i.test(t)) return true;
  return false;
}

function readLang(): Lang {
  if (typeof window === "undefined") return "en";
  const v = window.localStorage.getItem(LS_LANG);
  return v === "so" ? "so" : "en";
}

function writeLang(lang: Lang) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LS_LANG, lang);
  window.dispatchEvent(new CustomEvent("prueba:lang", { detail: lang }));
}

function readCache(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(LS_CACHE) || "{}");
  } catch {
    return {};
  }
}

function writeCache(cache: Record<string, string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LS_CACHE, JSON.stringify(cache));
  } catch {}
}

const inflight = new Map<string, Promise<string>>();

async function translate(text: string, lang: Lang): Promise<string> {
  if (lang === "en" || !text) return text;
  const key = `${lang}|${text}`;
  const cache = readCache();
  if (cache[key] && !isBadCachedTranslation(cache[key])) {
    return cache[key];
  }
  // If we had a bad cached entry, drop it before re-fetching.
  if (cache[key]) {
    delete cache[key];
    writeCache(cache);
  }

  if (inflight.has(key)) return inflight.get(key)!;

  const promise = fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, target: lang }),
  })
    .then((r) => r.json())
    .then((j) => {
      const translated = (j?.translation as string) || text;
      // Don't cache meta-text responses — fall back to source string.
      if (isBadCachedTranslation(translated)) {
        return text;
      }
      const c = readCache();
      c[key] = translated;
      writeCache(c);
      return translated;
    })
    .catch(() => text)
    .finally(() => inflight.delete(key));

  inflight.set(key, promise);
  return promise;
}

export function useLang(): [Lang, (l: Lang) => void] {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    setLang(readLang());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent).detail as Lang;
      setLang(detail);
    };
    window.addEventListener("prueba:lang", onChange);
    window.addEventListener("storage", () => setLang(readLang()));
    return () => {
      window.removeEventListener("prueba:lang", onChange);
    };
  }, []);
  return [lang, (l) => { writeLang(l); setLang(l); }];
}

/** Translate hook — returns the (possibly translated) string for current lang. */
export function useT(text: string): string {
  const [lang] = useLang();
  const [translated, setTranslated] = useState(text);
  useEffect(() => {
    let cancelled = false;
    if (lang === "en") {
      setTranslated(text);
      return;
    }
    translate(text, lang).then((t) => {
      if (!cancelled) setTranslated(t);
    });
    return () => { cancelled = true; };
  }, [text, lang]);
  return translated;
}
