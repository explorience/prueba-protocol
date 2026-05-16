import T from "@/components/T";

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute -top-32 -left-20 w-80 h-80 rounded-full gradient-sun opacity-30 blur-3xl pointer-events-none" />
      <div className="absolute top-40 -right-24 w-96 h-96 rounded-full gradient-rose opacity-25 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-80 h-80 rounded-full gradient-pitch opacity-25 blur-3xl pointer-events-none" />

      <div className="relative min-h-[80vh] flex items-center">
        <div className="max-w-3xl mx-auto px-5 text-center py-24 sm:py-32 fadeup">
          <span className="sticker bg-cream text-accent mb-6">
            ✦ <T>The PRUEBA archive</T>
          </span>
          <h1 className="font-display text-6xl sm:text-8xl lg:text-9xl mb-6">
            <T>Real moments.</T><br />
            <span className="text-accent"><T>Saved forever.</T></span>
          </h1>
          <p className="text-soft text-xl sm:text-2xl max-w-xl mx-auto mb-10">
            <T>Communities keeping their own story. Together.</T>
          </p>
          <a href="/communities/Sarreya%20Sport" className="btn-primary">
            <T>See Sarreya Sport</T>
            <span>→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
