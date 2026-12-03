import { Nav } from "@/components/Nav";
import { NewsletterFlash } from "@/components/NewsletterFlash";
import { ScrollSubscribeModal } from "@/components/ScrollSubscribeModal";
import { AnalyticsConsent } from "@/components/AnalyticsConsent";
import { DsMetrics } from "@/components/DsMetrics";
import { SiteFooter } from "@/components/SiteFooter";
import { THEME_STORAGE_KEY } from "@/lib/theme-storage";
import { getAppBaseUrl } from "@/lib/app-base-url";
import type { Metadata, Viewport } from "next";
import { Source_Code_Pro, Source_Sans_3, Source_Serif_4 } from "next/font/google";
import { SkipLink } from "@bocalma/ds";
import Script from "next/script";
import { Suspense } from "react";
import "./globals.css";
import { dsDark, dsLight } from "@/lib/ds-tokens";

// Tipografía elegida en el specimen de @bocalma/ds (docs/typography.md): titulares serif, lectura sans.
const display = Source_Serif_4({ variable: "--font-display", subsets: ["latin", "latin-ext"], display: "swap" });
const body = Source_Sans_3({ variable: "--font-body", subsets: ["latin", "latin-ext"], display: "swap" });
const mono = Source_Code_Pro({ variable: "--font-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(getAppBaseUrl()),
  title: {
    default: "Despolarizados",
    template: "%s · Despolarizados",
  },
  description:
    "Noticias agrupadas desde varios medios para ver el contexto y reducir sesgos de lectura.",
  icons: {
    icon: [
      { url: "/icon", type: "image/png", sizes: "32x32" },
      { url: "/logo.svg", type: "image/svg+xml" },
    ],
    shortcut: ["/icon"],
    apple: [{ url: "/apple-icon", type: "image/png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: dsDark.color.surface },
    { color: dsLight.color.surface },
  ],
};

const themeInitScript = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var t=localStorage.getItem(k);if(t==="dark"){document.documentElement.classList.add("dark")}else{document.documentElement.classList.remove("dark")}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-theme="despolarizados"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-fg">
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <SkipLink href="#main">Saltar al contenido</SkipLink>
        <AnalyticsConsent />
        <DsMetrics />
        <Nav />
        <Suspense fallback={null}>
          <NewsletterFlash />
        </Suspense>
        <ScrollSubscribeModal />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
