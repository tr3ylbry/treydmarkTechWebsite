import Link from "next/link";
import { requireLabs } from "@/lib/labs";
import { labsPath, marketplace } from "../content";
import { labsMetadata } from "../metadata";
import { ProjectCapture } from "../ProjectCapture";
import styles from "../labs.module.css";
import story from "./story.module.css";

export function generateMetadata() {
  return labsMetadata(
    marketplace.path,
    "Marketplace Posting Assistant | Treydmark Labs",
    "Follow a chorus pedal from draft to sale. See how a Next.js and PostgreSQL app handles conflicting edits, manual posts and uncertain marketplace responses.",
    marketplace.image,
  );
}

export default function MarketplaceCaseStudy() {
  requireLabs();

  return (
    <article className={story.study}>
      <header className={`${styles.intro} ${styles.detailIntro}`}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link href={`${labsPath}#marketplace-title`} className={styles.textLink}>Labs</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Marketplace</span>
        </nav>
        <p className={styles.kicker}>Engineering case study / 02</p>
        <h1 className={styles.title}>{marketplace.title}</h1>
        <p className={styles.lede}>
          One chorus pedal, five places to sell it. I built a listing tool that keeps
          the price and photos together, adapts the copy for each site and reminds
          the seller which ads to check after a sale.
        </p>
        <div className={styles.actions}>
          <a className={styles.buttonPrimary} href="#sale">Follow the Sale</a>
          <a className={styles.buttonSecondary} href="#engineering">Technical Decisions</a>
          <a className={styles.textLink} href={marketplace.source}>Full-stack source on GitHub</a>
        </div>
        <p className={styles.status}>Local application · Sample inventory and simulated services · No live ads</p>
      </header>

      <ProjectCapture still={marketplace.image} eager fullSize />

      <section className={styles.section} aria-labelledby="sale">
        <h2 className={styles.sectionTitle} id="sale" tabIndex={-1}>The pedal sold. What stays open?</h2>
        <p className={styles.description}>
          The $85 pedal is selected for five sites. A single &ldquo;published&rdquo; flag would
          hide a crucial distinction: preparing an ad, posting it and knowing it&rsquo;s
          still online are three different things.
        </p>
        <div className={story.comparison}>
          <div>
            <h3>Before the sale</h3>
            <p className={styles.description}>
              The seller posts on OfferUp and records that step. Facebook has no note.
              The eBay preview stays local, and Reverb has no connected account in this example.
            </p>
            <ProjectCapture still={marketplace.progress} fullSize />
          </div>
          <div>
            <h3>After the sale</h3>
            <p className={styles.description}>
              Marking the pedal sold keeps the OfferUp reminder. The seller checks the site,
              ends any open ad there and clears the note here.
            </p>
            <ProjectCapture still={marketplace.sold} />
          </div>
        </div>
        <a className={styles.textLink} href={marketplace.walkthrough}>Read the illustrated walkthrough</a>
      </section>

      <section className={styles.section} aria-labelledby="engineering">
        <p className={styles.kicker}>React and Vite / Next.js and PostgreSQL</p>
        <h2 className={styles.sectionTitle} id="engineering" tabIndex={-1}>From browser drafts to shared state</h2>
        <p className={styles.description}>
          My first prototype stored drafts in one browser and formatted them for eBay and Reverb.
          I kept the formatting rules separate when I moved inventory into PostgreSQL. That let
          me change how a listing is saved without making a save publish anything.
        </p>
        <div className={styles.engineering}>
          <div>
            <h3>Who owns the listing?</h3>
            <p>
              Better Auth identifies the seller on the server. Database queries check that
              owner as well as the listing ID. Private photos stay separate from the public
              text a seller might copy into an ad.
            </p>
            <a className={styles.textLink} href={marketplace.architecture}>System architecture</a>
          </div>
          <div>
            <h3>What if two tabs disagree?</h3>
            <p>
              Two tabs can try to mark the same post from the same saved version.
              Only one write succeeds. The stale tab has to reload instead of silently
              replacing the newer record.
            </p>
            <a className={styles.textLink} href={marketplace.notesTest}>Competing writes test</a>
          </div>
          <div>
            <h3>Did the draft go through?</h3>
            <p>
              A connected Reverb shop might save a draft just before the response is lost.
              I treat that outcome as uncertain and block another creation attempt while
              the seller checks the original request.
            </p>
            <a className={styles.textLink} href={marketplace.recovery}>Draft recovery rules</a>
          </div>
        </div>
      </section>
    </article>
  );
}
