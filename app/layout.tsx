import "@mantine/core/styles.css";
import {
  MantineProvider,
  ColorSchemeScript,
  mantineHtmlProps,
} from "@mantine/core";
import type { Metadata } from "next";
import BackToTop from "@/components/backtotop";
import GoatCounter from "@/components/goatcounter";
import OutboundLinks from "@/components/outboundlinks";
import skip from "@/styles/skip.module.css";
import theme from "@/styles/theme";
import "@/styles/global.css";

const description = "Laura and Cam’s wedding films, photographs and mini-moon.";

export const metadata: Metadata = {
  metadataBase: "https://www.wedding-race.com",
  title: "Wedding Race",
  description,
  robots: { index: false, follow: false },
  openGraph: {
    title: "Wedding Race",
    description,
    type: "website",
    siteName: "Wedding Race",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/favicon.svg", apple: "/icon512_rounded.png" },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme="dark" />
      </head>
      <body>
        <MantineProvider
          theme={{ ...theme, primaryShade: 2 }}
          defaultColorScheme="dark"
        >
          <a className={skip.skiplink} href="#main">
            Skip to main content
          </a>
          <main id="main">{children}</main>
          <BackToTop />
        </MantineProvider>
        <GoatCounter />
        <OutboundLinks />
      </body>
    </html>
  );
}
