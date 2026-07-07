import { getAttestation } from "@/lib/api";
import Link from "next/link";
import T from "@/components/T";
import TechnicalProof from "@/components/TechnicalProof";
import PhotoGallery from "@/components/PhotoGallery";
import { CorrectedByBanner, CorrectsNote } from "@/components/CorrectionChain";
import { activityEmoji, activityGradient, formatDate, photoUrl, bigPhrase, entitySlug } from "@/lib/activity";

export default async function AttestationDetailPage({
  params,
}: {
  params: { uid: string };
}) {
  let att;
  try {
    att = await getAttestation(params.uid);
  } catch {
    return (
      <div className="text-center py-24 max-w-md mx-auto px-5">
        <div className="text-7xl mb-5">🤔</div>
        <p className="font-display text-3xl mb-4"><T>Not found.</T></p>
        <p className="text-soft mb-8"><T>We couldn't find this record.</T></p>
        <Link href="/" className="btn-primary"><T>Home</T></Link>
      </div>
    );
  }

  const metadata: any = att.metadata || {};
  const photo = metadata.photos?.[0] ? photoUrl(metadata.photos[0]) : null;
  const type = metadata.type || metadata.activityType || (att.schema_type === "governance" ? "decision" : "session");
  const phrase = bigPhrase(metadata);
  const date = formatDate(metadata.date || att.timestamp);
  const community = metadata.community || att.entity_id;
  const summary = metadata.summary;
  const correctedBy = att.corrected_by || [];
  const corrects = att.corrects;

  return (
    <article>
      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative w-full overflow-hidden bg-[#0a0a0a]">
        <div className="relative aspect-[5/4] sm:aspect-[16/9] min-h-[460px] sm:min-h-[560px]">
          {photo ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40" />
            </>
          ) : (
            <div className={`absolute inset-0 ${activityGradient(type)} flex items-center justify-center`}>
              <span className="text-[180px] sm:text-[280px] text-white drop-shadow-2xl">{activityEmoji(type)}</span>
            </div>
          )}

          <Link
            href={`/communities/${encodeURIComponent(att.entity_id)}`}
            className="absolute top-5 left-5 sm:top-6 sm:left-6 inline-flex items-center gap-1.5 bg-white/95 backdrop-blur text-black px-4 py-2 rounded-full label hover:bg-cream"
          >
            ← <T>Back</T>
          </Link>

          <div className="relative h-full max-w-5xl mx-auto px-5 sm:px-8 pt-20 pb-10 sm:pb-14 flex flex-col justify-end fadeup">
            <p className="label text-white/85 mb-4">{community}</p>
            <h1 className="font-display-tight text-white text-5xl sm:text-7xl lg:text-8xl leading-[0.92] mb-3">
              <T>{phrase}</T>
            </h1>
            <p className="text-white/95 text-xl sm:text-2xl">{date}</p>
          </div>
        </div>
      </section>

      {/* ── BODY ─────────────────────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
        {/* If this record was superseded by a correction, show the banner first */}
        {correctedBy.length > 0 && <CorrectedByBanner entries={correctedBy} />}

        {/* If this IS a correction, link back to the original */}
        {corrects && <CorrectsNote original={corrects} />}

        {summary && summary !== phrase && (
          <div className="border-l-4 border-accent pl-6 sm:pl-8 mb-12 fadeup">
            <p className="font-display text-2xl sm:text-3xl leading-snug">
              <T>{summary}</T>
            </p>
          </div>
        )}

        <PhotoGallery photos={metadata.photos} />

        <div className="text-center mb-14">
          <Link
            href={`/communities/${encodeURIComponent(att.entity_id)}`}
            className="btn-primary"
          >
            <T>See all our records</T>
            <span>→</span>
          </Link>
        </div>

        <TechnicalProof
          uid={att.uid}
          txHash={att.tx_hash}
          attestedBy={att.attested_by}
          refCid={att.ref_cid}
          fullCid={metadata.__fullCid}
        />
      </section>
    </article>
  );
}
