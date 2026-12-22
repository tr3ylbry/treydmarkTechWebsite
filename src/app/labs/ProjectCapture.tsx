import Image from "next/image";
import { labsMediaUrl } from "./content";
import styles from "./labs.module.css";

type Still = {
  name: string;
  alt: string;
  width: number;
  height: number;
  mobile: string;
  caption: string;
};

export function ProjectCapture({ still, overview = false, eager = false }: {
  still: Still;
  overview?: boolean;
  eager?: boolean;
}) {
  return (
    <figure className={styles.capture}>
      <picture>
        {!overview && (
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
      <figcaption>{still.caption}</figcaption>
    </figure>
  );
}
