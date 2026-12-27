import { studioEmail } from "@/lib/site-content";
import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";

const title = "Website Privacy Policy | Treydmark Tech";
const description = "How Treydmark LLC handles website visits and inquiries, how optional analytics works and how to change your privacy choices.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { title, description, url: "/privacy", type: "website", locale: "en_US", siteName: "Treydmark Tech" },
};

const topics = [
  ["visit", "Site visits"],
  ["inquiries", "Inquiries"],
  ["previews", "Portfolio previews"],
  ["sharing", "Information sharing"],
  ["analytics", "Analytics"],
  ["preferences", "Changing your choice"],
  ["retention", "Retention"],
  ["requests", "Privacy requests"],
];

export default function PrivacyPage() {
  return (
    <div id="top" className="min-h-[100svh] bg-background text-foreground">
      <Header />
      <main>
        <div className="relative isolate px-5 pb-10 pt-32 sm:px-8 sm:pb-14 sm:pt-36 lg:px-10">
          <div aria-hidden="true" className="site-grid absolute inset-0 -z-10 opacity-55" />
          <div className="mx-auto max-w-5xl">
            <p className="mb-4 text-sm font-medium text-[#E6B8A2]">Treydmark LLC</p>
            <h1 className="text-4xl font-semibold text-[#F5F5F2] sm:text-5xl lg:text-6xl">Website Privacy Policy</h1>
          </div>
        </div>
        <div className="mx-auto grid max-w-5xl gap-9 border-t border-white/10 px-5 py-10 sm:px-8 lg:grid-cols-[14rem_1fr] lg:gap-16 lg:px-0 lg:py-14">
          <nav aria-label="On this page" className="self-start lg:sticky lg:top-28">
            <p className="mb-3 font-semibold text-[#F5F5F2]">On this page</p>
            <ul className="flex flex-wrap gap-x-5 text-sm text-[#C9C9C3] lg:block">
              {topics.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="inline-block py-2 underline decoration-white/30 underline-offset-4 hover:text-[#E6B8A2]">{label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <article className="min-w-0 space-y-10 leading-7 text-[#C9C9C3] [overflow-wrap:anywhere] [&_a]:text-[#E6B8A2] [&_a]:underline [&_a]:underline-offset-4 [&_strong]:text-[#F5F5F2]">
            <div className="space-y-5">
              <p>Treydmark LLC operates Treydmark Tech. This policy covers the main website at <Link href="/">www.treydmarktech.com</Link> and inquiries you send us through it.</p>
              <p className="border-l-2 border-[#E6B8A2] pl-5 text-lg font-medium text-[#F5F5F2]">You can browse our work, read the pricing guide and send an inquiry without agreeing to Google Analytics.</p>
            </div>
            <section id="visit" className="scroll-mt-28 space-y-4">
              <h2 className="text-2xl font-semibold leading-tight text-[#F5F5F2]">When you visit the site</h2>
              <p>Your browser sends information such as your IP address, the page you request, the time of the request and your browser type. We and our hosting provider, Vercel, use this information to deliver the site, diagnose errors and protect against abuse.</p>
            </section>
            <section id="inquiries" className="scroll-mt-28 space-y-4">
              <h2 className="text-2xl font-semibold leading-tight text-[#F5F5F2]">When you contact us</h2>
              <p>We use the details you provide to understand your project, respond to you and prepare a proposal if appropriate. These details may include your name, email, phone number, business, website, service interests, budget, timeline and message.</p>
              <p>We check submissions for missing information, spam and automated activity. We may flag a message for review. Our email delivery provider, Resend, and our email service process your message so we can receive and answer it. Please leave passwords, payment details and sensitive records out of the form.</p>
            </section>
            <section id="previews" className="scroll-mt-28 space-y-4">
              <h2 className="text-2xl font-semibold leading-tight text-[#F5F5F2]">Portfolio previews and other websites</h2>
              <p>Portfolio cards show screenshots hosted on this site. Choosing Explore Live Preview loads a separate website inside ours. Your browser then connects to that site, shares your IP address and browser information, and may receive cookies. Declining our analytics does not control those connections.</p>
              <p>Other websites, including client sites, have their own privacy practices. Separately hosted demonstrations may also handle data differently. Our Google Analytics setup does not measure activity inside those previews, on client websites or in Treydmark Labs.</p>
            </section>
            <section id="sharing" className="scroll-mt-28 space-y-4">
              <h2 className="text-2xl font-semibold leading-tight text-[#F5F5F2]">Who else may receive information</h2>
              <p>We use service providers to host and secure our site, handle communications and, if you agree, measure website use. Providers may process information outside your country. We may also share information when required by law or when necessary to protect our rights or prevent abuse.</p>
            </section>
            <section id="analytics" className="scroll-mt-28 space-y-4">
              <h2 className="text-2xl font-semibold leading-tight text-[#F5F5F2]">Analytics and your choices</h2>
              <p>If you select <strong>Allow analytics</strong>, we use Google Analytics on selected marketing pages to see how people find us, which projects they explore and whether they take steps toward contacting us. Google processes browser and session identifiers, general device and location information, referring sites, pages viewed and clicks on pricing and contact links.</p>
              <p>When possible, we connect a visit to an inquiry that our email provider accepted for sending and our spam checks did not flag. We use the choice in effect when you submit. We do not send your form answers to Google Analytics. We have turned off granular location and device collection and advertising personalization in this Analytics property.</p>
              <p>Read <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from partner sites</a> or learn about <a href="https://tools.google.com/dlpage/gaoptout">Google&apos;s Analytics opt-out tool</a>.</p>
            </section>
            <section id="preferences" className="scroll-mt-28 space-y-4">
              <h2 className="text-2xl font-semibold leading-tight text-[#F5F5F2]">How to change your mind</h2>
              <p>Choose <strong>Decline</strong> to skip analytics. If you make a choice, we store it locally in that browser. To change it, use <strong>Change preference</strong> below the footer on a marketing page. Withdrawal stops future measurement in that browser but does not erase earlier reports or reverse an inquiry already submitted.</p>
              <p>We skip our analytics when your browser signals Global Privacy Control. Your choice is browser-specific. Clearing site data can remove it, and you may need to choose again on another browser or device.</p>
            </section>
            <section id="retention" className="scroll-mt-28 space-y-4">
              <h2 className="text-2xl font-semibold leading-tight text-[#F5F5F2]">How long information stays</h2>
              <p><strong>Analytics records.</strong> We set Google Analytics to retain user and event data covered by its retention controls for two months. New activity does not reset the user retention period. Standard aggregated reports can remain available longer.</p>
              <p><strong>Browser storage.</strong> Google’s first-party analytics cookies distinguish browsers and maintain sessions. Their default expiration is two years and may refresh on later visits. Browser limits or clearing cookies may shorten that time. Your saved preference is separate and can remain until you change it or clear site data.</p>
              <p><strong>Inquiries and logs.</strong> We keep correspondence as needed to respond, follow up and maintain project or legal records. We use operational logs for troubleshooting and security. Retention depends on those needs, provider settings and applicable recordkeeping obligations.</p>
            </section>
            <section id="requests" className="scroll-mt-28 space-y-4">
              <h2 className="text-2xl font-semibold leading-tight text-[#F5F5F2]">Questions and privacy requests</h2>
              <p>Contact Treydmark LLC at <a href={`mailto:${studioEmail}`}>{studioEmail}</a> or use our <Link href="/#contact">contact form</Link>. Depending on where you live, you may have rights to access, correct, delete or obtain a copy of your information, or object to certain uses. We may need to verify your identity. Please describe your request without sending sensitive documents.</p>
            </section>
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
}
