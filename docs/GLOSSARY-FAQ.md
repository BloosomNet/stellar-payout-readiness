# Stellar Glossary & Payout FAQ

Plain-English definitions and troubleshooting for common Stellar payout issues. See [PAYOUT-GUIDE.md](PAYOUT-GUIDE.md) for the step-by-step checklist.

## Glossary

- **Trustline**: An explicit opt-in on your Stellar account that lets it hold a specific asset (such as Circle USDC). Without a matching trustline, direct payments in that asset fail or become claimable balances. See [Create the Circle USDC trustline](PAYOUT-GUIDE.md#3-create-the-circle-usdc-trustline).
- **Reserve**: The minimum XLM balance a Stellar account must hold to stay active and pay for subentries like trustlines or offers. See [Keep the XLM reserve](PAYOUT-GUIDE.md#2-keep-the-xlm-reserve).
- **Issuer**: The Stellar account that creates and backs a non-native asset. Always match both the asset code (`USDC`) and the issuer address, not the code alone.
- **Memo**: An optional text, ID, or hash attached to a transaction. Exchanges and custodial services often use a shared deposit address and rely on the memo to credit your account. See [Check memo and minimum deposit](PAYOUT-GUIDE.md#5-check-memo-and-minimum-deposit).
- **Claimable balance**: A pending Stellar balance created when a sender sends an asset that the recipient cannot immediately receive (for example, when a trustline is missing). The recipient must claim it after adding the required trustline.

## Payout FAQ

### Why did a payout fail with a missing trustline?
Your Stellar account has not opted in to hold that asset+issuer pair yet. Add the trustline for the exact asset code and issuer in your wallet (making sure you have enough XLM reserve to cover the new subentry) before retrying or claiming.

### What happens if I select the wrong network?
USDC on Stellar is separate from USDC on Ethereum, Solana, Base, or other chains. Sending to an address on the wrong network can delay or permanently lose funds, so always confirm both the sender and receiver are on Stellar (`Public` vs `Testnet`). See [Confirm the network](PAYOUT-GUIDE.md#4-confirm-the-network).

### What if a memo was missing on an exchange deposit?
If an exchange deposit page required a memo and it was omitted or mistyped, the funds reach the exchange's shared address without routing to your user balance. Contact the receiving platform's support with the transaction hash so they can investigate manual recovery.

### Why is a new account shown as inactive?
A Stellar address does not exist on the ledger until it is funded with at least the base XLM reserve. Send an initial XLM funding transaction first before adding trustlines or receiving issued assets. See [Activate the account](PAYOUT-GUIDE.md#1-activate-the-account).
