"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import T from "@/components/T";
import { activityEmoji, activityGradient, formatDate, photoUrl, bigPhrase, cycledColor } from "@/lib/activity";
import { realMoments, momentStats } from "@/lib/api";
import type { Community, Attestation, PaginatedResponse } from "@/lib/api";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3300";
const HERO_IMAGE = "/img/sarreya-hero.jpg";

export default function CommunityDetailPage() {
  const params = useParams();
  const entityId = decodeURIComponent(params.entityId as string);

  const [community, setCommunity] = useState<Community | null>(null);
  const [sessions, setSessions] = useState<Attestation[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${BASE}/api/communities/${encodeURIComponent(entityId)}`)
      .then((r) => r.json())
      .then((j) => setCommunity(j.data))
      .catch(() => setError("Couldn't load."));
  }, [entityId]);

  useEffect(() => {
    fetch(`${BASE}/api/communities/${encodeURIComponent(entityId)}/sessions?page=1&limit=100`)
      .then((r) => r.json())
      .then((j: PaginatedResponse<Attestation>) => setSessions(j.data || []))
      .catch(() => setError("Couldn't load."));
  }, [entityId]);

  // Only genuine community moments (drops dev/test records + superseded corrections).
  const moments = useMemo(() => realMoments(sessions ?? []), [sessions]);
  const stats = useMemo(() => momentStats(moments), [moments]);
  const sinceDate = useMemo(() => {
    if (!stats.first) return null;
    return new Date(stats.first * 1000).toLocaleDateString("en-US", { month: "short", year: "numeric" });
  }, [stats]);

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-20 text-center">
        <div className="text-6xl mb-4">🤔</div>
        <p className="text-soft text-xl"><T>Couldn't load. Try again in a moment.</T></p>
      </div>
    );
  }

  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative w-full overflow-hidden bg-[#0a0a0a]">
        <div className="relative aspect-[5/4] sm:aspect-[16/9] lg:aspect-[21/9] min-h-[500px] sm:min-h-[600px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_IMAGE}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

          <div className="relative h-full max-w-6xl mx-auto px-5 sm:px-8 pt-20 sm:pt-28 pb-14 sm:pb-20 flex flex-col justify-end fadeup">
            <h1 className="font-display-tight text-white text-[64px] sm:text-[110px] lg:text-[150px] leading-[0.92] mb-5">
              {community?.name || entityId}
            </h1>
            <p className="text-white/90 text-xl sm:text-3xl max-w-2xl">
              {community?.description ? (
                <em>{community.description}</em>
              ) : (
                <em><T>Women and girls' football in Somaliland.</T></em>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ── MARQUEE ─────────────────────────────────────────────────────── */}
      <section className="border-y-2 border-black overflow-hidden bg-accent text-white py-3.5">
        <div className="marquee-inner">
          <span className="display text-2xl sm:text-3xl px-6 inline-flex items-center gap-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} className="inline-flex items-center gap-6">
                WE PLAY · WE GATHER · WE DECIDE · WE STAY
                <span className="text-sun">✦</span>
              </span>
            ))}
          </span>
        </div>
      </section>

      {/* ── STATS ───────────────────────────────────────────────────────── */}
      {community && stats.sessions > 0 && (
        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <StatBlock
            value={stats.sessions}
            label={<T>Moments recorded</T>}
            bg="bg-surface"
            text="text-accent"
          />
          <StatBlock
            value={stats.participants}
            label={<T>Participants</T>}
            bg="bg-surface"
            text="text-white"
          />
          <StatBlock
            value={sinceDate || "—"}
            label={<T>Since</T>}
            bg="bg-surface"
            text="text-accent"
            isText
          />
        </section>
      )}

      {/* ── RECORDS ─────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20 sm:pb-28">
        <div className="mb-10 sm:mb-14 fadeup">
          <h2 className="font-display text-5xl sm:text-7xl mb-4">
            <T>Every moment, kept.</T>
          </h2>
          <p className="text-soft text-xl max-w-2xl">
            <T>What we did together, on the permanent record.</T>
          </p>
        </div>

        {sessions === null ? (
          <p className="text-soft text-xl py-12 text-center">…</p>
        ) : moments.length === 0 ? (
          <p className="text-soft text-xl py-12 text-center"><T>No records yet.</T></p>
        ) : (
          <ul className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {moments.map((att, i) => (
              <SessionCard key={att.uid} att={att} index={i} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatBlock({
  value,
  label,
  bg,
  text,
  tilt = "",
  isText,
}: {
  value: number | string;
  label: React.ReactNode;
  bg: string;
  text: string;
  tilt?: string;
  isText?: boolean;
}) {
  return (
    <div className={`relative ${bg} ${text} border border-strong rounded-3xl p-7 sm:p-8 ${tilt} pop`}>
      <div className={`font-display ${isText ? "text-4xl sm:text-5xl" : "text-6xl sm:text-7xl"} leading-none mb-3`}>
        {value}
      </div>
      <div className="label opacity-85">{label}</div>
    </div>
  );
}

function SessionCard({ att, index }: { att: Attestation; index: number }) {
  const meta: any = att.metadata || {};
  const photo = meta.photos?.[0] ? photoUrl(meta.photos[0]) : null;
  const type = meta.type || meta.activityType || "session";
  const phrase = bigPhrase(meta);
  const date = formatDate(meta.date || att.timestamp);
  const color = cycledColor(index);
  const tilt = index % 3 === 0 ? "card-tilt-l" : index % 3 === 2 ? "card-tilt-r" : "";

  return (
    <li className={`${tilt} pop`} style={{ animationDelay: `${Math.min(index * 0.06, 0.5)}s` }}>
      <Link href={`/attestations/${att.uid}`} className="block group">
        <div className={`relative w-full aspect-[4/3] overflow-hidden rounded-3xl bg-[#0a0a0a] ${photo ? "" : "gradient-" + (color === "accent" ? "rust" : color)}`}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo}
              alt=""
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-8xl drop-shadow-lg">{activityEmoji(type)}</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
          <span className="absolute top-3 left-3 sticker bg-white text-black wiggle-hover">
            {date}
          </span>
        </div>
        <div className="pt-5">
          <p className="font-display text-2xl sm:text-3xl leading-tight group-hover:text-accent transition-colors">
            <T>{phrase}</T>
          </p>
        </div>
      </Link>
    </li>
  );
}
