const { EAS, SchemaEncoder } = require("@ethereum-attestation-service/eas-sdk");
const { ethers } = require("ethers");

// Config
const EAS_CONTRACT_ADDRESS = "0x4200000000000000000000000000000000000021";
const CHAIN_ID = 8453;
const SCHEMA_UID = process.env.PRUEBA_ACTIVITY_SCHEMA_UID;
const PRIVATE_KEY = process.env.PRUEBA_BOT_PRIVATE_KEY;

if (!PRIVATE_KEY || !SCHEMA_UID) {
  console.log("Missing env vars: PRUEBA_BOT_PRIVATE_KEY and PRUEBA_ACTIVITY_SCHEMA_UID");
  process.exit(1);
}

// Initialize EAS
const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL || "https://mainnet.base.org");
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
const eas = new EAS(EAS_CONTRACT_ADDRESS);
eas.connect(wallet);

async function main() {
  console.log("Creating attestation...");

  // Load metadata
  const metadata = require('./demo-metadata.json');
  const metadataCid = "demoCID123"; // In real flow, this comes from Pinata
  
  // Prepare attestation
  const tx = await eas.attest({
    schema: SCHEMA_UID,
    data: {
      recipient: "0x0000000000000000000000000000000000000000", // Anyone
      expirationTime: 0,
      revocable: true,
      data: new SchemaEncoder("string community,string date,string type,uint8 participantCount,uint8 durationMinutes,string summary,string hash,string ipfsRef").encodeData([
        { name: "community", value: metadata.community, type: "string" },
        { name: "date", value: metadata.date, type: "string" },
        { name: "type", value: metadata.type, type: "string" },
        { name: "participantCount", value: metadata.participantCount, type: "uint8" },
        { name: "durationMinutes", value: metadata.durationMinutes, type: "uint8" },
        { name: "summary", value: metadata.summary, type: "string" },
        { name: "hash", value: metadata.hash, type: "string" },
        { name: "ipfsRef", value: metadataCid, type: "string" }
      ]),
      value: 0
    }
  });

  const newAttestationUID = await tx.wait();
  console.log("Attestation created:", newAttestationUID);
  console.log("View on EAS Scan: https://base.easscan.org/attestation/view/", newAttestationUID);
}

main().catch(console.error);