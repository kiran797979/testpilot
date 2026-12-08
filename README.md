# TestPilot

TestPilot is a local browser reliability harness. It runs a deterministic workflow and API fixture across Chrome and Edge, checks for a known visual regression using screenshot pixels, and generates before/after evidence with a Markdown bug report. The fixture is intentionally small so the testing techniques are easy to inspect.

## Architecture

```mermaid
flowchart LR
    F[Local fixture and API] --> P[Parallel Playwright projects]
    P --> W[Browser workflow checks]
    P --> A[API validation checks]
    P --> V[Visual difference check]
    V --> E[Before/after screenshots]
    E --> R[Bug report]
```

**Stack:** Node.js 24, Playwright Test 1.65.2, PNGJS 7.0.0. No application credentials or external site are used.

## Run on Windows

```powershell
npm ci
npm test
npm run diagnose
```

Local mode uses installed Chrome and Edge. `TESTPILOT_BROWSER_MODE=ci` runs bundled Chromium after `npx playwright install chromium`; CI installs it automatically. `TESTPILOT_PORT` changes the fixture server port for direct operation, though the Playwright config uses 8780 and diagnosis uses 8781.

## Evidence and result

The local run passed **6/6 checks** (three per browser) in 10.7 seconds. The diagnostic found **5,602 changed pixels** at 900×600 between the normal blue action button and the deliberately faulty red one. See the generated [bug report](results/BUG_REPORT.md), [baseline screenshot](results/evidence/baseline.png) and [faulty screenshot](results/evidence/faulty.png). This is a seeded fixture defect, not a bug in a real customer product.

The browser workflow checks heading, button action and status text. API checks cover list, valid echo and invalid echo responses. The visual check uses an absolute per-pixel color difference threshold; it is suitable for this fixed fixture, but production visual regression work should use maintained baselines, masking, cross-platform controls and noise thresholds.

## Limits

The suite tests a local fixture and no external application. Its screenshots are evidence from one Windows run. The diagnostic compares normal and fault states in the same process, so it demonstrates detection but does not provide a persistent cross-commit baseline. No autonomous monitoring or alerting service is claimed. See [CONTRIBUTIONS.md](CONTRIBUTIONS.md) and [UPSTREAM.md](UPSTREAM.md).
