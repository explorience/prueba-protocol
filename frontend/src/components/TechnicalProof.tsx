"use client";

import { useState } from "react";
import T from "@/components/T";

export default function TechnicalProof({
  uid,
  txHash,
  attestedBy,
  refCid,
  fullCid,
}: {
  uid: string;
  txHash: string;
  attestedBy: string;
  refCid: string;
  fullCid?: string;
}) {
  const [open, setOpen] = useState(false);
  const ipfsCid = fullCid || (refCid && !refCid.startsWith("0x") ? refCid : null);

  return (
    <details
      open={open}
      onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
      className="rounded-2xl border border-strong bg-surface p-1.5"
    >
      <summary className="list-none cursor-pointer select-none flex items-center justify-between label text-soft hover:text-accent px-5 py-4">
        <span>🔐 <T>Verify on blockchain</T></span>
        <span className="text-base">{open ? "−" : "+"}</span>
      </summary>
      <div className="px-5 pb-5 pt-2 space-y-4 text-sm">
        <p className="text-soft">
          <T>For funders or auditors: this record lives permanently on Base.</T>
        </p>
        <Field label="UID" value={uid} />
        <Field label="Attested by" value={attestedBy} />
        <div className="flex flex-col gap-2 pt-2">
          <ExtLink href={`https://base.easscan.org/attestation/view/${uid}`}>EAS Scan →</ExtLink>
          <ExtLink href={`https://basescan.org/tx/${txHash}`}>BaseScan transaction →</ExtLink>
          {ipfsCid && (
            <ExtLink href={`https://gateway.pinata.cloud/ipfs/${ipfsCid}`}>IPFS metadata →</ExtLink>
          )}
        </div>
      </div>
    </details>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="label text-soft block mb-1">{label}</span>
      <span className="text-xs break-all font-mono">{value}</span>
    </div>
  );
}

function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-accent font-bold hover:underline"
    >
      {children}
    </a>
  );
}
