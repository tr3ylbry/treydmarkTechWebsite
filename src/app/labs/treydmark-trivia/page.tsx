import { requireLabs } from "@/lib/labs";
import { ProjectCapture } from "../ProjectCapture";
import Link from "next/link";
import { browserTrivia as game } from "../browser-trivia";
import { labsPath } from "../content";
import { labsMetadata } from "../metadata";
import styles from "../labs.module.css";
import detail from "./story.module.css";

export function generateMetadata() {
  return labsMetadata(game.path, `${game.title} | Treydmark Labs`, game.summary, game.capture);
}

export default function BrowserTrivia() {
  requireLabs();
  return (
    <article>
      <header className={`${styles.intro} ${styles.detailIntro}`}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href={labsPath} className={styles.textLink}>Labs</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{game.title}</span>
        </nav>
        <p className={styles.kicker}>Engineering case study / 03</p>
        <h1 className={styles.title}>{game.title}</h1>
        <p className={styles.lede}>{game.summary}</p>
        <div className={styles.actions}>
          <a rel="noreferrer" href={game.play} className={styles.buttonPrimary}>Play Treydmark Trivia</a>
          <a href="#miss" className={styles.textLink}>Why the Index missed</a>
        </div>
        <p className={styles.status}>Once loaded, the four built-in topics work offline. The optional solo quiz sends a topic to Wikipedia only when you request it. Use a public topic, never personal information.</p>
      </header>

      <ProjectCapture still={game.capture} eager />

      <section className={styles.section} aria-labelledby="miss">
        <p className={styles.kicker}>Inside a real miss / Orchestra</p>
        <h2 className={styles.sectionTitle} id="miss" tabIndex={-1}>Why did the Index pick a flute?</h2>
        <blockquote className={detail.question}>
          Which <mark>concert instrument</mark> uses seven pedals to change the pitch of its 47 strings?
        </blockquote>
        <p className={styles.description}>Quick only reads the first two distinct keywords, highlighted above.
          It scores notes by the words they share with the question, giving uncommon words more weight.
          It never sees the pedals or the strings.</p>
        <div className={styles.columns}>
          <div className={detail.note}>
            <p className={styles.kicker}>Retrieved / Flute</p>
            <p>The flute note contains both <strong>concert</strong> and <strong>instrument</strong>. It wins the search.</p>
            <a className={styles.textLink} href="https://philharmonia.co.uk/resources/instruments/flute/" rel="noreferrer">Philharmonia: flute</a>
          </div>
          <div className={detail.note}>
            <p className={styles.kicker}>Answer support / Harp</p>
            <p>The harp note mentions a concert harp, seven pedals and 47 strings. Only <strong>concert</strong> matches Quick’s query.</p>
            <a className={styles.textLink} href="https://philharmonia.co.uk/resources/instruments/harp/" rel="noreferrer">Philharmonia: harp</a>
          </div>
        </div>
        <p className={styles.description}>The Index commits before you type. It can also pass when evidence is weak or the top two results are too close.
          Scoring compares both guesses with the accepted answers only afterward. Showing both notes makes the difference between a match and a correct answer visible.</p>
      </section>

      <section className={styles.section} aria-labelledby="evolution">
        <h2 id="evolution" className={styles.sectionTitle}>From a search assignment to a pocket game</h2>
        <div className={styles.engineering}>
          <div>
            <h3>01. Rank article titles</h3>
            <p>In a 2020 University of Arizona course, the challenge was to answer clues with Wikipedia article titles. Restoring the Java project meant separating indexing from querying and counting alternate correct answers in evaluation.</p>
            <a href={game.source} className={styles.textLink}>Historical Java source</a>
          </div>
          <div>
            <h3>02. Protect a score</h3>
            <p>ClueLab turned the Lucene engine into a five-clue opponent. The server kept the answer key private and stored each scored round so that retrying a lost response could not award points twice.</p>
            <a href={game.recovery} className={styles.textLink}>Server recovery design</a>
          </div>
          <div>
            <h3>03. Remove the server</h3>
            <p>Field Guide trades competitive authority for portability. A small JavaScript ranker searches local notes instead of Lucene. Once loaded, curated games work offline. No account, model call or dedicated game server is needed.</p>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="measure">
        <h2 id="measure" className={styles.sectionTitle}>How much evidence is enough?</h2>
        <table className={detail.scores}>
          <caption>All 40 built-in clues · Local browser evaluation</caption>
          <thead><tr><th scope="col">Mode</th><th scope="col">Right</th><th scope="col">Pass</th><th scope="col">Wrong</th></tr></thead>
          <tbody>{[["Quick", 19, 20, 1], ["Focused", 35, 5, 0], ["Full", 40, 0, 0]].map(([mode, right, pass, wrong]) => (
            <tr key={mode}><th scope="row">{mode}</th><td>{right}</td><td>{pass}</td><td>{wrong}</td></tr>
          ))}</tbody>
        </table>
        <p className={styles.description}>Focused uses four keywords. Full uses all keywords and the hint, even when closed.
          Full solved this entire pool, so a perfect player can only tie it. These are familiar questions and notes, not a player study, a forecast for new topics or a comparison with Lucene.</p>
      </section>

      <section className={styles.section} aria-labelledby="limits">
        <h2 id="limits" className={styles.sectionTitle}>Why custom topics are solo</h2>
        <p className={styles.description}>The browser blanks terms from five English Wikipedia passages. Searching those same passages would give the opponent the answers. Instead, play solo and check the original wording, revision, contributors and license after scoring. Some blanks can be ambiguous.</p>
        <p className={styles.description}>Search terms and article requests go to Wikipedia. Guesses, up to ten finishes and the current game stay in this browser when storage works. Answers and scores are inspectable. Use Privacy &amp; credits to clear local progress. Independent project, not affiliated with IBM or Wikimedia.</p>
        <nav className={styles.actions} aria-label="Continue exploring">
          <Link href={labsPath} className={styles.textLink}>Back to Labs</Link>
        </nav>
      </section>
    </article>
  );
}
