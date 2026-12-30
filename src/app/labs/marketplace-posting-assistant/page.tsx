import Image from "next/image";
import Link from "next/link";
import { requireLabs } from "@/lib/labs";
import { labsMediaUrl, labsPath, marketplace } from "../content";
import labs from "../labs.module.css";
import { labsMetadata } from "../metadata";
import { ProjectCapture } from "../ProjectCapture";
import styles from "./story.module.css";

export function generateMetadata() {
  return labsMetadata(
    marketplace.path,
    "Listing Studio | Treydmark Labs",
    "How one seller keeps product photos, marketplace drafts and reminders together.",
    marketplace.image,
  );
}

export default function MarketplaceCaseStudy() {
  requireLabs();
  const { image, screens, demo, slides } = marketplace;
  const returnTo = labsPath + "#marketplace-title";
  return (
    <article className={styles.study}>
      <header className={`${labs.intro} ${labs.detailIntro}`}>
        <nav aria-label="Breadcrumb" className={labs.breadcrumb}>
          <Link href={returnTo} prefetch={false} className={labs.textLink}>Labs</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Marketplace</span>
        </nav>
        <p className={labs.kicker}>Engineering case study / 02</p>
        <h1 className={labs.title}>{marketplace.title}</h1>
        <p className={labs.lede}>
          I built a marketplace posting assistant for selling my gear. I take photos on my phone,
          prepare the listing once on my Mac and keep track of which ads to close after a sale.
        </p>
        <div className={labs.actions}>
          <a className={labs.buttonPrimary} href="#sale">Follow the Sale</a>
          <a className={labs.buttonSecondary} href="#engineering">Technical Decisions</a>
          <a className={labs.textLink} href={marketplace.source} rel="noreferrer">Full-stack source on GitHub</a>
        </div>
        <p className={labs.status}>Local application · Sample prices and statuses · No live ads</p>
      </header>
      <figure className={labs.capture}>
        <a href={labsMediaUrl(image.name)} className={styles.inventory} aria-label="Full size: Desktop inventory">
          <Image src={labsMediaUrl(image.name)} width={image.width} height={image.height} unoptimized
            loading="eager" alt={image.alt} />
          <Image src={labsMediaUrl(screens.mobile)} width={390} height={1030} unoptimized
            loading="eager" alt="My Nord photo on a sample Reverb draft on mobile." />
        </a>
        <figcaption className={labs.captureLinks}>
          {image.caption}
          <a className={labs.textLink} href={demo}>Try the interactive demo</a>
        </figcaption>
      </figure>
      <section className={labs.section} aria-labelledby="sale">
        <h2 className={labs.sectionTitle} id="sale" tabIndex={-1}>The pedal sold. What stays open?</h2>
        <p className={labs.description}>
          Try the workflow with an $85 chorus pedal. Preparing the listing for five sites doesn’t put it online.
          If it sells locally, the OfferUp ad can still be visible. Marking it sold keeps that reminder until I clear it.
        </p>
        <p className={labs.status}>The original posting screens show how the reminder works.</p>
        <div className={styles.comparison}>
          <div>
            <h3>Before the sale</h3>
            <p className={labs.description}>
              I post on OfferUp and record that step. The other four destinations are still drafts.
            </p>
            <ProjectCapture still={marketplace.progress} fullSize />
          </div>
          <div>
            <h3>After the sale</h3>
            <p className={labs.description}>
              I check OfferUp, close the ad there and clear the note here. Clearing it only changes my record.
            </p>
            <ProjectCapture still={marketplace.sold} />
          </div>
        </div>
        <div className={labs.actions}>
          <a className={labs.buttonPrimary} href={demo + "#sale"}>Try the sale</a>
          <a className={labs.textLink} rel="noreferrer" href={marketplace.walkthrough}>Read the illustrated walkthrough</a>
          <a className={labs.textLink} href={slides}>View slides (PDF)</a>
        </div>
        <p className={labs.status}>Mark the sample OfferUp ad as posted, then mark the pedal sold. The demo stays in your browser.</p>
      </section>
      <section className={labs.section} aria-labelledby="engineering">
        <p className={labs.kicker}>React and Vite / Next.js and PostgreSQL</p>
        <h2 className={labs.sectionTitle} id="engineering" tabIndex={-1}>From browser drafts to shared state</h2>
        <p className={labs.description}>
          My first prototype stored drafts in one browser. Keeping formatting separate from storage let me move the inventory
          into PostgreSQL without making a save publish anything.
        </p>
        <div className={labs.engineering}>
          <div>
            <h3>Who owns the listing?</h3>
            <p>Better Auth identifies the seller. The server checks ownership on every edit. Switching accounts between import and save blocked a stale submission in a browser test.</p>
            <a className={labs.textLink} rel="noreferrer" href={marketplace.architecture}>System architecture</a>
          </div>
          <div>
            <h3>What if two tabs disagree?</h3>
            <p>Only the current version can be saved. The seller can compare the two edits and keep the latest photos.</p>
            <a className={labs.textLink} rel="noreferrer" href={marketplace.notesTest}>Competing writes test</a>
          </div>
          <div>
            <h3>Did the draft go through?</h3>
            <p>If a connected Reverb shop saves a draft but the reply is lost, the result is uncertain. I block a second creation while the seller checks the original request.</p>
            <a className={labs.textLink} rel="noreferrer" href={marketplace.recovery}>Draft recovery rules</a>
          </div>
        </div>
        <p className={labs.status}>Transfer tests used simulated phones and storage. Physical pairing and AirDrop still need device testing. Sellers handle eBay publication and photo uploads.</p>
      </section>
      <section className={labs.section} aria-labelledby="capture">
        <h2 id="capture" className={labs.sectionTitle}>From phone photos to five previews</h2>
        <div className={styles.process}>
          <div>
            <h3>Keep each item’s photos together</h3>
            <p className={labs.description}>I name each item, pick a cover and send the set to my Mac. One QR scan pairs the phone over trusted Wi-Fi. AirDrop or Files can carry the same photo pack.</p>
            <figure className={styles.transfer}>
              <Image src={labsMediaUrl(screens.phone)} width={375} height={810} unoptimized
                alt="A paired phone with a named pedal and its photos ready to send." />
              <a href={labsMediaUrl(screens.inbox)} aria-label="Open the full-size phone inbox screen">
                <Image src={labsMediaUrl(screens.inbox)} alt="Two photo packs waiting on the Mac, each with an Open button."
                  width={1062} height={359} unoptimized />
              </a>
            </figure>
            <p className={labs.status}>The inbox is temporary. Opening a pack starts a draft. Saving the listing uploads the selected photos to private cloud storage.</p>
          </div>
          <div>
            <h3>Set the price once</h3>
            <p className={labs.description}>Craigslist asks for contact details. Reverb needs a shipping rate. OfferUp and Facebook Marketplace share a preview. I review each version and post manually.</p>
            <figure className={labs.capture}>
              <a href={labsMediaUrl(screens.editor)} aria-label="Open the full-size editor screen">
                <Image src={labsMediaUrl(screens.editor)} alt="The $85 draft, selected cover and fields for Craigslist and Reverb."
                  width={1440} height={1506} unoptimized />
              </a>
              <figcaption><a href={demo + "#edit"} className={labs.textLink}>Change the sample price in the demo →</a></figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section className={labs.section} aria-labelledby="design">
        <h2 className={labs.sectionTitle} id="design">More inventory in less space</h2>
        <p className={labs.description}>
          Compact rows cut the first 25 of 260 sample items from 7,710 to 5,043 pixels of scrolling content,
          a 35% reduction. The five-site editor fell from 4,135 to 2,416 pixels.
          These are layout measurements at a simulated 390 px width in Chromium. Seller time savings remain unmeasured.
        </p>
        <div className={styles.compare}>
          {(["before", "after"] as const).map(version => (
            <figure key={version} className={labs.capture}>
              <a href={labsMediaUrl(screens[version])} aria-label={"Open full inventory " + version + " the redesign"}>
                <Image src={labsMediaUrl(screens[version])} unoptimized alt={"Mobile inventory " + version + " the redesign"}
                  width={390} height={version === "before" ? 7710 : 5043} />
              </a>
              <figcaption>{version === "before" ? "Before" : "Compact rows"}</figcaption>
            </figure>
          ))}
          <figure className={labs.capture}>
            <a href={labsMediaUrl(screens.conflict)} aria-label="Open the full-size conflict review">
              <Image src={labsMediaUrl(screens.conflict)} alt="Conflicting fields with a choice of My edit or Latest saved." width={332} height={595} unoptimized />
            </a>
            <figcaption>Comparing edits</figcaption>
          </figure>
        </div>
        <nav className={labs.actions} aria-label="Continue exploring">
          <a className={labs.buttonPrimary} href={demo}>Open interactive demo</a>
          <a className={labs.textLink} href={slides}>Read the presentation</a>
          <Link className={labs.textLink} href={returnTo} prefetch={false}>Back to Labs</Link>
        </nav>
      </section>
    </article>
  );
}
