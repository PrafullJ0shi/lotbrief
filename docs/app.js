import { buildBrief } from "./brief.js";

const gateEl = document.getElementById("eligible");
const statusEl = document.getElementById("status");
const bookEl = document.getElementById("book");
const blockedEl = document.getElementById("blocked");
const countsEl = document.getElementById("counts");

let pack = null;

function fmtPct(n) { return n.toFixed(2) + "%"; }
function fmtNum(n, d = 2) { return Number(n).toLocaleString("en-GB", { maximumFractionDigits: d, minimumFractionDigits: 0 }); }
function formatIst(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Calcutta",
    year: "numeric", month: "short", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: true,
  }).format(d) + " IST";
}

function render() {
  if (!pack) return;
  const nowMs = Date.parse(pack.fetched_at);
  const brief = buildBrief(pack.tokens, { eligible: gateEl.checked, nowMs });
  bookEl.replaceChildren();
  if (brief.blocked) {
    blockedEl.hidden = false;
    countsEl.textContent = "";
    statusEl.textContent = brief.reason;
    return;
  }
  blockedEl.hidden = true;
  statusEl.textContent = "Paper book as of " + (pack.fetched_at_ist || formatIst(brief.asOf)) + ". This is a map of published reference data, not a recommendation and not a trade.";
  countsEl.textContent = brief.included + " names with a NAV published in the previous 24 hours, out of " + brief.universe + " positive-supply tokens in the snapshot. " + brief.excluded + " names were excluded, mostly for a missing nav_price. Weights sum to 100.00 paper units.";
  const table = document.createElement("table");
  const head = document.createElement("thead");
  const hr = document.createElement("tr");
  for (const label of ["#", "Symbol", "Name", "Weight", "Published NAV", "NAV as of", "On-chain supply", "Multiplier"]) {
    const th = document.createElement("th");
    th.textContent = label;
    hr.append(th);
  }
  head.append(hr);
  const body = document.createElement("tbody");
  for (const line of brief.lines) {
    const tr = document.createElement("tr");
    const cells = [
      String(line.rank),
      line.symbol,
      line.name,
      fmtPct(line.weightPct),
      fmtNum(line.nav_price, 4),
      formatIst(line.nav_price_updated_at),
      fmtNum(line.total_supply, 4),
      fmtNum(line.multiplier, 6),
    ];
    cells.forEach((c, i) => {
      const td = document.createElement("td");
      td.textContent = c;
      if (i === 1 || i >= 3) td.className = "mono";
      tr.append(td);
    });
    body.append(tr);
  }
  table.append(head, body);
  bookEl.append(table);
}

gateEl.addEventListener("change", render);

Promise.all([
  fetch("./data/tokens.json").then((r) => r.json()),
  fetch("./data/api-evidence.json").then((r) => r.json()),
]).then(([tokens, evidence]) => {
  pack = tokens;
  const ev = document.getElementById("evidence");
  ev.textContent = "Live list call: GET " + evidence.url + " returned HTTP " + evidence.http_status + " at " + evidence.fetched_at_ist + " (" + evidence.positive_supply_tokens + " positive-supply tokens, " + evidence.with_nav_price + " with a published nav_price). No API key is used.";
  render();
}).catch((err) => { statusEl.textContent = err.message; });
