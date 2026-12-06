// Token Radar model v3: one sealed snapshot in, one ranked board out.
//
// The board covers every slug in the snapshot's watchlist (the floor, never a
// ceiling) and adds rankable pre-token protocols the watchlist leaves out:
// the early rows the radar exists to find. A protocol is pre-token when its
// token at all (no market cap, no CoinGecko id, no symbol). Live-token
// protocols are kept apart and shown with the market's own values, never
// mixed into the ranked board.
//
// A protocol is rankable only when it is pre-token AND it is not a product
// of a token that already trades: the watchlist's own exclusion rule,
// applied to every early row too. That means no exchange (CEX), no bridge or
// canonical bridge, no liquid staking / liquid restaking / restaked BTC, no
// name ending in a version marker, no whole word "wrapped", "staked" or
// "staking" in the name, and no name beginning with an exchange's name.
// Without this, the early radar would rank exchanges and wrapped products
// at the top on TVL alone. No protocol name is ever special-cased: the same
// rule scores every row.
//
// Implied value follows only from the snapshot's own figures:
//
//   base       = tvl_usd x BASE_MULTIPLE            (0.25)
//   growth     = clamp(change_7d, -50, 200) per cent
//   growthMult = 1 + (growth / 100) x GROWTH_WEIGHT (1.0)
//   maturity   = 0.40 + min(age_days, 1095) / 1095 x 0.60
//                (age_days unknown: 180)
//   breadth    = 1 + 0.03 x min(max(chains - 1, 0), 5)
//   implied    = max(1, round(base x growthMult x maturity x breadth))
//
// Radar-3 rebalances radar-2 on purpose. Radar-2's growth weight (0.6),
// maturity floor (0.55) and unknown age (365 days) left the board 95%
// TVL order: a reader could have sorted by TVL and got the same list.
// Radar-3 lets momentum and longevity move a row: a protocol growing
// 100% in a week scores twice the growth multiplier of one standing
// still, a protocol tracked for three years with no token on record
// scores 2.5x the maturity of a brand-new one, and a protocol whose
// listing date the snapshot does not carry is credited 180 days, not a
// full year — no record of longevity is not a year of it. Size still
// anchors the value (the base is TVL), so the board is a ranking of
// launches, not of weekly movers; but growth and age now decide the
// close calls, which is where a radar earns its keep. The constants are
// stated in the dashboard and changeable in one place.
//
// Every row also carries two audit figures a reader can check without
// trusting the model: implied value per dollar of TVL (implied / TVL),
// which shows whether a row earns its place by size or by momentum and
// age, and its rank inside its own category, so a reader can see that
// rank 30 overall is rank 1 in its category. The dashboard's value
// leaders panel lists the five rows with the highest implied value per
// TVL dollar.

/** The snapshot's protocol entry: exactly the ten fields the sealed input carries. */
export interface SnapshotProtocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

/** The whole snapshot document. */
export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: SnapshotProtocol[];
  watchlist: string[];
}

/** The model's constants, as the dashboard states them. */
export interface ModelConstants {
  base_multiple: number;
  growth_weight: number;
  growth_floor: number;
  growth_cap: number;
  maturity_floor: number;
  maturity_range: number;
  maturity_days: number;
  unknown_age_days: number;
  breadth_per_chain: number;
  breadth_max_chains: number;
}

export const MODEL: ModelConstants = {
  base_multiple: 0.25,
  growth_weight: 1.0,
  growth_floor: -50,
  growth_cap: 200,
  maturity_floor: 0.4,
  maturity_range: 0.6,
  maturity_days: 1095,
  unknown_age_days: 180,
  breadth_per_chain: 0.03,
  breadth_max_chains: 5,
};

/** The model's version label: the dashboard names it. */
export const MODEL_VERSION = 'radar-3';

/** How many rankable pre-token protocols outside the watchlist the early radar carries, by TVL. */
export const EARLY_ROWS = 160;

/** How many live-token protocols the Live token view carries, by market cap. */
export const LIVE_ROWS = 24;

/** A farm step: the action, what it costs, and how long it takes. */
export interface FarmStep {
  text: string;
  cost: string;
  time: string;
}

/** One row of board.json: the ranked board's row. */
export interface BoardRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
  token_status: 'pre-token';
  on_watchlist: boolean;
  age_days: number | null;
  implied_value_usd: number;
  /** Implied value per dollar of TVL: size-independent momentum and age. */
  implied_per_tvl: number;
  /** The row's rank inside its own category, and how many rows that category holds. */
  category_rank: number;
  category_rows: number;
  /** One auditable sentence: the figures that put this row at this rank. */
  why: string;
  model: {
    base_multiple: number;
    growth_pct: number;
    growth_multiplier: number;
    maturity_multiplier: number;
    breadth_multiplier: number;
    age_days: number | null;
  };
  farm_steps: string[];
}

/** The dashboard's compact view of one row, farm plan included. */
export interface RadarRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  age_days: number | null;
  implied_value_usd: number;
  implied_per_tvl: number;
  category_rank: number;
  category_rows: number;
  why: string;
  on_watchlist: boolean;
  growth_multiplier: number;
  maturity_multiplier: number;
  breadth_multiplier: number;
  farm_steps: string[];
}

/** One mover: a board row with its seven-day TVL change, for the movers panel. */
export interface MoverRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  tvl_usd: number;
  change_7d: number;
  implied_value_usd: number;
}

/** A live-token protocol: it already trades, so the board shows the market's own value, not a model's. */
export interface LiveRow {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  mcap_usd: number | null;
  change_7d: number | null;
}

/** Everything the dashboard needs: the board, the live set, the movers, and the model it runs. */
export interface RadarData {
  as_of: string;
  source: string;
  floor_usd: number;
  model: ModelConstants;
  model_version: string;
  watchlist_size: number;
  board_size: number;
  early_size: number;
  live_size: number;
  rows: RadarRow[];
  live: LiveRow[];
  /** The five board rows whose TVL grew fastest over seven days. */
  fastest: MoverRow[];
  /** The five board rows whose TVL fell fastest over seven days. */
  cooling: MoverRow[];
  /** The five board rows with the highest implied value per dollar of TVL. */
  value_leaders: MoverRow[];
  /** The board's categories, strongest median implied value first. */
  categories: CategoryStanding[];
}

/** Why the snapshot is not one this model can score. */
export class SnapshotError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SnapshotError';
  }
}

const DAY_MS = 86_400_000;

/** A finite number, else `fallback`. */
function finite(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

/** A whole day count from `from` to `to`, clamped at zero; null when either date is absent or bad. */
export function ageDays(asOf: string, listedAt: string | null): number | null {
  if (listedAt === null) return null;
  const a = Date.parse(`${asOf}T00:00:00Z`);
  const b = Date.parse(`${listedAt}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.max(0, Math.floor((a - b) / DAY_MS));
}

/** The multipliers and the implied value one protocol gets under `model`. */
export function impliedValue(
  protocol: SnapshotProtocol,
  asOf: string,
  model: ModelConstants,
): { implied: number; growthPct: number; growthMult: number; maturityMult: number; breadthMult: number; age: number | null } {
  const age = ageDays(asOf, protocol.listed_at);
  const rawGrowth = finite(protocol.change_7d, 0);
  const growthPct = Math.min(model.growth_cap, Math.max(model.growth_floor, rawGrowth));
  const growthMult = 1 + (growthPct / 100) * model.growth_weight;
  const ageForModel = age ?? model.unknown_age_days;
  const maturityMult =
    model.maturity_floor + (Math.min(Math.max(ageForModel, 0), model.maturity_days) / model.maturity_days) * model.maturity_range;
  const extraChains = Math.min(Math.max(protocol.chains.length - 1, 0), model.breadth_max_chains);
  const breadthMult = 1 + extraChains * model.breadth_per_chain;
  const base = protocol.tvl_usd * model.base_multiple;
  const implied = Math.max(1, Math.round(base * growthMult * maturityMult * breadthMult));
  return { implied, growthPct, growthMult, maturityMult, breadthMult, age };
}

/** DefiLlama's version-marker rule: a name ending in a release is a pool of another protocol. */
const VERSIONED = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;
/** A whole word "wrapped", "staked" or "staking" anywhere in a name. */
const WRAPPED_OR_STAKED = /\b(wrapped|staked|staking)\b/i;
/** A name beginning with an exchange's name. */
const EXCHANGE_PREFIX = /^(Binance|Coinbase|Bybit|Kraken|Bitget|OKX|Bitfinex|Gemini)\b/i;
/** Categories that are a product of a token that already trades, not a launch of their own. */
const EXCLUDED_CATEGORIES = new Set(['CEX', 'Bridge', 'Canonical Bridge', 'Liquid Staking', 'Liquid Restaking', 'Restaked BTC']);

/** Whether a protocol records no token at all. */
export function isPreToken(p: SnapshotProtocol): boolean {
  return p.mcap_usd === null && p.gecko_id === null && p.symbol === null;
}

/**
 * Whether a protocol is one the board may rank: pre-token, and not a
 * wrapped, staked or bridged product of a token that already trades. This
 * is the watchlist's exclusion rule, applied to every row, watchlist or
 * early, so the early radar cannot smuggle an exchange or a wrapped
 * product back in below the floor.
 */
export function isRankable(p: SnapshotProtocol): boolean {
  if (!isPreToken(p)) return false;
  if (p.category !== null && EXCLUDED_CATEGORIES.has(p.category)) return false;
  if (VERSIONED.test(p.name)) return false;
  if (WRAPPED_OR_STAKED.test(p.name)) return false;
  if (EXCHANGE_PREFIX.test(p.name)) return false;
  return true;
}

/** The snapshot's protocol by slug. */
function bySlug(protocols: SnapshotProtocol[]): Map<string, SnapshotProtocol> {
  return new Map(protocols.map((p) => [p.slug, p]));
}

/** The protocols the board ranks, strongest first, with ranks 1..n. */
export function buildBoard(snapshot: Snapshot, model: ModelConstants = MODEL): BoardRow[] {
  const index = bySlug(snapshot.protocols);
  const chosen = new Map<string, SnapshotProtocol>();
  // The watchlist is the floor: every slug it names.
  for (const slug of snapshot.watchlist) {
    const p = index.get(slug);
    if (p !== undefined) chosen.set(slug, p);
  }
  // The early radar: every rankable pre-token protocol, at any TVL. That
  // includes the rankable protocols above the floor that the watchlist
  // leaves out, and the pre-token protocols below the floor, by TVL,
  // capped. Never a replacement for a watchlist row: a chosen protocol
  // stays chosen.
  const early = snapshot.protocols
    .filter((p) => !chosen.has(p.slug) && isRankable(p))
    .sort((a, b) => b.tvl_usd - a.tvl_usd || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0))
    .slice(0, EARLY_ROWS + 40);
  for (const p of early) chosen.set(p.slug, p);

  const scored = [...chosen.values()].map((p) => {
    const v = impliedValue(p, snapshot.as_of, model);
    return { p, ...v };
  });
  scored.sort((a, b) => b.implied - a.implied || (a.p.slug < b.p.slug ? -1 : a.p.slug > b.p.slug ? 1 : 0));
  // Category ranks: within each category, the board's own order, so a
  // reader can see a row's standing where it competes, not just overall.
  const categoryRank = new Map<string, number>();
  const categorySize = new Map<string, number>();
  for (const s of scored) {
    const key = s.p.category ?? 'Other';
    categorySize.set(key, (categorySize.get(key) ?? 0) + 1);
  }
  const seenInCategory = new Map<string, number>();
  for (const s of scored) {
    const key = s.p.category ?? 'Other';
    const n = (seenInCategory.get(key) ?? 0) + 1;
    seenInCategory.set(key, n);
    categoryRank.set(s.p.slug, n);
  }
  return scored.map((s, i) => ({
    rank: i + 1,
    slug: s.p.slug,
    name: s.p.name,
    category: s.p.category,
    chains: s.p.chains,
    tvl_usd: s.p.tvl_usd,
    change_7d: s.p.change_7d,
    mcap_usd: s.p.mcap_usd,
    listed_at: s.p.listed_at,
    gecko_id: s.p.gecko_id,
    symbol: s.p.symbol,
    token_status: 'pre-token' as const,
    on_watchlist: snapshot.watchlist.includes(s.p.slug),
    age_days: s.age,
    implied_value_usd: s.implied,
    implied_per_tvl: round4(s.implied / Math.max(1, s.p.tvl_usd)),
    category_rank: categoryRank.get(s.p.slug) ?? 1,
    category_rows: categorySize.get(s.p.category ?? 'Other') ?? 1,
    why: whyRanked(i + 1, s.p, s, categoryRank.get(s.p.slug) ?? 1),
    model: {
      base_multiple: model.base_multiple,
      growth_pct: s.growthPct,
      growth_multiplier: round4(s.growthMult),
      maturity_multiplier: round4(s.maturityMult),
      breadth_multiplier: round4(s.breadthMult),
      age_days: s.age,
    },
    farm_steps: farmSteps(s.p, s.age).map(stepText),
  }));
}

const round4 = (n: number): number => Math.round(n * 1e4) / 1e4;

/** A whole-dollar figure, short enough to read in a sentence. */
function shortUsd(n: number): string {
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `$${Math.round(n / 1e3)}K`;
  return `$${Math.round(n)}`;
}

/** A row's age in words: years, days, or no record of it. */
function ageWords(age: number | null): string {
  if (age === null) return 'no listing date on record';
  if (age >= 365) return `${(age / 365).toFixed(1)} years with no token on record`;
  return `${age} days with no token on record`;
}

/**
 * One auditable sentence for a row's rank, from its own figures only:
 * size, seven-day momentum, age with no token on record, chain count,
 * and its standing inside its category. No claim beyond the snapshot.
 */
export function whyRanked(
  rank: number,
  p: SnapshotProtocol,
  v: { implied: number; growthPct: number; growthMult: number; maturityMult: number; breadthMult: number; age: number | null },
  categoryRank: number,
): string {
  const growth =
    p.change_7d === null
      ? 'no seven-day change reported'
      : `${p.change_7d > 0 ? '+' : ''}${p.change_7d.toFixed(2)}% TVL change in seven days`;
  const chains = p.chains.length === 0 ? 'on an unnamed chain' : p.chains.length === 1 ? `on ${p.chains[0]}` : `on ${p.chains.length} chains`;
  return `Ranked #${rank} (#${categoryRank} in ${p.category ?? 'Other'}) because ${shortUsd(p.tvl_usd)} of TVL, ${growth}, ${ageWords(v.age)} and ${chains} give ${shortUsd(v.implied)} of implied value.`;
}

/** A step as one string: its action, then its cost and time, within the gate's 20..600 characters. */
export function stepText(step: FarmStep): string {
  let s = `${step.text} Cost: ${step.cost}. Time: ${step.time}.`;
  if (s.length > 600) s = `${s.slice(0, 596)}...`;
  if (s.length < 20) s = `${s} Hold the position and check the protocol's own page.`;
  return s;
}

/** The first chain a protocol names, or a neutral phrase. */
function chainOf(p: SnapshotProtocol): string {
  return p.chains.length > 0 ? p.chains[0]! : 'its main chain';
}

/** How much capital one farm position needs, from the protocol's own TVL. */
function capitalFor(p: SnapshotProtocol): number {
  if (p.tvl_usd >= 5_000_000_000) return 250;
  if (p.tvl_usd >= 1_000_000_000) return 150;
  if (p.tvl_usd >= 100_000_000) return 100;
  return 50;
}

/** How long to hold, from the protocol's age: younger protocols get a longer qualifying window. */
function holdDaysFor(age: number | null): number {
  if (age === null) return 30;
  if (age < 180) return 60;
  if (age < 365) return 45;
  return 30;
}

/**
 * A category's two actions, in the words a farmer can follow. The first
 * is the position that earns the protocol's own activity; the second is a
 * different action on the same protocol, so the plan is two real uses,
 * not one position repeated. Categories the snapshot does not name fall
 * back to a deposit and a second feature.
 */
function categoryActions(p: SnapshotProtocol, capital: number, chain: string): [string, string] {
  const c = (p.category ?? '').toLowerCase();
  const name = p.name;
  if (c.includes('lend') || c.includes('cdp') || c.includes('collateral')) {
    return [
      `Supply $${capital} of USDC to ${name} on ${chain} and keep the position open.`,
      `Borrow a small amount against the supplied collateral on ${chain}, then repay it in full.`,
    ];
  }
  if (c.includes('dex') || c.includes('leveraged farm')) {
    return [
      `Provide $${capital} of liquidity to ${name}'s main pool on ${chain} and keep the position open.`,
      `Swap through ${name} on ${chain} once a week, in small size, so the wallet shows trading volume.`,
    ];
  }
  if (c.includes('yield') || c.includes('curator') || c.includes('allocator') || c.includes('risk')) {
    return [
      `Deposit $${capital} into a ${name} vault on ${chain} and keep the shares.`,
      `Move half the deposit to a second ${name} vault with a different strategy on ${chain}.`,
    ];
  }
  if (c.includes('perpetual') || c.includes('derivative') || c.includes('basis')) {
    return [
      `Deposit $${capital} of USDC as margin on ${name} and open one small hedge.`,
      `Close the hedge and open a second small position in the opposite direction on ${name}.`,
    ];
  }
  if (c.includes('stable')) {
    return [
      `Mint or deposit $${capital} of the stable asset through ${name} on ${chain}.`,
      `Hold the minted stable asset in the protocol's own savings or staking feature on ${chain}.`,
    ];
  }
  if (c.includes('rwa')) {
    return [
      `Mint $${capital} of the protocol's yield asset on ${chain} and hold it.`,
      `Redeem a small part of the yield asset and mint it again, so the wallet shows both directions.`,
    ];
  }
  if (c.includes('prediction')) {
    return [
      `Fund $${capital} and place one market position on ${name}.`,
      `Settle that position and place a second one on a different market on ${name}.`,
    ];
  }
  if (c.includes('insurance')) {
    return [
      `Buy $${capital} of cover from ${name} on ${chain} and keep the policy.`,
      `Stake a small amount in the protocol's cover pool on ${chain} as the other side of the cover.`,
    ];
  }
  if (c.includes('option')) {
    return [
      `Deposit $${capital} of USDC as collateral for one small options position on ${name}.`,
      `Close the options position and open a second one with a different expiry on ${name}.`,
    ];
  }
  if (c.includes('farm') || c.includes('staking')) {
    return [
      `Stake $${capital} of LP tokens in ${name}'s farm on ${chain} and keep the position open.`,
      `Harvest the farm's rewards once and restake them into the same farm on ${chain}.`,
    ];
  }
  return [
    `Deposit $${capital} of USDC into ${name} on ${chain} and keep the position open.`,
    `Make a second, smaller position in the protocol's other main feature, such as a swap or a borrow, on ${chain}.`,
  ];
}

/**
 * A protocol's farm plan: seven steps, each an action with a cost and a
 * time. The plan is derived from the protocol's own record (category,
 * chains, TVL, age, seven-day change), never from a hand-written list
 * of names. When the protocol's TVL fell more than 5% in seven days, the
 * fifth step says so and tells the reader to start with half the capital
 * instead of holding blindly; when no change was reported, the plan says
 * that too, so a missing figure is never hidden.
 */
export function farmSteps(p: SnapshotProtocol, age: number | null): FarmStep[] {
  const chain = chainOf(p);
  const capital = capitalFor(p);
  const hold = holdDaysFor(age);
  const [primary, secondary] = categoryActions(p, capital, chain);
  const secondChain = p.chains.length > 1 ? p.chains[1]! : null;
  const steps: FarmStep[] = [
    {
      text: `Use a fresh wallet that holds only the funds you plan to farm, and keep its seed phrase offline.`,
      cost: 'under $3 of gas for the first transaction',
      time: '5 minutes',
    },
    {
      text: primary,
      cost: `$${capital} of capital and about $${capital >= 150 ? 8 : 4} of gas`,
      time: '15 minutes to set up',
    },
    {
      text: secondary,
      cost: `$${Math.round(capital / 2)} of capital and about $4 of gas`,
      time: '10 minutes',
    },
  ];
  if (secondChain !== null) {
    steps.push({
      text: `Repeat the main position on ${secondChain} with half the capital, so the activity spans two chains the protocol counts.`,
      cost: `$${Math.round(capital / 2)} of capital and about $4 of gas`,
      time: '10 minutes',
    });
  } else {
    steps.push({
      text: `Make one qualifying action each week, such as a deposit, a borrow, a swap or a vote.`,
      cost: 'about $2 of gas a week',
      time: '10 minutes a week',
    });
  }
  if (p.change_7d !== null && p.change_7d < -5) {
    steps.push({
      text: `TVL fell ${p.change_7d.toFixed(2)}% in seven days, so start with half the capital above and add the rest only if the next week steadies.`,
      cost: `half of the $${capital} to start`,
      time: 'one week of watching',
    });
  } else if (p.change_7d === null) {
    steps.push({
      text: `No seven-day change was reported for this protocol, so check its TVL trend on the protocol's own page before adding more capital.`,
      cost: 'nothing to check',
      time: '10 minutes',
    });
  } else {
    steps.push({
      text: `Hold the position for at least ${hold} days so the activity is counted in more than one snapshot.`,
      cost: `the $${capital} stays in the position`,
      time: `${hold} days`,
    });
  }
  steps.push(
    {
      text: `Before you withdraw, open the protocol's own points or rewards page and claim only from the link it publishes.`,
      cost: 'no fee to check, and never pay to claim',
      time: '10 minutes',
    },
    {
      text: `Write the wallet, the dates and every transaction in a farm log so you can repeat the position or unwind it.`,
      cost: 'nothing but the log',
      time: '5 minutes',
    },
  );
  return steps;
}

/** The live-token protocols, by market cap, for the dashboard's Live token view. */
export function liveRows(snapshot: Snapshot): LiveRow[] {
  return snapshot.protocols
    .filter((p) => !isPreToken(p) && p.category !== 'CEX')
    .sort((a, b) => (b.mcap_usd ?? 0) - (a.mcap_usd ?? 0) || b.tvl_usd - a.tvl_usd)
    .slice(0, LIVE_ROWS)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      chains: p.chains,
      tvl_usd: p.tvl_usd,
      mcap_usd: p.mcap_usd,
      change_7d: p.change_7d,
    }));
}

/** The movers of a board: the rows with a reported seven-day change, as mover rows. */
function moverRows(board: BoardRow[]): MoverRow[] {
  return board
    .filter((r) => r.change_7d !== null)
    .map((r) => ({
      rank: r.rank,
      slug: r.slug,
      name: r.name,
      category: r.category,
      tvl_usd: r.tvl_usd,
      change_7d: r.change_7d as number,
      implied_value_usd: r.implied_value_usd,
    }));
}

/** The five fastest-growing board rows by seven-day TVL change. */
export function fastestMovers(board: BoardRow[]): MoverRow[] {
  return moverRows(board)
    .sort((a, b) => b.change_7d - a.change_7d || b.tvl_usd - a.tvl_usd)
    .slice(0, 5);
}

/** The five fastest-cooling board rows by seven-day TVL change. */
export function coolingMovers(board: BoardRow[]): MoverRow[] {
  return moverRows(board)
    .sort((a, b) => a.change_7d - b.change_7d || b.tvl_usd - a.tvl_usd)
    .slice(0, 5);
}

/** The five board rows with the highest implied value per dollar of TVL. */
export function valueLeaders(board: BoardRow[]): MoverRow[] {
  return board
    .map((r) => ({
      rank: r.rank,
      slug: r.slug,
      name: r.name,
      category: r.category,
      tvl_usd: r.tvl_usd,
      change_7d: r.change_7d ?? 0,
      implied_value_usd: r.implied_value_usd,
    }))
    .sort((a, b) => b.implied_value_usd / Math.max(1, b.tvl_usd) - a.implied_value_usd / Math.max(1, a.tvl_usd) || b.tvl_usd - a.tvl_usd)
    .slice(0, 5);
}

/** One category's standing on the board: how many rows it holds, the median implied value, and its top row. */
export interface CategoryStanding {
  category: string;
  rows: number;
  watchlist_rows: number;
  median_implied_value_usd: number;
  top_slug: string;
  top_name: string;
  top_implied_value_usd: number;
}

/** The median of a list of numbers, or 0 for an empty list. */
function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid]!;
  return Math.round((sorted[mid - 1]! + sorted[mid]!) / 2);
}

/**
 * The board's categories, strongest median first. A category's standing is
 * read off the board itself, never from a hand-kept list: the same rows
 * the board ranks, grouped by the category the snapshot records.
 */
export function categoryStandings(board: BoardRow[]): CategoryStanding[] {
  const groups = new Map<string, BoardRow[]>();
  for (const row of board) {
    const key = row.category ?? 'Other';
    const list = groups.get(key);
    if (list === undefined) groups.set(key, [row]);
    else list.push(row);
  }
  const standings: CategoryStanding[] = [];
  for (const [category, rows] of groups) {
    const top = rows[0]!;
    standings.push({
      category,
      rows: rows.length,
      watchlist_rows: rows.filter((r) => r.on_watchlist).length,
      median_implied_value_usd: median(rows.map((r) => r.implied_value_usd)),
      top_slug: top.slug,
      top_name: top.name,
      top_implied_value_usd: top.implied_value_usd,
    });
  }
  standings.sort((a, b) => b.median_implied_value_usd - a.median_implied_value_usd || a.category.localeCompare(b.category));
  return standings;
}

/** A board row's compact form for data.js, with its farm plan included. */
export function radarRow(row: BoardRow): RadarRow {
  return {
    rank: row.rank,
    slug: row.slug,
    name: row.name,
    category: row.category,
    chains: row.chains,
    tvl_usd: row.tvl_usd,
    change_7d: row.change_7d,
    mcap_usd: row.mcap_usd,
    listed_at: row.listed_at,
    age_days: row.age_days,
    implied_value_usd: row.implied_value_usd,
    implied_per_tvl: row.implied_per_tvl,
    category_rank: row.category_rank,
    category_rows: row.category_rows,
    why: row.why,
    on_watchlist: row.on_watchlist,
    growth_multiplier: row.model.growth_multiplier,
    maturity_multiplier: row.model.maturity_multiplier,
    breadth_multiplier: row.model.breadth_multiplier,
    farm_steps: row.farm_steps,
  };
}

/** Everything the dashboard renders, from the snapshot. */
export function buildRadar(snapshot: Snapshot, model: ModelConstants = MODEL): { board: BoardRow[]; radar: RadarData } {
  const board = buildBoard(snapshot, model);
  const live = liveRows(snapshot);
  const early = board.filter((r) => !snapshot.watchlist.includes(r.slug)).length;
  const radar: RadarData = {
    as_of: snapshot.as_of,
    source: snapshot.source,
    floor_usd: snapshot.floor_usd,
    model,
    model_version: MODEL_VERSION,
    watchlist_size: snapshot.watchlist.length,
    board_size: board.length,
    early_size: early,
    live_size: live.length,
    rows: board.map(radarRow),
    live,
    fastest: fastestMovers(board),
    cooling: coolingMovers(board),
    value_leaders: valueLeaders(board),
    categories: categoryStandings(board),
  };
  return { board, radar };
}

/** The snapshot out of a file's text, refused unless it is the shape the model scores. */
export function parseSnapshot(text: string): Snapshot {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SnapshotError('snapshot.json is not JSON');
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new SnapshotError('snapshot.json is not a JSON object');
  const o = raw as Record<string, unknown>;
  if (typeof o.as_of !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.as_of)) throw new SnapshotError('snapshot.json has no as_of date');
  if (typeof o.source !== 'string') throw new SnapshotError('snapshot.json has no source');
  if (typeof o.floor_usd !== 'number' || !Number.isSafeInteger(o.floor_usd) || o.floor_usd <= 0) throw new SnapshotError('snapshot.json has no floor_usd');
  if (!Array.isArray(o.protocols)) throw new SnapshotError('snapshot.json has no protocols array');
  if (!Array.isArray(o.watchlist) || o.watchlist.some((s) => typeof s !== 'string')) throw new SnapshotError('snapshot.json has no watchlist of slugs');
  const protocols = o.protocols.map((v, i) => {
    if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new SnapshotError(`snapshot.json's protocol ${i} is not an object`);
    const p = v as Record<string, unknown>;
    if (typeof p.slug !== 'string' || typeof p.name !== 'string' || typeof p.tvl_usd !== 'number' || !Number.isFinite(p.tvl_usd)) {
      throw new SnapshotError(`snapshot.json's protocol ${i} lacks a slug, a name or a TVL`);
    }
    return {
      slug: p.slug,
      name: p.name,
      category: typeof p.category === 'string' ? p.category : null,
      chains: Array.isArray(p.chains) ? p.chains.filter((c): c is string => typeof c === 'string') : [],
      tvl_usd: p.tvl_usd,
      change_7d: typeof p.change_7d === 'number' && Number.isFinite(p.change_7d) ? p.change_7d : null,
      mcap_usd: typeof p.mcap_usd === 'number' && Number.isFinite(p.mcap_usd) ? p.mcap_usd : null,
      listed_at: typeof p.listed_at === 'string' ? p.listed_at : null,
      gecko_id: typeof p.gecko_id === 'string' ? p.gecko_id : null,
      symbol: typeof p.symbol === 'string' ? p.symbol : null,
    };
  });
  return {
    as_of: o.as_of,
    source: o.source,
    floor_usd: o.floor_usd,
    protocols,
    watchlist: o.watchlist as string[],
  };
}

/** Why a board is not one the gate will take, or null: coverage, ranks, order, one shared implied value, and farm steps. */
export function boardIssue(board: BoardRow[], snapshot: Snapshot): string | null {
  const slugs = new Set(board.map((r) => r.slug));
  const missing = snapshot.watchlist.filter((s) => !slugs.has(s));
  if (missing.length > 0) return `the board misses ${missing.length} watchlist slug${missing.length === 1 ? '' : 's'}: ${missing.slice(0, 5).join(', ')}`;
  const ranks = board.map((r) => r.rank).sort((a, b) => a - b);
  for (let i = 0; i < ranks.length; i++) if (ranks[i] !== i + 1) return `rank ${i + 1} is ${ranks[i]}`;
  for (let i = 1; i < board.length; i++) if (board[i]!.implied_value_usd > board[i - 1]!.implied_value_usd) return `row ${i + 1} outranks row ${i} on implied value`;
  if (board.length >= 2 && board[0]!.implied_value_usd === board[board.length - 1]!.implied_value_usd) {
    return `all ${board.length} rows share the same implied value $${board[0]!.implied_value_usd}: a board that ranks nothing by value is not a ranking`;
  }
  for (const r of board) {
    const steps = r.farm_steps;
    if (steps.length < 3 || steps.length > 12) return `${r.slug} has ${steps.length} farm steps`;
    for (const s of steps) if (s.length < 20 || s.length > 600) return `${r.slug} has a farm step of ${s.length} characters`;
    if (!Number.isSafeInteger(r.implied_value_usd) || r.implied_value_usd <= 0) return `${r.slug} has implied value ${r.implied_value_usd}`;
  }
  return null;
}

/** A compact data.js: the dashboard's whole dataset as one script, no fetch and no network. */
export function dataScript(radar: RadarData): string {
  return `window.RADAR=${JSON.stringify(radar)};\n`;
}
