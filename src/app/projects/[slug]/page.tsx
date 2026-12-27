import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CaseStudyHomepageComparison } from "@/components/site/CaseStudyHomepageComparison";
import { StudyLink, StudyReturn } from "@/components/site/CaseStudyNavigation";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { caseStudies, getCaseStudy, type CaseStudyImage } from "@/lib/case-studies";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map(({ project }) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  const { project, content } = study;
  const title = `${project.title} Case Study | Treydmark Tech`;
  const url = study.href;

  return {
    title,
    description: content.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: content.description,
      url,
      type: "article",
      locale: "en_US",
      siteName: "Treydmark Tech",
      images: [{
        url: content.hero.src,
        width: content.hero.width,
        height: content.hero.height,
        alt: content.hero.alt,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: content.description,
      images: [{ url: content.hero.src, alt: content.hero.alt }],
    },
  };
}

const eyebrow = "text-xs font-semibold uppercase tracking-[0.19em] text-[#E6B8A2]";
const body = "text-base leading-7 text-[#C9C9C3] sm:text-lg sm:leading-8";
const textLink = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#E6B8A2] underline-offset-4 hover:text-[#F5F5F2] hover:underline";
const sectionLayout = "grid gap-4 border-t border-white/12 py-8 sm:py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)] md:gap-12";
const secondaryButton = "interactive-button inline-flex min-h-11 w-fit items-center justify-center rounded-full border border-[#E6B8A2]/35 px-5 py-2.5 text-center text-sm font-semibold text-[#E6B8A2] hover:bg-[#E6B8A2]/8 hover:text-[#F1C8B8]";

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  const { project, content } = study;
  const otherStudies = caseStudies.filter((item) => item.project.slug !== slug);

  return (
    <div id="top" className="min-h-[100svh] bg-background text-foreground">
      <Header />
      <main id="main-content" className="mx-auto w-full max-w-7xl px-5 pb-16 pt-28 sm:px-8 sm:pb-24 sm:pt-32 lg:px-10">
        <article aria-labelledby="case-study-title">
          <div className="pb-8 sm:pb-11">
            <StudyReturn className={textLink} />
            <p className={`mt-5 ${eyebrow}`}>{project.title}</p>
            <h1 id="case-study-title" className="mt-3 max-w-4xl text-[clamp(2.25rem,6vw,4.75rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-balance">
              {content.headline}
            </h1>
            <p className={`mt-5 max-w-[62ch] ${body}`}>{project.summary}</p>
            <a href={content.homepageComparison?.liveUrl ?? project.href} target="_blank" rel="noopener noreferrer" className={`mt-5 ${secondaryButton}`}>
              Visit Website <span className="ml-2" aria-hidden="true">↗</span>
            </a>
          </div>

          {content.homepageComparison ? (
            <CaseStudyHomepageComparison comparison={content.homepageComparison} />
          ) : (
            <CaseStudyFigure image={content.hero} primary />
          )}

          <div className="mx-auto mt-10 max-w-5xl sm:mt-14">
            <section className={sectionLayout} aria-labelledby="case-challenge">
              <h2 id="case-challenge" className={eyebrow}>The challenge</h2>
              <p className={`max-w-[64ch] ${body}`}>{content.challenge}</p>
            </section>

            <section className={sectionLayout} aria-labelledby="case-approach">
              <h2 id="case-approach" className={eyebrow}>The approach</h2>
              <div className="max-w-[64ch] space-y-6">
                {content.approach.map((point) => (
                  <div key={point.title}>
                    <h3 className="text-lg font-semibold leading-7 sm:text-xl">{point.title}</h3>
                    <p className={`mt-2 ${body}`}>{point.text}</p>
                  </div>
                ))}
              </div>
              {content.comparison && (
                <figure className="mt-2 md:col-span-2 md:mt-0">
                  <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                    {content.comparison.images.map((image) => (
                      <Image
                        key={image.src}
                        src={image.src}
                        width={image.width}
                        height={image.height}
                        alt={image.alt}
                        sizes="(min-width: 1104px) 504px, (min-width: 640px) calc(50vw - 48px), calc(100vw - 40px)"
                        loading="lazy"
                        className="block h-auto w-full rounded-lg border border-white/15 bg-[#101011]"
                      />
                    ))}
                  </div>
                  <figcaption className="mt-3 text-sm leading-6 text-[#BDBDB7]">{content.comparison.caption}</figcaption>
                </figure>
              )}
            </section>

            <section aria-labelledby="case-result" className="border-t border-white/12 py-8 sm:py-10">
              <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:gap-16">
                <div>
                  <h2 id="case-result" className={eyebrow}>What the site delivers</h2>
                  <p className={`mt-4 max-w-[60ch] ${body}`}>{content.result}</p>
                  <a href={content.liveDetail.href} target="_blank" rel="noopener noreferrer" className={`mt-3 ${textLink}`}>
                    {content.liveDetail.label} <span aria-hidden="true">↗</span>
                  </a>
                  <h3 className="mt-7 text-base font-semibold">Services and Integrations</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-[#C9C9C3]">
                    {content.services.map((service) => (
                      <li className="flex gap-3" key={service}><span aria-hidden="true" className="text-[#E6B8A2]">—</span>{service}</li>
                    ))}
                  </ul>
                </div>
                <div className="grid gap-5">
                  {content.details.map((item) => (
                    <CaseStudyFigure key={item.src} image={item} />
                  ))}
                </div>
              </div>
            </section>
          </div>
        </article>

        <div className="mx-auto max-w-5xl">
          <nav aria-label="Other case studies" className="border-t border-white/12 py-7 sm:py-9">
            <h2 className={eyebrow}>More selected work</h2>
            <ul className="mt-2 flex flex-wrap gap-x-7 gap-y-0.5">
              {otherStudies.map(({ project: other, href }) => (
                <li key={other.slug}>
                  <StudyLink source="related" href={href} className={textLink}>
                    {other.title} <span aria-hidden="true">→</span>
                  </StudyLink>
                </li>
              ))}
            </ul>
          </nav>

          <section aria-labelledby="case-contact" className="flex flex-col items-start gap-5 border-t border-[#E6B8A2]/25 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="case-contact" className="text-2xl font-semibold sm:text-3xl">
                {slug === "luxe-realty-photography" ? "Planning a redesign or migration?" : "What should your website do better?"}
              </h2>
              <p className="mt-2 text-base leading-7 text-[#C9C9C3]">
                {slug === "luxe-realty-photography"
                  ? "Choose Major Redesign / Migration and share your current site, where customers get stuck and what needs to carry over."
                  : "Tell me what you’re building and what it needs to accomplish."}
              </p>
            </div>
            <Link
              href="/#contact"
              className="interactive-button inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-[#E6B8A2] px-6 py-3 text-sm font-semibold text-[#0B0B0C] hover:bg-[#F1C8B8]"
            >
              Start a Project
            </Link>
          </section>
          <StudyReturn bottom className={textLink} />
        </div>
      </main>
      <Footer />
    </div>
  );
}

function CaseStudyFigure({
  image,
  primary = false,
}: {
  image: CaseStudyImage;
  primary?: boolean;
}) {
  return (
    <figure className={primary ? "" : "mx-auto w-full max-w-[22rem]"}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={primary ? "(min-width: 1280px) 1200px, (min-width: 640px) calc(100vw - 64px), calc(100vw - 40px)" : "(min-width: 420px) 352px, calc(100vw - 40px)"}
        loading={primary ? "eager" : "lazy"}
        fetchPriority={primary ? "high" : undefined}
        className="block h-auto w-full rounded-lg border border-white/15 bg-[#101011]"
      />
      <figcaption className="mt-3 text-sm leading-6 text-[#BDBDB7]">{image.caption}</figcaption>
    </figure>
  );
}
