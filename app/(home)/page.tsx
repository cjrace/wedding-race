import Image from "next/image";
import banner from "@/public/images/tipi-outside-arty-overlay.svg";
import Film, { FilmGroup } from "@/components/film";
import PageCard from "@/components/pagecard";
import ConfettiButton from "@/components/confettibutton";
import styles from "@/styles/homepage.module.css";
import { wedding, miniMoon, weddingHighlights, videoAlbums } from "./_media";

function PhotographyCredit() {
  return (
    <p className={styles.credit}>
      Photography by{" "}
      <a href="https://scottcarneyphotography.com/">Scott Carney Photography</a>
    </p>
  );
}

export default function HomePage() {
  const highlights = weddingHighlights(process.env);
  return (
    <FilmGroup>
      <div className={styles.page}>
        <header className={styles.intro}>
          <nav className={styles.jumpLinks} aria-label="On this page">
            <a href="#videos">Snippets</a>
            {wedding && <a href="#our-day">Photo montage</a>}
            <a href="#photos">Albums</a>
            <a href="#trip">Mini-moon</a>
          </nav>
          <Image
            src={banner}
            alt="The Race Wedding"
            className={styles.banner}
            loading="eager"
          />
          <time dateTime="2026-06-09" className={styles.date}>
            9 June 2026
          </time>
          <h1>
            Laura <span>and</span> Cam
          </h1>
          <p>
            Thank you for joining us for a proper knees-up at Lake Henry. We had
            a brilliant time and we're so glad we got to spend it with you!
          </p>
          <ConfettiButton />
        </header>

        <section aria-labelledby="videos">
          <h2 id="videos">Wedding snippets</h2>
          {highlights && <Film {...highlights} />}
          <p className={styles.albumIntro} id="video-albums">
            We had a content creator, Molly from Every Moment Captured, filming
            short video snippets of the day as it happened, rather than one long
            wedding film. Tap an album below to watch them on Google Photos.
          </p>
          <div
            className={styles.videoAlbums}
            role="group"
            aria-labelledby="video-albums"
          >
            {videoAlbums.map(({ title, link, cover, description, event }) => (
              <PageCard
                key={link}
                title={title}
                link={link}
                images={[cover]}
                description={description}
                event={event}
              />
            ))}
          </div>
          <p className={styles.credit}>
            Filmed by Molly Hawker of{" "}
            <a href="https://www.everymomentcaptured.co.uk/">
              Every Moment Captured
            </a>
          </p>
        </section>

        {wedding && (
          <section aria-labelledby="our-day">
            <h2 id="our-day">Our wedding day in photos</h2>
            <Film
              name="wedding"
              title="Our wedding day"
              duration="3:08"
              poster="/memories/wedding.webp"
              source={wedding}
            />
            <PhotographyCredit />
          </section>
        )}

        <section aria-labelledby="photos">
          <h2 id="photos">The photographs</h2>
          <div className={styles.albums}>
            <div className={styles.album}>
              <PageCard
                images={[
                  "/memories/portrait.webp",
                  "/memories/boat.webp",
                  "/memories/dancing.webp",
                ]}
                title="The wedding album"
                description="View the official photos on Google Photos"
                link="https://photos.app.goo.gl/gc5vdaCYwy3npfW78"
                event="album-open:wedding-album"
              />
              <PhotographyCredit />
            </div>
            <div className={styles.album}>
              <PageCard
                images={[
                  "/memories/guests.webp",
                  "/memories/friends.webp",
                  "/memories/tipi.webp",
                ]}
                title="Through your eyes"
                description="See everyone’s photos and add yours on Google Photos"
                link="https://photos.app.goo.gl/GvyQND53UQbxKsAA6"
                event="album-open:through-your-eyes"
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="trip">
          <h2 id="trip">Our mini-moon</h2>
          {miniMoon && (
            <Film
              name="mini-moon"
              title="Our mini-moon"
              duration="2:42"
              poster="/memories/mini-moon.webp"
              source={miniMoon}
            />
          )}
          <div className={styles.story}>
            <p>
              We had a brilliant time on our mini-moon, starting with a couple
              of nights in York, where we squeezed in two escape rooms,
              chocolate making and many, many gins!
            </p>
            <p>
              We then picked up Lola for trips to The Deep and Yorkshire
              Wildlife Park, followed by a few days by the sea at Crimdon Dene,
              near Hartlepool in County Durham. We had great fun making
              sandcastles, though Lola wasn&apos;t entirely convinced by the
              sand! We then headed to Brompton Lakes near Richmond for a few
              days of BBQs, feeding the ducks and sitting out by the lake. We
              stopped off in Scarborough for fish and chips and another escape
              room before spending our last night at The Star Inn at Harome.
            </p>
            <p>
              Thank you so much to everyone who chipped in towards our
              mini-moon. From Hull to Doncaster, and all the way to Hartlepool,
              we made sure Lola saw the finest parts of the country!
            </p>
          </div>
        </section>
      </div>
    </FilmGroup>
  );
}
