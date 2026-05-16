import { NextResponse } from "next/server";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "";
const MODEL = "claude-haiku-4-5-20251001";

const LANG_NAMES: Record<string, string> = {
  so: "Somali (Af-Soomaali)",
  en: "English",
};

/**
 * Heuristic: does this text actually need translation?
 * Skip short tokens, pure numbers, dates, technical strings.
 */
function shouldSkip(text: string): boolean {
  const t = text.trim();
  if (!t) return true;
  // Pure digits, dates, durations
  if (/^[\d\s.,:\-/–—]+$/.test(t)) return true;
  // Single ASCII word ≤2 chars (e.g. "ok", "EN")
  if (t.length <= 2) return true;
  // Looks like a hash / address / URL
  if (/^0x[0-9a-f]+/i.test(t)) return true;
  if (/^https?:\/\//.test(t)) return true;
  if (/^Qm[A-Za-z0-9]{40,}/.test(t)) return true;
  return false;
}

/**
 * Detect when the model produced its assistant meta-talk instead of a translation.
 * If so, fall back to the original text.
 */
function looksLikeMetaResponse(text: string, src: string): boolean {
  const t = text.trim();
  // Long preamble where the user input was short
  if (t.length > src.length * 6 && src.length < 80) return true;
  const metaPatterns = [
    /^(i'?m |i am |sure[,! ]|i'?ll |i will |please provide|let me know)/i,
    /\b(ready to translate|return only|i'?ll translate|provide the english)\b/i,
  ];
  return metaPatterns.some((re) => re.test(t));
}

export async function POST(req: Request) {
  let payloadText = "";
  try {
    const { text, target } = (await req.json()) as { text: string; target: string };
    payloadText = text || "";

    if (!text || !target || target === "en" || shouldSkip(text)) {
      return NextResponse.json({ translation: text || "" }, { status: 200 });
    }
    if (!ANTHROPIC_API_KEY) {
      return NextResponse.json({ translation: text, error: "no key" }, { status: 200 });
    }

    const langName = LANG_NAMES[target] || target;

    const system = [
      `You translate short UI snippets from English into ${langName}.`,
      `OUTPUT FORMAT: respond with the ${langName} translation ONLY — no quotes, no preface, no explanation, no acknowledgement, no commentary.`,
      `If the input is empty, ambiguous, a number, a date, or a proper noun, return it UNCHANGED.`,
      `Never write phrases like "I'm ready", "Please provide", "I will translate", "Sure". Just the translation.`,
      `Tone: warm and friendly. Audience: women's sports community in Somaliland. Match the source's length and energy.`,
      `Preserve proper nouns: Sarreya Sport, PRUEBA, Hargeisa, Somaliland.`,
    ].join(" ");

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 512,
        system,
        messages: [
          { role: "user", content: `Translate to ${langName}: ${text}` },
        ],
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ translation: text, error: `api ${res.status}` }, { status: 200 });
    }
    const j = await res.json();
    const raw = (j?.content?.[0]?.text || "").trim();

    if (!raw || looksLikeMetaResponse(raw, text)) {
      return NextResponse.json({ translation: text, error: "meta-response" }, { status: 200 });
    }

    return NextResponse.json({ translation: raw }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ translation: payloadText, error: e?.message }, { status: 200 });
  }
}
