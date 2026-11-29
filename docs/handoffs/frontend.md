# CHAT 03 — Frontend handoff

Issue #12 / CIDZO-FRONTEND-002: documentation-only specification at base 3ca0c3e59365c5e7470eac9e6b9406f2b958bf42. Deliverables: [design](../frontend/official-site/design.md) and [acceptance](../frontend/official-site/acceptance.md). Proposed studio visual direction, responsive/interaction rules, minimal component candidates and future verification matrix. No runtime, assets, dependencies, browser tests or publication. Exact HEAD and checks recorded in the associated Draft PR and Issue, not self-asserted here.

#6 remains blocked by #4 and #5 integration, accepted contract and CTO base/manifest ownership. Main QUALITY.md and SECURITY.md absent at inspected base; proposed policies in #10. Backend clarification requests remain in #9. CHAT 07 owns individual showcase concepts and implementation; shared requests through CTO. No overlapping writes. Next: independent documentation audit, CTO review, founder integration; resolve findings before new work. No spending or Astra.

## CIDZO-ASTRA-003 · official STATIC reference

BASE `5fb04211fff646e56a964f4074a7c6b4504dd447`. The integrated #5 data contract and #12 design specification drive a build-time Astro consumer. The Russian preview uses text CIDZO, three explicitly educational service examples and an empty contact list. The site owns local copy, exact UI resources, color overrides, semantic page composition, inline original geometry and the localized recovery page. Shared design exports the spacing, typography, layout, focus and motion CSS contracts. Shared Container and Link consume those tokens and support both homepage and recovery. Future projects can supply their own colors and layout.

The production gate binds exact input and resource bytes to trusted review. Additional locales must supply complete approved records and exact dictionaries. Internal lookup returns a whole default record. Static pages have only canonical locale paths. The loopback fixture verifies raw 404 behavior. Actual deployment requires a compatible host, access controls and observed HTTP evidence.

See the A01–A14 evidence table in [QUALITY](../../QUALITY.md). The Draft PR records final candidate identifiers and dated results. The local Chromium run covered eight viewport widths, zero-JS navigation, RTL, long text and axe on Russian and RTL pages. Interactive Chromium review observed the skip/brand/sections/language link order and Enter moving focus to main. Native 400% browser zoom reduced a measured 1280px content width to 320px with scrollWidth 320px. The screen reader and physical-device cases have no local observations. Publication requires approved services, translations, directions, brand, origin, final destinations and legal applicability, host verification, independent audit and founder decision.

The local engine matrix subsequently passed in Chromium 158.0.8127.18, Firefox 159.0 and WebKit 27.2. Each engine visited all eight widths. For Firefox the local sandbox initially stopped the content process, so the successful local rerun used the verified browser outside that process sandbox. WebKit used the same verified WPE binary with Debian libraries extracted privately. Synthetic Kazakh and Arabic resources stay in the test harness. The screenshot set and axe reports are separate from the public build.

| ID | Local engineering evidence |
| --- | --- |
| A01 | Frozen build, diagnostics, fixture and two-checkout comparison. Final remote evidence belongs to the PR. |
| A02 | Seven contract groups. Removing duplicate detection or exact href comparison in disposable copies made the corresponding test exit 1. |
| A03 | Empty preview DOM/source and failed production gates. |
| A04 | Canonical 200s and raw alias 404s on loopback. Deployment host pending. |
| A05 | Eight Chromium PNGs and overflow assertions in all three engines. |
| A06 | 200% root text on a long Kazakh fixture, Arabic RTL, native 400% Chromium reflow and landscape. |
| A07 | Keyboard/Enter sequence in each engine and interactive skip/focus inspection. |
| A08 | axe reports and semantic/focus/target inspection. Actual screen reader review pending. |
| A09 | Reduced motion and no-JS section, locale and recovery links. |
| A10 | Rejected canonicalization, mail delimiters and unreviewed pairs. Synthetic website activation intercepted by the browser test without contacting a destination. |
| A11 | Source inspection of preview, recovery, production self/reciprocal discovery and sitemap inventory. |
| A12 | Three cold-profile raw LCP/CLS and Navigation Timing samples per run. See the final report for measured bytes and timings. |
| A13 | Authored SVG and explicitly synthetic copy. No external assets or real contact details in preview. |
| A14 | Three pinned Linux engine versions. Physical mobile testing pending. |
