# Foresight Scenario Studio

A local-first, evidence-led workspace for structuring competing hypotheses and comparing user-authored scenarios.

## Available in the current draft workspace
- Create and edit multiple scenario hypotheses.
- Record bounded assumptions for each scenario.
- Add source references with support, challenge or context labels.
- Tag references as past, current or future/planned and optionally record an observation date.
- Compare user-tagged evidence counts across scenarios.
- Export all drafts as a JSON file from the browser.

## Evidence and forecast boundaries
- Source references are supplied by the user and are not independently verified.
- Sensitive query values such as access tokens and signatures are redacted before a reference is saved or exported.
- The workspace performs no URL fetch, DNS lookup, source verification, probability calculation or calibrated forecast.
- Evidence tag counts are organizational aids only; they are not quality scores or truth assessments.
- Drafts remain in the current browser session until exported. No account or database storage is used here.

## Network and payment isolation
This workspace is network-neutral and does not call Pi Horizon. Separate Mainnet and Testnet Pi data are not read or copied. No wallet signing, Pi payment, subscription, entitlement, PFO/PFOs issuance, transfer or redemption occurs.

## Local development
```bash
npm install
npm test
npm run lint
npm run build
```

No private keys or wallet seeds belong in this repository.
