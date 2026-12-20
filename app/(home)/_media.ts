import { existsSync } from "node:fs";
import { join } from "node:path";
import type { AlbumEvent } from "@/components/analytics";
import type { FilmProps } from "@/components/film";

function slideshow(
  name: string,
  playbackId?: string,
): FilmProps["source"] | undefined {
  if (playbackId) return { playbackId };
  const file = `/preview/${name}.mp4`;
  if (existsSync(join(process.cwd(), "public", file))) return { file };
}

export const wedding = slideshow("wedding", process.env.WEDDING_PLAYBACK_ID);
export const miniMoon = slideshow(
  "mini-moon",
  process.env.MINI_MOON_PLAYBACK_ID,
);

export function weddingHighlights(
  env: typeof process.env,
): FilmProps | undefined {
  const { HIGHLIGHTS_PLAYBACK_ID, HIGHLIGHTS_DURATION } = env;
  if (!HIGHLIGHTS_PLAYBACK_ID || !HIGHLIGHTS_DURATION) return;
  return {
    name: "highlights",
    title: "Wedding highlights",
    poster: "/memories/highlights.webp",
    portraitStills:
      env.HIGHLIGHTS_ORIENTATION === "portrait"
        ? ["/memories/highlights-left.webp", "/memories/highlights-right.webp"]
        : undefined,
    duration: HIGHLIGHTS_DURATION,
    source: { playbackId: HIGHLIGHTS_PLAYBACK_ID },
  };
}

export const videoAlbums: {
  title: string;
  cover: string;
  description: string;
  link: string;
  event: AlbumEvent;
}[] = [
  {
    title: "Getting ready",
    cover: "/memories/getting-ready.jpg",
    description: "81 snippets",
    link: "https://photos.app.goo.gl/b92NuHKJ1XZ2dXYU7",
    event: "album-open:getting-ready",
  },
  {
    title: "Ceremony and reception",
    cover: "/memories/ceremony.jpg",
    description: "307 snippets",
    link: "https://photos.app.goo.gl/AEpwAW65nKqn8cb47",
    event: "album-open:ceremony-and-reception",
  },
  {
    title: "The speeches",
    cover: "/memories/speeches.jpg",
    description: "4 videos",
    link: "https://photos.app.goo.gl/uweqJsxL48PS24YE8",
    event: "album-open:speeches",
  },
  {
    title: "First dance and cake cutting",
    cover: "/memories/first-dance.jpg",
    description: "2 videos",
    link: "https://photos.app.goo.gl/tzQZgYkt353Zkkxj9",
    event: "album-open:first-dance",
  },
];
