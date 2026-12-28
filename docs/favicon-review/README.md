# Safari favicon review

## Revised candidate: December 28, 2026

**Draft.** Tested the full PR patch on Studio `cf4b6e8`. The tab artwork uses
the original three paths with a copper edge around the peach fill. The regular
icons have transparent corners. The Apple touch icon retains an opaque matte,
and the separate Safari pinned mask is byte-for-byte unchanged. The icon test
expects the current Tucson homepage title; this PR does not change page titles.

The raster test composites the PNGs onto light and dark backgrounds. It requires
at least 15% of pixels to reach a 2:1 luminance ratio against each swatch. This
is a regression guard for this mark, not an accessibility or native browser claim.

| PNG | Light (#e8e8e8), old PR to revised | Dark (#303030), old PR to revised |
| --- | --- | --- |
| 16px | 0 to 52 pixels | 60 to 64 pixels |
| 32px | 0 to 213 pixels | 186 to 192 pixels |

The new check fails on the original PR PNGs and passes after regeneration.
Regeneration, lint, TypeScript, 30 unit tests, a local production build and
33 Chromium/Firefox/WebKit cases (icons, canonical links and Labs) passed.
In a regular, active dark Safari tab the local Labs build showed the revised
mark without the black tile.

Before release, verify the revised art in **inactive light Safari tabs**, then
check the remaining active/inactive, Private and newly pinned tab states in
both appearances. Do not infer native behavior from the raster test. After
separate release approval, check both domains and fresh versus cached tabs.
Do not clear browsing data.

---

## Historical evidence: December 1, 2026

The inventory, screenshots, measurements and results below are from the
original peach-only candidate (`133f5dd`), not the revision above.

The initial draft was blocked: the transparent peach mark was faint in an inactive tab against light Safari chrome. The production comparison used 965711f.

## Diagnosis and inventory

Production declares ICO, 32px PNG, 16px PNG, a duplicate shortcut ICO, Apple touch PNG and the separate pinned-tab mask. The ordinary raster icons contain an opaque black tile and thin gradient artwork. Fresh native Safari Private browsing reproduces the box, so normal-window stale cache alone cannot explain it. Local controlled comparisons remove the box when the ordinary ICO/PNG artwork is transparent; the mask is unchanged.

Safari fetched all three regular candidates in the controlled baseline. This does **not** establish which exact file/frame painted the existing production tab. The strongest diagnosis is regular-icon composition, with cache persistence as a separate complication. Do not attribute it to the pinned-tab mask.

| Baseline asset | Dimensions / purpose | Action |
| --- | --- | --- |
| public/favicon.ico | embedded 16, 32, 48px; declared | regenerate transparent |
| public/favicon-16x16.png | 16px; declared | regenerate transparent |
| public/favicon-32x32.png | 32px; declared | regenerate transparent |
| public/apple-touch-icon.png | 180px; home-screen variant | regenerate from canonical paths on matte black |
| src/app/icon.png | 512px route; absent from observed production icon declarations | remove unused competing source |
| favicon/favicon.svg | 1000px generator export; two embedded PNGs, black backgrounds, nested scaling | remove unused source |
| favicon/favicon-96x96.png | unused padded generator output; visible bounds about 57% | remove |
| favicon/favicon.ico | unused duplicate | remove |
| public/safari-pinned-tab.svg | separate tight vector mask | byte-for-byte unchanged |

No manifest or additional Apple/icon generator was found. The historical mask bounds finding is preserved. Its non-16 viewBox differs from Apple's archived recommendation, but no independent rendering defect was demonstrated and it is not changed.

## Candidate

public/favicon-v2.svg is the single canonical regular-icon source: the exact three existing path definitions, uniform warm peach, transparent surroundings, no new frame, raster image, gradient or shadow. `npm run icons:generate` produces consistent PNGs, a PNG-entry ICO, and the intentional opaque Apple touch variant, using the renderer already installed with Next. No dependency changes.

Metadata removes the redundant shortcut declaration and versions the raster URLs with `?v=2`; the SVG has a new filename. This provides new cache keys without global cache logic or clearing browser history. HTTP max-age=0/must-revalidate alone did not guarantee native icon refresh: a probe retained its old icon on reload. A subsequent local candidate tab visibly changed to the unboxed mark. Production cache recovery remains unverified until an approved release.

## Measured occupancy

Visible paint is measured consistently as alpha >=64 and maximum RGB channel >80. These are raster coverage measurements, not a new logo scale or a subjective legibility score.

| Size | Before painted pixels | Candidate | Relative increase | Visible bounds before → after |
| --- | --- | --- | --- | --- |
| 16px | 49 / 256 (19.14%) | 64 / 256 (25.00%) | 30.6% | 14×14 → 14×14 |
| 32px | 149 / 1024 (14.55%) | 190 / 1024 (18.55%) | 27.5% | 30×30 → 30×28 |

The outer mark was already tight. The improvement is visible paint and removal of the tile, rather than claiming a large geometric enlargement. Paths and proportions remain unchanged; the source places the full silhouette across 90% of the canvas width.

![Before and candidate renders](icon-comparison.png)

## Native and supplemental browser evidence

macOS 27.0.1 (26A434), Safari 27.0.1 (22625.1.29.11.28). Existing normal production tab and fresh Private production tab were inspected. The final local production build was inspected in regular and Private tabs and a newly pinned normal tab. The unboxed candidate was visibly present. The newly pinned mark was not a filled square. Original Dark appearance was restored and the temporary pinned tab was unpinned.

**Open visual concern:** inactive light chrome washes out the transparent peach mark. Theme-specific SVG probes were inconclusive and were not added to the application. Do not declare this fully fixed or ready for release.

![Production baseline, native Safari Private](safari-before-private.png)
![Candidate, native Safari Private](safari-candidate-private.png)
![Candidate, native normal Safari](safari-candidate-normal.png)
![Candidate, native Safari pinned tab](safari-candidate-pinned.png)
![Remaining light inactive contrast concern](safari-candidate-light-inactive.png)

Chromium and Playwright WebKit additionally rendered the icon at actual 16/24/32/64 CSS-pixel sizes. These captures are **in-page renderings, not native browser tab chrome**. Chrome's native candidate page was opened, but its collapsed vertical tabs did not provide a clean independently attributable favicon capture. Firefox's previously documented launch limitation was not retested for this asset-only change.

![Chromium rendering](chromium-render.png)
![WebKit rendering](webkit-render.png)

## Validation and remaining acceptance

- Fresh npm ci using offline cache; lint; TypeScript; Next 16.4.6 production build; diff check: pass.
- Unit tests: 12 pass (nine existing inquiry tests and three icon integrity tests).
- Each of Chromium and WebKit: 37 navigation + 40 existing application + two icon metadata tests pass. The first new /projects assertion incorrectly expected the homepage title; corrected to the existing Projects title, then all four metadata checks reran successfully. No application title was changed.
- Metadata/MIME/file integrity and both page loads pass. Existing application assertions were retained with temporary request guards and fixture embeds; no real inquiry or email was sent.
- Mask SHA-256 remains c5a13098fe0ef6d9e475ca9feb9509925c821c9defdc905d52f8da29d208c8ff.
- Production non-www HTTP entry returns 307 to www. Native non-www verification was interrupted and is not claimed complete. Normal www and Private www baseline views were inspected.
- The referenced December 1 screenshot was located, but materialization failed with a TLS error. Fresh native baseline screenshots above substitute for that reference.

Before release: resolve inactive light-tab contrast without redesigning the mark; inspect the resulting candidate in normal/Private, active/inactive and pinned Safari tabs. After an approved release, test www and non-www, a newly opened tab, a fresh Private window, and an existing cached tab. Record visible icon refresh, not just successful requests. If an old tab persists, close/reopen that site's tab first; do not delete unrelated history or browser data. Keep the existing Notion task In Progress.

References: [Next.js icon conventions](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons), [Apple pinned-tab guide](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/pinnedTabs/pinnedTabs.html), [Safari SVG icon support](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/), [WebKit internal SVG media-query issue](https://bugs.webkit.org/show_bug.cgi?id=309949).
