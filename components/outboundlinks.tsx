"use client";

import { useEffect } from "react";
import { outboundEvent, trackEvent } from "@/components/analytics";

// Counts a click on a link to one of the sites in the allowed list, such as
// the Google Photos albums. One listener covers every link on the page, and
// only the hostname is ever used. Other links, including mailto: ones, are
// not counted.
export default function OutboundLinks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const name = outboundEvent(link.href);
      if (name) trackEvent(name);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
