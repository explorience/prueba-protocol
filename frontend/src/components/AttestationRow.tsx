import Link from "next/link";
import type { Attestation } from "@/lib/api";

function truncate(s: string, n = 10): string {
  return s.length > n * 2 + 3 ? s.slice(0, n) + "..." + s.slice(-n) : s;
}

function formatDate(ts: number): string {
  return new Date(ts * 1000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function AttestationRow({ att }: { att: Attestation }) {
  const metadata = att.metadata as Record<string, unknown> | null;
  const summary = (metadata?.summary as string) || null;
  const participants = metadata?.participantCount ?? null;
  const duration = metadata?.durationMinutes ?? null;

  return (
    <Link
      href={`/attestations/${att.uid}`}
      className="flex items-start justify-between border-b border-[var(--border)] py-4 hover:bg-[var(--card)] px-3 rounded transition"
    >
      <div className="flex flex-col gap-1 flex-1 min-w-0 mr-4">
        {summary ? (
          <span className="text-sm">{summary}</span>
        ) : (
          <span className="text-sm font-mono">{truncate(att.uid, 8)}</span>
        )}
        <span className="text-xs text-muted">
          {formatDate(att.timestamp)}
          {participants != null && ` · ${participants} participants`}
          {duration != null && ` · ${duration} min`}
        </span>
      </div>
      <span className="text-xs px-2 py-1 rounded bg-[var(--card)] border border-[var(--border)] shrink-0">
        {att.schema_type === "activity" ? "Session" : "Decision"}
      </span>
    </Link>
  );
}
