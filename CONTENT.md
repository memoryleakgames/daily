# Then vs Now – content status

All content lives in `then-vs-now/js/items.js`. After any change: `python tools/make_schedule.py --report`.

## Status (4 Dec 2026)
- **80 items, 173 fair rounds** (100 "more", 73 "less"); 6 item-years left out as coin-flips (instant noodles has no fair round yet). Schedule: puzzles #1–#90.
- **Every price is a first draft and has not been fact-checked.** Claude wrote them from memory of the named sources.
  Many are well documented (stamps, minimum wage, BLS average prices, EIA petrol, College Board tuition, KFF premiums,
  Census rent and house prices); others are typical catalogue or menu prices and need a real citation or a swap
  (TVs, computers, toys, jeans, dry cleaning, babysitting, roller rinks, cinema popcorn, newspapers).
- The 2025 CPI annual average (322.2) and several 2025 "now" prices (eggs, coffee, gold, petrol) move a lot; check them
  against the latest published figures, and keep "now" for each item to one year.
- The writing (item names, jokes, rank titles) needs the owner's review, like the quiz.

## Fact-check checklist (before launch)
1. For each item: find the source page for every "then" price and the "now" price; put the URL in `src`
   (or a `url` field), and correct the number. Drop an item-year that can't be sourced.
2. Confirm the CPI table against BLS series CUUR0000SA0 annual averages.
3. Run `python tools/make_schedule.py --report`: fix any missing jokes, and note rounds that flipped answer.
4. Before launch only: `--rebuild` is allowed. After launch, never change a past day.

## Ideas for more items
Haircut, school lunch, college textbook, wedding, daycare, pager plan, photo developing, phone book ad,
bus fare, parking, prom tickets, cereal, peanut butter, orange juice, sugar, tomatoes, pizza delivery.
