// Hồ sơ người chơi: tiến trình nhân vật chính và các nhân vật kèm, vàng, lựa chọn trước trận.
// Dữ liệu thuần: /demo lưu ở trình duyệt, /play lưu trên server (bảng `profiles`).

import {ELEMENTS, isLeaderProfession, normalizeProfession, type Element, type FighterConfig, type Profession} from "../battle";
import { withGear, type GearItem, type GearSlot, type Tier } from "../gear";
import {
  companionById,
  isReleasedCompanion,
  shopPrice,
  STARTER_COMPANIONS,
} from "../roster";
import { warlordUnlockMission } from "../campaign/recruits";
import { equipBest } from "./bestGear";
import {
  buyGear,
  enhanceItem,
  equipItem,
  loadoutOf,
  mergeGear,
  parseInventory,
  sellItem,
  unequipItem,
  type GearOrder,
  type InventoryError,
  type SavedLoadout,
} from "./inventory";
import {
  CAMPAIGN_FOOD_MAX,
  FOOD_PRICE,
  NEW_CAMPAIGN,
  parseCampaign,
  type CampaignState,
} from "./campaignState";
import {
  NEW_DUAL_TOWER,
  parseDualTower,
  parseStones,
  type DualTowerState,
} from "./dualTowerState";
import {
  checkIn,
  checkInMilestone,
  claimQuest,
  DAILY_QUESTS,
  NEW_QUESTS,
  WEEKLY_QUESTS,
  parseQuests,
  type QuestError,
  type QuestState,
} from "./quests";
import { achievementById, achievementProgress } from "./achievements";
import { deleteAutoRewards, expireAutoRewards, parseAutoRewards, pushAutoRewards, type AutoReward } from "./autoRewards";
import { vnDay, vnWeek } from "../vnTime";
import { grantTickets, parseTtkAccount, TTK_MAX_TICKETS, type TtkAccount } from "../tam-tuong-ky/account";
import { parseExpedition, type ExpeditionState } from "../expedition/state";
import { parseSpecialQuests, type SpecialQuestState } from "./specialQuests";
import { mergeCollection, parseFormationCollection, type FormationCollectionState } from "./formationCollection";
import {
  addXp,
  autoProgress,
  BREAKTHROUGH_MAX,
  breakThrough,
  breakthroughTotalXp,
  breakthroughXp,
  buildAide,
  buildCompanion,
  buildMain,
  mainSlotKey,
  MAX_LEVEL,
  NEW_PROGRESS,
  totalXpFor,
  UPGRADE_COST,
  BRANCH_COST,
  upgradeSkill,
  type BattleRewards,
  type CharacterProgress,
  type ProgressError,
} from "./progress";

export const MAIN_ID = "dinhBoLinh";
/** Đội 3vs3 mặc định của hồ sơ mới. */
export const DEFAULT_TEAM: readonly string[] = ["haVan", "maiThanh"];

export interface Profile {
  readonly version: 1;
  readonly skillLayout: 2;
  readonly element: Element;
  readonly profession: Profession;
  readonly main: CharacterProgress;
  /** Nhân vật kèm đã có (khởi đầu và mua ở cửa hàng), theo id. */
  readonly companions: Readonly<Record<string, CharacterProgress>>;
  /** 2 nhân vật kèm ra trận 3vs3, lấy trong số đã có. */
  readonly team: readonly string[];
  readonly gold: number;
  /** Túi đồ: mọi món đang có, kể cả món đang mặc. */
  readonly bag: readonly GearItem[];
  /** Ô trang bị theo id nhân vật (chính và kèm), lưu id món trong túi. */
  readonly loadouts: Readonly<Record<string, SavedLoadout>>;
  /** Số dùng cho id món kế tiếp (`g<n>`), để server và /demo cấp id giống nhau. */
  readonly nextItemId: number;
  /** Campaign V2 graph progress, kèm bậc Đánh trùm. */
  readonly campaign: CampaignState;
  /** Đá Cường Hóa của tài khoản: số nguyên không âm; tiêu khi cường hóa trang bị, mua thêm ở Cửa Hàng. */
  readonly stones: number;
  /** Sách kinh nghiệm đang có (mua ở Cửa Hàng, dùng cho tướng ở Doanh Trại). Chưa có cuốn nào thì không có. */
  readonly xpBooks?: number;
  /** Song Tháp (Trial/Destiny). */
  readonly dualTower: DualTowerState;
  /** Sinh tồn: kỷ lục số đợt (lượt chơi nằm trong trận, không lưu ở hồ sơ). */
  readonly survival: SurvivalState;
  /** Nhiệm vụ ngày/tuần, số đếm cho thành tựu, điểm danh. */
  readonly quests: QuestState;
  /** Tầm Tướng Ký: phiếu, lượt, gợi ý, sổ khám phá. Chưa vào chế độ lần nào thì không có. */
  readonly tamTuongKy?: TtkAccount;
  /** Viễn Chinh: bậc đã thắng, sao, lượt đang đi. Chưa vào chế độ lần nào thì không có. */
  readonly expedition?: ExpeditionState;
  /** Chuỗi nhiệm vụ phụ mở Minh Nguyệt và Trần Vũ Phong. Chưa có tiến độ thì không có. */
  readonly specialQuests?: SpecialQuestState;
  /** Quần Hùng: id các bậc hạng đã nhận thưởng (mỗi bậc một lần). Chưa nhận bậc nào thì không có. */
  readonly arenaTiers?: readonly string[];
  /** Đấu người: id các bậc đã nhận thưởng (một dải chung 1vs1 và 3vs3; khóa cũ "duel:bac" vẫn đọc được). */
  readonly pvpTiers?: readonly string[];
  /** Trấn Ải: id các bậc kỷ lục số đợt đã nhận thưởng. Chưa nhận bậc nào thì không có. */
  readonly survivalTiers?: readonly string[];
  /** Trận Đồ: số ván xếp hạng đã thắng (server cộng khi ván chuyển sang thắng). Chưa thắng ván nào thì không có. */
  readonly formationWins?: number;
  /** Trận Đồ: id các bậc đã nhận thưởng. */
  readonly formationTiers?: readonly string[];
  /** Các chế độ xếp hạng khác (Nhật Lệnh, Tháp Thiên Mệnh, Tầm Tướng Ký): id bậc đã nhận theo chế độ. */
  readonly modeTiers?: Readonly<Record<string, readonly string[]>>;
  /** Trận Đồ: bộ sưu tập địa danh đã khai thông. Chưa có địa danh nào thì không có. */
  readonly formation?: FormationCollectionState;
  /** Thưởng bỏ quên server đã tự nhận thay, chờ người chơi xem hộp báo. Không có dòng nào thì không có. */
  readonly autoRewards?: readonly AutoReward[];
  /** Ngày (giờ VN) server đã dò thưởng hạng và Trận Đồ bỏ quên lần gần nhất, để mỗi ngày chỉ dò một lần. */
  readonly autoClaimDay?: string;
}

export interface SurvivalState {
  readonly best: number;
  /** Id trận của lượt chơi Trấn Ải chưa kết thúc (đang nghỉ giữa đợt hoặc đánh dở); mất khi lượt chơi ghi điểm. */
  readonly run?: string;
}

export const NEW_SURVIVAL: SurvivalState = { best: 0 };

function parseSurvival(raw: unknown): SurvivalState {
  const value = raw as Partial<SurvivalState> | null;
  const best = value?.best;
  const run = value?.run;
  return {
    best: Number.isInteger(best) && best! > 0 ? best! : 0,
    ...(typeof run === "string" && run.length > 0 && run.length <= 100 ? { run } : {}),
  };
}

export function newProfile(): Profile {
  return {
    version: 1,
    skillLayout: 2,
    element: "moc",
    profession: "tuongSi",
    main: NEW_PROGRESS,
    companions: Object.fromEntries(
      STARTER_COMPANIONS.map((c) => [c.id, NEW_PROGRESS]),
    ),
    team: DEFAULT_TEAM,
    gold: 0,
    bag: [],
    loadouts: {},
    nextItemId: 1,
    campaign: NEW_CAMPAIGN,
    stones: 0,
    dualTower: NEW_DUAL_TOWER,
    survival: NEW_SURVIVAL,
    quests: NEW_QUESTS,
  };
}

/** Người chơi đã có nhân vật kèm này chưa. */
export function ownsCompanion(profile: Profile, id: string): boolean {
  return (
    Object.hasOwn(profile.companions, id) && companionById(id) !== undefined
  );
}

function validTeam(profile: Profile, ids: readonly unknown[]): boolean {
  return (
    ids.length === 2 &&
    ids[0] !== ids[1] &&
    ids.every((id) => typeof id === "string" && ownsCompanion(profile, id))
  );
}

export function progressOf(profile: Profile, id: string): CharacterProgress {
  return id === MAIN_ID
    ? profile.main
    : (profile.companions[id] ?? NEW_PROGRESS);
}

export function withProgress(
  profile: Profile,
  id: string,
  p: CharacterProgress,
): Profile {
  return id === MAIN_ID
    ? { ...profile, main: p }
    : { ...profile, companions: { ...profile.companions, [id]: p } };
}

/**
 * Đội của người chơi theo hồ sơ: nhân vật chính rồi các nhân vật kèm theo `companionIds`. Nhân vật chưa có
 * bị bỏ qua.
 */
export function profileTeam(
  profile: Profile,
  companionIds: readonly string[] = [],
): FighterConfig[] {
  const main = withGear(
    buildMain(profile.main, profile.element, profile.profession),
    loadoutOf(profile, MAIN_ID),
  );
  const companions = companionIds.flatMap((id) => {
    const base = companionById(id);
    if (!base || !isReleasedCompanion(id) || !ownsCompanion(profile, id)) return [];
    return [
      withGear(
        buildCompanion(base, progressOf(profile, id)),
        loadoutOf(profile, id),
      ),
    ];
  });
  return [main, ...companions];
}

/**
 * Đối thủ AI ở một cấp, tiến trình tự dựng (tiêu đều điểm kỹ năng). Nhân vật kèm dựng như của người chơi;
 * tùy tướng chiến dịch dùng chiêu nghề, mua cả hai nhánh.
 */
export function leveledFoe(base: FighterConfig, level: number): FighterConfig {
  if (companionById(base.id)) return buildCompanion(base, autoProgress(level, null));
  const p = autoProgress(level, base.profession);
  // Đối thủ AI luân phiên chiêu nhánh theo id để hai nhánh đều xuất hiện.
  const branch =
    p.branches.length > 1
      ? p.branches[(level + base.id.length) % p.branches.length]
      : undefined;
  return buildAide(base, p, branch);
}

export interface LevelUp {
  readonly id: string;
  readonly level: number;
}

/**
 * Cộng phần thưởng cuối trận vào hồ sơ. `ids` là id nhân vật của phe người chơi theo vị trí, cùng thứ tự
 * với `rewards.xp`.
 */
export function applyRewards(
  profile: Profile,
  ids: readonly string[],
  rewards: BattleRewards,
): { profile: Profile; levelUps: LevelUp[] } {
  let next: Profile = { ...profile, gold: profile.gold + rewards.gold };
  const levelUps: LevelUp[] = [];
  ids.forEach((id, i) => {
    const gain = addXp(progressOf(next, id), rewards.xp[i] ?? 0);
    next = withProgress(next, id, gain.progress);
    if (gain.levelsGained > 0)
      levelUps.push({ id, level: gain.progress.level });
  });
  return { profile: next, levelUps };
}

function isProgress(x: unknown): x is CharacterProgress {
  const p = x as CharacterProgress | null;
  return (
    !!p &&
    typeof p.xp === "number" &&
    typeof p.level === "number" &&
    typeof p.skillPoints === "number" &&
    typeof p.skillLevels === "object" &&
    Array.isArray(p.branches)
  );
}

/**
 * Tiến trình nhân vật kèm lưu từ trước khi mọi nhân vật kèm nâng theo ô (chiêu nghề, chiêu nhánh): đặt lại
 * kỹ năng cũ và hoàn đúng điểm đã chi để người chơi nâng lại. Cấp và kinh nghiệm giữ nguyên.
 */
function migrateCompanion(p: CharacterProgress): CharacterProgress {
  const slotKeys = new Set([1, 2, 3, 4, 5, 6].map(mainSlotKey));
  const legacy =
    p.branches.length > 0 ||
    Object.keys(p.skillLevels).some((k) => !slotKeys.has(k));
  return legacy
    ? {
        ...p,
        skillLevels: Object.fromEntries(Object.entries(p.skillLevels).filter(([k]) => slotKeys.has(k))),
        branches: [],
        skillPoints: p.skillPoints + Object.entries(p.skillLevels)
          .filter(([k]) => !slotKeys.has(k))
          .reduce((sum, [, lv]) => sum + [1, 2, 3, 4].filter(i => i < lv).reduce((n, i) => n + UPGRADE_COST[i]!, 0), 0)
          + new Set(p.branches).size * BRANCH_COST,
      }
    : p;
}

/** Layout 1: o5 ultimate/o4 advanced role. Swap keys, not levels or points. */
export function migrateSkillSlots(p: CharacterProgress): CharacterProgress {
 const levels={...p.skillLevels};delete levels.o4;delete levels.o5;
 if(p.skillLevels.o4!==undefined)levels.o5=p.skillLevels.o4;
 if(p.skillLevels.o5!==undefined)levels.o4=p.skillLevels.o5;
 return {...p,skillLevels:levels};
}
/** Nghề lưu trong hồ sơ cũ (kể cả alias cungThu) nếu Đinh Bộ Lĩnh dùng được. */
function leaderProfession(value: unknown): Profession | undefined {
  const profession = normalizeProfession(value);
  return isLeaderProfession(profession) ? profession : undefined;
}
/** Đọc hồ sơ đã lưu; dữ liệu hỏng hoặc khác phiên bản thì trả về hồ sơ mới. */
export function parseProfile(raw: unknown): Profile {
  const p = raw as Profile | null;
  const fresh = newProfile();
  if (
    !p ||
    p.version !== 1 ||
    !isProgress(p.main) ||
    typeof p.gold !== "number"
  )
    return fresh;
  // Nhân vật khởi đầu luôn có; nhân vật mua giữ lại nếu còn trong danh sách.
  const saved = Object.entries(p.companions ?? {}).flatMap(([id, cp]) =>
    companionById(id) && isProgress(cp) ? [[id, p.skillLayout === 2 ? migrateCompanion(cp) : migrateSkillSlots(migrateCompanion(cp))]] : [],
  );
  // Bỏ trường cũ: chiêu nhánh mang vào trận của nhân vật kèm, leo tháp cũ (đã gỡ, song tháp ở `dualTower`).
  const rest: Partial<Profile> & { branchChoice?: unknown; tower?: unknown } = { ...p };
  delete rest.branchChoice;
  delete rest.tower;
  const companions = { ...fresh.companions, ...Object.fromEntries(saved) };
  const next: Profile = {
    ...fresh,
    ...rest,
    skillLayout: 2,
    profession: leaderProfession(p.profession) ?? fresh.profession,
    main: p.skillLayout === 2 ? p.main : migrateSkillSlots(p.main),
    companions,
    team: fresh.team,
    ...parseInventory(p),
    campaign: parseCampaign(p.campaign),
    stones: parseStones(p.stones),
    ...(Number.isSafeInteger(p.xpBooks) && (p.xpBooks as number) > 0 ? { xpBooks: Math.min(p.xpBooks as number, ITEM_STACK_MAX) } : {}),
    dualTower: parseDualTower(p.dualTower),
    survival: parseSurvival(p.survival),
    quests: parseQuests(p.quests),
  };
  const ttk = parseTtkAccount(p.tamTuongKy);
  if (ttk) (next as { tamTuongKy?: TtkAccount }).tamTuongKy = ttk;
  else delete (next as { tamTuongKy?: TtkAccount }).tamTuongKy;
  const expedition = parseExpedition(p.expedition);
  if (expedition) (next as { expedition?: ExpeditionState }).expedition = expedition;
  else delete (next as { expedition?: ExpeditionState }).expedition;
  const special = parseSpecialQuests(p.specialQuests);
  if (special) (next as { specialQuests?: SpecialQuestState }).specialQuests = special;
  else delete (next as { specialQuests?: SpecialQuestState }).specialQuests;
  const ids = (raw: unknown) =>
    Array.isArray(raw)
      ? [...new Set(raw.filter((x): x is string => typeof x === "string" && x.length > 0 && x.length <= 20))].slice(0, 20)
      : [];
  const tiers = ids(p.arenaTiers);
  if (tiers.length) (next as { arenaTiers?: readonly string[] }).arenaTiers = tiers;
  else delete (next as { arenaTiers?: readonly string[] }).arenaTiers;
  const pvpTiers = ids(p.pvpTiers);
  if (pvpTiers.length) (next as { pvpTiers?: readonly string[] }).pvpTiers = pvpTiers;
  else delete (next as { pvpTiers?: readonly string[] }).pvpTiers;
  const modeTiers =
    p.modeTiers && typeof p.modeTiers === "object" && !Array.isArray(p.modeTiers)
      ? Object.fromEntries(
          Object.entries(p.modeTiers as Record<string, unknown>)
            .filter(([k]) => k.length > 0 && k.length <= 20)
            .slice(0, 20)
            .map(([k, v]) => [k, ids(v)] as const)
            .filter(([, v]) => v.length > 0),
        )
      : {};
  if (Object.keys(modeTiers).length) (next as { modeTiers?: Record<string, readonly string[]> }).modeTiers = modeTiers;
  else delete (next as { modeTiers?: Record<string, readonly string[]> }).modeTiers;
  const formationTiers = ids(p.formationTiers);
  if (formationTiers.length) (next as { formationTiers?: readonly string[] }).formationTiers = formationTiers;
  else delete (next as { formationTiers?: readonly string[] }).formationTiers;
  const wins = p.formationWins;
  if (Number.isInteger(wins) && (wins as number) > 0) (next as { formationWins?: number }).formationWins = Math.min(wins as number, 1_000_000);
  else delete (next as { formationWins?: number }).formationWins;
  const survivalTiers = ids(p.survivalTiers);
  if (survivalTiers.length) (next as { survivalTiers?: readonly string[] }).survivalTiers = survivalTiers;
  else delete (next as { survivalTiers?: readonly string[] }).survivalTiers;
  const formation = parseFormationCollection(p.formation);
  if (formation) (next as { formation?: FormationCollectionState }).formation = formation;
  else delete (next as { formation?: FormationCollectionState }).formation;
  const autoRewards = parseAutoRewards(p.autoRewards);
  if (autoRewards.length) (next as { autoRewards?: readonly AutoReward[] }).autoRewards = autoRewards;
  else delete (next as { autoRewards?: readonly AutoReward[] }).autoRewards;
  if (typeof p.autoClaimDay === "string" && /^\d{4}-\d{2}-\d{2}$/.test(p.autoClaimDay)) (next as { autoClaimDay?: string }).autoClaimDay = p.autoClaimDay;
  else delete (next as { autoClaimDay?: string }).autoClaimDay;
  return Array.isArray(p.team) && validTeam(next, p.team)
    ? { ...next, team: p.team }
    : next;
}

// ——— Thao tác trên hồ sơ (client gửi ý định, server áp bằng chính các hàm này) ———

export type ProfileAction =
  /** Nâng kỹ năng theo ô ("o1".."o6"), nhân vật chính và nhân vật kèm như nhau. */
  | {
      readonly type: "upgrade";
      readonly character: string;
      readonly key: string;
    }
  /** Mua nhân vật kèm ở cửa hàng bằng vàng (sứ quân: sau nhiệm vụ mốc Campaign V2 của họ). */
  | { readonly type: "buyCompanion"; readonly character: string }
  /** Chọn 2 nhân vật kèm đã có ra trận 3vs3. */
  | { readonly type: "chooseTeam"; readonly companions: readonly string[] }
  /** Đặt hệ và nghề mặc định của thủ lĩnh (Đinh Bộ Lĩnh); mọi chế độ mở sẵn theo lựa chọn này. */
  | { readonly type: "chooseLeader"; readonly element: Element; readonly profession: Profession }
  /** Mặc/tháo một món trong túi cho nhân vật (chính hoặc kèm). */
  | {
      readonly type: "equip" | "unequip";
      readonly character: string;
      readonly item: string;
    }
  /** Tự mặc đồ tốt nhất trong kho cho nhân vật; không lấy đồ của người khác. */
  | { readonly type: "equipBest"; readonly character: string }
  /** Ghép 3 món; `main` là vị trí món chính (lấy bộ của món này). */
  | {
      readonly type: "merge";
      readonly items: readonly string[];
      readonly main: number;
    }
  | { readonly type: "sell"; readonly item: string }
  | ({ readonly type: "buyGear" } & GearOrder)
  /** Doanh trại chiến dịch: đổi vàng lấy lương mang vào trận kế tiếp. */
  | { readonly type: "buyFood"; readonly amount: number }
  /** Điểm danh hôm nay. */
  | { readonly type: "checkIn" }
  /** Nhận thưởng nhiệm vụ ngày/tuần hoặc thành tựu đã xong. */
  | { readonly type: "claimQuest"; readonly id: string }
  | { readonly type: "claimAchievement"; readonly id: string }
  /** Ghi thêm địa danh Trận Đồ đã khai thông (id lạ bị bỏ qua). */
  | { readonly type: "collectPlaces"; readonly ids: readonly string[] }
  /** Cường hóa một món trong kho lên cấp kế (Đá Cường Hóa + vàng). */
  | { readonly type: "enhance"; readonly item: string; readonly to?: number }
  /** Mua vật phẩm ở Cửa Hàng: Đá Cường Hóa, sách kinh nghiệm hoặc phiếu Tầm Tướng Ký. */
  | { readonly type: "buyItem"; readonly item: ShopItemId; readonly amount: number }
  /** Dùng sách kinh nghiệm cho một tướng đã có. */
  | { readonly type: "useXpBook"; readonly character: string; readonly amount: number }
  /** Lên một bậc đột phá cho tướng đã đạt cấp tối đa và đủ kinh nghiệm dư. */
  | { readonly type: "breakThrough"; readonly character: string }
  /** Xóa thư thưởng tự nhận đã đọc trong Hòm thư (id theo autoRewardId). */
  | { readonly type: "deleteMail"; readonly ids: readonly string[] };

/**
 * Vật phẩm bán ở Cửa Hàng (Shan 19/11/2026). Đá Cường Hóa cộng vào `stones`; sách kinh nghiệm vào `xpBooks`, mỗi cuốn
 * +XP_BOOK_XP kinh nghiệm khi dùng. Giá là điểm xuất phát, chờ Shan duyệt. Phiếu Tầm Tướng Ký bán từ 23/12/2026 (Shan cho
 * bán, giao Claude đặt giá): 300 vàng, chỉ cho người đã vào chế độ, giữ tối đa TTK_MAX_TICKETS.
 */
export type ShopItemId = "stone" | "xpBook" | "ttkTicket";
export const SHOP_ITEM_PRICE: Readonly<Record<ShopItemId, number>> = { stone: 200, xpBook: 120, ttkTicket: 300 };
export const XP_BOOK_XP = 250;
/** Số tối đa mỗi loại vật phẩm được giữ, và số tối đa mỗi lần mua hoặc dùng. */
export const ITEM_STACK_MAX = 999;

function buyItem(profile: Profile, item: ShopItemId, amount: number): ProfileActionResult {
  const n = Math.floor(amount);
  if (!(item in SHOP_ITEM_PRICE) || n <= 0 || n > ITEM_STACK_MAX) return { ok: false, error: "invalidItem" };
  const ttk = profile.tamTuongKy;
  if (item === "ttkTicket" && !ttk) return { ok: false, error: "invalidItem" };
  const have = item === "stone" ? profile.stones : item === "xpBook" ? (profile.xpBooks ?? 0) : ttk!.tickets;
  if (have + n > (item === "ttkTicket" ? TTK_MAX_TICKETS : ITEM_STACK_MAX)) return { ok: false, error: "stackFull" };
  const cost = n * SHOP_ITEM_PRICE[item];
  if (profile.gold < cost) return { ok: false, error: "notEnoughGold" };
  if (item === "ttkTicket") return { ok: true, profile: { ...profile, gold: profile.gold - cost, tamTuongKy: grantTickets(ttk!, n) } };
  return {
    ok: true,
    profile: { ...profile, gold: profile.gold - cost, ...(item === "stone" ? { stones: have + n } : { xpBooks: have + n }) },
  };
}

/** Một cách dùng sách: số cuốn và tiến trình sau khi dùng (tướng cấp tối đa thì đã tính lên bậc đột phá). */
export interface GrowthPlan {
  readonly books: number;
  readonly progress: CharacterProgress;
}

/** Tiến trình sau `books` cuốn sách; tướng cấp tối đa đủ kinh nghiệm thì lên luôn một bậc đột phá. */
function afterBooks(p: CharacterProgress, books: number): CharacterProgress {
  const next = addXp(p, books * XP_BOOK_XP).progress;
  if (p.level < MAX_LEVEL) return next;
  const r = breakThrough(next);
  return r.ok ? r.progress : next;
}

/**
 * Bước nâng kế tiếp của một tướng (cấp kế, hoặc bậc đột phá kế khi đã cấp tối đa) và số sách còn thiếu, không xét số sách
 * đang có; null khi đã đủ mọi bậc.
 */
export function nextGrowth(p: CharacterProgress): GrowthPlan | null {
  const tier = breakthroughXp(p);
  if (p.level >= MAX_LEVEL && !tier) return null;
  const missing = tier ? tier.need - tier.have : totalXpFor(p.level + 1) - p.xp;
  const books = Math.max(0, Math.ceil(missing / XP_BOOK_XP));
  return { books, progress: afterBooks(p, books) };
}

/** Mọi mức nâng làm được với `have` cuốn sách: mỗi phần tử lên thêm ít nhất một cấp; đột phá thì từng bậc một. */
export function growthPlans(p: CharacterProgress, have: number): GrowthPlan[] {
  const plans: GrowthPlan[] = [];
  for (let at = p; ; ) {
    const step = nextGrowth(at);
    const books = (plans.at(-1)?.books ?? 0) + (step?.books ?? 0);
    if (!step || books > have) return plans;
    plans.push({ books, progress: step.progress });
    if (step.progress.level >= MAX_LEVEL) return plans;
    at = step.progress;
  }
}

/** Dùng `amount` sách cho một tướng; không dùng quá số cuốn cần để đủ mọi bậc đột phá. */
function readXpBooks(profile: Profile, character: string, amount: number): ProfileActionResult {
  const n = Math.floor(amount);
  if (n <= 0 || n > ITEM_STACK_MAX) return { ok: false, error: "invalidItem" };
  if (character !== MAIN_ID && (!companionById(character) || !ownsCompanion(profile, character))) return { ok: false, error: "notOwned" };
  const have = profile.xpBooks ?? 0;
  if (have < n) return { ok: false, error: "noBooks" };
  const p = progressOf(profile, character);
  const room = breakthroughTotalXp(BREAKTHROUGH_MAX) - p.xp;
  if (room <= 0) return { ok: false, error: "maxLevel" };
  const used = Math.min(n, Math.ceil(room / XP_BOOK_XP));
  const gain = addXp(p, used * XP_BOOK_XP);
  const left = have - used;
  const next: { -readonly [K in keyof Profile]: Profile[K] } = { ...withProgress(profile, character, gain.progress) };
  if (left > 0) next.xpBooks = left;
  else delete next.xpBooks;
  return { ok: true, profile: next };
}

export type ProfileError =
  | ProgressError
  | InventoryError
  | "foodFull"
  | "stackFull"
  | "noBooks"
  | QuestError;

/** Mua lương ở doanh trại; mua quá mức tối đa thì chỉ tính phần còn chứa được. */
function buyFood(profile: Profile, amount: number): ProfileActionResult {
  const room = CAMPAIGN_FOOD_MAX - profile.campaign.supply;
  const n = Math.min(Math.floor(amount), room);
  if (room <= 0) return { ok: false, error: "foodFull" };
  if (n <= 0) return { ok: false, error: "invalidItem" };
  const cost = n * FOOD_PRICE;
  if (profile.gold < cost) return { ok: false, error: "notEnoughGold" };
  return {
    ok: true,
    profile: {
      ...profile,
      gold: profile.gold - cost,
      campaign: { ...profile.campaign, supply: profile.campaign.supply + n },
    },
  };
}
export type ProfileActionResult =
  | { readonly ok: true; readonly profile: Profile }
  | { readonly ok: false; readonly error: ProfileError };

/**
 * Nhân vật `id` đã mở bán chưa: sứ quân mở khi đã xong nhiệm vụ Campaign V2 tương ứng (freeze mục 5,
 * M08–M21), không còn theo màn 13 màn cũ; còn lại mở sẵn.
 */
export function shopUnlocked(profile: Profile, id: string): boolean {
  const mission = warlordUnlockMission(id);
  return mission === undefined || profile.campaign.completed.includes(mission);
}

export type CampaignResetEnvironment = "development" | "test" | "production";
export type CampaignResetResult =
  | { readonly ok: true; readonly profile: Profile }
  | { readonly ok: false; readonly error: "campaignResetForbidden" };

/**
 * Explicit development-only reset. Raid tiers and every non-Campaign profile
 * field survive; calling it repeatedly produces the same profile.
 */
export function resetCampaignProgressForDev(
  profile: Profile,
  environment: CampaignResetEnvironment | string,
): CampaignResetResult {
  if (environment !== "development" && environment !== "test")
    return { ok: false, error: "campaignResetForbidden" };
  return {
    ok: true,
    profile: {
      ...profile,
      campaign: { ...NEW_CAMPAIGN, raids: profile.campaign.raids },
    },
  };
}

/** Mua nhân vật kèm ở cửa hàng: trừ vàng, nhân vật vào hồ sơ ở cấp 1. Sứ quân cần qua nhiệm vụ mốc V2 của họ trước. */
function buyCompanion(profile: Profile, id: string): ProfileActionResult {
  const price = shopPrice(id);
  if (price === undefined) return { ok: false, error: "invalidSkill" };
  if (ownsCompanion(profile, id)) return { ok: false, error: "owned" };
  if (!shopUnlocked(profile, id)) return { ok: false, error: "locked" };
  if (profile.gold < price) return { ok: false, error: "notEnoughGold" };
  return {
    ok: true,
    profile: {
      ...profile,
      gold: profile.gold - price,
      companions: { ...profile.companions, [id]: NEW_PROGRESS },
    },
  };
}

/**
 * Phiếu Tầm Tướng Ký kèm thưởng nhiệm vụ (Design Freeze P-10): nhận nốt nhiệm vụ ngày cuối cùng +1, nhiệm vụ tuần
 * “Thắng 15 trận” +2, mỗi mốc điểm danh tháng (7, 14, 21, 28 ngày) +1. Chỉ cộng cho người đã vào Tầm Tướng Ký (có `tamTuongKy`); mỗi lần nhận
 * nhiệm vụ chỉ xảy ra một lần mỗi kỳ nên phiếu cũng vậy.
 */
export const TTK_TICKETS_DAILY_ALL = 1;
export const TTK_TICKETS_WEEKLY_WIN15 = 2;
/** Phiếu kèm mỗi mốc điểm danh trong tháng (7, 14, 21, 28 ngày), thay cho phiếu ngày 7 của chuỗi cũ. */
export const TTK_TICKETS_CHECKIN_MILESTONE = 1;

function ttkTicketsFor(action: { readonly type: "checkIn" } | { readonly type: "claimQuest"; readonly id: string }, quests: QuestState): number {
  if (action.type === "checkIn") return checkInMilestone(quests.checkIn.days.length) ? TTK_TICKETS_CHECKIN_MILESTONE : 0;
  if (action.id === "w.win15") return TTK_TICKETS_WEEKLY_WIN15;
  // Nhiệm vụ đánh cờ (d.board, 23/11/2026) không nằm trong điều kiện "nhận đủ": giữ nguyên mức phiếu cũ cho người không chơi cờ.
  const daily = DAILY_QUESTS.filter((q) => q.stat !== "board").map((q) => q.id);
  return daily.includes(action.id) && daily.every((id) => quests.claimed.includes(id)) ? TTK_TICKETS_DAILY_ALL : 0;
}

/**
 * Tự nhận nhiệm vụ ngày/tuần đã xong mà chưa bấm nhận khi kỳ của nó đã qua (trước khi rollQuests xóa tiến độ kỳ cũ):
 * cộng vàng, phiếu Tầm Tướng Ký như khi tự bấm và ghi dòng vào `autoRewards`. Gọi lại nhiều lần không cộng trùng vì
 * nhiệm vụ đã vào `claimed` của kỳ cũ. Tiện thể bỏ thư quá MAIL_KEEP_DAYS ngày; không có gì đổi thì trả đúng hồ sơ cũ.
 */
export function settleForgottenQuests(before: Profile, now: number): { readonly profile: Profile; readonly items: readonly AutoReward[] } {
  const profile = expireAutoRewards(before, now);
  const q = profile.quests;
  const items: AutoReward[] = [];
  let claimed = q.claimed;
  let tickets = 0;
  const take = (defs: typeof DAILY_QUESTS, stats: QuestState["dayStats"], period: string) => {
    for (const def of defs) {
      if ((stats[def.stat] ?? 0) < def.target || claimed.includes(def.id)) continue;
      claimed = [...claimed, def.id];
      const t = profile.tamTuongKy ? ttkTicketsFor({ type: "claimQuest", id: def.id }, { ...q, claimed }) : 0;
      tickets += t;
      items.push({ source: "quest", key: def.id, period, gold: def.gold, ...(t > 0 ? { tickets: t } : {}), at: now });
    }
  };
  if (q.day && q.day !== vnDay(now)) take(DAILY_QUESTS, q.dayStats, q.day);
  if (q.week && q.week !== vnWeek(now)) take(WEEKLY_QUESTS, q.weekStats, q.week);
  if (items.length === 0) return { profile, items };
  const gold = items.reduce((s, r) => s + r.gold, 0);
  const next: Profile = {
    ...profile,
    gold: profile.gold + gold,
    quests: { ...q, claimed },
    ...(profile.tamTuongKy && tickets > 0 ? { tamTuongKy: grantTickets(profile.tamTuongKy, tickets) } : {}),
  };
  return { profile: pushAutoRewards(next, items), items };
}

/**
 * `now` là giờ server (ms), cần cho điểm danh và nhiệm vụ theo ngày; các thao tác khác không dùng.
 */
export function applyProfileAction(
  profile: Profile,
  action: ProfileAction,
  now = 0,
): ProfileActionResult {
  if (action.type === "checkIn" || action.type === "claimQuest") {
    const r =
      action.type === "checkIn"
        ? checkIn(profile.quests, now)
        : claimQuest(profile.quests, action.id, now);
    if (!r.ok) return r;
    const tickets = ttkTicketsFor(action, r.quests);
    return {
      ok: true,
      profile: {
        ...profile,
        quests: r.quests,
        gold: profile.gold + r.gold,
        ...(profile.tamTuongKy && tickets > 0 ? { tamTuongKy: grantTickets(profile.tamTuongKy, tickets) } : {}),
      },
    };
  }
  if (action.type === "deleteMail") return { ok: true, profile: deleteAutoRewards(profile, action.ids) };
  if (action.type === "claimAchievement") {
    const def = achievementById(action.id);
    if (!def) return { ok: false, error: "noQuest" };
    const a = achievementProgress(profile, def);
    if (a.claimed) return { ok: false, error: "questClaimed" };
    if (!a.done) return { ok: false, error: "questNotDone" };
    return {
      ok: true,
      profile: {
        ...profile,
        gold: profile.gold + def.gold,
        quests: {
          ...profile.quests,
          achievements: [...profile.quests.achievements, def.id],
        },
      },
    };
  }
  if (action.type === "collectPlaces")
    return { ok: true, profile: { ...profile, formation: mergeCollection(profile.formation, action.ids) } };
  if (action.type === "chooseTeam") {
    return validTeam(profile, action.companions)
      ? { ok: true, profile: { ...profile, team: [...action.companions] } }
      : { ok: false, error: "notOwned" };
  }
  if (action.type === "chooseLeader") {
    if (!(ELEMENTS as readonly string[]).includes(action.element) || !isLeaderProfession(action.profession))
      return { ok: false, error: "invalidItem" };
    return { ok: true, profile: { ...profile, element: action.element, profession: action.profession } };
  }
  if (action.type === "buyCompanion")
    return buyCompanion(profile, action.character);
  if (action.type === "equip")
    return equipItem(profile, action.character, action.item);
  if (action.type === "equipBest") return equipBest(profile, action.character);
  if (action.type === "unequip")
    return unequipItem(profile, action.character, action.item);
  if (action.type === "merge")
    return mergeGear(profile, action.items, action.main);
  if (action.type === "sell") return sellItem(profile, action.item);
  if (action.type === "buyGear") return buyGear(profile, action);
  if (action.type === "buyFood") return buyFood(profile, action.amount);
  if (action.type === "enhance") return enhanceItem(profile, action.item, action.to);
  if (action.type === "buyItem") return buyItem(profile, action.item, action.amount);
  if (action.type === "useXpBook") return readXpBooks(profile, action.character, action.amount);
  if (action.type === "breakThrough") {
    const { character } = action;
    if (character !== MAIN_ID && (!companionById(character) || !ownsCompanion(profile, character))) return { ok: false, error: "notOwned" };
    const r = breakThrough(progressOf(profile, character));
    return r.ok ? { ok: true, profile: withProgress(profile, character, r.progress) } : r;
  }
  // Còn lại là nâng kỹ năng: mọi nhân vật nâng theo ô.
  if (action.type !== "upgrade") return { ok: false, error: "invalidItem" };
  const isMain = action.character === MAIN_ID;
  if (!isMain && !companionById(action.character))
    return { ok: false, error: "invalidSkill" };
  if (!isMain && !ownsCompanion(profile, action.character))
    return { ok: false, error: "notOwned" };
  const r = upgradeSkill(
    progressOf(profile, action.character),
    action.key,
    null,
  );
  return r.ok
    ? { ok: true, profile: withProgress(profile, action.character, r.progress) }
    : r;
}

/** Kiểm tra hình dạng thao tác gửi lên; null khi không hợp lệ. */
/** Current clients explicitly version slot upgrades so an old cached UI cannot upgrade the wrong skill. */
export function profileActionPayload(action:ProfileAction){
 return action.type==='upgrade'?{...action,skillLayout:2 as const}:action;
}

export function parseProfileAction(x: unknown): ProfileAction | null {
  const a = x as Record<string, unknown> | null;
  if (!a || typeof a !== "object") return null;
  if (a.type === "chooseTeam") {
    const ids = a.companions;
    return Array.isArray(ids) &&
      ids.length === 2 &&
      ids.every((id) => typeof id === "string")
      ? { type: "chooseTeam", companions: ids as string[] }
      : null;
  }
  if (a.type === "chooseLeader")
    return typeof a.element === "string" && typeof a.profession === "string"
      ? { type: "chooseLeader", element: a.element as Element, profession: a.profession as Profession }
      : null;
  if (a.type === "merge") {
    const ids = a.items;
    return Array.isArray(ids) &&
      ids.length === 3 &&
      ids.every((id) => typeof id === "string") &&
      Number.isInteger(a.main)
      ? { type: "merge", items: ids as string[], main: a.main as number }
      : null;
  }
  if (a.type === "sell")
    return typeof a.item === "string" ? { type: "sell", item: a.item } : null;
  if (a.type === "checkIn") return { type: "checkIn" };
  if (a.type === "deleteMail")
    return Array.isArray(a.ids) && a.ids.length <= 100 && a.ids.every((id) => typeof id === "string")
      ? { type: "deleteMail", ids: a.ids as string[] }
      : null;
  if (a.type === "collectPlaces")
    return Array.isArray(a.ids) && a.ids.length <= 100 && a.ids.every((id) => typeof id === "string")
      ? { type: "collectPlaces", ids: a.ids as string[] }
      : null;
  if (a.type === "claimQuest" || a.type === "claimAchievement")
    return typeof a.id === "string"
      ? a.type === "claimQuest"
        ? { type: "claimQuest", id: a.id }
        : { type: "claimAchievement", id: a.id }
      : null;
  if (a.type === "buyFood")
    return Number.isInteger(a.amount)
      ? { type: "buyFood", amount: a.amount as number }
      : null;
  if (a.type === "enhance") {
    if (typeof a.item !== "string" || (a.to !== undefined && !Number.isInteger(a.to))) return null;
    return { type: "enhance", item: a.item, ...(a.to === undefined ? {} : { to: a.to as number }) };
  }
  if (a.type === "buyItem")
    return (a.item === "stone" || a.item === "xpBook" || a.item === "ttkTicket") && Number.isInteger(a.amount) ? { type: "buyItem", item: a.item, amount: a.amount as number } : null;
  if (a.type === "useXpBook")
    return typeof a.character === "string" && Number.isInteger(a.amount) ? { type: "useXpBook", character: a.character, amount: a.amount as number } : null;
  if (a.type === "buyGear") {
    if (
      typeof a.slot !== "string" ||
      typeof a.element !== "string" ||
      typeof a.set !== "string" ||
      typeof a.tier !== "number"
    )
      return null;
    if (a.profession !== undefined && typeof a.profession !== "string")
      return null;
    // Giá trị cụ thể do buyGear kiểm tra.
    return {
      type: "buyGear",
      slot: a.slot as GearSlot,
      element: a.element as Element,
      set: a.set,
      tier: a.tier as Tier,
      ...(a.profession === undefined
        ? {}
        : { profession: a.profession as Profession }),
    };
  }
  if (typeof a.character !== "string") return null;
  if (
    (a.type === "equip" || a.type === "unequip") &&
    typeof a.item === "string"
  ) {
    return { type: a.type, character: a.character, item: a.item };
  }
  if (a.type === "equipBest") return { type: "equipBest", character: a.character };
  if (a.type === "breakThrough") return { type: "breakThrough", character: a.character };
  if (a.type === "buyCompanion")
    return { type: "buyCompanion", character: a.character };
  if (a.type === "upgrade" && typeof a.key === "string") {
    if(a.skillLayout!==undefined&&a.skillLayout!==2)return null;
    if((a.key==='o4'||a.key==='o5')&&a.skillLayout!==2)return null;
    return { type: "upgrade", character: a.character, key: a.key };
  }
  return null;
}
