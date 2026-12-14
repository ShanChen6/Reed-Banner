// Đoàn hàng của một người chơi trong một mùa Hành Thương Ký (GDD mục 5–7): kim tiền, khoang hàng, vị trí, chặng đang đi,
// lộ phiếu trong ngày, cấp đoàn hàng và nạn đang chờ xử lý. Hàm thuần: giờ, hạt giống và số ngẫu nhiên do server đưa vào.

import { vnDay } from "../vnTime";
import { newSkirmish, skAct, type SkAction, type SkState } from "../su-lo/skirmish";
import { cargoWeight, isTradeItem, migrateCargo, TRADE_ITEMS, tradeItem, type TradeItemId } from "./goods";
import { normalSpeed } from "./market";
import { isTradeNode, tradeEdge, TRADE_NODE_IDS, type TradeDistance, type TradeEdge, type TradeNodeId } from "./map";

export const TRADE_START_MONEY = 10_000;
/**
 * Lộ phiếu hồi dần (Shan 14/12/2026, thay 5 phiếu mỗi ngày): giữ tối đa 12, cứ 10 phút hồi 1 phiếu, đầy thì thôi hồi.
 */
export const TRADE_PASS_MAX = 12;
export const TRADE_PASS_RECHARGE_MINUTES = 10;
/** Phút đi mỗi chặng ở cấp 1 theo độ xa (Shan 14/12/2026: 1/2/4 phút, ngắn hơn một phiên giá 5 phút; đường dài 8 phút). */
export const TRADE_LEG_MINUTES: Readonly<Record<TradeDistance, number>> = { 1: 1, 2: 2, 3: 4, 4: 8 };
/**
 * Hai đường nâng cấp riêng (Shan 14/12/2026, thay một đường chung 5 cấp): Sức chứa 10 cấp và Tốc độ 5 cấp, trả bằng kim
 * tiền, làm lại từ đầu mỗi mùa. `cost` là giá nâng lên cấp đó.
 */
export const TRADE_CAPACITY_LEVELS = [
  { capacity: 100, cost: 0 },
  { capacity: 125, cost: 1_000 },
  { capacity: 150, cost: 1_800 },
  { capacity: 175, cost: 3_000 },
  { capacity: 200, cost: 4_500 },
  { capacity: 225, cost: 6_500 },
  { capacity: 250, cost: 9_000 },
  { capacity: 275, cost: 12_000 },
  { capacity: 300, cost: 16_000 },
  { capacity: 325, cost: 21_000 },
] as const;
export const TRADE_SPEED_LEVELS = [
  { time: 1, cost: 0 },
  { time: 0.9, cost: 1_500 },
  { time: 0.8, cost: 3_000 },
  { time: 0.7, cost: 6_000 },
  { time: 0.6, cost: 12_000 },
] as const;
export const TRADE_CAPACITY_MAX = TRADE_CAPACITY_LEVELS.length;
export const TRADE_SPEED_MAX = TRADE_SPEED_LEVELS.length;
export type UpgradeTrack = "capacity" | "speed";
export const isUpgradeTrack = (v: unknown): v is UpgradeTrack => v === "capacity" || v === "speed";

const clampLevel = (level: number, max: number) => Math.min(max, Math.max(1, Math.floor(level)));
/** Giá nâng cấp kế của một đường; đã tối đa thì null. */
export function nextUpgrade(p: Pick<TradePlayer, "level" | "speedLevel">, track: UpgradeTrack): { readonly level: number; readonly cost: number } | null {
  const table = track === "capacity" ? TRADE_CAPACITY_LEVELS : TRADE_SPEED_LEVELS;
  const at = clampLevel(track === "capacity" ? p.level : p.speedLevel, table.length);
  const next = table[at];
  return next ? { level: at + 1, cost: next.cost } : null;
}

/**
 * Thưởng mốc lãi trong ngày (Shan 14/12/2026): lãi kim tiền trong ngày giờ VN đạt mốc thì nhận vàng ở thẻ Đoàn hàng,
 * 0 giờ đếm lại. Lãi trong ngày = kim tiền hiện có − kim tiền đầu ngày + tiền nâng cấp đã tiêu trong ngày.
 */
export const TRADE_DAILY_MILESTONES: readonly { readonly profit: number; readonly gold: number }[] = [
  { profit: 1_000, gold: 30 },
  { profit: 3_000, gold: 50 },
  { profit: 6_000, gold: 80 },
];

export type EncounterKind = "pirates" | "storm" | "bandits";

export const ENCOUNTER_NAME: Readonly<Record<EncounterKind, string>> = { pirates: "Giặc sông", storm: "Sóng dữ", bandits: "Thảo khấu" };
/** Cơ hội gặp nạn mỗi chặng; chở kỳ trân cộng thêm. Mỗi ngày gặp nạn tối đa 2 lần. */
export const ENCOUNTER_CHANCE: Readonly<Record<EncounterKind, number>> = { pirates: 0.12, storm: 0.15, bandits: 0.1 };
export const ENCOUNTER_TREASURE_BONUS = 0.1;
export const ENCOUNTERS_PER_DAY = 2;
/** Trận cực dễ (Shan chốt 26/11/2026), mọi người như nhau. Đo 2 000 trận: đi ngẫu nhiên thắng 98,8% trong khoảng 6 nước, đi nước tốt nhất thắng 100% trong khoảng 3 nước. */
export const ENCOUNTER_HP = 120;
export const ENCOUNTER_MOVES = 8;
/** Nộp mãi lộ mất 10% giá trị hàng; thua trận mất 30%, hàng đắt (kỳ trân) mất trước. */
export const TOLL_RATIO = 0.1;
export const DEFEAT_RATIO = 0.3;
/** Giới hạn số thao tác trong một trận gửi lên server. */
export const MAX_FIGHT_ACTIONS = 80;

export type Cargo = Readonly<Partial<Record<TradeItemId, number>>>;

export interface TradeLeg {
  readonly id: string;
  readonly from: TradeNodeId;
  readonly to: TradeNodeId;
  readonly departAt: number;
  readonly arriveAt: number;
  /** Nạn sẽ gặp khi tới nơi (đã bốc lúc xuất hành), null là đi êm. */
  readonly encounter: { readonly kind: EncounterKind; readonly seed: number } | null;
}

export interface PendingEncounter {
  readonly kind: EncounterKind;
  readonly seed: number;
  readonly legId: string;
}

export interface TradePlayer {
  readonly v: 1;
  readonly season: string;
  readonly money: number;
  readonly cargo: Cargo;
  /** Điểm đang đứng (hoặc điểm vừa rời khi đang đi). */
  readonly node: TradeNodeId;
  /** Chặng gần nhất; đang đi khi giờ hiện tại trước `arriveAt`. */
  readonly leg: TradeLeg | null;
  /** Cấp Sức chứa 1–10. */
  readonly level: number;
  /** Cấp Tốc độ 1–5. */
  readonly speedLevel: number;
  /** Ngày (giờ VN) của bộ đếm nạn. */
  readonly day: string;
  /** Lộ phiếu còn tại mốc `passesAt`; phiếu hồi tính từ mốc đó (xem passesLeft). */
  readonly passes: number;
  readonly passesAt: number;
  /** Kim tiền lúc bắt đầu ngày `day`, tiền nâng cấp đã tiêu trong ngày và số mốc lãi ngày đã nhận. */
  readonly dayMoney: number;
  readonly daySpent: number;
  readonly dayClaimed: number;
  readonly encountersToday: number;
  readonly encounter: PendingEncounter | null;
  /** Số chặng đã đi trong mùa. */
  readonly legs: number;
  /** Chặng đã dùng cho giao thương giữa đường (mỗi chuyến một lần). */
  readonly tradeLegId: string | null;
}

export function newTradePlayer(season: string, startIndex: number, now: number): TradePlayer {
  const node = TRADE_NODE_IDS[((startIndex % TRADE_NODE_IDS.length) + TRADE_NODE_IDS.length) % TRADE_NODE_IDS.length]!;
  return {
    v: 1,
    season,
    money: TRADE_START_MONEY,
    cargo: {},
    node,
    leg: null,
    level: 1,
    speedLevel: 1,
    day: vnDay(now),
    passes: TRADE_PASS_MAX,
    passesAt: now,
    dayMoney: TRADE_START_MONEY,
    daySpent: 0,
    dayClaimed: 0,
    encountersToday: 0,
    encounter: null,
    legs: 0,
    tradeLegId: null,
  };
}

export const capacityOf = (p: Pick<TradePlayer, "level">) => TRADE_CAPACITY_LEVELS[clampLevel(p.level, TRADE_CAPACITY_MAX) - 1]!.capacity;
/** Hệ số thời gian đi theo cấp Tốc độ (1 là chậm nhất). */
export const speedTimeOf = (speedLevel: number) => TRADE_SPEED_LEVELS[clampLevel(speedLevel, TRADE_SPEED_MAX) - 1]!.time;

export const traveling = (p: Pick<TradePlayer, "leg">, now: number) => p.leg !== null && now < p.leg.arriveAt;

/** Mili giây hồi một lộ phiếu; khi thử nhanh chia theo tốc độ. */
export const passRechargeMs = (speed = 1) => (TRADE_PASS_RECHARGE_MINUTES * 60_000) / normalSpeed(speed);

const rechargedSince = (p: Pick<TradePlayer, "passesAt">, now: number, speed: number) =>
  Math.max(0, Math.floor((now - p.passesAt) / passRechargeMs(speed)));

/** Lộ phiếu còn lúc `now`: phiếu ở mốc cộng số phiếu đã hồi, không quá TRADE_PASS_MAX. */
export const passesLeft = (p: Pick<TradePlayer, "passes" | "passesAt">, now: number, speed = 1) =>
  Math.min(TRADE_PASS_MAX, p.passes + rechargedSince(p, now, speed));

/** Lúc hồi phiếu kế tiếp; đầy thì null. */
export function nextPassAt(p: Pick<TradePlayer, "passes" | "passesAt">, now: number, speed = 1): number | null {
  if (passesLeft(p, now, speed) >= TRADE_PASS_MAX) return null;
  return p.passesAt + (rechargedSince(p, now, speed) + 1) * passRechargeMs(speed);
}

/** Tiêu một lộ phiếu, giữ phần thời gian hồi đang dở; đang đầy thì đồng hồ hồi bắt đầu từ lúc này. */
function spendPass(p: TradePlayer, now: number, speed: number): Pick<TradePlayer, "passes" | "passesAt"> {
  const left = passesLeft(p, now, speed);
  if (left >= TRADE_PASS_MAX) return { passes: TRADE_PASS_MAX - 1, passesAt: now };
  return { passes: left - 1, passesAt: p.passesAt + rechargedSince(p, now, speed) * passRechargeMs(speed) };
}

/** Điểm xếp hạng: lãi so với vốn ban đầu. Hàng trong khoang và tiền đã nâng cấp không tính. */
export const tradeScore = (p: Pick<TradePlayer, "money">) => p.money - TRADE_START_MONEY;

/** Phút đi một chặng theo cấp Tốc độ (giờ thật), có phần lẻ (cấp cao đi chặng gần chưa tới 1 phút). */
export function legMinutes(edge: TradeEdge, speedLevel: number): number {
  return TRADE_LEG_MINUTES[edge.dist] * speedTimeOf(speedLevel);
}

/** Mili giây đi một chặng; khi thử nhanh chia theo tốc độ. */
export const legMs = (edge: TradeEdge, speedLevel: number, speed = 1) => Math.round((legMinutes(edge, speedLevel) * 60_000) / normalSpeed(speed));

/** Chuyển ngày: đếm lại số lần gặp nạn; tới nơi thì đặt nạn chờ xử lý. Lộ phiếu hồi theo giờ, không theo ngày. */
export function settle(p: TradePlayer, now: number): TradePlayer {
  let out = p;
  const today = vnDay(now);
  if (out.day !== today) out = { ...out, day: today, encountersToday: 0, dayMoney: out.money, daySpent: 0, dayClaimed: 0 };
  if (out.leg && now >= out.leg.arriveAt && out.node !== out.leg.to) {
    const enc = out.leg.encounter;
    out = { ...out, node: out.leg.to, encounter: enc ? { kind: enc.kind, seed: enc.seed, legId: out.leg.id } : out.encounter };
  }
  return out;
}

export type TradeError =
  | "traveling"
  | "encounterPending"
  | "noRoute"
  | "noPasses"
  | "overCapacity"
  | "badAmount"
  | "noStock"
  | "noMoney"
  | "noCargo"
  | "marketFull"
  | "maxLevel"
  | "noReward"
  | "noEncounter"
  | "badActions";

export type TradeResult<T = TradePlayer> = { readonly ok: true; readonly player: T } | { readonly ok: false; readonly error: TradeError };

const fail = (error: TradeError) => ({ ok: false as const, error });

function encounterKindOf(edge: TradeEdge): EncounterKind {
  if (edge.route === "land") return "bandits";
  return edge.sea ? "storm" : "pirates";
}

const hasTreasure = (c: Cargo) => Object.entries(c).some(([id, n]) => (n ?? 0) > 0 && isTradeItem(id) && tradeItem(id).tier === "treasure");

/**
 * Xuất hành sang điểm kề: tốn một lộ phiếu, khoang phải vừa sức chở. `roll` trong [0, 1) quyết định có gặp nạn,
 * `seed` là hạt giống của trận nếu gặp; cả hai do server bốc.
 */
export function depart(p0: TradePlayer, to: unknown, now: number, legId: string, roll: number, seed: number, speed = 1): TradeResult {
  const p = settle(p0, now);
  if (traveling(p, now)) return fail("traveling");
  if (p.encounter) return fail("encounterPending");
  if (!isTradeNode(to)) return fail("noRoute");
  const edge = tradeEdge(p.node, to);
  if (!edge) return fail("noRoute");
  if (passesLeft(p, now, speed) <= 0) return fail("noPasses");
  if (cargoWeight(p.cargo) > capacityOf(p)) return fail("overCapacity");
  const kind = encounterKindOf(edge);
  const chance = ENCOUNTER_CHANCE[kind] + (hasTreasure(p.cargo) ? ENCOUNTER_TREASURE_BONUS : 0);
  const hit = p.encountersToday < ENCOUNTERS_PER_DAY && roll < chance;
  const leg: TradeLeg = {
    id: legId,
    from: p.node,
    to,
    departAt: now,
    arriveAt: now + legMs(edge, p.speedLevel, speed),
    encounter: hit ? { kind, seed } : null,
  };
  return {
    ok: true,
    player: { ...p, leg, ...spendPass(p, now, speed), encountersToday: p.encountersToday + (hit ? 1 : 0), legs: p.legs + 1, tradeLegId: null },
  };
}

/** Thêm hàng vào khoang (số âm là bớt); bỏ món về 0. */
export function addCargo(c: Cargo, item: TradeItemId, n: number): Cargo {
  const next = { ...c, [item]: (c[item] ?? 0) + n };
  if ((next[item] ?? 0) <= 0) delete next[item];
  return next;
}

function canTrade(p: TradePlayer, now: number): TradeError | null {
  if (traveling(p, now)) return "traveling";
  if (p.encounter) return "encounterPending";
  return null;
}

/** Mua `amount` đơn vị với giá `price` mỗi đơn vị; server kiểm tồn kho chung trước. */
export function buyGoods(p0: TradePlayer, item: TradeItemId, amount: number, price: number, stock: number, now: number): TradeResult {
  const p = settle(p0, now);
  const blocked = canTrade(p, now);
  if (blocked) return fail(blocked);
  if (!Number.isInteger(amount) || amount <= 0 || amount > 10_000) return fail("badAmount");
  if (amount > stock) return fail("noStock");
  const cost = amount * price;
  if (cost > p.money) return fail("noMoney");
  const cargo = addCargo(p.cargo, item, amount);
  if (cargoWeight(cargo) > capacityOf(p)) return fail("overCapacity");
  return { ok: true, player: { ...p, money: p.money - cost, cargo } };
}

/** Bán `amount` đơn vị với giá thu mua `price`; `room` là số chợ còn nhận trước khi ứ. */
export function sellGoods(p0: TradePlayer, item: TradeItemId, amount: number, price: number, room: number, now: number): TradeResult {
  const p = settle(p0, now);
  const blocked = canTrade(p, now);
  if (blocked) return fail(blocked);
  if (!Number.isInteger(amount) || amount <= 0) return fail("badAmount");
  if ((p.cargo[item] ?? 0) < amount) return fail("noCargo");
  if (amount > room) return fail("marketFull");
  return { ok: true, player: { ...p, money: p.money + amount * price, cargo: addCargo(p.cargo, item, -amount) } };
}

/** Nâng một đường (Sức chứa hoặc Tốc độ) lên cấp kế (Shan 14/12/2026: tách hai đường). Làm lại từ đầu mỗi mùa. */
export function upgrade(p0: TradePlayer, now: number, track: unknown = "capacity"): TradeResult {
  const p = settle(p0, now);
  if (!isUpgradeTrack(track)) return fail("badAmount");
  const next = nextUpgrade(p, track);
  if (!next) return fail("maxLevel");
  if (next.cost > p.money) return fail("noMoney");
  const lv = track === "capacity" ? { level: next.level } : { speedLevel: next.level };
  return { ok: true, player: { ...p, ...lv, money: p.money - next.cost, daySpent: p.daySpent + next.cost } };
}

/** Lãi trong ngày (giờ VN) của đoàn hàng; tiền nâng cấp không làm tụt lãi. */
export function dayProfit(p0: TradePlayer, now: number): number {
  const p = settle(p0, now);
  return p.money + p.daySpent - p.dayMoney;
}

/** Số mốc lãi ngày đã đạt (chưa trừ mốc đã nhận). */
export const dayMilestonesReached = (p: TradePlayer, now: number) => TRADE_DAILY_MILESTONES.filter((m) => dayProfit(p, now) >= m.profit).length;

/** Nhận mọi mốc lãi ngày đã đạt mà chưa nhận; trả số vàng để server cộng vào hồ sơ. */
export function claimDaily(p0: TradePlayer, now: number): { readonly ok: true; readonly player: TradePlayer; readonly gold: number } | { readonly ok: false; readonly error: TradeError } {
  const p = settle(p0, now);
  const reached = dayMilestonesReached(p, now);
  if (reached <= p.dayClaimed) return fail("noReward");
  const gold = TRADE_DAILY_MILESTONES.slice(p.dayClaimed, reached).reduce((s, m) => s + m.gold, 0);
  return { ok: true, player: { ...p, dayClaimed: reached }, gold };
}

/** Giá trị khoang theo giá gốc, để tính phần mất khi nộp mãi lộ hay thua trận. */
export function cargoValue(c: Cargo): number {
  return Object.entries(c).reduce((s, [id, n]) => s + (isTradeItem(id) ? tradeItem(id).base * (n ?? 0) : 0), 0);
}

/** Bớt hàng tới khi đủ `ratio` giá trị khoang: món đắt (kỳ trân) mất trước. Có hàng thì mất ít nhất một đơn vị. */
export function loseCargo(c: Cargo, ratio: number): { cargo: Cargo; lost: Cargo } {
  let budget = cargoValue(c) * ratio;
  let cargo = c;
  const lost: Partial<Record<TradeItemId, number>> = {};
  const order = TRADE_ITEMS.filter((i) => (c[i.id] ?? 0) > 0).sort((a, b) => b.base - a.base);
  for (const it of order) {
    if (budget <= 0) break;
    const have = cargo[it.id] ?? 0;
    const n = Math.min(have, Math.ceil(budget / it.base));
    if (n <= 0) continue;
    cargo = addCargo(cargo, it.id, -n);
    lost[it.id] = n;
    budget -= n * it.base;
  }
  return { cargo, lost };
}

/** Bàn trận của một nạn: cùng hạt giống thì cùng bàn, server dựng lại để kiểm kết quả. */
export function encounterBoard(enc: Pick<PendingEncounter, "seed">): SkState {
  return newSkirmish(enc.seed, ENCOUNTER_HP, ENCOUNTER_HP, ENCOUNTER_MOVES);
}

/** Chạy lại các nước người chơi gửi lên; Quân sư hiến kế luôn tính là đáp đúng (trận ở đây không hỏi sử). */
export function replayFight(enc: Pick<PendingEncounter, "seed">, actions: unknown): SkState | null {
  if (!Array.isArray(actions) || actions.length > MAX_FIGHT_ACTIONS) return null;
  let s = encounterBoard(enc);
  for (const raw of actions) {
    const a = parseFightAction(raw);
    if (!a) return null;
    const r = skAct(s, a);
    if (!r.ok) return null;
    s = r.state;
    if (s.phase !== "play") break;
  }
  return s;
}

function parseFightAction(v: unknown): SkAction | null {
  if (!v || typeof v !== "object") return null;
  const a = v as Record<string, unknown>;
  const pos = (x: unknown) => {
    const p = x as { row?: unknown; col?: unknown } | null;
    return p && Number.isInteger(p.row) && Number.isInteger(p.col) ? { row: p.row as number, col: p.col as number } : null;
  };
  if (a.type === "swap") {
    const from = pos(a.from);
    const to = pos(a.to);
    return from && to ? { type: "swap", from, to } : null;
  }
  if (a.type === "stratagem" && Number.isInteger(a.row)) return { type: "stratagem", row: a.row as number };
  if (a.type === "counsel") return { type: "counsel", correct: true };
  return null;
}

export type EncounterOutcome = "toll" | "won" | "lost";

/** Xử lý nạn đang chờ: nộp mãi lộ (mất 10%), hoặc đánh (thắng giữ trọn hàng, thua hay bỏ dở mất 30%). */
export function resolveEncounter(p0: TradePlayer, choice: "toll" | "fight", actions: unknown, now: number): { ok: true; player: TradePlayer; outcome: EncounterOutcome; lost: Cargo } | { ok: false; error: TradeError } {
  const p = settle(p0, now);
  if (!p.encounter) return fail("noEncounter");
  if (choice === "toll") {
    const r = loseCargo(p.cargo, TOLL_RATIO);
    return { ok: true, player: { ...p, cargo: r.cargo, encounter: null }, outcome: "toll", lost: r.lost };
  }
  const end = replayFight(p.encounter, actions);
  if (!end) return fail("badActions");
  if (end.phase === "won") return { ok: true, player: { ...p, encounter: null }, outcome: "won", lost: {} };
  const r = loseCargo(p.cargo, DEFEAT_RATIO);
  return { ok: true, player: { ...p, cargo: r.cargo, encounter: null }, outcome: "lost", lost: r.lost };
}

/** Kiểm dữ liệu đọc từ kho: hồ sơ hỏng thì coi như chưa vào mùa. */
export function parseTradePlayer(v: unknown, season: string): TradePlayer | null {
  if (!v || typeof v !== "object") return null;
  const p = v as TradePlayer;
  if (p.v !== 1 || p.season !== season || !isTradeNode(p.node) || typeof p.money !== "number") return null;
  // Hồ sơ trước 14/12/2026 đếm lộ phiếu theo ngày (passesUsed): chuyển sang phiếu hồi dần, cho đầy.
  const passes = typeof p.passes === "number" && typeof p.passesAt === "number" ? { passes: p.passes, passesAt: p.passesAt } : { passes: TRADE_PASS_MAX, passesAt: 0 };
  const { passesUsed: _old, ...rest } = p as TradePlayer & { passesUsed?: number };
  // Trước 14/12/2026 một cấp chung 1–5 vừa khoang vừa tốc độ: giữ cấp đó cho cả hai đường.
  const speedLevel = typeof p.speedLevel === "number" ? p.speedLevel : clampLevel(p.level ?? 1, TRADE_SPEED_MAX);
  const day = typeof p.dayMoney === "number" ? { dayMoney: p.dayMoney, daySpent: p.daySpent ?? 0, dayClaimed: p.dayClaimed ?? 0 } : { dayMoney: p.money, daySpent: 0, dayClaimed: 0 };
  return { ...rest, ...passes, ...day, speedLevel, cargo: migrateCargo(p.cargo ?? {}) };
}
