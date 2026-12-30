import Image from "next/image";
import { requireLabs } from "@/lib/labs";
import { ProjectCapture } from "./ProjectCapture";
import Link from "next/link";
import { astronauts, astronautsPath, githubProfile, house, labsMediaUrl, labsPath, marketplace, resumePath } from "./content";
import styles from "./labs.module.css";
import { labsMetadata } from "./metadata";
import { browserTrivia } from "./browser-trivia";

export function generateMetadata() {
  return labsMetadata(
    labsPath,
    "Trey Bryant | Treydmark Labs",
    "Trey Bryant’s engineering portfolio: interactive homes, game simulation, search and a full-stack marketplace listing tool.",
    house.image,
  );
}

export default function LabsPage() {
  requireLabs();

  return (
    <>
      <section className={styles.intro} aria-labelledby="labs-title">
        <p className={styles.kicker}>Software engineer</p>
        <h1 id="labs-title" className={styles.title}>Trey Bryant</h1>
        <p className={styles.lede}>
          I build interactive software, web applications, and tools that turn complex problems into intuitive experiences.
        </p>
        <p className={styles.description}>
          Treydmark Labs is where I explore ideas through working prototypes, playable games, and independent engineering projects.
        </p>
        <div className={styles.actions}>
          <a href={resumePath} className={styles.buttonPrimary}>R&eacute;sum&eacute; (PDF)</a>
          <a href={githubProfile} className={styles.buttonSecondary}>GitHub Profile</a>
        </div>
      </section>

      <nav aria-label="Jump to projects" className={styles.projectLinks}>
        <a href="#house-title">{house.title}</a>
        <a href="#marketplace-title">Marketplace</a>
        <a href="#featured-title">{astronauts.title}</a>
        <a href="#trivia-title">{browserTrivia.title}</a>
      </nav>

      <section className={styles.project} aria-labelledby="house-title">
        <div>
          <p className={styles.kicker}>01 / Spatial software</p>
          <h2 id="house-title" tabIndex={-1} className={styles.featureTitle}>{house.title}</h2>
          <p className={styles.description}>
            Where did the coffee mugs go? Search a fictional home, open a cabinet in 3D and move the mugs.
            The floor plan and inventory stay in sync.
          </p>
          <div className={styles.actions}>
            <a href={house.play} rel="noreferrer" className={styles.buttonPrimary}>Explore Canyon House</a>
            <Link href={house.path} prefetch={false} className={styles.textLink}>House case study</Link>
          </div>
        </div>
        <ProjectCapture still={house.image} overview eager />
      </section>

      <section id="listing-studio" className={styles.project} aria-labelledby="marketplace-title">
        <div>
          <p className={styles.kicker}>02 / Full-stack application</p>
          <h2 id="marketplace-title" tabIndex={-1} className={styles.featureTitle}>{marketplace.title}</h2>
          <p className={styles.description}>
            Photograph gear on your phone, prepare one listing for five marketplaces on your Mac
            and see which ads still need to come down after a sale.
          </p>
          <div className={styles.actions}>
            <Link href={marketplace.path} prefetch={false} className={styles.buttonPrimary}>{marketplace.title} case study</Link>
            <a href={marketplace.source} className={styles.textLink}>Full-stack source</a>
          </div>
        </div>
        <figure className={styles.capture}>
          <div className={styles.studioPair}>
            <Image src={labsMediaUrl(marketplace.screens.cover)} width={600} height={800}
              alt="My red Nord Stage 4 keyboard on its stand." unoptimized />
            <Image src={labsMediaUrl(marketplace.image.name)} width={marketplace.image.width}
              height={marketplace.image.height} alt="The same Nord in a sample Reverb draft in Listing Studio." unoptimized />
          </div>
          <figcaption>My Nord Stage 4 · Sample Reverb draft</figcaption>
        </figure>
      </section>

      <section className={styles.project} aria-labelledby="featured-title">
        <div>
          <p className={styles.kicker}>03 / Browser game</p>
          <h2 id="featured-title" tabIndex={-1} className={styles.featureTitle}>{astronauts.title}</h2>
          <p className={styles.description}>
            Defend six lanes with a limited budget. I rebuilt our Java team project in TypeScript,
            separating the combat simulation from the graphics so I could test each wave step by step.
          </p>
          <div className={styles.actions}>
            <a href={astronauts.play} rel="noreferrer" className={styles.buttonPrimary}>Play Expedition</a>
            <Link href={astronautsPath} prefetch={false} className={styles.textLink}>Expedition case study</Link>
          </div>
        </div>
        <ProjectCapture still={astronauts.image} overview />
      </section>

      <section className={styles.project} aria-labelledby="trivia-title">
        <div>
          <p className={styles.kicker}>04 / Information retrieval</p>
          <h2 id="trivia-title" tabIndex={-1} className={styles.featureTitle}>{browserTrivia.title}</h2>
          <p className={styles.description}>{browserTrivia.summary}</p>
          <div className={styles.actions}>
            <a className={styles.buttonPrimary} rel="noreferrer" href={browserTrivia.play}>Play Trivia</a>
            <Link href={browserTrivia.path} prefetch={false} className={styles.textLink}>Trivia case study</Link>
          </div>
        </div>
        <ProjectCapture still={browserTrivia.capture} overview />
      </section>
    </>
  );
}
