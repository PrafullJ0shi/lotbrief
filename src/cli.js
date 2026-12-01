#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { API, buildBrief } = require("./brief");

const root = path.join(__dirname, "..");
const dataPath = path.join(root, "docs/data/tokens.json");
const evidencePath = path.join(root, "docs/data/api-evidence.json");

async function fetchTokens() {
  const tokens = [];
  let page = null;
  let pages = 0;
  do {
    const url = new URL(API);
    url.searchParams.set("page_size", "200");
    url.searchParams.set("include_zero_supply", "false");
    if (page) url.searchParams.set("page_token", page);
    const res = await fetch(url, {
      headers: { "User-Agent": "lotbrief/0.1.0 (+https://github.com/PrafullJ0shi/lotbrief)", Accept: "application/json" },
    });
    if (!res.ok) throw new Error("tokenized-stocks HTTP " + res.status);
    const body = await res.json();
    tokens.push(...(body.tokens || []));
    page = body.next_page_token || null;
    pages += 1;
  } while (page && pages < 20);
  return { tokens, pages };
}

function slim(token) {
  return {
    contract_address: token.contract_address,
    symbol: token.symbol,
    name: token.name,
    decimals: token.decimals,
    total_supply: token.total_supply,
    multiplier: token.multiplier,
    nav_price: token.nav_price,
    nav_price_updated_at: token.nav_price_updated_at,
    isin: token.isin,
    adgm_isin: token.adgm_isin,
    first_mint_date: token.first_mint_date,
  };
}

async function refresh() {
  const { tokens, pages } = await fetchTokens();
  const now = new Date();
  const slimmed = tokens.map(slim);
  const payload = {
    source: API + "?page_size=200&include_zero_supply=false",
    fetched_at: now.toISOString(),
    fetched_at_ist: now.toLocaleString("en-GB", { timeZone: "Asia/Calcutta" }) + " IST (Asia/Calcutta)",
    note: "Slim public records only. Descriptions and icon URLs were dropped. Presence in this list does not imply trading availability or eligibility.",
    tokens: slimmed,
  };
  fs.writeFileSync(dataPath, JSON.stringify(payload, null, 2) + "\n");
  const evidence = {
    url: payload.source,
    method: "GET",
    api_key: "none — public, read-only API",
    fetched_at: payload.fetched_at,
    fetched_at_ist: payload.fetched_at_ist,
    http_status: 200,
    pages,
    positive_supply_tokens: slimmed.length,
    with_nav_price: slimmed.filter((t) => t.nav_price != null).length,
    note: "No API key is required. nav_price is a published reference value, not a live bid or an execution price.",
  };
  fs.writeFileSync(evidencePath, JSON.stringify(evidence, null, 2) + "\n");
  return payload;
}

async function main() {
  const args = process.argv.slice(2);
  let pack;
  if (args.includes("--refresh")) pack = await refresh();
  else pack = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  const nowMs = Date.parse(pack.fetched_at) || Date.now();
  const brief = buildBrief(pack.tokens, { eligible: !args.includes("--blocked"), nowMs });
  process.stdout.write(JSON.stringify(brief, null, 2) + "\n");
}

main().catch((err) => {
  process.stderr.write(String(err && err.stack ? err.stack : err) + "\n");
  process.exit(1);
});
