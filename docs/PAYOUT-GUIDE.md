# Stellar payout guide for beginners

## 1. Activate the account

A new Stellar address is inactive until it receives an initial XLM balance. Store the seed phrase offline and never share it with anyone, including someone claiming to be support staff.

## 2. Keep the XLM reserve

Stellar requires a minimum XLM balance. Trustlines and other account entries can raise that minimum. Do not empty the XLM balance while the account is still in use.

## 3. Create the Circle USDC trustline

USDC on Stellar is issued by Circle. The asset code alone is not enough. Match both `USDC` and the issuer address.

Circle USDC issuer on Stellar mainnet:

`GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN`

## 4. Confirm the network

USDC exists on many networks. Stellar USDC is not interchangeable with USDC on Ethereum, Solana, Base, or BNB Smart Chain. Selecting the wrong network can delay or permanently lose a transfer.

## 5. Check memo and minimum deposit

Some exchanges use a shared deposit address and identify users with a memo or tag. When the deposit page provides one, include it exactly as shown. Also confirm the minimum deposit before sending.

## 6. Send a test amount

For a new destination, send a small amount that still meets the minimum deposit. Wait until it arrives before sending the remainder.

## Final checklist

- [ ] Destination address is correct
- [ ] Network is Stellar
- [ ] Asset is USDC
- [ ] Issuer is Circle
- [ ] Destination trustline is active
- [ ] Memo or tag is included when required
- [ ] Amount meets the minimum deposit
- [ ] Fees and XLM reserve have been considered
