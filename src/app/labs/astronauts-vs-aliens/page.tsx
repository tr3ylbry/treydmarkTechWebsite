import { requireLabs } from "@/lib/labs";
import { ProjectCapture } from "../ProjectCapture";
import Link from "next/link";
import { astronauts, astronautsPath, labsPath } from "../content";
import styles from "../labs.module.css";
import { labsMetadata } from "../metadata";

export function generateMetadata() {
  return labsMetadata(
    astronautsPath,
    "Astronauts vs Aliens | Treydmark Labs",
    "From a 2019 JavaFX team project to a TypeScript and Phaser browser game with a fixed-step simulation.",
    astronauts.image,
  );
}

export default function AstronautsCaseStudy() {
  requireLabs();
  return (
    <article>
      <header className={`${styles.intro} ${styles.detailIntro}`}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link href={labsPath} className={styles.textLink}>Labs</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{astronauts.title}</span>
        </nav>
        <p className={styles.kicker}>Engineering case study / 02</p>
        <h1 className={styles.title}>{astronauts.title}</h1>
        <p className={styles.lede}>
          A lane-defense game that began as a 2019 JavaFX team project. I kept the core idea
          and rebuilt it for the browser: earn credits, place defenders, and hold off incoming waves.
        </p>
        <div className={styles.actions}>
          <a href={astronauts.play} rel="noreferrer" className={styles.buttonPrimary} aria-describedby="play-status">Play Expedition</a>
          <a className={styles.buttonSecondary} href={astronauts.browserTree}>View GitHub</a>
          <a className={styles.buttonSecondary} href="#technical-details">Technical details</a>
        </div>
        <p className={styles.status} id="play-status">
          Pause during a mission to return to Labs.
        </p>
      </header>

      <ProjectCapture still={astronauts.image} eager />

      <section className={styles.section} aria-labelledby="editions-title">
        <h2 id="editions-title" className={styles.sectionTitle}>From Java to the browser</h2>
        <div className={styles.columns}>
          <div>
            <p className={styles.kicker}>2019 / Original team project</p>
            <p>Adrian Bao, Mauricio Herrera, Trey Bryant, and Tim Lukau built the original Java and JavaFX game. Its source, assets, and credits remain preserved.</p>
            <a className={styles.textLink} href={astronauts.originalTree}>Original Java edition on GitHub</a>
          </div>
          <div>
            <p className={styles.kicker}>Browser / Independent modernization</p>
            <p>I continued the project independently. TypeScript owns the game rules, Phaser renders the battlefield, and Vite builds the standalone browser release.</p>
            <a className={styles.textLink} href={astronauts.browserTree}>Browser source at the RC.2 baseline</a>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="technical-details">
        <h2 id="technical-details" className={styles.sectionTitle} tabIndex={-1}>Technical details</h2>
        <div className={styles.engineering}>
          {astronauts.engineering.map(({ title, description, evidence, label }) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
              <a className={styles.textLink} href={evidence}>{label}</a>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="verification-title">
        <h2 id="verification-title" className={styles.sectionTitle}>Verification &amp; release</h2>
        <p className={styles.description}>
          A missed shot could be a timing bug or just a late frame. I test the rules one simulation step
          at a time, then exercise the full game in Chromium, Firefox and WebKit. A separate check compares
          the packaged game with the build so missing art and audio can be caught before release.
        </p>
        <a className={styles.textLink} href={astronauts.releaseNotes}>Release notes for the RC.2 source baseline</a>
      </section>
    </article>
  );
}
