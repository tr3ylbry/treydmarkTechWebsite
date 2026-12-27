import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { modernizationServices } from "@/lib/site-content";
import { getCaseStudy } from "@/lib/case-studies";
import { StudyLink } from "@/components/site/CaseStudyNavigation";

const services = [
  {
    slug: "website-redesign",
    shareAlt: "Website Redesign — Luxe Realty Photography on desktop and mobile",
    title: "Website Redesign & Migration in Tucson",
    description: "Compare a targeted refresh with a full rebuild. See how Treydmark Tech plans content, redirects and inquiry paths for a small-business website migration.",
    heading: "Does your website need a refresh or a rebuild?",
    lead: "If customers miss your contact button, you may only need a few changes. If your platform makes it hard to add a location or take bookings, let’s look at a rebuild.",
    study: "luxe-realty-photography",
    detail: "Luxe moved from one Squarespace homepage to two local markets. Agents can see listings in their area and book a shoot through the same booking system Luxe already used.",
    process: "I’ll review the pages customers already find, map old links to new ones and check the path to your inbox. You can try the replacement privately before we agree on a switch and a way back.",
    question: "Can I leave Squarespace and keep my domain?",
    answer: "Usually, yes. First check who controls the domain and email, what can be exported and which features need replacing. Moving the website doesn’t have to mean moving your email. No migration can guarantee unchanged rankings.",
    action: "Discuss My Redesign",
  },
  {
    slug: "inquiry-and-booking",
    shareAlt: "Inquiry & Booking — Jorge Pensky Tennis Academy on desktop and mobile",
    title: "Inquiry Forms & Online Booking Integration",
    description: "Choose between a quote request, a program inquiry and online scheduling. Explore a Tucson tennis academy example and plan the path from first question to follow-up.",
    heading: "Should customers book now or ask first?",
    lead: "A returning student may just need a time slot. A parent choosing a first lesson may need advice. I’ll help you give each person the right next step.",
    study: "jorge-pensky-tennis-academy",
    detail: "At Jorge’s academy, a parent can choose a clinic in English and switch to Spanish. The form still has Clínica selected, so the coach knows which program they’re asking about.",
    process: "Show me a typical request and who answers it. We’ll decide what to ask, where the reply should go and what customers see next. I’ll test the path on mobile and check what happens if the scheduler is unavailable.",
    question: "Do I need to buy new scheduling software?",
    answer: "Not necessarily. Bring the tool you use today and an example of a typical request. We’ll check what it supports before scoping a custom connection. Any provider charges or additional development need a separate discussion.",
    action: "Discuss My Booking Options",
  },
] as const;

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}
function serviceFor(slug: string) {
  return services.find(service => service.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = serviceFor((await params).slug);
  const title = service.title + " | Treydmark Tech";
  const description = service.description;
  const url = "/services/" + service.slug;
  const images = [{
    url: `/portfolio/${service.slug}-share.jpg`,
    width: 1200,
    height: 630,
    alt: service.shareAlt,
  }];
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: "Treydmark Tech", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function Service({ params }: Props) {
  const service = serviceFor((await params).slug);
  const study = getCaseStudy(service.study);
  if (!study) notFound();
  const { hero, homepageComparison, comparison } = study.content;

  return (
    <div id="top" className="bg-[#0B0B0C] text-[#F5F5F2]">
      <Header />
      <main className="mx-auto max-w-6xl px-5 pt-28 pb-20 sm:px-10 sm:pt-36">
        <Link href="/#services" className="text-sm text-[#E6B8A2] hover:underline">← All Services</Link>
        <div className="mt-7 grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h1 className="max-w-2xl text-4xl leading-[1.06] font-semibold text-balance sm:text-6xl">
              {service.heading}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-[#C9C9C3]">{service.lead}</p>
            <div data-service-actions className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/#intro-call" className="interactive-button inline-flex min-h-12 items-center justify-center rounded-full bg-[#E6B8A2] px-5 py-3 text-center text-sm font-semibold text-[#0B0B0C] hover:bg-[#F1C8B8]">
                Request a 15-Minute Call
              </Link>
              <Link href="/#contact" className="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4">
                Send Project Details
              </Link>
            </div>
          </div>
          <StudyLink source={service.slug} href={study.href} className="group mx-auto block w-full max-w-xl rounded-lg focus-visible:outline-offset-4">
            {homepageComparison ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5">
                {(["before", "after"] as const).map(era => {
                  const { desktop, alt } = homepageComparison[era];
                  return (
                    <div key={era} className={era === "after" ? "mt-7" : ""}>
                      <p className="mb-2 text-xs font-medium tracking-widest text-[#E6B8A2] uppercase">
                        {era === "before" ? "Before" : "After"}
                      </p>
                      <Image src={desktop.src} alt={alt} width={desktop.width} height={desktop.height}
                        sizes="(min-width: 640px) 280px, 45vw"
                        className="w-full rounded-md border border-white/15" />
                    </div>
                  );
                })}
              </div>
            ) : (
              <>
                <Image src={hero.src} alt={hero.alt} width={hero.width} height={hero.height}
                  sizes="(min-width: 640px) 576px, 90vw" className="w-full rounded-lg border border-white/15" />
                <div className="mx-auto -mt-4 grid w-[84%] grid-cols-2 gap-2 sm:-mt-8">
                  {comparison?.images.map(image => (
                    <Image key={image.src} src={image.src} alt={image.alt} width={image.width} height={image.height}
                      sizes="(min-width: 640px) 240px, 38vw"
                      className="w-full rounded-md shadow-lg" />
                  ))}
                </div>
              </>
            )}
            <h2 className="mt-5 text-xl font-semibold">{study.project.title}</h2>
            <p className="mt-2 leading-7 text-[#C9C9C3]">{service.detail}</p>
            <span className="mt-3 inline-block text-sm font-medium text-[#E6B8A2] group-hover:underline">
              View Case Study <span aria-hidden="true">→</span>
            </span>
          </StudyLink>
        </div>

        <section className="my-12 border-y border-white/15 py-10 sm:my-16">
          {service.slug === "website-redesign" ? (
            <>
              <h2 className="text-3xl font-semibold">Compare Redesign Options</h2>
              <div className="mt-6 divide-y divide-white/10">
                {modernizationServices.map(item => (
                  <div key={item.name} className="grid gap-3 py-5 md:grid-cols-[2fr_3fr] md:gap-10">
                    <div>
                      <h3 className="text-xl font-medium">{item.name}</h3>
                      <p className="mt-1 font-medium text-[#E6B8A2]">{item.startingAt}</p>
                    </div>
                    <p className="leading-7 text-[#C9C9C3]">{item.example}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm leading-6 text-[#C9C9C3]">Your quote depends on the content, pages and tools involved.</p>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-semibold">Choose the Right First Step</h2>
              <div className="mt-7 grid gap-7 md:grid-cols-2 md:gap-14">
                <div>
                  <h3 className="text-xl font-medium text-[#E6B8A2]">Ask for a Quote</h3>
                  <p className="mt-3 leading-7 text-[#C9C9C3]">A contractor needs to know the job and the service area before promising a time. A short form can put those details in the right inbox without asking for a full project brief.</p>
                </div>
                <div>
                  <h3 className="text-xl font-medium text-[#E6B8A2]">Book a Time</h3>
                  <p className="mt-3 leading-7 text-[#C9C9C3]">A photographer offering fixed sessions can send customers straight to available times. If your calendar already works, I can connect it to the service page instead of making customers call first.</p>
                </div>
              </div>
            </>
          )}
          <Link href="/#pricing" className="mt-6 inline-block text-[#E6B8A2] underline underline-offset-4">Compare Pricing and Care Plans</Link>
        </section>

        <div className="grid gap-9 md:grid-cols-2 md:gap-14">
          <section>
            <h2 className="text-2xl font-semibold">How We’ll Get Started</h2>
            <p className="mt-3 leading-7 text-[#C9C9C3]">{service.process}</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">{service.question}</h2>
            <p className="mt-3 leading-7 text-[#C9C9C3]">{service.answer}</p>
          </section>
        </div>
        <Link href="/#intro-call" className="interactive-button mt-9 inline-flex min-h-12 items-center justify-center rounded-full bg-[#E6B8A2] px-5 py-3 text-center text-sm font-semibold text-[#0B0B0C] hover:bg-[#F1C8B8]">
          {service.action}
        </Link>
      </main>
      <Footer />
    </div>
  );
}
