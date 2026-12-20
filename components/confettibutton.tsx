"use client";

import { useState } from "react";
import Script from "next/script";
import { Button } from "@mantine/core";
import { useMounted } from "@mantine/hooks";
import { IconConfetti } from "@tabler/icons-react";
import { trackEvent } from "@/components/analytics";

export default function ConfettiButton() {
  const mounted = useMounted();
  // ConfettiPage displays a blocking domain warning on preview hosts.
  const live =
    mounted &&
    ["wedding-race.com", "www.wedding-race.com"].includes(
      window.location.hostname,
    );
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const [celebrating, setCelebrating] = useState(false);

  function celebrate() {
    setCelebrating(true);
    trackEvent("confetti:throw");
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.ConfettiPage.play();
    }
  }

  return (
    <>
      {live && (
        <Script
          async
          data-trigger="custom"
          src="https://run.confettipage.com/here.js"
          data-confetticode="U2FsdGVkX19hqXvA5xDZGLUX5pXbgNb7SHMLuraP0kEzX8uFVYqhVb+hP/+F9GkweHs8Slm0GHBP34GJVUuhc0qkJYegqvMS4DwhBDKDKtMKsA4/ImHeT4U1Tpi0H1jkiYWHvbdIj3/cxt7EZC9WTGhrNI45OWW7j6ve5Kel42BfCTt0woX/Q0VkMkJQsccZgzT0QqyIdz4CLCW2WJHwj6KCMzvEtRU62XuLEVD0AnsnMxgnq5GVF45G2JRrQPxZrqUEVnGkHYNoauI2FYoUx0nprRdX/WudKWRtse84Q9ugjSfpdlCp7KZh4jBPdjn/xuM48aBki6ajgjNwSjcrY1V2tdpcRiIzH8NX6Hmrm4drp+nAA8X8XwVdnPyjYYsa/TVEnwcR1T+vy9VAwxTJl/hfLOQukheSKnbz4RBGzcKwnvo29VstD04PK73AR43WO6/PB8r1g6gf6NzVxBx4HGI5kKboYdOym2oUnP+Q9U3h0RSM6RVMCUIWooNnL1qY7Rz6j8pMDLYtQUkb1t2Ly9tk4m+gi+8wJNz3Czf+gMe73Ni4AufZACHjlJ5zKta3QcMjbYfVrMP2sYIEyGnwGZjwtMp8LMBcZDVjszuJ8NXMiYmeke60skmro+ebis1eFl/tBQKbXR/ZiEl8WIuyXPqswPsotoW2u3t7YNmeK678NhUBMSWkIIr/EmkTZTUJK1g4xphqqUa3uVhSmNYIipKQlPJe66QWNit8a2S5MuFpHAM0bPKTUmvuVhNNqM9m"
          onReady={() =>
            setStatus(
              typeof window.ConfettiPage?.play === "function"
                ? "ready"
                : "failed",
            )
          }
          onError={() => setStatus("failed")}
        />
      )}
      <Button
        variant="default"
        radius="lg"
        onClick={celebrate}
        disabled={status !== "ready"}
        rightSection={<IconConfetti aria-hidden />}
      >
        {mounted && !live
          ? "Confetti on the live site only"
          : status === "failed"
            ? "Confetti unavailable"
            : celebrating
              ? "Another handful!"
              : "One more handful of confetti"}
      </Button>
    </>
  );
}
