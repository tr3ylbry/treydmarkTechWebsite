import type { Metadata } from "next";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { ContactForm } from "@/components/site/ContactForm";
import {
  MotionAnchor,
  MotionCard,
  MotionReveal,
  MotionStagger,
} from "@/components/site/Motion";
import Image from "next/image";
import Link from "next/link";
import { PortfolioGrid } from "@/components/site/PortfolioGrid";
import {
  complimentaryCareTerms,
  growthPlans,
  mainBuildTiers,
  modernizationServices,
  portfolioProjects,
  processSteps,
  servicePreviews,
  whatGoesIntoTheWork,
} from "@/lib/site-content";

// Keep the homepage canonical page-scoped so child routes cannot inherit it.
export const metadata: Metadata = {
  title: "Tucson Web Design & Development | Treydmark Tech",
  description: "Custom websites, redesigns and ongoing care for small businesses in Tucson and beyond. See real projects, compare starting prices or request a short call with Trey.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Tucson Web Design & Development | Treydmark Tech",
    description: "Explore recent client websites, redesigns and ongoing care from an independent Tucson web studio.",
    type: "website", siteName: "Treydmark Tech", url: "/",
    images: [{ url: "/portfolio/case-studies/luxe-home-after-desktop.webp", width: 1440, height: 900, alt: "Luxe Realty Photography website by Treydmark Tech" }],
  },
};

export default function Home() {
  return (
    <div id="top" className="min-h-[100svh] bg-[#0B0B0C] text-[#F5F5F2]">
      <Header />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "Organization",
          name: "Treydmark LLC", url: "https://www.treydmarktech.com",
          brand: { "@type": "Brand", name: "Treydmark Tech" },
        }) }} />
        <HeroSection />
        <PortfolioPreview />
        <AboutSection />
        <ServicesPreview />
        <ProcessSection />
        <PricingSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden pt-28 sm:pt-32 lg:pt-40">
      <div className="site-grid absolute inset-0 -z-20 opacity-70" />
      <div className="absolute left-1/2 top-16 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-[#E6B8A2]/12 blur-3xl sm:h-96 sm:w-96" />
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-14 sm:gap-12 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:px-10 lg:pb-28">
        <div className="min-w-0">
          <p className="mb-4 inline-flex rounded-full border border-[#E6B8A2]/25 bg-[#E6B8A2]/8 px-3 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#E6B8A2] sm:mb-5 sm:tracking-[0.18em]">
            Tucson · Web Design Studio
          </p>
          <h1 className="max-w-4xl text-[clamp(2.25rem,10.5vw,3.5rem)] font-semibold leading-[1.04] text-balance text-[#F5F5F2] sm:text-6xl sm:leading-[1.02] lg:text-[clamp(3.25rem,5.1vw,4.125rem)] lg:tracking-[-0.015em]">
            Custom websites, built directly with Trey.
          </h1>
          <p className="mt-5 max-w-[32rem] text-base leading-7 text-[#C9C9C3] sm:mt-7 sm:text-xl sm:leading-8">
            I design and build websites for small businesses in Tucson and beyond.
            I help your customers choose a service, request a quote or book a visit.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
            <MotionAnchor
              href="#intro-call"
              className="interactive-button inline-flex min-h-12 items-center justify-center rounded-full bg-[#E6B8A2] px-4 py-3 text-center text-sm font-semibold text-[#0B0B0C] shadow-[0_0_34px_rgba(230,184,162,0.2)] hover:bg-[#F1C8B8] max-[370px]:w-full sm:px-6 sm:py-4"
            >
              Request a 15-Minute Call
            </MotionAnchor>
            <MotionAnchor
              href="#work"
              className="interactive-button secondary-cta inline-flex min-h-12 items-center justify-center rounded-full border border-white/14 px-4 py-3 text-sm font-semibold text-[#F5F5F2] hover:bg-white/[0.04] max-[370px]:w-full sm:px-6 sm:py-4"
            >
              View Work
            </MotionAnchor>
          </div>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <Link href="/projects/luxe-realty-photography" className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#E6B8A2]">
        <div className="relative pb-[9%] pr-[8%]">
          <Image
            src="/portfolio/case-studies/luxe-home-after-desktop.webp"
            alt="Luxe Realty Photography’s redesigned homepage"
            width={1440} height={900} sizes="(min-width: 640px) 530px, 85vw"
            preload
            className="w-full rounded-lg border border-white/15 shadow-2xl"
          />
          <Image
            src="/portfolio/case-studies/luxe-home-after-mobile.webp"
            alt="" width={390} height={844} sizes="(min-width: 640px) 124px, 20vw"
            className="absolute bottom-0 right-0 w-[22%] rounded-xl border-4 border-[#28282A] shadow-2xl"
          />
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-4 text-sm">
          <span>Luxe Realty Photography</span>
          <span className="text-[#E6B8A2] group-hover:underline">See the Redesign <span aria-hidden="true">→</span></span>
        </div>
      </Link>
    </div>
  );
}

function ServicesPreview() {
  return (
    <Section
      id="services"
      className="section-soft-transition section-vertical-texture pt-24 pb-28 sm:pt-28 sm:pb-32 lg:pt-36 lg:pb-40"
      eyebrow="Services"
      title="Website design, development and support."
      copy="Start with what customers need to do. Choose the services that make that easier."
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {servicePreviews.map((service, index) => (
          <article
            key={service.title}
            className="interactive-card group flex h-full flex-col rounded-lg border border-white/10 bg-white/[0.03] p-5 hover:bg-white/[0.05] sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                {String(index + 1).padStart(2, "0")}
              </p>
              <span className="h-px w-10 bg-[#E6B8A2]/45 transition group-hover:w-14 group-hover:bg-[#E6B8A2]" />
            </div>
            <h3 className="text-xl font-semibold text-[#F5F5F2]">
              {service.title}
            </h3>
            <p className="mt-3 text-sm leading-6 text-[#BDBDB7]">
              {service.description}
            </p>
            <ul className="mt-5 grid gap-2.5 border-t border-white/10 pt-5">
              {service.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-3 text-sm leading-6 text-[#D7D7D1]"
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-[#E6B8A2]"
                  />
                  <span className="min-w-0">{feature}</span>
                </li>
              ))}
            </ul>
            {service.href && (
              <Link href={service.href} className="mt-auto block pt-5 text-sm text-[#E6B8A2] underline underline-offset-4">
                {service.linkText}
              </Link>
            )}
          </article>
        ))}
      </div>
    </Section>
  );
}

function PortfolioPreview() {
  return (
    <Section
      id="work"
      className="section-soft-transition section-vertical-texture py-20 lg:py-32"
      eyebrow="Selected Work"
      title="Thoughtfully designed websites for brands, creatives, and growing businesses."
      copy="Explore selected projects and the design, development, and business solutions behind them."
    >
      <PortfolioGrid projects={portfolioProjects.filter((project) => project.featured)} />
      <div className="mt-10 text-center">
        <Link
          href="/projects"
          className="interactive-button secondary-cta inline-flex items-center justify-center rounded-full border border-[#E6B8A2]/25 px-6 py-3 text-sm font-semibold text-[#E6B8A2] hover:bg-[#E6B8A2]/8 hover:text-[#F1C8B8]"
        >
          View All Projects <span aria-hidden="true" className="ml-2">→</span>
        </Link>
      </div>
    </Section>
  );
}

function ProcessSection() {
  return (
    <Section
      id="process"
      className="relative border-y border-[#E6B8A2]/[0.06] bg-[#100F0E] py-28 sm:py-32 lg:py-40"
      eyebrow="Process"
      title="A clear path from first conversation to launch."
      copy="Four stages keep scope, decisions, and delivery focused."
    >
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {processSteps.map((item) => (
          <article
            key={item.step}
            className="rounded-lg border border-white/10 bg-white/[0.03] p-6"
          >
            <p className="font-mono text-sm text-[#E6B8A2]">{item.step}</p>
            <h3 className="mt-5 text-xl font-semibold text-[#F5F5F2]">
              {item.title}
            </h3>
            <p className="mt-3 text-sm leading-6 text-[#BDBDB7]">
              {item.description}
            </p>
          </article>
        ))}
      </div>
    </Section>
  );
}

function PricingSection() {
  return (
    <Section
      id="pricing"
      className="py-28 sm:py-32 lg:py-44"
      eyebrow="Project Investment"
      title="Investment shaped by scope, not templates."
      copy="Projects are scoped around goals, content, integrations, and technical complexity. Larger or specialized builds receive a tailored quote."
    >
      <div className="border-t border-white/10 pt-10">
        <PricingGroup
          eyebrow="New Builds"
          title="Websites and software designed for distinct stages of growth."
          items={mainBuildTiers}
          columns="three"
        />

        <PricingGroup
          eyebrow="Redesign & Migration"
          title="A stronger system for an existing digital presence."
          items={modernizationServices}
          columns="two"
          isSecondary
        />
      </div>

      <div className="@container mt-20 border-t border-[#E6B8A2]/20 pt-10">
        <PricingSubsectionIntro
          eyebrow="Ongoing Support"
          title="Care after launch, from maintenance to active development."
          copy={complimentaryCareTerms}
        />
        <MotionStagger className="mt-8 grid gap-5 lg:grid-cols-3">
          {growthPlans.map((item) => (
            <PricingCard key={item.name} item={item} />
          ))}
        </MotionStagger>
        <a
          href="/documents/treydmark-tech-service-pricing-guide.pdf"
          download
          className="mx-auto mt-6 flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full border border-[#E6B8A2]/30 px-3.5 py-2 text-sm font-medium leading-5 text-[#E6B8A2] transition-colors hover:bg-[#E6B8A2]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6B8A2]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 shrink-0"
          >
            <path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4" />
          </svg>
          <span className="text-balance text-center">
            Download the Service<br className="hidden @max-[22rem]:block" />{" "}
            &amp; Pricing Guide (PDF)
          </span>
        </a>
        <div className="mt-1 text-center">
          <Link
            href="/faq"
            className="inline-flex min-h-11 items-center justify-center text-sm font-medium text-[#C9C9C3] underline decoration-white/30 underline-offset-4 hover:text-[#E6B8A2] hover:decoration-[#E6B8A2]"
          >
            Read the FAQ
          </Link>
        </div>
      </div>
    </Section>
  );
}

type PricingItem = {
  name: string;
  startingAt: string;
  bestFor?: string;
  goodFor?: string;
  positioning: string;
  features: string[];
};

function PricingGroup({
  eyebrow,
  title,
  items,
  columns,
  isSecondary = false,
}: {
  eyebrow: string;
  title: string;
  items: PricingItem[];
  columns: "two" | "three";
  isSecondary?: boolean;
}) {
  const gridClassName =
    columns === "two" ? "grid gap-5 lg:grid-cols-2" : "grid gap-5 lg:grid-cols-3";

  return (
    <div className={isSecondary ? "mt-14" : "mt-8"}>
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#E6B8A2]">
            {eyebrow}
          </p>
          <h3 className="mt-3 max-w-4xl text-2xl font-semibold leading-[1.08] text-[#F5F5F2] sm:text-3xl lg:leading-[1.03]">
            {title}
          </h3>
        </div>
      </div>
      <MotionStagger className={gridClassName}>
        {items.map((item) => (
          <PricingCard key={item.name} item={item} />
        ))}
      </MotionStagger>
    </div>
  );
}

function PricingSubsectionIntro({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <div className="max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E6B8A2]">
        {eyebrow}
      </p>
      <h3 className="mt-3 text-3xl font-semibold leading-[1.07] text-[#F5F5F2] sm:text-4xl lg:leading-[1.02]">
        {title}
      </h3>
      <p className="mt-4 max-w-2xl text-base leading-8 text-[#BDBDB7]">{copy}</p>
    </div>
  );
}

function PricingCard({ item }: { item: PricingItem }) {
  const visibleFeatures = item.features.slice(0, 5);

  return (
    <MotionCard className="interactive-card flex h-full flex-col rounded-lg border border-white/10 bg-[#101011] p-6 hover:bg-white/[0.045] sm:p-7">
      <h4 className="text-2xl font-semibold text-[#F5F5F2]">{item.name}</h4>
      <p className="mt-3 text-3xl font-semibold text-[#E6B8A2]">
        {item.startingAt}
      </p>
      <div className="mt-6 border-t border-white/10 pt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
          Best For
        </p>
        <p className="mt-3 text-sm leading-6 text-[#C9C9C3]">
          {item.bestFor || item.goodFor}
        </p>
        <p className="mt-4 text-sm leading-6 text-[#BDBDB7]">
          {item.positioning}
        </p>
        {item.name === "Major Redesign / Migration" && (
          <Link className="mt-4 inline-block text-sm text-[#E6B8A2] underline underline-offset-4" href="/projects/luxe-realty-photography">
            See How Luxe Moved from Squarespace
          </Link>
        )}
      </div>
      <ul className="mt-6 grid gap-2.5">
        {visibleFeatures.map((feature) => (
          <li
            key={feature}
            className="flex items-center gap-3 text-sm leading-6 text-[#D7D7D1]"
          >
            <span
              aria-hidden="true"
              className="h-px w-4 shrink-0 bg-[#E6B8A2]"
            />
            <span className="min-w-0">{feature}</span>
          </li>
        ))}
      </ul>
    </MotionCard>
  );
}

function AboutSection() {
  return (
    <Section
      id="about"
      className="section-soft-transition section-vertical-texture py-20 lg:py-32"
      eyebrow="About"
      title="Work directly with your developer."
      copy="I run Treydmark Tech from Tucson and work with businesses locally and remotely."
    >
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="self-start rounded-lg border border-white/10 bg-[#101011] p-6">
          <div className="relative aspect-[2/3] overflow-hidden rounded-lg border border-[#E6B8A2]/20 bg-[#0B0B0C]">
            <Image
              src="/about-photo.png"
              alt="Trey, the founder of Treydmark Tech"
              fill
              sizes="(min-width: 1024px) 34vw, 100vw"
              className="object-contain"
              loading="eager"
            />
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <h3 className="text-2xl font-semibold text-[#F5F5F2]">
            I&apos;m Trey, the founder of Treydmark Tech.
          </h3>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#C9C9C3]">
            I start with a simple question: what should a customer be able to
            do on your site? For a tennis academy, that might mean finding the
            right program and asking about a lesson. For a photographer, it
            might mean choosing the right market before booking.
          </p>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#C9C9C3]">
            I’ve worked across enterprise and product environments building APIs,
            frontend applications, internal systems, and customer-facing products.
            I bring that same technical discipline to every client project.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="font-semibold text-[#F5F5F2]">
                What Goes Into the Work
              </h4>
              <ul className="mt-4 space-y-3">
                {whatGoesIntoTheWork.map((item) => (
                  <li
                    key={item}
                    className="group flex items-center gap-3 text-sm leading-6 text-[#BDBDB7]"
                  >
                    <span
                      className="inline-flex size-5 shrink-0 items-center justify-center text-[#E6B8A2]"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="size-5 drop-shadow-[0_0_8px_rgba(230,184,162,0.22)]"
                        fill="none"
                      >
                        <g fill="currentColor">
                          <circle cx="12" cy="4" r="1.45" />
                          <circle cx="16" cy="5.07" r="1.45" />
                          <circle cx="18.93" cy="8" r="1.45" />
                          <circle cx="20" cy="12" r="1.45" />
                          <circle cx="18.93" cy="16" r="1.45" />
                          <circle cx="16" cy="18.93" r="1.45" />
                          <circle cx="12" cy="20" r="1.45" />
                          <circle cx="8" cy="18.93" r="1.45" />
                          <circle cx="5.07" cy="16" r="1.45" />
                          <circle cx="4" cy="12" r="1.45" />
                          <circle cx="5.07" cy="8" r="1.45" />
                          <circle cx="8" cy="5.07" r="1.45" />
                        </g>
                      </svg>
                    </span>
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-[#F5F5F2]">
                Background &amp; Experience
              </h4>
              <a
                href="/documents/HLB3_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Trey Bryant resume PDF"
                className="interactive-card group mt-4 block rounded-lg border border-white/10 bg-[#0F0F10] p-3 shadow-[0_18px_55px_rgba(0,0,0,0.22)] hover:bg-white/[0.045]"
              >
                <div className="space-y-3">
                  <div className="relative aspect-[1275/1651] overflow-hidden rounded-md border border-[#E6B8A2]/20 bg-[#151516] shadow-[0_22px_48px_rgba(0,0,0,0.38)] after:pointer-events-none after:absolute after:inset-0 after:bg-[radial-gradient(circle_at_center,transparent_58%,rgba(0,0,0,0.24))]">
                    <div className="absolute right-3 top-3 z-10 rounded-full border border-white/10 bg-[#0F0F10]/88 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6B8A2] backdrop-blur-sm">
                      PDF
                    </div>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(230,184,162,0.08),transparent_38%)]" />
                    <div className="absolute inset-[0.45rem] overflow-hidden rounded-[0.55rem] border border-black/10 shadow-[0_8px_22px_rgba(0,0,0,0.22)]">
                      <Image
                        src="/documents/HLB3_Resume-thumb.png"
                        alt="Preview of Trey Bryant resume"
                        width={1275}
                        height={1651}
                        className="h-full w-full object-contain object-top"
                      />
                    </div>
                  </div>
                  <p className="text-sm font-medium text-[#E6B8A2] transition group-hover:text-[#F1C8B8]">
                    View Resume →
                  </p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

function ContactSection() {
  return (
    <section id="contact" className="relative scroll-mt-24 overflow-hidden border-t border-white/[0.06] px-5 py-24 sm:px-8 sm:py-28 lg:px-10 lg:py-40">
      <div className="absolute left-1/2 top-0 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-[#E6B8A2]/10 blur-3xl sm:left-auto sm:right-0 sm:h-96 sm:w-96 sm:translate-x-1/3" />
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <MotionReveal className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E6B8A2]">
            Start a Project
          </p>
          <h2 className="mt-4 text-[2.15rem] font-semibold leading-[1.06] text-[#F5F5F2] sm:text-5xl lg:leading-[1.02]">
            Let’s talk about what needs to change.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#C9C9C3]">
            Have a project in mind? Send the details below. If you’re still
            weighing options, request a 15-minute call. No budget or project
            brief needed for an introduction.
          </p>
        </MotionReveal>
        <ContactForm />
      </div>
    </section>
  );
}

function Section({
  id,
  eyebrow,
  title,
  copy,
  children,
  className = "py-20 lg:py-32",
}: {
  id: string;
  eyebrow: string;
  title: string;
  copy: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`scroll-mt-24 px-5 sm:px-8 lg:px-10 ${className}`}>
      <div className="mx-auto max-w-7xl">
        <MotionReveal className="mb-12 max-w-[46rem]">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E6B8A2]">
            {eyebrow}
          </p>
          <h2 className="mt-4 text-[2.15rem] font-semibold leading-[1.06] text-[#F5F5F2] sm:text-5xl lg:leading-[1.02]">
            {title}
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#C9C9C3]">{copy}</p>
        </MotionReveal>
        {children}
      </div>
    </section>
  );
}
