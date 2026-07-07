import T from "@/components/T";

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute -top-32 -left-20 w-80 h-80 rounded-full gradient-sun opacity-30 blur-3xl pointer-events-none" />
      <div className="absolute top-40 -right-24 w-96 h-96 rounded-full gradient-rose opacity-25 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-80 h-80 rounded-full gradient-pitch opacity-25 blur-3xl pointer-events-none" />

      <section className="relative min-h-[80vh] flex items-center">
        <div className="max-w-3xl mx-auto px-5 text-center py-24 sm:py-32 fadeup">
          <span className="sticker bg-cream text-accent mb-6">
            ✦ <T>PRUEBA · proof of community work</T>
          </span>
          <h1 className="font-display text-6xl sm:text-8xl lg:text-9xl mb-6">
            <T>Real moments.</T>
            <br />
            <span className="gradient-text">
              <T>Saved forever.</T>
            </span>
          </h1>
          <p className="text-soft text-xl sm:text-2xl max-w-2xl mx-auto mb-6">
            <T>
              Permanent, verifiable proof that communities gathered, decided, and acted —
              using the tools they already have. No wallets. No new apps. No English required.
            </T>
          </p>
          <p className="font-display text-2xl sm:text-3xl text-accent mb-10">
            <T>Built for the people who already do the work.</T>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a href="/communities/Sarreya%20Sport" className="btn-primary">
              <T>See Sarreya Sport</T>
              <span>→</span>
            </a>
            <a href="/how-it-works" className="btn-secondary">
              <T>How it works</T>
            </a>
          </div>
        </div>
      </section>

      {/* Concise "what is this" strip below the hero — explains without overwhelming */}
      <section className="relative max-w-5xl mx-auto px-5 pb-20 sm:pb-28 fadeup">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
          <div>
            <p className="font-display text-3xl sm:text-4xl mb-2">
              <T>1. Listen</T>
            </p>
            <p className="text-soft">
              <T>
                A bot in your group chat hears what your community is already saying — sessions,
                decisions, milestones — in Somali, Spanish, English, more.
              </T>
            </p>
          </div>
          <div>
            <p className="font-display text-3xl sm:text-4xl mb-2">
              <T>2. Confirm</T>
            </p>
            <p className="text-soft">
              <T>
                Three community members reply &ldquo;confirm.&rdquo; That shared confirmation
                is the proof — no wallets, no crypto literacy needed.
              </T>
            </p>
          </div>
          <div>
            <p className="font-display text-3xl sm:text-4xl mb-2">
              <T>3. Keep</T>
            </p>
            <p className="text-soft">
              <T>
                The moment is written permanently to Base via the Ethereum Attestation
                Service. Anyone can verify it. Funders, partners, future you.
              </T>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
