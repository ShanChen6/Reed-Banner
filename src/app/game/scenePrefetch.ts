// Nạp trước gói mã của một màn /game khi chuột lướt qua, chạm hay focus vào link sang màn đó (SceneLink), để lúc bấm
// gần như không phải chờ. Trỏ tới đúng các module mà sceneScreens.tsx nạp bằng next/dynamic, bundler dùng chung gói.
// Tách khỏi sceneScreens.tsx để SceneContext không kéo theo vòng import tới các màn.

import type { Scene } from "./scene";

const PREFETCH: Partial<Record<Scene, () => Promise<unknown>>> = {
  PLAYING: () => import("./battle/DemoGame"),
  PRACTICE: () => import("./battle/DemoGame"),
  CAMPAIGN: () => import("./campaign/CampaignScreen"),
  TRIAL: () => import("./trial/TrialScreen"),
  DESTINY: () => import("./destiny/DestinyScreen"),
  SURVIVAL: () => import("./survival/SurvivalScreen"),
  DAILY: () => import("./daily/DailyScreen"),
  ARENA: () => import("./arena/ArenaScreen"),
  FORMATION: () => import("./formation/FormationScreen"),
  TAM_TUONG_KY: () => import("./tam-tuong-ky/TamTuongKyScreen"),
  EXPEDITION: () => import("./expedition/ExpeditionScreen"),
  KHAI_LO: () => import("./khai-lo/KhaiLoScreen"),
  DO_THAM: () => import("./do-tham/DoThamScreen"),
  SU_LO: () => import("./su-lo/SuLoScreen"),
  TAM_QUAN_KY: () => import("./tam-quan-ky/TamQuanKyScreen"),
  VAY_THANH_KY: () => import("./vay-thanh-ky/VayThanhKyScreen"),
  TRADE: () => import("./trade/TradeScreen"),
  DIEN_TRANG_KY: () => import("./dien-trang-ky/DienTrangKyScreen"),
  QUESTS: () => import("./quests/QuestsScreen"),
  TIERS: () => import("./tiers/TiersScreen"),
  COMBOS: () => import("./combos/CombosScreen"),
  SHOP: () => import("./shop/ShopScreen"),
  LEADERBOARD: () => import("./leaderboard/HonorsScreen"),
  PROFILE: () => import("./profile/ProfileScreen"),
};

const started = new Set<Scene>();

/** Nạp trước gói mã của một màn (mỗi màn một lần trong phiên); lỗi mạng bỏ qua, lúc mở màn sẽ thử lại. */
export function prefetchScene(scene: Scene | null): void {
  if (!scene || started.has(scene)) return;
  const load = PREFETCH[scene];
  if (!load) return;
  started.add(scene);
  load().catch(() => started.delete(scene));
}
