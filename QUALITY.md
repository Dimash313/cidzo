# Foundation quality contract

Foundation covers the private pnpm workspace, the compiled slug fixture and the official Astro STATIC reference. The acceptance unit is a full Git commit SHA.

## Reproduce a candidate

Start with a clean checkout, an empty package store and no generated files. Use Node.js 22.23.5 and pnpm 11.29.0. The CI workflow shows the official Linux x64 archives and pinned checksums. The root manifest pins TypeScript 5.9.3 as a development dependency. The workspace uses the Node test runner, Astro diagnostics and pinned browser checks.

```sh
node --version
pnpm --version
sha256sum pnpm-lock.yaml
pnpm install --frozen-lockfile --ignore-scripts
pnpm run lint
pnpm run typecheck
pnpm run build
pnpm run test
pnpm audit
sha256sum pnpm-lock.yaml
git diff --exit-code HEAD --
git diff --check
git status --porcelain
```

| Gate | Acceptance |
| --- | --- |
| Workspace | The root and `@cidzo/foundation-fixture` are private, with unique names and no workspace dependency cycle. The four literal member paths enroll the fixture, site, design tokens and UI primitives. Inspect all direct and transitive dependencies with `pnpm list -r --depth Infinity`. |
| Install | Actual versions match both pins. A tracked, nonempty lockfile installs with lifecycle scripts disabled. The package manager fails on incompatible engines or a mismatched manager. Running a script with stale dependencies requires an explicit install. |
| Lint | The deterministic checker requires LF, a final newline, spaces and no trailing whitespace. It scans the root package/workspace/TS configs and supported text extensions under tooling, the site and both shared packages, excluding generated output. It requires the named site entrypoints and checks, rejects authored symlinks and the `ts-ignore`, `ts-nocheck` and `ts-expect-error` markers in TS files. Its scope is textual. Semantic analysis, workflow syntax and Markdown outside tooling require separate review. |
| Typecheck and build | Strict TypeScript must produce zero diagnostics. Typecheck emits nothing. A clean build must emit a nonempty `tooling/fixture/dist/slug.js`. `noEmitOnError` prevents new output on a compiler error. |
| Tests | `pnpm run test` rebuilds, then Node tests the emitted module. Cover both length limits, segmented slugs, case, Unicode, controls and whitespace, paths, invalid types and conversion hooks. A real regression must fail. |
| Integrity and reproducibility | The two lockfile hashes must match. The Git diff and porcelain status must be empty. No ignored files, dependency directories, compiler caches or build output may be tracked. In two independent clean checkouts of the same SHA with separate empty stores and the pinned Linux toolchain, compare the relative emitted file lists and SHA-256 of every output. |
| Dependencies and security | Include devDependencies in the registry audit. Separately review the Node distribution, package manager and CI bootstrap when their inputs change. Record findings and service failures under the [security policy](SECURITY.md). |

When a gate changes, exercise it in a disposable copy. A prohibited TS suppression must fail lint. A type mismatch must fail typecheck and a clean build must emit nothing. A validator that accepts boxed strings must fail the functional suite. Keep these mutations out of the submitted tree.

## Review and integration

Foundation CI checks every push and pull request, including drafts. For PRs the head job checks out the event's full head SHA. A second job checks GitHub's synthetic merge revision, verifies the two parents against the event base/head and repeats the suite. Compare the actual checkout in the log to the current PR revisions before using a result. Repeat affected checks and independent review when either revision changes.

CHAT 02 reviews the full diff against the assigned base, ownership, evidence, residual risks and rollback. CTO review follows. The founder controls integration and required status-check settings. Automated results establish the listed behaviors only. A numerical quality rating requires separate evidence.

## First web reference

The fixture has no rendered document, browser input, network page load or users. Browser accessibility, compatibility and rendering metrics first apply to an actual web surface. Review WCAG 2.2 AA with automated checks and manual keyboard, focus and assistive-technology testing. Select applicable OWASP ASVS controls against the application's threat model. For public sites measure field p75 LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1. Record device, network and workload for reproducible lab measurements. Field results require real traffic.

### STATIC acceptance on an exact revision

The root build compiles the fixture and calls the site's trusted preview entrypoint. The app has its own strictest Astro configuration with exact optional properties, unchecked index checks and shared component coverage. The source-controlled Russian preview builds offline after installation. The build compares emitted files to the precomputed inventory before replacing the local output. Every preview HTML document must contain noindex in its source.

After the Foundation commands above, run the following in an Ubuntu 24.04 or Debian 13 x64 test environment with the Playwright system libraries. The browser download directory must be empty.

```sh
export ASTRO_TELEMETRY_DISABLED=1
export PLAYWRIGHT_BROWSERS_PATH="$(mktemp -d)"
bash tooling/site-checks/install-browsers.sh
pnpm run test:browser
sha256sum apps/site/dist/index.html apps/site/dist/404.html tooling/fixture/dist/slug.js
```

| ID | Evidence reviewed per candidate |
| --- | --- |
| A01 | Two clean checkouts and empty stores, frozen ignore-scripts installation, equal lockfile and output hashes, clean Git state, head and merge CI. |
| A02 | Bounded UTF-8, JSON duplicate keys, code points, counts, schema, URL and whole-build failures in contract and integration tests. |
| A03 | Source inspection of empty preview, omitted anchors and CTA, publication rejection. |
| A04 | Exact raw request targets on loopback, locale registry and resource coverage, separate HTTP verification on the deployment host. |
| A05 | Full-page PNG at 320, 360, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels, actual hero columns and overflow assertions. |
| A06 | Long Cyrillic/Kazakh strings, RTL, 200% text, landscape and manual 400% browser zoom on a 1280 CSS pixel page. |
| A07 | Native Tab sequence, visible unobscured focus, skip-link Enter activation, separate interactive inspection. |
| A08 | axe WCAG A/AA tag reports, landmarks, levels, names, target boxes, contrast, manual and assistive technology observations. |
| A09 | Reduced motion computed style and repeated navigation in a JavaScript-disabled context. |
| A10 | Exact reviewed kind/href, negative raw URLs, native email/website destinations and request inventory. |
| A11 | Initial HTML and one-/two-locale synthetic production sitemap, reciprocal alternates and identity-free 404. |
| A12 | Three cold navigations in pinned Chromium, 390×844, DPR 2, 150 ms latency, 200000/93750 B/s down/up and 4× CPU throttle. Navigation Timing reports transfer/body bytes, PerformanceObserver reports LCP and windowed CLS. Raw samples include CPU model and request count. Inline CSS/SVG sizes are subsets of HTML. Field CWV remain UNKNOWN. |
| A13 | App-authored SVG geometry, fixed source paths, system fonts and explicit synthetic preview copy. Founder reviews final content and rights. |
| A14 | Chromium, Firefox and WebKit versions and sampled widths in the report. Record physical mobile testing separately. |

Browser outputs live under ignored `tooling/site-checks/results/`. CI preserves PNGs and JSON in the job log. For a downloaded single-job plain-text log, extract the archive with `sed -n 's/.*CIDZO_EVIDENCE \([A-Za-z0-9+/=]*\)$/\1/p' job.log | base64 -d > site-evidence.tgz` and compare its SHA-256 with the job. Use the individual head or merge job. The 15-minute cap covers three verified browser downloads and three engines. Deployment HTTP policy, manual AT behavior and field measurements require their own evidence.

CI repeats the frozen install under separate store/cache paths in a detached worktree at the same revision, authenticates the installed TypeScript bytes, rebuilds and compares the complete site and fixture output directories. The final head and synthetic merge jobs must both pass. Source routes are restricted to the declared locale and recovery templates before Astro starts. Production and empty preview test outputs only exist in temporary test directories.
