import type { ReactNode } from "react";
import Link from "next/link";
import { githubProfile, labsPath, resumePath } from "./content";
import styles from "./labs.module.css";
import { notFound } from "next/navigation";
import { labsEnabled } from "@/lib/labs";

export default function LabsLayout({ children }: { children: ReactNode }) {
  if (!labsEnabled) notFound();

  return (
    <div className={styles.shell}>
      <a href="#labs-content" className={styles.skip}>Skip to content</a>
      <header className={styles.topbar}>
        <nav className={`${styles.wrap} ${styles.topbarInner}`} aria-label="Labs">
          <Link href={labsPath} className={styles.wordmark}>
            Treydmark <span>Labs</span>
          </Link>
          <Link href="/" className={styles.studioLink}>Treydmark Tech</Link>
        </nav>
      </header>
      <main id="labs-content" className={styles.wrap} tabIndex={-1}>
        {children}
      </main>
      <footer className={styles.footer}>
        <div className={`${styles.wrap} ${styles.footerInner}`}>
          <p>Trey Bryant</p>
          <nav className={styles.actions} aria-label="Professional links">
            <Link href="/#contact" prefetch={false} className={styles.textLink}>Contact Trey</Link>
            <a href={resumePath} className={styles.textLink}>R&eacute;sum&eacute; (PDF)</a>
            <a href={githubProfile} className={styles.textLink}>GitHub profile</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
