"use client";

// Mỗi màn của /game là một gói mã riêng (19/12/2026): trước đây GameShell nạp tĩnh cả 25 màn nên route nào cũng tải
// khoảng 1,1 MB JS. Giờ trang chỉ tải mã của màn đang mở; link sang màn khác nạp trước gói của màn đó (scenePrefetch.ts).
//
// `dynamic(() => import("…"))` phải viết thẳng đường dẫn để Next biết gói nào cần cho bản SSR.

import dynamic from "next/dynamic";
import { ModeScreen, ModeSkeleton } from "@/components/game-ui";
import { ScenePending } from "./SceneSkeleton";

const loading = () => <ModeScreen card><ModeSkeleton chrome={false} /></ModeScreen>;

export const DemoGame = dynamic(() => import("./battle/DemoGame"), { loading });
export const CampaignScreen = dynamic(() => import("./campaign/CampaignScreen"), { loading: () => <ScenePending scene="CAMPAIGN" /> });
export const TrialScreen = dynamic(() => import("./trial/TrialScreen"), { loading: () => <ScenePending scene="TRIAL" /> });
export const DestinyScreen = dynamic(() => import("./destiny/DestinyScreen"), { loading: () => <ScenePending scene="DESTINY" /> });
export const SurvivalScreen = dynamic(() => import("./survival/SurvivalScreen"), { loading: () => <ScenePending scene="SURVIVAL" /> });
export const DailyScreen = dynamic(() => import("./daily/DailyScreen"), { loading: () => <ScenePending scene="DAILY" /> });
export const ArenaScreen = dynamic(() => import("./arena/ArenaScreen"), { loading: () => <ScenePending scene="ARENA" /> });
export const FormationScreen = dynamic(() => import("./formation/FormationScreen"), { loading: () => <ScenePending scene="FORMATION" /> });
export const TamTuongKyScreen = dynamic(() => import("./tam-tuong-ky/TamTuongKyScreen"), { loading: () => <ScenePending scene="TAM_TUONG_KY" /> });
export const ExpeditionScreen = dynamic(() => import("./expedition/ExpeditionScreen"), { loading: () => <ScenePending scene="EXPEDITION" /> });
export const KhaiLoScreen = dynamic(() => import("./khai-lo/KhaiLoScreen"), { loading: () => <ScenePending scene="KHAI_LO" /> });
export const DoThamScreen = dynamic(() => import("./do-tham/DoThamScreen"), { loading: () => <ScenePending scene="DO_THAM" /> });
export const SuLoScreen = dynamic(() => import("./su-lo/SuLoScreen"), { loading: () => <ScenePending scene="SU_LO" /> });
export const TamQuanKyScreen = dynamic(() => import("./tam-quan-ky/TamQuanKyScreen"), { loading: () => <ScenePending scene="TAM_QUAN_KY" /> });
export const VayThanhKyScreen = dynamic(() => import("./vay-thanh-ky/VayThanhKyScreen"), { loading: () => <ScenePending scene="VAY_THANH_KY" /> });
export const TradeScreen = dynamic(() => import("./trade/TradeScreen"), { loading: () => <ScenePending scene="TRADE" /> });
export const DienTrangKyScreen = dynamic(() => import("./dien-trang-ky/DienTrangKyScreen"), { loading: () => <ScenePending scene="DIEN_TRANG_KY" /> });
export const QuestsScreen = dynamic(() => import("./quests/QuestsScreen"), { loading: () => <ScenePending scene="QUESTS" /> });
export const TiersScreen = dynamic(() => import("./tiers/TiersScreen"), { loading: () => <ScenePending scene="TIERS" /> });
export const CombosScreen = dynamic(() => import("./combos/CombosScreen"), { loading: () => <ScenePending scene="COMBOS" /> });
export const ShopScreen = dynamic(() => import("./shop/ShopScreen"), { loading: () => <ScenePending scene="SHOP" /> });
export const HonorsScreen = dynamic(() => import("./leaderboard/HonorsScreen"), { loading: () => <ScenePending scene="LEADERBOARD" /> });
export const ProfileScreen = dynamic(() => import("./profile/ProfileScreen"), { loading: () => <ScenePending scene="PROFILE" /> });
