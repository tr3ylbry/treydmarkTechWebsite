<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Treydmark Tech — repository guide

## Start here

This repository serves the Studio website and its Labs case studies, not client
source or the Marketplace application. Preserve the generated notice above.
Read the task, check the branch and local changes, and use an isolated checkout
when needed. Keep unrelated work and approved copy intact.

- Homepage and portfolio: `src/app/page.tsx`, `src/app/projects/page.tsx`,
  `src/lib/site-content.ts`. Individual project pages use `src/lib/case-studies.ts`.
  Shared components are in `src/components/site`; `@/*` maps to `src/*`.
- Labs: `src/app/labs` and `src/lib/labs.ts`. Keep the release switch and image
  allowlist intact. A Vercel preview intentionally hides Labs; test it locally.
- Inquiries: `src/components/site/ContactForm.tsx` and
  `src/app/api/inquiry/route.ts` use the handler in `src/lib/inquiry/handler.ts`.
  Read the [inquiry guide](docs/contact-hardening.md) before changing either mode.
- Measurement: browser consent in `src/lib/studio-browser.ts` and server-side
  reporting in `src/lib/inquiry/measurement.ts` are distinct from email delivery.
- Routing: inspect each route's metadata, canonical URL and `src/app/sitemap.ts`.
  Do not inherit a homepage canonical on other pages.

## Local verification

Use Node 24 and npm with the committed lockfile. Follow the [README](README.md#local-development)
for installation and startup. For local validation, select the relevant
[verification commands](README.md#verify-without-sending-an-inquiry) and
[browser checks](docs/browser-qa.md). Run from the repository root, one server
at a time. Keep private provider, analytics and deployment settings out of the
shell and local environment files; use only the specified fixture overrides.

- Static checks: `npm run lint`, `npx tsc --noEmit`, `npm run build`.
- Unit tests: `node --experimental-strip-types --test tests/unit/*.test.ts`.
- No `npm test` or `typecheck` script is defined. Inspect the selected Playwright
  config and its request handling before starting a browser suite.

## Safety boundaries

Preserve the inquiry origin and JSON contracts, draft retention on failure,
duplicate protection and consent boundaries. Rate limiting is process-local.
Use synthetic data and mocked delivery. Never put a private mailbox in a
public fallback. Service configuration, provider acceptance, inbox receipt
and analytics attribution require different evidence.

Portfolio embeds are separate sites. Parent-frame checks cannot certify them.
Do not use client data, invented metrics or unapproved assets. A Studio branch
push can create a Vercel preview. Confirm authorization for previews, merges,
production changes and live service checks separately.

## Visual and interaction QA

For frontend changes, follow [the browser QA guide](docs/browser-qa.md): inspect and reproduce, make a scoped change, interact in a browser, inspect matched captures, run relevant regressions, then review. Record unavailable checks; screenshots alone do not establish completion. Keep real inquiries, messages and production changes behind explicit approval.
