import { portfolioProjects, type PortfolioProject } from "./site-content";

type CaseStudyMedia = {
  src: `/portfolio/case-studies/${string}.webp`;
  width: number;
  height: number;
  alt: string;
};

export type CaseStudyImage = CaseStudyMedia & {
  caption: string;
};

type HomepageCapture = {
  desktop: Omit<CaseStudyMedia, "alt">;
  mobile: Omit<CaseStudyMedia, "alt">;
  alt: string;
  platform: string;
  caption: string;
};

export type HomepageComparison = {
  before: HomepageCapture;
  after: HomepageCapture;
};

type CaseStudyContent = {
  headline: string;
  description: string;
  challenge: string;
  approach: readonly { title: string; text: string }[];
  result: string;
  services: readonly string[];
  hero: CaseStudyImage;
  homepageComparison?: HomepageComparison;
  details: readonly CaseStudyImage[];
  comparison?: {
    images: readonly [CaseStudyMedia, CaseStudyMedia];
    caption: string;
  };
  liveDetail: { href: string; label: string };
};

type ProjectSlug = PortfolioProject["slug"];

const studies = {
  "luxe-realty-photography": {
    headline: "A website built around two markets",
    description: "See how Treydmark Tech moved Luxe Realty Photography off Squarespace and built a two-market website with regional booking and self-managed featured listings.",
    challenge: "The former Squarespace homepage led with a general Book Now call to action. Luxe wanted visitors in Southern Arizona and Phoenix to find work from their own market and get to booking, while keeping useful existing links and making featured listings easier to update.",
    approach: [
      {
        title: "Two markets, one website",
        text: "The Next.js rebuild starts with a market choice. Southern Arizona and Phoenix have their own landing pages and featured work, with shared services and booking through Luxe's existing Aryeo workflow. Targeted redirects take visitors from relevant Squarespace URLs to their new equivalents.",
      },
      {
        title: "A portfolio Luxe can keep current",
        text: "A publishing workspace built with Sanity lets Luxe draft a featured listing, arrange its photographs, and publish or take it down without a website deployment. Work in progress stays private until it’s published.",
      },
    ],
    result: "Agents can find regional examples, see what Luxe offers, and reach the right booking path from the same website. Luxe can update each market’s portfolio independently without maintaining two sites or waiting for a developer to publish a gallery.",
    services: ["Website redesign and migration", "Multi-market navigation", "Sanity publishing", "Aryeo booking integration"],
    hero: {
      src: "/portfolio/case-studies/luxe-markets.webp", width: 1425, height: 810,
      alt: "Luxe Realty Photography’s website offers Southern Arizona and Phoenix as two market choices.",
      caption: "The website opens with a choice of market, so agents see the work and booking path relevant to them.",
    },
    homepageComparison: {
      before: {
        desktop: { src: "/portfolio/case-studies/luxe-home-before-desktop.webp", width: 1440, height: 900 },
        mobile: { src: "/portfolio/case-studies/luxe-home-before-mobile.webp", width: 390, height: 844 },
        alt: "The former Luxe homepage opens with a property photograph and a general Book Now button.",
        platform: "Squarespace homepage",
        caption: "The former homepage led with Luxe's photography and a general booking link.",
      },
      after: {
        desktop: { src: "/portfolio/case-studies/luxe-home-after-desktop.webp", width: 1440, height: 900 },
        mobile: { src: "/portfolio/case-studies/luxe-home-after-mobile.webp", width: 390, height: 844 },
        alt: "The redesigned Luxe homepage opens with a choice of market.",
        platform: "Next.js homepage",
        caption: "Visitors now choose Southern Arizona or Phoenix before browsing local work.",
      },
    },
    details: [
      {
        src: "/portfolio/case-studies/luxe-mobile.webp", width: 375, height: 535,
        alt: "Luxe’s Southern Arizona mobile website with actions for booking and featured listings.",
        caption: "On mobile, booking and featured listings are available directly from the market homepage.",
      },
    ],
    liveDetail: { href: "https://luxerealtyphotography.com/southern-arizona", label: "Explore the Southern Arizona site" },
  },
  "jorge-pensky-tennis-academy": {
    headline: "One academy website, two languages",
    description: "Explore a bilingual academy website that lets visitors switch between English and Spanish on the page they’re using, including on the path to a program inquiry.",
    challenge: "A player or parent wants to understand the difference between a clinic, a private lesson, and a group lesson before contacting the academy. That decision needed to be just as easy in Spanish as in English, on a phone as well as on a desktop.",
    approach: [
      {
        title: "Switch languages without starting over",
        text: "Home, Programs, Learn, Gallery, and Contact each have a corresponding English and Spanish page. Switching to Spanish on Programs opens the Spanish Programs page. The switch is available in the mobile navigation, and either language version can be linked to directly.",
      },
      {
        title: "Keep the inquiry about the right program",
        text: "Shared layouts keep the two versions consistent while the copy and controls are written for each language. A program link can open the inquiry form with that topic already selected. If a visitor switches languages on that page, the selected topic carries over.",
      },
    ],
    result: "A visitor can explore a program in English, open an adult-clinic inquiry, and continue in Spanish with Clínica already selected. Both audiences can follow the same path from comparing programs to asking the academy a specific question.",
    services: ["Bilingual website design", "Localized navigation and content", "Responsive layouts", "Program-specific inquiry paths"],
    hero: {
      src: "/portfolio/case-studies/academy-home.webp", width: 1425, height: 682,
      alt: "The academy’s desktop homepage pairs Coach Jorge’s portrait with a bold introduction and English and Spanish navigation.",
      caption: "The academy’s homepage introduces Coach Jorge and keeps programs, language switching, and clinic inquiries in the main navigation.",
    },
    comparison: {
      images: [
        {
          src: "/portfolio/case-studies/academy-clinic-en.webp", width: 558, height: 210,
          alt: "English inquiry field: Clinic is selected under Interested in.",
        },
        {
          src: "/portfolio/case-studies/academy-clinic-es.webp", width: 558, height: 210,
          alt: "Spanish inquiry field: Clínica is selected under Me interesa.",
        },
      ],
      caption: "The English and Spanish inquiry forms keep the same clinic topic selected when visitors switch languages.",
    },
    details: [
      {
        src: "/portfolio/case-studies/academy-mobile.webp", width: 375, height: 540,
        alt: "Spanish mobile navigation with Programas highlighted and the English and Spanish language controls visible.",
        caption: "The language switch is available on mobile, too. Here, Programas is open in Spanish.",
      },
    ],
    liveDetail: { href: "https://www.jorgepenskytennisacademy.com/es/programas", label: "Explore the Spanish programs page" },
  },
  "the-brassanovas": {
    headline: "Stage energy, without a second calendar to maintain",
    description: "See how custom motion design and a scheduled Facebook Page Events integration bring The Brassanovas’ identity, shows, and booking path into one website.",
    challenge: "The Brassanovas needed a website that felt like the band and made it easy to find show dates, browse the repertoire, or ask about a booking. The band already posted recurring shows on Facebook. Maintaining the same dates by hand on a second calendar would create extra work and more chances for them to fall out of step.",
    approach: [
      {
        title: "Bring the illustrated identity to life",
        text: "The homepage opens with a custom sequence built around the band’s illustrated figures and wordmark. The figures drop into view, the name comes in, and the composition settles into the site. The homepage adapts the introduction for visitors who prefer reduced motion.",
      },
      {
        title: "Keep Facebook as the source for show dates",
        text: "The Facebook Page Events integration turns recurring events into individual show dates and filters out duplicates. It’s configured to refresh daily. If a refresh fails, the website keeps the last successful calendar data instead of replacing it with an empty schedule.",
      },
    ],
    result: "Fans can find upcoming dates on the homepage or Shows page, including individual performances from the band’s recurring Facebook series. They can also browse the repertoire or reach the booking inquiry. The band can publish show dates in one place without re-entering every occurrence on its website.",
    services: ["Band website design and development", "Custom motion design", "Scheduled Facebook Page Events integration", "Repertoire and booking inquiries"],
    hero: {
      src: "/portfolio/case-studies/brassanovas-home.webp", width: 1425, height: 810,
      alt: "A frame from The Brassanovas’ opening animation shows seven illustrated figures with the band’s wordmark.",
      caption: "An actual frame from the opening sequence as the band’s wordmark comes into view.",
    },
    details: [
      {
        src: "/portfolio/case-studies/brassanovas-shows.webp", width: 405, height: 617,
        alt: "The Brassanovas mobile Shows page with a recurring performance listed as an individual show date.",
        caption: "A captured mobile view of an individual show date from the band’s recurring calendar.",
      },
    ],
    liveDetail: { href: "https://thebrassanovas.com/shows", label: "See the live show calendar" },
  },
} as const satisfies Partial<Record<ProjectSlug, CaseStudyContent>>;

type CaseStudySlug = keyof typeof studies;
type CaseStudy = { project: PortfolioProject; content: CaseStudyContent; href: `/projects/${CaseStudySlug}` };

const caseStudySlugs = Object.keys(studies) as CaseStudySlug[];

function isCaseStudySlug(slug: string): slug is CaseStudySlug {
  return Object.hasOwn(studies, slug);
}

export function getCaseStudyHref(slug: string) {
  return isCaseStudySlug(slug) ? `/projects/${slug}` : undefined;
}

export function getCaseStudy(slug: string): CaseStudy | undefined {
  if (!isCaseStudySlug(slug)) return undefined;
  const project = portfolioProjects.find((item) => item.slug === slug);
  if (!project) return undefined;
  return { project, content: studies[slug], href: `/projects/${slug}` };
}

export const caseStudies = caseStudySlugs.flatMap((slug) => {
  const study = getCaseStudy(slug);
  return study ? [study] : [];
});
