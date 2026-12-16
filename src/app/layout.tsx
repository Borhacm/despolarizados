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

// Sigue al sistema salvo que el usuario haya elegido lo contrario (modelo de dos estados de la
// guía "dark-mode-toggle" de Modern Web Guidance). Escucha cambios del sistema y de otras pestañas.
const themeInitScript = `(function(){var k=${JSON.stringify(THEME_STORAGE_KEY)},m=matchMedia("(prefers-color-scheme: dark)");function a(){var t=null;try{t=localStorage.getItem(k)}catch(e){}var d=t?t==="dark":m.matches;document.documentElement.classList.toggle("dark",d)}a();m.addEventListener("change",a);addEventListener("storage",function(e){if(e.key===k)a()})})();`;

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
