// Tự nhận thưởng bỏ quên khi người chơi mở game (Shan chốt 22/12/2026). Nhiệm vụ ngày/tuần tự nhận ở mọi lần ghi hồ sơ
// (updateProfile); thưởng hạng và Trận Đồ cần đọc bảng xếp hạng nên chỉ dò mỗi ngày một lần, lúc tải hồ sơ đầu tiên
// trong ngày. Mỗi khoản tự nhận thành một dòng trong Hòm thư (profile.autoRewards).

import { vnDay } from "@/core";
import { autoClaimFormation, type FormationDeps } from "./formation";
import { loadProfile, loadSettledProfile, updateProfile, type ProfileStore, type StoredProfile } from "./profiles";
import { autoClaimRankRewards, type RankRewardDeps } from "./rankRewards";

export interface AutoRewardDeps {
  readonly profiles: ProfileStore;
  readonly rank: () => RankRewardDeps;
  readonly formation: () => FormationDeps;
  readonly now: number;
}

/** Hồ sơ cho GET /api/profile sau khi đã tự nhận thưởng bỏ quên. Lỗi khi dò thưởng không làm hỏng việc tải hồ sơ. */
export async function openProfile(deps: AutoRewardDeps, ownerId: string): Promise<StoredProfile> {
  const stored = await loadSettledProfile(deps.profiles, ownerId, deps.now);
  const today = vnDay(deps.now);
  if (stored.profile.autoClaimDay === today) return stored;
  try {
    await autoClaimRankRewards(deps.rank(), ownerId);
    await autoClaimFormation(deps.formation(), ownerId);
  } catch (e) {
    console.error("Không tự nhận được thưởng bỏ quên", ownerId, e);
    return loadProfile(deps.profiles, ownerId);
  }
  const r = await updateProfile(deps.profiles, ownerId, (p) => ({ ok: true as const, profile: { ...p, autoClaimDay: today } }), deps.now);
  return r.ok ? r.stored : loadProfile(deps.profiles, ownerId);
}
