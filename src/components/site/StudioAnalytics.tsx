"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { measurePage, preferenceValue, saveChoice, stopMeasurement } from "@/lib/studio-browser";
import { studioOrigin } from "@/lib/analytics";

function subscribe(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener("pageshow", change);
  window.addEventListener("studio-choice", change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener("pageshow", change);
    window.removeEventListener("studio-choice", change);
  };
}

export function StudioAnalytics({ paths, fixture }: { paths: string[]; fixture: boolean }) {
  const path = usePathname();
  const [editing, setEditing] = useState(false);
  const [dock, setDock] = useState(false);
  const prompt = useRef<HTMLElement>(null);
  const details = useRef<HTMLDialogElement>(null);
  const manage = useRef<HTMLButtonElement>(null);
  const decline = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const choice = useSyncExternalStore(subscribe, preferenceValue, () => "loading" as const);
  const allowed = choice !== "loading" && choice !== "blocked" && paths.includes(path) &&
    (fixture ? location.hostname === "localhost" : location.origin === studioOrigin);

  useEffect(() => {
    if (choice === "loading") return;
    if (!allowed || choice !== "yes") return stopMeasurement(choice !== "yes");
    return measurePage(path, fixture);
  }, [allowed, choice, fixture, path]);

  const showPrompt = allowed && (editing || choice === "unset");
  useEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    (showPrompt ? decline : manage).current?.focus();
  }, [showPrompt]);

  // Leave the prompt in normal flow until both hero actions clear it.
  useEffect(() => {
    const bar = prompt.current;
    if (!showPrompt || !bar) return;
    const actions = document.querySelector('main a[href="#work"], [aria-labelledby="case-study-title"] > div:first-child > a, main [data-service-actions]');
    const contact = document.getElementById("contact");
    function update() {
      const edge = innerHeight - bar!.offsetHeight - 16;
      const box = contact?.getBoundingClientRect();
      setDock(edge > 320 && (!actions || actions.getBoundingClientRect().bottom <= edge) &&
        (!box || box.top >= innerHeight || box.bottom <= 0));
    }
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    if (actions) observer.observe(actions);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [showPrompt, path]);

  function choose(value: "yes" | "no") {
    restoreFocus.current = !!document.activeElement?.matches(":focus-visible");
    saveChoice(value);
    setEditing(false);
  }

  if (!allowed) return null;
  if (!showPrompt) {
    return (
      <div className="bg-[#080809] px-5 pb-5 text-center text-sm text-zinc-300">
        {choice === "unsaved" && <p role="alert">Analytics is off here. We couldn’t save your choice. Clear this site’s data before returning.</p>}
        <button ref={manage} type="button" className="min-h-11 underline underline-offset-4" onClick={() => {
          restoreFocus.current = true;
          setEditing(true);
        }}>
          Analytics cookies: {choice === "yes" ? "on" : "off"}. Change preference
        </button>
      </div>
    );
  }

  return (
    <aside ref={prompt} aria-label="Analytics cookies"
      onFocus={event => {
        const target = event.target;
        if (target.closest("dialog") || !target.matches(":focus-visible")) return;
        // WebKit can retain the previous scroll destination as the notice undocks.
        requestAnimationFrame(() => {
          if (target !== document.activeElement) return;
          const bounds = target.getBoundingClientRect();
          if (bounds.top < 85 || bounds.bottom > innerHeight - 4) {
            target.scrollIntoView({ behavior: "instant", block: "center" });
          }
        });
      }}
      className={`studio-notice ${dock ? "sticky bottom-0" : "static"} z-40 border-t border-white/15 bg-[#101011] px-5 py-3 text-sm text-zinc-200`}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
        <p className="min-w-0 flex-[1_1_30rem]">
          May we use Google Analytics cookies to see which pages lead to inquiries?
          {" "}<button type="button" onClick={() => details.current?.showModal()} className="text-[#E6B8A2] underline underline-offset-4">Privacy details</button>
        </p>
        <div className="grid w-full grid-cols-2 gap-3 sm:w-auto">
          <button ref={decline} type="button" className="min-h-11 rounded-full border border-white/40 px-3 hover:border-[#E6B8A2]" onClick={() => choose("no")}>Decline</button>
          <button type="button" className="min-h-11 rounded-full border border-white/40 px-3 hover:border-[#E6B8A2]" onClick={() => choose("yes")}>Allow analytics</button>
        </div>
      </div>
      <dialog ref={details} aria-labelledby="analytics-info" className="m-auto w-[92%] max-w-lg space-y-4 rounded-lg border border-white/20 bg-[#101011] p-6 leading-6 text-zinc-200 backdrop:bg-black/75">
        <h2 id="analytics-info" className="text-xl font-semibold">Analytics privacy</h2>
        <p>Treydmark Tech, operated by Treydmark LLC, saves your choice in this browser. You can use the site and send an inquiry either way.</p>
        <p>If you allow analytics, Google receives browser and session identifiers, device information, referring site, pages viewed and clicks on pricing and contact links. We also report when an unflagged inquiry is accepted for sending, not your form answers.</p>
        <p>Change your choice below the footer to stop future measurement on this browser. Inquiries use your choice when you submit. Changing it won’t erase earlier reports. We respect Global Privacy Control.</p>
        <a className="block text-[#E6B8A2] underline" href="/privacy" target="_blank" rel="noopener noreferrer">
          Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a className="block text-[#E6B8A2] underline" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">How Google uses data</a>
        <button type="button" className="min-h-11 rounded-full border border-white/40 px-5" onClick={() => details.current?.close()}>Close</button>
      </dialog>
    </aside>
  );
}
