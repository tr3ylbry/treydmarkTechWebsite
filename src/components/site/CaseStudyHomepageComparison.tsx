import Image from "next/image";
import type { HomepageComparison } from "@/lib/case-studies";

export function CaseStudyHomepageComparison({
  comparison,
}: {
  comparison: HomepageComparison;
}) {
  return (
    <section aria-labelledby="homepage-comparison-title" className="border-t border-white/12 pt-6">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="homepage-comparison-title" className="text-xl font-semibold sm:text-2xl">
          Homepage before and after
        </h2>
        <p className="text-sm leading-6 text-[#BDBDB7]">Same page, matched viewport sizes</p>
      </div>
      <div className="grid gap-8 md:grid-cols-2 md:gap-5 lg:gap-6">
        <CaptureFigure label="Before" capture={comparison.before} />
        <CaptureFigure label="After" capture={comparison.after} />
      </div>
    </section>
  );
}

function CaptureFigure({
  label,
  capture,
}: {
  label: "Before" | "After";
  capture: HomepageComparison["before"];
}) {
  return (
    <figure aria-label={label + " homepage screenshot"} className="mx-auto w-full min-w-0 max-w-[390px] md:max-w-none">
      <p className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
        <span className="font-semibold text-[#E6B8A2]">{label}</span>
        <span className="text-[#BDBDB7]">{capture.platform}</span>
      </p>
      <picture className="block overflow-hidden rounded-lg border border-white/15 bg-[#101011]">
        <source
          media="(min-width: 768px)"
          srcSet={capture.desktop.src}
          width={capture.desktop.width}
          height={capture.desktop.height}
        />
        <Image
          src={capture.mobile.src}
          alt={capture.alt}
          width={capture.mobile.width}
          height={capture.mobile.height}
          unoptimized
          loading={label === "Before" ? "eager" : "lazy"}
          className="block h-auto w-full"
        />
      </picture>
      <figcaption className="mt-3 text-sm leading-6 text-[#BDBDB7]">
        <p>{capture.caption}</p>
        <a
          href={capture.desktop.src}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 font-medium text-[#E6B8A2] underline decoration-[#E6B8A2]/45 underline-offset-4 hover:decoration-current"
        >
          Open {label.toLowerCase()} desktop screenshot <span aria-hidden="true">&#8599;</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}
