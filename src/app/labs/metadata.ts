import type { Metadata } from "next";
import { labsEnabled } from "@/lib/labs";
import { labsMediaUrl } from "./content";

export function labsMetadata(
  path: string,
  title: string,
  description: string,
  still: { name: string; width: number; height: number; alt: string },
): Metadata {
  if (!labsEnabled) return {};
  const image = {
    url: labsMediaUrl(still.name),
    width: still.width,
    height: still.height,
    alt: still.alt,
  };
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website", locale: "en_US", siteName: "Treydmark Labs",
      title, description, url: path, images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
