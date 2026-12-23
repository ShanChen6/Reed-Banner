// Gọi API trận online (/api/battles). Server có thẩm quyền: client chỉ gửi ý định và hiển thị kết quả.

import { profileActionPayload } from "@/core";
import type {
  ArenaMember,
  BattleEvent,
  BattleRewards,
  CampaignFirstClearReward,
  CampaignMissionId,
  RaidResult,
  RaidTier,
  SurvivalResult,
  DailyScore,
  FighterConfig,
  MatchAction,
  GearItem,
  BattleState,
  Difficulty,
  Element,
  LevelUp,
  MatchView,
  Profession,
  Profile,
  ProfileAction,
} from "@/core";

export interface OnlineResponse {
  readonly id?: string;
  readonly view?: MatchView;
  readonly events?: readonly BattleEvent[];
  readonly error?: string;
  /** Phần thưởng đã cộng vào hồ sơ trên server, chỉ có ở response làm trận kết thúc. */
  readonly outcome?: {
    readonly rewards: BattleRewards;
    readonly levelUps: readonly LevelUp[];
    readonly drop: GearItem | null;
    readonly soldFor: number;
    /** Campaign V2: hoàn thành và thưởng lần đầu đã ghi trên server. */
    readonly campaignV2?: CampaignFirstClearReward;
    readonly raid?: RaidResult;
    readonly destiny?: { readonly floor: number; readonly won: boolean; readonly phase: "reward" | "done" };
    readonly survival?: SurvivalResult;
    readonly daily?: {
      readonly score: DailyScore;
      readonly rank: number | null;
    };
    readonly arena?: ArenaResult;
    /** Trận cuối nhiệm vụ nhân vật đặc biệt: nhân vật đã gia nhập chưa. */
    readonly specialQuest?: { readonly id: string; readonly joined: boolean };
  };
  /** Giờ server lúc trả lời (ms). */
  readonly now: number;
}

/** Trận online đang chơi dở, để tải lại trang vẫn tiếp tục được. */
export const ONLINE_BATTLE_KEY = "coLau.online.battle";

/**
 * View của server không có luồng ngẫu nhiên; gán 0 để dùng chung giao diện với bản offline. Client chỉ
 * dùng trạng thái này để hiển thị và kiểm tra trước nước đi, không bao giờ để sinh ô thật.
 */
export function toBattleState(view: MatchView): BattleState {
  return { ...view.battle, boardRng: 0, aiRng: 0 } as BattleState;
}

async function call(url: string, init?: RequestInit): Promise<OnlineResponse> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: { "content-type": "application/json" },
      cache: "no-store",
    });
    return (await res.json()) as OnlineResponse;
  } catch {
    return { error: "network", now: Date.now() };
  }
}

export function createOnline(input: {
  mode: "1v1" | "3v3";
  element: Element;
  profession: Profession;
  companions: readonly string[];
  difficulty: Difficulty;
  /** Đánh trùm: id sứ quân; server lấy thể thức, độ khó và đối thủ theo sứ quân và bậc. */
  raidBoss?: string;
  /** Đánh trùm: bậc của sứ quân `raidBoss`. */
  raid?: RaidTier;
  /** Campaign V2: nhiệm vụ có trận; server lấy thể thức, độ khó và đối thủ theo nhiệm vụ. */
  campaignMission?: CampaignMissionId;
  /** Campaign V2: lựa chọn trình diễn trước trận. */
  campaignChoice?: string;
  /** Sinh tồn: bắt đầu lượt chơi mới. */
  survival?: true;
  /** Sinh tồn: tối đa hai companion dự bị đã được chọn trước khi tạo run. */
  reserveCompanions?: readonly string[];
  /** Thử thách hằng ngày: đề của hôm nay. */
  daily?: true;
  /** Đấu trường: đánh đối thủ thứ mấy trong các đối thủ đang bày. */
  arena?: number;
  /** Trận cuối nhiệm vụ nhân vật đặc biệt (id nhân vật). */
  specialQuest?: string;
}): Promise<OnlineResponse> {
  return call("/api/battles", { method: "POST", body: JSON.stringify(input) });
}

export function fetchOnline(id: string): Promise<OnlineResponse> {
  return call(`/api/battles/${encodeURIComponent(id)}`);
}

export function actOnline(
  id: string,
  seq: number,
  action: MatchAction,
): Promise<OnlineResponse> {
  return call(`/api/battles/${encodeURIComponent(id)}/actions`, {
    method: "POST",
    body: JSON.stringify({ seq, action }),
  });
}

/** Đề thử thách hôm nay, lượt của mình và bảng xếp hạng (GET /api/daily). */
export interface DailyResponse {
  readonly day?: string;
  readonly setup?: {
    readonly team: readonly FighterConfig[];
    readonly foes: readonly FighterConfig[];
    readonly warlord: string;
    readonly difficulty: Difficulty;
  };
  readonly mine?: {
    readonly matchId: string;
    readonly result: DailyScore | null;
    readonly rank: number | null;
  } | null;
  readonly top?: readonly {
    readonly rank: number;
    readonly name: string;
    readonly avatar?: string | null;
    readonly mine: boolean;
    readonly score: DailyScore;
  }[];
  readonly error?: string;
}

export async function fetchDaily(): Promise<DailyResponse> {
  try {
    const res = await fetch("/api/daily", { cache: "no-store" });
    return (await res.json()) as DailyResponse;
  } catch {
    return { error: "network" };
  }
}

/** Kết quả đấu trường kèm phần thưởng cuối trận. */
export interface ArenaResult {
  readonly won: boolean;
  readonly opponent: string;
  readonly delta: number;
  readonly rating: number | null;
  readonly gold: number;
}

/** Trang đấu trường (GET/POST /api/arena). */
export interface ArenaResponse {
  readonly rating?: number;
  readonly rank?: number | null;
  readonly wins?: number;
  readonly losses?: number;
  readonly defenseWins?: number;
  readonly defenseLosses?: number;
  readonly goldFightsLeft?: number;
  readonly goldFightsPerDay?: number;
  readonly defense?: {
    readonly members: readonly ArenaMember[];
    readonly power: number;
  } | null;
  readonly offers?: readonly {
    readonly name: string;
    readonly rating: number;
    readonly members: readonly ArenaMember[];
    readonly power: number;
    readonly bot: boolean;
    /** Đội máy do sứ quân dẫn: tính cách và nét riêng của người dẫn đầu. */
    readonly leader?: { readonly personality: string; readonly quirk: string };
  }[];
  /** Id các bậc hạng đã nhận thưởng. */
  readonly tierClaims?: readonly string[];
  /** Kết quả lệnh nhận thưởng bậc. */
  readonly claimed?: { readonly tier: string; readonly gold: number; readonly item: GearItem | null; readonly soldFor: number };
  readonly claimError?: string;
  readonly error?: string;
}

/** Xem đấu trường; `action` đặt lại đội phòng thủ, đổi đối thủ, hoặc nhận thưởng bậc `tier`. */
export async function fetchArena(
  action?: "defend" | "refresh" | "claimTier",
  tier?: string,
): Promise<ArenaResponse> {
  try {
    const res = await fetch("/api/arena", {
      cache: "no-store",
      ...(action
        ? {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(tier ? { action, tier } : { action }),
          }
        : {}),
    });
    return (await res.json()) as ArenaResponse;
  } catch {
    return { error: "network" };
  }
}

export interface ProfileResponse {
  readonly profile?: Profile;
  readonly version?: number;
  readonly error?: string;
}

/** Sự kiện trên window báo vàng trong hồ sơ vừa đổi (detail là số vàng mới), để thanh header cập nhật theo. */
export const PROFILE_GOLD_EVENT = "colau:profile-gold";
/** Thư thưởng tự nhận (profile.autoRewards) mỗi lần tải hoặc đổi hồ sơ, cho Hòm thư ở header. */
export const PROFILE_MAIL_EVENT = "colau:profile-mail";

async function callProfile(init?: RequestInit): Promise<ProfileResponse> {
  try {
    const res = await fetch("/api/profile", {
      ...init,
      headers: { "content-type": "application/json" },
      cache: "no-store",
    });
    const body = (await res.json()) as ProfileResponse;
    if (body.profile) {
      window.dispatchEvent(new CustomEvent(PROFILE_GOLD_EVENT, { detail: body.profile.gold }));
      window.dispatchEvent(new CustomEvent(PROFILE_MAIL_EVENT, { detail: body.profile.autoRewards ?? [] }));
    }
    return body;
  } catch {
    return { error: "network" };
  }
}

/** Hai nơi cùng hỏi hồ sơ trong khoảng này (header và màn vừa mở) thì dùng chung một lượt gọi. */
const PROFILE_SHARE_MS = 100;
let shared: { readonly at: number; readonly call: Promise<ProfileResponse> } | null = null;

/** Hồ sơ tiến trình lưu trên server. */
export function fetchProfile(): Promise<ProfileResponse> {
  const now = performance.now();
  if (!shared || now - shared.at > PROFILE_SHARE_MS) shared = { at: now, call: callProfile() };
  return shared.call;
}

export interface CampaignEventResponse {
  readonly profile?: Profile;
  readonly outcome?: {
    readonly nodeId: CampaignMissionId;
    readonly choice: string;
    readonly historicalOutcome?: string;
    readonly firstClear: boolean;
    readonly rewardGold: number;
    readonly faction?: {
      readonly id: string;
      readonly status: string;
      readonly resolutionMethod: string;
      readonly recorded: boolean;
    };
    readonly worldLedger?: {
      readonly resolved: Readonly<Record<string, number>>;
      readonly resolvedCount: number;
    };
    readonly campaignCompleted?: boolean;
  };
  readonly error?: string;
}

/** Hoàn thành nhiệm vụ không có trận (story/diplomacy); server kiểm tra mở khóa, lựa chọn và chống nhận hai lần. */
/**
 * Gửi hoàn thành nhiệm vụ không có trận. `eventId` nên giữ nguyên khi thử lại cùng một lần trao lời; server vẫn
 * tự chống nhận hai lần theo nhiệm vụ.
 */
export async function completeCampaignEventOnline(
  nodeId: CampaignMissionId,
  choice: string,
  eventId: string = `${nodeId}-${crypto.randomUUID()}`,
): Promise<CampaignEventResponse> {
  try {
    const res = await fetch("/api/campaign/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        eventId,
        nodeId,
        choice,
      }),
    });
    return (await res.json()) as CampaignEventResponse;
  } catch {
    return { error: "network" };
  }
}

/** Gửi một thao tác (nâng kỹ năng, mua nhân vật, trang bị…); server kiểm tra luật và trả hồ sơ mới. */
export function sendProfileAction(
  action: ProfileAction,
): Promise<ProfileResponse> {
  return callProfile({
    method: "POST",
    body: JSON.stringify({ action: profileActionPayload(action) }),
  });
}

export const ONLINE_ERROR_TEXT: Record<string, string> = {
  network: "Tin báo đứt quãng, chưa liên lạc được máy chủ. Xin thử lại.",
  notFound: "Không tìm thấy trận này. Xin quay về Chiến Trường.",
  conflict: "Trận vừa đổi ở nơi khác, đã tải lại thế trận.",
  staleSeq: "Bàn cờ đã đổi (có thể vì hết giờ), đã tải lại thế trận.",
  badRequest: "Lệnh không hợp lệ. Xin tải lại trang rồi thử lại.",
  dailyDone: "Nhật Lệnh hôm nay đã nhận và đánh xong. Mai xin quay lại.",
  arenaGone: "Đối thủ này đã rời trường đấu. Xin chọn đối thủ khác.",
  locked: "Nhiệm vụ này chưa mở.",
  invalidChoice: "Lời đáp này không hợp với nhiệm vụ. Xin chọn lại.",
  notEvent: "Nhiệm vụ này phải xuất quân mới xong.",
  survivalActive: "Đang có lượt Trấn Ải chưa kết thúc. Xin tiếp tục hoặc dừng lượt đó trước khi mở lượt mới.",
};
