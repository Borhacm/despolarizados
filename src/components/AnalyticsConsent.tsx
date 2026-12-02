"use client";

import Script from "next/script";
import { useEffect } from "react";
import { ConsentBanner } from "@bocalma/ds";
import { openConsentSettings } from "@bocalma/ds/analytics";

/*
 * Google Analytics + banner de cookies. El consentimiento se comparte con bocal.online y
 * sus subdominios: cookie `bocalma_consent` (granted|denied) en .bocal.online, misma lógica
 * que Bocalma-V0/lib/cookie-consent.ts y europa-en-datos (Consent.astro). Con el
 * consentimiento denegado, GA solo recibe mediciones sin cookies (Consent Mode v2).
 * Despolarizados mantiene su propia propiedad de GA.
 */

const GTAG_ID = "G-BJ1YBDGMN9";
const COOKIE = "bocalma_consent";
const PRIVACY_HREF = "https://www.bocal.online/es/privacy";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const initScript = `
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  var m = document.cookie.match(/(?:^|; )${COOKIE}=(granted|denied)/);
  var internal = false;
  try {
    var flag = new URLSearchParams(window.location.search).get("internal");
    if (flag === "on") window.localStorage.setItem("bocalma_internal_traffic", "1");
    if (flag === "off") window.localStorage.removeItem("bocalma_internal_traffic");
    internal = window.localStorage.getItem("bocalma_internal_traffic") === "1";
  } catch (e) {}
  window.gtag("consent", "default", {
    analytics_storage: m && m[1] === "granted" ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    wait_for_update: 500
  });
  window.gtag("js", new Date());
  if (internal) window.gtag("set", { traffic_type: "internal" });
  window.gtag("config", "${GTAG_ID}");
`;

export function AnalyticsConsent() {
  // Enlaces «Preferencias de cookies» marcados con data-open-consent reabren el banner del DS.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.("[data-open-consent]")) openConsentSettings();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      <Script id="google-consent-default" strategy="afterInteractive">
        {initScript}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GTAG_ID}`}
        strategy="afterInteractive"
      />

      <ConsentBanner
        regionLabel="Cookies"
        text={
          <>
            Usamos cookies propias necesarias y, si nos das tu consentimiento, cookies de Google
            Analytics para entender cómo se usa la web. <a href={PRIVACY_HREF}>Más información</a>
          </>
        }
        rejectLabel="Solo esenciales"
        acceptLabel="Aceptar todas"
      />
    </>
  );
}
