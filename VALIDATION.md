# Validation — 2026-12-08

Windows, Node.js 24, locally installed Chrome and Edge.

- `npm ci` or `npm install`: **PASS**. Playwright Test 1.65.2 and PNGJS 7.0.0 pinned in lockfile.
- `npm test`: **PASS, 6/6 checks** across Chrome and Edge in parallel workers, 10.7 seconds. Browser workflow, API validation and visual-regression detection each passed on both browsers.
- `npm run diagnose`: **PASS**. Observed 5,602 changed pixels and generated screenshots plus [BUG_REPORT.md](results/BUG_REPORT.md). Faulty screenshot visually inspected.
- CI uses Playwright Chromium only. The Chrome/Edge local run does not guarantee the same results on every OS/browser version.
