"use client";

import Image from "next/image";
import {
  createContext,
  useContext,
  useId,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";
import { IconPlayerPlayFilled } from "@tabler/icons-react";
import styles from "@/styles/homepage.module.css";

export type FilmProps = {
  title: string;
  poster: string;
  portraitStills?: [string, string];
  duration: string;
  source: { playbackId: string } | { file: string };
};

const Playback = createContext<{
  active: string | null;
  play: Dispatch<string>;
} | null>(null);

export function FilmGroup({ children }: { children: ReactNode }) {
  const [active, play] = useState<string | null>(null);
  return (
    <Playback.Provider value={{ active, play }}>{children}</Playback.Provider>
  );
}

function SideStill({ src }: { src: string }) {
  return (
    <span className={styles.sideStill}>
      <Image src={src} alt="" fill sizes="(max-width: 980px) 33vw, 312px" />
    </span>
  );
}

export default function Film({
  title,
  poster,
  portraitStills,
  duration,
  source,
}: FilmProps) {
  const id = useId();
  const playback = useContext(Playback);
  if (!playback) throw new Error("Film must be inside a FilmGroup");
  return (
    <div
      className={
        portraitStills ? `${styles.player} ${styles.portrait}` : styles.player
      }
    >
      {portraitStills && <SideStill src={portraitStills[0]} />}
      {playback.active !== id ? (
        <button
          className={styles.poster}
          type="button"
          aria-label={`Play ${title}, ${duration}`}
          onClick={() => playback.play(id)}
        >
          <span className={styles.cover}>
            <Image
              src={poster}
              alt=""
              fill
              sizes={
                portraitStills
                  ? "(max-width: 680px) 100vw, (max-width: 980px) 33vw, 312px"
                  : "(max-width: 980px) 100vw, 936px"
              }
            />
          </span>
          <span className={styles.play}>
            <IconPlayerPlayFilled aria-hidden size={30} />
          </span>
          <span className={styles.duration}>{duration}</span>
        </button>
      ) : "playbackId" in source ? (
        <iframe
          title={title}
          src={`https://player.mux.com/${encodeURIComponent(source.playbackId)}?autoplay=true&disable-mux-data=true&title=0`}
          allow="accelerometer; gyroscope; autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          ref={(player) => {
            player?.focus();
          }}
        />
      ) : (
        <video
          controls
          tabIndex={0}
          playsInline
          autoPlay
          aria-label={title}
          src={source.file}
          poster={poster}
          ref={(player) => {
            player?.focus();
          }}
        />
      )}
      {portraitStills && <SideStill src={portraitStills[1]} />}
    </div>
  );
}
