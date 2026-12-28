import Image from "next/image";
import { labsMediaUrl } from "./content";
import styles from "./labs.module.css";

type Still = {
  name: string;
  alt: string;
  width: number;
  height: number;
  mobile?: string;
  caption: string;
};

export function ProjectCapture({ still, overview = false, eager = false, fullSize = false }: {
  still: Still;
  overview?: boolean;
  eager?: boolean;
  fullSize?: boolean;
}) {
  return (
    <figure className={styles.capture}>
      <picture>
        {!overview && still.mobile && (
          <source media="(max-width: 600px)" srcSet={labsMediaUrl(still.mobile)} width={390} height={875} />
        )}
        <Image
          src={labsMediaUrl(still.name)}
          width={still.width}
          height={still.height}
          alt={still.alt}
          unoptimized
          loading={eager ? "eager" : "lazy"}
        />
      </picture>
      <figcaption className={fullSize ? styles.captureLinks : undefined}>
        {still.caption}
        {fullSize && (
          <a href={labsMediaUrl(still.name)} className={styles.textLink}
            aria-label={`Full size: ${still.caption}`}>Full size</a>
        )}
      </figcaption>
    </figure>
  );
}
