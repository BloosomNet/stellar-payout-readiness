const form = document.querySelector("#check-form");
const result = document.querySelector("#result");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = form.querySelector("button");
  const address = document.querySelector("#address").value.trim();
  const network = document.querySelector("#network").value;
  button.disabled = true;
  result.innerHTML = "<p>Memeriksa data publik Stellar...</p>";

  try {
    const response = await fetch(`/api/check?address=${encodeURIComponent(address)}&network=${network}`);
    const data = await response.json();
    if (!data.ok) throw new Error(data.error ?? "Pemeriksaan gagal.");

    const checks = data.checks.map((check) => `
      <li class="status-${escapeHtml(check.status)}">
        <strong>${escapeHtml(check.label)}</strong><br>
        ${escapeHtml(check.detail)}
      </li>`).join("");
    const balances = data.accountActive ? `
      <p>Saldo XLM: <strong>${data.xlmBalance.toFixed(7)}</strong><br>
      Minimum cadangan: <strong>${data.minimumBalance.toFixed(7)} XLM</strong><br>
      Saldo USDC Circle: <strong>${data.usdcBalance.toFixed(7)}</strong></p>` : "";

    result.innerHTML = `
      <p class="result-title">${data.ready ? "Siap menerima USDC Circle" : "Belum siap menerima USDC Circle"}</p>
      <small>${escapeHtml(data.address)} · ${escapeHtml(data.network)}</small>
      ${balances}
      <ul class="checks">${checks}</ul>`;
  } catch (error) {
    result.innerHTML = `<p class="warning">${escapeHtml(error.message)}</p>`;
  } finally {
    button.disabled = false;
  }
});
