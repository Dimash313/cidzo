# Platform handoff — CIDZO-ASTRA-001

CHAT 05 is accountable for Foundation. CTO delegated the existing [Issue #4](https://github.com/Dimash313/cidzo/issues/4) and [Draft PR #10](https://github.com/Dimash313/cidzo/pull/10) to founder-launched Codex to finish the stalled lockfile recovery and exact-revision CI. The founder confirmed this session as the sole writer. The reservation remains subject to CTO release.

| Revision | Full identifier |
| --- | --- |
| Integration base on `main` | `3ca0c3e59365c5e7470eac9e6b9406f2b958bf42` |
| Previous head on `platform/issue-4-foundation` | `d8600cff56afcc5d10c0bc0052fb7b38e24241ec` |

## Recovery and implementation

The successful push-run checkout matched the previous head. The single log record of 616 Base64 characters matched the CTO recovery comment. Strict decoding produced 462 bytes with SHA-256 `d04a06fc492b545db4260fd11c34c8c180ad4da114faff1c1b7a4ae14d9592ea`, identical to the runner checksum. Lockfile 9.0 has the root TypeScript 5.9.3 devDependency, an empty `tooling/fixture` importer, and one package and snapshot. Its SHA-512 integrity matches npm metadata. The committed file preserves the original bytes. [Bootstrap job 139737312261](https://github.com/Dimash313/cidzo/actions/runs/45769150973/job/139737312261) · [CTO recovery](https://github.com/Dimash313/cidzo/issues/4#issuecomment-7201890728) · [Registry record](https://registry.npmjs.org/typescript/5.9.3)

The workspace enrolls only the fixture, enforces the exact toolchain and fails on stale dependencies before scripts. The strict compiler configuration already covers the source and prevents emission on errors. Fixture tests now exercise segmented slugs, string boundaries, control characters, Unicode, path syntax, boxed strings and conversion hooks. The style gate now rejects a TS suppression that previously left both lint and typecheck green.

The permanent CI checks every push and PR, with additional merge-parent and integration checks for PRs. It uses native anonymous Git for this public repository and verifies official Node/pnpm archive digests before execution. This removes the two bootstrap Actions. Their official release pins were verified, but their production lockfiles still resolve `undici` 6.27.0 (checkout) and 6.29.0 (setup-node), including known high-severity advisories. Even with no direct Action advisory, those transitive versions warrant review. [Checkout lock](https://github.com/actions/checkout/blob/3d3c42e5aac5ba805825da76410c181273ba90b1/package-lock.json) · [Setup-node lock](https://github.com/actions/setup-node/blob/949feb2413d6458794dcd2491c4babbbce0c15c1/package-lock.json) · [Affected versions](https://github.com/advisories/GHSA-2m5v-pch6-74hx)

## Verification and outstanding review

In a disposable Linux checkout, Node 22.23.5 and pnpm 11.29.0 completed frozen install, lint, typecheck, build and all five test groups. The install retained the lockfile hash. The emitted `tooling/fixture/dist/slug.js` SHA-256 was `efe147b61cbdace511ed4805001b5ef736e7e7176bee69b482c75071f24147b9`. The full workspace audit included one devDependency and reported zero advisories. See [QUALITY.md](../../QUALITY.md) for commands and clean-build comparison criteria.

| Disposable mutation | Observed result |
| --- | --- |
| Suppress a real type mismatch with `@ts-expect-error` | Original lint and typecheck both exited 0. Candidate lint exited 1 with a suppression diagnostic. |
| Assign a number to a string-typed constant without suppression | Typecheck exited 2 (TS2322). Build exited 1 and emitted no JS in the empty output directory. |
| Make the validator accept a boxed string | Original suite exited 0. Candidate suite exited 1 on the missing TypeError. |
| Run with Node 24.22.3, or request a different pnpm version | Each mismatch exited 1. The original workspace had only warned about the Node mismatch and ran lint. |

The package-manager bundle has two known moderate availability advisories. Tool notices, redistribution obligations, bounded exposure and the update policy are recorded in [SECURITY.md](../../SECURITY.md). The fixture has no browser, production or Forge filesystem behavior. No application profile or scope checker is introduced.

The PR and Issue carry the published head, run/job links and independent clean-build comparison. CHAT 02 should verify the reviewed SHA and merge parents, inspect the full base diff, reproduce the gates and assess the two bundled findings. CTO reviews remaining risks and owns the reservation. The founder alone controls integration and required checks. If rollback is necessary, propose a revert of the integrated Foundation change, restore the matching manifests, lockfile and workflow together, and repeat clean CI and independent review.

## Final integration assignment — CIDZO-PLATFORM-001-FINAL

CTO released the frozen candidate only for CHAT 05 synchronization and narrow provenance evidence. Current integration base: `e57479d8c181e8802a6ee00e0856809cfd50d1d4`; prior audited candidate: `bc1b5f4d7048824b7f37c3462537366f781eb5ef`. Synchronization commit `3fe2cfa7fed697e3360e73ed5953647a6fc87955` has both parents and exact union tree `95176209455a646b91892b880b0eb4058a6b0b29` (17 base leaves + 12 unchanged Foundation additions). This follow-up changes only workflow, provenance helper, SECURITY and this handoff. Pins, lockfile, fixture, lint, TypeScript and QUALITY unchanged. Existing jobs retain their exact-checkout, frozen install, lint/type/build/test, audit and clean-tree gates. New provenance checks are fail-closed and use no new installed tools. Static backport checks include negative controls; real behavioral reproduction and full native component inventory remain unverified. See SECURITY and PR #10 comments for actual fresh CI evidence and independent audit status. No automatic mitigation or merge approval. CHAT 02 must inspect trust anchors, verification logic, exact artifacts and new base/head jobs. CTO disposition and effective required-check confirmation remain mandatory; #6/#13 stay blocked until integration.

## CIDZO-ASTRA-003 · serialized workspace expansion

Issue #6 assigns one writer for the site, shared design/UI, tooling/site-checks and the exact shared-path exception. BASE `5fb04211fff646e56a964f4074a7c6b4504dd447`, tree `a30085c6ae088a8bd112082296e4fe2906064e43`. Literal member paths are tooling/fixture, apps/site, packages/design and packages/ui. Node 22.23.5, pnpm 11.29.0, TypeScript 5.9.3, engine strictness and frozen lifecycle-disabled installation remain in force.

Astro 7.4.13 builds HTML and provides the shared component compiler peer. @astrojs/check 0.9.12 supports strict template diagnostics with the pinned TypeScript version. Playwright 1.65.0 drives three revision-bound engines. axe-core 4.14.1 is injected by the test harness. The root-wide graph is recorded by pnpm in lockfile 9.0, SHA-256 `d765886daaa3ce07ae26ae06ddaa63fbc08df36029220367d4fccbfd73650cb8`. All 363 lock records matched registry metadata, and the development-inclusive workspace audit returned zero advisories during local review.

The existing workflow retains authenticated tool checks, exact checkout and merge-parent verification, fixture compilation/tests, full registry audit and clean-tree checks. Additional stages verify three archive hashes, HTTP behavior, source metadata, browser rendering, axe and mobile lab output. Job logs carry compressed screenshots and reports. No new Action, workflow, GitHub setting, automation or toolchain pin was needed. The same pnpm digest and backport checks run against the expanded workspace. Review the changed traversal, native build tools and browser processes in [SECURITY](../../SECURITY.md).

For rollback, retain or restore the previous verified artifact and host policy. Revert site sources, manifests, lockfile and workflow as one reviewed change if integrated. Verify the fixture SHA-256 `efe147b61cbdace511ed4805001b5ef736e7e7176bee69b482c75071f24147b9`. Issue #13 stays queued until CTO releases the reservation.

Independent checkouts exposed absolute-path-dependent Astro scope identifiers in two shared component styles. Stable component CSS classes now scope these rules. The first CI browser run exposed missing WebKit system libraries on Ubuntu. The runner verifies each browser ZIP independently. WebKit failed to open a page with privately extracted host libraries on Ubuntu. CI now runs the same matrix in the pinned upstream Playwright Ubuntu image with loopback networking and the verified Foundation Node executable. Recheck both clean builds and all three engines after either change.
