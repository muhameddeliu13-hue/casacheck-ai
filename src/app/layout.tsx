import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { InstallHint } from "@/components/install-hint";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://casacheck-ai-jyzg.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CasaCheck AI — Scopri ciò che l'annuncio non ti dice",
    template: "%s · CasaCheck AI",
  },
  description:
    "CasaCheck AI analizza annunci immobiliari e documenti per aiutarti a individuare anomalie, informazioni mancanti e domande da fare prima di comprare casa in Italia.",
  applicationName: "CasaCheck AI",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: "CasaCheck AI",
    title: "CasaCheck AI — Scopri ciò che l'annuncio non ti dice",
    description:
      "Analisi indipendente di annunci immobiliari italiani: anomalie, informazioni mancanti e domande da fare prima di comprare casa.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary",
    title: "CasaCheck AI — Scopri ciò che l'annuncio non ti dice",
    description: "Analisi indipendente di annunci immobiliari italiani prima di comprare casa.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ServiceWorkerRegister />
        <InstallHint />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
