import Image from "next/image";
import { IconArrowUpRight } from "@tabler/icons-react";
import styles from "@/styles/homepage.module.css";

export type Pictures = [string, string, string];

interface PageCardProps {
  images: Pictures;
  title: string;
  description: string;
  link: string;
  filmstrip?: boolean;
}

export default function PageCard({
  images,
  title,
  description,
  link,
  filmstrip,
}: PageCardProps) {
  return (
    <a className={styles.card} href={link}>
      <div className={filmstrip ? styles.filmstrip : styles.collage}>
        {images.map((image, index) => (
          <div key={image}>
            <Image
              src={image}
              alt=""
              fill
              sizes={
                filmstrip
                  ? "33vw"
                  : index === 0
                    ? "(max-width: 680px) 56vw, 270px"
                    : "(max-width: 680px) 38vw, 180px"
              }
            />
          </div>
        ))}
      </div>
      <div className={styles.cardText}>
        <h3>{title}</h3>
        <span>{description}</span>
        <IconArrowUpRight aria-hidden size={22} />
      </div>
    </a>
  );
}
