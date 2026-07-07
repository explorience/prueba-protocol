#!/usr/bin/env tsx
/**
 * PRUEBA v2 Schema Registration
 *
 * v2 schemas use `string` for activityRef/proposalRef so IPFS CIDs (46 chars)
 * are not truncated. v1 used bytes32 which silently chopped the CID.
 *
 * Activity v2:   "bytes32 entityId,string activityRef,uint64 timestamp,address attestedBy"
 * Governance v2: "bytes32 entityId,string proposalRef,uint64 timestamp,address attestedBy"
 *
 * Usage:
 *   PRUEBA_BOT_PRIVATE_KEY=0x... tsx scripts/register-schemas-v2.ts
 */

import { SchemaRegistry } from "@ethereum-attestation-service/eas-sdk";
import { ethers } from "ethers";

const SCHEMA_REGISTRY_BASE = "0x4200000000000000000000000000000000000020";
const BASE_RPC = "https://mainnet.base.org";

const ACTIVITY_V2 =
  "bytes32 entityId,string activityRef,uint64 timestamp,address attestedBy";
const GOVERNANCE_V2 =
  "bytes32 entityId,string proposalRef,uint64 timestamp,address attestedBy";

async function main() {
  const privateKey = process.env.PRUEBA_BOT_PRIVATE_KEY;
  if (!privateKey) {
    console.error("PRUEBA_BOT_PRIVATE_KEY required");
    process.exit(1);
  }

  const provider = new ethers.JsonRpcProvider(BASE_RPC);
  const signer = new ethers.Wallet(privateKey, provider);
  console.log("[v2] Wallet:", signer.address);

  const registry = new SchemaRegistry(SCHEMA_REGISTRY_BASE);
  registry.connect(signer);

  console.log("[v2] Registering activity v2:", ACTIVITY_V2);
  const aTx = await registry.register({
    schema: ACTIVITY_V2,
    resolverAddress: ethers.ZeroAddress,
    revocable: true,
  });
  const aUid = await aTx.wait();
  console.log("[v2] ✓ Activity v2 UID:", aUid);

  console.log("[v2] Registering governance v2:", GOVERNANCE_V2);
  const gTx = await registry.register({
    schema: GOVERNANCE_V2,
    resolverAddress: ethers.ZeroAddress,
    revocable: true,
  });
  const gUid = await gTx.wait();
  console.log("[v2] ✓ Governance v2 UID:", gUid);

  console.log("\n════════════════════════════════════════");
  console.log("Add to env:");
  console.log(`PRUEBA_ACTIVITY_SCHEMA_UID_V2=${aUid}`);
  console.log(`PRUEBA_GOVERNANCE_SCHEMA_UID_V2=${gUid}`);
  console.log("════════════════════════════════════════");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
