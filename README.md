# lotbrief

A research-to-paper-portfolio brief for Coinbase-issued tokenized stocks on Base, built for the [Stocks Maxxing Season](https://www.base.org/stocksmaxxing) Agentic Stock Finance track. It reads the [public Tokenized Stocks API](https://docs.base.org/sdks/tokenized-stocks/overview), keeps names that currently publish a fresh NAV/reference value, and writes a 100-unit paper book sized by on-chain supply times that published NAV.

It does not trade, buy, sell, mint, redeem, or connect a wallet. It is not offered to US persons.

![lotbrief](docs/assets/banner-light.png)

**Demo:** https://prafullj0shi.github.io/lotbrief/

## How the book is made

1. List positive-supply tokens from `GET https://api.coinbase.com/v1/tokenized-stocks`. No API key is used.
2. Keep a name only if `nav_price` is present and `nav_price_updated_at` is within 24 hours. Missing or stale values are excluded, not invented. `nav_price` is a published reference value, not a live bid or an execution price.
3. Weight each included name by `total_supply × nav_price`, rounded so the book totals 100.00 paper units. The official multiplier is shown but is not used as a price.

A snapshot taken at 1 December 2026, 1:42 PM IST (Asia/Calcutta) listed 173 positive-supply tokens and 13 with a published NAV. All 13 were within 24 hours. The paper book is led by NVDAc (23.91) and GOOGLc (23.56). 160 names were excluded. See [docs/data/api-evidence.json](docs/data/api-evidence.json).

## How to run

```bash
npm test
node src/cli.js
node src/cli.js --refresh
PORT=8023 npm start
```

The public page hides the book until you confirm you are not a US person and that this is not a trading product. That confirmation is a statement, not a geo-fence.

## Tests

`node --test tests/brief.test.js` reports 3 passed, 0 failed. The suite covers the eligibility gate, weights that sum to 100, exclusion of a missing NAV, and exclusion of a NAV older than 24 hours.

## What this is not

Coinbase tokenized stocks are available only to persons in eligible jurisdictions outside the United States. Official quest rules also say projects that enable trading for US users are not eligible. This repository has no order path. Nothing here is an offer to buy or sell a security, and nothing here is investment advice. No personal funds are required: the agent is read-only.

Submit by posting a public demo video on X that tags [@buildonbase](https://x.com/buildonbase), then complete [the official form](https://docs.google.com/forms/d/1zotYvkeAtDjR2MKk3qNxyNIAfJ_IPQtzTtjNhOAF8js/viewform), by Sunday, 13 December 2026, 5:29 AM IST. Official rules: [base.org/stocksmaxxing/rules](https://www.base.org/stocksmaxxing/rules).

This project was built with AI-assisted coding. Every figure in this README comes from a script in the repository and can be re-run.

## Licence

MIT. See [LICENSE](LICENSE).
