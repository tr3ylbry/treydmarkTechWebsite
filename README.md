# Treydmark Tech

Treydmark Tech is a Tucson web design and software studio operated by Treydmark LLC. This is the studio website. It helps a business owner compare services, see how a redesign changed a customer's path and start an inquiry.

[Studio](https://treydmarktech.com/) · [Client work](https://treydmarktech.com/projects) · [Independent projects](https://treydmarktech.com/labs)

## A useful path through the project

Start with the [Luxe Realty Photography case study](https://treydmarktech.com/projects/luxe-realty-photography). The design challenge was to help visitors in two markets find the right booking path. The case study belongs to this site. The client's application does not.

Then follow an inquiry from the [request boundary](src/app/api/inquiry/route.ts) to the [handler](src/lib/inquiry/handler.ts). An invalid request, a possible solicitation and an accepted inquiry are different outcomes. A provider accepting a message does not prove inbox delivery. Uncertain outcomes should not trigger an automatic duplicate.

Measurement is a separate decision. Compare [browser analytics](src/lib/analytics.ts), [inquiry measurement](src/lib/inquiry/measurement.ts) and the [boundary tests](tests/unit/measurement-boundaries.test.ts). The site should be useful to someone who declines analytics.

## Local development

This is a Next.js App Router project with React, TypeScript and Tailwind CSS. Use Node.js 24 and npm for the workflow below. Start from a clean checkout without service credentials or inherited production settings.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The homepage is [src/app/page.tsx](src/app/page.tsx). Cases use the project slug route; Labs has separate pages under [src/app/labs](src/app/labs). Labs routes return 404 by default. For a local review, start the server with `TREYDMARK_LABS_RELEASE=enabled npm run dev` instead. The [release guard](src/lib/labs.ts) keeps those pages off Vercel previews even with the flag set. See [.env.example](.env.example) for other configuration names. Never paste environment values into an issue or test fixture. Local browsing does not require sending a message.

## Verify without sending an inquiry

Stop the development server first. Run these focused checks in a clean checkout with real mail and analytics credentials unset:

```sh
npm run lint
npx tsc --noEmit
node --experimental-strip-types --test tests/unit/inquiry.test.ts
npx playwright install chromium firefox webkit
npx playwright test --config playwright.contact.config.ts --workers=2
npm run build
```

The [contact configuration](playwright.contact.config.ts) starts a local server on port 3106. Its projects cover Chromium, Firefox, WebKit and mobile emulation. See the [contact cases](tests/e2e/contact-hardening.spec.ts) for mocked outcomes. Browser emulation is not physical-device evidence.

The [inquiry controls](docs/contact-hardening.md) describe process-local limits, not a shared quota across servers. The [current classifier](src/lib/inquiry/solicitation.ts) also labels potential solicitations; the handler excludes flagged acceptances from the normal measurement callback. Consult the code and tests for this distinction.

## Scope

This is the studio site, not a reusable client template. Live provider checks and deployment require separate authorization. For a reproduction, use sample text, a local route and a viewport size. Do not include client inquiries, environment files or private traces. Brand marks, client imagery, documents and other assets are not offered as a reusable asset library.
