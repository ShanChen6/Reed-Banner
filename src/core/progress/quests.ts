// Nhiệm vụ ngày/tuần, thành tựu, điểm danh (lộ trình 5.4). Server cộng tiến độ khi trận kết thúc, người chơi
// bấm nhận thưởng. Ngày và tuần tính theo giờ Việt Nam. Số liệu là điểm xuất phát do Claude đặt, chờ Shan duyệt.
// Xem docs/02-game-modes/README.md mục 5.2.

import { DAY_MS, vnDay, vnWeek } from "../vnTime";

/** Loại trận, để nhiệm vụ đếm đúng chế độ. */
export type MatchMode =
  | "normal"
  | "campaign"
  | "raid"
  | "survival"
  | "daily"
  | "arena";

/** Tóm tắt một trận vừa kết thúc, đủ để cộng tiến độ nhiệm vụ. */
export interface MatchSummary {
  readonly mode: MatchMode;
  readonly won: boolean;
  /** Ô vàng nhặt trên bàn cờ. */
  readonly coins: number;
  /** Sinh tồn: số đợt vượt qua. */
  readonly waves: number;
}

export type QuestStat =
  | "play"
  | "win"
  | "coins"
  /**
   * Thắng trận của nhiệm vụ chiến dịch có trận (kể cả qua một phase công thành) hoặc trận đánh trùm. Hoàn thành
   * sự kiện, chuẩn bị hay ngoại giao không phải trận nên không tính (không gọi recordMatch).
   */
  | "campaign"
  | "waves"
  | "daily"
  /** Ván cờ (Tam Quân Kỳ, Vây Thành Kỳ) do server làm trọng tài, đánh xong đủ số nước (xem recordBoardGame). */
  | "board";

export interface QuestDef {
  readonly id: string;
  readonly title: string;
  readonly stat: QuestStat;
  readonly target: number;
  readonly gold: number;
}

export const DAILY_QUESTS: readonly QuestDef[] = [
  { id: "d.play3", title: "Đánh 3 trận", stat: "play", target: 3, gold: 60 },
  { id: "d.win2", title: "Thắng 2 trận", stat: "win", target: 2, gold: 80 },
  {
    id: "d.coins30",
    title: "Nhặt 30 ô vàng trên bàn cờ",
    stat: "coins",
    target: 30,
    gold: 60,
  },
  {
    id: "d.daily",
    title: "Nhận Nhật Lệnh",
    stat: "daily",
    target: 1,
    gold: 50,
  },
  {
    id: "d.board",
    title: "Đánh xong một ván Tam Quân Kỳ hoặc Vây Thành Kỳ",
    stat: "board",
    target: 1,
    gold: 40,
  },
];

export const WEEKLY_QUESTS: readonly QuestDef[] = [
  { id: "w.win15", title: "Thắng 15 trận", stat: "win", target: 15, gold: 400 },
  {
    id: "w.campaign5",
    title: "Thắng 5 trận Bình Loạn hoặc Tái đấu sứ quân",
    stat: "campaign",
    target: 5,
    gold: 300,
  },
  {
    id: "w.waves20",
    title: "Trấn Ải vượt 20 đợt",
    stat: "waves",
    target: 20,
    gold: 300,
  },
  {
    id: "w.daily5",
    title: "Nhận Nhật Lệnh 5 hôm",
    stat: "daily",
    target: 5,
    gold: 300,
  },
];

const QUESTS = [...DAILY_QUESTS, ...WEEKLY_QUESTS];
export const questById = (id: string) => QUESTS.find((q) => q.id === id);
const isWeekly = (id: string) => id.startsWith("w.");

/**
 * Điểm danh theo lịch tháng (Shan chốt 13/12/2026): ngày nào điểm danh cũng nhận vàng như nhau và được tích ô ngày đó;
 * đủ số ngày mốc trong tháng thì nhận thêm. Bỏ ngày không mất gì, sang tháng mới đếm lại từ 0.
 */
export const CHECKIN_DAY_GOLD = 80;
export const CHECKIN_MILESTONES: readonly { readonly days: number; readonly gold: number }[] = [
  { days: 7, gold: 200 },
  { days: 14, gold: 300 },
  { days: 21, gold: 400 },
  { days: 28, gold: 600 },
];

/** Số đếm trọn đời cho thành tựu. */
export type TotalStat = "play" | "win" | "daily" | "bestStreak";

export interface QuestState {
  readonly day: string;
  readonly week: string;
  readonly dayStats: Readonly<Partial<Record<QuestStat, number>>>;
  readonly weekStats: Readonly<Partial<Record<QuestStat, number>>>;
  /** Nhiệm vụ đã nhận thưởng trong ngày/tuần hiện tại. */
  readonly claimed: readonly string[];
  readonly totals: Readonly<Partial<Record<TotalStat, number>>>;
  /** Thành tựu đã nhận thưởng. */
  readonly achievements: readonly string[];
  /**
   * Điểm danh: ngày gần nhất, số ngày liền (cho thành tựu), tháng đang đếm ("YYYY-MM") và các ngày trong tháng đó đã
   * điểm danh (1..31).
   */
  readonly checkIn: {
    readonly last: string | null;
    readonly streak: number;
    readonly month: string;
    readonly days: readonly number[];
  };
}

export const NEW_QUESTS: QuestState = {
  day: "",
  week: "",
  dayStats: {},
  weekStats: {},
  claimed: [],
  totals: {},
  achievements: [],
  checkIn: { last: null, streak: 0, month: "", days: [] },
};

/** Sang ngày/tuần mới thì xóa tiến độ và lượt nhận của kỳ cũ. */
export function rollQuests(q: QuestState, now: number): QuestState {
  const day = vnDay(now);
  const week = vnWeek(now);
  if (q.day === day && q.week === week) return q;
  const newDay = q.day !== day;
  const newWeek = q.week !== week;
  return {
    ...q,
    day,
    week,
    dayStats: newDay ? {} : q.dayStats,
    weekStats: newWeek ? {} : q.weekStats,
    claimed: q.claimed.filter((id) => (isWeekly(id) ? !newWeek : !newDay)),
  };
}

function bump(
  stats: Readonly<Partial<Record<QuestStat, number>>>,
  add: Partial<Record<QuestStat, number>>,
): Partial<Record<QuestStat, number>> {
  const next = { ...stats };
  for (const [k, v] of Object.entries(add) as [QuestStat, number][])
    if (v > 0) next[k] = (next[k] ?? 0) + v;
  return next;
}

/** Cộng một trận vừa kết thúc vào tiến độ nhiệm vụ và số đếm trọn đời. */
export function recordMatch(
  q: QuestState,
  m: MatchSummary,
  now: number,
): QuestState {
  const r = rollQuests(q, now);
  const add: Partial<Record<QuestStat, number>> = {
    play: 1,
    win: m.won ? 1 : 0,
    coins: m.coins,
    campaign: m.won && (m.mode === "campaign" || m.mode === "raid") ? 1 : 0,
    waves: m.mode === "survival" ? m.waves : 0,
    daily: m.mode === "daily" ? 1 : 0,
  };
  const t = r.totals;
  return {
    ...r,
    dayStats: bump(r.dayStats, add),
    weekStats: bump(r.weekStats, add),
    totals: {
      ...t,
      play: (t.play ?? 0) + 1,
      win: (t.win ?? 0) + (m.won ? 1 : 0),
      daily: (t.daily ?? 0) + (m.mode === "daily" ? 1 : 0),
    },
  };
}

/**
 * Số nước tối thiểu của người chơi trong ván cờ để tính nhiệm vụ: đầu hàng ngay từ đầu không được tính.
 * Đếm nước của riêng người chơi (nửa số nước cả ván).
 */
export const BOARD_GAME_MIN_MOVES = 5;

/**
 * Cộng một ván cờ (Tam Quân Kỳ, Vây Thành Kỳ) vừa xong vào nhiệm vụ. Chỉ đếm stat "board": ván cờ không phải trận ghép ô nên
 * không tính "Đánh N trận", "Thắng N trận" hay số trận trọn đời.
 */
export function recordBoardGame(q: QuestState, now: number): QuestState {
  const r = rollQuests(q, now);
  return { ...r, dayStats: bump(r.dayStats, { board: 1 }), weekStats: bump(r.weekStats, { board: 1 }) };
}

/** Tiến độ hiện tại của một nhiệm vụ (đã tính sang ngày/tuần mới). */
export function questProgress(q: QuestState, def: QuestDef, now: number) {
  const r = rollQuests(q, now);
  const stats = isWeekly(def.id) ? r.weekStats : r.dayStats;
  return {
    value: Math.min(def.target, stats[def.stat] ?? 0),
    done: (stats[def.stat] ?? 0) >= def.target,
    claimed: r.claimed.includes(def.id),
  };
}

export type QuestError =
  | "alreadyCheckedIn"
  | "questNotDone"
  | "questClaimed"
  | "noQuest";

export type QuestResult =
  | { readonly ok: true; readonly quests: QuestState; readonly gold: number }
  | { readonly ok: false; readonly error: QuestError };

export function claimQuest(
  q: QuestState,
  id: string,
  now: number,
): QuestResult {
  const def = questById(id);
  if (!def) return { ok: false, error: "noQuest" };
  const p = questProgress(q, def, now);
  if (p.claimed) return { ok: false, error: "questClaimed" };
  if (!p.done) return { ok: false, error: "questNotDone" };
  const r = rollQuests(q, now);
  return {
    ok: true,
    quests: { ...r, claimed: [...r.claimed, id] },
    gold: def.gold,
  };
}

/** Các ngày đã điểm danh trong tháng của `now` (tháng cũ thì trống). */
export function checkInDays(q: QuestState, now: number): readonly number[] {
  return q.checkIn.month === vnDay(now).slice(0, 7) ? q.checkIn.days : [];
}

/** Mốc tháng vừa đạt khi số ngày đã điểm danh trong tháng thành `count`, nếu có. */
export const checkInMilestone = (count: number) => CHECKIN_MILESTONES.find((m) => m.days === count);

export function checkIn(q: QuestState, now: number): QuestResult {
  const today = vnDay(now);
  if (q.checkIn.last === today) return { ok: false, error: "alreadyCheckedIn" };
  const streak = q.checkIn.last === vnDay(now - DAY_MS) ? q.checkIn.streak + 1 : 1;
  const days = [...checkInDays(q, now), Number(today.slice(8, 10))];
  const r = rollQuests(q, now);
  return {
    ok: true,
    quests: {
      ...r,
      checkIn: { last: today, streak, month: today.slice(0, 7), days },
      totals: {
        ...r.totals,
        bestStreak: Math.max(r.totals.bestStreak ?? 0, streak),
      },
    },
    gold: CHECKIN_DAY_GOLD + (checkInMilestone(days.length)?.gold ?? 0),
  };
}

function parseStats(x: unknown): Partial<Record<string, number>> {
  if (!x || typeof x !== "object") return {};
  return Object.fromEntries(
    Object.entries(x as Record<string, unknown>).filter(
      ([, v]) => Number.isInteger(v) && (v as number) >= 0,
    ),
  ) as Partial<Record<string, number>>;
}

const strings = (x: unknown) =>
  Array.isArray(x) ? x.filter((s): s is string => typeof s === "string") : [];

export function parseQuests(raw: unknown): QuestState {
  const q = raw as Partial<QuestState> | null;
  if (!q || typeof q !== "object") return NEW_QUESTS;
  const c = q.checkIn as QuestState["checkIn"] | undefined;
  return {
    day: typeof q.day === "string" ? q.day : "",
    week: typeof q.week === "string" ? q.week : "",
    dayStats: parseStats(q.dayStats),
    weekStats: parseStats(q.weekStats),
    claimed: strings(q.claimed),
    totals: parseStats(q.totals),
    achievements: strings(q.achievements),
    checkIn: {
      last: typeof c?.last === "string" ? c.last : null,
      streak: Number.isInteger(c?.streak) && c!.streak >= 0 && c!.streak <= 10_000 ? c!.streak : 0,
      month: typeof c?.month === "string" && /^\d{4}-\d{2}$/.test(c.month) ? c.month : "",
      days: Array.isArray(c?.days)
        ? [...new Set(c.days.filter((d): d is number => Number.isInteger(d) && d >= 1 && d <= 31))]
        : [],
    },
  };
}
