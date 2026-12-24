"use client";
import { Button, buttonVariants } from "@/components/ui";


// Bảng tiến trình của Chơi thử và Chơi online: cấp, kinh nghiệm, điểm kỹ năng, nâng kỹ năng theo ô.
// Mọi luật nằm trong @/core/progress; ở đây chỉ hiển thị và gửi thao tác (Chơi thử áp tại chỗ, Chơi online gửi server).

import { PROFESSION_COMBO } from "@/core";
import SkillDetails from "./SkillDetails";
import { useState } from "react";
import {
  companionById,
  characterSkills,
  MAIN_ID,
  MAIN_SLOT_UNLOCK,
  mainSlotKey,
  MAX_LEVEL,
  progressOf,
  scaleSkill,
  SKILL_MAX_LEVEL,
  totalXpFor,
  upgradeCost,
  xpToNext,
  type CharacterProgress,
  type Profile,
  type ProfileAction,
  type ProfileError,
  type SkillDef,
} from "@/core";
import { PROFESSION_NAME, skillText } from "./labels";
import { SkillIcon } from "../art/skills";

/** Thông báo lỗi của thao tác hồ sơ, dùng chung với ShopPanel. */
export const PROFILE_ERROR: Record<
  ProfileError | "network" | "conflict",
  string
> = {
  maxLevel: "Đã đạt cấp tối đa",
  notEnoughStones: "Không đủ Đá Cường Hóa. Mua thêm ở Cửa Hàng hoặc leo tháp.",
  maxEnhance: "Món này đã cường hóa tối đa.",
  stackFull: "Đã giữ tối đa món loại này.",
  notEnoughXp: "Chưa đủ kinh nghiệm để đột phá.",
  noBooks: "Không đủ sách kinh nghiệm. Mua thêm ở Cửa Hàng.",
  notEnoughPoints: "Không đủ điểm kỹ năng",
  locked: "Chưa mở khóa",
  owned: "Đã có",
  invalidSkill: "Kỹ năng không hợp lệ",
  notEnoughGold: "Không đủ vàng",
  notOwned: "Chưa có tướng quân này",
  invalidItem: "Không có món này",
  bagFull: "Kho đồ đã đầy, bán bớt rồi mua",
  notWeapon: "Món này không phải vũ khí",
  wrongProfession: "Vũ khí không đúng nghề",
  weaponNeedsProfession: "Vũ khí phải ghi nghề",
  needThree: "Chọn đúng 3 món để ghép",
  duplicate: "Ba món phải khác nhau",
  maxTier: "Phẩm Cam đã cao nhất",
  tierMismatch: "Ba món phải cùng phẩm",
  elementMismatch: "Ba món phải cùng hệ",
  slotMismatch: "Ba món phải cùng loại ô",
  professionMismatch: "Ba vũ khí phải cùng nghề",
  foodFull: "Lương đã đầy",
  alreadyCheckedIn: "Hôm nay đã điểm danh rồi",
  questNotDone: "Chưa xong",
  questClaimed: "Đã nhận thưởng",
  noQuest: "Không có nhiệm vụ này",
  network: "Tin báo đứt quãng, chưa liên lạc được máy chủ. Xin thử lại.",
  conflict: "Hồ sơ vừa đổi ở nơi khác, đã tải lại",
};

function XpBar({ p }: { p: CharacterProgress }) {
  const max = p.level >= MAX_LEVEL ? 1 : xpToNext(p.level);
  const cur = p.level >= MAX_LEVEL ? 1 : p.xp - totalXpFor(p.level);
  return (
    <div className="flex items-center gap-2 text-caption">
      <span className="font-semibold">Cấp {p.level}</span>
      <div
        className="h-1.5 flex-1 overflow-hidden rounded-lg bg-black/40"
        role="meter"
        aria-valuenow={cur}
        aria-valuemax={max}
        aria-label="Kinh nghiệm"
      >
        <div
          className="h-full bg-frame-gold"
          style={{ width: `${(cur / max) * 100}%` }}
        />
      </div>
      <span className="tabular-nums opacity-70">
        {p.level >= MAX_LEVEL ? "Tối đa" : `${cur}/${max}`}
      </span>
    </div>
  );
}

function SkillRow({
  def,
  level,
  lockedText,
  canUp,
  points,
  onUp,
  extra,
}: {
  def: SkillDef;
  level: number;
  lockedText: string | null;
  canUp: boolean;
  points: number;
  onUp?: () => void;
  extra?: React.ReactNode;
}) {
  const cost = upgradeCost(level);
  const scaled = scaleSkill(def, level);
  return (
    <li className={`flex items-center gap-2 ${lockedText ? "opacity-45" : ""}`}>
      <SkillIcon def={def} className="size-7 shrink-0" />
      <span className="min-w-0 flex-1 truncate" title={skillText(scaled)}>
        {def.name}
        <span className="ml-1 opacity-60">– {scaled.cost} NL</span>
      </span>
      {extra}
      {lockedText ? (
        <span className="text-caption">{lockedText}</span>
      ) : (
        <>
          <span className="tabular-nums" aria-label={`Cấp kỹ năng ${level}`}>
            {"★".repeat(level)}
            <span className="opacity-30">
              {"★".repeat(SKILL_MAX_LEVEL - level)}
            </span>
          </span>
          <Button variant="primary"
            size="sm"
            type="button"
            disabled={!canUp || cost === null || points < cost}
            onClick={onUp}
            className="min-h-8 pointer-coarse:min-h-11 w-14 shrink-0 px-1 text-caption whitespace-nowrap"
            title={
              cost === null
                ? "Đã tối đa"
                : `Nâng lên cấp ${level + 1}: ${cost} điểm`
            }
          >
            {cost === null ? "Tối đa" : `+ (${cost})`}
          </Button>
        </>
      )}
    </li>
  );
}

/**
 * `teamIds` là đội mang vào trận (nhân vật chính và nhân vật kèm). `locked` khi đang đánh: chỉ xem,
 * không nâng kỹ năng. `onAction` trả về mã lỗi, hoặc null khi thành công. Không có `onReset`
 * thì ẩn nút đặt lại (hồ sơ trên server).
 */
export default function ProgressPanel({
  profile,
  teamIds,
  locked,
  storage,
  onAction,
  onReset,
}: {
  profile: Profile;
  teamIds: readonly string[];
  locked: boolean;
  /** Nơi lưu, hiện ở tiêu đề. */
  storage: string;
  onAction: (a: ProfileAction) => Promise<string | null>;
  onReset?: () => void;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);

  const commit = (a: ProfileAction) => {
    setBusy(true);
    void onAction(a).then((error) => {
      setBusy(false);
      setMessage(
        error
          ? (PROFILE_ERROR[error as keyof typeof PROFILE_ERROR] ?? error)
          : null,
      );
    });
  };

  return (
    <section
      aria-label="Tiến trình"
      className="ui-frame-inset rounded-lg p-3 text-caption text-on-wood"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Tiến trình ({storage})</h2>
        <span className="tabular-nums">Vàng: {profile.gold}</span>
        {message && <span className="text-danger">{message}</span>}
        {onReset && (
          <button
            type="button"
            onClick={() => {
              if (!confirmReset) return setConfirmReset(true);
              setConfirmReset(false);
              onReset();
            }}
            onBlur={() => setConfirmReset(false)}
            className={buttonVariants({ variant: "secondary", size: "sm", className: "min-h-8 pointer-coarse:min-h-11 px-2 text-caption" })}
          >
            {confirmReset ? "Bấm lần nữa để xóa" : "Đặt lại hồ sơ"}
          </button>
        )}
      </div>
      {locked && (
        <p className="mb-2 opacity-70">
          Đang trong trận: nâng kỹ năng sau khi trận kết thúc.
        </p>
      )}
      <div className="grid gap-3 md:grid-cols-3">
        {teamIds.map((id) => {
          const p = progressOf(profile, id);
          const isMain = id === MAIN_ID;
          return (
            <div
              key={id}
              className="flex flex-col gap-1.5 rounded-lg bg-wood-inset p-2"
            >
              <div className="flex items-center justify-between font-semibold">
                <span>{isMain ? "Đinh Bộ Lĩnh" : companionName(id)}</span>
                <span className="font-normal tabular-nums">
                  Điểm: {p.skillPoints}
                </span>
              </div>
              <XpBar p={p} />
              <ul className="flex flex-col gap-1">
                {(isMain
                  ? characterSkills(profile.profession, profile.element)
                  : characterSkills(companionOf(id)!.profession, companionOf(id)!.element, id)
                ).map((def) => {
                  const slot = def.slot!;
                  const key = mainSlotKey(slot);
                  const unlock = MAIN_SLOT_UNLOCK[slot]!;
                  return (
                    <SkillRow
                      key={def.id}
                      def={def}
                      level={p.skillLevels[key] ?? 1}
                      lockedText={
                        p.level < unlock ? `Mở ở cấp ${unlock}` : null
                      }
                      canUp={!locked && !busy}
                      points={p.skillPoints}
                      onUp={() =>
                        commit({ type: "upgrade", character: id, key })
                      }
                    />
                  );
                })}
              </ul>
              <SkillDetails fighter={isMain ? {profession:profile.profession,element:profile.element} : companionOf(id)!} passive={PROFESSION_COMBO[isMain ? profile.profession : companionOf(id)!.profession]} skills={(isMain ? characterSkills(profile.profession, profile.element) : characterSkills(companionOf(id)!.profession, companionOf(id)!.element, id)).map(d => scaleSkill(d,p.skillLevels[mainSlotKey(d.slot!)] ?? 1))} />
              {!isMain && (
                <p className="opacity-60">
                  {PROFESSION_NAME[companionProfession(id)]}, kỹ năng nâng
                  theo ô như Đinh Bộ Lĩnh, ô 4 là kỹ năng riêng.
                </p>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-2 opacity-60">
        Lên cấp nhận 1 điểm kỹ năng. Mỗi cấp kỹ năng +10% hệ số sát thương, hồi và hiệu ứng có hệ số; tiện ích như trừ năng lượng, Câm lặng, Xua tan giữ nguyên tác dụng. Cấp{" "}
        {SKILL_MAX_LEVEL} giảm 10% năng lượng. Kỹ năng nâng theo ô nên chủ tướng
        giữ nguyên cấp kỹ năng khi đổi nghề/nguyên tố. Đối thủ cùng cấp với Đinh Bộ
        Lĩnh.
      </p>
    </section>
  );
}

const companionOf = (id: string) => companionById(id);
const companionProfession = (id: string) => companionOf(id)!.profession;
const companionName = (id: string) => companionOf(id)?.name ?? id;
