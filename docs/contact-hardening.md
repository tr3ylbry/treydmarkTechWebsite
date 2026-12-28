# Contact inquiry controls

The [contact form](../src/components/site/ContactForm.tsx) posts JSON to [`/api/inquiry`](../src/app/api/inquiry/route.ts). Project inquiries and 15-minute introduction requests share the form. An introduction requests a follow-up, not a calendar booking.

Text fields validate on blur and again as touched fields change. Submitting checks the active form and focuses the first invalid control. While a request is pending, repeat submissions are blocked.

- **Failure or uncertainty:** the draft stays in place. There is no automatic retry.
- **Acceptance:** the provider must return a nonblank string ID and no error. The form requires a successful response with `success: true` and `code: "accepted"` before clearing submitted fields and focusing the status. An accepted introduction preserves hidden project details. Acceptance does not establish inbox delivery.

## Configuration

Server-only settings are listed in [the example environment file](../.env.example): `RESEND_API_KEY`, `CONTACT_EMAIL_TO` (one mailbox), `RESEND_FROM_EMAIL` (one mailbox or display-name mailbox). The route falls back to an onboarding sender if the sender is unset. This code default is not evidence of the deployed identity. Verify the domain, sender and intended recipient separately before live delivery. No credentials or provider error details are returned to clients.

`CONTACT_FORM_ALLOWED_ORIGINS` optionally overrides the explicit comma-separated origin list. Default origins are `https://treydmarktech.com`, `https://www.treydmarktech.com` and the existing preview `https://treydmark-tech-website.vercel.app`. Development additionally allows `http://localhost:3000` and `http://127.0.0.1:3000`. An override must include every desired origin; use exact origins without paths/trailing slash/wildcards. Unique deployment previews and alternate dev ports need explicit entries. Missing/null/foreign origins, cross-site fetch signals and origins differing from the request URL origin are rejected. Verify the production proxy preserves the public URL. Raw Host or forwarded-host values never expand the allowlist. This browser-origin policy is not bot authentication.

Both modes offer a copyable mailto link after submission errors or without JavaScript. It defaults to the public Studio address. Optional `NEXT_PUBLIC_CONTACT_FALLBACK_EMAIL` is a public build-time override. Never use private routing values or include draft contents in this link.

## Limits and tradeoffs

- Streaming JSON body: 32,768 actual bytes, fatal UTF-8 decoding, declared-length early rejection, ten-second read limit and stream cancellation. Native JSON duplicate-key last-value semantics apply. Request multipart/FormData is not supported; this preserves the existing JSON contract. Email retains both HTML and plain-text parts.
- [Project inquiries](../src/lib/inquiry-schema.ts) omit `kind`. Name, email, service, budget, timeline and a message of at least 20 characters after trimming are required. Phone, business and website may be blank or absent. Pre-trim limits in UTF-16 code units: name 120, email 254, phone 80, business 200, website 2,048, message 5,000, dropdowns 100 each, honeypot 200.
- Introductions require `kind: "introduction"`, `name` and `email`. The only additional fields allowed are `message` (an optional topic of up to 500 characters with no minimum) and the `companyWebsite` honeypot. Omit phone, business, website, service, budget and timeline entirely; even blank extra fields are rejected. Large JSON escaping can exceed the byte cap even when field lengths fit; oversize returns a clear error rather than truncating.
- Practical single-mailbox syntax and HTTP(S) website validation; exact existing dropdown enums. No header controls; message tabs/newlines are retained. Unknown keys and malformed scalar values are rejected. HTML is escaped before newline markup; the subject uses a server-defined label with an optional solicitation prefix. Sender and recipient come from server configuration. Reply-To uses the validated visitor address.
- The hidden `companyWebsite` field is outside the tab order and has autocomplete disabled. A nonblank value after trimming returns an error before delivery. Test actual password-manager behavior on target devices.
- Constant-memory guard: 60 admitted processing attempts per 15-minute fixed window, maximum three concurrent body-read/delivery operations per process. Invalid bodies consume admitted attempts. 429 includes Retry-After. It keeps no IP, email or message state. It resets on restart and is independent per instance/region; it is not distributed or per-user enforcement. A traffic burst or attack can throttle legitimate shared traffic, and fixed-window boundaries permit bursts. Tune against real traffic before rollout.
- Hung provider requests can occupy three slots; no Promise.race delivery timeout that pretends to cancel provider acceptance. No automatic retries after ambiguity. Stronger ingress/SDK timeout or durable rate-limit controls require separate topology evidence.

## Delivery and measurement

[Solicitation detection](../src/lib/inquiry/solicitation.ts) labels possible pitches. Unlike the honeypot, a flag does not block delivery. The [handler](../src/lib/inquiry/handler.ts) prefixes the subject with `[Possible Solicitation]` and still attempts delivery. Only confirmed, unflagged acceptances are eligible for the optional measurement callback.

The route registers the [lead reporter](../src/lib/inquiry/measurement.ts) only in Vercel production with `TREYDMARK_ANALYTICS` enabled and a server-side `GA4_API_SECRET`. The [browser](../src/lib/studio-browser.ts) supplies session identifiers after opt-in. The reporter requires the canonical Studio origin and valid session identifiers, and skips requests with `Sec-GPC: 1`. It sends no form answers. Reporting failures do not change the inquiry response. A `generate_lead` event is not a qualified opportunity or a sale.

## Local checks without live delivery

Follow the [README checks](../README.md#verify-without-sending-an-inquiry) from the repository root with provider credentials unset. The [unit tests](../tests/unit/inquiry.test.ts) inject a fake transport. The [contact suite](../tests/e2e/contact-hardening.spec.ts) intercepts delivery outcomes and sends only foreign-origin or invalid payloads to the local route. It covers Chromium, Firefox, WebKit and iPhone emulation. The separate [introduction tests](../tests/e2e/introduction.spec.ts) check switching modes and retaining a project draft.

The standard contact run skips the consent-only test. To exercise it alongside the analytics tests, stop other local Next.js servers for this checkout and use the [local fixture](../tests/pilot/playwright.local.ts) on port 3188 (POSIX shell, `STUDIO_COMPILED_TEST` unset):

```sh
STUDIO_ANALYTICS_TEST=1 npx playwright test --config tests/pilot/playwright.local.ts --workers=2 --reporter=list
```

These checks do not verify live sender configuration, inbox delivery, production analytics, proxy behavior, physical-device AutoFill or screen-reader announcements. Live submissions require separate approval.
