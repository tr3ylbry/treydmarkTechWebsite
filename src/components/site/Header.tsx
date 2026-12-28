"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { navItems } from "@/lib/site-content";
import { NavigationLink } from "./NavigationLink";

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    // Pointer/touch opening in WebKit can leave focus outside the disclosure.
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setIsMobileMenuOpen(false);
      // WebKit may otherwise suppress the ring when focus was on BODY.
      const focusOptions = { preventScroll: true, focusVisible: true };
      mobileMenuToggle.current?.focus(focusOptions);
    };

    // Let React and document-level overlays consume Escape before navigation.
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isMobileMenuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0B0B0C]/88 shadow-[0_1px_0_rgba(255,255,255,0.025),0_14px_42px_rgba(0,0,0,0.24)] backdrop-blur-xl">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10"
      >
        <Link href="/" className="group flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg border border-[#E6B8A2]/35 bg-[#E6B8A2]/10 text-sm font-semibold text-[#F5F5F2] shadow-[0_0_32px_rgba(230,184,162,0.14)]">
            TT
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-semibold text-[#F5F5F2]">
              Treydmark Tech
            </span>
            <span className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]">
              DESIGN • DEVELOPMENT • STRATEGY
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <NavigationLink
              key={item.href}
              href={item.href}
              className="text-sm text-[#A1A1AA] transition hover:text-[#F5F5F2]"
            >
              {item.label}
            </NavigationLink>
          ))}
        </div>

        <NavigationLink
          href="/#contact"
          className="interactive-button hidden rounded-full bg-[#E6B8A2] px-5 py-3 text-sm font-semibold text-[#0B0B0C] shadow-[0_0_28px_rgba(230,184,162,0.16)] hover:bg-[#F1C8B8] lg:inline-flex"
        >
          Start a Project
        </NavigationLink>

        <div className="relative lg:hidden">
          <button
            ref={mobileMenuToggle}
            type="button"
            aria-controls="mobile-navigation-menu"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
            className="interactive-button flex size-11 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#F5F5F2]"
          >
            <span className="sr-only">
              {isMobileMenuOpen ? "Close" : "Open"} navigation menu
            </span>
            <span className="relative h-3.5 w-5">
              <span
                className={`absolute left-0 h-px w-5 bg-current transition ${
                  isMobileMenuOpen ? "top-1.5 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 h-px w-5 bg-current transition ${
                  isMobileMenuOpen ? "bottom-2 -rotate-45" : "bottom-0"
                }`}
              />
            </span>
          </button>
          {isMobileMenuOpen ? (
            <div
              id="mobile-navigation-menu"
              onFocus={(event) => {
                if (event.target instanceof HTMLAnchorElement) {
                  event.target.scrollIntoView({ block: "nearest" });
                }
              }}
              className="absolute right-0 mt-4 max-h-[calc(100dvh-6rem)] w-64 scroll-py-3 overflow-y-auto overscroll-contain rounded-lg border border-white/10 bg-[#111113] p-3 shadow-[0_18px_50px_rgba(0,0,0,0.42),0_0_24px_rgba(230,184,162,0.055)]"
            >
              {navItems.map((item) => (
                <NavigationLink
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block rounded-md px-3 py-3 text-sm text-[#D9D9D6] transition hover:bg-white/[0.04] hover:text-[#F5F5F2]"
                >
                  {item.label}
                </NavigationLink>
              ))}
              <NavigationLink
                href="/#contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="interactive-button mt-2 flex items-center justify-center rounded-md bg-[#E6B8A2] px-4 py-3 text-sm font-semibold text-[#0B0B0C] hover:bg-[#F1C8B8]"
              >
                Start a Project
              </NavigationLink>
            </div>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
