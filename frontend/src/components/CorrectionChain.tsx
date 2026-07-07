import Link from "next/link";
import T from "@/components/T";
import type { AttestationChainEntry } from "@/lib/api";
import { formatDate, bigPhrase } from "@/lib/activity";

/** Banner shown on a "corrected" attestation that links to newer versions. */
export function CorrectedByBanner({ entries }: { entries: AttestationChainEntry[] }) {
  if (!entries || entries.length === 0) return null;
  const latest = entries[entries.length - 1];
  return (
    <div className="bg-sun text-black rounded-2xl p-5 sm:p-6 mb-8 fadeup">
      <p className="label mb-2">
        ✦ <T>This record was updated</T>
      </p>
      <p className="font-display text-xl sm:text-2xl leading-snug mb-3">
        <T>A newer version of this record is available, with corrections or added details.</T>
      </p>
      <Link
        href={`/attestations/${latest.uid}`}
        className="inline-flex items-center gap-2 bg-black text-white px-4 py-2 rounded-full label hover:bg-accent"
      >
        <T>See the updated record</T>
        <span>→</span>
      </Link>
    </div>
  );
}

/** Inline note shown on a correction itself, linking back to the original. */
export function CorrectsNote({ original }: { original: AttestationChainEntry }) {
  const phrase = bigPhrase(original.metadata || {});
  const date = formatDate(original.metadata?.date || original.timestamp);
  return (
    <div className="border-l-4 border-soft pl-5 sm:pl-6 mb-10 fadeup">
      <p className="label text-soft mb-2">
        ✦ <T>This is an update to an earlier record</T>
      </p>
      <Link
        href={`/attestations/${original.uid}`}
        className="block group"
      >
        <p className="text-soft hover:text-accent">
          <span className="font-bold">{phrase}</span>
          <span className="ml-2 text-sm">· {date}</span>
          <span className="ml-2 text-sm">→</span>
        </p>
      </Link>
    </div>
  );
}
