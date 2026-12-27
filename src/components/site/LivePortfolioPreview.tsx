"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const messages = {
  paused: "Website screenshot",
  loading: "Loading live preview…",
  open: "Exit preview to resume page scrolling.",
  timeout: "Preview took too long. Try again or use View Live Site.",
};

export function LivePortfolioPreview({ src, title, children }: { src: string; title: string; children: ReactNode }) {
  const [phase, setPhase] = useState<keyof typeof messages>("paused");
  const active = phase === "loading" || phase === "open";
  const interactive = phase === "open";
  const id = useId();
  const shell = useRef<HTMLDivElement>(null);
  const activate = useRef<HTMLButtonElement>(null);
  const exit = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  function deactivate() {
    restoreFocus.current = true;
    setPhase("paused");
  }

  useEffect(() => {
    if (phase !== "loading") return;
    const timer = window.setTimeout(() => {
      restoreFocus.current = true;
      setPhase(current => current === "loading" ? "timeout" : current);
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (!active) {
      if (restoreFocus.current) {
        activate.current?.focus({ preventScroll: true });
        restoreFocus.current = false;
      }
      return;
    }
    exit.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        restoreFocus.current = true;
        setPhase("paused");
      }
    };
    const onOutside = (event: Event) => {
      // Safari briefly focuses the body when leaving a cross-origin frame.
      // Keep the exit control mounted until focus reaches a real destination.
      if (event.type === "focusin" && event.target === document.body) return;
      if (event.target instanceof Node && !shell.current?.contains(event.target)) {
        setPhase("paused");
      }
    };
    const mobile = window.matchMedia("(max-width: 639px)");
    const onMobile = () => {
      if (mobile.matches) setPhase("paused");
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    mobile.addEventListener("change", onMobile);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
      mobile.removeEventListener("change", onMobile);
    };
  }, [active]);

  const buttonStyle = "rounded-full bg-[#E6B8A2] px-5 py-3 text-sm font-semibold text-[#0B0B0C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6B8A2]";

  return (
    <div ref={shell} className="hidden sm:block" data-live-preview data-active={active}>
      <div className="flex min-h-20 items-center justify-between gap-3 border-t border-white/10 bg-[#0F0F10] px-4 py-3">
        <p id={`${id}-help`} className="text-xs leading-5 text-[#C9C9C3]" aria-live="polite">
          {messages[phase]}
        </p>
        {active ? (
          <button
            ref={exit}
            type="button"
            onClick={deactivate}
            className={buttonStyle}
            aria-label={`Exit preview: ${title}`}
            aria-controls={id}
          >
            Exit Preview
          </button>
        ) : (
          <button
            ref={activate}
            type="button"
            onClick={() => setPhase("loading")}
            className={buttonStyle}
            aria-label={`Explore Live Preview: ${title}`}
            aria-controls={id}
            aria-expanded={active}
          >
            Explore Live Preview
          </button>
        )}
      </div>
      <div className="browser-stage relative aspect-[9/5] overflow-hidden border-t border-white/[0.03]" aria-busy={phase === "loading"}>
        <div hidden={interactive}>{children}</div>
        {/* Cross-origin load events cannot prove success. Keep the direct link
            and parent-side exit available even for browser-blocked frames. */}
        <iframe
          key={active ? "live" : "paused"}
          id={id}
          src={active ? src : undefined}
          title={`${title} website preview`}
          onLoad={active ? () => setPhase(current => current === "loading" ? "open" : current) : undefined}
          sandbox="allow-scripts allow-forms allow-same-origin"
          inert={!interactive}
          tabIndex={interactive ? 0 : -1}
          aria-describedby={`${id}-help`}
          className={`absolute inset-0 h-full w-full border-0 bg-white ${interactive ? "" : "invisible pointer-events-none"}`}
        />
      </div>
    </div>
  );
}
