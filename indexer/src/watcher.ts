/**
 * PRUEBA Indexer — Block Watcher
 *
 * Polls Base mainnet every POLL_INTERVAL_MS, filters EAS `Attested` events
 * for PRUEBA schemas, decodes attestation data, fetches IPFS metadata,
 * and stores everything in SQLite.
 */

import { ethers } from "ethers";
import { config } from "./config.js";
import { saveAttestation, getMeta, setMeta, type Attestation } from "./db.js";

// ─── EAS ABI (minimal — only the Attested event + getAttestation) ─────────

const EAS_ABI = [
  "event Attested(address indexed recipient, address indexed attester, bytes32 uid, bytes32 indexed schema)",
  "function getAttestation(bytes32 uid) view returns (tuple(bytes32 uid, bytes32 schema, uint64 time, uint64 expirationTime, uint64 revocationTime, bytes32 refUID, address recipient, address attester, bool revocable, bytes data))",
];

// Schema ABI for decoding attestation data payloads
// v1: ref is bytes32 (truncated CID). v2: ref is string (full CID).
const ACTIVITY_SCHEMA_V1 = [
  { name: "entityId",    type: "bytes32" },
  { name: "activityRef", type: "bytes32" },
  { name: "timestamp",   type: "uint64"  },
  { name: "attestedBy",  type: "address" },
];
const ACTIVITY_SCHEMA_V2 = [
  { name: "entityId",    type: "bytes32" },
  { name: "activityRef", type: "string"  },
  { name: "timestamp",   type: "uint64"  },
  { name: "attestedBy",  type: "address" },
];
const GOVERNANCE_SCHEMA_V1 = [
  { name: "entityId",    type: "bytes32" },
  { name: "proposalRef", type: "bytes32" },
  { name: "timestamp",   type: "uint64"  },
  { name: "attestedBy",  type: "address" },
];
const GOVERNANCE_SCHEMA_V2 = [
  { name: "entityId",    type: "bytes32" },
  { name: "proposalRef", type: "string"  },
  { name: "timestamp",   type: "uint64"  },
  { name: "attestedBy",  type: "address" },
];

// Compatibility aliases (kept for any external references)
const ACTIVITY_SCHEMA = ACTIVITY_SCHEMA_V1;
const GOVERNANCE_SCHEMA = GOVERNANCE_SCHEMA_V1;

// ─── Watcher state ────────────────────────────────────────────────────────

let running = false;
let pollTimer: ReturnType<typeof setTimeout> | null = null;
let provider: ethers.JsonRpcProvider | null = null;

// ─── Helpers ──────────────────────────────────────────────────────────────

/**
 * Decode bytes32 that was encoded as `encodeBytes32String(str)` back to a string.
 * Falls back to hex if not valid UTF-8.
 */
function decodeBytes32(hex: string): string {
  try {
    return ethers.decodeBytes32String(hex);
  } catch {
    return hex; // Return raw hex if not a valid short string
  }
}

/**
 * Fetch JSON metadata from IPFS via the configured gateway.
 * Returns null on any error so the indexer keeps running.
 */
async function fetchIpfsMetadata(cid: string): Promise<Record<string, unknown> | null> {
  if (!cid || cid === "0x" + "0".repeat(64)) return null; // empty bytes32

  // cid may be a keccak256 hash (not a real CID) — skip fetch in that case
  // Real CIDs start with Qm (CIDv0) or ba (CIDv1)
  if (!cid.startsWith("Qm") && !cid.startsWith("ba") && !cid.startsWith("b")) {
    return null;
  }

  const url = `${config.IPFS_GATEWAY}${cid}`;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) {
      console.warn(`[watcher] IPFS fetch failed for ${cid}: HTTP ${res.status}`);
      return null;
    }
    return await res.json() as Record<string, unknown>;
  } catch (err) {
    console.warn(`[watcher] IPFS fetch error for ${cid}:`, (err as Error).message);
    return null;
  }
}

/**
 * Decode a bytes32-encoded IPFS CID back to its ASCII form (truncated to 32 chars).
 * Used for v1 schema where CIDs were stored as bytes32.
 */
function decodeBytes32Cid(hex: string): string {
  try {
    const buf = Buffer.from(hex.startsWith("0x") ? hex.slice(2) : hex, "hex");
    return buf.toString("utf8").replace(/\0+$/, "");
  } catch {
    return hex;
  }
}

/**
 * Decode raw `bytes` attestation data for Activity schema.
 * `version` selects v1 (bytes32 ref) or v2 (string ref).
 */
function decodeActivityData(data: string, version: "v1" | "v2"): {
  entityId: string;
  activityRef: string;
  timestamp: number;
  attestedBy: string;
} | null {
  try {
    const abiCoder = ethers.AbiCoder.defaultAbiCoder();
    const schema = version === "v2" ? ACTIVITY_SCHEMA_V2 : ACTIVITY_SCHEMA_V1;
    const types = schema.map((f) => f.type);
    const decoded = abiCoder.decode(types, data);
    const rawRef = decoded[1] as string;
    return {
      entityId:    decodeBytes32(decoded[0]),
      activityRef: version === "v2" ? rawRef : decodeBytes32Cid(rawRef),
      timestamp:   Number(decoded[2]),
      attestedBy:  decoded[3] as string,
    };
  } catch (err) {
    console.warn("[watcher] Failed to decode activity data:", (err as Error).message);
    return null;
  }
}

/**
 * Decode raw `bytes` attestation data for Governance schema.
 * `version` selects v1 (bytes32 ref) or v2 (string ref).
 */
function decodeGovernanceData(data: string, version: "v1" | "v2"): {
  entityId: string;
  proposalRef: string;
  timestamp: number;
  attestedBy: string;
} | null {
  try {
    const abiCoder = ethers.AbiCoder.defaultAbiCoder();
    const schema = version === "v2" ? GOVERNANCE_SCHEMA_V2 : GOVERNANCE_SCHEMA_V1;
    const types = schema.map((f) => f.type);
    const decoded = abiCoder.decode(types, data);
    const rawRef = decoded[1] as string;
    return {
      entityId:    decodeBytes32(decoded[0]),
      proposalRef: version === "v2" ? rawRef : decodeBytes32Cid(rawRef),
      timestamp:   Number(decoded[2]),
      attestedBy:  decoded[3] as string,
    };
  } catch (err) {
    console.warn("[watcher] Failed to decode governance data:", (err as Error).message);
    return null;
  }
}

// ─── Core polling loop ────────────────────────────────────────────────────

async function poll(): Promise<void> {
  if (!running) return;

  try {
    if (!provider) {
      provider = new ethers.JsonRpcProvider(config.BASE_RPC);
    }

    // All schemas to watch — v1 (bytes32 ref) and v2 (string ref).
    const schemaTargets: Array<{ uid: string; type: "activity" | "governance"; version: "v1" | "v2" }> = [];
    if (config.ACTIVITY_SCHEMA_UID)      schemaTargets.push({ uid: config.ACTIVITY_SCHEMA_UID, type: "activity", version: "v1" });
    if (config.ACTIVITY_SCHEMA_UID_V2)   schemaTargets.push({ uid: config.ACTIVITY_SCHEMA_UID_V2, type: "activity", version: "v2" });
    if (config.GOVERNANCE_SCHEMA_UID)    schemaTargets.push({ uid: config.GOVERNANCE_SCHEMA_UID, type: "governance", version: "v1" });
    if (config.GOVERNANCE_SCHEMA_UID_V2) schemaTargets.push({ uid: config.GOVERNANCE_SCHEMA_UID_V2, type: "governance", version: "v2" });

    if (schemaTargets.length === 0) {
      console.warn("[watcher] No schema UIDs configured — nothing to index.");
      scheduleNext();
      return;
    }

    const latestBlock = Number(await provider.getBlockNumber());

    // Determine start block
    const savedBlock = getMeta("last_block");
    let fromBlock = savedBlock
      ? parseInt(savedBlock, 10) + 1
      : config.START_BLOCK > 0
        ? config.START_BLOCK
        : latestBlock - 100; // default: last ~100 blocks on first run

    if (fromBlock > latestBlock) {
      scheduleNext();
      return;
    }

    // Cap batch size to avoid RPC limits
    const toBlock = Math.min(fromBlock + config.BLOCKS_PER_BATCH - 1, latestBlock);

    console.log(`[watcher] Scanning blocks ${fromBlock}–${toBlock} (latest: ${latestBlock})`);

    const eas = new ethers.Contract(config.EAS_CONTRACT, EAS_ABI, provider);

    for (const target of schemaTargets) {
      const filter = eas.filters.Attested(null, null, null, target.uid);

      let events: ethers.EventLog[];
      try {
        const raw = await eas.queryFilter(filter, fromBlock, toBlock);
        events = raw as ethers.EventLog[];
      } catch (err) {
        console.error(`[watcher] queryFilter error for ${target.type} ${target.version}:`, (err as Error).message);
        continue;
      }

      if (events.length > 0) {
        console.log(`[watcher] Found ${events.length} ${target.type} ${target.version} event(s)`);
      }

      for (const event of events) {
        try {
          await processEvent(event, target.type, target.version, eas);
        } catch (err) {
          console.error(`[watcher] Error processing event ${event.transactionHash}:`, err);
        }
      }
    }

    // Advance the stored last_block pointer
    setMeta("last_block", String(toBlock));
  } catch (err) {
    console.error("[watcher] Poll error:", err);
    // Reset provider on network errors so it reconnects
    provider = null;
  }

  scheduleNext();
}

async function processEvent(
  event: ethers.EventLog,
  schemaType: "activity" | "governance",
  schemaVersion: "v1" | "v2",
  eas: ethers.Contract
): Promise<void> {
  // uid is the 3rd indexed topic (args[2])
  const uid: string = event.args?.[2];
  if (!uid) {
    console.warn("[watcher] Event missing uid:", event);
    return;
  }

  // Fetch full attestation to get data payload
  type EasAttestation = {
    uid: string;
    schema: string;
    time: bigint;
    expirationTime: bigint;
    revocationTime: bigint;
    refUID: string;
    recipient: string;
    attester: string;
    revocable: boolean;
    data: string;
  };

  const att: EasAttestation = await eas.getAttestation(uid);

  // Skip revoked attestations
  if (att.revocationTime > 0n) {
    console.log(`[watcher] Skipping revoked attestation ${uid}`);
    return;
  }

  let entityId: string;
  let refCid: string;
  let timestamp: number;
  let attestedBy: string;
  let ipfsMeta: Record<string, unknown> | null = null;

  if (schemaType === "activity") {
    const decoded = decodeActivityData(att.data, schemaVersion);
    if (!decoded) return;
    entityId   = decoded.entityId;
    refCid     = decoded.activityRef;
    timestamp  = decoded.timestamp;
    attestedBy = decoded.attestedBy;
  } else {
    const decoded = decodeGovernanceData(att.data, schemaVersion);
    if (!decoded) return;
    entityId   = decoded.entityId;
    refCid     = decoded.proposalRef;
    timestamp  = decoded.timestamp;
    attestedBy = decoded.attestedBy;
  }

  // Attempt to fetch IPFS metadata (best-effort)
  ipfsMeta = await fetchIpfsMetadata(refCid);

  // refUID: zero bytes32 means "no parent". Store null for that case.
  const ZERO_UID = "0x" + "0".repeat(64);
  const refUid = att.refUID && att.refUID !== ZERO_UID ? att.refUID : null;

  const record: Attestation = {
    uid,
    schema_type: schemaType,
    entity_id:   entityId,
    ref_cid:     refCid,
    timestamp,
    attested_by: attestedBy,
    ref_uid:     refUid,
    tx_hash:     event.transactionHash,
    block_number: event.blockNumber,
    metadata_json: ipfsMeta ? JSON.stringify(ipfsMeta) : null,
  };

  // Extract community metadata from IPFS if available
  let communityMeta: { name?: string; description?: string; participantCount?: number } | undefined;
  if (ipfsMeta) {
    communityMeta = {
      name:             ipfsMeta.facilityName as string | undefined,
      description:      ipfsMeta.facilityLocation as string | undefined,
      participantCount: ipfsMeta.participantCount as number | undefined,
    };
  }

  saveAttestation(record, communityMeta);
  console.log(`[watcher] Saved ${schemaType} attestation ${uid} (entity: ${entityId})`);
}

function scheduleNext(): void {
  if (!running) return;
  pollTimer = setTimeout(poll, config.POLL_INTERVAL_MS);
}

// ─── Public API ───────────────────────────────────────────────────────────

export function startWatcher(): void {
  if (running) return;
  running = true;
  console.log(`[watcher] Starting — polling every ${config.POLL_INTERVAL_MS}ms`);
  // Kick off immediately
  void poll();
}

export function stopWatcher(): void {
  running = false;
  if (pollTimer) {
    clearTimeout(pollTimer);
    pollTimer = null;
  }
  if (provider) {
    provider.destroy();
    provider = null;
  }
  console.log("[watcher] Stopped.");
}
