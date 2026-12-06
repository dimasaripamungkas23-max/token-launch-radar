# How this radar works

## The question

A protocol's launch is the token it may issue one day. This radar asks
what that token would be worth if the protocol's record stayed as it is,
and what a reader should do to farm the protocol before or after it
issues one. It does not predict whether or when a token is issued, and
the implied value is this entry's own claim, never one make.fun makes.

## The input

One sealed snapshot, `snapshot.json`, fetched once from DefiLlama's
public protocol index. It holds 758 protocols at or above $5M of TVL,
each with ten fields: slug, name, category, chains, TVL in dollars,
seven-day TVL change in per cent, market cap (null when it records no
token), the day DefiLlama began tracking it, CoinGecko id and symbol.
The snapshot's `watchlist` names the 40 protocols at or above the
$50M floor that record no token and are not a wrapped or staked
product of a token that already trades.

## Who gets ranked

A protocol is ranked when it is pre-token — its record carries no
market cap, no CoinGecko id and no symbol — and it is not a product
of a token that already trades. That second rule is the watchlist's
own exclusion, applied to every row: no exchange, no bridge or
canonical bridge, no liquid staking, liquid restaking or restaked
BTC, no name ending in a version marker, no whole word "wrapped",
"staked" or "staking" in the name, and no name beginning with an
exchange's name. Without it, the board's top rows would be
exchanges and wrapped products, ranked on TVL alone. The board
carries all 40 watchlist protocols and every other rankable
protocol: 198 rows in all.

## The model (radar-3)

```
implied = round(
  tvl_usd x 0.25
  x (1 + clamp(change_7d, -50, 200) / 100 x 1.0)
  x (0.40 + min(age_days, 1095) / 1095 x 0.60)
  x (1 + min(max(chains - 1, 0), 5) x 0.03)
)
```

- **TVL** is the size of the protocol's record. A protocol holding
  $2.75B of value has a bigger launch to fund than one holding $5M.
- **Seven-day growth** is momentum, clamped so one wild week cannot
  carry a row: -50% to +200%, weighted 1.0, at full strength.
- **Age** is the time since DefiLlama began tracking the protocol,
  the best record of how long it has run with no token on record.
  Maturity rises from 0.40 for a brand-new protocol to 1.00 after
  three years; an unlisted age uses 180 days, not a year — no record
  of longevity is not a year of it.
- **Breadth** counts the chains the protocol runs on, capped at
  +15%, so a protocol on forty chains is not forty times one on a
  single chain.

Radar-3 rebalances radar-2 on purpose. Radar-2's growth weight
(0.6), maturity floor (0.55) and unknown age (365 days) left its
board about 95% TVL order: a reader could have sorted by TVL and
got the same list. Radar-3 lets momentum and longevity move a row:
a protocol growing 100% in a week scores twice the growth
multiplier of one standing still, and a protocol tracked for three
years with no token on record scores 2.5x the maturity of a
brand-new one. Size still anchors the value — the base is TVL —
so the board ranks launches, not weekly movers; but growth and
age now decide the close calls, which is where a radar earns its
keep.

Every row also carries two audit figures: implied value per dollar
of TVL, which shows whether a row earns its place by size or by
momentum and age, and its rank inside its own category, so rank 30
overall can still be rank 1 in its category. The dashboard's value
leaders panel lists the five rows with the highest implied value
per TVL dollar, and every detail view opens with one sentence —
the row's why — stating the figures that put it at its rank.

No protocol name is special-cased: the same function scores every
row, and the dashboard recomputes each row from the same figures
and checks the number against the board.

## The farm plans

Each row carries seven steps, derived from the protocol's own
record — its category, its chains, its TVL, its age and its
seven-day change — never from a hand-written list of names. The
capital scales with TVL ($50 to $250), the hold scales with age
(30 to 60 days), and the main action follows the category with a
second, different action on the same protocol: supply and borrow
for lending, liquidity and weekly swaps for exchanges, a vault
deposit and a second vault for curators, margin and a second
position for derivatives, mint and hold for stable assets and
RWA. A second step repeats the position on a second chain where
the protocol runs on more than one. When a protocol's TVL fell
more than 5% in seven days, the plan says so and tells the reader
to start with half the capital; when no change was reported, the
plan says that too, so a missing figure is never hidden. Every
step states what it costs and how long it takes, and every plan
warns to claim only from the link the protocol itself publishes,
and never to pay to claim.

## The dashboard

A static page with no network: the board, sortable and filterable
by search, category, chain, minimum TVL and watchlist membership,
with a category rank and a value-per-TVL column on every row and
the top three rows highlighted; a detail view for every protocol
with the model's breakdown, its one-sentence why, and its farm
plan; a movers panel for the fastest-growing and fastest-cooling
rows; a value leaders panel for the five rows with the highest
implied value per dollar of TVL; a category breakdown with the
median implied value per category; the live-token protocols set
aside with their market caps; and a CSV export of the whole board.

## What this radar does not do

- It does not say a protocol has no token. It says the protocol
  records no token: the snapshot's record may miss one.
- It does not predict a launch, a date, or a price. The implied
  value is a ranking device, not a forecast.
- It does not read the network. The program runs on the sealed
  snapshot alone, twice, and writes the same bytes both times.
