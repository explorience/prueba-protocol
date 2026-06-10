import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";

export const runtime = "nodejs";

const RESEND_KEY_PATH =
  process.env.RESEND_API_KEY_PATH ?? "/home/heenal/.secrets/resend-api-key";
const RESEND_FROM = process.env.PRUEBA_RESEND_FROM ?? "alerts@rainbowroom.ca";
const TO_EMAIL = process.env.PRUEBA_CONTACT_TO ?? "1heenal@gmail.com";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loadResendKey(): string | null {
  // Prefer env var (works on Vercel + any other host).
  const envKey = process.env.RESEND_API_KEY?.trim();
  if (envKey) return envKey;
  // Fall back to file path (works on tej where the key lives at /home/heenal/.secrets/).
  try {
    return fs.readFileSync(RESEND_KEY_PATH, "utf8").trim();
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  let payload;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const name = String(payload?.name ?? "").trim().slice(0, 200);
  const email = String(payload?.email ?? "").trim().slice(0, 200);
  const organization = String(payload?.organization ?? "").trim().slice(0, 200);
  const message = String(payload?.message ?? "").trim().slice(0, 10_000);

  if (!name || !email || !message) {
    return NextResponse.json(
      { ok: false, error: "Name, email, and message are required" },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "That email address doesn't look right" },
      { status: 400 },
    );
  }

  const resendKey = loadResendKey();
  if (!resendKey) {
    console.error(`[contact] no Resend key (env RESEND_API_KEY unset and ${RESEND_KEY_PATH} unreadable)`);
    return NextResponse.json(
      { ok: false, error: "Email service is misconfigured. Try again later or email us directly." },
      { status: 500 },
    );
  }

  const subject = `[PRUEBA] new enquiry from ${name}`;
  const textBody =
    `New contact-form submission from pruebaprotocol.org\n\n` +
    `Name: ${name}\n` +
    `Email: ${email}\n` +
    (organization ? `Organisation: ${organization}\n` : "") +
    `\nMessage:\n${message}\n\n---\n` +
    `Reply directly to this email to respond.`;

  const htmlBody = `
    <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #c2410c;">New PRUEBA enquiry</h2>
      <p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
      ${organization ? `<p><strong>Organisation:</strong> ${escapeHtml(organization)}</p>` : ""}
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="color: #888; font-size: 0.85em;">
        Reply directly to this email to respond. Sent via the contact form on
        <a href="https://pruebaprotocol.org/contact">pruebaprotocol.org/contact</a>.
      </p>
    </div>
  `.trim();

  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: RESEND_FROM,
      to: [TO_EMAIL],
      reply_to: email,
      subject,
      text: textBody,
      html: htmlBody,
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    console.error(`[contact] Resend ${resp.status}: ${errText.slice(0, 300)}`);
    return NextResponse.json(
      { ok: false, error: "Failed to send. Try emailing us directly." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
