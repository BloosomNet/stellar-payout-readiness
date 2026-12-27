import assert from "node:assert/strict";
import test from "node:test";
import {
  analyzeAccount,
  calculateMinimumBalance,
  checkStellarAddress,
  isValidStellarAddress,
  summarizePayments
} from "../src/stellar.js";

const CIRCLE_ISSUER = "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN";

test("validates a real Stellar public key checksum", () => {
  assert.equal(isValidStellarAddress(CIRCLE_ISSUER), true);
  assert.equal(isValidStellarAddress(`${CIRCLE_ISSUER.slice(0, -1)}A`), false);
  assert.equal(isValidStellarAddress("not-an-address"), false);
});

test("calculates the minimum XLM balance from subentries and sponsorship", () => {
  assert.equal(
    calculateMinimumBalance({ subentry_count: 3, num_sponsoring: 1, num_sponsored: 2 }),
    2
  );
});

test("marks an account ready when reserve and Circle USDC trustline are present", () => {
  const result = analyzeAccount({
    account_id: CIRCLE_ISSUER,
    subentry_count: 1,
    num_sponsoring: 0,
    num_sponsored: 0,
    balances: [
      { asset_type: "native", balance: "2.5000000", selling_liabilities: "0" },
      {
        asset_type: "credit_alphanum4",
        asset_code: "USDC",
        asset_issuer: CIRCLE_ISSUER,
        balance: "3.0000000",
        is_authorized: true
      }
    ]
  });

  assert.equal(result.ready, true);
  assert.equal(result.usdcBalance, 3);
  assert.equal(result.spendableXlm, 1);
  assert.equal(result.score, 100);
  assert.equal(result.assets.length, 2);
});

test("warns about USDC issued by someone other than Circle", () => {
  const result = analyzeAccount({
    account_id: CIRCLE_ISSUER,
    subentry_count: 1,
    balances: [
      { asset_type: "native", balance: "2.0000000" },
      {
        asset_type: "credit_alphanum4",
        asset_code: "USDC",
        asset_issuer: "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",
        balance: "100.0000000",
        is_authorized: true
      }
    ]
  });

  assert.equal(result.ready, false);
  assert.equal(result.otherUsdcCount, 1);
  assert.equal(result.checks.some((check) => check.id === "other-usdc"), true);
});

test("returns a beginner-friendly result for an inactive account", async () => {
  const fetchImpl = async () => ({ status: 404, ok: false });
  const result = await checkStellarAddress(CIRCLE_ISSUER, "mainnet", fetchImpl);
  assert.equal(result.ok, true);
  assert.equal(result.accountActive, false);
  assert.equal(result.ready, false);
});

test("rejects invalid addresses and unknown networks without calling Horizon", async () => {
  let calls = 0;
  const fetchImpl = async () => { calls += 1; throw new Error("should not run"); };
  assert.equal((await checkStellarAddress("bad", "mainnet", fetchImpl)).ok, false);
  assert.equal((await checkStellarAddress(CIRCLE_ISSUER, "devnet", fetchImpl)).ok, false);
  assert.equal(calls, 0);
});

test("marks an unauthorized Circle USDC trustline as not ready", () => {
  const result = analyzeAccount({
    account_id: CIRCLE_ISSUER,
    subentry_count: 1,
    balances: [
      { asset_type: "native", balance: "2.0000000" },
      {
        asset_type: "credit_alphanum4",
        asset_code: "USDC",
        asset_issuer: CIRCLE_ISSUER,
        balance: "0.0000000",
        is_authorized: false
      }
    ]
  });
  assert.equal(result.ready, false);
  assert.equal(result.usdcTrustline, true);
  assert.equal(result.usdcAuthorized, false);
});

test("summarizes Horizon payment records", () => {
  const [payment] = summarizePayments([{
    id: "123",
    type: "payment",
    created_at: "2026-12-27T00:00:00Z",
    from: CIRCLE_ISSUER,
    to: CIRCLE_ISSUER,
    amount: "1.5000000",
    asset_type: "credit_alphanum4",
    asset_code: "USDC",
    asset_issuer: CIRCLE_ISSUER,
    transaction_hash: "abc"
  }]);
  assert.equal(payment.asset, "USDC");
  assert.equal(payment.amount, "1.5000000");
  assert.equal(payment.transactionHash, "abc");
});
