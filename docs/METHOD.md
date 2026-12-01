# Method

1. Call the public Tokenized Stocks API (`GET https://api.coinbase.com/v1/tokenized-stocks`) with no key. Page until `next_page_token` is absent. Exclude zero-supply tokens. Store slim records (no descriptions or icons) and an evidence file for the call.
2. At the snapshot timestamp, keep a name only if `nav_price` is present, positive, and `nav_price_updated_at` is within 24 hours. Do not invent a price for the rest; count them as exclusions.
3. Weight each included name by `total_supply × nav_price`. Round to two decimal places so the book sums to 100.00 paper units. Show the official multiplier, but do not treat it as a price.
4. The public page hides the book until the reader confirms they are not a US person and that this is not a trading product. There is no trade, buy, sell, or wallet-connect path.
