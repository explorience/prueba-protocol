import T from "@/components/T";

export const metadata = {
  title: "About",
  description:
    "PRUEBA is an open-source attestation protocol that helps communities capture and verify real-world activity. Incubated through All In For Sport (AIFS) with SuperBenefit. First pilot: Sarreya Sport, Hargeisa.",
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-16 sm:py-24">
      <h1 className="font-display text-5xl sm:text-7xl mb-8">
        <T>About PRUEBA</T>
      </h1>

      <p className="text-xl text-soft mb-12 leading-relaxed">
        <T>
          PRUEBA — short for <em>Proof of Recognized Use, Evidence-Based Attestation</em> —
          gives communities a way to keep permanent, independently verifiable proof of their
          gatherings, decisions, and impact. We use the tools communities already have
          (WhatsApp, Telegram), in the languages they already speak, without ever asking
          anyone to touch a crypto wallet. Records live on Base via the Ethereum Attestation
          Service; metadata on IPFS.
        </T>
      </p>

      <section className="mb-12">
        <h2 className="font-display text-3xl sm:text-4xl mb-4">
          <T>How it came together</T>
        </h2>
        <p className="text-soft leading-relaxed mb-4">
          <T>
            PRUEBA was incubated through All In For Sport (AIFS), a global network exploring new models of trust, governance, and funding for grassroots sport, in collaboration with SuperBenefit. Through pilots with community organisations, funders, and technology partners, AIFS has been developing approaches to activity verification, community stewardship, and transparent capital allocation. PRUEBA emerged from this work as an open-source attestation protocol designed to help communities capture and verify real-world activity.
          </T>
        </p>
        <p className="text-soft leading-relaxed">
          <T>
            SuperBenefit describes itself as "a node in the regenerative ecosystem, harnessing web3 and AI to shift power and to grow new systems of coordination — open source, peer-to-peer, built to be forked." That ethos shapes how PRUEBA is built: the schemas are public, the code is open source, and any community or developer can fork what we&apos;ve made.
          </T>
        </p>
      </section>

      <section className="mb-12">
        <h2 className="font-display text-3xl sm:text-4xl mb-4">
          <T>The first pilot — Sarreya Sport</T>
        </h2>
        <p className="text-soft leading-relaxed">
          <T>
            Sarreya Sport is a women&apos;s football collective in Hargeisa, Somaliland,
            running training and tournaments since 2015. Sarreya is the first community
            piloting PRUEBA — capturing every session, every decision, every milestone as
            a permanent record they own and control. The records become evidence Sarreya
            can use with funders, partners, and the wider community of women and girls in
            sport across East Africa.
          </T>
        </p>
      </section>

      <section className="mb-12">
        <h2 className="font-display text-3xl sm:text-4xl mb-4">
          <T>Get involved</T>
        </h2>
        <p className="text-soft leading-relaxed mb-3">
          <T>
            If you run a community group anywhere in the world and you&apos;d like to
            explore using PRUEBA — to make your sessions, decisions, or impact
            permanently provable — reach out. We&apos;re onboarding pilot communities
            slowly so we can learn alongside each one.
          </T>
        </p>
        <p className="text-soft leading-relaxed">
          <T>
            For technical detail and source, see the GitHub repository linked below.
          </T>
        </p>
      </section>

      <section className="mb-12">
        <h2 className="font-display text-3xl sm:text-4xl mb-4">
          <T>Links</T>
        </h2>
        <ul className="space-y-3 text-lg">
          <li>
            <span className="text-soft">AIFS Consortium —</span>{" "}
            <a
              href="https://allinforsport.org"
              target="_blank"
              rel="noopener"
              className="text-accent hover:underline"
            >
              allinforsport.org
            </a>{" "}
            <span className="text-soft">·</span>{" "}
            <a
              href="https://allinforsport.substack.com"
              target="_blank"
              rel="noopener"
              className="text-accent hover:underline"
            >
              Blog (Substack)
            </a>
          </li>
          <li>
            <span className="text-soft">SuperBenefit —</span>{" "}
            <a
              href="https://superbenefit.org"
              target="_blank"
              rel="noopener"
              className="text-accent hover:underline"
            >
              superbenefit.org
            </a>
          </li>
          <li>
            <span className="text-soft">Sarreya Sport —</span>{" "}
            <a
              href="https://sarreya.org"
              target="_blank"
              rel="noopener"
              className="text-accent hover:underline"
            >
              sarreya.org
            </a>
          </li>
          <li>
            <span className="text-soft">GitHub repository —</span>{" "}
            <a
              href="https://github.com/explorience/prueba-protocol"
              target="_blank"
              rel="noopener"
              className="text-accent hover:underline"
            >
              explorience/prueba-protocol
            </a>
          </li>
          <li>
            <span className="text-soft">Read the full pitch / how-it-works —</span>{" "}
            <a
              href="/pitch-deck"
              className="text-accent hover:underline"
            >
              PRUEBA deck
            </a>
          </li>
          <li>
            <span className="text-soft">Get in touch —</span>{" "}
            <a
              href="/contact"
              className="text-accent hover:underline"
            >
              contact form
            </a>{" "}
            <span className="text-soft">or</span>{" "}
            <a
              href="mailto:1heenal@gmail.com?subject=PRUEBA%20enquiry"
              className="text-accent hover:underline"
            >
              1heenal@gmail.com
            </a>
          </li>
        </ul>
      </section>

      <p className="text-sm text-soft italic mt-12 pt-8 border-t border-strong">
        Built with care, in collaboration with the communities it serves.
      </p>
    </div>
  );
}
