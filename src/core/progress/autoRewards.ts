// Thưởng bỏ quên được server tự nhận thay người chơi (Shan chốt 22/12/2026: "Tự cộng, hiện hộp báo", mẫu "Thư hệ thống").
// Mỗi lần tự nhận ghi một dòng vào `profile.autoRewards`; giao diện gom dòng thành thư trong Hòm thư, người chơi đọc rồi
// gửi `deleteMail` để xóa. Vàng, phiếu đã cộng từ lúc tự nhận.

/** Nguồn thưởng: nhiệm vụ ngày/tuần, thưởng hạng một kỳ, ván thắng Trận Đồ một kỳ. */
export type AutoRewardSource = "quest" | "rank" | "formation";

export interface AutoReward {
  readonly source: AutoRewardSource;
  /** Id nhiệm vụ, chế độ xếp hạng hoặc bậc Trận Đồ. */
  readonly key: string;
  /** Ngày ("YYYY-MM-DD") hoặc tuần của kỳ được thưởng. */
  readonly period: string;
  readonly gold: number;
  readonly tickets?: number;
  readonly bundles?: number;
  readonly stones?: number;
  /** Lúc server tự nhận (ms). */
  readonly at: number;
}

/** Giữ tối đa chừng này dòng trong Hòm thư; dòng cũ nhất rơi trước (vàng vẫn đã cộng). */
export const AUTO_REWARDS_MAX = 60;

/** Thư tự xóa sau chừng này ngày kể từ lúc gửi, đã đọc hay chưa (Shan 23/12/2026); vàng vẫn đã cộng. */
export const MAIL_KEEP_DAYS = 30;
const MAIL_KEEP_MS = MAIL_KEEP_DAYS * 24 * 60 * 60 * 1000;

/** Thưởng hạng và Trận Đồ chỉ tự nhận khi kỳ đã khép quá mốc này, để người chơi còn tự bấm nhận. */
export const AUTO_CLAIM_GRACE_MS = 24 * 60 * 60 * 1000;

const SOURCES: readonly AutoRewardSource[] = ["quest", "rank", "formation"];

const count = (v: unknown) => (Number.isSafeInteger(v) && (v as number) > 0 ? (v as number) : 0);
const shortText = (v: unknown) => (typeof v === "string" && v.length > 0 && v.length <= 40 ? v : null);

function parseOne(raw: unknown): AutoReward | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const key = shortText(r.key);
  const period = shortText(r.period);
  if (!SOURCES.includes(r.source as AutoRewardSource) || !key || !period || !Number.isSafeInteger(r.at)) return null;
  const tickets = count(r.tickets);
  const bundles = count(r.bundles);
  const stones = count(r.stones);
  return {
    source: r.source as AutoRewardSource,
    key,
    period,
    gold: count(r.gold),
    ...(tickets ? { tickets } : {}),
    ...(bundles ? { bundles } : {}),
    ...(stones ? { stones } : {}),
    at: r.at as number,
  };
}

export function parseAutoRewards(raw: unknown): readonly AutoReward[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((x) => parseOne(x) ?? []).slice(-AUTO_REWARDS_MAX);
}

/** Thêm các dòng vừa tự nhận vào danh sách chờ xem. */
export function pushAutoRewards<P extends { readonly autoRewards?: readonly AutoReward[] }>(profile: P, items: readonly AutoReward[]): P {
  if (items.length === 0) return profile;
  return { ...profile, autoRewards: [...(profile.autoRewards ?? []), ...items].slice(-AUTO_REWARDS_MAX) };
}

/** Mã một dòng để xóa thư: nguồn, khóa, kỳ (mỗi dòng là duy nhất vì mỗi kỳ chỉ nhận một lần). */
export const autoRewardId = (r: Pick<AutoReward, "source" | "key" | "period">) => `${r.source}:${r.key}:${r.period}`;

/** Giữ lại các dòng thỏa `keep`; không bỏ dòng nào thì trả đúng hồ sơ cũ, hết dòng thì bỏ cả trường. */
function keepAutoRewards<P extends { readonly autoRewards?: readonly AutoReward[] }>(profile: P, keep: (r: AutoReward) => boolean): P {
  const all = profile.autoRewards ?? [];
  const rest = all.filter(keep);
  if (rest.length === all.length) return profile;
  const next = { ...profile, autoRewards: rest };
  if (rest.length === 0) delete (next as { autoRewards?: readonly AutoReward[] }).autoRewards;
  return next;
}

/** Xóa các dòng (thư) người chơi đã đọc; id lạ bị bỏ qua. Vàng đã cộng từ lúc tự nhận nên xóa không mất gì. */
export function deleteAutoRewards<P extends { readonly autoRewards?: readonly AutoReward[] }>(profile: P, ids: readonly string[]): P {
  const drop = new Set(ids);
  return keepAutoRewards(profile, (r) => !drop.has(autoRewardId(r)));
}

/** Bỏ thư đã gửi quá MAIL_KEEP_DAYS ngày. */
export function expireAutoRewards<P extends { readonly autoRewards?: readonly AutoReward[] }>(profile: P, now: number): P {
  return keepAutoRewards(profile, (r) => now - r.at <= MAIL_KEEP_MS);
}
