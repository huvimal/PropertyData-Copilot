# PropertyData

Turns Vietnamese property listings into a table: price, area, rooms, address and papers, each with the words it came from. Runs in the browser: listings are never uploaded.

![Listings drawn as a street, with the table below](docs/demo.png)

## What it does

- Reads the many ways people write the same thing: `5tỷ750`, `4m2x15`, `1 trệt 2 lầu`, `SHR`, text without accents
- Marks in the listing where each value was found, and lets you correct it
- Flags likely duplicates, odd prices, and a width and length that do not fit the area
- Draws every listing as a house, as tall as its price per square metre
- Takes pasted text, TXT, CSV or JSON, and saves a CSV

## Results

239 listings written by Gemma 2 9B around facts drawn beforehand, in six styles. The rules were written on listings by a different model about other districts and streets, then frozen.

| Field | Right |
| --- | ---: |
| Sale or rent | 100.0% |
| Bedrooms | 99.4% |
| Area | 99.1% |
| Width, length | 98.3% |
| District | 96.2% |
| Price | 94.1% |
| Floors | 86.5% |
| Street | 86.4% |
| Direction | 85.7% |
| **All 14 fields** | **95.8%** |

- **These are written listings, not real ones.** Real posts are protected by the sites that publish them, so the result says how the app handles styles and abbreviations, not a whole market.
- **Streets are the weak spot.** Without the word "đường", a street looks like any other name.
- Two thirds of the mistakes are empty fields, which are easy to see. The other 35 of 2,495 values were wrong.
- The test showed five bugs. With them fixed, the same listings score 96.8%, which is no longer a blind result.

[Full report, with every remaining mistake](reports/benchmark.md)

## How it works

```mermaid
flowchart LR
    A[Listings] --> B[Split and strip accents]
    B --> C[Find amounts, sizes and counts]
    B --> D[Look up districts and cities]
    C --> E[Score candidates: total, per m², deposit, fee]
    D --> F[Street: the name left over]
    E --> G[Table]
    F --> G
    G --> H[Compare listings: duplicates, odd prices]
```

- **Rules, not a model.** Reading a listing takes under a millisecond, and every value points back to its place in the text.
- **Not every amount is the price.** Deposits, fees, current rent and prices per square metre are told apart by the words around them.
- **Accents are stripped one letter for one letter**, so a match in the plain text marks the right letters in the original.

## Limits

- Districts carry their names from before the 2025 mergers, as listings still do.
- A typing mistake in a listing stays one: "82 tỷ" for 8.2 is flagged only when it stands out from the others.
- It reads text only. Facts that appear only in photos are lost.

## Run it

Needs Node 22:

```bash
npm install
npm run dev
```

Checks: `npm test`, `npm run bench`, and `npm run build && npm run e2e`.

The site is static. To publish it on GitHub Pages, open Settings > Pages and set Source to GitHub Actions.

## The earlier version

[`python/`](python) holds the first prototype, which used a hosted model.
