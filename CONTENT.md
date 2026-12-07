# Then vs Now – content status

All content lives in `then-vs-now/js/items.js`. After any change: `python tools/make_schedule.py --report`.

## Status (fact-checked 4 Dec 2026)
- **71 items, 171 fair rounds** (104 "more", 67 "less"); 1 item-year left out as a coin-flip (cinema ticket 1985).
  Schedule: puzzles #1–#90, rebuilt after the fact-check. 15 more BLS items were added the same day (steaks,
  chicken, wine, strawberries, diesel, heating oil and others), then 4 from other yearly series: postcard
  postage (USPS), Medicare Part B premium (SSA), the Twelve Days of Christmas gifts (PNC Christmas Price Index)
  and Thanksgiving dinner for ten (American Farm Bureau).
- Every item has a `src` (what the numbers are) and, all but the new-video-game item, a `url` (where to check them). 41 items dropped because no
  source could be found (TVs, computers, printers, jeans, babysitting, roller rinks, popcorn, newspapers, cable,
  avocados, hard-drive space and so on). 28 new items from BLS average prices replaced some of them.
- **CPI** checked against the BLS API (series CUUR0000SA0): every year matches. 2025 = 321.9, BLS's published
  annual average, worked out from 11 months (BLS collected no October 2025 index).
- **BLS average prices** (39 items, groceries plus gas, diesel, heating oil, electricity and natural gas): annual averages of the
  monthly figures from the BLS API, rounded to the cent. Where BLS skipped months (oranges, some 1995 and 2025
  values), it's the average of the months published. Each item's `url` is its data.bls.gov series page.
- **Other sources**: USPS (stamps), FCC (long distance, revenue per minute), Census (rent, new houses), BTS (airfare,
  1990s new cars), Kelley Blue Book (2025 new car), College Board (tuition), KFF (family health premiums), DOL
  (minimum wage), LBMA/World Gold Council (gold), Bankrate (ATM fees), Cinema United (cinema tickets, 2024 is
  the latest year), Pollstar (concerts), The Economist's burger index, launch prices for consoles, games, toys and
  the first mobile phone.

### Approximate or worth a second look
- Mobile phone bill: the 1995 CTIA average bill against the 2025 J.D. Power single-line average (not quite the same
  measure). Home internet 2025: Reviews.org average plan price ($68); survey bills run higher (~$81).
- CD 2025 ($13) is a typical new-CD price, not a published average. 1990 is RIAA retail value ÷ units shipped.
- Theme park 2025 ($144) is the cheapest date; the name and joke say so.
- Console 2025 is the bestselling console's price after the August 2025 rise ($549.99).
- Some `url`s are the publisher's landing page rather than the exact table (Pollstar, Cinema United, allears.net),
  and several US government sites block automated checks (FCC, BTS, DOL), so those links were not opened.

### Repetition
With 171 rounds for 450 slots, the 90-day schedule repeats: half the time an item returns within 11 days, and the
same item-and-year comes back after 15–31 days. Groceries are now half the items, so the schedule allows 3 grocery
rounds a day. Most other BLS average-price series that are still published are already in; more variety now needs
non-grocery items, each with its own published source.

## Fact-check checklist (for new items)
1. Find the source page for every "then" price and the "now" price; put it in `src` and `url`. No source, no item.
2. BLS average prices: https://api.bls.gov/publicAPI/v1/timeseries/data/APU0000<code>; average the 12 months.
3. Run `python tools/make_schedule.py --report`: fix any missing jokes, and note rounds that flipped answer.
4. Before launch only: `--rebuild` is allowed. After launch, never change a past day.

## Ideas for more items
Checked but not added (older years not confirmed from a primary page): passport fee (State Dept), KFF single
premium and deductible before 2025, NAR existing-home median, NCES room and board, AAA driving costs, USDA food plans.

Haircut, school lunch, college textbook, wedding, daycare, bus fare, parking, cereal, peanut butter (BLS stopped
publishing it), chicken, ice cream, pizza delivery.

# What Year Is This Room? – content status

All content lives in `what-year/js/props.js`: 75 props, 56 with a joke (only those decide an answer).

- Checked 6 Dec 2026. Every prop has a `url` (nearly all Wikipedia pages) and a `basis` (what the year means). US release
  year where there is one. Single sources, so a second source is worth having before a year is argued about.
- `soft` props have a fuzzier year and only appear in rooms at least 2 years newer, so they can't change an answer.
- Thinner support: the Razor scooter (2000: the page gives the company's founding year; that sales began then is
  inferred). The lava lamp and Newton's cradle use British first-sale years and are only ever clutter.
- Left out because sources disagree or give no US date: singing fish, dancing flower, talking speaker, sleeved blanket,
  slim flip phone. Nothing decides 1988, 2008 or 2014 yet.
- The Super Soaker is dated 1990, when it went on sale as the Power Drencher; it got its famous name in 1991.
- Jokes are drafts until the owner has reviewed them.

## Adding rooms (first top-up due mid-February 2027; room #60 is 1 March)
1. Add props to `props.js` (strict JSON between the markers) and model each one in `tools/rooms/props_*.py`.
   Use the real product name and make the model look close to the real thing (owner's call, 6 Dec 2026). No logos or
   brand names on the models, and no product names in the title, link previews or ads. If the model is a particular
   product, the name and year must be that product's.
2. In `tools/rooms`: `python make_rooms.py --days N`, then `--render` (Blender 4.5, about a minute a room).
3. Look at every new photo: the deciding prop must be easy to see and nothing hidden. `--render 63` redoes room 63.
4. Never change a room once its day has come.
