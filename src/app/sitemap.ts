import type { MetadataRoute } from "next";

import { labsEnabled } from "@/lib/labs";
import { labsPath, astronautsPath, house, marketplace } from "./labs/content";
import { browserTrivia } from "./labs/browser-trivia";
import { caseStudies } from "@/lib/case-studies";

const siteUrl = "https://www.treydmarktech.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl },
    { url: `${siteUrl}/services/website-redesign` },
    { url: `${siteUrl}/services/inquiry-and-booking` },
    { url: `${siteUrl}/projects` },
    { url: `${siteUrl}/faq` },
    { url: `${siteUrl}/privacy` },
    ...caseStudies.map(({ href }) => ({ url: `${siteUrl}${href}` })),
    ...(labsEnabled ? [labsPath, house.path, astronautsPath, browserTrivia.path, marketplace.path]
      .map(path => ({ url: siteUrl + path })) : []),
  ];
}
