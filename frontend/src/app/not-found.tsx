import T from "@/components/T";

export const metadata = {
  title: "Not found",
};

export default function NotFound() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute -top-32 -left-20 w-80 h-80 rounded-full gradient-sun opacity-30 blur-3xl pointer-events-none" />
      <div className="absolute top-40 -right-24 w-96 h-96 rounded-full gradient-rose opacity-25 blur-3xl pointer-events-none" />

      <section className="relative min-h-[70vh] flex items-center">
        <div className="max-w-2xl mx-auto px-5 text-center py-24 fadeup">
          <span className="sticker bg-cream text-accent mb-6">404</span>
          <h1 className="font-display text-5xl sm:text-7xl mb-6">
            <T>This moment isn&rsquo;t here.</T>
          </h1>
          <p className="text-soft text-xl sm:text-2xl max-w-xl mx-auto mb-10">
            <T>
              The page you were looking for moved, was never saved, or
              hasn&rsquo;t happened yet.
            </T>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a href="/" className="btn-primary">
              <T>Back to home</T>
            </a>
            <a href="/communities" className="btn-secondary">
              <T>See communities</T>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
