"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useSyncExternalStore, type ComponentProps } from "react";

const sources = {
  home: { href: "/", label: "Back to Home" },
  selected: { href: "/#work", label: "Back to Selected Work" },
  pricing: { href: "/#pricing", label: "Back to Pricing" },
  projects: { href: "/projects", label: "All Projects" },
  "website-redesign": { href: "/services/website-redesign", label: "Back to Website Redesign" },
  "inquiry-and-booking": { href: "/services/inquiry-and-booking", label: "Back to Inquiry & Booking" },
  faq: { href: "/faq#existing-website", label: "Back to FAQ" },
};

type Source = keyof typeof sources;
type Visit = { source: Source; study: string; scrollY: number; width: number };

// Only bridge a same-tab Next navigation. The destination history entry owns
// the visit after that, so opening a copied URL doesn't reuse a previous visit.
let arriving: { path: string; visit: Visit | null } | undefined;
let returning: Visit | undefined;

function currentVisit(): Visit | null {
  const visit = window.history.state?.treydmarkStudy;
  return visit && Object.hasOwn(sources, visit.source) && Number.isFinite(visit.scrollY)
    && Number.isFinite(visit.width) && typeof visit.study === "string" ? visit : null;
}

function subscribe(change: () => void) {
  window.addEventListener("popstate", change);
  return () => window.removeEventListener("popstate", change);
}

type StudyLinkProps = Pick<ComponentProps<typeof Link>, "children" | "className" | "aria-label"> & {
  href: string;
  source: Source | "related";
};

export function StudyLink({ href, source, ...props }: StudyLinkProps) {
  const link = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const visit = returning;
    const anchor = link.current;
    if (!anchor || visit?.source !== source || visit.study !== href) return;
    returning = undefined;
    const details = anchor.closest("details");
    if (details) details.open = true;
    // Let the router finish its own focus and layout work before restoring.
    const frame = requestAnimationFrame(() => {
      anchor.focus({ preventScroll: true });
      window.scrollTo({ top: visit.scrollY, behavior: "instant" });
      const rect = anchor.getBoundingClientRect();
      if (visit.width !== window.innerWidth || rect.bottom <= 80 || rect.top >= window.innerHeight) {
        anchor.scrollIntoView({ block: "center", behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [source, href]);

  return (
    <Link {...props} ref={link} href={href} onNavigate={() => {
      arriving = {
        path: href,
        visit: source === "related" ? currentVisit() : {
          source, study: href, scrollY: window.scrollY, width: window.innerWidth,
        },
      };
    }} />
  );
}

export function StudyReturn({ bottom = false, className }: { bottom?: boolean; className: string }) {
  const source = useSyncExternalStore(subscribe, () => currentVisit()?.source, () => undefined);

  useLayoutEffect(() => {
    if (arriving?.path === window.location.pathname) {
      window.history.replaceState({ ...window.history.state, treydmarkStudy: arriving.visit }, "");
      arriving = undefined;
    }
  }, []);

  const destination = sources[source ?? "projects"];
  return (
    <nav aria-label={bottom ? "Continue browsing" : "Breadcrumb"}
      className={bottom ? "mt-6 flex flex-wrap items-center justify-between gap-x-6 border-t border-white/12 pt-4" : undefined}>
      <Link href={destination.href} className={className} scroll={!source}
        onNavigate={() => { returning = currentVisit() ?? undefined; }}>
        <span aria-hidden="true">←</span> {destination.label}
      </Link>
      {bottom && destination !== sources.projects && (
        <Link href="/projects" className={className}>
          View All Projects <span aria-hidden="true">→</span>
        </Link>
      )}
    </nav>
  );
}
