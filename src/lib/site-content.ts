export const studioEmail = "info@treydmarktech.com";

export const navItems = [
  { label: "Work", href: "/projects" },
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Process", href: "/#process" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Contact", href: "/#contact" },
];

export const trustPoints = [
  "Custom Websites Built To Scale",
  "SEO-Ready Foundations",
  "Brand Identity & Visual Refinement",
  "Long-Term Site Optimization & Support",
];

export const servicePreviews = [
  {
    title: "Business Websites",
    href: "/services/website-redesign",
    linkText: "Explore Redesigns and Migrations",
    description:
      "Show customers what you do, what it costs and how to get started.",
    features: [
      "Custom responsive design",
      "Redesigns and migrations",
    ],
  },
  {
    title: "Booking & Lead Capture",
    href: "/services/inquiry-and-booking",
    linkText: "Compare Inquiry and Booking Options",
    description:
      "Let customers book a time or send the details you need for a quote.",
    features: [
      "Inquiry forms and routing",
      "Scheduling integrations",
    ],
  },
  {
    title: "E-Commerce & Memberships",
    description:
      "Commerce and account experiences for products, memberships, and recurring access.",
    features: [
      "Product & Checkout Flows",
      "Membership Systems",
      "User Account Experiences",
    ],
  },
  {
    title: "Brand & Visual Direction",
    description:
      "A cohesive visual and messaging system across the digital experience.",
    features: [
      "Messaging Refinement",
      "Visual Consistency",
      "Content Structure",
    ],
  },
  {
    title: "SEO & Search Visibility",
    description:
      "Search-ready implementation built into the site from the start.",
    features: [
      "Metadata & Indexing",
      "Analytics Readiness",
      "Performance Optimization",
    ],
  },
  {
    title: "Platforms & Internal Tools",
    description:
      "Purpose-built software for workflows that do not fit an off-the-shelf tool.",
    features: [
      "Admin Dashboards",
      "Database-Backed Systems",
      "Connected Web Applications",
    ],
  },
];

export const luxeSouthernArizonaUrl = "https://luxerealtyphotography.com/southern-arizona";

export const portfolioProjects = [
  {
    slug: "luxe-realty-photography",
    title: "Luxe Realty Photography",
    type: "Real Estate Media Website • Major Redesign",
    summary:
      "A custom redesign for Luxe’s Southern Arizona and Phoenix markets, with region-specific featured work and booking paths. Luxe can publish new listings without a website deployment.",
    tags: ["Major Redesign", "Multi-Market UX", "Booking Flow"],
    tone: "Luxury • Media • Conversion",
    href: "https://luxerealtyphotography.com/",
    liveUrl: "https://luxerealtyphotography.com/",
    iframeUrl: luxeSouthernArizonaUrl,
    mobilePreviewImage:
      "/portfolio/luxe-realty-photography-mobile-preview.jpg",
    featured: true,
  },
  {
    slug: "sell-with-casey-james",
    title: "Sell With Casey James",
    type: "Real Estate Website • Starter Site",
    summary:
      "A polished real estate website structured around agent capability, local market confidence, property guidance, and a clear path for prospective sellers to connect.",
    tags: ["Real Estate", "Lead Capture", "Responsive Design"],
    tone: "Trust • Listings • Seller Leads",
    href: "https://sellwithcaseyjames.com/",
    liveUrl: "https://sellwithcaseyjames.com/",
    iframeUrl: "https://sellwithcaseyjames.com/",
    mobilePreviewImage: "/portfolio/sell-with-casey-james-mobile-preview.jpg",
    featured: false,
  },
  {
    slug: "jorge-pensky-tennis-academy",
    title: "Jorge Pensky Tennis Academy",
    type: "Academy Website • Growth Website",
    summary:
      "A bilingual website that lets players and parents explore coaching programs, switch between English and Spanish on the page they’re using, and keep their selected program when switching languages on the inquiry form.",
    tags: ["Bilingual Website", "Program Discovery", "Inquiry Flow"],
    tone: "Coaching • Programs • Enrollment",
    href: "https://jorgepenskytennisacademy.com/",
    liveUrl: "https://jorgepenskytennisacademy.com/",
    iframeUrl: "https://www.jorgepenskytennisacademy.com/",
    mobilePreviewImage: "/portfolio/jorge-pensky-tennis-academy-mobile-preview.jpg",
    featured: false,
  },
  {
    slug: "the-brassanovas",
    title: "The Brassanovas",
    type: "Live Music Website • Band Platform",
    summary:
      "A site with a custom animated opening and a show calendar connected to Facebook Page Events, alongside the band’s repertoire and a direct path for booking inquiries.",
    tags: ["Motion Design", "Event Integration", "Booking Inquiries"],
    tone: "Music • Energy • Events",
    href: "https://thebrassanovas.com/",
    liveUrl: "https://thebrassanovas.com/",
    iframeUrl: "https://thebrassanovas.com/",
    mobilePreviewImage: "/portfolio/the-brassanovas-mobile-preview.jpg",
    featured: true,
  },
  {
    slug: "heart-of-the-matter",
    title: "Heart of the Matter School of Music",
    type: "Music Education Website • Booking Experience",
    summary:
      "A welcoming home for music lessons that connects program information, pricing, and a clear path to book a free trial.",
    tags: ["Music Education", "Lesson Discovery", "Booking"],
    tone: "Learning • Expression • Connection",
    href: "https://www.heartofthematterschoolofmusic.com/",
    liveUrl: "https://www.heartofthematterschoolofmusic.com/",
    iframeUrl: "https://www.heartofthematterschoolofmusic.com/",
    mobilePreviewImage: "/portfolio/heart-of-the-matter-mobile-preview.jpg",
    featured: false,
  },
  {
    slug: "hondos-handyman",
    title: "Hondo’s Handyman",
    type: "Home Services Website • Local Business",
    summary:
      "An approachable local service site that presents Matt's repair work and gives homeowners direct ways to call or request an estimate.",
    tags: ["Home Services", "Project Gallery", "Estimate Requests"],
    tone: "Local • Practical • Trustworthy",
    href: "https://www.hondoshandyman.com/",
    liveUrl: "https://www.hondoshandyman.com/",
    iframeUrl: "https://www.hondoshandyman.com/",
    mobilePreviewImage: "/portfolio/hondos-handyman-mobile-preview.jpg",
    featured: false,
  },
] as const;

export type PortfolioProject = (typeof portfolioProjects)[number];

export const processSteps = [
  {
    step: "01",
    title: "Discover",
    description:
      "Define the goals, audience, offer, and current constraints.",
  },
  {
    step: "02",
    title: "Design",
    description:
      "Set the visual direction, page structure, and inquiry flow.",
  },
  {
    step: "03",
    title: "Build",
    description:
      "Develop and test a responsive, search-ready site.",
  },
  {
    step: "04",
    title: "Launch & Support",
    description:
      "Deploy, refine, and maintain the site as needed.",
  },
];

export const mainBuildTiers = [
  {
    name: "Starter Site",
    startingAt: "Starting at $2,000",
    bestFor:
      "Local businesses, independent professionals, artists, restaurants, and early-stage teams.",
    positioning:
      "A focused custom site built to establish trust and make the next step clear.",
    features: [
      "Custom Modern Responsive Design",
      "4-6 Core Pages",
      "Contact & Inquiry Forms",
      "Domain & Deployment Setup",
      "Basic SEO Structure",
      "Analytics & Launch Support",
    ],
  },
  {
    name: "Growth Website",
    startingAt: "Starting at $5,000",
    bestFor:
      "Established teams investing in lead generation, content, and a more tailored customer journey.",
    positioning:
      "A deeper website system designed to support marketing, conversion, and continued expansion.",
    features: [
      "Everything From Starter",
      "Advanced Layouts & Interactions",
      "CMS or Blog Integration",
      "Booking & Inquiry Flows",
      "Enhanced SEO Setup",
      "Performance Optimization",
    ],
  },
  {
    name: "Custom Platform / App",
    startingAt: "Custom Quote",
    bestFor:
      "Dashboards, portals, SaaS products, booking systems, and internal tools.",
    positioning:
      "Product development for software that goes beyond a marketing site.",
    features: [
      "Everything From Growth",
      "Custom Application Functionality",
      "Authentication & Accounts",
      "Databases & Admin Dashboards",
      "APIs & Integrations",
      "Subscriptions & Payments",
    ],
  },
];

export const modernizationServices = [
  {
    name: "Minor Refresh",
    startingAt: "Starting at $1,000",
    example: "Keep your current site. For example, simplify the services page and make the quote button easier to find on a phone.",
    goodFor:
      "Existing sites that need visual, content, or responsive improvements.",
    positioning:
      "Targeted updates that improve the current site without a full rebuild.",
    features: [
      "Visual Modernization",
      "Responsiveness Improvements",
      "Layout Cleanup",
      "Content & Image Refresh",
    ],
  },
  {
    name: "Major Redesign / Migration",
    startingAt: "Starting at $3,000",
    example: "Rebuild around how customers choose a service. For example, move off Squarespace and give each location its own booking path.",
    goodFor:
      "Outdated sites that need a full redesign, platform migration, or structural rebuild.",
    positioning:
      "A modernized system with clearer architecture and room to evolve.",
    features: [
      "Complete Visual Overhaul",
      "Modern Rebuild",
      "Site Architecture Restructuring",
      "Brand & Content Refresh",
      "Migration From Existing Platforms",
    ],
  },
];

export const complimentaryCareTerms =
  "Your first month of website care is complimentary. After that, your selected care plan begins with a three-month paid commitment, with the option to pay monthly or upfront. Your plan then continues month-to-month.";

export const growthPlans = [
  {
    name: "Essential Care",
    startingAt: "Starting at $99/mo",
    bestFor:
      "Businesses that want someone to keep their site running and handle small changes.",
    positioning:
      "Managed hosting and routine technical care after launch.",
    features: [
      "Managed Hosting",
      "Routine Security & Dependency Updates",
      "Technical Upkeep & Troubleshooting",
      "Small Content Edits",
      "Email Support",
    ],
  },
  {
    name: "Growth Care",
    startingAt: "Starting at $299/mo",
    bestFor:
      "Businesses investing in regular SEO, content, analytics, and performance improvements.",
    positioning:
      "Ongoing optimization guided by site data and changing priorities.",
    features: [
      "Everything in Essential Care",
      "Analytics Review",
      "Ongoing SEO Improvements",
      "Incremental Site & Feature Improvements",
      "Content & Image Updates",
      "Active Support & Consultation",
    ],
  },
  {
    name: "Development Partnership",
    startingAt: "Starting at $750/mo",
    bestFor:
      "Teams that need recurring development, new features, and faster iteration.",
    positioning:
      "Inquiry only. We’ll confirm scope and availability before scheduling ongoing development.",
    features: [
      "Everything in Growth Care",
      "Ongoing Development",
      "Feature Additions",
      "Conversion Optimization",
      "Strategy Collaboration",
      "Priority Support & Consultation",
    ],
  },
];

export const reasons = [
  "Direct communication from the person building the work",
  "Modern design taste with practical business judgment",
  "Technical development ability beyond basic brochure sites",
  "SEO and performance awareness built into the foundation",
  "A long-term partnership without bloated agency overhead",
];

export const whatGoesIntoTheWork = [
  "Conversion-focused page structure",
  "Clear messaging and visual direction",
  "Performance-first frontend development",
  "SEO and analytics foundations",
  "Scalable, maintainable architecture",
];
