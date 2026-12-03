import type { MetadataRoute } from "next";

import { caseStudies } from "@/lib/case-studies";

const siteUrl = "https://www.treydmarktech.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl },
    { url: `${siteUrl}/projects` },
    { url: `${siteUrl}/faq` },
    ...caseStudies.map(({ href }) => ({ url: `${siteUrl}${href}` })),
  ];
}
