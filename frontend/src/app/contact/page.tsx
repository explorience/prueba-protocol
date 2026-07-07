"use client";

import { useState } from "react";
import T from "@/components/T";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setErrorMessage("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      organization: String(fd.get("organization") ?? ""),
      message: String(fd.get("message") ?? ""),
    };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setStatus("sent");
        form.reset();
      } else {
        setStatus("error");
        setErrorMessage(json.error ?? "Something went wrong. Please try again.");
      }
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Network error.");
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-12 sm:py-20">
      <h1 className="font-display text-5xl sm:text-7xl mb-6">
        <T>Talk to us</T>
      </h1>
      <p className="text-soft text-lg mb-10 leading-relaxed">
        <T>
          Want to add your community to PRUEBA? Curious about how it could work for
          your group? Have feedback, questions, or want to collaborate? We&rsquo;d
          love to hear from you. Drop a note below and we&rsquo;ll get back to you.
        </T>
      </p>

      {status === "sent" ? (
        <div className="border border-accent/40 bg-cream/40 rounded-xl p-8 text-center">
          <p className="font-display text-2xl mb-2 text-accent">
            <T>Thank you</T>
          </p>
          <p className="text-soft">
            <T>
              Your message has been sent. We&rsquo;ll be in touch soon.
            </T>
          </p>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="btn-secondary mt-6"
          >
            <T>Send another</T>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="name" className="block text-soft text-sm mb-1">
              <T>Your name</T>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              className="w-full px-4 py-3 rounded-lg border border-strong bg-transparent focus:outline-none focus:border-accent transition"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-soft text-sm mb-1">
              <T>Email</T>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full px-4 py-3 rounded-lg border border-strong bg-transparent focus:outline-none focus:border-accent transition"
            />
          </div>
          <div>
            <label htmlFor="organization" className="block text-soft text-sm mb-1">
              <T>Community / organisation</T>{" "}
              <span className="text-soft/60">
                <T>(optional)</T>
              </span>
            </label>
            <input
              id="organization"
              name="organization"
              type="text"
              className="w-full px-4 py-3 rounded-lg border border-strong bg-transparent focus:outline-none focus:border-accent transition"
            />
          </div>
          <div>
            <label htmlFor="message" className="block text-soft text-sm mb-1">
              <T>What&rsquo;s on your mind?</T>
            </label>
            <textarea
              id="message"
              name="message"
              required
              rows={6}
              className="w-full px-4 py-3 rounded-lg border border-strong bg-transparent focus:outline-none focus:border-accent transition resize-y"
            />
          </div>
          {status === "error" && (
            <div className="border border-red-400/40 bg-red-50/30 rounded p-4 text-sm text-red-600">
              {errorMessage}
            </div>
          )}
          <button
            type="submit"
            disabled={status === "sending"}
            className="btn-primary"
          >
            {status === "sending" ? <T>Sending...</T> : <T>Send</T>}
          </button>
        </form>
      )}

      <p className="text-sm text-soft mt-12 pt-8 border-t border-strong">
        <T>
          You can also email us directly at{" "}
        </T>
        <a
          href="mailto:1heenal@gmail.com?subject=PRUEBA%20enquiry"
          className="text-accent hover:underline"
        >
          1heenal@gmail.com
        </a>
        .
      </p>
    </div>
  );
}
