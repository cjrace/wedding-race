"use client";

import Script from "next/script";

declare global {
  interface Window {
    // eslint-disable-next-line no-unused-vars
    goatcounter?: { count: (vars: { path: string }) => void };
  }
}

// One page view per load, sent by hand so the path is the pathname alone: no
// query string or fragment, so nothing from an old invitation link is kept.
// Without the setting (previews, local builds, tests) nothing is loaded.
export default function GoatCounter() {
  const endpoint = process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT;
  if (!endpoint) return null;
  return (
    <Script
      src="https://gc.zgo.at/count.js"
      strategy="afterInteractive"
      data-goatcounter={endpoint}
      data-goatcounter-settings='{"no_onload":true}'
      onReady={() =>
        window.goatcounter?.count({ path: window.location.pathname })
      }
    />
  );
}
