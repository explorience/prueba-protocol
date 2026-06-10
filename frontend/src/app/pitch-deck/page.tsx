import fs from "node:fs";
import path from "node:path";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const metadata = {
  title: "Pitch deck",
  description:
    "PRUEBA — Proof of Recognized Use, Evidence-Based Attestation. Full pitch deck.",
};

export const dynamic = "force-static";

export default function PitchDeckPage() {
  const filePath = path.join(process.cwd(), "content/pitch-deck.md");
  const content = fs.readFileSync(filePath, "utf8");

  return (
    <article className="max-w-3xl mx-auto px-5 py-12 sm:py-20 prose-prueba">
      <p className="text-sm text-soft mb-8 italic">
        This is a working pitch deck. Speaker notes (in indented blockquotes) are
        kept visible for transparency — they&rsquo;re what we say when walking
        through this in person.
      </p>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="font-display text-5xl sm:text-7xl mt-16 mb-6 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-display text-3xl sm:text-5xl mt-12 mb-4">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="font-display text-2xl sm:text-3xl mt-8 mb-3">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="text-soft text-lg leading-relaxed mb-5">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="text-soft text-lg leading-relaxed mb-6 list-disc pl-6 space-y-2">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="text-soft text-lg leading-relaxed mb-6 list-decimal pl-6 space-y-2">
              {children}
            </ol>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-6 pl-5 border-l-4 border-accent/40 bg-cream/40 py-3 pr-5 rounded-r text-sm italic text-soft">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              className="text-accent hover:underline"
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={href?.startsWith("http") ? "noopener" : undefined}
            >
              {children}
            </a>
          ),
          hr: () => <hr className="my-10 border-strong" />,
          code: ({ inline, children, ...props }: { inline?: boolean; children?: React.ReactNode } & React.HTMLAttributes<HTMLElement>) =>
            inline ? (
              <code
                className="px-1.5 py-0.5 rounded bg-cream text-accent text-sm font-mono"
                {...props}
              >
                {children}
              </code>
            ) : (
              <code className="block p-4 rounded bg-[#1a1a1a] text-cream text-sm font-mono overflow-x-auto" {...props}>
                {children}
              </code>
            ),
          pre: ({ children }) => (
            <pre className="my-6 p-0 bg-transparent overflow-x-auto">{children}</pre>
          ),
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto">
              <table className="min-w-full border border-strong rounded text-base">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-strong bg-cream/40 px-3 py-2 text-left font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-strong px-3 py-2 align-top text-soft">
              {children}
            </td>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[var(--text)]">{children}</strong>
          ),
        }}
      >
        {content}
      </ReactMarkdown>

      <div className="mt-16 pt-8 border-t border-strong flex flex-wrap gap-3">
        <a href="/" className="btn-secondary">
          ← Back to home
        </a>
        <a href="/about" className="btn-secondary">
          About PRUEBA
        </a>
        <a href="/contact" className="btn-primary">
          Talk to us
        </a>
      </div>
    </article>
  );
}
