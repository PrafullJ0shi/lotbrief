# lotbrief — design

## What it is

lotbrief is a research-to-paper-portfolio agent for Coinbase-issued tokenized stocks on Base. It reads the public Tokenized Stocks API, keeps only names that currently publish a fresh NAV/reference value, and writes a 100-unit paper brief sized by on-chain token supply times that published NAV. It does not trade, execute, mint, redeem, or custody anything.

The entry is for the Stocks Maxxing Season Agentic Stock Finance track.

## Colour and type

- Paper `#F6F2EA`, ink `#1A1916`, muted `#5E5A52`, line `#D9D3C7`.
- One accent: `#5C3A14`, with a darker companion `#C4A078` on the dark banner only.
- Display: Gabarito. Body: Atkinson Hyperlegible. IBM Plex Mono only for addresses and figures.
- No gradients, no glows, no emoji.

## Honesty and eligibility

- Coinbase tokenized stocks are available only to persons in eligible jurisdictions outside the United States. This product is not offered to US persons. Projects that enable trading for US users are not eligible for this quest, so this agent has no trade, buy, sell, or wallet-connect path.
- The paper brief is a map of published reference data, not investment advice and not a recommendation to buy or sell.
- `nav_price` is used only when it is present and not older than 24 hours at the time of the brief. Missing or stale NAVs are excluded and counted, not invented.
- A residency declaration on the page is a statement, not a legal geo-fence.
- Do not spend personal funds. This agent is read-only and needs no gas.
