# Stellar Payout Readiness

[![CI](https://github.com/BloosomNet/stellar-payout-readiness/actions/workflows/ci.yml/badge.svg)](https://github.com/BloosomNet/stellar-payout-readiness/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A read-only, open-source tool that checks whether a Stellar account can receive Circle USDC and explains the next steps in plain English.

**Live demo:** https://stellar.bloosomnet.my.id

![Stellar Payout Readiness screenshot](docs/screenshot.png)

## Why this exists

New Stellar users often miss payouts because their account is inactive, their XLM reserve is too low, the Circle USDC trustline is missing, or the sender selects the wrong USDC network. This project turns public Horizon data into a clear readiness report before money is sent.

The project began with an Indonesian beginner audience in mind, while the product and documentation use English so contributors across the Stellar ecosystem can participate.

## Features

- Validates Stellar public-key format and checksum
- Checks account activation on mainnet or testnet
- Calculates XLM minimum balance and spendable XLM
- Verifies the Circle USDC trustline and authorization state
- Warns about assets named USDC from other issuers
- Lists assets, trustlines, recent payments, and claimable balances
- Produces a readiness score and concrete next steps
- Copies a summary and exports JSON or payment CSV
- Includes dark mode and a responsive mobile layout
- Never asks for a seed phrase, private key, password, or wallet signature

## Quick start

Requirements: Node.js 20 or newer.

```bash
npm test
npm run check
npm start
```

Open `http://localhost:3000`.

## Deploy the demo

The production demo runs as a Cloudflare Worker:

```bash	npm run build:worker
```

The generated Worker is written to `dist/worker.js`. The checked-in `wrangler.toml` documents the Worker name and custom domain.

## API

```http
GET /api/check?address=G...&network=mainnet
```

Supported networks are `mainnet` and `testnet`. The response includes readiness checks, balances, assets, recent payments, claimable balances, and next steps.

## Safety model

- Read-only public Horizon data
- No wallet connection
- No transaction building or signing
- No account registration
- No seed phrase or private-key input
- No custody of user funds

Read [SECURITY.md](SECURITY.md) before reporting a vulnerability.

## Documentation

- [Payout guide](docs/PAYOUT-GUIDE.md)
- [Roadmap](ROADMAP.md)
- [Contributor issue backlog](docs/ISSUE-BACKLOG.md)
- [Contributing guide](CONTRIBUTING.md)
- [Code of conduct](CODE_OF_CONDUCT.md)

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md), choose an open issue, and wait for maintainer assignment during a Drips Wave before starting work.

## License

MIT. See [LICENSE](LICENSE).
