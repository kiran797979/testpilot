# Bug: Action button color regression

Observed: 5602 pixels changed between baseline and faulty state at 900×600.

## Reproduce

1. Run the local fixture.
2. Open the normal page at / and capture the baseline.
3. Open /?fault=1 and compare.

Expected: blue action button (#245bd6). Actual: red action button (#c62828).

Evidence: [baseline](evidence/baseline.png), [faulty](evidence/faulty.png).
