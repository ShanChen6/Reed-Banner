// Đấu trường bóng ma trên server: kho điểm và đội phòng thủ, bày đối thủ, ghi kết quả. Luật và số liệu ở
// @/core (arena). Xem docs/02-game-modes/README.md mục 5.3.

import {
  ARENA_GOLD_FIGHTS_PER_DAY,
  ARENA_OFFERS,
  ARENA_START,
  arenaDay,
  botDefense,
  botCharacter,
  characterBotDefense,
  characterBotName,
  PERSONALITIES,
  claimArenaTier,
  claimSurvivalTier,
  claimModeTier,
  type ModeTierId,
  createRng,
  arenaTeam,
  defenseOf,
  defensePower,
  teamPower,
  type ArenaDefense,
  type GearItem,
  type ArenaMember,
} from "@/core";
import type { LeaderboardStore } from "./leaderboard";
import { loadProfile, updateProfile, type ProfileStore } from "./profiles";

/** Một đối thủ đang bày ra. `owner` chỉ nằm trên server; bóng ma máy tạo có `owner` null và dựng lại từ seed. */
export interface ArenaOffer {
  readonly owner: string | null;
  readonly name: string;
  readonly rating: number;
  readonly members: readonly ArenaMember[];
  readonly power: number;
  /** Bóng ma máy tạo: seed và cấp để dựng lại đúng đội đã bày. */
  readonly seed?: number;
  readonly level?: number;
  /** Đội máy do sứ quân dẫn (từ 27/11/2026); thiếu là bóng ma kiểu cũ bày trước đó. */
  readonly character?: true;
}

export interface ArenaRow {
  readonly ownerId: string;
  readonly rating: number;
  readonly defense: ArenaDefense | null;
  readonly offers: readonly ArenaOffer[];
  readonly wins: number;
  readonly losses: number;
  readonly defenseWins: number;
  readonly defenseLosses: number;
  /** Ngày của bộ đếm `attacks`. */
  readonly day: string;
  readonly attacks: number;
  readonly updatedAt: number;
}

export type ArenaRecord = "win" | "loss" | "defenseWin" | "defenseLoss";

export interface ArenaCandidate {
  readonly ownerId: string;
  readonly rating: number;
  readonly defense: ArenaDefense;
  /** Tên tài khoản đã đăng nhập; khách là null. */
  readonly name: string | null;
}

export interface ArenaStore {
  get(ownerId: string): Promise<ArenaRow | null>;
  /** Lấy hàng của người chơi, tạo với điểm khởi đầu nếu chưa có. */
  ensure(ownerId: string, now: number): Promise<ArenaRow>;
  setDefense(
    ownerId: string,
    defense: ArenaDefense,
    now: number,
  ): Promise<void>;
  setOffers(ownerId: string, offers: readonly ArenaOffer[]): Promise<void>;
  /** Người chơi khác đã có đội phòng thủ, điểm gần `rating` nhất trước. */
  candidates(
    ownerId: string,
    rating: number,
    limit: number,
  ): Promise<ArenaCandidate[]>;
  /** Ghi thêm một trận của ngày `day`; trả số trận đã đánh trong ngày kể cả trận này, null khi không có hàng. */
  countAttack(ownerId: string, day: string, now: number): Promise<number | null>;
  /** Cộng điểm (không xuống dưới 0) và một trận vào thành tích; trả điểm mới, null khi không có hàng. */
  record(
    ownerId: string,
    delta: number,
    result: ArenaRecord,
    now: number,
  ): Promise<number | null>;
}

/** Cột thành tích tăng theo từng loại kết quả. */
export const RECORD_FIELD = {
  win: "wins",
  loss: "losses",
  defenseWin: "defenseWins",
  defenseLoss: "defenseLosses",
} as const satisfies Record<ArenaRecord, keyof ArenaRow>;

const guestName = (id: string) => `Lữ khách ${id.slice(-4)}`;

const newRow = (ownerId: string, now: number): ArenaRow => ({
  ownerId,
  rating: ARENA_START,
  defense: null,
  offers: [],
  wins: 0,
  losses: 0,
  defenseWins: 0,
  defenseLosses: 0,
  day: "",
  attacks: 0,
  updatedAt: now,
});

export class MemoryArenaStore implements ArenaStore {
  private readonly rows = new Map<string, ArenaRow>();

  async get(ownerId: string): Promise<ArenaRow | null> {
    return this.rows.get(ownerId) ?? null;
  }

  async ensure(ownerId: string, now: number): Promise<ArenaRow> {
    const row = this.rows.get(ownerId) ?? newRow(ownerId, now);
    this.rows.set(ownerId, row);
    return row;
  }

  private patch(ownerId: string, p: Partial<ArenaRow>) {
    const row = this.rows.get(ownerId);
    if (row) this.rows.set(ownerId, { ...row, ...p });
  }

  async setDefense(ownerId: string, defense: ArenaDefense, now: number) {
    this.patch(ownerId, { defense, updatedAt: now });
  }

  async setOffers(ownerId: string, offers: readonly ArenaOffer[]) {
    this.patch(ownerId, { offers });
  }

  async candidates(
    ownerId: string,
    rating: number,
    limit: number,
  ): Promise<ArenaCandidate[]> {
    return [...this.rows.values()]
      .filter((r) => r.ownerId !== ownerId && r.defense)
      .sort((a, b) => Math.abs(a.rating - rating) - Math.abs(b.rating - rating))
      .slice(0, limit)
      .map((r) => ({
        ownerId: r.ownerId,
        rating: r.rating,
        defense: r.defense!,
        name: null,
      }));
  }

  async countAttack(ownerId: string, day: string, now: number) {
    const row = this.rows.get(ownerId);
    if (!row) return null;
    const attacks = (row.day === day ? row.attacks : 0) + 1;
    this.patch(ownerId, { day, attacks, updatedAt: now });
    return attacks;
  }

  async record(
    ownerId: string,
    delta: number,
    result: ArenaRecord,
    now: number,
  ): Promise<number | null> {
    const row = this.rows.get(ownerId);
    if (!row) return null;
    const rating = Math.max(0, row.rating + delta);
    const key = RECORD_FIELD[result];
    this.patch(ownerId, { rating, [key]: row[key] + 1, updatedAt: now });
    return rating;
  }
}

/** Lực chiến đối thủ thật được bày: trong khoảng này so với lực chiến người đánh (ngoài khoảng chỉ bày khi thiếu người). */
export const ARENA_POWER_BAND = 0.25;

/**
 * Bày đối thủ: người chơi thật có điểm gần nhất, ưu tiên người có lực chiến (đã kẹp trang bị) gần lực chiến người
 * đánh, chọn ngẫu nhiên trong nhóm gần; thiếu thì thêm bóng ma máy tạo cùng cấp. `power` là lực chiến người đánh,
 * bỏ trống thì chỉ xét điểm.
 */
export async function makeOffers(
  store: ArenaStore,
  ownerId: string,
  rating: number,
  level: number,
  seed: number,
  power?: number,
): Promise<ArenaOffer[]> {
  const rng = createRng(seed >>> 0);
  const candidates = (await store.candidates(ownerId, rating, ARENA_OFFERS * 8)).map((c) => ({ ...c, power: defensePower(c.defense) }));
  const gap = (p: number) => (power ? Math.abs(p - power) / power : 0);
  // Người trong khoảng lực chiến đứng trước; ngoài khoảng xếp theo độ chênh, chỉ dùng khi không đủ người.
  const near = candidates.filter((c) => gap(c.power) <= ARENA_POWER_BAND);
  const far = candidates.filter((c) => gap(c.power) > ARENA_POWER_BAND).sort((a, b) => gap(a.power) - gap(b.power));
  const real: ArenaOffer[] = [];
  const take = (c: (typeof candidates)[number]) =>
    real.push({ owner: c.ownerId, name: c.name ?? guestName(c.ownerId), rating: c.rating, members: c.defense.members, power: c.power });
  while (real.length < ARENA_OFFERS && near.length > 0) take(near.splice(rng.int(0, near.length - 1), 1)[0]!);
  // Không có ai trong khoảng thì để bóng ma cùng cấp lấp chỗ, chỉ lấy người ngoài khoảng gần nhất cho đủ một người.
  if (real.length === 0 && far.length > 0) take(far[0]!);
  const bots = Array.from({ length: ARENA_OFFERS - real.length }, () => {
    const s = rng.int(0, 2 ** 31 - 1);
    const d = characterBotDefense(s, level);
    return {
      owner: null,
      character: true as const,
      name: characterBotName(s),
      rating: ARENA_START,
      members: d.members,
      power: d.power,
      seed: s,
      level,
    };
  });
  return [...real, ...bots].sort((a, b) => b.rating - a.rating);
}

/** Đội phòng thủ của một đối thủ đang bày; null khi chủ đội không còn (bị xóa). */
export async function offerDefense(
  store: ArenaStore,
  offer: ArenaOffer,
): Promise<ArenaDefense | null> {
  if (offer.owner === null)
    return offer.character ? characterBotDefense(offer.seed ?? 0, offer.level ?? 1) : botDefense(offer.seed ?? 0, offer.level ?? 1);
  return (await store.get(offer.owner))?.defense ?? null;
}

export interface ArenaDeps {
  readonly arena: ArenaStore;
  readonly profiles: ProfileStore;
  readonly leaderboard?: LeaderboardStore;
  readonly now: number;
  readonly seed: number;
}

export interface ArenaView {
  readonly rating: number;
  readonly rank: number | null;
  readonly wins: number;
  readonly losses: number;
  readonly defenseWins: number;
  readonly defenseLosses: number;
  /** Số trận còn có vàng hôm nay, trên tổng `goldFightsPerDay`. */
  readonly goldFightsLeft: number;
  readonly goldFightsPerDay: number;
  readonly defense: Omit<ArenaDefense, "team"> | null;
  readonly offers: readonly {
    readonly name: string;
    readonly rating: number;
    readonly members: readonly ArenaMember[];
    readonly power: number;
    readonly bot: boolean;
    /** Đội máy do sứ quân dẫn: tính cách và nét riêng của người dẫn đầu. */
    readonly leader?: { readonly personality: string; readonly quirk: string };
  }[];
  /** Id các bậc hạng đã nhận thưởng. */
  readonly tierClaims: readonly string[];
}

export type ArenaCommand = "view" | "defend" | "refresh";

/**
 * Trang đấu trường: tạo hàng nếu chưa có, đặt đội phòng thủ lần đầu (hoặc khi bấm cập nhật) từ đội 3vs3 đang
 * chọn, bày đối thủ mới khi chưa có (hoặc khi bấm đổi).
 */
export async function arenaView(
  ownerId: string,
  command: ArenaCommand,
  deps: ArenaDeps,
): Promise<ArenaView> {
  const { arena, now } = deps;
  let row = await arena.ensure(ownerId, now);
  const { profile } = await loadProfile(deps.profiles, ownerId);
  if (!row.defense || command === "defend") {
    await arena.setDefense(ownerId, defenseOf(profile), now);
    // Lần đầu có đội phòng thủ thì lên bảng đấu trường.
    if (!row.defense && deps.leaderboard)
      await deps.leaderboard
        .submit(ownerId, [{ board: "arena", score: row.rating }], now)
        .catch((e: unknown) =>
          console.error("Không ghi được bảng Quần Hùng", e),
        );
  }
  if (row.offers.length === 0 || command === "refresh")
    await arena.setOffers(
      ownerId,
      await makeOffers(
        arena,
        ownerId,
        row.rating,
        profile.main.level,
        deps.seed,
        teamPower(arenaTeam(profile, profile.team)),
      ),
    );
  row = (await arena.get(ownerId)) ?? row;
  const day = arenaDay(now);
  const rank = deps.leaderboard
    ? ((await deps.leaderboard.rankOf("arena", ownerId))?.rank ?? null)
    : null;
  return {
    rating: row.rating,
    rank,
    wins: row.wins,
    losses: row.losses,
    defenseWins: row.defenseWins,
    defenseLosses: row.defenseLosses,
    goldFightsLeft: Math.max(0, ARENA_GOLD_FIGHTS_PER_DAY - (row.day === day ? row.attacks : 0)),
    goldFightsPerDay: ARENA_GOLD_FIGHTS_PER_DAY,
    defense: row.defense
      ? { members: row.defense.members, power: defensePower(row.defense) }
      : null,
    tierClaims: ((await loadProfile(deps.profiles, ownerId)).profile.arenaTiers ?? []),
    offers: row.offers.map((o) => ({
      name: o.name,
      rating: o.rating,
      members: o.members,
      power: o.power,
      bot: o.owner === null,
      ...(() => {
        const c = o.owner === null && o.character ? botCharacter(o.members[0]?.id ?? "") : undefined;
        return c ? { leader: { personality: PERSONALITIES[c.personality].name, quirk: c.quirk } } : {};
      })(),
    })),
  };
}

/** Băm FNV-1a một chuỗi thành hạt giống (như `dropSeed`; viết lại ở đây để không nhập vòng qua battleRewards). */
function seedOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Nhận thưởng một bậc hạng Quần Hùng: điểm hạng lấy từ kho đấu trường trên server, vàng cộng vào hồ sơ; mỗi bậc một lần
 * (ghi id bậc vào `profile.arenaTiers` cùng lần cộng vàng nên bấm hai lần không nhận hai lần).
 */
export async function claimArenaTierReward(
  ownerId: string,
  tierId: string,
  deps: Pick<ArenaDeps, "arena" | "profiles" | "now">,
): Promise<
  | { readonly ok: true; readonly gold: number; readonly item: GearItem | null; readonly soldFor: number }
  | { readonly ok: false; readonly error: string }
> {
  const row = await deps.arena.get(ownerId);
  if (!row) return { ok: false, error: "notReached" };
  let result = { gold: 0, item: null as GearItem | null, soldFor: 0 };
  const r = await updateProfile(
    deps.profiles,
    ownerId,
    (p) => {
      // Hạt giống theo người và bậc: ghi lại sau xung đột vẫn ra cùng một món.
      const c = claimArenaTier(p, tierId, row.rating, createRng(seedOf(`${ownerId}:arena-tier:${tierId}`)));
      if (!c.ok) return c;
      result = { gold: c.gold, item: c.item, soldFor: c.soldFor };
      return { ok: true, profile: c.profile };
    },
    deps.now,
  );
  return r.ok ? { ok: true, ...result } : { ok: false, error: String(r.error) };
}

/**
 * Nhận thưởng một bậc Trấn Ải: kỷ lục số đợt đọc trong hồ sơ trên server (`profile.survival.best`); vàng và món cộng
 * cùng lần ghi id bậc vào `profile.survivalTiers`, nên mỗi bậc nhận một lần.
 */
export async function claimSurvivalTierReward(
  ownerId: string,
  tierId: string,
  deps: Pick<ArenaDeps, "profiles" | "now">,
): Promise<
  | { readonly ok: true; readonly gold: number; readonly item: GearItem | null; readonly soldFor: number }
  | { readonly ok: false; readonly error: string }
> {
  let result = { gold: 0, item: null as GearItem | null, soldFor: 0 };
  const r = await updateProfile(
    deps.profiles,
    ownerId,
    (p) => {
      const c = claimSurvivalTier(p, tierId, createRng(seedOf(`${ownerId}:survival-tier:${tierId}`)));
      if (!c.ok) return c;
      result = { gold: c.gold, item: c.item, soldFor: c.soldFor };
      return { ok: true, profile: c.profile };
    },
    deps.now,
  );
  return r.ok ? { ok: true, ...result } : { ok: false, error: String(r.error) };
}

/**
 * Nhận thưởng một bậc của chế độ xếp hạng `mode` (Nhật Lệnh, Tháp Thiên Mệnh, Tầm Tướng Ký): thước đo đọc trong hồ sơ trên
 * server; vàng và món cộng cùng lần ghi id bậc vào `profile.modeTiers[mode]`, nên mỗi bậc nhận một lần.
 */
export async function claimModeTierReward(
  ownerId: string,
  mode: ModeTierId,
  tierId: string,
  deps: Pick<ArenaDeps, "profiles" | "now">,
): Promise<
  | { readonly ok: true; readonly gold: number; readonly item: GearItem | null; readonly soldFor: number }
  | { readonly ok: false; readonly error: string }
> {
  let result = { gold: 0, item: null as GearItem | null, soldFor: 0 };
  const r = await updateProfile(
    deps.profiles,
    ownerId,
    (p) => {
      const c = claimModeTier(p, mode, tierId, createRng(seedOf(`${ownerId}:${mode}-tier:${tierId}`)));
      if (!c.ok) return c;
      result = { gold: c.gold, item: c.item, soldFor: c.soldFor };
      return { ok: true, profile: c.profile };
    },
    deps.now,
  );
  return r.ok ? { ok: true, ...result } : { ok: false, error: String(r.error) };
}
