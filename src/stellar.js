export const NETWORKS = {
  mainnet: {
    label: "Mainnet",
    horizonUrl: "https://horizon.stellar.org",
    usdcIssuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN"
  },
  testnet: {
    label: "Testnet",
    horizonUrl: "https://horizon-testnet.stellar.org",
    usdcIssuer: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5"
  }
};

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const ACCOUNT_VERSION_BYTE = 48; // StrKey version byte for a Stellar public key (G...).

function decodeBase32(value) {
  let bits = 0;
  let bitCount = 0;
  const bytes = [];

  for (const character of value) {
    const index = BASE32_ALPHABET.indexOf(character);
    if (index === -1) return null;
    bits = (bits << 5) | index;
    bitCount += 5;
    if (bitCount >= 8) {
      bitCount -= 8;
      bytes.push((bits >>> bitCount) & 0xff);
    }
  }

  return Uint8Array.from(bytes);
}

function crc16Xmodem(bytes) {
  let crc = 0;
  for (const byte of bytes) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

export function isValidStellarAddress(address) {
  if (typeof address !== "string") return false;
  const normalized = address.trim().toUpperCase();
  if (!/^G[A-Z2-7]{55}$/.test(normalized)) return false;

  const decoded = decodeBase32(normalized);
  if (!decoded || decoded.length !== 35) return false;
  if (decoded[0] !== ACCOUNT_VERSION_BYTE) return false;

  const payload = decoded.slice(0, 33);
  const expected = crc16Xmodem(payload);
  const actual = decoded[33] | (decoded[34] << 8);
  return expected === actual;
}

export function calculateMinimumBalance(account, baseReserve = 0.5) {
  const subentries = Number(account?.subentry_count ?? 0);
  const sponsoring = Number(account?.num_sponsoring ?? 0);
  const sponsored = Number(account?.num_sponsored ?? 0);
  return (2 + subentries + sponsoring - sponsored) * baseReserve;
}

function numberValue(value) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function analyzeAccount(account, networkName = "mainnet") {
  const network = NETWORKS[networkName] ?? NETWORKS.mainnet;
  const balances = Array.isArray(account?.balances) ? account.balances : [];
  const native = balances.find((balance) => balance.asset_type === "native");
  const usdc = balances.find(
    (balance) => balance.asset_code === "USDC" && balance.asset_issuer === network.usdcIssuer
  );
  const otherUsdc = balances.filter(
    (balance) => balance.asset_code === "USDC" && balance.asset_issuer !== network.usdcIssuer
  );

  const xlmBalance = numberValue(native?.balance);
  const minimumBalance = calculateMinimumBalance(account);
  const sellingLiabilities = numberValue(native?.selling_liabilities);
  const spendableXlm = Math.max(0, xlmBalance - minimumBalance - sellingLiabilities);
  const trustlineAuthorized = usdc ? usdc.is_authorized !== false : false;

  const checks = [
    {
      id: "account-active",
      label: "Akun Stellar aktif",
      status: "pass",
      detail: "Akun ditemukan di jaringan Stellar."
    },
    {
      id: "xlm-reserve",
      label: "Saldo cadangan XLM",
      status: xlmBalance >= minimumBalance ? "pass" : "fail",
      detail: `Saldo ${xlmBalance.toFixed(7)} XLM, minimum ${minimumBalance.toFixed(7)} XLM.`
    },
    {
      id: "usdc-trustline",
      label: "Trustline USDC Circle",
      status: usdc && trustlineAuthorized ? "pass" : "fail",
      detail: usdc
        ? trustlineAuthorized
          ? "Trustline USDC Circle aktif."
          : "Trustline ada, tetapi belum diizinkan penerbit."
        : "Trustline USDC Circle belum dibuat."
    }
  ];

  if (otherUsdc.length > 0) {
    checks.push({
      id: "other-usdc",
      label: "USDC dari penerbit lain",
      status: "warn",
      detail: "Ada aset bernama USDC dari penerbit selain Circle. Jangan tertukar."
    });
  }

  return {
    ready: checks.every((check) => check.status !== "fail"),
    network: networkName,
    address: account.account_id ?? account.id,
    xlmBalance,
    minimumBalance,
    spendableXlm,
    usdcBalance: usdc ? numberValue(usdc.balance) : 0,
    usdcTrustline: Boolean(usdc),
    usdcAuthorized: trustlineAuthorized,
    otherUsdcCount: otherUsdc.length,
    checks
  };
}

export function summarizePayments(records = []) {
  return records.map((payment) => ({
    id: payment.id,
    type: payment.type,
    createdAt: payment.created_at,
    from: payment.from ?? payment.funder ?? null,
    to: payment.to ?? payment.account ?? null,
    amount: payment.amount ?? payment.starting_balance ?? null,
    asset: payment.asset_type === "native" ? "XLM" : payment.asset_code ?? null,
    issuer: payment.asset_issuer ?? null,
    transactionHash: payment.transaction_hash ?? null
  }));
}

export async function checkStellarAddress(address, networkName = "mainnet", fetchImpl = fetch) {
  const normalized = String(address ?? "").trim().toUpperCase();
  const network = NETWORKS[networkName];

  if (!network) {
    return { ok: false, error: "Jaringan tidak dikenal. Pilih mainnet atau testnet." };
  }
  if (!isValidStellarAddress(normalized)) {
    return { ok: false, error: "Alamat Stellar tidak valid. Periksa lagi 56 karakternya." };
  }

  const accountResponse = await fetchImpl(`${network.horizonUrl}/accounts/${normalized}`);
  if (accountResponse.status === 404) {
    return {
      ok: true,
      ready: false,
      network: networkName,
      address: normalized,
      accountActive: false,
      checks: [
        {
          id: "account-active",
          label: "Akun Stellar aktif",
          status: "fail",
          detail: "Akun belum aktif. Akun baru perlu menerima XLM awal terlebih dahulu."
        }
      ],
      payments: []
    };
  }
  if (!accountResponse.ok) {
    return { ok: false, error: `Horizon mengembalikan status ${accountResponse.status}. Coba lagi nanti.` };
  }

  const account = await accountResponse.json();
  const paymentsResponse = await fetchImpl(
    `${network.horizonUrl}/accounts/${normalized}/payments?order=desc&limit=10`
  );
  const payments = paymentsResponse.ok
    ? summarizePayments((await paymentsResponse.json())?._embedded?.records ?? [])
    : [];

  return {
    ok: true,
    accountActive: true,
    ...analyzeAccount(account, networkName),
    payments
  };
}
