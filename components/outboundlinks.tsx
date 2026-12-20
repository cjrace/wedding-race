"use client";

import { useEffect } from "react";
import {
  isFixedEvent,
  outboundEvent,
  trackEvent,
} from "@/components/analytics";

// Counts a click on a link to another site, such as the Google Photos albums.
// One listener covers every link on the page. An album sends the fixed name in
// its data-event, and any other link sends only its hostname. Links within the
// site, and links that are not web pages such as mailto:, are not counted.
// A middle-click, which opens a link in a new tab, fires auxclick, not click.
export default function OutboundLinks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      // auxclick also fires for the right and side buttons, which open nothing
      if (event.type === "auxclick" && event.button !== 1) return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const fixed = link.dataset.event ?? "";
      const name = isFixedEvent(fixed) ? fixed : outboundEvent(link.href);
      if (name) trackEvent(name);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("auxclick", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("auxclick", onClick);
    };
  }, []);
  return null;
}
