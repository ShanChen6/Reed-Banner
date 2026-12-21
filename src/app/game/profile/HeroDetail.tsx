"use client";

// Vùng phải của tab Tướng sĩ: tên, cấp, hệ, nghề và trạng thái đội hình; tranh nhân vật với 9 ô trang bị quanh;
// ba thẻ Tổng quan / Kỹ năng / Chi tiết. Mọi số lấy từ @/core (profileTeam, gearStats…); ở đây không có công thức
// riêng. Bấm ô trang bị mở GearPicker cho đúng ô đó.

import { ArrowLeftIcon } from "@/components/ui";
import LeaderBuild from "./LeaderBuild";
import { useState } from "react";
import {
  activeBonuses,
  characterSkills,
  dinhBoLinhUltimate,
  equippedItems,
  getGearSet,
  loadoutOf,
  TIER_INFO,
  MAIN_ID,
  MAIN_SLOT_UNLOCK,
  mainSlotKey,
  MAX_LEVEL,
  personalSkillOf,
  PROFESSION_COMBO,
  profileTeam,
  progressOf,
  scaleSkill,
  SKILL_LEVEL_BONUS,
  SKILL_MAX_LEVEL,
  SKILL_MAX_LEVEL_DISCOUNT,
  totalXpFor,
  upgradeCost,
  XP_BOOK_XP,
  xpToNext,
  type ActiveBonus,
  type FighterConfig,
  type GearItem,
  type GearSlot,
  type GearStat,
  type NonWeaponSlot,
  type Profile,
  type ProfileAction,
  type SkillDef,
} from "@/core";
import { EmptySlotIcon, GearIcon, SetEmblem } from "../art/gear";
import { ElementIcon, ELEMENT_COLOR, ProfessionIcon } from "../art/icons";
import { ProfileArt } from "../art/ProfileArt";
import { stageBackdropUrl } from "../art/portrait-data";
import { ELEMENT_NAME, gearText, PROFESSION_NAME, skillLevelTable, SLOT_NAME, TIER_CLASS } from "../battle/labels";
import SkillDetails from "../battle/SkillDetails";
import { InfoGlyph, PlusGlyph, TeamGlyph } from "./glyphs";
import { nameOf } from "./roster";
import Biography from "./Biography";
import { SceneLink } from "../SceneContext";
import { ItemIcon } from "../art/items";
import { useAudio } from "../audio/AudioProvider";

/** Ô trang bị hai bên tranh; vũ khí đứng giữa phía dưới. Đúng 9 ô như luật trang bị. */
export const LEFT_SLOTS: readonly NonWeaponSlot[] = ["dinhMao", "yPhuc", "hoThu", "baoNgoa"];
export const RIGHT_SLOTS: readonly NonWeaponSlot[] = ["gioiChi", "hangLien", "hoPhu", "ngocBoi"];

export const STAT_NAME: Record<GearStat, string> = { maxHp: "Máu", atk: "Công", def: "Thủ" };

/** Cấu hình vào trận của một nhân vật theo hồ sơ, có hoặc không tính trang bị. */
export function fighterOf(profile: Profile, id: string, withGear = true): FighterConfig {
  const p = withGear ? profile : { ...profile, loadouts: {} };
  return id === MAIN_ID ? profileTeam(p)[0]! : profileTeam(p, [id])[1]!;
}

/** Món đang mặc ở một ô (vũ khí theo nghề hiện tại). */
export function slotItem(profile: Profile, id: string, slot: GearSlot, profession: FighterConfig["profession"]): GearItem | undefined {
  const loadout = loadoutOf(profile, id);
  return slot === "vuKhi" ? loadout.weapons[profession] : loadout.slots[slot as NonWeaponSlot];
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

function bonusText(b: ActiveBonus): string {
  const what = b.kind === "set" ? `Bộ ${getGearSet(b.id)?.name ?? b.id}` : `Cộng hưởng ${ELEMENT_NAME[b.id as keyof typeof ELEMENT_NAME]}`;
  const parts = (Object.entries(b.bonus) as [GearStat, number][]).map(([s, v]) => `${STAT_NAME[s]} +${pct(v)}`);
  return `${what} (${b.level} món): ${parts.join(", ")}`;
}

type Sub = "overview" | "skills" | "details";
const SUBS: readonly { id: Sub; name: string }[] = [
  { id: "overview", name: "Tổng quan" },
  { id: "skills", name: "Kỹ năng" },
  { id: "details", name: "Chi tiết" },
];

export default function HeroDetail({
  profile,
  id,
  busy,
  onAction,
  openSlot,
  onOpenSlot,
  onBack,
  heroOpener,
}: {
  profile: Profile;
  id: string;
  busy: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
  /** Ô đang mở bảng chọn đồ (để tô viền). */
  openSlot: GearSlot | null;
  onOpenSlot: (slot: GearSlot) => void;
  /** Điện thoại: quay lại danh sách. */
  onBack?: () => void;
  /** Hàm sang tướng khác (bấm tên trong Quan hệ); null nếu chưa có tướng đó. */
  heroOpener?: (id: string) => (() => void) | null;
}) {
  const [sub, setSub] = useState<Sub>("overview");
  const fighter = fighterOf(profile, id);
  const bare = fighterOf(profile, id, false);
  const stageArt = stageBackdropUrl(fighter.element);
  const progress = progressOf(profile, id);
  const worn = equippedItems(loadoutOf(profile, id), fighter.profession);
  const name = nameOf(id);

  const slot = (s: GearSlot) => (
    <GearSlotButton
      key={s}
      slot={s}
      item={slotItem(profile, id, s, fighter.profession)}
      element={fighter.element}
      profession={fighter.profession}
      selected={openSlot === s}
      onClick={() => onOpenSlot(s)}
    />
  );

  return (
    // Từ 1280px (Shan 22/12/2026, mẫu "không cuộn"): tranh và 9 ô cố định bên trái, ba tab bên phải tự cuộn trong cột.
    <div className="flex flex-col xl:h-full xl:min-h-0">
      {onBack && (
        <button type="button" onClick={onBack} className="barracks-btn mb-2 flex min-h-11 items-center gap-2 self-start rounded-lg px-3 text-[15px] lg:hidden">
          <ArrowLeftIcon className="size-5" /> Danh sách tướng quân
        </button>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[var(--frame-line-soft)] pb-3">
        <h2 className="barracks-title mr-1 min-w-0 font-serif text-2xl font-bold break-words sm:text-[1.7rem]">{name}</h2>
        <span className="barracks-pill">Cấp {progress.level}</span>
        <span className="barracks-pill">
          <ElementIcon element={fighter.element} className="size-4" />{" "}
          <span className="max-sm:sr-only">{ELEMENT_NAME[fighter.element]}</span>
        </span>
        <span className="barracks-pill">
          <ProfessionIcon profession={fighter.profession} className="size-4" />{" "}
          <span className="max-sm:sr-only">{PROFESSION_NAME[fighter.profession]}</span>
        </span>
        <div className="ml-auto">
          <TeamControl profile={profile} id={id} busy={busy} onAction={onAction} />
        </div>
      </div>

      <div className="mt-3 flex flex-col xl:grid xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:gap-4">
      {/* Tranh và 9 ô: khung cao cố định nên đổi nhân vật không làm nhảy bố cục; từ 1280px cao bằng cột. */}
      <div
        className="barracks-stage relative grid h-[clamp(18rem,42vh,26rem)] xl:h-full xl:min-h-[24rem] grid-cols-[auto_minmax(0,1fr)_auto] gap-2 rounded-lg p-2 sm:gap-3 sm:p-3"
        style={{
          ["--stage-tint" as string]: `${ELEMENT_COLOR[fighter.element]}66`,
          ...(stageArt
            ? {
                backgroundImage: `linear-gradient(180deg, transparent 60%, color-mix(in srgb, var(--wood-inset) 75%, transparent)), url(${stageArt})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : {}),
        }}
      >
        <div className="z-10 flex flex-col justify-between" aria-label="Ô trang bị bên trái">
          {LEFT_SLOTS.map(slot)}
        </div>
        <div className="flex min-h-0 min-w-0 flex-col items-center gap-2">
          <div className={`relative flex min-h-0 w-full flex-1 items-end justify-center ${stageArt ? "-mb-7" : ""}`}>
            {/* Bóng tiếp đất dưới chân để nhân vật đứng trên nền tranh chứ không lơ lửng giữa vầng sáng. */}
            {stageArt && <span aria-hidden className="barracks-ground" />}
            <ProfileArt
              key={id}
              id={id}
              element={fighter.element}
              profession={fighter.profession}
              className="barracks-art absolute inset-0 m-auto size-full object-contain object-bottom drop-shadow-[0_8px_14px_color-mix(in_srgb,var(--black)_80%,transparent)]"
              fallbackClassName="relative mb-4 size-40 drop-shadow-[0_6px_10px_color-mix(in_srgb,var(--black)_80%,transparent)] sm:size-48"
            />
          </div>
          <div className="relative z-10">{slot("vuKhi")}</div>
        </div>
        <div className="z-10 flex flex-col justify-between" aria-label="Ô trang bị bên phải">
          {RIGHT_SLOTS.map(slot)}
        </div>
      </div>

      <div className="mt-3 flex min-h-0 flex-col xl:mt-0">
      <div className="grid shrink-0 grid-cols-3 gap-1.5" role="tablist" aria-label={`Thông tin ${name}`}>
        {SUBS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`hero-sub-${t.id}`}
            aria-selected={sub === t.id}
            aria-controls="hero-sub-panel"
            onClick={() => setSub(t.id)}
            className={`barracks-tab min-h-10 pointer-coarse:min-h-11 rounded-lg px-1 font-serif text-sm font-semibold whitespace-nowrap sm:px-2 sm:text-base ${sub === t.id ? "is-on" : ""}`}
          >
            {t.name}
          </button>
        ))}
      </div>

      {/* key: đổi tướng hoặc đổi thẻ thì cột cuộn về đầu. */}
      <div
        key={`${id}-${sub}`}
        id="hero-sub-panel"
        role="tabpanel"
        aria-labelledby={`hero-sub-${sub}`}
        className="barracks-scroll mt-3 xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:pr-1"
      >
        {sub === "overview" && (
          <>
            {id === MAIN_ID && (
              <div className="mb-3 rounded-lg border border-[var(--frame-line-soft)] p-3">
                <h3 className="mb-2 font-serif text-base font-semibold">Hệ và nghề của thủ lĩnh</h3>
                <LeaderBuild
                  element={profile.element}
                  profession={profile.profession}
                  disabled={busy}
                  onChange={(b) => void onAction({ type: "chooseLeader", ...b })}
                  iconOnly
                />
              </div>
            )}
            <Overview profile={profile} id={id} fighter={fighter} bare={bare} worn={worn} busy={busy} onAction={onAction} />
          </>
        )}
        {sub === "skills" && <Skills profile={profile} id={id} fighter={fighter} busy={busy} onAction={onAction} />}
        {sub === "details" && <Details profile={profile} id={id} fighter={fighter} bare={bare} worn={worn} heroOpener={heroOpener} />}
      </div>
      </div>
      </div>
    </div>
  );
}

function TeamControl({
  profile,
  id,
  busy,
  onAction,
}: {
  profile: Profile;
  id: string;
  busy: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
}) {
  const [open, setOpen] = useState<string | null>(null);
  if (id === MAIN_ID)
    return (
      <span className="barracks-pill is-gold">
        <TeamGlyph className="size-4" /> Chủ tướng, luôn ra trận
      </span>
    );
  if (profile.team.includes(id))
    return (
      <span className="barracks-pill is-gold">
        <TeamGlyph className="size-4" /> Đang trong đội hình
      </span>
    );
  if (open !== id)
    return (
      <button type="button" disabled={busy} onClick={() => setOpen(id)} className="barracks-btn is-action flex min-h-10 pointer-coarse:min-h-11 items-center gap-1.5 rounded-lg px-3 text-[15px] disabled:opacity-50">
        <PlusGlyph className="size-4" /> Thêm vào đội hình
      </button>
    );
  // Đội 3vs3 luôn đủ 2 nhân vật kèm, nên thêm người là thay một người đang ra trận.
  return (
    <div role="group" aria-label="Chọn người được thay" className="flex flex-wrap items-center gap-1.5 text-sm">
      <span className="text-[var(--on-wood-soft)]">Thay cho:</span>
      {profile.team.map((t, i) => (
        <button
          key={t}
          type="button"
          disabled={busy}
          onClick={() =>
            void onAction({ type: "chooseTeam", companions: profile.team.map((x, j) => (j === i ? id : x)) }).then((e) => {
              if (!e) setOpen(null);
            })
          }
          className="barracks-btn min-h-10 pointer-coarse:min-h-11 rounded-lg px-3 disabled:opacity-50"
        >
          {nameOf(t)}
        </button>
      ))}
      <button type="button" onClick={() => setOpen(null)} className="min-h-10 pointer-coarse:min-h-11 rounded-lg px-2 text-[var(--on-wood-soft)] hover:text-on-wood">
        Hủy
      </button>
    </div>
  );
}

export function GearSlotButton({
  slot,
  item,
  profession,
  selected,
  onClick,
  size = "size-12 sm:size-14",
}: {
  slot: GearSlot;
  item: GearItem | undefined;
  element: FighterConfig["element"];
  profession: FighterConfig["profession"];
  selected: boolean;
  onClick: () => void;
  size?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-label={item ? `${SLOT_NAME[slot]}: ${gearText(item)}. Bấm để thay hoặc tháo` : `${SLOT_NAME[slot]}: trống. Bấm để chọn đồ`}
      title={item ? gearText(item) : `${SLOT_NAME[slot]}: trống`}
      className={`gear-slot relative flex items-center justify-center rounded-lg p-0.5 ${item ? "" : "is-empty"} ${selected ? "is-selected" : ""}`}
    >
      {item ? (
        <GearIcon
          slot={slot}
          element={item.element}
          tier={item.tier}
          set={item.set}
          profession={slot === "vuKhi" ? (item.profession ?? profession) : undefined}
          className={size}
        />
      ) : (
        <EmptySlotIcon slot={slot} className={size} />
      )}
      {!item && <PlusGlyph className="absolute right-1 bottom-1 size-3.5 text-[var(--on-wood-soft)]" />}
      {!!item?.enhance && (
        <span className="pointer-events-none absolute top-0.5 left-0.5 rounded-lg bg-black/70 px-1 text-[11px] leading-tight font-bold text-frame-gold-hi tabular-nums" aria-hidden>
          +{item.enhance}
        </span>
      )}
    </button>
  );
}

function Meter({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-24 shrink-0 text-[15px] text-[var(--on-wood-soft)]">{label}</span>
      <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-2.5 flex-1 overflow-hidden rounded-full bg-black/40 shadow-inner">
        <div className="h-full rounded-full bg-gradient-to-r from-frame-bronze to-frame-gold-hi" style={{ width: `${Math.min(100, (value / Math.max(1, max)) * 100)}%` }} />
      </div>
      <span className="min-w-20 text-right text-[15px] text-on-wood tabular-nums">{text}</span>
    </div>
  );
}

function StatCard({ label, value, bonus }: { label: string; value: number | string; bonus?: number }) {
  return (
    <div className="barracks-inset rounded-lg px-3 py-2">
      <dt className="text-sm text-[var(--on-wood-soft)]">{label}</dt>
      <dd className="font-serif text-xl font-bold text-title-on-wood tabular-nums">
        {value}
        {bonus !== undefined && bonus > 0 && <span className="ml-1.5 text-sm font-semibold text-success">+{bonus}</span>}
      </dd>
    </div>
  );
}

/**
 * Dùng sách kinh nghiệm (mua ở Cửa Hàng) cho tướng đang xem: một cuốn, đủ để lên cấp kế, hoặc mười cuốn. Server không
 * tiêu quá số cuốn cần để tới cấp tối đa.
 */
export function XpBooks({ profile, id, busy, onAction }: { profile: Profile; id: string; busy: boolean; onAction: (a: ProfileAction) => Promise<string | null> }) {
  const { play: playSound } = useAudio();
  const have = profile.xpBooks ?? 0;
  const p = progressOf(profile, id);
  if (p.level >= MAX_LEVEL) return null;
  const toNext = Math.max(1, Math.ceil((totalXpFor(p.level + 1) - p.xp) / XP_BOOK_XP));
  // Đủ sách để lên cấp kế và server nhận lệnh: `ui.levelup`.
  const spendBooks = async (n: number) => {
    if ((await onAction({ type: "useXpBook", character: id, amount: n })) === null && n >= toNext) playSound("ui.levelup");
  };
  const packs = [...new Set([1, toNext, 10])].filter((n) => n <= Math.max(have, 1)).sort((a, b) => a - b);
  return (
    <div className="barracks-inset flex flex-wrap items-center gap-2 rounded-lg px-2.5 py-2 text-sm">
      <ItemIcon id="xpBook" className="size-8 shrink-0" />
      <span className="min-w-0 flex-1">
        Sách kinh nghiệm: <b className="tabular-nums text-title-on-wood">{have}</b> cuốn, mỗi cuốn +{XP_BOOK_XP}
      </span>
      {have > 0 ? (
        packs.map((n) => (
          <button
            key={n}
            type="button"
            disabled={busy || n > have}
            onClick={() => void spendBooks(n)}
            className="barracks-btn min-h-9 pointer-coarse:min-h-11 rounded-lg px-2.5 whitespace-nowrap disabled:opacity-45"
          >
            {n === toNext && n !== 1 ? `Dùng ${n} (lên cấp ${p.level + 1})` : `Dùng ${n}`}
          </button>
        ))
      ) : (
        <SceneLink scene="SHOP" className="barracks-btn min-h-9 pointer-coarse:min-h-11 rounded-lg px-2.5 leading-9">Mua ở Cửa Hàng</SceneLink>
      )}
    </div>
  );
}

function Overview({
  profile,
  id,
  fighter,
  bare,
  worn,
  busy,
  onAction,
}: {
  profile: Profile;
  id: string;
  fighter: FighterConfig;
  bare: FighterConfig;
  worn: readonly GearItem[];
  busy: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
}) {
  const p = progressOf(profile, id);
  const maxed = p.level >= MAX_LEVEL;
  const xpMax = maxed ? 1 : xpToNext(p.level);
  const xpNow = maxed ? 1 : p.xp - totalXpFor(p.level);
  const bonuses = activeBonuses(worn);
  return (
    <div className="flex flex-col gap-3">
      <Meter label="Kinh nghiệm" value={xpNow} max={xpMax} text={maxed ? "Cấp tối đa" : `${xpNow} / ${xpMax}`} />
      <XpBooks profile={profile} id={id} busy={busy} onAction={onAction} />
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatCard label="Máu" value={fighter.maxHp} bonus={fighter.maxHp - bare.maxHp} />
        <StatCard label="Công" value={fighter.atk} bonus={fighter.atk - bare.atk} />
        <StatCard label="Thủ" value={fighter.def} bonus={fighter.def - bare.def} />
        <StatCard label="Trang bị" value={`${worn.length}/9`} />
      </dl>
      {bonuses.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm text-success" aria-label="Thưởng bộ và cộng hưởng đang kích hoạt">
          {bonuses.map((b) => (
            <li key={`${b.kind}-${b.id}-${b.level}`} className="flex items-center gap-1.5">
              {b.kind === "set" ? <SetEmblem set={b.id} className="size-5 shrink-0" /> : "✦"} {bonusText(b)}
            </li>
          ))}
        </ul>
      )}
      <p className="flex items-center justify-center gap-1.5 text-sm text-[var(--on-wood-soft)]">
        <InfoGlyph className="size-4" /> Chọn ô trang bị để thay, tháo hoặc so sánh. Điểm kỹ năng: {p.skillPoints}
      </p>
    </div>
  );
}

function Skills({
  profile,
  id,
  fighter,
  busy,
  onAction,
}: {
  profile: Profile;
  id: string;
  fighter: FighterConfig;
  busy: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
}) {
  const p = progressOf(profile, id);
  const defs = characterSkills(fighter.profession, fighter.element, id);
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[var(--on-wood-soft)]">
          Mỗi cấp kỹ năng tăng {Math.round(SKILL_LEVEL_BONUS * 100)}% sát thương, hồi máu và hiệu ứng của chiêu; cấp {SKILL_MAX_LEVEL} giảm thêm{" "}
          {Math.round(SKILL_MAX_LEVEL_DISCOUNT * 100)}% năng lượng. Nâng theo ô (đổi nghề, hệ vẫn giữ); lên cấp tướng nhận 1 điểm.
        </span>
        <span className="barracks-pill">Điểm kỹ năng: {p.skillPoints}</span>
      </p>
      <SkillDetails
        flat
        fighter={fighter}
        passive={fighter.comboPassive ?? PROFESSION_COMBO[fighter.profession]}
        skills={defs.map((d) => scaleSkill(d, p.skillLevels[mainSlotKey(d.slot!)] ?? 1))}
        extra={(scaled) => {
          const def = defs.find((d) => d.id === scaled.id)!;
          const slot = def.slot!;
          const unlock = MAIN_SLOT_UNLOCK[slot]!;
          const locked = p.level < unlock;
          return {
            dim: locked,
            node: (
              <SkillUpgrade
                def={def}
                level={p.skillLevels[mainSlotKey(slot)] ?? 1}
                unlock={locked ? unlock : null}
                disabled={busy}
                points={p.skillPoints}
                onUp={() => void onAction({ type: "upgrade", character: id, key: mainSlotKey(slot) })}
              />
            ),
          };
        }}
      />
    </div>
  );
}

/** Hàng cấp kỹ năng trong thẻ chiêu: sao cấp, cấp kế tăng gì (bảng cấp của core) và nút nâng (giá theo upgradeCost). */
function SkillUpgrade({
  def,
  level,
  unlock,
  disabled,
  points,
  onUp,
}: {
  def: SkillDef;
  level: number;
  unlock: number | null;
  disabled: boolean;
  points: number;
  onUp: () => void;
}) {
  const cost = upgradeCost(level);
  // Cấp kế tăng gì: so từng hàng của bảng cấp (năng lượng, sát thương, hồi máu, hệ số hiệu ứng) giữa cấp này và cấp sau.
  const gains =
    level < SKILL_MAX_LEVEL
      ? skillLevelTable(def)
          .filter((r) => r.values[level - 1] !== r.values[level])
          .map((r) => `${r.label.replace(/ \(.*\)$/, "")} ${r.values[level - 1]} → ${r.values[level]}`)
      : [];
  if (unlock) return <p className="mt-1 text-caption font-semibold opacity-80">Mở ở cấp {unlock}</p>;
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-current/10 pt-1.5">
      <span className="text-frame-gold tabular-nums" aria-label={`Cấp kỹ năng ${level}/${SKILL_MAX_LEVEL}`}>
        {"★".repeat(level)}
        <span className="text-ash">{"★".repeat(SKILL_MAX_LEVEL - level)}</span>
      </span>
      <span className="min-w-0 flex-1 text-caption text-frame-gold">
        {level >= SKILL_MAX_LEVEL
          ? `Đã tối đa: mọi hệ số +${Math.round(SKILL_LEVEL_BONUS * (SKILL_MAX_LEVEL - 1) * 100)}%, năng lượng −${Math.round(SKILL_MAX_LEVEL_DISCOUNT * 100)}%.`
          : gains.length > 0
            ? `Lên cấp ${level + 1}: ${gains.join(", ")}`
            : `Lên cấp ${level + 1}: chiêu không có hệ số tăng theo cấp.`}
      </span>
      <button
        type="button"
        disabled={disabled || cost === null || points < cost}
        onClick={onUp}
        aria-label={cost === null ? `${def.name} đã tối đa` : `Nâng ${def.name} lên cấp ${level + 1}, tốn ${cost} điểm`}
        className="barracks-btn min-h-9 pointer-coarse:min-h-11 rounded-lg px-2.5 text-sm whitespace-nowrap disabled:opacity-45"
      >
        {cost === null ? "Tối đa" : `Nâng – ${cost} điểm`}
      </button>
    </div>
  );
}

function Details({ profile, id, fighter, bare, worn, heroOpener }: { profile: Profile; id: string; fighter: FighterConfig; bare: FighterConfig; worn: readonly GearItem[]; heroOpener?: (id: string) => (() => void) | null }) {
  const p = progressOf(profile, id);
  const ultimate = id === MAIN_ID ? dinhBoLinhUltimate(profile.profession, profile.element) : personalSkillOf(id);
  const rows: readonly [string, number, number][] = [
    ["Máu", bare.maxHp, fighter.maxHp],
    ["Công", bare.atk, fighter.atk],
    ["Thủ", bare.def, fighter.def],
  ];
  return (
    <div className="flex flex-col gap-3 text-[15px]">
      <Biography key={id} id={id} name={nameOf(id)} element={fighter.element} profession={fighter.profession} heroOpener={heroOpener} />
      <table className="w-full overflow-hidden rounded-lg text-left">
        <caption className="sr-only">Chỉ số gốc, phần cộng từ trang bị và tổng</caption>
        <thead className="text-sm text-[var(--on-wood-soft)]">
          <tr>
            <th className="py-1 font-normal">Chỉ số</th>
            <th className="py-1 text-right font-normal">Gốc</th>
            <th className="py-1 text-right font-normal">Trang bị</th>
            <th className="py-1 text-right font-normal">Tổng</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map(([k, base, total]) => (
            <tr key={k} className="border-t border-[var(--frame-line-soft)]">
              <th scope="row" className="py-1.5 font-normal text-on-wood">{k}</th>
              <td className="py-1.5 text-right">{base}</td>
              <td className="py-1.5 text-right text-success">{total - base > 0 ? `+${total - base}` : "–"}</td>
              <td className="py-1.5 text-right font-semibold text-title-on-wood">{total}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        <dt className="text-[var(--on-wood-soft)]">Nguyên tố</dt>
        <dd>{ELEMENT_NAME[fighter.element]}</dd>
        <dt className="text-[var(--on-wood-soft)]">Nghề</dt>
        <dd>{PROFESSION_NAME[fighter.profession]}</dd>
        <dt className="text-[var(--on-wood-soft)]">Cấp</dt>
        <dd className="tabular-nums">
          {p.level}/{MAX_LEVEL}
        </dd>
        {ultimate && (
          <>
            <dt className="text-[var(--on-wood-soft)]">Kỹ năng riêng</dt>
            <dd>
              <span className="font-semibold text-title-on-wood">{ultimate.name}</span>
              {p.level < MAIN_SLOT_UNLOCK[4]! && <span className="text-[var(--on-wood-soft)]">, mở ở cấp {MAIN_SLOT_UNLOCK[4]}</span>}
            </dd>
          </>
        )}
      </dl>
      <div>
        <h3 className="mb-1 text-sm text-[var(--on-wood-soft)]">Đang mặc ({worn.length}/9)</h3>
        {worn.length === 0 ? (
          <p className="text-sm text-[var(--on-wood-soft)]">Chưa mặc món nào.</p>
        ) : (
          <WornGroups worn={worn} />
        )}
      </div>
    </div>
  );
}

/**
 * Đồ đang mặc gom theo phẩm, hệ và bộ (Shan 22/12/2026): mỗi nhóm một dòng tiêu đề màu phẩm, dưới là chip tên ô kèm
 * cấp cường hóa (vũ khí kèm nghề). 9 món cùng loại chỉ còn một dòng thay vì lặp lại cụm chữ 9 lần.
 */
function WornGroups({ worn }: { worn: readonly GearItem[] }) {
  const groups = new Map<string, GearItem[]>();
  for (const it of worn) {
    const key = `${it.tier}|${it.element}|${it.set}`;
    groups.set(key, [...(groups.get(key) ?? []), it]);
  }
  const ordered = [...groups.values()].sort((a, b) => b[0]!.tier - a[0]!.tier);
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {ordered.map((items) => {
        const first = items[0]!;
        const set = getGearSet(first.set)?.name ?? first.set;
        return (
          <li key={`${first.tier}|${first.element}|${first.set}`}>
            <p className={`flex items-center gap-1.5 font-semibold ${TIER_CLASS[first.tier]}`}>
              <SetEmblem set={first.set} className="size-5" />
              <span>
                {TIER_INFO[first.tier].name} hệ {ELEMENT_NAME[first.element]}, bộ {set}
              </span>
              <span className="font-normal text-[var(--on-wood-soft)] tabular-nums">– {items.length} món</span>
            </p>
            <ul className="mt-1 flex flex-wrap gap-1" aria-label={`${items.length} món ${TIER_INFO[first.tier].name} hệ ${ELEMENT_NAME[first.element]}`}>
              {items.map((it) => (
                <li key={it.id} title={gearText(it)} className="barracks-inset rounded-full px-2 py-0.5 text-caption">
                  {SLOT_NAME[it.slot]}
                  {it.profession && <span className="text-[var(--on-wood-soft)]"> ({PROFESSION_NAME[it.profession]})</span>}
                  {it.enhance ? <span className="font-semibold text-[var(--frame-gold-hi)]"> +{it.enhance}</span> : null}
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
