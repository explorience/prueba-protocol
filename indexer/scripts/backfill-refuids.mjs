#!/usr/bin/env node
/**
 * Backfill ref_uid column for previously-indexed attestations.
 *
 * The ref_uid column was added in this migration. Existing rows have
 * ref_uid=NULL. This script reads each attestation's refUID from chain
 * (via EAS getAttestation) and populates the column.
 */

import Database from "better-sqlite3";
import { ethers } from "ethers";

const DB_PATH = process.env.DB_PATH || "/mnt/storage/workspace/code/prueba-protocol/indexer/data/prueba.db";
const RPC = process.env.BASE_RPC || "https://mainnet.base.org";
const EAS_CONTRACT = process.env.EAS_CONTRACT || "0x4200000000000000000000000000000000000021";
const ZERO_UID = "0x" + "0".repeat(64);

const EAS_ABI = [
  "function getAttestation(bytes32 uid) view returns (tuple(bytes32 uid, bytes32 schema, uint64 time, uint64 expirationTime, uint64 revocationTime, bytes32 refUID, address recipient, address attester, bool revocable, bytes data))",
];

async function main() {
  const db = new Database(DB_PATH);

  const rows = db.prepare(
    "SELECT uid FROM attestations WHERE ref_uid IS NULL OR ref_uid = ''"
  ).all();

  console.log(`[refuids] ${rows.length} attestations missing ref_uid`);
  if (rows.length === 0) {
    db.close();
    return;
  }

  const provider = new ethers.JsonRpcProvider(RPC);
  const eas = new ethers.Contract(EAS_CONTRACT, EAS_ABI, provider);
  const update = db.prepare("UPDATE attestations SET ref_uid = ? WHERE uid = ?");

  async function fetchWithRetry(uid, attempts = 4) {
    for (let i = 0; i < attempts; i++) {
      try {
        return await eas.getAttestation(uid);
      } catch (e) {
        if (i === attempts - 1) throw e;
        const wait = 800 * (i + 1);
        await new Promise((r) => setTimeout(r, wait));
      }
    }
  }

  let updated = 0;
  for (const row of rows) {
    try {
      const att = await fetchWithRetry(row.uid);
      const refUid = att.refUID && att.refUID !== ZERO_UID ? att.refUID : null;
      update.run(refUid, row.uid);
      if (refUid) {
        console.log(`[refuids] ✓ ${row.uid.slice(0, 16)}... → corrects ${refUid.slice(0, 16)}...`);
      }
      updated++;
      // Pace to avoid RPC rate limits
      await new Promise((r) => setTimeout(r, 200));
    } catch (e) {
      console.warn(`[refuids] fail ${row.uid.slice(0, 16)}...:`, e.message);
    }
  }
  console.log(`[refuids] Done. ${updated}/${rows.length} processed.`);
  db.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
