// Sample audit credit data. Replace with a real data source when available.
const auditCreditData = {
  available: 1250,
  entries: [
    { date: "2026-06-30", description: "Monthly audit allowance", amount: 500 },
    { date: "2026-06-28", description: "Compliance review credit", amount: 250 },
    { date: "2026-06-22", description: "Security audit adjustment", amount: -100 },
    { date: "2026-06-15", description: "Onboarding bonus", amount: 600 },
  ],
};

const overlay = document.getElementById("audit-credit-overlay");
const openBtn = document.getElementById("open-audit-credit");
const closeBtn = document.getElementById("close-audit-credit");
const closeFooterBtn = document.getElementById("close-audit-credit-footer");
const amountEl = document.getElementById("audit-credit-amount");
const entriesEl = document.getElementById("audit-credit-entries");

function formatAmount(value) {
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString()}`;
}

function renderAuditCredit() {
  amountEl.textContent = formatAmount(auditCreditData.available);
  entriesEl.innerHTML = "";

  auditCreditData.entries.forEach((entry) => {
    const row = document.createElement("tr");

    const dateCell = document.createElement("td");
    dateCell.textContent = entry.date;

    const descCell = document.createElement("td");
    descCell.textContent = entry.description;

    const amountCell = document.createElement("td");
    amountCell.className = "num";
    amountCell.textContent = formatAmount(entry.amount);

    row.append(dateCell, descCell, amountCell);
    entriesEl.appendChild(row);
  });
}

function openAuditCredit() {
  renderAuditCredit();
  overlay.hidden = false;
  closeBtn.focus();
}

function closeAuditCredit() {
  overlay.hidden = true;
  openBtn.focus();
}

openBtn.addEventListener("click", openAuditCredit);
closeBtn.addEventListener("click", closeAuditCredit);
closeFooterBtn.addEventListener("click", closeAuditCredit);

overlay.addEventListener("click", (event) => {
  if (event.target === overlay) {
    closeAuditCredit();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !overlay.hidden) {
    closeAuditCredit();
  }
});
