import type { Metadata } from "next";
import Link from "next/link";

import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { faqCategories } from "@/lib/faq-content";
import { StudyLink } from "@/components/site/CaseStudyNavigation";

const title = "Frequently Asked Questions | Treydmark Tech";
const description =
  "Get answers about custom websites, project pricing, ongoing care, and hosting and ownership at Treydmark Tech.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/faq" },
  openGraph: {
    title,
    description,
    url: "/faq",
    type: "website",
    locale: "en_US",
    siteName: "Treydmark Tech",
  },
};

export default function FaqPage() {
  return (
    <div id="top" className="min-h-[100svh] bg-background text-foreground">
      <Header />
      <main>
        <section className="relative isolate overflow-hidden px-5 pb-10 pt-32 sm:px-8 sm:pb-12 sm:pt-36 lg:px-10">
          <div aria-hidden="true" className="site-grid absolute inset-0 -z-20 opacity-55" />
          <div aria-hidden="true" className="absolute left-1/2 top-10 -z-10 h-56 w-56 -translate-x-1/2 rounded-full bg-[#E6B8A2]/10 blur-3xl" />
          <div className="mx-auto max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E6B8A2]">
              Working Together
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.08] text-balance sm:text-5xl lg:text-6xl">
              Frequently Asked Questions
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#C9C9C3] sm:text-lg sm:leading-8">
              From your first project conversation to caring for your site after launch,
              here’s what to expect when you work with Treydmark Tech.
            </p>
          </div>
        </section>

        <div className="mx-auto w-full max-w-4xl px-5 pb-16 sm:px-8 sm:pb-20 lg:px-10">
          <nav aria-label="FAQ topics" className="border-y border-white/10 py-3">
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
              {faqCategories.map((category) => (
                <li key={category.id}>
                  <a href={`#${category.id}`} className="inline-flex min-h-11 items-center text-sm font-medium text-[#C9C9C3] hover:text-[#E6B8A2]">
                    {category.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {faqCategories.map((category) => (
            <section
              key={category.id}
              id={category.id}
              aria-labelledby={`${category.id}-heading`}
              className="mt-10 scroll-mt-28 sm:mt-12"
            >
              <h2 id={`${category.id}-heading`} className="mb-3 text-xl font-semibold sm:text-2xl">
                {category.title}
              </h2>
              <div className="divide-y divide-white/10 border-y border-white/10">
                {category.questions.map((item) => (
                  <details key={item.id} id={item.id} className="group scroll-mt-28">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-base font-medium leading-6 hover:text-[#E6B8A2] group-open:text-[#E6B8A2] sm:text-lg">
                      <span>{item.question}</span>
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="size-5 shrink-0 text-[#E6B8A2]">
                        <path d="M5 10h10" />
                        <path d="M10 5v10" className="group-open:hidden" />
                      </svg>
                    </summary>
                    <div className="max-w-[68ch] space-y-3 pb-5 pr-6 text-base leading-7 text-[#C9C9C3]">
                      {item.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                      {item.points && (
                        <ul className="list-disc space-y-2 pl-5 marker:text-[#E6B8A2]">
                          {item.points.map((point) => (
                            <li key={point.label}>
                              <strong className="font-semibold text-foreground">{point.label}.</strong>{" "}{point.text}
                            </li>
                          ))}
                        </ul>
                      )}
                      {item.links && (
                        <ul className="space-y-2">
                          {item.links.map((link) => (
                            <li key={link.href}>
                              {link.href.startsWith("/projects/") ? (
                                <StudyLink source="faq" href={link.href} className="font-medium text-[#E6B8A2] underline underline-offset-4 hover:text-foreground">
                                  {link.label}
                                </StudyLink>
                              ) : (
                                <Link href={link.href} className="font-medium text-[#E6B8A2] underline underline-offset-4 hover:text-foreground">
                                  {link.label}
                                </Link>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}

          <section aria-labelledby="faq-contact-heading" className="mt-12 flex flex-col items-start gap-5 border-t border-[#E6B8A2]/20 pt-8 sm:mt-14 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="faq-contact-heading" className="text-2xl font-semibold">Have a project in mind?</h2>
              <p className="mt-2 max-w-md text-base leading-7 text-[#C9C9C3]">
                Tell me what you’re building or what you’d like your current site to do better.
              </p>
            </div>
            <Link
              href="/#contact"
              className="interactive-button inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-[#E6B8A2] px-6 py-3 text-sm font-semibold text-[#0B0B0C] hover:bg-[#F1C8B8]"
            >
              Start a Project
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
