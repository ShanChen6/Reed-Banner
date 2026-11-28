"use client";

// Màn chơi: một giao diện duy nhất, `currentScene` quyết định phân cảnh nào hiện ra. Phân cảnh lấy từ đường
// dẫn (usePathname) nên thanh địa chỉ, nút Back và state luôn khớp nhau; đổi phân cảnh chỉ render lại phần
// giữa, thanh header chung (header/GameHeader.tsx) giữ nguyên. Các phân cảnh tài khoản dựng sẵn ở server (cần
// cookie, nhà cung cấp OAuth) rồi truyền vào qua `auth`.

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import ArenaScreen from "./arena/ArenaScreen";
import AudioProvider from "./audio/AudioProvider";
import SceneAudio from "./audio/SceneAudio";
import UiSounds from "./audio/UiSounds";
import DemoGame from "./battle/DemoGame";
import CampaignScreen from "./campaign/CampaignScreen";
import DailyScreen from "./daily/DailyScreen";
import FormationScreen from "./formation/FormationScreen";
import KhaiLoScreen from "./khai-lo/KhaiLoScreen";
import DoThamScreen from "./do-tham/DoThamScreen";
import SuLoScreen from "./su-lo/SuLoScreen";
import TamQuanKyScreen from "./tam-quan-ky/TamQuanKyScreen";
import VayThanhKyScreen from "./vay-thanh-ky/VayThanhKyScreen";
import TamTuongKyScreen from "./tam-tuong-ky/TamTuongKyScreen";
import HonorsScreen from "./leaderboard/HonorsScreen";
import MenuScene from "./MenuScene";
import ProfileScreen from "./profile/ProfileScreen";
import QuestsScreen from "./quests/QuestsScreen";
import ShopScreen from "./shop/ShopScreen";
import { resolveScene, sceneOfPath, scenePath, SCENE_TITLE, type AuthScene, type Scene } from "./scene";
import { isScenePath, pushScenePath, SceneContext, SceneLink, type SceneApi } from "./SceneContext";
import SurvivalScreen from "./survival/SurvivalScreen";
import TrialScreen from "./trial/TrialScreen";
import DestinyScreen from "./destiny/DestinyScreen";
import ExpeditionScreen from "./expedition/ExpeditionScreen";
import TradeScreen from "./trade/TradeScreen";
import DienTrangKyScreen from "./dien-trang-ky/DienTrangKyScreen";
import FullscreenToggle from "./FullscreenToggle";
import MobileTabBar from "./MobileTabBar";
import GameHeader from "./header/GameHeader";
import GameFooter, { FOOTER_SCENES } from "./GameFooter";
import LoginGate from "./LoginGate";
import TiersScreen from "./tiers/TiersScreen";
import CombosScreen from "./combos/CombosScreen";

export interface ShellAccount {
  readonly name: string;
  readonly avatarUrl: string | null;
}

/** Cờ tính năng server truyền xuống (tên giữ từ lúc chỉ có hai tháp). */
export interface TowerFeatures {
  readonly trial: boolean;
  readonly destiny: boolean;
  /** Tầm Tướng Ký, mặc định tắt (`TAM_TUONG_KY_ENABLED`). */
  readonly tamTuongKy?: boolean;
  /** Tầm Tướng Ký chế độ Hạng tuần (đi cùng `TAM_TUONG_KY_ENABLED`). */
  readonly tamTuongKyRanked?: boolean;
  /** Trận Đồ xếp hạng, mặc định tắt (`FORMATION_RANKED_ENABLED`): biết sẵn từ server để giữ chỗ khi đang tải. */
  readonly formationRanked?: boolean;
  /** Viễn Chinh, mặc định tắt (`EXPEDITION_ENABLED`). */
  readonly expedition?: boolean;
  /** Hành Thương Ký, mặc định tắt (`TRADE_ENABLED`). */
  readonly trade?: boolean;
  /** Tầm Tướng Ký Gói 2 (đã duyệt, đi cùng cờ chế độ). */
  readonly tamTuongKyPack2?: boolean;
  /** Tầm Tướng Ký Gói 3 (khi đã duyệt, đi cùng cờ chế độ). */
  readonly tamTuongKyPack3?: boolean;
}

export default function GameShell({
  account,
  auth,
  towerFeatures,
}: {
  account: ShellAccount | null;
  auth: Partial<Record<AuthScene, React.ReactNode>>;
  towerFeatures: TowerFeatures;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentScene: Scene = resolveScene(sceneOfPath(pathname) ?? "MENU", account !== null);
  const [startUrl] = useState(() => `${pathname}?${searchParams.toString()}`);
  const arrived = `${pathname}?${searchParams.toString()}` === startUrl;

  const goHref = useCallback((href: string) => {
    if (isScenePath(href)) pushScenePath(href);
    else window.location.assign(href);
  }, []);

  const api = useMemo<SceneApi>(
    () => ({
      currentScene,
      params: new URLSearchParams(searchParams.toString()),
      go: (scene, params) => goHref(scenePath(scene, params)),
      goHref,
      arrived,
    }),
    [currentScene, searchParams, goHref, arrived],
  );

  useEffect(() => {
    document.title = currentScene === "MENU" ? "Cờ Lau" : `${SCENE_TITLE[currentScene]} – Cờ Lau`;
  }, [currentScene]);

  return (
    <SceneContext.Provider value={api}>
      <AudioProvider>
      <SceneAudio scene={currentScene} />
      <UiSounds />
      <div className="flex min-h-dvh flex-col">
        <GameHeader scene={currentScene} account={account} />
        {arrived && api.params.get("login") === "error" && !(currentScene in auth) && (
          <p role="alert" className="bg-danger-surface/60 px-4 py-2 text-center text-sm text-danger">
            Trình danh chưa thành. Xin thử lại.
          </p>
        )}
        <div key={currentScene} className="scene-enter flex flex-1 flex-col">
          <SceneView scene={currentScene} account={account} auth={auth} resume={api.params.get("resume") === "1"} towerFeatures={towerFeatures} />
        </div>
        {FOOTER_SCENES.has(currentScene) && <GameFooter compact={currentScene !== "MENU"} />}
        <FullscreenToggle scene={currentScene} />
        <MobileTabBar scene={currentScene} />
      </div>
      </AudioProvider>
    </SceneContext.Provider>
  );
}

function SceneView({
  scene,
  account,
  auth,
  resume,
  towerFeatures,
}: {
  scene: Scene;
  account: ShellAccount | null;
  auth: Partial<Record<AuthScene, React.ReactNode>>;
  resume: boolean;
  towerFeatures: TowerFeatures;
}) {
  switch (scene) {
    case "MENU":
      return <MenuScene account={account} towerFeatures={towerFeatures} />;
    case "PLAYING":
      return <DemoGame online autoResume={resume} towerFeatures={towerFeatures} />;
    case "PRACTICE":
      return <DemoGame />;
    case "CAMPAIGN":
      return <CampaignScreen />;
    case "TRIAL":
      return towerFeatures.trial ? <TrialScreen /> : <DisabledTowerMode name="Tháp Thí Luyện" />;
    case "DESTINY":
      return !towerFeatures.destiny ? <DisabledTowerMode name="Tháp Thiên Mệnh" /> : account ? <DestinyScreen /> : <LoginGate scene="DESTINY" name={SCENE_TITLE.DESTINY} />;
    case "SURVIVAL":
      return account ? <SurvivalScreen /> : <LoginGate scene="SURVIVAL" name={SCENE_TITLE.SURVIVAL} />;
    case "DAILY":
      return account ? <DailyScreen /> : <LoginGate scene="DAILY" name={SCENE_TITLE.DAILY} />;
    case "ARENA":
      return account ? <ArenaScreen /> : <LoginGate scene="ARENA" name={SCENE_TITLE.ARENA} />;
    case "FORMATION":
      return <FormationScreen rankedEnabled={towerFeatures.formationRanked === true} />;
    case "TAM_TUONG_KY":
      if (!towerFeatures.tamTuongKy) return <DisabledTowerMode name={SCENE_TITLE.TAM_TUONG_KY} />;
      return account ? <TamTuongKyScreen ranked={towerFeatures.tamTuongKyRanked === true} /> : <LoginGate scene="TAM_TUONG_KY" name={SCENE_TITLE.TAM_TUONG_KY} reason="Chế độ này cần tài khoản đã ghi danh vì mỗi lượt chơi tốn một phiếu, và tiến trình Tướng Lục lưu theo tài khoản." />;
    case "EXPEDITION":
      return !towerFeatures.expedition ? <DisabledTowerMode name={SCENE_TITLE.EXPEDITION} /> : <ExpeditionScreen />;
    case "KHAI_LO":
      return <KhaiLoScreen />;
    case "DO_THAM":
      return <DoThamScreen />;
    case "SU_LO":
      return <SuLoScreen />;
    case "TAM_QUAN_KY":
      return <TamQuanKyScreen />;
    case "VAY_THANH_KY":
      return <VayThanhKyScreen />;
    case "TRADE":
      return !towerFeatures.trade ? <DisabledTowerMode name={SCENE_TITLE.TRADE} /> : account ? <TradeScreen /> : <LoginGate scene="TRADE" name={SCENE_TITLE.TRADE} />;
    case "DIEN_TRANG_KY":
      return <DienTrangKyScreen />;
    case "QUESTS":
      return <QuestsScreen tamTuongKy={towerFeatures.tamTuongKy === true} tamTuongKyPack2={towerFeatures.tamTuongKyPack2 === true} tamTuongKyPack3={towerFeatures.tamTuongKyPack3 === true} />;
    case "TIERS":
      return account ? <TiersScreen /> : <LoginGate scene="TIERS" name={SCENE_TITLE.TIERS} />;
    case "COMBOS":
      return <CombosScreen />;
    case "SHOP":
      return <ShopScreen />;
    case "LEADERBOARD":
      return account ? <HonorsScreen destinyEnabled={towerFeatures.destiny} tamTuongKyRanked={towerFeatures.tamTuongKyRanked === true} formationRanked={towerFeatures.formationRanked === true} tradeEnabled={towerFeatures.trade === true} /> : <LoginGate scene="LEADERBOARD" name={SCENE_TITLE.LEADERBOARD} />;
    case "PROFILE":
      return <ProfileScreen playerName={account?.name ?? null} />;
    case "LOGIN":
    case "REGISTER":
    case "ACCOUNT":
    case "FORGOT_PASSWORD":
    case "RESET_PASSWORD":
      return auth[scene] ?? null;
  }
}

function DisabledTowerMode({ name }: { name: string }) {
  return (
    <main className="ui-mode-screen flex items-center justify-center">
      <section role="status" className="max-w-md rounded-xl border border-frame-bronze/40 ui-surface-wood p-6 text-center">
        <h1 className="font-serif text-2xl font-bold text-title-on-wood">{name}</h1>
        <p className="mt-2 text-foreground-secondary">Chế độ này chưa mở. Tiến trình và trận đang dở được giữ nguyên cho đến khi mở lại.</p>
        <SceneLink scene="MENU" className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">Về màn chính</SceneLink>
      </section>
    </main>
  );
}
