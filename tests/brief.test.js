"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { buildBrief, exclusionReason, notional } = require("../src/brief");

const root = path.join(__dirname, "..");
const pack = JSON.parse(fs.readFileSync(path.join(root, "docs/data/tokens.json"), "utf8"));
const evidence = JSON.parse(fs.readFileSync(path.join(root, "docs/data/api-evidence.json"), "utf8"));
const nowMs = Date.parse(pack.fetched_at);

describe("lotbrief", () => {
  it("blocks the paper book unless eligibility is confirmed", () => {
    const blocked = buildBrief(pack.tokens, { eligible: false, nowMs });
    assert.equal(blocked.blocked, true);
    assert.equal(blocked.lines.length, 0);
    assert.match(blocked.reason, /US persons/);
  });

  it("sizes a 100-unit paper book from fresh NAVs and excludes the rest", () => {
    const brief = buildBrief(pack.tokens, { eligible: true, nowMs });
    assert.equal(brief.blocked, false);
    assert.equal(brief.universe, evidence.positive_supply_tokens);
    assert.equal(brief.universe, 173);
    assert.ok(brief.included >= 1);
    assert.equal(brief.included + brief.excluded, brief.universe);
    const sum = brief.lines.reduce((a, l) => a + l.weightPct, 0);
    assert.ok(Math.abs(sum - 100) < 1e-9, "weights sum to " + sum);
    assert.equal(brief.lines[0].symbol, "NVDAc");
    const sndk = brief.lines.find((l) => l.symbol === "SNDKc");
    assert.ok(sndk, "SNDKc has a published NAV in this snapshot");
    assert.equal(sndk.multiplier, 8);
    const hims = pack.tokens.find((t) => t.symbol === "HIMSc");
    assert.ok(hims);
    assert.equal(exclusionReason(hims, nowMs), "no published nav_price");
    assert.ok(brief.exclusions.some((e) => e.symbol === "HIMSc"));
    const nvda = pack.tokens.find((t) => t.symbol === "NVDAc");
    assert.ok(Math.abs(notional(nvda) - nvda.total_supply * nvda.nav_price) < 1e-6);
  });

  it("drops a NAV older than 24 hours and does not invent a price", () => {
    const stale = {
      symbol: "FAKEc",
      name: "Fake",
      contract_address: "0x0000000000000000000000000000000000000001",
      total_supply: 100,
      multiplier: 1,
      nav_price: 10,
      nav_price_updated_at: new Date(nowMs - 25 * 60 * 60 * 1000).toISOString(),
    };
    assert.equal(exclusionReason(stale, nowMs), "nav_price older than 24 hours");
    const brief = buildBrief([stale], { eligible: true, nowMs });
    assert.equal(brief.included, 0);
    assert.equal(brief.lines.length, 0);
  });
});
