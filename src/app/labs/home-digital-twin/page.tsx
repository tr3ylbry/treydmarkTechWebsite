import { requireLabs } from "@/lib/labs";
import Link from "next/link";
import { house, labsPath } from "../content";
import { ProjectCapture } from "../ProjectCapture";
import { labsMetadata } from "../metadata";
import styles from "../labs.module.css";
import room from "./room.module.css";

export function generateMetadata() {
  const metadata = labsMetadata(house.path, "House Assistant | Treydmark Labs",
    "Explore a fictional home in 3D and find everyday objects with a searchable inventory.", house.image);
  return { ...metadata, referrer: "no-referrer" as const };
}

export default function HouseStudy() {
  requireLabs();
  return (
    <article>
      <header className={`${styles.intro} ${styles.detailIntro}`}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link href={`${labsPath}#house-title`} className={styles.textLink}>Labs</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{house.title}</span>
        </nav>
        <p className={styles.kicker}>Engineering case study / 01</p>
        <h1 className={styles.title}>{house.title}</h1>
        <p className={styles.lede}>
          A list can tell you the mugs are in the wall cabinet. Can it show you which cabinet?
          I built Canyon House to connect a searchable inventory to a space you can walk through.
        </p>
        <div className={styles.actions}>
          <a href={house.play} rel="noreferrer" className={styles.buttonPrimary}>Explore Canyon House</a>
          <a href="#inventory" className={styles.textLink}>How it works</a>
        </div>
        <p className={styles.status}>Fictional rooms and items. No account or household connection. Reload to reset.</p>
      </header>
      <ProjectCapture still={house.image} eager />
      <section className={styles.section} aria-labelledby="inventory">
        <h2 className={styles.sectionTitle} id="inventory" tabIndex={-1}>One inventory, two ways in</h2>
        <div className={styles.engineering}>
          <div>
            <h3>Start with a place</h3>
            <p>Choose a number in Overview or walk to the kitchen with the arrow keys or on-screen controls. Open the island drawer to see what’s inside.</p>
          </div>
          <div>
            <h3>Start with an object</h3>
            <p>Search for “mugs” and open the result. The model takes you to the wall cabinet. The inventory list gives you the same access without navigating a 3D scene.</p>
          </div>
          <div>
            <h3>Move it once</h3>
            <p>Move the mugs to the media cabinet and search again. Both views use the same location, so the result now points to the living room. Choose Reset Sample to undo the experiment.</p>
          </div>
        </div>
      </section>
      <section className={`${styles.section} ${room.study}`} aria-labelledby="study">
        <div>
          <p className={styles.kicker}>Earlier prototype</p>
          <h2 className={styles.sectionTitle} id="study">Room Study</h2>
          <p className={styles.description}>Before furnishing two rooms, I started with a single cutaway.
            Change its width or depth to see the floor area update. Rotate the view and the area stays the same.
            Open Room Study from Canyon House to try it.</p>
        </div>
        <ProjectCapture still={house.study} />
      </section>
    </article>
  );
}
