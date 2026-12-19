"use client";

// Mỗi màn của /game là một gói mã riêng (19/12/2026): trước đây GameShell nạp tĩnh cả 25 màn nên route nào cũng tải
// khoảng 1,1 MB JS. Giờ trang chỉ tải mã của màn đang mở; link sang màn khác nạp trước gói của màn đó (scenePrefetch.ts).
//
// `dynamic(() => import("…"))` phải viết thẳng đường dẫn để Next biết gói nào cần cho bản SSR.

import dynamic from "next/dynamic";
import { ModeLoading } from "@/components/game-ui";

const loading = () => <ModeLoading />;

export const DemoGame = dynamic(() => import("./battle/DemoGame"), { loading });
export const CampaignScreen = dynamic(() => import("./campaign/CampaignScreen"), { loading });
export const TrialScreen = dynamic(() => import("./trial/TrialScreen"), { loading });
export const DestinyScreen = dynamic(() => import("./destiny/DestinyScreen"), { loading });
export const SurvivalScreen = dynamic(() => import("./survival/SurvivalScreen"), { loading });
export const DailyScreen = dynamic(() => import("./daily/DailyScreen"), { loading });
export const ArenaScreen = dynamic(() => import("./arena/ArenaScreen"), { loading });
export const FormationScreen = dynamic(() => import("./formation/FormationScreen"), { loading });
export const TamTuongKyScreen = dynamic(() => import("./tam-tuong-ky/TamTuongKyScreen"), { loading });
export const ExpeditionScreen = dynamic(() => import("./expedition/ExpeditionScreen"), { loading });
export const KhaiLoScreen = dynamic(() => import("./khai-lo/KhaiLoScreen"), { loading });
export const DoThamScreen = dynamic(() => import("./do-tham/DoThamScreen"), { loading });
export const SuLoScreen = dynamic(() => import("./su-lo/SuLoScreen"), { loading });
export const TamQuanKyScreen = dynamic(() => import("./tam-quan-ky/TamQuanKyScreen"), { loading });
export const VayThanhKyScreen = dynamic(() => import("./vay-thanh-ky/VayThanhKyScreen"), { loading });
export const TradeScreen = dynamic(() => import("./trade/TradeScreen"), { loading });
export const DienTrangKyScreen = dynamic(() => import("./dien-trang-ky/DienTrangKyScreen"), { loading });
export const QuestsScreen = dynamic(() => import("./quests/QuestsScreen"), { loading });
export const TiersScreen = dynamic(() => import("./tiers/TiersScreen"), { loading });
export const CombosScreen = dynamic(() => import("./combos/CombosScreen"), { loading });
export const ShopScreen = dynamic(() => import("./shop/ShopScreen"), { loading });
export const HonorsScreen = dynamic(() => import("./leaderboard/HonorsScreen"), { loading });
export const ProfileScreen = dynamic(() => import("./profile/ProfileScreen"), { loading });
