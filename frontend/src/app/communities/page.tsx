import { getCommunities, getSessions, realMoments, momentStats } from "@/lib/api";
import { CommunityCard } from "@/components/CommunityCard";

// Communities to hide from the public list (test entries, internal-only, etc.)
const HIDDEN_ENTITY_IDS = new Set<string>([
  "AIFS Consortium",
  "aifs-consortium",
]);

// Defensively hide zero-address / raw-hex test entities (e.g. a stray 0x0000…e0).
const isJunkEntity = (id: string) => /^0x0{6,}/i.test(id);

export default async function CommunitiesPage() {
  let communities;
  try {
    communities = await getCommunities();
  } catch {
    communities = null;
  }

  let visible = communities
    ? communities.filter(
        (c) => !HIDDEN_ENTITY_IDS.has(c.entity_id) && !isJunkEntity(c.entity_id)
      )
    : null;

  // Recompute each card's headline stats from genuine community moments only
  // (drops dev/test attestations), so the list matches the community detail page.
  if (visible) {
    visible = await Promise.all(
      visible.map(async (c) => {
        try {
          const res = await getSessions(c.entity_id, 1, 100);
          const s = momentStats(realMoments(res.data || []));
          return {
            ...c,
            total_sessions: s.sessions,
            total_participants: s.participants,
            total_decisions: 0,
          };
        } catch {
          return c;
        }
      })
    );
    // Hide communities that have no genuine moments once test records are removed.
    visible = visible.filter((c) => c.total_sessions > 0);
  }

  return (
    <div className="max-w-5xl mx-auto px-5 py-12 sm:py-16">
      <h1 className="font-display text-5xl sm:text-7xl mb-3">Communities</h1>
      <p className="text-soft text-xl mb-12">
        Communities using PRUEBA to keep permanent records of their work.
      </p>

      {visible === null ? (
        <div className="border border-[var(--border)] rounded-lg p-8 text-center">
          <p className="text-muted">
            Could not reach the indexer API. Make sure the PRUEBA indexer is
            running and NEXT_PUBLIC_API_URL is set.
          </p>
        </div>
      ) : visible.length === 0 ? (
        <div className="border border-[var(--border)] rounded-lg p-8 text-center">
          <p className="text-muted">
            No communities indexed yet. Attestations will appear here once the
            indexer picks them up from Base.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((c) => (
            <CommunityCard key={c.entity_id} community={c} />
          ))}
        </div>
      )}
    </div>
  );
}
