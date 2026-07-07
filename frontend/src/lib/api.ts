/**
 * PRUEBA Dashboard — API client
 * Talks to the indexer REST API.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3300";

// ─── Types ────────────────────────────────────────────────────────────────

export interface Community {
  entity_id: string;
  name: string | null;
  description: string | null;
  created_at: number;
  total_sessions: number;
  total_decisions: number;
  total_participants: number;
}

export interface CommunityStats {
  total_sessions: number;
  total_decisions: number;
  total_participants: number;
  first_attestation: number | null;
  latest_attestation: number | null;
}

export interface Attestation {
  uid: string;
  schema_type: "activity" | "governance";
  entity_id: string;
  ref_cid: string;
  ref_uid?: string | null;
  timestamp: number;
  attested_by: string;
  tx_hash: string;
  block_number: number;
  metadata: any | null;
  /** The list endpoints return metadata as a JSON *string* under this key;
   *  the single-attestation endpoint returns a parsed object under `metadata`. */
  metadata_json?: string | null;
  corrects?: AttestationChainEntry | null;
  corrected_by?: AttestationChainEntry[];
}

export interface AttestationChainEntry {
  uid: string;
  timestamp: number;
  entity_id: string;
  schema_type: "activity" | "governance";
  metadata: any | null;
}

export interface PaginatedResponse<T> {
  ok: boolean;
  data: T[];
  page: number;
  limit: number;
  total: number;
}

// ─── Record curation ────────────────────────────────────────────────────────
// The indexer holds every on-chain attestation, including dev/test ones written
// while building the tool. These helpers normalise metadata and surface only the
// genuine community moments (used by the public community + record views).

/** Return the parsed metadata object regardless of which endpoint shape we got. */
export function attMeta(att: Attestation): any {
  if (att.metadata && typeof att.metadata === "object") return att.metadata;
  if (typeof att.metadata_json === "string") {
    try {
      return JSON.parse(att.metadata_json);
    } catch {
      return {};
    }
  }
  return att.metadata ?? {};
}

// Summaries that mark a record as a build/test artefact, not a community moment.
const TEST_RECORD_RE =
  /\btest\b|\bpipeline\b|schema v\d|pre-demo|end-to-end|bot workflow|validation|protocol development|team members? spent/i;

/**
 * Genuine community moments only: parse metadata, drop superseded records
 * (kept in a correction chain via `ref_uid`), and drop empty / dev / test ones.
 * Returns records sorted newest-first, each with `metadata` populated.
 */
export function realMoments(atts: Attestation[]): Attestation[] {
  const superseded = new Set(
    atts.map((a) => a.ref_uid).filter((u): u is string => !!u)
  );
  return atts
    .map((a) => ({ ...a, metadata: attMeta(a) }))
    .filter((a) => !superseded.has(a.uid))
    .filter((a) => {
      const summary = String(a.metadata?.summary || "").trim();
      if (!summary) return false;
      if (TEST_RECORD_RE.test(summary)) return false;
      if (!a.metadata?.participantCount) return false;
      return true;
    })
    .sort((a, b) => b.timestamp - a.timestamp);
}

/** Aggregate stats computed from a set of moments (keeps grid + stats consistent). */
export function momentStats(atts: Attestation[]): {
  sessions: number;
  participants: number;
  first: number | null;
} {
  return {
    sessions: atts.length,
    participants: atts.reduce(
      (n, a) => n + (Number(a.metadata?.participantCount) || 0),
      0
    ),
    first: atts.length ? Math.min(...atts.map((a) => a.timestamp)) : null,
  };
}

// ─── Fetchers ─────────────────────────────────────────────────────────────

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { next: { revalidate: 30 } });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  const json = await res.json();
  return json.data ?? json;
}

export async function getCommunities(): Promise<Community[]> {
  return get<Community[]>("/api/communities");
}

export async function getCommunity(entityId: string): Promise<Community> {
  return get<Community>(`/api/communities/${entityId}`);
}

export async function getCommunityStats(entityId: string): Promise<CommunityStats> {
  return get<CommunityStats>(`/api/communities/${entityId}/stats`);
}

export async function getSessions(
  entityId: string,
  page = 1,
  limit = 20
): Promise<PaginatedResponse<Attestation>> {
  const res = await fetch(
    `${BASE}/api/communities/${entityId}/sessions?page=${page}&limit=${limit}`,
    { next: { revalidate: 30 } }
  );
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

export async function getDecisions(
  entityId: string,
  page = 1,
  limit = 20
): Promise<PaginatedResponse<Attestation>> {
  const res = await fetch(
    `${BASE}/api/communities/${entityId}/decisions?page=${page}&limit=${limit}`,
    { next: { revalidate: 30 } }
  );
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

export async function getAttestation(uid: string): Promise<Attestation> {
  return get<Attestation>(`/api/attestations/${uid}`);
}
