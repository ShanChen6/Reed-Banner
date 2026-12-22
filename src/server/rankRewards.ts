// Thưởng vàng theo hạng cuối kỳ cho các chế độ có bảng xếp hạng theo kỳ: Nhật Lệnh (theo ngày) và Tháp Thiên Mệnh
// (theo chu kỳ 7 ngày). Mỗi chế độ là một "nguồn" cho biết kỳ nào đã khép và hạng của người chơi; sổ nhận chung chặn
// nhận hai lần. Chỉ tài khoản đã đăng nhập nhận được (như xếp hạng Trận Đồ). Trận Đồ có sổ riêng ở ./formation.
// Mức vàng ở @/core (progress/rankRewards), điểm xuất phát chờ Shan duyệt.

import { TTK_RANK_BUNDLES, grantBundles, grantTickets, ttkRankTickets } from "@/core/tam-tuong-ky";
import {
  AUTO_CLAIM_GRACE_MS,
  pushAutoRewards,
  RANK_REWARD_MODES,
  WEEKLY_RANK_REWARD_MODES,
  type Profile,
  rankRewardGold,
  rankRewardStones,
  DAY_MS,
  vnDay,
  vnWeek,
  type RankRewardMode,
  type RewardTier,
} from "@/core";
import type { DailyStore } from "./daily";
import { activeDestinyCycle, destinyCycleById } from "./destinyCycle";
import type { DestinyLeaderboardStore } from "./destinyLeaderboard";
import { updateProfile, type ProfileStore } from "./profiles";
import type { SeasonStore } from "./seasons";

/** Chỉ cho nhận thưởng của vài kỳ gần nhất, để danh sách chờ nhận không dài vô hạn. */
export const CLAIM_WINDOW_PERIODS = 7;

export interface RankRewardClaim {
  readonly mode: RankRewardMode;
  readonly period: string;
  readonly ownerId: string;
  readonly rank: number;
  readonly gold: number;
  readonly claimedAt: number;
}

export interface RankRewardStore {
  /** Ghi một lần nhận; false khi (mode, period, owner) đã có (nhận trùng hoặc song song). */
  claim(c: RankRewardClaim): Promise<boolean>;
  /** Hoàn tác `claim` khi cộng vàng vào hồ sơ thất bại. */
  release(mode: RankRewardMode, period: string, ownerId: string): Promise<void>;
  /** Các kỳ (trong danh sách đưa vào) mà người này đã nhận. */
  claimed(ownerId: string, mode: RankRewardMode, periods: readonly string[]): Promise<ReadonlySet<string>>;
  /** Mọi lần nhận của người này, mới nhận trước (trang Công Trạng). */
  history(ownerId: string, limit: number): Promise<RankRewardClaim[]>;
}

export class MemoryRankRewardStore implements RankRewardStore {
  private readonly rows = new Map<string, RankRewardClaim>();
  private readonly key = (mode: string, period: string, ownerId: string) => `${mode}|${period}|${ownerId}`;

  async claim(c: RankRewardClaim): Promise<boolean> {
    const k = this.key(c.mode, c.period, c.ownerId);
    if (this.rows.has(k)) return false;
    this.rows.set(k, { ...c });
    return true;
  }

  async release(mode: RankRewardMode, period: string, ownerId: string): Promise<void> {
    this.rows.delete(this.key(mode, period, ownerId));
  }

  async claimed(ownerId: string, mode: RankRewardMode, periods: readonly string[]): Promise<ReadonlySet<string>> {
    return new Set(periods.filter((p) => this.rows.has(this.key(mode, p, ownerId))));
  }

  async history(ownerId: string, limit: number): Promise<RankRewardClaim[]> {
    return [...this.rows.values()].filter((r) => r.ownerId === ownerId).sort((a, b) => b.claimedAt - a.claimedAt).slice(0, limit).map((r) => ({ ...r }));
  }
}

/** Một chế độ có bảng theo kỳ. */
export interface RankRewardSource {
  readonly mode: RankRewardMode;
  /** Các kỳ đã khép lại gần nhất, mới nhất trước. */
  closedPeriods(now: number, count: number): string[];
  /** Hạng và số người có tên trên bảng của kỳ; null khi người này không có tên trên bảng. */
  standing(period: string, ownerId: string): Promise<{ rank: number; participants: number } | null>;
}

export function dailySource(daily: DailyStore): RankRewardSource {
  return {
    mode: "daily",
    closedPeriods: (now, count) => Array.from({ length: count }, (_, i) => vnDay(now - (i + 1) * DAY_MS)),
    async standing(period, ownerId) {
      const [rank, participants] = await Promise.all([daily.rankOf(period, ownerId), daily.countFinished(period)]);
      return rank === null ? null : { rank, participants };
    },
  };
}

export function destinySource(board: DestinyLeaderboardStore): RankRewardSource {
  return {
    mode: "destiny",
    closedPeriods(now, count) {
      const out: string[] = [];
      for (let i = 1; i <= count; i++) {
        const active = activeDestinyCycle(now - i * 7 * DAY_MS);
        if (active.ok) out.push(active.cycle.cycleId);
      }
      // Chu kỳ chỉ khép khi đã qua giờ kết thúc; loại chu kỳ đang chạy nếu lọt vào danh sách.
      return out.filter((id) => (destinyCycleById(id)?.endAt ?? Infinity) <= now);
    },
    async standing(period, ownerId) {
      const [mine, participants] = await Promise.all([board.rankOf(period, ownerId), board.count(period)]);
      return mine ? { rank: mine.rank, participants } : null;
    },
  };
}

/** Mùa theo tuần của Trấn Ải và Quần Hùng: kỳ là khóa thứ Hai đầu tuần, bảng là điểm mùa của @/server/seasons. */
/**
 * `ignore`: những dòng đứng trên bảng nhưng không nhận thưởng (thương đoàn máy ở Hành Thương Ký, Shan 27/11/2026); hạng
 * thưởng và số người tính lại chỉ giữa người thật.
 */
export function seasonSource(mode: "survival" | "arena" | "tamTuongKy" | "pvp" | "trade", seasons: SeasonStore, ignore: readonly string[] = []): RankRewardSource {
  return {
    mode,
    closedPeriods(now, count) {
      const current = vnWeek(now);
      return Array.from({ length: count }, (_, i) => vnWeek(now - (i + 1) * 7 * DAY_MS)).filter((p) => p < current);
    },
    async standing(period, ownerId) {
      if (ignore.includes(ownerId)) return null;
      const [mine, participants, skipped] = await Promise.all([
        seasons.rankOf(mode, period, ownerId),
        seasons.count(mode, period),
        Promise.all(ignore.map((id) => seasons.rankOf(mode, period, id))),
      ]);
      if (!mine) return null;
      const ranked = skipped.filter((x) => x !== null);
      return { rank: mine.rank - ranked.filter((x) => x.rank < mine.rank).length, participants: participants - ranked.length };
    },
  };
}

export interface RankRewardDeps {
  readonly sources: readonly RankRewardSource[];
  readonly claims: RankRewardStore;
  readonly profiles: ProfileStore;
  readonly now: number;
  readonly isSignedIn: (ownerId: string) => Promise<boolean>;
  /** Thưởng kèm bó Tầm Tướng Ký: chỉ khi chế độ đã bật (cờ tắt thì không nhắc tới chế độ chưa phát hành). */
  readonly ttkBundles?: boolean;
}

export type RankRewardError = "loginRequired" | "badRequest" | "unknownMode" | "notClaimable" | "alreadyClaimed" | "conflict";

export interface PendingRankReward {
  readonly mode: RankRewardMode;
  readonly period: string;
  readonly rank: number;
  readonly participants: number;
  readonly tier: RewardTier;
  readonly gold: number;
  /** Bó nguyên tố Tầm Tướng Ký kèm thưởng (chế độ theo tuần, P-11); không có khi 0. */
  readonly bundles?: number;
  /** Phiếu Tầm Tướng Ký kèm thưởng (P-10b); không có khi 0. */
  readonly tickets?: number;
  /** Đá Cường Hóa kèm thưởng (Hành Thương Ký); không có khi 0. */
  readonly stones?: number;
}

const isMode = (v: unknown): v is RankRewardMode => typeof v === "string" && (RANK_REWARD_MODES as readonly string[]).includes(v);

/** Thưởng hạng chờ nhận của người chơi (kỳ đã khép, chưa nhận). Khách thấy danh sách rỗng và `canClaim` false. */
export async function pendingRankRewards(deps: RankRewardDeps, ownerId: string | null): Promise<{ canClaim: boolean; items: PendingRankReward[] }> {
  if (ownerId === null || !(await deps.isSignedIn(ownerId))) return { canClaim: false, items: [] };
  const items: PendingRankReward[] = [];
  for (const source of deps.sources) {
    const periods = source.closedPeriods(deps.now, CLAIM_WINDOW_PERIODS);
    const claimed = await deps.claims.claimed(ownerId, source.mode, periods);
    for (const period of periods) {
      if (claimed.has(period)) continue;
      const st = await source.standing(period, ownerId);
      const reward = st ? rankRewardGold(source.mode, st.rank, st.participants) : null;
      if (st && reward) items.push({ mode: source.mode, period, rank: st.rank, participants: st.participants, ...reward, ...ttkExtras(deps, source.mode, reward.tier), ...stoneExtra(source.mode, reward.tier) });
    }
  }
  return { canClaim: true, items };
}

export type ClaimRankRewardResult =
  | { readonly ok: true; readonly gold: number; readonly tier: RewardTier; readonly rank: number; readonly participants: number; readonly bundles?: number; readonly tickets?: number; readonly stones?: number }
  | { readonly ok: false; readonly error: RankRewardError };

/**
 * Nhận thưởng một kỳ đã khép: ghi sổ trước (đúng một bên thắng khi gọi song song) rồi cộng vàng; cộng hỏng thì hoàn sổ.
 * `auto`: server tự nhận thay (thưởng bỏ quên), ghi thêm một dòng vào hộp báo cùng lần cộng vàng.
 */
export async function claimRankReward(deps: RankRewardDeps, ownerId: string, mode: unknown, period: unknown, auto = false): Promise<ClaimRankRewardResult> {
  if (!(await deps.isSignedIn(ownerId))) return { ok: false, error: "loginRequired" };
  if (!isMode(mode)) return { ok: false, error: "unknownMode" };
  if (typeof period !== "string") return { ok: false, error: "badRequest" };
  const source = deps.sources.find((s) => s.mode === mode);
  if (!source) return { ok: false, error: "unknownMode" };
  // Chỉ nhận được các kỳ đã khép trong khung gần đây (không đoán kỳ tương lai hay quá cũ).
  if (!source.closedPeriods(deps.now, CLAIM_WINDOW_PERIODS).includes(period)) return { ok: false, error: "notClaimable" };
  const st = await source.standing(period, ownerId);
  const reward = st ? rankRewardGold(mode, st.rank, st.participants) : null;
  if (!st || !reward) return { ok: false, error: "notClaimable" };
  const ok = await deps.claims.claim({ mode, period, ownerId, rank: st.rank, gold: reward.gold, claimedAt: deps.now });
  if (!ok) return { ok: false, error: "alreadyClaimed" };
  const extras = ttkExtras(deps, mode, reward.tier);
  const stones = stoneExtra(mode, reward.tier);
  const updated = await updateProfile(
    deps.profiles,
    ownerId,
    (p) => {
      const profile = withTtkBundles({ ...p, gold: p.gold + reward.gold, stones: p.stones + (stones.stones ?? 0) }, extras.bundles ?? 0, extras.tickets ?? 0);
      return { ok: true as const, profile: auto ? pushAutoRewards(profile, [{ source: "rank", key: mode, period, gold: reward.gold, ...extras, ...stones, at: deps.now }]) : profile };
    },
    deps.now,
  );
  if (!updated.ok) {
    await deps.claims.release(mode, period, ownerId);
    console.error("Không cộng được thưởng hạng", mode, period, ownerId);
    return { ok: false, error: "conflict" };
  }
  return { ok: true, gold: reward.gold, tier: reward.tier, rank: st.rank, participants: st.participants, ...extras, ...stones };
}

/**
 * Tự nhận thưởng hạng bỏ quên: các kỳ đã khép quá AUTO_CLAIM_GRACE_MS mà vẫn còn trong khung nhận và chưa nhận. Kỳ vừa
 * khép thì để người chơi tự bấm. Trả số kỳ đã tự nhận.
 */
export async function autoClaimRankRewards(deps: RankRewardDeps, ownerId: string): Promise<number> {
  if (!(await deps.isSignedIn(ownerId))) return 0;
  let n = 0;
  for (const source of deps.sources) {
    const open = new Set(source.closedPeriods(deps.now, CLAIM_WINDOW_PERIODS));
    const due = source.closedPeriods(deps.now - AUTO_CLAIM_GRACE_MS, CLAIM_WINDOW_PERIODS).filter((p) => open.has(p));
    if (due.length === 0) continue;
    const claimed = await deps.claims.claimed(ownerId, source.mode, due);
    for (const period of due) {
      if (claimed.has(period)) continue;
      const st = await source.standing(period, ownerId);
      if (!st || !rankRewardGold(source.mode, st.rank, st.participants)) continue;
      if ((await claimRankReward(deps, ownerId, source.mode, period, true)).ok) n++;
    }
  }
  return n;
}

/** Đá Cường Hóa kèm một bậc thưởng (chỉ Hành Thương Ký); bỏ trường khi 0. */
function stoneExtra(mode: RankRewardMode, tier: RewardTier): { stones?: number } {
  const stones = rankRewardStones(mode, tier);
  return stones > 0 ? { stones } : {};
}

/** Bó và phiếu Tầm Tướng Ký kèm một bậc thưởng; bỏ trường khi 0 và khi chế độ chưa bật. */
function ttkExtras(deps: RankRewardDeps, mode: RankRewardMode, tier: RewardTier): { bundles?: number; tickets?: number } {
  if (!deps.ttkBundles) return {};
  const bundles = bundlesFor(mode, tier);
  const tickets = ticketsFor(mode, tier);
  return { ...(bundles > 0 ? { bundles } : {}), ...(tickets > 0 ? { tickets } : {}) };
}

/** Bó Tầm Tướng Ký của một bậc thưởng hạng: chỉ chế độ theo tuần (P-11). */
export function bundlesFor(mode: RankRewardMode, tier: RewardTier): number {
  return WEEKLY_RANK_REWARD_MODES.includes(mode) ? TTK_RANK_BUNDLES[tier] : 0;
}

/** Phiếu Tầm Tướng Ký của một bậc thưởng hạng (P-10b): Nhật Lệnh theo ngày, các chế độ còn lại theo tuần. */
export function ticketsFor(mode: RankRewardMode, tier: RewardTier): number {
  return ttkRankTickets(mode !== "daily", tier);
}

/** Cộng bó và phiếu vào Tầm Tướng Ký nếu người chơi đã vào chế độ (không tạo dữ liệu cho người chưa vào). */
export function withTtkBundles(p: Profile, bundles: number, tickets = 0): Profile {
  if (!p.tamTuongKy || (bundles <= 0 && tickets <= 0)) return p;
  return { ...p, tamTuongKy: grantTickets(grantBundles(p.tamTuongKy, bundles), tickets) };
}

export function rankRewardHttpStatus(error: RankRewardError): number {
  switch (error) {
    case "loginRequired":
      return 401;
    case "badRequest":
      return 400;
    case "unknownMode":
      return 404;
    default:
      return 409;
  }
}
