import { existsSync } from "node:fs";
import { join } from "node:path";
import type { FilmProps } from "@/components/film";
import type { Pictures } from "@/components/pagecard";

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

export function extraVideos(env: typeof process.env) {
  const { HIGHLIGHTS_PLAYBACK_ID, HIGHLIGHTS_DURATION, VIDEO_FOLDER_URL } = env;
  const highlights: FilmProps | undefined =
    HIGHLIGHTS_PLAYBACK_ID && HIGHLIGHTS_DURATION
      ? {
          title: "Wedding highlights",
          poster: "/memories/highlights.webp",
          portraitStills:
            env.HIGHLIGHTS_ORIENTATION === "portrait"
              ? [
                  "/memories/highlights-left.webp",
                  "/memories/highlights-right.webp",
                ]
              : undefined,
          duration: HIGHLIGHTS_DURATION,
          source: { playbackId: HIGHLIGHTS_PLAYBACK_ID },
        }
      : undefined;
  const folder = VIDEO_FOLDER_URL
    ? {
        title: "The full video gallery",
        description: "Watch the speeches, first dance and more on Google Drive",
        link: VIDEO_FOLDER_URL,
        images: [
          "/memories/clip-1.webp",
          "/memories/clip-2.webp",
          "/memories/clip-3.webp",
        ] as Pictures,
      }
    : undefined;
  return { highlights, folder };
}
