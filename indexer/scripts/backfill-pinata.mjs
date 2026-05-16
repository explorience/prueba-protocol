#!/usr/bin/env node
/**
 * Backfill IPFS metadata for v1 attestations.
 *
 * v1 schema stored activityRef/proposalRef as bytes32 — IPFS CIDs got truncated
 * from 46 chars to 32. The indexer can't fetch metadata from chain alone.
 *
 * This script:
 *   1. Reads all attestations from indexer DB where metadata_json IS NULL
 *   2. Queries Pinata's pinList API for all our pinned files
 *   3. Matches each attestation's truncated CID to the full CID by prefix
 *   4. Fetches the full IPFS metadata
 *   5. Updates the indexer DB
 */

import Database from "better-sqlite3";
import https from "node:https";

const DB_PATH = process.env.DB_PATH || "/mnt/storage/workspace/code/prueba-protocol/indexer/data/prueba.db";
const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_API_SECRET = process.env.PINATA_API_SECRET;
const IPFS_GATEWAY = process.env.IPFS_GATEWAY || "https://gateway.pinata.cloud/ipfs/";

if (!PINATA_API_KEY || !PINATA_API_SECRET) {
  console.error("PINATA_API_KEY and PINATA_API_SECRET required");
  process.exit(1);
}

function pinataListAll() {
  return new Promise((resolve, reject) => {
    // Paginate; pageLimit max 1000
    const all = [];
    function fetchPage(pageOffset) {
      const path = `/data/pinList?status=pinned&pageLimit=1000&pageOffset=${pageOffset}`;
      const options = {
        hostname: "api.pinata.cloud",
        path,
        method: "GET",
        headers: {
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_API_SECRET,
        },
      };
      const req = https.request(options, (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => {
          try {
            const parsed = JSON.parse(body);
            const rows = parsed.rows || [];
            all.push(...rows);
            if (rows.length === 1000) {
              fetchPage(pageOffset + 1000);
            } else {
              resolve(all);
            }
          } catch (e) {
            reject(new Error(`Pinata list bad JSON: ${body.slice(0, 200)}`));
          }
        });
      });
      req.on("error", reject);
      req.end();
    }
    fetchPage(0);
  });
}

function fetchJsonFromIpfs(cid) {
  return new Promise((resolve, reject) => {
    const url = new URL(IPFS_GATEWAY + cid);
    const options = {
      hostname: url.hostname,
      path: url.pathname,
      method: "GET",
    };
    const req = https.request(options, (res) => {
      let body = "";
      res.on("data", (c) => (body += c));
      res.on("end", () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          reject(new Error(`IPFS bad JSON for ${cid}: ${body.slice(0, 200)}`));
        }
      });
    });
    req.on("error", reject);
    req.end();
  });
}

function bytes32ToCidPrefix(hex) {
  // hex is "0x..." (64 hex chars = 32 bytes)
  const h = hex.startsWith("0x") ? hex.slice(2) : hex;
  const buf = Buffer.from(h, "hex");
  return buf.toString("utf8").replace(/\0+$/, "");
}

async function main() {
  console.log("[backfill] Opening DB:", DB_PATH);
  const db = new Database(DB_PATH);

  // Find attestations with no metadata
  const rows = db.prepare(
    "SELECT uid, ref_cid FROM attestations WHERE metadata_json IS NULL OR metadata_json = ''"
  ).all();
  console.log(`[backfill] Found ${rows.length} attestations missing metadata`);

  if (rows.length === 0) {
    console.log("[backfill] Nothing to backfill. Exiting.");
    db.close();
    return;
  }

  console.log("[backfill] Fetching Pinata pinned list...");
  const pinList = await pinataListAll();
  console.log(`[backfill] Pinata returned ${pinList.length} pinned objects`);

  // Build a map of CID prefix (first 32 chars) → full CID
  const prefixMap = new Map();
  for (const p of pinList) {
    const fullCid = p.ipfs_pin_hash;
    if (typeof fullCid === "string" && fullCid.length >= 32) {
      prefixMap.set(fullCid.slice(0, 32), fullCid);
    }
  }
  console.log(`[backfill] Built prefix index with ${prefixMap.size} unique CID prefixes`);

  const update = db.prepare("UPDATE attestations SET metadata_json = ? WHERE uid = ?");
  // Community table updates are handled by the indexer's saveAttestation path.
  // Backfill only fills metadata_json — community stats are derived from joins.
  const updateCommunity = { run: () => {} };

  let updated = 0, skipped = 0;
  for (const row of rows) {
    let prefix;
    // ref_cid for v1 is the hex bytes32; for v2 it's already a full CID
    if (row.ref_cid.startsWith("0x")) {
      prefix = bytes32ToCidPrefix(row.ref_cid);
    } else {
      // already a string CID — try direct fetch
      prefix = row.ref_cid;
    }

    const fullCid = prefixMap.get(prefix.slice(0, 32)) || (prefix.startsWith("Qm") && prefix.length >= 46 ? prefix : null);
    if (!fullCid) {
      console.log(`[backfill] No match for ${row.uid.slice(0, 16)}... prefix=${prefix}`);
      skipped++;
      continue;
    }

    try {
      const metadata = await fetchJsonFromIpfs(fullCid);
      // Store full CID alongside metadata for the API to use
      metadata.__fullCid = fullCid;
      update.run(JSON.stringify(metadata), row.uid);

      // Try to also bubble up community metadata
      const entityRow = db.prepare("SELECT entity_id FROM attestations WHERE uid = ?").get(row.uid);
      if (entityRow && metadata.community) {
        updateCommunity.run(
          entityRow.entity_id,
          metadata.community || null,
          metadata.location || metadata.facilityLocation || null,
          typeof metadata.participantCount === "number" ? metadata.participantCount : null,
          Math.floor(Date.now() / 1000)
        );
      }
      updated++;
      console.log(`[backfill] ✓ ${row.uid.slice(0, 16)}... → ${fullCid}`);
    } catch (e) {
      console.warn(`[backfill] IPFS fetch failed for ${fullCid}:`, e.message);
      skipped++;
    }
  }

  console.log(`[backfill] Done. Updated ${updated}, skipped ${skipped}`);
  db.close();
}

main().catch((e) => {
  console.error("[backfill] Fatal:", e);
  process.exit(1);
});
