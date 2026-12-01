"use strict";

const STALE_MS = 24 * 60 * 60 * 1000;
const API = "https://api.coinbase.com/v1/tokenized-stocks";

function asNumber(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseTime(iso) {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : null;
}

function navAgeMs(token, nowMs) {
  const t = parseTime(token && token.nav_price_updated_at);
  if (t == null) return null;
  return nowMs - t;
}

function exclusionReason(token, nowMs, staleMs = STALE_MS) {
  const nav = asNumber(token && token.nav_price);
  if (nav == null || nav <= 0) return "no published nav_price";
  const age = navAgeMs(token, nowMs);
  if (age == null) return "nav_price_updated_at missing";
  if (age > staleMs) return "nav_price older than 24 hours";
  const supply = asNumber(token && token.total_supply);
  if (supply == null || supply <= 0) return "no positive total_supply";
  return null;
}

function notional(token) {
  return asNumber(token.total_supply) * asNumber(token.nav_price);
}

function roundPct(parts) {
  // parts are ratios that sum to 1. Return percentages that sum to 100.00,
  // giving any residual hundredth to the largest line.
  const raw = parts.map((p) => Math.floor(p * 10000 + 1e-9));
  let used = raw.reduce((a, b) => a + b, 0);
  const target = 10000;
  while (used < target) {
    let i = 0;
    for (let j = 1; j < parts.length; j++) if (parts[j] > parts[i]) i = j;
    raw[i] += 1;
    used += 1;
  }
  return raw.map((n) => n / 100);
}

function buildBrief(tokens, options = {}) {
  const nowMs = options.nowMs != null ? options.nowMs : Date.now();
  const staleMs = options.staleMs != null ? options.staleMs : STALE_MS;
  if (!options.eligible) {
    return {
      blocked: true,
      reason: "This brief is not offered to US persons, and it is not a trading product. Confirm eligibility to view the paper book.",
      asOf: new Date(nowMs).toISOString(),
      lines: [],
    };
  }
  const excluded = [];
  const kept = [];
  for (const token of tokens || []) {
    const why = exclusionReason(token, nowMs, staleMs);
    if (why) excluded.push({ symbol: token.symbol, reason: why });
    else kept.push(token);
  }
  kept.sort((a, b) => notional(b) - notional(a));
  const notionals = kept.map(notional);
  const total = notionals.reduce((a, b) => a + b, 0);
  const weights = total > 0 ? roundPct(notionals.map((n) => n / total)) : [];
  const lines = kept.map((token, i) => ({
    rank: i + 1,
    symbol: token.symbol,
    name: token.name,
    contract_address: token.contract_address,
    isin: token.isin || null,
    total_supply: asNumber(token.total_supply),
    multiplier: asNumber(token.multiplier),
    nav_price: asNumber(token.nav_price),
    nav_price_updated_at: token.nav_price_updated_at,
    notional: notionals[i],
    weightPct: weights[i],
  }));
  return {
    blocked: false,
    asOf: new Date(nowMs).toISOString(),
    universe: (tokens || []).length,
    included: lines.length,
    excluded: excluded.length,
    exclusions: excluded,
    totalNotional: total,
    unit: "100 paper units, weighted by total_supply × published nav_price",
    disclaimer: "This is a paper map of published reference data. It is not investment advice, not a recommendation, and not an offer to buy or sell. nav_price is not a live bid or an execution price. Coinbase tokenized stocks are available only to persons in eligible jurisdictions outside the United States.",
    lines,
  };
}

module.exports = { STALE_MS, API, asNumber, exclusionReason, notional, buildBrief, roundPct };
