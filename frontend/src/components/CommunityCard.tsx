import Link from "next/link";
import type { Community } from "@/lib/api";

// Render a stat only when it has a value; pluralise correctly; use the
// accent colour so it's visible on the cream canvas (was text-white → invisible).
function Stat({ n, label }: { n: number; label: string }) {
  if (!n) return null;
  return (
    <span>
      <strong className="text-accent font-display">{n.toLocaleString()}</strong>{" "}
      {label}
      {n === 1 ? "" : "s"}
    </span>
  );
}

export function CommunityCard({ community }: { community: Community }) {
  const hasStats =
    community.total_sessions ||
    community.total_decisions ||
    community.total_participants;

  return (
    <Link
      href={`/communities/${encodeURIComponent(community.entity_id)}`}
      className="border border-strong rounded-2xl p-6 hover:border-[var(--accent)] transition block"
    >
      <h3 className="font-display text-2xl mb-2">
        {community.name || community.entity_id}
      </h3>
      {community.description && (
        <p className="text-sm text-soft mb-4 line-clamp-2">
          {community.description}
        </p>
      )}
      {hasStats ? (
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
          <Stat n={community.total_sessions} label="session" />
          <Stat n={community.total_decisions} label="decision" />
          <Stat n={community.total_participants} label="participant" />
        </div>
      ) : (
        <p className="text-sm text-soft">Records on Base →</p>
      )}
    </Link>
  );
}
