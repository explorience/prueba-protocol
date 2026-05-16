import { photoUrl } from "@/lib/activity";
import T from "@/components/T";

/**
 * Renders the secondary photos for an attestation (photos[1..n]).
 * The first photo is already shown as the hero, so we skip it here.
 *
 * Layout: tight responsive grid, 2 cols mobile, 3 cols desktop.
 * Each photo is a tappable link to the full-size IPFS URL.
 */
export default function PhotoGallery({ photos }: { photos: string[] | undefined }) {
  if (!photos || photos.length <= 1) return null;
  const extras = photos.slice(1);

  return (
    <div className="mb-12">
      <p className="label text-soft mb-4">
        <T>More from this moment</T>
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {extras.map((cid, i) => (
          <a
            key={cid + i}
            href={photoUrl(cid)}
            target="_blank"
            rel="noopener noreferrer"
            className="block aspect-square overflow-hidden rounded-2xl bg-black/5 group"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoUrl(cid)}
              alt=""
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </a>
        ))}
      </div>
    </div>
  );
}
