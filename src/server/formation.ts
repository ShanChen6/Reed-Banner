// Trận Đồ xếp hạng trên server. Server giữ trạng thái ván (kể cả seed và RNG, không bao giờ gửi cho client) và áp
// từng lệnh, nên người chơi không luyện trước được, không giả được điểm, và hai người cùng kỳ gặp cùng bàn cờ.
// Luật ván ở @/core/binh-phap; kỳ, hạng và bậc thưởng ở @/core/binh-phap/ranked. Thiết kế: docs/02-game-modes/future/
// 02-binh-phap-gdd.md mục 12.

import { createHmac } from "node:crypto";
import {
  MAX_RANKED_TURNS,
  RANKED_LEVELS,
  compareResults,
  createPuzzle,
  periodClosed,
  periodKey,
  publicPuzzle,
  rankedLevel,
  rewardGold,
  periodEnd,
  rulesetById,
  themeOfState,
  transition,
  type Command,
  type PublicPuzzle,
  type PuzzleEvent,
  type PuzzleState,
  type RewardTier,
} from "@/core/binh-phap";
import { AUTO_CLAIM_GRACE_MS, claimFormationTier, createRng, pushAutoRewards, type GearItem } from "@/core";
import { updateProfile, type ProfileStore } from "./profiles";
import { TTK_RANK_BUNDLES, ttkRankTickets } from "@/core/tam-tuong-ky";
import { withTtkBundles } from "./rankRewards";

export type FormationStatus = "playing" | "won" | "lost";

export interface FormationEntry {
  readonly id: string;
  readonly level: string;
  readonly period: string;
  readonly ownerId: string;
  /** Tên hiển thị (tài khoản đã đăng nhập); khách là null. */
  readonly name: string | null;
  /** Chân dung tướng chọn làm ảnh đại diện; chưa chọn thì bỏ trống. */
  readonly avatar?: string | null;
  /**
   * Trạng thái ván. Kho Postgres trả null khi ván lưu từ phiên bản luật cũ không đọc lại được: chỗ dùng thì bày lại
   * bàn đầu kỳ (`stateOf`), điểm, số nước và hạng vẫn theo cột đã lưu.
   */
  readonly state: PuzzleState | null;
  readonly seq: number;
  readonly status: FormationStatus;
  readonly score: number | null;
  readonly turns: number | null;
  readonly startedAt: number;
  readonly finishedAt: number | null;
  readonly claimedAt: number | null;
  readonly rewardGold: number | null;
}

export interface FormationStore {
  /** Ghi ván mới; false khi người này đã có ván trong kỳ và bậc này. */
  create(entry: FormationEntry): Promise<boolean>;
  get(level: string, period: string, ownerId: string): Promise<FormationEntry | null>;
  /** Ghi đè khi seq đang lưu đúng `expectedSeq`; false nếu request khác đã ghi trước. */
  save(entry: FormationEntry, expectedSeq: number): Promise<boolean>;
  /** Ván thắng của kỳ, theo thứ tự hạng. */
  top(level: string, period: string, limit: number): Promise<FormationEntry[]>;
  countWinners(level: string, period: string): Promise<number>;
  /** 1 + số ván thắng xếp trên; null nếu ván chưa thắng. */
  rankOf(entry: FormationEntry): Promise<number | null>;
  /** Đánh dấu đã nhận thưởng đúng một lần; true chỉ cho lần gọi đầu tiên. */
  claim(id: string, gold: number, now: number): Promise<boolean>;
  /** Hoàn tác `claim` khi cộng vàng vào hồ sơ thất bại. */
  release(id: string): Promise<void>;
  /** Ván thắng chưa nhận thưởng của người chơi ở các kỳ trước `beforePeriod`. */
  unclaimed(ownerId: string, level: string, beforePeriod: string, limit: number): Promise<FormationEntry[]>;
  /** Ván thắng đã nhận thưởng của người chơi, mới nhận trước (trang Công Trạng). */
  claimedBy(ownerId: string, limit: number): Promise<FormationEntry[]>;
}

const resultOf = (e: FormationEntry) => ({ score: e.score ?? 0, turns: e.turns ?? 0, finishedAt: e.finishedAt ?? 0 });

export class MemoryFormationStore implements FormationStore {
  private readonly rows = new Map<string, FormationEntry>();
  private readonly key = (level: string, period: string, ownerId: string) => `${level}|${period}|${ownerId}`;

  async create(entry: FormationEntry): Promise<boolean> {
    const k = this.key(entry.level, entry.period, entry.ownerId);
    if (this.rows.has(k)) return false;
    this.rows.set(k, structuredClone(entry));
    return true;
  }

  async get(level: string, period: string, ownerId: string): Promise<FormationEntry | null> {
    const r = this.rows.get(this.key(level, period, ownerId));
    return r ? structuredClone(r) : null;
  }

  async save(entry: FormationEntry, expectedSeq: number): Promise<boolean> {
    const k = this.key(entry.level, entry.period, entry.ownerId);
    if (this.rows.get(k)?.seq !== expectedSeq) return false;
    this.rows.set(k, structuredClone(entry));
    return true;
  }

  private winnersOf(level: string, period: string): FormationEntry[] {
    return [...this.rows.values()].filter((r) => r.level === level && r.period === period && r.status === "won");
  }

  async top(level: string, period: string, limit: number): Promise<FormationEntry[]> {
    return this.winnersOf(level, period).sort((a, b) => compareResults(resultOf(a), resultOf(b))).slice(0, limit).map((r) => structuredClone(r));
  }

  async countWinners(level: string, period: string): Promise<number> {
    return this.winnersOf(level, period).length;
  }

  async rankOf(entry: FormationEntry): Promise<number | null> {
    if (entry.status !== "won") return null;
    return 1 + this.winnersOf(entry.level, entry.period).filter((r) => compareResults(resultOf(r), resultOf(entry)) < 0).length;
  }

  async claim(id: string, gold: number, now: number): Promise<boolean> {
    for (const [k, r] of this.rows) {
      if (r.id !== id) continue;
      if (r.claimedAt !== null || r.status !== "won") return false;
      this.rows.set(k, { ...r, claimedAt: now, rewardGold: gold });
      return true;
    }
    return false;
  }

  async release(id: string): Promise<void> {
    for (const [k, r] of this.rows) if (r.id === id) this.rows.set(k, { ...r, claimedAt: null, rewardGold: null });
  }

  async unclaimed(ownerId: string, level: string, beforePeriod: string, limit: number): Promise<FormationEntry[]> {
    return [...this.rows.values()]
      .filter((r) => r.ownerId === ownerId && r.level === level && r.status === "won" && r.claimedAt === null && r.period < beforePeriod)
      .sort((a, b) => (a.period < b.period ? 1 : -1))
      .slice(0, limit)
      .map((r) => structuredClone(r));
  }

  async claimedBy(ownerId: string, limit: number): Promise<FormationEntry[]> {
    return [...this.rows.values()]
      .filter((r) => r.ownerId === ownerId && r.status === "won" && r.claimedAt !== null)
      .sort((a, b) => (b.claimedAt ?? 0) - (a.claimedAt ?? 0))
      .slice(0, limit)
      .map((r) => structuredClone(r));
  }
}

/** Seed của một bậc trong một kỳ: HMAC theo khóa bí mật, như nhau với mọi người chơi, không đoán trước được. */
export function formationSeed(secret: string, level: string, period: string): number {
  return createHmac("sha256", secret).update(`formation:${level}:${period}`).digest().readUInt32BE(0);
}

/** Muối bí mật của ván trong kỳ (xem `PuzzleState.salt`): HMAC khác seed, không gửi cho client, như nhau với mọi người trong kỳ. */
export function formationSalt(secret: string, level: string, period: string): string {
  return createHmac("sha256", secret).update(`formation-salt:${level}:${period}`).digest("hex").slice(0, 32);
}

export interface FormationDeps {
  readonly store: FormationStore;
  readonly profiles: ProfileStore;
  readonly now: number;
  readonly secret?: string;
  readonly enabled: boolean;
  readonly newId: () => string;
  /**
   * Người này đã đăng nhập (có tài khoản) chưa. Khách không chơi, không nhận thưởng xếp hạng (Shan chốt 01/11/2026);
   * vẫn xem được bảng.
   */
  readonly isSignedIn: (ownerId: string) => Promise<boolean>;
  /** Thưởng Đại trận kèm bó Tầm Tướng Ký (chỉ khi chế độ đã bật). */
  readonly ttkBundles?: boolean;
}

export type FormationError =
  | "featureDisabled"
  | "unavailable"
  | "loginRequired"
  | "badRequest"
  | "unknownLevel"
  | "noAttempt"
  | "finished"
  | "conflict"
  | "rejected"
  | "notClaimable"
  | "alreadyClaimed";

/** Bản ván gửi cho client: không seed, không RNG. */
export interface FormationView {
  readonly level: string;
  readonly period: string;
  readonly status: FormationStatus;
  /** Client gửi lại số này kèm lệnh kế tiếp. */
  readonly seq: number;
  readonly puzzle: PublicPuzzle;
  readonly score: number | null;
  readonly turns: number | null;
  /** Hạng tạm thời trong kỳ khi đã thắng; thay đổi cho tới khi kỳ khép lại. */
  readonly rank: number | null;
}

/** Bàn đầu kỳ của bậc (mọi người cùng kỳ gặp cùng bàn). Chỉ gọi sau khi đã kiểm có `secret`. */
function periodPuzzle(deps: FormationDeps, level: string, period: string): PuzzleState | null {
  const rules = rulesetById(level);
  return rules ? createPuzzle(rules, formationSeed(deps.secret!, level, period), formationSalt(deps.secret!, level, period)) : null;
}

/** Trạng thái để hiển thị hoặc đi tiếp; ván lưu không đọc được thì chơi lại từ bàn đầu kỳ (cùng seq). */
function stateOf(deps: FormationDeps, e: FormationEntry): PuzzleState {
  const s = e.state ?? periodPuzzle(deps, e.level, e.period);
  if (!s) throw new Error(`Ván Trận Đồ của bậc lạ: ${e.level}`);
  return s;
}

async function viewOf(deps: FormationDeps, e: FormationEntry): Promise<FormationView> {
  return {
    level: e.level,
    period: e.period,
    status: e.status,
    seq: e.seq,
    puzzle: publicPuzzle(stateOf(deps, e)),
    score: e.score,
    turns: e.turns,
    rank: e.status === "won" ? await deps.store.rankOf(e) : null,
  };
}

type Gate = { ok: true; level: string; period: string } | { ok: false; error: FormationError };

function gate(deps: FormationDeps, level: unknown): Gate {
  if (!deps.enabled) return { ok: false, error: "featureDisabled" };
  if (!deps.secret) return { ok: false, error: "unavailable" };
  if (typeof level !== "string" || !rankedLevel(level)) return { ok: false, error: "unknownLevel" };
  return { ok: true, level, period: periodKey(level, deps.now)! };
}

export type StartResult = { readonly ok: true; readonly view: FormationView; readonly resumed: boolean } | { readonly ok: false; readonly error: FormationError };

/** Mở ván của kỳ hiện tại. Đã có ván (đang chơi hoặc đã xong) thì trả lại đúng ván đó, không bày bàn mới. */
export async function startFormation(deps: FormationDeps, ownerId: string, levelId: unknown, name: string | null = null): Promise<StartResult> {
  const g = gate(deps, levelId);
  if (!g.ok) return g;
  if (!(await deps.isSignedIn(ownerId))) return { ok: false, error: "loginRequired" };
  const existing = await deps.store.get(g.level, g.period, ownerId);
  if (existing) return { ok: true, view: await viewOf(deps, existing), resumed: true };
  const state = periodPuzzle(deps, g.level, g.period);
  if (!state) return { ok: false, error: "unknownLevel" };
  const entry: FormationEntry = {
    id: deps.newId(),
    level: g.level,
    period: g.period,
    ownerId,
    name,
    state,
    seq: 0,
    status: "playing",
    score: null,
    turns: null,
    startedAt: deps.now,
    finishedAt: null,
    claimedAt: null,
    rewardGold: null,
  };
  if (!(await deps.store.create(entry))) {
    // Hai request mở ván cùng lúc: chỉ một bên ghi được, bên kia nhận lại ván đó.
    const winner = await deps.store.get(g.level, g.period, ownerId);
    return winner ? { ok: true, view: await viewOf(deps, winner), resumed: true } : { ok: false, error: "conflict" };
  }
  return { ok: true, view: await viewOf(deps, entry), resumed: false };
}

export function parseCommand(v: unknown): Command | null {
  if (typeof v !== "object" || v === null) return null;
  const c = v as Record<string, unknown>;
  if (c.kind === "discard") return { kind: "discard" };
  if (c.kind === "surrender") return { kind: "surrender" };
  if (c.kind === "place" && Number.isInteger(c.row) && Number.isInteger(c.col)) return { kind: "place", row: c.row as number, col: c.col as number };
  return null;
}

export type MoveResult =
  | { readonly ok: true; readonly view: FormationView; readonly events: readonly PuzzleEvent[] }
  | { readonly ok: false; readonly error: FormationError; readonly reason?: string; readonly view?: FormationView };

/**
 * Áp một lệnh vào ván đang chơi. Lệnh sai không đổi gì. `seq` là số client đang thấy: lệch thì trả `conflict` kèm
 * ván hiện tại (chặn gửi trùng và hai tab cùng chơi).
 */
export async function moveFormation(deps: FormationDeps, ownerId: string, levelId: unknown, seq: unknown, command: unknown): Promise<MoveResult> {
  const g = gate(deps, levelId);
  if (!g.ok) return g;
  if (!(await deps.isSignedIn(ownerId))) return { ok: false, error: "loginRequired" };
  const cmd = parseCommand(command);
  if (!cmd || !Number.isInteger(seq)) return { ok: false, error: "badRequest" };
  const entry = await deps.store.get(g.level, g.period, ownerId);
  if (!entry) return { ok: false, error: "noAttempt" };
  if (entry.status !== "playing") return { ok: false, error: "finished", view: await viewOf(deps, entry) };
  if (entry.seq !== seq) return { ok: false, error: "conflict", view: await viewOf(deps, entry) };
  const t = transition(stateOf(deps, entry), cmd);
  if (!t.ok) return { ok: false, error: "rejected", reason: t.reason };
  let state = t.state;
  // Quá số lệnh cho phép thì xử thua, chặn ván kéo dài vô hạn.
  if (state.phase === "playing" && state.turn >= MAX_RANKED_TURNS) state = { ...state, phase: "lost" };
  const done = state.phase !== "playing";
  const next: FormationEntry = {
    ...entry,
    state,
    seq: entry.seq + 1,
    status: state.phase === "won" ? "won" : state.phase === "lost" ? "lost" : "playing",
    score: done ? state.score : null,
    turns: done ? state.turn : null,
    finishedAt: done ? deps.now : null,
  };
  if (!(await deps.store.save(next, entry.seq))) {
    const cur = await deps.store.get(g.level, g.period, ownerId);
    return { ok: false, error: "conflict", view: cur ? await viewOf(deps, cur) : undefined };
  }
  // Ván vừa chuyển sang thắng (lưu thành công đúng một lần nhờ seq): cộng số ván thắng cho thưởng bậc Trận Đồ.
  if (next.status === "won") {
    const counted = await updateProfile(deps.profiles, ownerId, (p) => ({ ok: true as const, profile: { ...p, formationWins: (p.formationWins ?? 0) + 1 } }), deps.now);
    if (!counted.ok) console.error("Không cộng được ván thắng Trận Đồ", ownerId, counted.error);
  }
  return { ok: true, view: await viewOf(deps, next), events: t.events };
}

export interface BoardRow {
  readonly rank: number;
  readonly name: string;
  readonly avatar?: string | null;
  readonly mine: boolean;
  readonly score: number;
  readonly turns: number;
}

export interface Claimable {
  readonly level: string;
  readonly period: string;
  readonly rank: number;
  readonly winners: number;
  readonly tier: RewardTier;
  readonly gold: number;
  /** Phiếu Tầm Tướng Ký kèm thưởng (P-10b); không có khi 0. */
  readonly tickets?: number;
}

export interface LevelOverview {
  readonly level: string;
  readonly cadence: "day" | "week";
  readonly period: string;
  /** Thời điểm (ms) kỳ này kết thúc, để đếm ngược trên thẻ. */
  readonly endsAt: number;
  /** Chủ đề bản đồ của kỳ (chọn bản đồ nền trong kho), như nhau với mọi người; không lộ seed hay muối. */
  readonly theme: number;
  readonly winners: number;
  readonly mine: FormationView | null;
  readonly top: readonly BoardRow[];
  readonly claimable: readonly Claimable[];
}

export const BOARD_SIZE = 20;
const CLAIM_LIST = 10;

/** Tổng quan các bậc xếp hạng; `ownerId` null khi chưa có cookie (chỉ xem bảng). */
export async function formationOverview(deps: FormationDeps, ownerId: string | null): Promise<{ enabled: boolean; canPlay: boolean; levels: LevelOverview[] }> {
  if (!deps.enabled || !deps.secret) return { enabled: false, canPlay: false, levels: [] };
  const canPlay = ownerId !== null && (await deps.isSignedIn(ownerId));
  // Khách không xem bảng (Shan, 01/11/2026): chỉ biết chế độ đang mở và cần đăng nhập.
  if (!canPlay) return { enabled: true, canPlay: false, levels: [] };
  const levels = await Promise.all(
    RANKED_LEVELS.map(async (l): Promise<LevelOverview> => {
      const period = periodKey(l.id, deps.now)!;
      const [top, winners, mine, pending] = await Promise.all([
        deps.store.top(l.id, period, BOARD_SIZE),
        deps.store.countWinners(l.id, period),
        ownerId ? deps.store.get(l.id, period, ownerId) : null,
        ownerId ? deps.store.unclaimed(ownerId, l.id, period, CLAIM_LIST) : [],
      ]);
      const claimable: Claimable[] = [];
      for (const e of pending) {
        const [rank, n] = await Promise.all([deps.store.rankOf(e), deps.store.countWinners(e.level, e.period)]);
        const r = rank === null ? null : rewardGold(e.level, rank, n);
        if (r && rank !== null) claimable.push({ level: e.level, period: e.period, rank, winners: n, tier: r.tier, gold: r.gold, ...withTickets(ticketsOf(deps, e.level, r.tier)) });
      }
      return {
        level: l.id,
        cadence: l.cadence,
        period,
        endsAt: periodEnd(l.id, deps.now)!,
        theme: themeOfState({ seed: formationSeed(deps.secret!, l.id, period), salt: formationSalt(deps.secret!, l.id, period) }),
        winners,
        mine: mine ? await viewOf(deps, mine) : null,
        top: top.map((e, i) => ({
          rank: i + 1,
          // Khách chưa đăng nhập không có tên: hiện 4 ký tự cuối của id để phân biệt (như Nhật Lệnh).
          name: e.name ?? `Lữ khách ${e.ownerId.slice(-4)}`, avatar: e.avatar ?? null,
          mine: e.ownerId === ownerId,
          score: e.score ?? 0,
          turns: e.turns ?? 0,
        })),
        claimable,
      };
    }),
  );
  return { enabled: true, canPlay, levels };
}

export type ClaimResult =
  | { readonly ok: true; readonly gold: number; readonly tier: RewardTier; readonly rank: number; readonly winners: number; readonly tickets?: number }
  | { readonly ok: false; readonly error: FormationError };

/**
 * Nhận thưởng của một kỳ đã khép lại. Đúng một lần mỗi ván: cờ nhận đặt trước khi cộng vàng, hỏng thì hoàn lại.
 * `auto`: server tự nhận thay (thưởng bỏ quên), ghi thêm một dòng vào hộp báo cùng lần cộng vàng.
 */
export async function claimFormation(deps: FormationDeps, ownerId: string, levelId: unknown, period: unknown, auto = false): Promise<ClaimResult> {
  if (!deps.enabled) return { ok: false, error: "featureDisabled" };
  if (typeof levelId !== "string" || !rankedLevel(levelId)) return { ok: false, error: "unknownLevel" };
  if (!(await deps.isSignedIn(ownerId))) return { ok: false, error: "loginRequired" };
  if (typeof period !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(period)) return { ok: false, error: "badRequest" };
  if (!periodClosed(levelId, period, deps.now)) return { ok: false, error: "notClaimable" };
  const entry = await deps.store.get(levelId, period, ownerId);
  if (!entry || entry.status !== "won") return { ok: false, error: "notClaimable" };
  if (entry.claimedAt !== null) return { ok: false, error: "alreadyClaimed" };
  const [rank, winners] = await Promise.all([deps.store.rankOf(entry), deps.store.countWinners(levelId, period)]);
  const reward = rank === null ? null : rewardGold(levelId, rank, winners);
  if (!reward || rank === null) return { ok: false, error: "notClaimable" };
  if (!(await deps.store.claim(entry.id, reward.gold, deps.now))) return { ok: false, error: "alreadyClaimed" };
  // Đại trận là chế độ theo tuần: kèm bó Tầm Tướng Ký (Design Freeze P-11).
  const bundles = deps.ttkBundles && levelId === "dai-tran" ? TTK_RANK_BUNDLES[reward.tier] : 0;
  const tickets = ticketsOf(deps, levelId, reward.tier);
  const updated = await updateProfile(deps.profiles, ownerId, (p) => {
    const profile = withTtkBundles({ ...p, gold: p.gold + reward.gold }, bundles, tickets);
    const item = { source: "formation" as const, key: levelId, period, gold: reward.gold, ...withTickets(tickets), ...(bundles > 0 ? { bundles } : {}), at: deps.now };
    return { ok: true as const, profile: auto ? pushAutoRewards(profile, [item]) : profile };
  }, deps.now);
  if (!updated.ok) {
    await deps.store.release(entry.id);
    console.error("Không cộng được thưởng Trận Đồ", entry.id);
    return { ok: false, error: "conflict" };
  }
  return { ok: true, gold: reward.gold, tier: reward.tier, rank, winners, ...withTickets(tickets) };
}

/**
 * Tự nhận ván thắng Trận Đồ bỏ quên: kỳ đã khép quá AUTO_CLAIM_GRACE_MS mà chưa nhận. Kỳ vừa khép thì để người chơi tự
 * bấm. Trả số ván đã tự nhận.
 */
export async function autoClaimFormation(deps: FormationDeps, ownerId: string): Promise<number> {
  if (!deps.enabled || !deps.secret || !(await deps.isSignedIn(ownerId))) return 0;
  let n = 0;
  for (const l of RANKED_LEVELS) {
    const period = periodKey(l.id, deps.now)!;
    for (const e of await deps.store.unclaimed(ownerId, l.id, period, CLAIM_LIST)) {
      if (!periodClosed(l.id, e.period, deps.now - AUTO_CLAIM_GRACE_MS)) continue;
      if ((await claimFormation(deps, ownerId, l.id, e.period, true)).ok) n++;
    }
  }
  return n;
}

/** Phiếu Tầm Tướng Ký kèm thưởng Trận Đồ (P-10b): Đại trận theo tuần, hai bậc còn lại theo ngày. */
function ticketsOf(deps: FormationDeps, levelId: string, tier: RewardTier): number {
  return deps.ttkBundles ? ttkRankTickets(rankedLevel(levelId)?.cadence === "week", tier) : 0;
}

const withTickets = (tickets: number) => (tickets > 0 ? { tickets } : {});

/** Mã HTTP của từng lỗi, dùng chung cho các route. */
export function formationHttpStatus(error: FormationError): number {
  switch (error) {
    case "badRequest":
      return 400;
    case "loginRequired":
      return 401;
    case "featureDisabled":
      return 403;
    case "unknownLevel":
    case "noAttempt":
      return 404;
    case "rejected":
      return 422;
    case "unavailable":
      return 503;
    default:
      return 409;
  }
}

/** Băm FNV-1a một chuỗi thành hạt giống cho món thưởng bậc (ghi lại sau xung đột vẫn ra cùng món). */
function tierSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Nhận thưởng một bậc Trận Đồ: số ván xếp hạng đã thắng đọc trong hồ sơ trên server; vàng và món cộng cùng lần ghi id
 * bậc vào `profile.formationTiers`, nên mỗi bậc nhận một lần.
 */
export async function claimFormationTierReward(
  deps: Pick<FormationDeps, "profiles" | "now">,
  ownerId: string,
  tierId: string,
): Promise<
  | { readonly ok: true; readonly gold: number; readonly item: GearItem | null; readonly soldFor: number }
  | { readonly ok: false; readonly error: string }
> {
  let result = { gold: 0, item: null as GearItem | null, soldFor: 0 };
  const r = await updateProfile(
    deps.profiles,
    ownerId,
    (p) => {
      const c = claimFormationTier(p, tierId, createRng(tierSeed(`${ownerId}:formation-tier:${tierId}`)));
      if (!c.ok) return c;
      result = { gold: c.gold, item: c.item, soldFor: c.soldFor };
      return { ok: true, profile: c.profile };
    },
    deps.now,
  );
  return r.ok ? { ok: true, ...result } : { ok: false, error: String(r.error) };
}
