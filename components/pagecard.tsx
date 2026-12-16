import Image from "next/image";
import { IconArrowUpRight } from "@tabler/icons-react";
import styles from "@/styles/homepage.module.css";

export type Pictures = [string] | [string, string, string];

interface PageCardProps {
  images: Pictures;
  title: string;
  description: string;
  link: string;
}

export default function PageCard({
  images,
  title,
  description,
  link,
}: PageCardProps) {
  const single = images.length === 1;
  return (
    <a className={styles.card} href={link}>
      <div className={single ? styles.albumCover : styles.collage}>
        {images.map((image, index) => (
          <div key={image}>
            <Image
              src={image}
              alt=""
              fill
              sizes={
                single
                  ? "(max-width: 760px) 46vw, (max-width: 1000px) 22vw, 222px"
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
