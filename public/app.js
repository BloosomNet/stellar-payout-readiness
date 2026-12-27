const form = document.querySelector("#check-form");
const result = document.querySelector("#result");
const addressInput = document.querySelector("#address");
const networkInput = document.querySelector("#network");
let latestResult = null;

const savedTheme = localStorage.getItem("stellar-readiness-theme");
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
document.querySelector("#theme-toggle").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("stellar-readiness-theme", next);
});

const networkButton = document.querySelector("#network-button");
const networkButtonLabel = document.querySelector("#network-button-label");
const networkMenu = document.querySelector("#network-menu");

function setNetworkMenu(open) {
  networkMenu.hidden = !open;
  networkButton.setAttribute("aria-expanded", String(open));
  networkButton.classList.toggle("open", open);
}

function setNetwork(network) {
  networkInput.value = network;
  networkButtonLabel.textContent = network === "mainnet" ? "Mainnet" : "Testnet";
  document.querySelectorAll(".network-option").forEach((option) => {
    const active = option.dataset.network === network;
    option.classList.toggle("active", active);
    option.setAttribute("aria-selected", String(active));
  });
}

networkButton.addEventListener("click", () => {
  setNetworkMenu(networkMenu.hidden);
});

document.querySelectorAll(".network-option").forEach((option) => {
  option.addEventListener("click", () => {
    setNetwork(option.dataset.network);
    setNetworkMenu(false);
    networkButton.focus();
  });
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".network-select")) setNetworkMenu(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setNetworkMenu(false);
    networkButton.focus();
  }
});

document.querySelector("#sample-button").addEventListener("click", () => {
  addressInput.value = "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN";
  setNetwork("mainnet");
  form.requestSubmit();
});

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function formatAmount(value) {
  return Number(value ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 7
  });
}

function download(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function renderResult(data) {
  const checks = data.checks.map((check) => `
    <li class="status-${escapeHtml(check.status)}">
      <strong>${escapeHtml(check.label)}</strong><br>${escapeHtml(check.detail)}
    </li>`).join("");
  const nextSteps = data.nextSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join("");
  const metrics = data.accountActive ? `
    <div class="metrics">
      <div class="metric"><span>XLM balance</span><strong>${formatAmount(data.xlmBalance)}</strong></div>
      <div class="metric"><span>Minimum reserve</span><strong>${formatAmount(data.minimumBalance)} XLM</strong></div>
      <div class="metric"><span>Spendable XLM</span><strong>${formatAmount(data.spendableXlm)}</strong></div>
      <div class="metric"><span>Circle USDC</span><strong>${formatAmount(data.usdcBalance)}</strong></div>
      <div class="metric"><span>Subentries</span><strong>${data.subentryCount}</strong></div>
      <div class="metric"><span>Claimable balances</span><strong>${data.claimableBalances.length}</strong></div>
    </div>` : "";
  const assets = data.assets?.length ? `
    <h3>Assets and trustlines</h3>
    <div class="table-wrap"><table>
      <thead><tr><th>Asset</th><th>Balance</th><th>Issuer</th><th>Authorized</th></tr></thead>
      <tbody>${data.assets.map((asset) => `<tr>
        <td><strong>${escapeHtml(asset.code)}</strong></td>
        <td>${formatAmount(asset.balance)}</td>
        <td><small>${escapeHtml(asset.issuer ?? "Native asset")}</small></td>
        <td>${asset.authorized ? "Yes" : "No"}</td>
      </tr>`).join("")}</tbody>
    </table></div>` : "";
  const payments = data.payments?.length ? `
    <h3>Recent payments</h3>
    <div class="table-wrap"><table>
      <thead><tr><th>Date</th><th>Type</th><th>Amount</th><th>Asset</th><th>Counterparty</th></tr></thead>
      <tbody>${data.payments.map((payment) => `<tr>
        <td>${escapeHtml(new Date(payment.createdAt).toLocaleString())}</td>
        <td>${escapeHtml(payment.type)}</td>
        <td>${escapeHtml(payment.amount ?? "-")}</td>
        <td>${escapeHtml(payment.asset ?? "-")}</td>
        <td><small>${escapeHtml(payment.from === data.address ? payment.to : payment.from)}</small></td>
      </tr>`).join("")}</tbody>
    </table></div>` : "<h3>Recent payments</h3><p class=\"muted\">No recent payments returned by Horizon.</p>";

  result.innerHTML = `
    <div class="result-head">
      <div>
        <p class="result-title">${data.ready ? "Ready to receive Circle USDC" : "Not ready to receive Circle USDC"}</p>
        <small>${escapeHtml(data.address)} · ${escapeHtml(data.network)}</small>
      </div>
      <div class="score"><strong data-score="${data.score}">0%</strong><span>readiness</span></div>
    </div>
    ${metrics}
    <h3>Checks</h3>
    <ul class="checks">${checks}</ul>
    <h3>Next steps</h3>
    <ol>${nextSteps}</ol>
    ${assets}
    ${payments}
    <div class="actions">
      <button type="button" id="copy-summary">Copy summary</button>
      <button type="button" id="export-json">Export JSON</button>
      <button type="button" id="export-csv">Export payments CSV</button>
    </div>`;

  const scoreElement = document.querySelector("[data-score]");
  const targetScore = Number(scoreElement.dataset.score);
  const startedAt = performance.now();
  const animateScore = (now) => {
    const progress = Math.min(1, (now - startedAt) / 750);
    const eased = 1 - Math.pow(1 - progress, 3);
    scoreElement.textContent = `${Math.round(targetScore * eased)}%`;
    if (progress < 1) requestAnimationFrame(animateScore);
  };
  requestAnimationFrame(animateScore);

  document.querySelector("#copy-summary").addEventListener("click", async () => {
    const summary = `${data.ready ? "Ready" : "Not ready"} to receive Circle USDC on Stellar ${data.network}: ${data.address} (${data.score}% readiness)`;
    await navigator.clipboard.writeText(summary);
  });
  document.querySelector("#export-json").addEventListener("click", () => {
    download("stellar-readiness.json", JSON.stringify(data, null, 2), "application/json");
  });
  document.querySelector("#export-csv").addEventListener("click", () => {
    const rows = [["date", "type", "amount", "asset", "from", "to", "transaction_hash"]];
    for (const payment of data.payments ?? []) {
      rows.push([payment.createdAt, payment.type, payment.amount, payment.asset, payment.from, payment.to, payment.transactionHash]);
    }
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    download("stellar-payments.csv", csv, "text/csv");
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  result.innerHTML = "<p>Checking public Stellar data...</p>";
  try {
    const response = await fetch(
      `/api/check?address=${encodeURIComponent(addressInput.value.trim())}&network=${networkInput.value}`
    );
    const data = await response.json();
    if (!data.ok) throw new Error(data.error ?? "The check failed.");
    latestResult = data;
    renderResult(data);
  } catch (error) {
    result.innerHTML = `<p class="warning">${escapeHtml(error.message)}</p>`;
  } finally {
    button.disabled = false;
  }
});
