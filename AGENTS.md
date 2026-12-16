<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Treydmark Tech — repository guide

## Purpose and entry points
Next.js App Router studio site. Homepage: src/app/page.tsx; portfolio:
src/app/projects/page.tsx. Shared site components live under src/components/site.
The @/* alias resolves to src/* (tsconfig.json).
Homepage and projects consume src/lib/site-content; projects also consumes
src/lib/case-studies. Inspect those sources before editing portfolio/pricing copy.
The inquiry endpoint is src/app/api/inquiry/route.ts, which wires the handler
under src/lib/inquiry and the Resend adapter.

## Commands
Use npm and package-lock.json. For an isolated inspection install:
npm ci --ignore-scripts
Development: npm run dev (default port 3000).
App checks: npm run lint; npx tsc --noEmit; npm run build.
Production-build local server: npm run start -- --hostname 127.0.0.1 --port PORT
Offline inquiry tests (Node 24):
node --experimental-strip-types --test tests/unit/inquiry.test.ts
Contact browser suite:
npx playwright test --config playwright.contact.config.ts
Navigation browser suite:
npx playwright test --config playwright.navigation.config.ts
These are selectable commands, not an instruction to run every suite.
No npm test or typecheck script is defined; do not invent one.

## Read before changing
Forms: read docs/contact-hardening.md, the route and affected handler/UI.
Frontend: inspect the affected site components and selected Playwright config.
Contact config uses localhost:3106 and Chromium/Firefox/WebKit/iPhone emulation.
Navigation config uses 127.0.0.1:3150 unless NAVIGATION_BASE_URL overrides it;
an override skips the local server. Inspect the target before any run.
Default playwright.config.ts selects tests/e2e and can reuse a port-3000 server
outside CI. Identify the server and inspect selected tests before using it.
Routing/SEO: read each affected route's metadata and trace configuration;
the homepage canonical is intentionally page-scoped.
Launch: no repo-specific production-audit command was established in this audit;
inspect the actual configuration and task before proposing deployment checks.

## Project-specific constraints
Preserve the generated Next.js instruction block above.
Read the bundled Next.js guides it identifies before application changes.
Keep approved content in the existing data sources; no fabricated proof/metrics.
Portfolio pages embed other sites; parent-frame checks do not certify those sites.
Keep the contact JSON/origin contract and failure-value retention intact.
The contact limiter is process-local, not distributed or per-user enforcement.
Accepted/error browser deliveries are intercepted; only invalid/foreign-origin
requests should reach the local route. Remove provider/address values from
isolated fixtures; do not rely on an inherited shell or local env file being safe.

## External services and deeper guidance
Resend configuration and origin/fallback behavior: docs/contact-hardening.md.
Variable names: RESEND_API_KEY, CONTACT_EMAIL_TO, RESEND_FROM_EMAIL,
CONTACT_FORM_ALLOWED_ORIGINS, NEXT_PUBLIC_CONTACT_FALLBACK_EMAIL.
The NEXT_PUBLIC value is public; never populate it from a private mailbox.
Service configuration, provider acceptance and inbox receipt are distinct evidence.
Browser and screenshot procedure: [browser QA guide](docs/browser-qa.md).
Review instructions:
https://app.notion.com/p/3e179c71a87e8123bf41d77fdbe05d92
Task scope and client decisions:
https://app.notion.com/p/3ca79c71a87e8163a064c744a0b39036
Core paths, commands and safety notes above remain usable without Notion.

## Visual and interaction QA

For frontend changes, follow [the browser QA guide](docs/browser-qa.md): inspect and reproduce, make a scoped change, interact in a browser, inspect matched captures, run relevant regressions, then review. Record unavailable checks; screenshots alone do not establish completion. Keep real inquiries, messages and production changes behind explicit approval.
