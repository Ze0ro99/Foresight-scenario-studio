# Foresight Scenario Studio

A no-code workspace to structure ideas and compare past, present and possible future scenarios. Probabilities remain unset until a documented, calibrated method and auditable evidence are available.

## Scope
- Idea and scenario canvas
- Past/current/future evidence timelines
- Source-linked assumptions and counter-evidence
- Scenario comparison with uncertainty and confidence fields
- Human-reviewed agent and smart-contract drafts

## Network isolation
The portal has separate `PI_MAINNET_API_BASE_URL` and `PI_TESTNET_API_BASE_URL` settings. Selecting one network never falls back to the other. No cross-network copying of user, payment, entitlement, wallet or ledger rows is permitted.

## Local development
```bash
npm install
npm test
npm run lint
npm run build
```

Copy `.env.example` to `.env.local` and provide only approved server-side values. No private key or Pi Wallet seed belongs in this repository.

## Safety status
This is the isolated portal foundation. Features requiring user authorization, security review, Pi policy approval or a live provider contract remain disabled until their acceptance tests pass.
