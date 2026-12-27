import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { modernizationServices } from "@/lib/site-content";

const services = [
  {
    slug: "website-redesign",
    title: "Website Redesign & Migration in Tucson",
    description: "Compare a targeted refresh with a full rebuild. See how Treydmark Tech plans content, redirects and inquiry paths for a small-business website migration.",
    heading: "Does your website need a refresh or a rebuild?",
    lead: "If your services still make sense but the site feels dated, a few targeted changes may be enough. When the platform itself gets in the way of bookings or updates, it’s worth looking at a move.",
    steps: [
      ["Keep the Parts That Work", "Start with the pages customers already find, the questions they ask and the tools your team relies on. Identify what to keep, what to rewrite and which links need a redirect."],
      ["Compare Two Scopes", modernizationServices.map(item => item.name + " · " + item.startingAt + ". " + item.positioning).join(" ") + " Content volume and integrations affect the quote."],
      ["Plan the Changeover", "Before switching, review the proposed pages privately, check key links and forms on mobile and agree on a way back. Keep the old platform available until the replacement is confirmed."],
    ],
    proof: "Luxe Realty Photography",
    detail: "Compare the original homepage with the redesign and follow the path from market selection to booking.",
    study: "/projects/luxe-realty-photography",
    question: "Can I leave Squarespace and keep my domain?",
    answer: "Usually, yes. First check who controls the domain and email, what can be exported and which features need replacing. Moving the website doesn’t have to mean moving your email. No migration can guarantee unchanged rankings.",
    action: "Tell Me What You’d Keep and What You’d Change",
  },
  {
    slug: "inquiry-and-booking",
    title: "Inquiry Forms & Online Booking Integration",
    description: "Choose between a quote request, a program inquiry and online scheduling. Explore a Tucson tennis academy example and plan the path from first question to follow-up.",
    heading: "Should customers book now or ask first?",
    lead: "A lesson with a fixed time and price can go straight to scheduling. An estimate or a placement question needs a person. Give each visitor the right next step.",
    steps: [
      ["Start with the Reply", "Who receives the request, and what do they need to respond? For a quote, that might be a service and a location. For a lesson, it could be the program and experience level."],
      ["Choose the Handoff", "A short form can route context to your team. A direct booking link can open your existing calendar. Where an embedded scheduler makes sense, plan an accessible way out and a fallback link."],
      ["Check the Whole Path", "Agree on confirmation wording, who handles exceptions and what happens when a tool is unavailable. Review mobile use, keyboard access and delivery with approved test details before launch."],
    ],
    proof: "Jorge Pensky Tennis Academy",
    detail: "See how the academy presents programs and helps visitors ask about the right one.",
    study: "/projects/jorge-pensky-tennis-academy",
    question: "Do I need to buy new scheduling software?",
    answer: "Not necessarily. Bring the tool you use today and an example of a typical request. We’ll check what it supports before scoping a custom connection. Any provider charges or additional development need a separate discussion.",
    action: "Talk Through Your Inquiry Process",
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
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: "Treydmark Tech" } };
}

export default async function Service({ params }: Props) {
  const service = serviceFor((await params).slug);
  return (
    <div id="top" className="bg-[#0B0B0C] text-[#F5F5F2]">
      <Header />
      <main className="mx-auto max-w-6xl px-5 pt-32 pb-24 sm:px-10 sm:pt-44">
        <Link href="/#services" className="text-sm text-[#E6B8A2] hover:underline">← All Services</Link>
        <h1 className="mt-8 max-w-4xl text-4xl leading-[1.08] font-semibold sm:text-6xl">{service.heading}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[#C9C9C3]">{service.lead}</p>
        <div className="my-16 grid gap-8 border-y border-white/15 py-10 md:grid-cols-3">
          {service.steps.map(([title, detail], index) => (
            <section key={title}>
              <span className="font-mono text-[#E6B8A2]">0{index + 1}</span>
              <h2 className="mt-4 text-xl font-medium">{title}</h2>
              <p className="mt-3 leading-7 text-[#C9C9C3]">{detail}</p>
            </section>
          ))}
        </div>
        <div className="grid items-start gap-10 md:grid-cols-2">
          <Link href={service.study} className="rounded-xl border border-white/15 bg-white/5 p-6 hover:border-[#E6B8A2]">
            <span className="text-sm text-[#E6B8A2]">Case Study →</span>
            <h2 className="mt-3 text-2xl font-medium">{service.proof}</h2>
            <p className="mt-3 leading-7 text-[#C9C9C3]">{service.detail}</p>
          </Link>
          <section>
            <h2 className="text-2xl font-medium">{service.question}</h2>
            <p className="mt-3 leading-7 text-[#C9C9C3]">{service.answer}</p>
            <Link href="/#pricing" className="mt-4 inline-block text-[#E6B8A2] underline">Compare Pricing and Care Plans</Link>
          </section>
        </div>
        <Link href="/#contact" className="mt-12 inline-block rounded-full bg-[#E6B8A2] px-6 py-4 text-center font-semibold text-[#0B0B0C]">{service.action}</Link>
      </main>
      <Footer />
    </div>
  );
}
