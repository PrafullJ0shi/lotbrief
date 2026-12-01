// Browser copy of the paper-book rules in src/brief.js. Keep the two in step.

export const STALE_HOURS = 24;

export function asNumber(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function exclusionReason(token, nowMs, staleMs = STALE_HOURS * 60 * 60 * 1000) {
  const nav = asNumber(token && token.nav_price);
  if (nav == null || nav <= 0) return "no published nav_price";
  const t = Date.parse(token.nav_price_updated_at);
  if (!Number.isFinite(t)) return "nav_price_updated_at missing";
  if (nowMs - t > staleMs) return "nav_price older than 24 hours";
  const supply = asNumber(token && token.total_supply);
  if (supply == null || supply <= 0) return "no positive total_supply";
  return null;
}

export function notional(token) {
  return asNumber(token.total_supply) * asNumber(token.nav_price);
}

export function roundPct(parts) {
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

export function buildBrief(tokens, options = {}) {
  const nowMs = options.nowMs != null ? options.nowMs : Date.now();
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
    const why = exclusionReason(token, nowMs, options.staleMs);
    if (why) excluded.push({ symbol: token.symbol, reason: why });
    else kept.push(token);
  }
  kept.sort((a, b) => notional(b) - notional(a));
  const notionals = kept.map(notional);
  const total = notionals.reduce((a, b) => a + b, 0);
  const weights = total > 0 ? roundPct(notionals.map((n) => n / total)) : [];
  return {
    blocked: false,
    asOf: new Date(nowMs).toISOString(),
    universe: (tokens || []).length,
    included: kept.length,
    excluded: excluded.length,
    exclusions: excluded,
    totalNotional: total,
    unit: "100 paper units, weighted by total_supply × published nav_price",
    lines: kept.map((token, i) => ({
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
    })),
  };
}

