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

## The model (radar-2)

```
implied = round(
  tvl_usd x 0.25
  x (1 + clamp(change_7d, -50, 150) / 100 x 0.6)
  x (0.55 + min(age_days, 1095) / 1095 x 0.45)
  x (1 + min(max(chains - 1, 0), 4) x 0.04)
)
```

- **TVL** is the size of the protocol's record. A protocol holding
  $2.75B of value has a bigger launch to fund than one holding $5M.
- **Seven-day growth** is momentum, clamped so one wild week cannot
  carry a row: -50% to +150%, weighted 0.6.
- **Age** is the time since DefiLlama began tracking the protocol,
  the best record of how long it has run with no token on record.
  Maturity rises from 0.55 for a brand-new protocol to 1.00 after
  three years; an unlisted age uses 365 days.
- **Breadth** counts the chains the protocol runs on, capped at
  +16%, so a protocol on forty chains is not forty times one on a
  single chain.

No protocol name is special-cased: the same function scores every
row, and the dashboard recomputes each row from the same figures
and checks the number against the board.

## The farm plans

Each row carries seven steps, derived from the protocol's own
record — its category, its chains, its TVL and its age — never
from a hand-written list of names. The capital scales with TVL
($50 to $250), the hold scales with age (30 to 60 days), the
main action follows the category (supply for lending, liquidity
for exchanges, a vault deposit for curators), and a second step
repeats the position on a second chain where the protocol runs
on more than one. Every step states what it costs and how long
it takes, and every plan warns to claim only from the link the
protocol itself publishes, and never to pay to claim.

## The dashboard

A static page with no network: the board, sortable and filterable
by search, category, chain, minimum TVL and watchlist membership;
a detail view for every protocol with the model's breakdown and
its farm plan; a movers panel for the fastest-growing and
fastest-cooling rows; a category breakdown with the median implied
value per category; the live-token protocols set aside with their
market caps; and a CSV export of the whole board.

## What this radar does not do

- It does not say a protocol has no token. It says the protocol
  records no token: the snapshot's record may miss one.
- It does not predict a launch, a date, or a price. The implied
  value is a ranking device, not a forecast.
- It does not read the network. The program runs on the sealed
  snapshot alone, twice, and writes the same bytes both times.
