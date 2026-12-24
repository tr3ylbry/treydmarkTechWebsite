# Browser QA for Treydmark Tech

Use this loop for visual or interaction changes: navigation, forms, portfolio
previews, responsive layout, motion, stacking, fixed elements and embeds.
This guide is usable without Notion; approved business scope stays in the task.

## 1. Inspect and define acceptance

Read the task, applicable instructions and affected implementation. Identify
the route, environment, exact commit and existing behavior before editing.
Separate a reproduced defect from a desired design change. Preserve unrelated
local work and use a feature branch.

For visual references, record browser/OS, CSS viewport, zoom/scale when relevant,
scroll/focus/menu/loading state and capture provenance. Screenshot pixel size
does not establish CSS viewport. Keep the original; label crops/redactions,
unknowns and fixture content. Preserve authentic client media.

## 2. Implement and interact

Make the smallest scoped change after inspecting DOM/layout/computed styles and
relevant history. Reproduce before attributing a cause. If the original defect
cannot be reproduced, record the gap rather than inventing a diagnosis or
silently replacing the acceptance criterion.

Use an available interactive browser to click, type, scroll, resize and observe
the affected behavior. For meaningful controls, check keyboard focus, Tab and
Shift-Tab, activation/dismissal, focus return, repeated cycles and error states
as applicable. Check affected widths and adjacent breakpoints; select sizes
from the defect and implementation rather than treating one width list as
universal. For portfolio changes, inspect both `/` and `/projects` where affected.

## 3. Inspect appearance and run regressions

Compare before/after at matched routes, viewports and interaction states. Inspect
loading stability, overflow, clipping, overlap and wrapping; wait for the intended
settled font/image state and inspect transitions separately where relevant.
Screenshots show appearance, not successful hydration, native scrolling or
focus behavior. Record console/network observations separately from visual claims.

Inspect the selected tests/config before running them. Mock valid inquiry sends,
booking/payment actions and other external writes. Keep provider/address values
empty in an isolated local fixture unless a separately authorized check needs
them. Do not aim a local suite at production or set `NAVIGATION_BASE_URL` to a
hosted environment without reviewing its request behavior and authorization.
Real delivery/inbox tests and client-site submissions need explicit approval.

Current entry points (examples to select, not a requirement to run all):

| Area | Entry point | Scope to inspect |
| --- | --- | --- |
| Contact | `npx playwright test --config playwright.contact.config.ts` | Homepage/contact tests; Chromium, Firefox, WebKit, iPhone emulation; localhost:3106 |
| Dropdowns | `npx playwright test --config playwright.dropdown.config.ts` | Homepage/contact/dropdowns; Firefox; localhost:3106 |
| Navigation | `npx playwright test --config playwright.navigation.config.ts` | Reflow/Escape; three desktop engines; local default port3150 |
| Portfolio gate | `npx playwright test --config playwright.gate.config.ts` | Homepage/gate; desktop engines and iPhone emulation; localhost:3104 |
| Portfolio shell | `npx playwright test tests/e2e/portfolio-shell.spec.ts --project chromium` | Default config/port3000; matched shell captures and fixture scrolling |

The default `playwright.config.ts` selects all e2e files and may reuse a running
server outside CI. Identify that server before using it. The external-preview
suite loads real client frames; it is not an offline fixture suite. A successful
test discovery/listing is not a browser pass.

Run proportional lint, TypeScript, unit tests and build checks for application
changes, using current repository commands. Follow the applicable independent
review requirement for meaningful changes, address findings and revalidate the
resulting revision. Do not weaken sandbox/security controls, assertions or test
coverage to obtain a pass. A launch failure is an environment gap, not an app
pass or automatically an app regression; do not repeatedly retry an unchanged gap.

## 4. Hand off evidence

Record exact branch/head, changed scope, routes/states/widths, captures,
executed commands/results, fresh versus historical coverage, and remaining
criteria. Distinguish local build, hosted preview and production. Label fixture
versus actual client content and emulation versus physical hardware; parent-frame
checks do not certify the embedded site. Link evidence rather than copying it.

Use Ready For Review only when the task's acceptance is met; never mark Done
autonomously. A draft PR does not authorize merge or production deployment.
Missing required checks keep acceptance open even when code is finished.

## Related guidance

- [Browser QA rollout task](https://app.notion.com/p/3e179c71a87e8152a8b9f2b67570498c)
- [Screenshot debugging supplement](https://app.notion.com/p/3e179c71a87e81f4b358ca8355d8d711)
- [Contact controls, configuration and offline-test boundaries](contact-hardening.md)

This is the first repo-local guidance candidate. Other repositories and the
broader workflow's visual/interaction pilot acceptance remain tracked separately;
this document does not certify those tasks or any current production behavior.
