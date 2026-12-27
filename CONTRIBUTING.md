# Contributing

Thank you for helping make Stellar payouts easier and safer for beginners.

## Before you start

1. Choose an open issue that is not already assigned.
2. Comment that you would like to work on it.
3. Wait for maintainer assignment, especially during a Drips Wave.
4. Keep one pull request focused on one issue.

## Local development

Requirements: Node.js 20 or newer.

```bash
npm test
npm run check
npm start
```

Open `http://localhost:3000`.

## Safety rules

- Never add seed phrases, private keys, tokens, passwords, or personal data to code, issues, pull requests, screenshots, or test fixtures.
- Use public addresses and safe sample data only.
- Do not add wallet signing or transaction submission without a prior security discussion.
- Explain network, issuer, memo, and minimum-deposit risks in cash-out features.

## Pull request quality

- Explain the user problem and the change.
- Add or update tests for new logic.
- Run `npm test` and `npm run check`.
- Use plain English in user-facing text.
- Avoid unrelated file changes.
- Include screenshots for interface changes.

## Issue complexity

The maintainer makes the final complexity decision. As a guide:

- **Trivial, 100 points:** a small, clearly scoped change that is easy to verify.
- **Medium, 150 points:** a focused feature or fix with tests.
- **High, 200 points:** a larger feature, integration, or measurable architecture change.
