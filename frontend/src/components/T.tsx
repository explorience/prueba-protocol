"use client";

import { useT } from "@/lib/translate";

/** Inline translated string. <T>Hello</T> */
export default function T({ children }: { children: string }) {
  const t = useT(children);
  return <>{t}</>;
}
