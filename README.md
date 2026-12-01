<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.png">
    <img alt="lotbrief: a paper brief of tokenized stocks on Base" src="docs/assets/banner-light.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-5C3A14"></a>
  <img alt="Node.js 18+" src="https://img.shields.io/badge/node-18%2B-5C3A14">
  <img alt="Base: tokenized stocks" src="https://img.shields.io/badge/Base-tokenized%20stocks-5C3A14">
  <img alt="Tests: 3 passed" src="https://img.shields.io/badge/node%20--test-3%20passed-5C3A14">
  <img alt="Read-only: no trading" src="https://img.shields.io/badge/read--only-no%20trading-5C3A14">
</p>

# lotbrief: a research brief and paper portfolio for tokenized stocks on Base

**lotbrief** reads the public Coinbase [Tokenized Stocks API](https://docs.base.org/sdks/tokenized-stocks/overview)
for stock tokens issued on [Base](https://base.org), keeps only the names that publish a fresh
NAV reference value, and writes a 100-unit paper portfolio weighted by on-chain supply times
that NAV. It is a read-only Node.js research agent and web page: it does not trade, connect a
wallet, mint or redeem, and needs no API key.

**Live demo:** [prafullj0shi.github.io/lotbrief](https://prafullj0shi.github.io/lotbrief/)

![The lotbrief page: a paper book led by NVDAc and GOOGLc](docs/assets/demo.png)

## What it does

- Lists every tokenized stock with a positive on-chain supply from
  `GET https://api.coinbase.com/v1/tokenized-stocks`.
- Keeps a name only if `nav_price` is present and was updated within the last 24 hours. Missing
  or stale values are excluded and listed with the reason, never filled in.
- Weights each kept name by `total_supply × nav_price` and rounds the book to 100.00 paper units.
- Saves the API call as evidence (time, HTTP status, counts).

## Why it matters

Tokenized stocks on-chain are new, and it is easy to mistake a reference value for a tradable
price. A brief that shows which names actually publish a recent value, and how much supply is
behind each, is a careful first look before anyone builds on them.

## Status

Version 0.1.0. What is true today ([full results](docs/RESULTS.md)):

- `npm test` reports **3 passed, 0 failed**: the eligibility gate, weights that sum to 100, and
  exclusion of a missing or an older-than-24-hours NAV.
- A live call on 1 December 2026 at 1:42 PM IST returned HTTP 200: **173 positive-supply
  tokens, 13 with a published NAV**, all within 24 hours. 160 names were excluded, almost all
  for a missing `nav_price`.
- The paper book is led by **NVDAc (23.91 units)**, **GOOGLc (23.56)** and **METAc (12.39)**.
  Evidence: [docs/data/api-evidence.json](docs/data/api-evidence.json).

## Quick start (Windows)

You need [Node.js 18+](https://nodejs.org) and [Git](https://git-scm.com). There are no npm
dependencies. In PowerShell:

```powershell
git clone https://github.com/PrafullJ0shi/lotbrief
cd lotbrief
node src/cli.js
npm start
```

Open http://localhost:8023 for the page. The same commands work on macOS and Linux.

## Usage

```powershell
node src/cli.js             # brief from the committed snapshot, as JSON
node src/cli.js --refresh   # call the public API again and rebuild the snapshot
```

Each entry in `lines` has the symbol, name, contract address, ISIN, supply, NAV, NAV time and
weight. The first one from the committed snapshot (trimmed):

```json
{ "rank": 1, "symbol": "NVDAc", "name": "NVIDIA Corporation", "isin": "US67066G1040",
  "total_supply": 73172.73813562, "nav_price": 152.81142817,
  "nav_price_updated_at": "2026-12-01T07:50:05Z", "weightPct": 23.91 }
```

The page asks you to confirm that you are not a US person and that this is not a trading
product before it shows the book. That is a statement, not a geo-fence.

## How it works

```mermaid
flowchart LR
  A["Coinbase Tokenized Stocks API<br/>173 tokens"] --> B{"nav_price present<br/>and under 24 h old?"}
  B -->|no: 160| X["excluded, with reason"]
  B -->|yes: 13| C["weight = supply × NAV"]
  C --> D["100.00 paper units"]
```

The API's multiplier is shown but never used as a price. Details:
[docs/METHOD.md](docs/METHOD.md).

## Tests

```powershell
npm test
```

Result on 1 December 2026: 3 passed, 0 failed.

## Project structure

```text
src/brief.js            filter and weighting
src/cli.js              brief and --refresh
docs/index.html         web page (app.js, brief.js, style.css)
docs/data/tokens.json   API snapshot
docs/data/api-evidence.json  record of the live call
docs/*.md               method, results, roadmap
tests/brief.test.js     Node test runner suite
```

## Documentation

[Method](docs/METHOD.md) · [Results](docs/RESULTS.md) · [Roadmap](docs/ROADMAP.md) ·
[Changelog](CHANGELOG.md) · [Design notes](DESIGN.md)

## Roadmap

- Refresh the snapshot before each new demo so NAV ages stay accurate.
- Show the prospectus links the API already publishes, as reference documents.
- No trade, swap or order path will be added.

## Limits

- `nav_price` is a published reference value, not a live bid or an execution price.
- Only 13 of 173 tokens had a NAV at the time of the snapshot, so the book is concentrated.
- Coinbase tokenized stocks are available only in eligible jurisdictions outside the United
  States. Nothing here is an offer to buy or sell a security or investment advice.

## Credits

Data from the public Coinbase Tokenized Stocks API. Fonts: Gabarito, Atkinson Hyperlegible and
IBM Plex Mono (SIL Open Font License). This project was built with AI-assisted coding. Every
figure in this README comes from a script or a recorded API call in this repository and can be
re-run.

## Licence

MIT. See [LICENSE](LICENSE).
