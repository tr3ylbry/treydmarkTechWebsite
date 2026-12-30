# Treydmark Tech

Treydmark Tech is a Tucson web design and software studio operated by Treydmark LLC. This repository powers the studio website: service pages, client case studies, Treydmark Labs and two ways to start an inquiry.

[Studio](https://www.treydmarktech.com/) · [Client work](https://www.treydmarktech.com/projects) · [Treydmark Labs](https://www.treydmarktech.com/labs)

## Where to start

- **Client work.** The [Luxe Realty Photography redesign](https://www.treydmarktech.com/projects/luxe-realty-photography) shows how visitors in two markets find the right booking path. This repository contains the study, not the client's website.
- **Independent work.** The [Listing Studio case study](https://www.treydmarktech.com/labs/marketplace-posting-assistant) follows a listing from phone photos to a sale. Labs serves the story, screenshots, self-contained demo and slides. The [full-stack application](https://github.com/tr3ylbry/MarketplacePostingApp) runs locally in its own repository.
- **Inquiry handling.** Follow a [project brief or introduction request](src/components/site/ContactForm.tsx) through the [route](src/app/api/inquiry/route.ts) and [handler](src/lib/inquiry/handler.ts). The [inquiry guide](docs/contact-hardening.md) explains why a flagged pitch can still be delivered and why an ambiguous result is not retried automatically.
- **Measurement.** [Browser consent](src/lib/studio-browser.ts) and [server-side lead reporting](src/lib/inquiry/measurement.ts) are separate from sending an inquiry. See the [boundary tests](tests/unit/measurement-boundaries.test.ts) and [privacy policy](https://www.treydmarktech.com/privacy).

## Local development

The site uses Next.js App Router, React, TypeScript and Tailwind CSS. Use Node.js 24 and npm in a clean checkout. Leave mail, analytics, Labs and Vercel settings unset in the shell and any local environment files unless a check below explicitly enables a local feature. You do not need production credentials. Installation, browser downloads and Google Fonts may require network access.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The [homepage](src/app/page.tsx) works without Labs. By default, `/labs` and its studies return 404. To review them, stop the server and run `TREYDMARK_LABS_RELEASE=enabled npm run dev` instead (POSIX shell). Open `/labs` and follow the Marketplace case study on current `main`. The [release guard](src/lib/labs.ts) excludes Labs from Vercel previews even with the flag enabled.

## Verify without sending an inquiry

Stop the development server first. Run these checks from the repository root, one command at a time. Install the Playwright browsers once per required browser version.

```sh
npm run lint
npx tsc --noEmit
node --experimental-strip-types --test tests/unit/*.test.ts
npx playwright install chromium firefox webkit
npx playwright test --config playwright.contact.config.ts --workers=2
CI=1 npx playwright test tests/e2e/introduction.spec.ts --workers=2 --reporter=list
npm run build
npx playwright test --config playwright.canonical.config.ts
```

The [contact suite](playwright.contact.config.ts) runs on port 3106 with mocked delivery. The [introduction suite](tests/e2e/introduction.spec.ts) uses port 3000; `CI=1` prevents reusing an unrelated server. The [canonical checks](playwright.canonical.config.ts) start the local production build on port 3107. For the separate consent fixture, see [local inquiry checks](docs/contact-hardening.md#local-checks-without-live-delivery).

For Labs changes, run the [Labs tests](tests/e2e/labs.spec.ts) on port 3000 with the feature off and then on. The first run skips interactions with the hidden study; the second checks its links, images and keyboard navigation.

```sh
CI=1 npx playwright test tests/e2e/labs.spec.ts --workers=2 --reporter=list
CI=1 TREYDMARK_LABS_RELEASE=enabled npx playwright test tests/e2e/labs.spec.ts --workers=2 --reporter=list
```

## Scope

This is the studio site, not a reusable client template. Live provider checks and deployment require separate authorization. For a reproduction, use sample text, a local route and a viewport size. Do not include client inquiries, environment files or private traces. Brand marks, client imagery, documents and other assets are not offered as a reusable asset library.
