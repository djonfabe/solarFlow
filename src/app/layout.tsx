import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://solarflow.app";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "SolarFlow — Propositions solaires pro en 30 minutes",
    template: "%s | SolarFlow",
  },
  description:
    "Dimensionnement hybride PV adapté à l'Afrique de l'Ouest, propositions DOCX brandées en FCFA, versionning automatique. Pour installateurs solaires UEMOA.",
  keywords: [
    "solaire Afrique", "installation solaire Burkina Faso", "dimensionnement PV", "devis solaire FCFA",
    "SolarFlow", "UEMOA solaire", "logiciel solaire", "proposition technique solaire",
  ],
  authors: [{ name: "Wiinon Energy" }],
  creator: "Wiinon Energy",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: APP_URL,
    siteName: "SolarFlow",
    title: "SolarFlow — Propositions solaires pro en 30 minutes",
    description:
      "Sortez une proposition technique solaire professionnelle et brandée en 30 minutes, pas en 2 jours. Adapté à l'Afrique de l'Ouest, en FCFA.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SolarFlow — Propositions solaires pro pour l'Afrique de l'Ouest",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SolarFlow — Propositions solaires pro en 30 minutes",
    description: "Dimensionnement hybride PV + DOCX brandé en FCFA pour installateurs UEMOA.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="font-sans antialiased">
        {children}
        {/* Plausible Analytics — GDPR-friendly, sans cookies */}
        {process.env.NODE_ENV === "production" && (
          <Script
            defer
            data-domain="solarflow.app"
            src="https://plausible.io/js/script.js"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
