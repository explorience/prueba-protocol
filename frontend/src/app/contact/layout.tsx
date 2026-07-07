// Server-component wrapper exists so the metadata export is honored.
// The form itself is a client component (../contact/page.tsx).

export const metadata = {
  title: "Talk to us",
  description:
    "Get in touch about adding your community to PRUEBA, asking questions, or collaborating. We read every message.",
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
