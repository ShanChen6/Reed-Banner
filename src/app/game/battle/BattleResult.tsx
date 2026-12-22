"use client";
// Lớp phủ kết thúc trận (trừ nhiệm vụ Bình Loạn): thắng/thua, thưởng, đồ rơi, kết quả từng chế độ, nút chơi tiếp.

import {
  companionById,
  MAIN_ID,
  RAID_TIER_INFO,
  raidBossById,
  specialQuestById,
  type BattleState,
  type SurvivalView,
  type GearItem,
} from "@/core";
import { TRIAL_FLOORS } from "@/core/progress/dualTowerState";
import { SURVIVAL_WIN_WAVES } from "@/core/survival/survival";
import {
  gearText,
  TIER_CLASS,
} from "./labels";

import { GearIcon } from "../art/gear";

import { SceneLink } from "../SceneContext";

import { buttonVariants } from "@/components/ui";

import {
  PLAYER,
  type DemoMode,
  type Outcome,
} from "./demoSetup";
import { DestinyResult } from "./DestinyResult";

const fighterName = (id: string) => (id === MAIN_ID ? "Đinh Bộ Lĩnh" : (companionById(id)?.name ?? id));

export interface BattleResultProps {
  readonly arenaFoe: { readonly name: string; readonly rating: number } | null;
  readonly dailyDay: string | null;
  readonly destinyFloorNo: number | null;
  readonly drop: GearItem | null;
  readonly expeditionMatch: boolean;
  readonly mode: DemoMode;
  readonly online: boolean;
  readonly outcome: Outcome | null;
  readonly raidBoss: string | null;
  readonly replay: () => void;
  readonly restart: () => void;
  readonly specialQuestId: string | null;
  readonly state: BattleState;
  readonly survival: SurvivalView | null;
  readonly towerFeatures: { readonly trial: boolean; readonly destiny: boolean };
  /** Tầng Tháp Thí Luyện của trận; null khi không phải trận Thí Luyện. */
  readonly trialFloorNo?: number | null;
}

/** Dòng kết quả Thí Luyện: Thí Luyện không có kinh nghiệm, vàng hay đồ rơi, chỉ có tầng và đá lần đầu. */
function trialSummary(trial: NonNullable<Outcome["trial"]>): string {
  if (!trial.won) return `Thí Luyện: chưa vượt được tầng ${trial.floor}. Đổi đội hình rồi thử lại.`;
  const stones = trial.stonesGranted > 0 ? ` +${trial.stonesGranted} Đá Cường Hóa lần đầu.` : "";
  const best = trial.newBest ? " Kỷ lục lượt mới!" : "";
  const top = trial.floor >= TRIAL_FLOORS ? " Đã chinh phục cả tháp!" : "";
  return `Thí Luyện: đã vượt tầng ${trial.floor}.${stones}${best}${top}`;
}

export function BattleResult({
  arenaFoe,
  dailyDay,
  destinyFloorNo,
  drop,
  expeditionMatch,
  mode,
  online,
  outcome,
  raidBoss,
  replay,
  restart,
  specialQuestId,
  state,
  survival,
  towerFeatures,
  trialFloorNo = null,
}: BattleResultProps) {
  const trialMatch = trialFloorNo !== null;
  const won = state.winner === PLAYER;
  // Trận Tháp Thiên Mệnh có lớp kết quả riêng: tầng, tiến độ tháp, máu mang sang tầng sau và một nút đi tiếp.
  if (destinyFloorNo !== null && towerFeatures.destiny)
    return <DestinyResult floor={destinyFloorNo} outcome={outcome} state={state} />;
  // Trận thuộc một chế độ (tháp, Viễn Chinh, Trấn Ải, Nhật Lệnh, Quần Hùng, Bình Loạn) có nút quay về màn của chế độ đó;
  // nút "Nâng kỹ năng & đánh tiếp" mở sảnh Giao Tranh nên chỉ để cho trận Giao Tranh và Thao Luyện thường.
  const modeMatch = trialMatch || destinyFloorNo !== null || expeditionMatch || survival !== null ||
    dailyDay !== null || arenaFoe !== null || raidBoss !== null || specialQuestId !== null;
  // Thắng thì mở sẵn tầng kế ở màn chuẩn bị; thua (hoặc tầng cuối) thì về đúng tầng vừa đánh để đổi đội.
  const trialNext = trialFloorNo !== null && won && trialFloorNo < TRIAL_FLOORS ? trialFloorNo + 1 : trialFloorNo;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-lg bg-wood-lo/90 text-on-wood">
      <p className="text-xl font-bold">
        {survival
          ? state.winner === PLAYER
            ? "Dừng lại, ghi điểm"
            : "Cả đội đã gục"
          : state.winner === PLAYER
            ? "Chúa công thắng!"
            : "Chúa công thua"}
      </p>
      {raidBoss && raidBossById(raidBoss) && (
        <p className="max-w-sm text-center text-sm text-on-wood-soft italic">
          {raidBossById(raidBoss)!.foes[0]!.name}: “
          {state.winner === PLAYER
            ? raidBossById(raidBoss)!.lines.win
            : raidBossById(raidBoss)!.lines.lose}
          ”
        </p>
      )}
      {specialQuestId && specialQuestById(specialQuestId) && (
        <p className="max-w-sm text-center text-sm text-on-wood-soft italic">
          {companionById(specialQuestId)?.name}: “
          {state.winner === PLAYER
            ? specialQuestById(specialQuestId)!.lines.win
            : specialQuestById(specialQuestId)!.lines.lose}
          ”
        </p>
      )}
      {(!online || outcome) && !trialMatch && (
        <p className="text-sm">
          {drop ? (
            <>
              <span className="flex items-center gap-2">
                <GearIcon
                  slot={drop.slot}
                  element={drop.element}
                  tier={drop.tier}
                  set={drop.set}
                  profession={drop.profession}
                  className="size-12 shrink-0"
                />
                <span>
                  Chiến lợi phẩm:{" "}
                  <span
                    className={`font-semibold ${TIER_CLASS[drop.tier]}`}
                  >
                    {gearText(drop)}
                  </span>
                </span>
              </span>
            </>
          ) : outcome && outcome.soldFor > 0 ? (
            `Kho đồ đầy: món rơi được bán ngay, +${outcome.soldFor} vàng.`
          ) : (
            "Không rơi trang bị."
          )}
        </p>
      )}
      {outcome && (
        <div className="text-center text-sm">
          {!trialMatch && (
            <p>
              +{outcome.rewards.xp[0]} kinh nghiệm mỗi người, +
              {outcome.rewards.gold} vàng
            </p>
          )}
          {outcome.trial && (
            <p className={`font-semibold ${outcome.trial.won ? "text-frame-gold" : "text-danger"}`}>
              {trialSummary(outcome.trial)}
            </p>
          )}
          {outcome.destiny && (
            <p className={`font-semibold ${outcome.destiny.won ? "text-frame-gold" : "text-danger"}`}>
              {outcome.destiny.completed
                ? `Thiên Mệnh: đã vượt tầng ${outcome.destiny.floor}, tầng cuối của tháp. Lượt leo hoàn thành.`
                : outcome.destiny.won
                ? `Thiên Mệnh: đã vượt tầng ${outcome.destiny.floor}. Hãy chọn một ban thưởng.`
                : `Thiên Mệnh: đội hình gục ở tầng ${outcome.destiny.floor}. Lượt leo kết thúc tại đây.`}
            </p>
          )}
          {outcome.expedition && (
            <p className={`font-semibold ${outcome.expedition.won ? "text-frame-gold" : "text-danger"}`}>
              {outcome.expedition.phase === "won"
                ? `Viễn Chinh: đã chiếm thành đích! ${"★".repeat(outcome.expedition.end?.stars ?? 1)} +${outcome.expedition.end?.gold ?? 0} vàng${outcome.expedition.end?.firstClear ? " (lần đầu)" : ""}.`
                : outcome.expedition.phase === "lost"
                  ? "Viễn Chinh: hết ngày hành quân, lượt viễn chinh kết thúc."
                  : outcome.expedition.won
                    ? "Viễn Chinh: đã chiếm ô. Về sa bàn để đi tiếp."
                    : "Viễn Chinh: đạo quân thua, rút về ô cũ để nghỉ sức."}
            </p>
          )}
          {outcome.daily && (
            <p className="font-semibold text-frame-gold">
              Nhật Lệnh:{" "}
              {outcome.daily.score.won
                ? `thắng sau ${outcome.daily.score.turns} lượt`
                : "thua"}
              {outcome.daily.rank !== null &&
                `, hạng ${outcome.daily.rank} hôm nay`}
              .
            </p>
          )}
          {outcome.arena && (
            <p
              className={`font-semibold ${outcome.arena.won ? "text-frame-gold" : "text-danger"}`}
            >
              Quần Hùng: {outcome.arena.won ? "thắng" : "thua"}{" "}
              {outcome.arena.opponent},{" "}
              {outcome.arena.delta >= 0 ? "+" : "−"}
              {Math.abs(outcome.arena.delta)} điểm
              {outcome.arena.rating !== null &&
                ` (còn ${outcome.arena.rating})`}
              {outcome.arena.gold > 0 &&
                `, +${outcome.arena.gold} vàng thắng trận`}
              .
            </p>
          )}
          {outcome.survival && (
            <p className="font-semibold text-frame-gold">
              Vượt qua {outcome.survival.cleared} đợt
              {outcome.survival.gold > 0 &&
                `, +${outcome.survival.gold} vàng theo đợt`}
              .{outcome.survival.newBest && " Kỷ lục mới!"}
              {outcome.survival.cleared < SURVIVAL_WIN_WAVES &&
                ` Vượt từ ${SURVIVAL_WIN_WAVES} đợt mới thưởng như thắng trận.`}
            </p>
          )}
          {outcome.specialQuest?.joined && (
            <p className="font-semibold text-frame-gold">
              {fighterName(outcome.specialQuest.id)} gia nhập đội ở cấp 1!
            </p>
          )}
          {outcome.raid?.firstClear && (
            <p className="font-semibold text-frame-gold">
              Thắng {RAID_TIER_INFO[outcome.raid.tier].name} lần
              đầu: +{outcome.raid.bonusGold} vàng
              {outcome.raid.item
                ? `, ${gearText(outcome.raid.item)}`
                : outcome.raid.soldFor > 0
                  ? `, túi đầy, món thưởng bán được ${outcome.raid.soldFor} vàng`
                  : ""}
            </p>
          )}
          {outcome.levelUps.map((u) => (
            <p
              key={u.id}
              className="font-semibold text-frame-gold"
            >
              {fighterName(u.id)} lên cấp {u.level}!
            </p>
          ))}
        </div>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {!online && (
          <a
            href="/game"
            target="_blank"
            rel="noopener"
            className={buttonVariants({ size: "sm" })}
          >
            Lưu tiến độ &amp; chơi Bình Loạn
          </a>
        )}
        {destinyFloorNo !== null && towerFeatures.destiny && (
          <SceneLink
            scene="DESTINY"
            className={buttonVariants({ size: "sm" })}
          >
            {outcome?.destiny?.won && !outcome.destiny.completed ? "Chọn thưởng Thiên Mệnh" : "Về Tháp Thiên Mệnh"}
          </SceneLink>
        )}
        {trialNext !== null && towerFeatures.trial && (
          <SceneLink
            scene="TRIAL"
            params={{ floor: String(trialNext) }}
            className={buttonVariants({ size: "sm" })}
          >
            {won && trialNext !== trialFloorNo ? `Chuẩn bị tầng ${trialNext}` : "Về Tháp Thí Luyện"}
          </SceneLink>
        )}
        {expeditionMatch && (
          <SceneLink
            scene="EXPEDITION"
            className={buttonVariants({ size: "sm" })}
          >
            Về sa bàn Viễn Chinh
          </SceneLink>
        )}
        {dailyDay && (
          <SceneLink
            scene="DAILY"
            className={buttonVariants({ size: "sm" })}
          >
            Xem công trạng
          </SceneLink>
        )}
        {arenaFoe && (
          <SceneLink
            scene="ARENA"
            className={buttonVariants({ size: "sm" })}
          >
            Về Quần Hùng
          </SceneLink>
        )}
        {survival && (
          <SceneLink
            scene="SURVIVAL"
            className={buttonVariants({ size: "sm" })}
          >
            Về Trấn Ải
          </SceneLink>
        )}
        {specialQuestId && (
          <SceneLink
            scene="QUESTS"
            className={buttonVariants({ size: "sm" })}
          >
            Về nhiệm vụ
          </SceneLink>
        )}
        {raidBoss && (
          <SceneLink
            scene="CAMPAIGN"
            className={buttonVariants({ size: "sm" })}
          >
            Về Bình Loạn
          </SceneLink>
        )}
        {!online && mode === "practice" && (
          <button
            type="button"
            onClick={replay}
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            Chơi lại
          </button>
        )}
        {!modeMatch && (
          <button
            type="button"
            onClick={restart}
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            {mode === "progress"
              ? "Nâng kỹ năng & đánh tiếp"
              : "Đổi đội hình"}
          </button>
        )}
      </div>
    </div>
  );
}
