"use client";

// Vùng phải của tab Tướng sĩ: tên, cấp, hệ, nghề và trạng thái đội hình; tranh nhân vật với 9 ô trang bị quanh;
// ba thẻ Tổng quan / Kỹ năng / Chi tiết. Mọi số lấy từ @/core (profileTeam, gearStats…); ở đây không có công thức
// riêng. Bấm ô trang bị mở GearPicker cho đúng ô đó.

import { ArrowLeftIcon, ArrowRightIcon, Button, UsersIcon } from "@/components/ui";
import { ElementDropdown, ProfessionDropdown } from "../art/KindDropdown";
import StatRadar from "./StatRadar";
import CompareDialog from "./CompareDialog";
import { StatExplained, StatList } from "./stats";
import { useMemo, useState } from "react";
import {
  bestGearChanges,
  BREAKTHROUGH_MAX,
  BREAKTHROUGH_POINTS,
  breakthroughOf,
  breakthroughTotalXp,
  breakthroughXp,
  characterSkills,
  equippedItems,
  getGearSet,
  loadoutOf,
  LEADER_PROFESSIONS,
  MAIN_ID,
  MAIN_SLOT_UNLOCK,
  mainSlotKey,
  MAX_LEVEL,
  PROFESSION_COMBO,
  progressOf,
  withProgress,
  scaleSkill,
  SKILL_LEVEL_BONUS,
  SKILL_MAX_LEVEL,
  SKILL_MAX_LEVEL_DISCOUNT,
  totalXpFor,
  upgradeCost,
  XP_BOOK_XP,
  xpToNext,
  aptitudesOf,
  companionById,
  ELEMENT_RESONANCE,
  itemStat,
  mainCharacter,
  SLOT_STAT,
  type FighterConfig,
  type GearItem,
  type GearSlot,
  type GearStat,
  type StatBonus,
  type NonWeaponSlot,
  type Profile,
  type ProfileAction,
  type SkillDef,
} from "@/core";
import { EmptySlotIcon, GearIcon, SetEmblem } from "../art/gear";
import { ElementIcon, ELEMENT_COLOR, ProfessionIcon } from "../art/icons";
import { ProfileArt } from "../art/ProfileArt";
import { stageBackdropUrl } from "../art/portrait-data";
import { SkillIcon } from "../art/skills";
import { ELEMENT_NAME, gearSetEffectText, gearText, PROFESSION_NAME, skillLevelTable, SLOT_NAME, TIER_CLASS } from "../battle/labels";
import { FrameDialog, HoverCard } from "@/components/game-ui";
import { PassiveIcon } from "../art/passives";
import SkillDetails, { ActiveSkillCard, fighterPassives, PassiveCard, passiveDef } from "../battle/SkillDetails";
import { heroSummary } from "./heroTraits";
import { PlusGlyph, TeamGlyph } from "./glyphs";
import { fighterOf, nameOf } from "./roster";
import Biography from "./Biography";
import { SceneLink } from "../SceneContext";
import { ItemIcon } from "../art/items";
import { useAudio } from "../audio/AudioProvider";

/** Ô trang bị hai bên tranh; vũ khí đứng giữa phía dưới. Đúng 9 ô như luật trang bị. */
export const LEFT_SLOTS: readonly NonWeaponSlot[] = ["dinhMao", "yPhuc", "hoThu", "baoNgoa"];
export const RIGHT_SLOTS: readonly NonWeaponSlot[] = ["gioiChi", "hangLien", "hoPhu", "ngocBoi"];

export const STAT_NAME: Record<GearStat, string> = { maxHp: "Máu", atk: "Công", def: "Thủ" };

/** Món đang mặc ở một ô (vũ khí theo nghề hiện tại). */
export function slotItem(profile: Profile, id: string, slot: GearSlot, profession: FighterConfig["profession"]): GearItem | undefined {
  const loadout = loadoutOf(profile, id);
  return slot === "vuKhi" ? loadout.weapons[profession] : loadout.slots[slot as NonWeaponSlot];
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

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
  onPick,
  onStep,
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
  /** Máy tính bảng không có cột danh sách: mở bảng chọn tướng, và sang tướng trước, sau. */
  onPick?: () => void;
  onStep?: (by: 1 | -1) => void;
  /** Hàm sang tướng khác (bấm tên trong Quan hệ); null nếu chưa có tướng đó. */
  heroOpener?: (id: string) => (() => void) | null;
}) {
  const [sub, setSub] = useState<Sub>("overview");
  const [dialog, setDialog] = useState<"compare" | "explain" | null>(null);
  const fighter = fighterOf(profile, id);
  const bare = fighterOf(profile, id, false);
  const stageArt = stageBackdropUrl(fighter.element);
  const progress = progressOf(profile, id);
  const worn = equippedItems(loadoutOf(profile, id), fighter.profession);
  const name = nameOf(id);
  const better = useMemo(() => bestGearChanges(profile, id).length > 0, [profile, id]);

  const slot = (s: GearSlot) => (
    <GearSlotButton
      key={s}
      slot={s}
      item={slotItem(profile, id, s, fighter.profession)}
      worn={worn}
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
        {onStep && (
          <div className="flex gap-1.5">
            <Button variant="secondary" size="icon" aria-label="Tướng trước" onClick={() => onStep(-1)}><ArrowLeftIcon className="size-5" /></Button>
            <Button variant="secondary" size="icon" aria-label="Tướng sau" onClick={() => onStep(1)}><ArrowRightIcon className="size-5" /></Button>
          </div>
        )}
        <h2 className="barracks-title mr-1 min-w-0 font-serif text-2xl font-bold break-words sm:text-[1.7rem]">{name}</h2>
        {/* Điện thoại và máy tính bảng thì hàng tên chật: bậc đột phá xem ở thanh kinh nghiệm. */}
        <span className="barracks-pill"><span>Cấp {progress.level}{breakthroughOf(progress) > 0 && <span className="max-xl:hidden tab-land:hidden">, đột phá {breakthroughOf(progress)}</span>}</span></span>
        {/* Hệ và nghề của thủ lĩnh đổi ngay ở dòng tên (Shan 23/12/2026); tướng khác thì cố định. */}
        {id === MAIN_ID ? (
          <>
            <ElementDropdown label="Hệ của thủ lĩnh" allLabel={null} showLabel uiSize="sm" value={profile.element} disabled={busy}
              onChange={(element) => element && void onAction({ type: "chooseLeader", element, profession: profile.profession })} />
            <ProfessionDropdown label="Nghề của thủ lĩnh" allLabel={null} showLabel uiSize="sm" professions={LEADER_PROFESSIONS} value={profile.profession} disabled={busy}
              onChange={(profession) => profession && void onAction({ type: "chooseLeader", element: profile.element, profession })} />
          </>
        ) : (
          <>
            <span className="barracks-pill">
              <ElementIcon element={fighter.element} className="size-4" />{" "}
              <span className="max-sm:sr-only tab-land:max-[1199px]:sr-only">{ELEMENT_NAME[fighter.element]}</span>
            </span>
            <span className="barracks-pill">
              <ProfessionIcon profession={fighter.profession} className="size-4" />{" "}
              <span className="max-sm:sr-only tab-land:max-[1199px]:sr-only">{PROFESSION_NAME[fighter.profession]}</span>
            </span>
          </>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <TeamControl profile={profile} id={id} busy={busy} onAction={onAction} />
          {onPick && <Button variant="secondary" aria-haspopup="dialog" onClick={onPick}><UsersIcon className="size-5" /> Đổi tướng</Button>}
        </div>
      </div>

      <div className="mt-3 flex flex-col xl:grid xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:gap-4">
      {/* Tranh và 9 ô: khung cao cố định nên đổi nhân vật không làm nhảy bố cục; từ 1280px cao bằng cột. */}
      <div
        className="barracks-stage relative grid overflow-hidden h-[clamp(18rem,42vh,26rem)] xl:h-full xl:min-h-[20rem] grid-cols-[auto_minmax(0,1fr)_auto] gap-2 rounded-lg p-2 sm:gap-3 sm:p-3"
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
              figure
              className="barracks-art drop-shadow-[0_8px_14px_color-mix(in_srgb,var(--black)_80%,transparent)]"
              fallbackClassName="relative mb-4 size-40 drop-shadow-[0_6px_10px_color-mix(in_srgb,var(--black)_80%,transparent)] sm:size-48"
            />
          </div>
          <div className="relative z-10">{slot("vuKhi")}</div>
          <button
            type="button"
            disabled={busy || !better}
            onClick={() => void onAction({ type: "equipBest", character: id })}
            className="barracks-btn relative z-10 min-h-9 pointer-coarse:min-h-11 rounded-lg px-3 text-sm disabled:opacity-60"
          >
            {better ? "Mặc đồ tốt nhất" : "Đang mặc tốt nhất"}
          </button>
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
        className="barracks-scroll ui-scroll-col mt-3 xl:min-h-0 xl:flex-1 xl:overflow-y-auto"
      >
        {sub === "overview" && (
          <Overview profile={profile} id={id} fighter={fighter} bare={bare} busy={busy} onAction={onAction} onOpen={setDialog} />
        )}
        {sub === "skills" && <Skills profile={profile} id={id} fighter={fighter} busy={busy} onAction={onAction} pickOne={!!onPick} />}
        {sub === "details" && <Biography key={id} id={id} name={nameOf(id)} element={fighter.element} profession={fighter.profession} heroOpener={heroOpener} />}
      </div>
      </div>
      </div>
      {dialog === "compare" && <CompareDialog profile={profile} id={id} onClose={() => setDialog(null)} />}
      {dialog === "explain" && (
        <FrameDialog open narrow reading title={`Chỉ số của ${name}`} onClose={() => setDialog(null)}>
          <StatExplained fighter={fighter} bare={bare} />
        </FrameDialog>
      )}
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
  // Ba trạng thái (chủ tướng, đang trong đội, thêm vào đội) cùng một cỡ viên nhãn nên đổi tướng không xê dịch hàng.
  if (id === MAIN_ID)
    return (
      <span className="barracks-pill is-team is-gold tab-land:hidden!">
        <TeamGlyph className="size-4" /> Chủ tướng, luôn ra trận
      </span>
    );
  if (profile.team.includes(id))
    return (
      <span className="barracks-pill is-team is-gold">
        <TeamGlyph className="size-4" /> <span>Đang trong đội<span className="tab-land:hidden"> hình</span></span>
      </span>
    );
  if (open !== id)
    return (
      <button type="button" disabled={busy} onClick={() => setOpen(id)} className="barracks-pill is-team is-add disabled:opacity-50">
        <PlusGlyph className="size-4" /> <span>Thêm vào đội<span className="tab-land:hidden"> hình</span></span>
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

/** Một mốc thưởng (6 hoặc 9 món): sáng khi đã đủ món. */
function BonusLine({ need, have, bonus, effect }: { need: 6 | 9; have: number; bonus: StatBonus; effect?: string | null }) {
  const on = have >= need;
  const text = (Object.entries(bonus) as [GearStat, number][]).map(([s, v]) => `${STAT_NAME[s]} +${pct(v)}`).join(", ");
  return <li className={on ? "font-semibold text-success" : "text-on-wood-soft"}>{on ? "✓ " : ""}{need} món: {text}{effect ? `; ${effect}` : ""}</li>;
}

/** Thẻ hiện khi rê vào ô trang bị: món, chỉ số cộng thêm, bộ và cộng hưởng đang có mấy món (Shan 23/12/2026, chuyển từ Tổng quan sang). */
function GearBrief({ slot, item, worn, wearer }: { slot: GearSlot; item: GearItem | undefined; worn: readonly GearItem[]; wearer: FighterConfig["element"] }) {
  if (!item) return <p className="px-2 py-1.5">{SLOT_NAME[slot]}: trống. Bấm để chọn đồ.</p>;
  const set = getGearSet(item.set);
  const sameSet = worn.filter((w) => w.set === item.set).length;
  const sameElement = worn.filter((w) => w.element === item.element).length;
  const resonance = ELEMENT_RESONANCE[item.element];
  return (
    <div className="flex w-[min(19rem,calc(100vw-2.5rem))] flex-col gap-2 p-2 text-left">
      <div>
        <p className={`font-serif text-base leading-snug font-bold ${TIER_CLASS[item.tier]}`}>{gearText(item)}</p>
        <p className="text-on-wood">{STAT_NAME[SLOT_STAT[item.slot]]} <b className="text-success tabular-nums">+{itemStat(item, wearer)}</b></p>
      </div>
      {set && (
        <div className="border-t border-frame-line-soft pt-1.5">
          <p className="flex items-center gap-1.5 font-semibold text-title-on-wood"><SetEmblem set={set.id} className="size-5 shrink-0" /> Bộ {set.name}, đang mặc {sameSet}/9</p>
          <ul><BonusLine need={6} have={sameSet} bonus={set.six} effect={gearSetEffectText(set.id, 6)} /><BonusLine need={9} have={sameSet} bonus={set.nine} effect={gearSetEffectText(set.id, 9)} /></ul>
        </div>
      )}
      <div className="border-t border-frame-line-soft pt-1.5">
        <p className="flex items-center gap-1.5 font-semibold text-title-on-wood"><ElementIcon element={item.element} className="size-5 shrink-0" /> Cộng hưởng {ELEMENT_NAME[item.element]}, đang mặc {sameElement}/9</p>
        <ul><BonusLine need={6} have={sameElement} bonus={resonance.six} /><BonusLine need={9} have={sameElement} bonus={resonance.nine} /></ul>
      </div>
      <p className="border-t border-frame-line-soft pt-1.5 text-caption text-on-wood-soft">Bấm vào ô để thay, tháo hoặc so sánh.</p>
    </div>
  );
}

export function GearSlotButton({
  slot,
  item,
  worn,
  element,
  profession,
  selected,
  onClick,
  size = "size-12 sm:size-14",
}: {
  slot: GearSlot;
  item: GearItem | undefined;
  /** Mọi món đang mặc, để đếm bộ và cộng hưởng trong thẻ thông tin. */
  worn: readonly GearItem[];
  element: FighterConfig["element"];
  profession: FighterConfig["profession"];
  selected: boolean;
  onClick: () => void;
  size?: string;
}) {
  return (
    <HoverCard
      onActivate={onClick}
      buttonProps={{ "aria-haspopup": "dialog" }}
      label={item ? `${SLOT_NAME[slot]}: ${gearText(item)}. Bấm để thay hoặc tháo` : `${SLOT_NAME[slot]}: trống. Bấm để chọn đồ`}
      content={<GearBrief slot={slot} item={item} worn={worn} wearer={element} />}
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
    </HoverCard>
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

/**
 * Nút dùng sách kinh nghiệm cho một tướng: một cuốn, đủ để lên cấp kế (hoặc đủ bậc đột phá kế), hoặc mười cuốn; hết sách thì
 * dẫn sang Cửa Hàng. Server không tiêu quá số cuốn cần để đủ mọi bậc đột phá.
 */
function BookButtons({ profile, id, busy, onAction, short }: {
  profile: Profile;
  id: string;
  busy: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
  /** Hàng đã ghi rõ bậc kế thì nút chỉ ghi số cuốn, để vừa một hàng. */
  short?: boolean;
}) {
  const { play: playSound } = useAudio();
  const have = profile.xpBooks ?? 0;
  const p = progressOf(profile, id);
  const maxed = p.level >= MAX_LEVEL;
  // Bậc đột phá đầu tiên mà kinh nghiệm chưa đủ (có thể đã đủ vài bậc nhưng chưa bấm).
  let tier = 1;
  while (tier < BREAKTHROUGH_MAX && p.xp >= breakthroughTotalXp(tier)) tier++;
  const target = maxed ? breakthroughTotalXp(tier) : totalXpFor(p.level + 1);
  const toNext = Math.max(1, Math.ceil((target - p.xp) / XP_BOOK_XP));
  // Đủ sách để lên cấp kế và server nhận lệnh: `ui.levelup`.
  const spendBooks = async (n: number) => {
    if ((await onAction({ type: "useXpBook", character: id, amount: n })) === null && n >= toNext && !maxed) playSound("ui.levelup");
  };
  if (have <= 0) return <SceneLink scene="SHOP" className="barracks-btn min-h-9 pointer-coarse:min-h-11 rounded-lg px-2.5 leading-9 whitespace-nowrap">{maxed ? "Mua sách" : "Mua ở Cửa Hàng"}</SceneLink>;
  const packs = [...new Set(maxed ? [1, toNext] : [1, toNext, 10])].filter((n) => n <= have).sort((a, b) => a - b);
  return packs.map((n) => (
    <button
      key={n}
      type="button"
      disabled={busy}
      onClick={() => void spendBooks(n)}
      className="barracks-btn min-h-9 pointer-coarse:min-h-11 rounded-lg px-2.5 whitespace-nowrap disabled:opacity-45"
    >
      {n !== toNext || n === 1 ? `Dùng ${n}` : short ? `Dùng đủ ${n}` : `Dùng ${n} (${maxed ? `đủ bậc ${tier}` : `lên cấp ${p.level + 1}`})`}
    </button>
  ));
}

/** Ô dùng sách kinh nghiệm (mua ở Cửa Hàng) cho một tướng. */
export function XpBooks(props: { profile: Profile; id: string; busy: boolean; onAction: (a: ProfileAction) => Promise<string | null> }) {
  return (
    <div className="barracks-inset flex flex-wrap items-center gap-2 rounded-lg px-2.5 py-2 text-sm">
      <ItemIcon id="xpBook" className="size-8 shrink-0" />
      <span className="min-w-36 flex-1">
        Sách kinh nghiệm: <b className="tabular-nums text-title-on-wood">{props.profile.xpBooks ?? 0}</b>, mỗi cuốn +{XP_BOOK_XP}
      </span>
      <BookButtons {...props} />
    </div>
  );
}

/**
 * Bậc đột phá kế tiếp của tướng đã đạt cấp tối đa: chỉ số và điểm kỹ năng sẽ nhận. Đủ kinh nghiệm dư thì có nút đột phá, chưa
 * đủ thì chỗ đó là nút dùng sách, nên cao bằng ô sách của tướng dưới cấp tối đa.
 */
function Breakthrough({ profile, id, bare, busy, onAction }: { profile: Profile; id: string; bare: FighterConfig; busy: boolean; onAction: (a: ProfileAction) => Promise<string | null> }) {
  const { play: playSound } = useAudio();
  const p = progressOf(profile, id);
  const xp = breakthroughXp(p);
  if (!xp) return null;
  const tier = breakthroughOf(p);
  const next = fighterOf(withProgress(profile, id, { ...p, breakthrough: tier + 1 }), id, false);
  const gains = (["maxHp", "atk", "def"] as const).filter((stat) => next[stat] > bare[stat]).map((stat) => `${STAT_NAME[stat]} +${next[stat] - bare[stat]}`);
  const ready = xp.have >= xp.need;
  return (
    <div className="barracks-inset flex flex-wrap items-center justify-end gap-2 rounded-lg px-2.5 py-2 text-sm">
      <span className={`min-w-36 flex-1 ${ready ? "" : "max-sm:basis-full"}`}>
        <b className="text-title-on-wood">Bậc {tier + 1}:</b> {gains.join(", ")}, {BREAKTHROUGH_POINTS[tier]} điểm kỹ năng
      </span>
      {ready ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => void onAction({ type: "breakThrough", character: id }).then((e) => { if (e === null) playSound("ui.levelup"); })}
          className="barracks-btn is-action min-h-9 pointer-coarse:min-h-11 rounded-lg px-4 whitespace-nowrap disabled:opacity-45"
        >
          Đột phá
        </button>
      ) : (
        <>
          <span className="flex items-center gap-1 tabular-nums" title="Sách kinh nghiệm">
            <ItemIcon id="xpBook" className="size-7 shrink-0" /> <span className="sr-only">Sách kinh nghiệm:</span> {profile.xpBooks ?? 0}
          </span>
          <BookButtons profile={profile} id={id} busy={busy} onAction={onAction} short />
        </>
      )}
    </div>
  );
}

function Overview({
  profile,
  id,
  fighter,
  bare,
  busy,
  onAction,
  onOpen,
}: {
  profile: Profile;
  id: string;
  fighter: FighterConfig;
  bare: FighterConfig;
  busy: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
  /** Mở hộp so sánh với tướng khác hoặc hộp giải nghĩa bảy chỉ số. */
  onOpen: (dialog: "compare" | "explain") => void;
}) {
  const p = progressOf(profile, id);
  const maxed = p.level >= MAX_LEVEL;
  const tierXp = breakthroughXp(p);
  const done = maxed && !tierXp;
  const xpMax = tierXp?.need ?? (maxed ? 1 : xpToNext(p.level));
  const xpNow = tierXp ? Math.min(tierXp.have, tierXp.need) : maxed ? 1 : p.xp - totalXpFor(p.level);
  const base = id === MAIN_ID ? mainCharacter(fighter.element, fighter.profession) : companionById(id);
  const apt = base ? aptitudesOf(base) : null;
  const signature = characterSkills(fighter.profession, fighter.element, id).find((d) => d.slot === 4);
  return (
    <div className="flex flex-col gap-3 tab-land:gap-2">
      <Meter
        label={maxed ? `Đột phá ${breakthroughOf(p)}/${BREAKTHROUGH_MAX}` : "Kinh nghiệm"}
        value={xpNow}
        max={xpMax}
        text={done ? "Tối đa" : `${xpNow} / ${xpMax}`}
      />
      {maxed ? <Breakthrough profile={profile} id={id} bare={bare} busy={busy} onAction={onAction} /> : <XpBooks profile={profile} id={id} busy={busy} onAction={onAction} />}
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(9.75rem,auto)]">
        <StatRadar fighter={fighter}>
          <div className="mt-1 flex justify-center gap-2">
            <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => onOpen("compare")}>So sánh</Button>
            <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => onOpen("explain")}>Giải nghĩa</Button>
          </div>
        </StatRadar>
        <StatList fighter={fighter} bare={bare} />
      </div>
      {/* Đồ, bộ và cộng hưởng xem ở thẻ hiện khi rê vào ô trang bị; ở đây nói tướng này là người thế nào và chiêu làm nên họ. */}
      {apt && <p className="font-serif text-[15px] leading-relaxed text-title-on-wood italic">{heroSummary(apt)}</p>}
      {signature && (
        <section aria-label="Chiêu làm nên tên tuổi" className="tab-land:[@media(max-height:799px)]:hidden">
          {/* Màn máy tính thấp chỉ còn chỗ cho một dòng: tên chiêu, phần mô tả đọc ở tab Kỹ năng. */}
          <p className={`hidden items-center gap-2 text-sm ${done ? "xl:[@media(max-height:879px)]:flex" : "xl:[@media(max-height:929px)]:flex"}`}>
            <SkillIcon def={signature} className="size-6 shrink-0" />
            <span className="min-w-0">Chiêu làm nên tên tuổi: <b className="font-serif text-title-on-wood">{signature.name}</b></span>
          </p>
          <div className={done ? "xl:[@media(max-height:879px)]:hidden" : "xl:[@media(max-height:929px)]:hidden"}>
            <h3 className="mb-1.5 text-caption font-semibold tracking-[0.12em] text-frame-gold uppercase">Chiêu làm nên tên tuổi</h3>
            <ul className="text-sm"><ActiveSkillCard def={signature} atk={fighter.atk} dim={p.level < MAIN_SLOT_UNLOCK[4]!} /></ul>
          </div>
        </section>
      )}
    </div>
  );
}

function Skills({
  profile,
  id,
  fighter,
  busy,
  onAction,
  pickOne,
}: {
  profile: Profile;
  id: string;
  fighter: FighterConfig;
  busy: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
  /** Máy tính bảng: hàng biểu tượng mười chiêu, chỉ mở một thẻ chiêu nên không phải cuộn (Shan 24/12/2026). */
  pickOne: boolean;
}) {
  const p = progressOf(profile, id);
  const defs = characterSkills(fighter.profession, fighter.element, id);
  const passive = fighter.comboPassive ?? PROFESSION_COMBO[fighter.profession];
  const [picked, setPicked] = useState(0);
  const scaled = defs.map((d) => scaleSkill(d, p.skillLevels[mainSlotKey(d.slot!)] ?? 1));
  const upgrade = (def: SkillDef) => {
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
  };
  if (pickOne) {
    const passives = fighterPassives(fighter, passive);
    const active = picked < defs.length ? defs[picked]! : null;
    const up = active && upgrade(active);
    const cell = (at: number, name: string, dim: boolean, icon: React.ReactNode) => (
      <li key={at}>
        <button type="button" aria-pressed={picked === at} aria-label={name} title={name} onClick={() => setPicked(at)}
          className={`flex min-h-11 w-full flex-col items-center gap-0.5 rounded-lg border p-1 ${picked === at ? "border-frame-gold-hi bg-wood-hi" : "border-frame-line-soft bg-wood-inset"} ${dim ? "opacity-60" : ""}`}>
          {icon}
          <span className="w-full truncate text-center text-caption leading-tight">{name}</span>
        </button>
      </li>
    );
    return (
      <div className="flex flex-col gap-2 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-caption text-[var(--on-wood-soft)]">Sáu chiêu chủ động, {passives.length} bị động</span>
          <span className="barracks-pill">Điểm kỹ năng: {p.skillPoints}</span>
        </div>
        <ul aria-label="Kỹ năng" className="grid grid-cols-5 gap-1.5">
          {defs.map((d, i) => cell(i, d.name, p.level < MAIN_SLOT_UNLOCK[d.slot!]!, <SkillIcon def={d} className="size-10" />))}
          {passives.map(({ passive: x }, i) => cell(defs.length + i, passiveDef(x).name, false, <PassiveIcon id={x.id} name={passiveDef(x).name} className="size-10" />))}
        </ul>
        <ul aria-live="polite">
          {active ? <ActiveSkillCard def={scaled[picked]!} atk={fighter.atk} extra={up!.node} dim={up!.dim} /> : <PassiveCard passive={passives[picked - defs.length]!.passive} />}
        </ul>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[var(--on-wood-soft)]">
          Mỗi cấp kỹ năng tăng {Math.round(SKILL_LEVEL_BONUS * 100)}% sát thương, hồi máu và hiệu ứng của chiêu; cấp {SKILL_MAX_LEVEL} giảm thêm{" "}
          {Math.round(SKILL_MAX_LEVEL_DISCOUNT * 100)}% năng lượng. Nâng theo ô (đổi nghề, hệ vẫn giữ); lên cấp hoặc đột phá thì nhận thêm điểm. Số trong ngoặc là sát thương trước khi trừ Thủ của đối thủ.
        </span>
        <span className="barracks-pill">Điểm kỹ năng: {p.skillPoints}</span>
      </p>
      <SkillDetails
        flat
        atk={fighter.atk}
        fighter={fighter}
        passive={passive}
        skills={scaled}
        extra={(s) => upgrade(defs.find((d) => d.id === s.id)!)}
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
